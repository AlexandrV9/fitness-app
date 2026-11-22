import { useStableInputFocus } from "./useStableInputFocus";
import { useViewportMetrics } from "./useViewportMetrics";

/**
 * iOS/PWA viewport shell:
 * - stable text-field focus without window jumps
 * - CSS vars `--app-layout-height` / `--app-viewport-height`
 * - `html[data-keyboard-open]` for layout tweaks
 */
export function useAppViewport() {
  useStableInputFocus();
  useViewportMetrics();
}
