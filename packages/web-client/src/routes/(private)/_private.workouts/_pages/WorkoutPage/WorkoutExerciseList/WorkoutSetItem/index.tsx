import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isEqual } from "es-toolkit";
import { useMemo, useRef, useState } from "react";

import { WORKOUT_DETAILS_QUERY_KEY } from "~/features/fitness/queries";
import { createSetDraft, parseSetDraft } from "~/features/fitness/setValues";
import { workoutsService } from "~/shared/api/fitnessService";
import { Flex, IconButton, Spinner, Typography } from "~/shared/ui";
import { CheckIcon, CloseIcon, PencilIcon, TrashIcon } from "~/shared/ui/icons";
import { toast } from "~/shared/ui/Toast";

import { WORKOUT_WRITE_MUTATION_KEY } from "../../constants";
import { WorkoutSetField } from "./WorkoutSetField";

import type { SetDraft } from "~/features/fitness/setValues";
import type { ParameterField, SetInput, WorkoutSet } from "~/shared/api/fitnessTypes";

type WorkoutSetItemProps = {
  set: WorkoutSet;
  schema: ParameterField[];
  workoutId: string;
  exerciseId: string;
  finished: boolean;
  disabled: boolean;
  showIncompleteErrors?: boolean;
  onRemoveSet: (setId: string) => Promise<void>;
};

export function WorkoutSetItem({
  set,
  schema,
  workoutId,
  exerciseId,
  finished,
  disabled,
  showIncompleteErrors = false,
  onRemoveSet,
}: WorkoutSetItemProps) {
  const queryClient = useQueryClient();

  const [draft, setDraft] = useState(() => createSetDraft(schema, set.parameterValues));
  const [dirty, setDirty] = useState(false);
  const [editing, setEditing] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const baseline = useRef<SetDraft>(createSetDraft(schema, set.parameterValues));
  const latestDraft = useRef(draft);
  latestDraft.current = draft;

  const partial = useMemo(() => schema.map((field) => ({ ...field, required: false })), [schema]);
  const parsed = useMemo(() => parseSetDraft(partial, draft), [partial, draft]);
  const complete = useMemo(() => parseSetDraft(schema, draft), [schema, draft]);

  const fieldErrors =
    showIncompleteErrors && set.status === "pending" ? complete.errors : parsed.errors;

  const { mutate: saveWorkoutSet, isPending: isSaving } = useMutation({
    mutationKey: [WORKOUT_WRITE_MUTATION_KEY, workoutId],
    scope: { id: workoutId },
    mutationFn: ({ input }: { input: SetInput; draft: SetDraft }) =>
      workoutsService.saveSet(workoutId, exerciseId, set.id, input),
    onSuccess: async (_, snapshot) => {
      await queryClient.invalidateQueries({ queryKey: [WORKOUT_DETAILS_QUERY_KEY, workoutId] });
      if (!isEqual(snapshot.draft, latestDraft.current)) return;

      setDirty(false);
      toast.success("Данные подхода сохранены");
      if (!finished) return;

      setEditing(false);
      if (snapshot.input.status !== "skipped") {
        baseline.current = createSetDraft(schema, snapshot.input.parameterValues);
      }
    },
  });

  const fieldsLocked = finished && !editing;
  const busy = disabled || isRemoving || isSaving;
  const fieldsReadOnly = busy || fieldsLocked;

  function startEdit() {
    baseline.current = draft;
    setEditing(true);
  }

  function cancelEdit() {
    setDraft(baseline.current);
    setDirty(false);
    setEditing(false);
  }

  function saveDraft() {
    if (!dirty || fieldsLocked || busy || Object.keys(parsed.errors).length) {
      return;
    }

    const next = parseSetDraft(schema, draft);

    saveWorkoutSet({
      draft,
      input: {
        status: Object.keys(next.errors).length ? "pending" : "completed",
        parameterValues: parsed.values,
      },
    });
  }

  const canSave = !busy && dirty && Object.keys(parsed.errors).length === 0;

  const handleRemoveWorkoutSet = () => {
    setIsRemoving(true);
    onRemoveSet(set.id).finally(() => setIsRemoving(false));
  };

  const handleChangeWorkoutSetValue = (key: string, value: string) => {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setDirty(true);
  };

  const fields = (
    <Flex direction="column" rowGap={8} justify="start" align="normal" isFullWidth>
      {schema.map((field) => (
        <WorkoutSetField
          key={field.key}
          field={field}
          value={draft[field.key] ?? ""}
          error={fieldErrors[field.key]}
          readOnly={fieldsReadOnly}
          onChange={(value) => handleChangeWorkoutSetValue(field.key, value)}
        />
      ))}
    </Flex>
  );

  if (finished) {
    return (
      <Flex direction="column" isFullWidth rowGap={16}>
        <Flex justify="space-between" isFullWidth>
          <Typography variant="h_2">Подход {set.setNumber}</Typography>
          <Flex align="center" columnGap={12}>
            {editing ? (
              <>
                <IconButton variant="outline" color="alert" disabled={busy} onClick={cancelEdit}>
                  <CloseIcon />
                </IconButton>
                <IconButton
                  variant="default"
                  color="primary"
                  disabled={!canSave}
                  onClick={saveDraft}
                >
                  {isSaving ? <Spinner size={28} /> : <CheckIcon />}
                </IconButton>
              </>
            ) : (
              <>
                <IconButton
                  variant="outline"
                  color="alert"
                  disabled={busy}
                  onClick={handleRemoveWorkoutSet}
                >
                  <TrashIcon />
                </IconButton>
                <IconButton variant="outline" color="primary" disabled={busy} onClick={startEdit}>
                  {isSaving ? <Spinner size={28} /> : <PencilIcon />}
                </IconButton>
              </>
            )}
          </Flex>
        </Flex>
        {fields}
      </Flex>
    );
  }

  return (
    <Flex direction="column" isFullWidth rowGap={16}>
      <Flex justify="space-between" isFullWidth>
        <Typography variant="h_2">Подход {set.setNumber}</Typography>
        <Flex align="center" columnGap={12}>
          <IconButton
            size="l"
            variant="outline"
            color="alert"
            disabled={busy}
            onClick={handleRemoveWorkoutSet}
          >
            <TrashIcon />
          </IconButton>
          <IconButton variant="default" color="primary" disabled={!canSave} onClick={saveDraft}>
            {isSaving ? <Spinner size={28} /> : <CheckIcon />}
          </IconButton>
        </Flex>
      </Flex>
      {fields}
    </Flex>
  );
}
