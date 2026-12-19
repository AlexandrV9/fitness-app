import { useDialog } from "@ark-ui/react/dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import {
  TEMPLATE_DETAILS_QUERY_KEY,
  TEMPLATES_QUERY_KEY,
  templatesQueryOptions,
} from "~/features/fitness/queries";
import { templatesService } from "~/shared/api/fitnessService";
import { Button, Card, EmptyState, Flex, Pagination } from "~/shared/ui";
import { PencilIcon, TrashIcon, VersionIcon } from "~/shared/ui/icons";

import { EditTemplateDialog } from "../EditTemplateDialog";

import type { WorkoutTemplate } from "~/shared/api/fitnessTypes";

export const TemplateList = () => {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(0);

  const editTemplateDialog = useDialog();

  const [editedTemplate, setEditedTemplate] = useState<WorkoutTemplate | null>(null);

  const {
    data: responseData,
    isError,
    isPending,
    isFetching,
  } = useQuery(templatesQueryOptions(page));

  const { mutate: deleteTemplate, isPending: isPendingDeleteTemplate } = useMutation({
    mutationFn: templatesService.remove,
    onSuccess: async () => {
      if (responseData?.data.length === 1 && page > 0) {
        setPage(page - 1);
      }

      await queryClient.invalidateQueries({ queryKey: [TEMPLATES_QUERY_KEY] });
      await queryClient.invalidateQueries({ queryKey: [TEMPLATE_DETAILS_QUERY_KEY] });
    },
  });

  const handleEditTemplate = (template: WorkoutTemplate) => {
    setEditedTemplate(template);
    editTemplateDialog.setOpen(true);
  };

  const handleDeleteTemplate = (template: WorkoutTemplate) => {
    if (window.confirm("Удалить шаблон «" + template.name + "»?")) {
      deleteTemplate(template.id);
    }
  };

  if (isError) {
    return null;
  }

  if (isPending) {
    return null;
  }

  if (!responseData) {
    return null;
  }

  const { data: templates, pagination } = responseData;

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
    <>
      <Flex
        as="ul"
        direction="column"
        rowGap={20}
        style={{ listStyle: "none", margin: 0, padding: 0 }}
      >
        {templates.map((template) => (
          <Card key={template.id} as="li">
            <Card.Header>
              <Card.Title>{template.name}</Card.Title>
              <Flex columnGap={8}>
                <Button size="m" variant="outline" onClick={() => handleEditTemplate(template)}>
                  <PencilIcon />
                </Button>
                <Button
                  size="m"
                  variant="outline"
                  color="alert"
                  disabled={isPendingDeleteTemplate}
                  onClick={() => handleDeleteTemplate(template)}
                >
                  <TrashIcon />
                </Button>
              </Flex>
            </Card.Header>
          </Card>
        ))}
      </Flex>
      {templates && <Pagination pagination={pagination} onChange={setPage} disabled={isFetching} />}
      <EditTemplateDialog dialog={editTemplateDialog} />
    </>
  );
};
