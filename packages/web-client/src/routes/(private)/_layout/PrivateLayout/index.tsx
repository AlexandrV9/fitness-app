import { Outlet, useElementScrollRestoration } from "@tanstack/react-router";
import { useId } from "react";

import { useAuthStore } from "~/features/auth";
import { ScrollArea, Typography } from "~/shared/ui";
import { Header, NavBar, useHeaderLeftContent, useHeaderRightContent } from "~/widgets";

import styles from "./PrivateLayout.module.css";

export function PrivateLayout() {
  const containerId = useId();

  const status = useAuthStore((state) => state.status);
  const login = useAuthStore((state) => state.user?.login);

  useElementScrollRestoration({ id: containerId });
  useHeaderLeftContent(<Typography>{login}</Typography>);
  useHeaderRightContent(null);

  if (status === "UNAUTHENTICATED") {
    return null;
  }

  return (
    <div className={styles.root}>
      <div className={styles.topSafeArea} />
      <Header />
      <ScrollArea as="main" className={styles.main} data-scroll-restoration-id={containerId}>
        <Outlet />
      </ScrollArea>
      <NavBar />
    </div>
  );
}
