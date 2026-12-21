import { TextInputField } from "~/features/form";
import { Card } from "~/shared/ui";

import type { Control } from "react-hook-form";
import type { TemplateFormValues } from "../schema";

export type MainInfoStepProps = {
  control: Control<TemplateFormValues>;
};

export function MainInfoStep({ control }: MainInfoStepProps) {
  return (
    <Card>
      <Card.Header>
        <Card.Title>Название тренировки</Card.Title>
      </Card.Header>
      <TextInputField
        control={control}
        name="name"
        label="Название тренировки"
        placeholder="Full Body"
        maxLength={100}
        required
        fullWidth
      />
    </Card>
  );
}
