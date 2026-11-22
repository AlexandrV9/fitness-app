const TEXT_INPUT_TYPES = new Set(["text", "search", "email", "password", "tel", "url", "number"]);

export function isTextField(element: EventTarget | null): element is HTMLElement {
  if (element instanceof HTMLElement && element.isContentEditable) {
    return true;
  }

  if (element instanceof HTMLTextAreaElement) {
    return !element.readOnly && !element.disabled;
  }

  return (
    element instanceof HTMLInputElement &&
    !element.readOnly &&
    !element.disabled &&
    TEXT_INPUT_TYPES.has(element.type)
  );
}
