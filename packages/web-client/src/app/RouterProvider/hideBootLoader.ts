const BOOT_LOADER_ID = "boot-loader";
const BOOT_LOADER_HIDDEN_CLASS = "boot-loader_hidden";

export function hideBootLoader() {
  const loader = document.getElementById(BOOT_LOADER_ID);
  if (!loader) return;

  loader.addEventListener("transitionend", () => loader.remove(), { once: true });
  loader.classList.add(BOOT_LOADER_HIDDEN_CLASS);
}
