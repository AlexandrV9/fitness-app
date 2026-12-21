import { Spinner } from "~/shared/ui";

import styles from "./PendingComponent.module.css";

export function PendingComponent() {
  return (
    <div className={styles.root}>
      <Spinner />
    </div>
  );
}
