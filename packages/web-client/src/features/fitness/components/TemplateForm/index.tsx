import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";

import { useForm } from "~/features/form";
import { templatesService } from "~/shared/api/fitnessService";
import { Button, Flex, Typography } from "~/shared/ui";

import { TEMPLATE_DETAILS_QUERY_KEY, TEMPLATES_QUERY_KEY } from "../../queries";
import {
  createInitialTemplateDraft,
  useTemplateDraftStore,
  type TemplateDraftStep as Step,
} from "../../stores/templateDraftStore";
import { ExercisesStep } from "./ExercisesStep";
import { MainInfoStep } from "./MainInfoStep";
import { ParametersStep } from "./ParametersStep";
import { templateFormSchema } from "./schema";

import type { TemplateDetail, TemplateInput } from "~/shared/api/fitnessTypes";

export function TemplateForm({ template }: { template?: TemplateDetail }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const draftKey = template?.id ?? "new";
  const initialDraft = useMemo(() => createInitialTemplateDraft(template), [template]);

  const draft = useTemplateDraftStore((state) => state.drafts[draftKey]) ?? initialDraft;
  const setActiveDraftKey = useTemplateDraftStore((state) => state.setActiveDraftKey);
  const updateDraft = useTemplateDraftStore((state) => state.updateDraft);
  const resetDraft = useTemplateDraftStore((state) => state.resetDraft);

  useEffect(() => {
    setActiveDraftKey(draftKey);
  }, [draftKey, setActiveDraftKey]);

  const { step } = draft;

  const setStep = (nextStep: Step) =>
    updateDraft(draftKey, initialDraft, (current) => ({ ...current, step: nextStep }));

  const { control, watch, getValues, setValue, handleSubmit } = useForm({
    schema: templateFormSchema,
    defaultValues: { name: draft.name, exercises: draft.selected },
  });

  useEffect(() => {
    const subscription = watch(() => {
      const { name, exercises } = getValues();
      updateDraft(draftKey, initialDraft, (current) => ({
        ...current,
        name,
        selected: exercises,
      }));
    });

    return () => subscription.unsubscribe();
  }, [watch, getValues, updateDraft, draftKey, initialDraft]);

  const [name, selected] = watch(["name", "exercises"]);

  const save = useMutation({
    mutationFn: (input: TemplateInput) =>
      template ? templatesService.update(template.id, input) : templatesService.create(input),
    onSuccess: async () => {
      resetDraft(draftKey);
      await queryClient.invalidateQueries({ queryKey: [TEMPLATES_QUERY_KEY] });
      await queryClient.invalidateQueries({ queryKey: [TEMPLATE_DETAILS_QUERY_KEY] });
      await navigate({ to: "/templates" });
    },
  });

  const canGoToStep2 = Boolean(name.trim());
  const canGoToStep3 = selected.length > 0;

  function setSelected(next: typeof selected) {
    setValue("exercises", next, { shouldDirty: true, shouldValidate: true });
  }

  function move(index: number, offset: number) {
    const next = [...selected];
    const target = index + offset;
    [next[index], next[target]] = [next[target], next[index]];
    setSelected(next);
  }

  function updatePlannedSets(index: number, value: string) {
    setSelected(
      selected.map((item, current) =>
        current === index ? { ...item, plannedSets: value === "" ? null : Number(value) } : item,
      ),
    );
  }

  return (
    <form
      onSubmit={handleSubmit((values) => {
        if (step !== 3) return;
        save.mutate({
          name: values.name,
          exercises: values.exercises.map(({ exerciseId, plannedSets }) => ({
            exerciseId,
            plannedSets,
          })),
        });
      })}
    >
      <fieldset disabled={save.isPending} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        <Flex direction="column" rowGap={20}>
          <Typography variant="text_2">
            Шаг {step} из 3{step === 1 && " — название"}
            {step === 2 && " — упражнения"}
            {step === 3 && " — параметры"}
          </Typography>
          {step === 1 && <MainInfoStep control={control} />}
          {step === 2 && <ExercisesStep control={control} />}
          {step === 3 && (
            <ParametersStep
              selected={selected}
              onPlannedSetsChange={updatePlannedSets}
              onMove={move}
            />
          )}
          <Flex justify="end" align="center" columnGap={8} wrap="wrap" rowGap={8}>
            {step === 1 ? (
              <Link to="/templates" onClick={() => resetDraft(draftKey)}>
                <Button variant="outline">Отмена</Button>
              </Link>
            ) : (
              <Button type="button" variant="outline" onClick={() => setStep((step - 1) as Step)}>
                Назад
              </Button>
            )}

            {step < 3 ? (
              <Button
                key="next"
                type="button"
                disabled={step === 1 ? !canGoToStep2 : !canGoToStep3}
                onClick={() => setStep((step + 1) as Step)}
              >
                Далее
              </Button>
            ) : (
              <Button
                key="submit"
                type="submit"
                disabled={save.isPending || selected.length === 0 || !name.trim()}
              >
                {save.isPending ? "Сохранение…" : "Сохранить шаблон"}
              </Button>
            )}
          </Flex>
        </Flex>
      </fieldset>
    </form>
  );
}
