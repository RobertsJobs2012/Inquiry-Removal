/* Synchronous, same-origin startup keeps the initial paint in the right scheme. */
(() => {
  const key = "ir-appearance-v1";
  const root = document.documentElement;
  const system =
    typeof matchMedia === "function"
      ? matchMedia("(prefers-color-scheme: dark)")
      : null;
  const normalize = (value) =>
    value === "light" || value === "dark" ? value : "system";
  let preference = "system";
  try {
    preference = normalize(localStorage.getItem(key));
  } catch {
    // Storage can be blocked; the selector still works for this page.
  }
  const apply = () => {
    const theme =
      preference === "system"
        ? system?.matches
          ? "dark"
          : "light"
        : preference;
    root.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#081B2C" : "#F8FAFC");
    document.querySelectorAll("[data-appearance]").forEach((select) => {
      select.value = preference;
    });
  };
  root.dataset.appearanceReady = "";
  apply();
  document.addEventListener("DOMContentLoaded", apply, { once: true });
  system?.addEventListener("change", () => {
    if (preference === "system") apply();
  });
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) {
      preference = normalize(event.newValue);
      apply();
    }
  });
  document.addEventListener("change", (event) => {
    if (
      !(event.target instanceof HTMLSelectElement) ||
      !event.target.matches("[data-appearance]")
    )
      return;
    preference = normalize(event.target.value);
    try {
      localStorage.setItem(key, preference);
    } catch {
      // Apply locally even if persistent storage is unavailable.
    }
    apply();
  });
})();
