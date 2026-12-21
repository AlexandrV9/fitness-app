import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { useField } from "~/features/form";
import { Card, Flex, Pagination, QueryFeedback, Search, Switch, Typography } from "~/shared/ui";

import { exercisesQueryOptions } from "../../../queries";
import { MAX_EXERCISES } from "../constants";

import type { Control } from "react-hook-form";

import type { Exercise } from "~/shared/api/fitnessTypes";

import type { TemplateFormValues } from "../schema";

export type ExercisesStepProps = {
  control: Control<TemplateFormValues>;
};

export function ExercisesStep({ control }: ExercisesStepProps) {
  const { value: selected, onChange } = useField({ control, name: "exercises" });

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);

  const exercises = useQuery(exercisesQueryOptions(search, page));

  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(0);
  };

  const toggleExercise = (exercise: Exercise, checked: boolean) => {
    if (!checked) {
      onChange(selected.filter((item) => item.exerciseId !== exercise.id));
      return;
    }

    if (selected.length >= MAX_EXERCISES) return;
    if (selected.some((item) => item.exerciseId === exercise.id)) return;

    onChange([...selected, { exerciseId: exercise.id, name: exercise.name, plannedSets: 1 }]);
  };

  return (
    <Card>
      <Card.Header>
        <Card.Title>Доступные упражнения</Card.Title>
      </Card.Header>
      <Search
        value={search}
        placeholder="Поиск по названию"
        fullWidth
        onChange={(event) => changeSearch(event.target.value)}
        onReset={() => changeSearch("")}
      />
      <QueryFeedback {...exercises} onRetry={() => exercises.refetch()} />
      {exercises.data?.data.length === 0 && (
        <Typography>{search.trim() ? "Ничего не найдено." : "Список упражнений пуст."}</Typography>
      )}
      {exercises.data?.data.map((exercise) => {
        const isSelected = selected.some((item) => item.exerciseId === exercise.id);
        return (
          <Flex
            key={exercise.id}
            align="center"
            justify="space-between"
            wrap="wrap"
            rowGap={8}
            columnGap={12}
          >
            <Typography>{exercise.name}</Typography>
            <Switch
              checked={isSelected}
              disabled={!isSelected && selected.length >= MAX_EXERCISES}
              onChange={(checked) => toggleExercise(exercise, checked)}
            />
          </Flex>
        );
      })}
      {exercises.data && (
        <Pagination
          pagination={exercises.data.pagination}
          onChange={setPage}
          disabled={exercises.isFetching}
        />
      )}
      <Link to="/exercises/new">Создать упражнение</Link>
    </Card>
  );
}
