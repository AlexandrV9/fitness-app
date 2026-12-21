import { Flex } from "~/shared/ui";

import { HistoryCard } from "../HistoryCard";

export type HistoryListSkeletonProps = {
  count?: number;
};

export function HistoryListSkeleton({ count = 5 }: HistoryListSkeletonProps) {
  return (
    <Flex as="ul" direction="column" rowGap={20}>
      {Array.from({ length: count }, (_, index) => (
        <HistoryCard.Skeleton key={index} as="li" />
      ))}
    </Flex>
  );
}
