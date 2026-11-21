import { useEffect } from "react";

export function isTextField(element: EventTarget | null): element is HTMLElement {
  if (element instanceof HTMLElement && element.isContentEditable) return true;
  if (element instanceof HTMLTextAreaElement) return !element.readOnly && !element.disabled;
  return (
    element instanceof HTMLInputElement &&
    !element.readOnly &&
    !element.disabled &&
    ["text", "search", "email", "password", "tel", "url", "number"].includes(element.type)
  );
}

function getField(target: EventTarget | null) {
  if (!(target instanceof Element)) return null;
  const element = target.closest("input, textarea, [contenteditable], label");
  const field = element instanceof HTMLLabelElement ? element.control : element;
  return isTextField(field) ? field : null;
}

export function useStableInputFocus() {
  useEffect(() => {
    if (!matchMedia("(any-pointer: coarse)").matches) return;
    let touch: { field: HTMLElement; x: number; y: number } | null = null;
    let refocusing = false;
    const start = (event: TouchEvent) => {
      const field = getField(event.target);
      const point = event.touches[0];
      touch =
        field && point && event.touches.length === 1
          ? { field, x: point.clientX, y: point.clientY }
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
      const field = touch?.field;
      touch = null;
      if (!field || document.activeElement === field || event.defaultPrevented) return;
      // Нативный фокус Safari центрирует всё окно даже для уже видимого поля.
      event.preventDefault();
      field.focus({ preventScroll: true });
    };
    const blur = (event: FocusEvent) => {
      const next = event.relatedTarget;
      if (!isTextField(next) || refocusing) return;
      // Системные стрелки клавиатуры должны прокручивать список, а не окно.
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
    return () => {
      document.removeEventListener("touchstart", start, true);
      document.removeEventListener("touchmove", move, true);
      document.removeEventListener("touchend", end, true);
      document.removeEventListener("touchcancel", cancel, true);
      document.removeEventListener("blur", blur, true);
    };
  }, []);
}
