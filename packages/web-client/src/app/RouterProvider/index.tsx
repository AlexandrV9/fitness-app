import { RouterProvider as BaseRouterProvider, createRouter } from "@tanstack/react-router";
import { useEffect } from "react";

import { routeTree } from "~/routeTree.gen";
import { queryClient } from "~/shared/config";
import { PendingComponent } from "~/shared/libs";

import { hideBootLoader } from "./hideBootLoader";

const router = createRouter({
  routeTree,
  scrollRestoration: true,
  defaultPreload: "intent",
  defaultPendingMs: 0,
  defaultPendingMinMs: 200,
  defaultPendingComponent: PendingComponent,
  context: {
    queryClient,
  },
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export const RouterProvider = () => {
  useEffect(() => {
    const unsubscribe = router.subscribe("onResolved", () => {
      hideBootLoader();
      unsubscribe();
    });

    return unsubscribe;
  }, []);

  return <BaseRouterProvider router={router} />;
};
