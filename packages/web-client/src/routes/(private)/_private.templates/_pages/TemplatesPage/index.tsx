import { Link } from "@tanstack/react-router";

import { TemplateList } from "~/features/templates";
import { PageContent } from "~/shared/ui";

export function TemplatesPage() {
  return (
    <PageContent>
      <PageContent.Header actions={<Link to="/templates/new">Создать шаблон</Link>}>
        Шаблоны тренировок
      </PageContent.Header>
      <PageContent.Body>
        <TemplateList />
      </PageContent.Body>
    </PageContent>
  );
}
