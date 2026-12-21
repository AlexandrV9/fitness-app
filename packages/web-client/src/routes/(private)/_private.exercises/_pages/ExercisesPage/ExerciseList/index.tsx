import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useEffect, useState } from "react";

import { EXERCISE_QUERY_KEY, EXERCISES_DETAILS_QUERY_KEY } from "~/features/fitness/queries";
import { exercisesService } from "~/shared/api/fitnessService";
import { Button, Card, EmptyState, Flex, Search, Typography } from "~/shared/ui";
import { VersionIcon } from "~/shared/ui/icons";

import { ExerciseCard } from "./ExerciseCard";
import { ExerciseListSkeleton } from "./Skeleton";

import type { Exercise } from "~/shared/api/fitnessTypes";

export function ExerciseList() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");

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
    queryKey: [EXERCISE_QUERY_KEY, search],
    queryFn: ({ pageParam }) => exercisesService.list(search, pageParam),
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasNext ? lastPage.pagination.page + 1 : undefined;
    },
    initialPageParam: 0,
  });

  const exercises = data ? data.pages.flatMap((page) => page.data) : [];

  const rowVirtualizer = useVirtualizer({
    count: hasNextPage ? exercises.length + 1 : exercises.length,
    getScrollElement: () => document.querySelector("main"),
    estimateSize: () => 96,
    gap: 20,
    overscan: 5,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();

  useEffect(() => {
    const lastVirtualItem = virtualItems[virtualItems.length - 1];
    if (!lastVirtualItem || isError) return;

    if (
      lastVirtualItem.index >= exercises.length - 1 &&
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
    exercises.length,
    isFetchingNextPage,
    isFetching,
    virtualItems,
  ]);

  const { mutate: removeExercise, isPending: isDeleting } = useMutation({
    mutationFn: exercisesService.remove,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [EXERCISE_QUERY_KEY] });
      await queryClient.invalidateQueries({ queryKey: [EXERCISES_DETAILS_QUERY_KEY] });
    },
  });

  const handleDeleteExercise = (exercise: Exercise) => {
    if (window.confirm("Удалить упражнение «" + exercise.name + "»?")) {
      removeExercise(exercise.id);
    }
  };

  const isSearching = Boolean(search.trim());

  const renderContent = () => {
    if (isLoading) {
      return <ExerciseListSkeleton />;
    }

    if (isError && exercises.length === 0) {
      return (
        <EmptyState.Root>
          <EmptyState.Content>
            <EmptyState.Indicator>
              <VersionIcon size={48} />
            </EmptyState.Indicator>
            <Flex direction="column" align="center" rowGap={6}>
              <EmptyState.Title>Ошибка отображения</EmptyState.Title>
              <EmptyState.Description>Не удалось получить список упражнений</EmptyState.Description>
            </Flex>
            <EmptyState.Actions>
              <Button onClick={() => refetch()}>Попробовать снова</Button>
            </EmptyState.Actions>
          </EmptyState.Content>
        </EmptyState.Root>
      );
    }

    if (!isError && exercises.length === 0) {
      return (
        <EmptyState.Root>
          <EmptyState.Content>
            <EmptyState.Indicator>
              <VersionIcon size={48} />
            </EmptyState.Indicator>
            <Flex direction="column" align="center" rowGap={6}>
              <EmptyState.Title>
                {isSearching ? "Ничего не найдено" : "Пока нет упражнений"}
              </EmptyState.Title>
              <EmptyState.Description>
                {isSearching
                  ? "Попробуйте изменить поисковый запрос"
                  : "Добавьте первое упражнение"}
              </EmptyState.Description>
            </Flex>
          </EmptyState.Content>
        </EmptyState.Root>
      );
    }

    return (
      <>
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
              const exercise = exercises[item.index];

              if (!exercise) return null;

              return (
                <ExerciseCard
                  key={item.key}
                  data-index={item.index}
                  ref={rowVirtualizer.measureElement}
                  exercise={exercise}
                  isDeleting={isDeleting}
                  onDelete={handleDeleteExercise}
                />
              );
            })}
          </Flex>
        </div>
        {isError && (
          <Card variant="primary">
            <Flex direction="column" align="center" rowGap={12}>
              <Typography variant="text_2" align="center">
                Возникли ошибки при подгрузке упражнений
              </Typography>
              <Button disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>
                Попробовать снова
              </Button>
            </Flex>
          </Card>
        )}
        {isFetchingNextPage && <ExerciseCard.Skeleton />}
      </>
    );
  };

  return (
    <Flex direction="column" rowGap={16}>
      <Search
        value={search}
        placeholder="Поиск по названию"
        onChange={(event) => setSearch(event.target.value)}
        onReset={() => setSearch("")}
        fullWidth
      />
      {renderContent()}
    </Flex>
  );
}
