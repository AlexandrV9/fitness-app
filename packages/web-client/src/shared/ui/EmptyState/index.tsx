import cx from "clsx";

import { Typography } from "../Typography";
import styles from "./EmptyState.module.css";

import type { ReactNode } from "react";

export type EmptyStatePartProps = {
  children: ReactNode;
  className?: string;
};

function Root({ children, className }: EmptyStatePartProps) {
  return <div className={cx(styles.root, className)}>{children}</div>;
}

function Content({ children, className }: EmptyStatePartProps) {
  return <div className={cx(styles.content, className)}>{children}</div>;
}

function Indicator({ children, className }: EmptyStatePartProps) {
  return <div className={cx(styles.indicator, className)}>{children}</div>;
}

function Title({ children, className }: EmptyStatePartProps) {
  return (
    <Typography variant="h_3" align="center" className={cx(styles.title, className)}>
      {children}
    </Typography>
  );
}

function Description({ children, className }: EmptyStatePartProps) {
  return (
    <Typography variant="text_2" align="center" className={cx(styles.description, className)}>
      {children}
    </Typography>
  );
}

function Actions({ children, className }: EmptyStatePartProps) {
  return <div className={cx(styles.actions, className)}>{children}</div>;
}

export const EmptyState = Object.assign(Root, {
  Root,
  Content,
  Indicator,
  Title,
  Description,
  Actions,
});
