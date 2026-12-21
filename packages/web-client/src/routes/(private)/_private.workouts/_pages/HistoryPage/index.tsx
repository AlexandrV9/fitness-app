import { PageContent } from "~/shared/ui";

import { HistoryList } from "./HistoryList";

export function HistoryPage() {
  return (
    <PageContent>
      <PageContent.Header>История тренировок</PageContent.Header>
      <PageContent.Body>
        <HistoryList />
      </PageContent.Body>
    </PageContent>
  );
}
