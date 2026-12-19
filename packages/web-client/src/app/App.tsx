import "~/shared/config/axios";
import "./styles/normalize.css";
import "~/shared/styles/variable.css";
import "./styles/index.css";
import { QueryClientProvider } from "@tanstack/react-query";

import { queryClient } from "~/shared/config";
import { useAppViewport, useDisableZoom } from "~/shared/hooks";
import { ThemeProvider } from "~/shared/theme";
import { ToastContainer } from "~/shared/ui";

import { RouterProvider } from "./RouterProvider";

export const App = () => {
  useDisableZoom();
  useAppViewport();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <RouterProvider />
        <ToastContainer />
      </ThemeProvider>
    </QueryClientProvider>
  );
};
