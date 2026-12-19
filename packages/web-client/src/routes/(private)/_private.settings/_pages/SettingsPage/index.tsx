import { z } from "zod";

import { SignOutButton, useAuthStore } from "~/features/auth";
import { SelectField, useForm } from "~/features/form";
import { useTheme } from "~/shared/theme";
import { PageContent, Typography } from "~/shared/ui";

import type { Theme } from "~/shared/theme/types";

const selectThemeOptions = [
  { value: "system", label: "Как в системе" },
  { value: "light", label: "Светлая" },
  { value: "dark", label: "Тёмная" },
];

const settingsSchema = z.object({
  theme: z.enum(["system", "light", "dark"]),
});

export function SettingsPage() {
  const login = useAuthStore((state) => state.user?.login);

  const { theme, changeTheme } = useTheme();

  const { control } = useForm({
    schema: settingsSchema,
    defaultValues: { theme },
  });

  return (
    <PageContent>
      <PageContent.Header>Настройки</PageContent.Header>
      <PageContent.Body>
        <Typography>Логин — {login}</Typography>
        <SelectField
          name="theme"
          buttonSize="l"
          control={control}
          label="Тема"
          onChange={(value) => changeTheme((value || "system") as Theme)}
          options={selectThemeOptions}
        />
        <SignOutButton />
      </PageContent.Body>
    </PageContent>
  );
}
