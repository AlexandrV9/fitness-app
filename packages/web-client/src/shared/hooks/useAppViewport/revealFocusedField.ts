import { FIELD_EDGE_PADDING_PX } from "./constants";

function isScrollableY(element: HTMLElement) {
  const { overflowY } = getComputedStyle(element);
  return /(auto|scroll)/.test(overflowY) && element.scrollHeight > element.clientHeight;
}

function findScrollParent(field: HTMLElement) {
  let parent = field.parentElement;
  while (parent && parent !== document.body) {
    if (isScrollableY(parent)) return parent;
    parent = parent.parentElement;
  }
  return null;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

/** Scroll the nearest overflow parent so the focused field stays visible. */
export function revealFocusedField(
  field: HTMLElement,
  viewportHeight: number,
  keyboardOpen: boolean,
  reduceMotion: boolean,
) {
  const parent = findScrollParent(field);
  if (!parent) return;

  const style = getComputedStyle(parent);
  const bounds = parent.getBoundingClientRect();
  const rect = field.getBoundingClientRect();
  const scrollPaddingBottom = parseFloat(style.scrollPaddingBottom) || 0;
  const margin = keyboardOpen
    ? FIELD_EDGE_PADDING_PX
    : Math.max(FIELD_EDGE_PADDING_PX, scrollPaddingBottom);
  const top = Math.max(0, bounds.top) + FIELD_EDGE_PADDING_PX;
  const bottom = Math.min(viewportHeight, bounds.bottom) - margin;
  const delta = rect.top < top ? rect.top - top : Math.max(0, rect.bottom - bottom);

  if (Math.abs(delta) <= 1) return;

  parent.scrollTo({
    top: clamp(parent.scrollTop + delta, 0, parent.scrollHeight - parent.clientHeight),
    behavior: reduceMotion ? "instant" : "smooth",
  });
}
