import { Link } from "@tanstack/react-router";

import { parameterLabel } from "~/features/fitness/parameters";
import { Card, Flex, IconButton, Typography } from "~/shared/ui";
import { PencilIcon, TrashIcon } from "~/shared/ui/icons";

import { ExerciseCardSkeleton } from "./Skeleton";

import type { HTMLAttributes, Ref } from "react";

import type { Exercise } from "~/shared/api/fitnessTypes";

export type ExerciseCardProps = HTMLAttributes<HTMLOrSVGElement> & {
  ref?: Ref<HTMLElement>;
  exercise: Exercise;
  isDeleting: boolean;
  onDelete: (exercise: Exercise) => void;
};

export function ExerciseCard({ exercise, isDeleting, onDelete, ...rest }: ExerciseCardProps) {
  return (
    <Card as="li" {...rest}>
      <Card.Header>
        <Card.Title variant="h_3">{exercise.name}</Card.Title>
        <Flex columnGap={12}>
          <IconButton
            color="alert"
            size="m"
            variant="outline"
            disabled={isDeleting}
            onClick={() => onDelete(exercise)}
          >
            <TrashIcon />
          </IconButton>
          <Link to="/exercises/$exerciseId" params={{ exerciseId: exercise.id }}>
            <IconButton size="m" variant="outline">
              <PencilIcon />
            </IconButton>
          </Link>
        </Flex>
      </Card.Header>
      <Typography>{exercise.parameterSchema.map(parameterLabel).join(" · ")}</Typography>
    </Card>
  );
}

ExerciseCard.Skeleton = ExerciseCardSkeleton;
