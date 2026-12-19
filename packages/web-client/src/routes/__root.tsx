import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";

import { NotFoundComponent, type RouterContext } from "~/shared/libs";

const RootLayout = () => {
  return <Outlet />;
};

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFoundComponent,
});
