import { Link } from "@tanstack/react-router";

import { Card, Flex, IconButton } from "~/shared/ui";
import { PencilIcon, TrashIcon } from "~/shared/ui/icons";

import { TemplateCardSkeleton } from "./Skeleton";

import type { HTMLAttributes, Ref } from "react";
import type { WorkoutTemplate } from "~/shared/api/fitnessTypes";

export type TemplateCardProps = HTMLAttributes<HTMLOrSVGElement> & {
  ref?: Ref<HTMLElement>;
  template: WorkoutTemplate;
  isDeleting: boolean;
  onDelete: (template: WorkoutTemplate) => void;
};

export function TemplateCard({ template, isDeleting, onDelete, ...rest }: TemplateCardProps) {
  return (
    <Card as="li" {...rest}>
      <Card.Header>
        <Card.Title>{template.name}</Card.Title>
        <Flex columnGap={12}>
          <Link to="/templates/$templateId" params={{ templateId: template.id }}>
            <IconButton size="m" variant="outline">
              <PencilIcon />
            </IconButton>
          </Link>
          <IconButton
            color="alert"
            size="m"
            variant="outline"
            disabled={isDeleting}
            onClick={() => onDelete(template)}
          >
            <TrashIcon />
          </IconButton>
        </Flex>
      </Card.Header>
    </Card>
  );
}

TemplateCard.Skeleton = TemplateCardSkeleton;
