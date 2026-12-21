import { Flex } from "~/shared/ui";

import { ExerciseCard } from "../ExerciseCard";

export type ExerciseListSkeletonProps = {
  count?: number;
};

export function ExerciseListSkeleton({ count = 5 }: ExerciseListSkeletonProps) {
  return (
    <Flex as="ul" direction="column" rowGap={20}>
      {Array.from({ length: count }, (_, index) => (
        <ExerciseCard.Skeleton key={index} as="li" />
      ))}
    </Flex>
  );
}
