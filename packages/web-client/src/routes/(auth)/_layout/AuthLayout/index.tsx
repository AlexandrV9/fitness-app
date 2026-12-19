import { Outlet } from "@tanstack/react-router";

import { ScrollArea } from "~/shared/ui";

import styles from "./AuthLayout.module.css";

export function AuthLayout() {
  return (
    <div className={styles.root}>
      <div className={styles.topSafeArea} />
      <ScrollArea as="main" className={styles.main}>
        <Outlet />
      </ScrollArea>
    </div>
  );
}
