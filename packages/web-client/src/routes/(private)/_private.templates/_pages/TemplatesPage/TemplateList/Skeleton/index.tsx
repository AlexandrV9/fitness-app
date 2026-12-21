import { Flex } from "~/shared/ui";

import { TemplateCard } from "../TemplateCard";

export type TemplateListSkeletonProps = {
  count?: number;
};

export function TemplateListSkeleton({ count = 5 }: TemplateListSkeletonProps) {
  return (
    <Flex as="ul" direction="column" rowGap={20}>
      {Array.from({ length: count }, (_, index) => (
        <TemplateCard.Skeleton key={index} as="li" />
      ))}
    </Flex>
  );
}
