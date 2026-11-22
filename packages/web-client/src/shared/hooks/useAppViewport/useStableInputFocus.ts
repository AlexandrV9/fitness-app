import { useEffect } from "react";

import { COARSE_POINTER_QUERY } from "./constants";
import { isTextField } from "./isTextField";

function getField(target: EventTarget | null) {
  if (!(target instanceof Element)) {
    return null;
  }

  const element = target.closest("input, textarea, [contenteditable], label, a, button, select");

  const field = element instanceof HTMLLabelElement ? element.control : element;

  return isTextField(field)
    ? { field, fromLabel: element instanceof HTMLLabelElement }
    : null;
}

/** Prevent Safari from scrolling the whole window when focusing text fields. */
export function useStableInputFocus() {
  useEffect(() => {
    if (!matchMedia(COARSE_POINTER_QUERY).matches) return;

    let touch: { field: HTMLElement; fromLabel: boolean; x: number; y: number } | null = null;
    let refocusing = false;

    const start = (event: TouchEvent) => {
      const target = getField(event.target);
      const point = event.touches[0];
      touch =
        target && point && event.touches.length === 1
          ? { ...target, x: point.clientX, y: point.clientY }
          : null;
    };

    const move = (event: TouchEvent) => {
      const point = event.touches[0];
      if (!point || !touch) return;
      if (Math.hypot(point.clientX - touch.x, point.clientY - touch.y) > 8) touch = null;
    };

    const cancel = () => {
      touch = null;
    };

    const end = (event: TouchEvent) => {
      const target = touch;
      touch = null;
      if (!target || event.defaultPrevented) return;
      // A label can focus its control again even when the keyboard was dismissed.
      if (document.activeElement === target.field && !target.fromLabel) return;
      event.preventDefault();
      target.field.focus({ preventScroll: true });
    };

    const click = (event: MouseEvent) => {
      const target = getField(event.target);
      if (!target?.fromLabel || event.defaultPrevented) return;
      // Cancel native label activation, which focuses without preventScroll.
      event.preventDefault();
      target.field.focus({ preventScroll: true });
    };

    const blur = (event: FocusEvent) => {
      const next = event.relatedTarget;
      if (!isTextField(next) || refocusing) return;
      // Keyboard next/prev should scroll the list, not the window.
      refocusing = true;
      try {
        next.focus({ preventScroll: true });
      } finally {
        refocusing = false;
      }
    };

    document.addEventListener("touchstart", start, { capture: true, passive: true });
    document.addEventListener("touchmove", move, { capture: true, passive: true });
    document.addEventListener("touchend", end, { capture: true, passive: false });
    document.addEventListener("touchcancel", cancel, true);
    document.addEventListener("blur", blur, true);
    document.addEventListener("click", click, true);

    return () => {
      document.removeEventListener("touchstart", start, true);
      document.removeEventListener("touchmove", move, true);
      document.removeEventListener("touchend", end, true);
      document.removeEventListener("touchcancel", cancel, true);
      document.removeEventListener("blur", blur, true);
      document.removeEventListener("click", click, true);
    };
  }, []);
}
