import { useInfiniteQuery } from "@tanstack/react-query";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useEffect } from "react";

import { WORKOUTS_QUERY_KEY } from "~/features/fitness/queries";
import { workoutsService } from "~/shared/api/fitnessService";
import { Button, Card, EmptyState, Flex, Typography } from "~/shared/ui";
import { VersionIcon } from "~/shared/ui/icons";

import { HistoryCard } from "./HistoryCard";
import { HistoryListSkeleton } from "./Skeleton";

export function HistoryList() {
  const {
    data,
    isLoading,
    isFetching,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    isError,
    refetch,
  } = useInfiniteQuery({
    queryKey: [WORKOUTS_QUERY_KEY],
    queryFn: ({ pageParam }) => workoutsService.list(pageParam),
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasNext ? lastPage.pagination.page + 1 : undefined;
    },
    initialPageParam: 0,
  });

  const workouts = data ? data.pages.flatMap((page) => page.data) : [];

  const rowVirtualizer = useVirtualizer({
    count: hasNextPage ? workouts.length + 1 : workouts.length,
    getScrollElement: () => document.querySelector("main"),
    estimateSize: () => 112,
    gap: 20,
    overscan: 5,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();

  useEffect(() => {
    const lastVirtualItem = virtualItems[virtualItems.length - 1];
    if (!lastVirtualItem || isError) return;

    if (
      lastVirtualItem.index >= workouts.length - 1 &&
      hasNextPage &&
      !isFetching &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  }, [
    isError,
    hasNextPage,
    fetchNextPage,
    workouts.length,
    isFetchingNextPage,
    isFetching,
    virtualItems,
  ]);

  if (isLoading) {
    return <HistoryListSkeleton />;
  }

  if (isError && workouts.length === 0) {
    return (
      <EmptyState.Root>
        <EmptyState.Content>
          <EmptyState.Indicator>
            <VersionIcon size={48} />
          </EmptyState.Indicator>
          <Flex direction="column" align="center" rowGap={6}>
            <EmptyState.Title>Ошибка отображения</EmptyState.Title>
            <EmptyState.Description>Не удалось получить историю тренировок</EmptyState.Description>
          </Flex>
          <EmptyState.Actions>
            <Button onClick={() => refetch()}>Попробовать снова</Button>
          </EmptyState.Actions>
        </EmptyState.Content>
      </EmptyState.Root>
    );
  }

  if (workouts.length === 0) {
    return (
      <EmptyState.Root>
        <EmptyState.Content>
          <EmptyState.Indicator>
            <VersionIcon size={48} />
          </EmptyState.Indicator>
          <Flex direction="column" align="center" rowGap={6}>
            <EmptyState.Title>Пока нет тренировок</EmptyState.Title>
            <EmptyState.Description>Здесь появятся ваши тренировки.</EmptyState.Description>
          </Flex>
        </EmptyState.Content>
      </EmptyState.Root>
    );
  }

  return (
    <Flex direction="column" rowGap={16}>
      <div style={{ height: rowVirtualizer.getTotalSize() }}>
        <Flex
          as="ul"
          direction="column"
          rowGap={20}
          style={{
            transform: `translateY(${virtualItems[0]?.start ?? 0}px)`,
          }}
        >
          {virtualItems.map((item) => {
            const workout = workouts[item.index];
            if (!workout) return null;

            return (
              <HistoryCard
                key={item.key}
                data-index={item.index}
                ref={rowVirtualizer.measureElement}
                workout={workout}
              />
            );
          })}
        </Flex>
      </div>
      {isError && (
        <Card variant="primary">
          <Flex direction="column" align="center" rowGap={12}>
            <Typography variant="text_2" align="center">
              Возникли ошибки при подгрузке тренировок
            </Typography>
            <Button disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>
              Попробовать снова
            </Button>
          </Flex>
        </Card>
      )}
      {isFetchingNextPage && <HistoryCard.Skeleton />}
    </Flex>
  );
}
