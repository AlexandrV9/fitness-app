import cx from "clsx";

import styles from "./Divider.module.css";

export type DividerProps = { className?: string; vertical?: boolean };

export function Divider({ className, vertical = false }: DividerProps) {
  return (
    <div className={cx(styles.root, vertical ? styles.vertical : styles.horizontal, className)} />
  );
}
