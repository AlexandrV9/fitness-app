import { useEffect } from "react";

import {
  COARSE_POINTER_QUERY,
  KEYBOARD_OPEN_THRESHOLD_PX,
  KEYBOARD_STILL_OPEN_THRESHOLD_PX,
  REDUCED_MOTION_QUERY,
} from "./constants";
import { isTextField } from "./isTextField";
import { revealFocusedField } from "./revealFocusedField";

function isKeyboardOpen(fullHeight: number, viewportHeight: number, wasOpen: boolean) {
  const shrink = fullHeight - viewportHeight;
  const threshold = wasOpen ? KEYBOARD_STILL_OPEN_THRESHOLD_PX : KEYBOARD_OPEN_THRESHOLD_PX;
  return shrink > threshold;
}

function applyViewportCss(
  root: HTMLElement,
  layoutHeight: number,
  viewportHeight: number,
  keyboardOpen: boolean,
) {
  const keyboardHeight = keyboardOpen ? Math.max(0, layoutHeight - viewportHeight) : 0;
  root.style.setProperty("--app-layout-height", `${layoutHeight}px`);
  root.style.setProperty("--app-viewport-height", `${viewportHeight}px`);
  root.style.setProperty("--app-keyboard-height", `${keyboardHeight}px`);
}

function clearViewportCss(root: HTMLElement) {
  root.style.removeProperty("--app-layout-height");
  root.style.removeProperty("--app-viewport-height");
  root.style.removeProperty("--app-keyboard-height");
  delete root.dataset.keyboardOpen;
}

/**
 * Keeps layout CSS vars in sync with visualViewport and scrolls the focused
 * field into view when the soft keyboard changes the visible height.
 */
export function useViewportMetrics() {
  useEffect(() => {
    const viewport = window.visualViewport;
    const root = document.documentElement;
    const isTouchDevice = matchMedia(COARSE_POINTER_QUERY).matches;
    const reduceMotionQuery = matchMedia(REDUCED_MOTION_QUERY);
    let reduceMotion = reduceMotionQuery.matches;

    let layoutHeight = root.clientHeight;
    let layoutWidth = root.clientWidth;
    let keyboardOpen = false;
    let frameId = 0;

    const onReducedMotionChange = () => {
      reduceMotion = reduceMotionQuery.matches;
    };

    const update = () => {
      const viewportHeight = viewport?.height ?? window.innerHeight;
      const activeElement = document.activeElement;
      const editing = isTextField(activeElement);

      // Freeze layout height while the keyboard is up so the shell does not jump.
      const widthChanged = root.clientWidth !== layoutWidth;
      const canRefreshLayoutHeight = !isTouchDevice || (!editing && !keyboardOpen);
      if (widthChanged || canRefreshLayoutHeight) {
        layoutHeight = Math.max(root.clientHeight, viewportHeight);
        layoutWidth = root.clientWidth;
      }

      // Stay "open" after focus leaves until the viewport grows back.
      keyboardOpen =
        isKeyboardOpen(layoutHeight, viewportHeight, keyboardOpen) && (editing || keyboardOpen);

      // Collapse as soon as focus leaves so the closing transition runs in one go.
      const keyboardActive = keyboardOpen && editing;
      root.dataset.keyboardOpen = String(keyboardActive);
      applyViewportCss(root, layoutHeight, viewportHeight, keyboardActive);

      if (window.scrollY !== 0 || (viewport && viewport.offsetTop !== 0)) {
        window.scrollTo(0, 0);
      }

      if (editing) {
        revealFocusedField(activeElement, viewportHeight, keyboardOpen, reduceMotion);
      }
    };

    const scheduleUpdate = () => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(update);
    };

    update();

    reduceMotionQuery.addEventListener("change", onReducedMotionChange);
    viewport?.addEventListener("resize", scheduleUpdate);
    viewport?.addEventListener("scroll", scheduleUpdate);
    window.addEventListener("resize", scheduleUpdate);
    document.addEventListener("focusin", scheduleUpdate);
    document.addEventListener("focusout", scheduleUpdate);

    return () => {
      cancelAnimationFrame(frameId);
      reduceMotionQuery.removeEventListener("change", onReducedMotionChange);
      viewport?.removeEventListener("resize", scheduleUpdate);
      viewport?.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      document.removeEventListener("focusin", scheduleUpdate);
      document.removeEventListener("focusout", scheduleUpdate);
      clearViewportCss(root);
    };
  }, []);
}
