import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { TemplateDetail, TemplateExerciseInput } from "~/shared/api/fitnessTypes";

export type TemplateDraftStep = 1 | 2 | 3;
export type SelectedExercise = TemplateExerciseInput & { name: string };

export type TemplateDraft = {
  step: TemplateDraftStep;
  name: string;
  selected: SelectedExercise[];
};

export function createInitialTemplateDraft(template?: TemplateDetail): TemplateDraft {
  if (!template) {
    return {
      step: 1,
      name: "",
      selected: [],
    };
  }

  return {
    step: 1,
    name: template.name,
    selected: [...template.exercises]
      .sort((a, b) => a.position - b.position)
      .map((item) => ({
        exerciseId: item.exerciseId,
        name: item.name,
        plannedSets: item.plannedSets ?? 1,
      })),
  };
}

type TemplateDraftStore = {
  activeDraftKey: string | null;
  drafts: Record<string, TemplateDraft>;
  setActiveDraftKey: (key: string | null) => void;
  updateDraft: (
    key: string,
    fallback: TemplateDraft,
    updater: (draft: TemplateDraft) => TemplateDraft,
  ) => void;
  resetDraft: (key: string) => void;
};

export const useTemplateDraftStore = create<TemplateDraftStore>()(
  persist(
    (set) => ({
      activeDraftKey: null,
      drafts: {},
      setActiveDraftKey: (key) => set({ activeDraftKey: key }),
      updateDraft: (key, fallback, updater) =>
        set((state) => ({
          activeDraftKey: key,
          drafts: {
            ...state.drafts,
            [key]: updater(state.drafts[key] ?? fallback),
          },
        })),
      resetDraft: (key) =>
        set((state) => {
          const { [key]: _removed, ...rest } = state.drafts;
          return {
            activeDraftKey: state.activeDraftKey === key ? null : state.activeDraftKey,
            drafts: rest,
          };
        }),
    }),
    {
      name: "template-form-drafts",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
