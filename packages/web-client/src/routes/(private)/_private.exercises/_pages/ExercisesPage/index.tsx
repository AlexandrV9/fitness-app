import { Link } from "@tanstack/react-router";

import { PageContent } from "~/shared/ui";

import { ExerciseList } from "./ExerciseList";

export function ExercisesPage() {
  return (
    <PageContent>
      <PageContent.Header actions={<Link to="/exercises/new">Добавить упражнение</Link>}>
        Упражнения
      </PageContent.Header>
      <PageContent.Body>
        <ExerciseList />
      </PageContent.Body>
    </PageContent>
  );
}
