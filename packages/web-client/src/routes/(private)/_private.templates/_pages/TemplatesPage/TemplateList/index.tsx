import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useEffect } from "react";

import { TEMPLATE_DETAILS_QUERY_KEY, TEMPLATES_QUERY_KEY } from "~/features/fitness/queries";
import { templatesService } from "~/shared/api/fitnessService";
import { Button, Card, EmptyState, Flex, Typography } from "~/shared/ui";
import { VersionIcon } from "~/shared/ui/icons";

import { TemplateListSkeleton } from "./Skeleton";
import { TemplateCard } from "./TemplateCard";

import type { WorkoutTemplate } from "~/shared/api/fitnessTypes";

export const TemplateList = () => {
  const queryClient = useQueryClient();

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
    queryKey: [TEMPLATES_QUERY_KEY],
    queryFn: ({ pageParam }) => templatesService.list(pageParam),
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasNext ? lastPage.pagination.page + 1 : undefined;
    },
    initialPageParam: 0,
  });

  const templates = data ? data.pages.flatMap((page) => page.data) : [];

  const rowVirtualizer = useVirtualizer({
    count: hasNextPage ? templates.length + 1 : templates.length,
    getScrollElement: () => document.querySelector("main"),
    estimateSize: () => 72,
    gap: 20,
    overscan: 5,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();

  useEffect(() => {
    const lastVirtualItem = virtualItems[virtualItems.length - 1];
    if (!lastVirtualItem || isError) return;

    if (
      lastVirtualItem.index >= templates.length - 1 &&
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
    templates.length,
    isFetchingNextPage,
    isFetching,
    virtualItems,
  ]);

  const { mutate: deleteTemplate, isPending: isDeleting } = useMutation({
    mutationFn: templatesService.remove,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: [TEMPLATES_QUERY_KEY] });
      await queryClient.invalidateQueries({ queryKey: [TEMPLATE_DETAILS_QUERY_KEY] });
    },
  });

  const handleDeleteTemplate = (template: WorkoutTemplate) => {
    if (window.confirm("Удалить шаблон «" + template.name + "»?")) {
      deleteTemplate(template.id);
    }
  };

  if (isLoading) {
    return <TemplateListSkeleton />;
  }

  if (isError && templates.length === 0) {
    return (
      <EmptyState.Root>
        <EmptyState.Content>
          <EmptyState.Indicator>
            <VersionIcon size={48} />
          </EmptyState.Indicator>
          <Flex direction="column" align="center" rowGap={6}>
            <EmptyState.Title>Ошибка отображения</EmptyState.Title>
            <EmptyState.Description>Не удалось получить список шаблонов</EmptyState.Description>
          </Flex>
          <EmptyState.Actions>
            <Button onClick={() => refetch()}>Попробовать снова</Button>
          </EmptyState.Actions>
        </EmptyState.Content>
      </EmptyState.Root>
    );
  }

  if (templates.length === 0) {
    return (
      <EmptyState.Root>
        <EmptyState.Content>
          <EmptyState.Indicator>
            <VersionIcon size={48} />
          </EmptyState.Indicator>
          <Flex direction="column" align="center" rowGap={6}>
            <EmptyState.Title>Пока нет шаблонов</EmptyState.Title>
            <EmptyState.Description>
              Создайте шаблон и добавьте в него упражнения
            </EmptyState.Description>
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
            const template = templates[item.index];

            if (!template) return null;

            return (
              <TemplateCard
                key={item.key}
                data-index={item.index}
                ref={rowVirtualizer.measureElement}
                template={template}
                isDeleting={isDeleting}
                onDelete={handleDeleteTemplate}
              />
            );
          })}
        </Flex>
      </div>
      {isError && (
        <Card variant="primary">
          <Flex direction="column" align="center" rowGap={12}>
            <Typography variant="text_2" align="center">
              Возникли ошибки при подгрузке шаблонов
            </Typography>
            <Button disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>
              Попробовать снова
            </Button>
          </Flex>
        </Card>
      )}
      {isFetchingNextPage && <TemplateCard.Skeleton />}
    </Flex>
  );
};
