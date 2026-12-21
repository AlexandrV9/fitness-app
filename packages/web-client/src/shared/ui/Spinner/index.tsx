import cx from "clsx";

import styles from "./Spinner.module.css";

import type { CSSProperties } from "react";

export type SpinnerProps = {
  size?: number;
  borderWidth?: number;
  className?: string;
};

export function Spinner({ size = 40, borderWidth = 3, className }: SpinnerProps) {
  return (
    <div
      className={cx(styles.spinner, className)}
      style={
        {
          "--spinner-size": `${size}px`,
          "--spinner-border-width": `${borderWidth}px`,
        } as CSSProperties
      }
    />
  );
}
