import { Card, Skeleton } from "~/shared/ui";

import type { CardProps } from "~/shared/ui";

export type HistoryCardSkeletonProps = {
  as?: CardProps["as"];
};

export function HistoryCardSkeleton({ as = "div" }: HistoryCardSkeletonProps) {
  return (
    <Card as={as}>
      <Card.Header>
        <Skeleton height={24} width={160} />
      </Card.Header>
      <Skeleton height={20} width={220} />
      <Skeleton height={20} width={180} />
    </Card>
  );
}
