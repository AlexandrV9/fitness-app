import { Link } from "@tanstack/react-router";

import { formatDate } from "~/features/fitness/parameters";
import { Card, Typography } from "~/shared/ui";

import { HistoryCardSkeleton } from "./Skeleton";

import type { HTMLAttributes, Ref } from "react";
import type { Workout } from "~/shared/api/fitnessTypes";

export type HistoryCardProps = HTMLAttributes<HTMLOrSVGElement> & {
  ref?: Ref<HTMLElement>;
  workout: Workout;
};

export function HistoryCard({ workout, ...rest }: HistoryCardProps) {
  return (
    <Card as="li" {...rest}>
      <Card.Header>
        <Card.Title>{workout.templateName}</Card.Title>
      </Card.Header>
      <Typography>
        {formatDate(workout.startedAt)} · {workout.finishedAt ? "Завершена" : "В процессе"}
      </Typography>
      <Link to="/workouts/$workoutId" params={{ workoutId: workout.id }}>
        {workout.finishedAt ? "Посмотреть результаты" : "Продолжить тренировку"}
      </Link>
    </Card>
  );
}

HistoryCard.Skeleton = HistoryCardSkeleton;
