import styles from "./PendingComponent.module.css";

export function PendingComponent() {
  return (
    <div className={styles.root}>
      <div className={styles.spinner} />
    </div>
  );
}
