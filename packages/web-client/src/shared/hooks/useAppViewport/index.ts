import { useEffect } from "react";

import { isTextField, useStableInputFocus } from "./useStableInputFocus";

function revealField(field: HTMLElement, height: number, keyboardOpen: boolean) {
  let parent = field.parentElement;
  while (parent && parent !== document.body) {
    const style = getComputedStyle(parent);
    if (/(auto|scroll)/.test(style.overflowY) && parent.scrollHeight > parent.clientHeight) {
      const bounds = parent.getBoundingClientRect();
      const rect = field.getBoundingClientRect();
      const margin = keyboardOpen ? 12 : Math.max(12, parseFloat(style.scrollPaddingBottom) || 0);
      const top = Math.max(0, bounds.top) + 12;
      const bottom = Math.min(height, bounds.bottom) - margin;
      const delta = rect.top < top ? rect.top - top : Math.max(0, rect.bottom - bottom);
      // Видимое поле не трогаем; перекрытое поднимаем ровно на нужное расстояние.
      if (Math.abs(delta) > 1) {
        parent.scrollTo({
          top: Math.max(
            0,
            Math.min(parent.scrollHeight - parent.clientHeight, parent.scrollTop + delta),
          ),
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
      }
      return;
    }
    parent = parent.parentElement;
  }
}

export function useAppViewport() {
  useStableInputFocus();
  useEffect(() => {
    const viewport = window.visualViewport;
    const root = document.documentElement;
    const touchDevice = matchMedia("(any-pointer: coarse)").matches;
    let fullHeight = root.clientHeight;
    let width = root.clientWidth;
    let keyboardOpen = false;
    let frame = 0;
    const update = () => {
      const height = viewport?.height ?? window.innerHeight;
      const active = document.activeElement;
      const editing = isTextField(active);
      if (root.clientWidth !== width || !touchDevice || (!editing && !keyboardOpen)) {
        fullHeight = Math.max(root.clientHeight, height);
        width = root.clientWidth;
      }
      keyboardOpen = fullHeight - height > (keyboardOpen ? 1 : 80) && (editing || keyboardOpen);
      root.dataset.keyboardOpen = String(keyboardOpen);
      // Оболочка стабильна; клавиатура ограничивает только область прокрутки.
      root.style.setProperty("--app-layout-height", `${fullHeight}px`);
      root.style.setProperty("--app-viewport-height", `${height}px`);
      if (editing) revealField(active, height, keyboardOpen);
    };
    const scheduleUpdate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    viewport?.addEventListener("resize", scheduleUpdate);
    window.addEventListener("resize", scheduleUpdate);
    document.addEventListener("focusin", scheduleUpdate);
    document.addEventListener("focusout", scheduleUpdate);
    return () => {
      cancelAnimationFrame(frame);
      viewport?.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      document.removeEventListener("focusin", scheduleUpdate);
      document.removeEventListener("focusout", scheduleUpdate);
      root.style.removeProperty("--app-layout-height");
      root.style.removeProperty("--app-viewport-height");
      delete root.dataset.keyboardOpen;
    };
  }, []);
}
