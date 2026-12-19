import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/(private)/_private/")({
  beforeLoad: () => {
    throw redirect({ to: "/home" });
  },
});
