import { Button, Card, Flex, TextInput, Typography } from "~/shared/ui";
import { MinusButton, PlusButton } from "~/shared/ui/сontrols";

import { MAX_PLANNED_SETS } from "../constants";

import type { SelectedExercise } from "../../../stores/templateDraftStore";

export type ParametersStepProps = {
  selected: SelectedExercise[];
  onPlannedSetsChange: (index: number, value: string) => void;
  onMove: (index: number, offset: number) => void;
};

export function ParametersStep({ selected, onPlannedSetsChange, onMove }: ParametersStepProps) {
  const stepPlannedSets = (index: number, delta: number) => {
    const current = selected[index]?.plannedSets ?? 1;
    const nextValue = Math.min(MAX_PLANNED_SETS, Math.max(1, current + delta));
    onPlannedSetsChange(index, String(nextValue));
  };

  return (
    <Card>
      <Card.Header>
        <Card.Title>Параметры упражнений</Card.Title>
      </Card.Header>
      {selected.map((exercise, index) => (
        <Flex direction="column" rowGap={10} key={exercise.exerciseId}>
          <Typography variant="h_3">
            {index + 1}. {exercise.name}
          </Typography>
          <Flex isFullWidth align="end" columnGap={8} rowGap={8}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <TextInput
                label="Количество подходов"
                type="number"
                min={1}
                step={1}
                max={10}
                size="m"
                value={exercise.plannedSets ?? ""}
                required
                fullWidth
                onChange={(event) => onPlannedSetsChange(index, event.target.value)}
              />
            </div>
            <MinusButton
              aria-label="Уменьшить количество подходов"
              disabled={(exercise.plannedSets ?? 1) <= 1}
              onClick={() => stepPlannedSets(index, -1)}
            />
            <PlusButton
              aria-label="Увеличить количество подходов"
              disabled={(exercise.plannedSets ?? 1) >= MAX_PLANNED_SETS}
              onClick={() => stepPlannedSets(index, 1)}
            />
          </Flex>

          <Flex columnGap={8} rowGap={8} wrap="wrap">
            <Button
              type="button"
              size="m"
              variant="outline"
              disabled={index === 0}
              onClick={() => onMove(index, -1)}
            >
              Выше
            </Button>
            <Button
              type="button"
              size="m"
              variant="outline"
              disabled={index === selected.length - 1}
              onClick={() => onMove(index, 1)}
            >
              Ниже
            </Button>
          </Flex>
        </Flex>
      ))}
    </Card>
  );
}
