import { readFile } from "node:fs/promises";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { createExercise, createTemplate, signUp, startWorkout } from "../setup/fixtures.js";
import { expectStatus, jsonRequest } from "../setup/http.js";
import {
  releaseTestDatabase,
  resetIntegrationData,
  setupIntegrationSuite,
} from "../setup/integration.js";

import type { TestApp } from "../setup/http.js";
import type { TestDatabase } from "../setup/test-db.js";

describe("Удаление старого параметра из данных", () => {
  let app: TestApp;
  let testDb: TestDatabase;

  beforeAll(async () => {
    ({ app, testDb } = await setupIntegrationSuite());
  }, 180_000);
  afterAll(async () => {
    await releaseTestDatabase();
  });
  beforeEach(async () => {
    await resetIntegrationData(testDb);
  });

  it("очищает упражнения, активные и завершённые тренировки, сохраняя остальные данные", async () => {
    const session = await signUp(app);
    const schema = [
      { key: "weight_kg", type: "number", min: 0 },
      { key: "wellbeing_score", type: "integer", min: 1, max: 10, required: false },
      { key: "reps", type: "integer", min: 1 },
    ];
    const exercise = await createExercise(app, session.accessToken, { parameterSchema: schema });
    const template = await createTemplate(app, session.accessToken, exercise.id, {
      plannedSets: 1,
    });
    const first = await startWorkout(app, session.accessToken, template.id);
    const firstExercise = first.workout.exercises[0]!;
    await expectStatus(
      await jsonRequest(
        app,
        "PATCH",
        `/workouts/${first.workout.id}/exercises/${firstExercise.id}/sets/${firstExercise.sets[0]!.id}`,
        {
          token: session.accessToken,
          body: {
            status: "completed",
            parameterValues: { weight_kg: 24, wellbeing_score: 8, reps: 4 },
          },
        },
      ),
      200,
    );
    await expectStatus(
      await jsonRequest(app, "POST", `/workouts/${first.workout.id}/finish`, {
        token: session.accessToken,
      }),
      200,
    );
    const second = await startWorkout(app, session.accessToken, template.id);
    const secondExercise = second.workout.exercises[0]!;
    await expectStatus(
      await jsonRequest(
        app,
        "PATCH",
        `/workouts/${second.workout.id}/exercises/${secondExercise.id}/sets/${secondExercise.sets[0]!.id}`,
        {
          token: session.accessToken,
          body: { status: "pending", parameterValues: { weight_kg: 16, wellbeing_score: 7 } },
        },
      ),
      200,
    );

    async function snapshot() {
      const exercises = await testDb.pool.query("SELECT * FROM exercises ORDER BY id");
      const entries = await testDb.pool.query("SELECT * FROM workout_exercises ORDER BY id");
      const sets = await testDb.pool.query("SELECT * FROM workout_sets ORDER BY id");
      const workouts = await testDb.pool.query("SELECT * FROM workouts ORDER BY id");
      return {
        exercises: exercises.rows,
        entries: entries.rows,
        sets: sets.rows,
        workouts: workouts.rows,
      };
    }
    const before = await snapshot();
    const cleanSchema = (row: { parameter_schema: Array<{ key: string }> }) => ({
      ...row,
      parameter_schema: row.parameter_schema.filter((field) => field.key !== "wellbeing_score"),
    });
    const expected = {
      ...before,
      exercises: before.exercises.map(cleanSchema),
      entries: before.entries.map(cleanSchema),
      sets: before.sets.map((row) => {
        const { wellbeing_score: _removed, ...values } = row.parameter_values;
        return { ...row, parameter_values: values };
      }),
    };
    const sql = await readFile(
      new URL("../../src/database/migrations/20261121_remove_legacy_metric.sql", import.meta.url),
      "utf8",
    );
    await testDb.pool.query(sql);
    expect(await snapshot()).toEqual(expected);
    await testDb.pool.query(sql);
    expect(await snapshot()).toEqual(expected);
  });
});
