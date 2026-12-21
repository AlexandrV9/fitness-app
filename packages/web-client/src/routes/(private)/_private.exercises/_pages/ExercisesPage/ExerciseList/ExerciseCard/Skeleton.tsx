import { Card, Flex, Skeleton } from "~/shared/ui";

import type { CardProps } from "~/shared/ui";

export type ExerciseCardSkeletonProps = {
  as?: CardProps["as"];
};

export function ExerciseCardSkeleton({ as = "div" }: ExerciseCardSkeletonProps) {
  return (
    <Card as={as}>
      <Card.Header>
        <Skeleton height={24} width={160} />
        <Flex columnGap={12}>
          <Skeleton height={36} width={36} borderRadius={8} />
          <Skeleton height={36} width={36} borderRadius={8} />
        </Flex>
      </Card.Header>
      <Skeleton height={20} width={220} />
    </Card>
  );
}
