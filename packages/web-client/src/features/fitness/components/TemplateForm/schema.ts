import z from "zod";

import { MAX_EXERCISES } from "./constants";

export const templateFormSchema = z.object({
  name: z.string().trim().min(1, "Введите название").max(100, "Максимум 100 символов"),
  exercises: z
    .array(
      z.object({
        exerciseId: z.string(),
        name: z.string(),
        plannedSets: z.number().nullable(),
      }),
    )
    .min(1, "Выберите хотя бы одно упражнение")
    .max(MAX_EXERCISES, `Максимум ${MAX_EXERCISES} упражнений`),
});

export type TemplateFormValues = z.input<typeof templateFormSchema>;
