const themeSelect = document.querySelector(".theme-picker select");
const page = document.querySelector("main");
const themeStorageKey = "piano-beats-theme-v2";

function applyTheme(theme) {
  page.classList.replace("theme-" + themeSelect.dataset.activeTheme, "theme-" + theme);
  themeSelect.dataset.activeTheme = theme;
}

themeSelect.dataset.activeTheme = themeSelect.value;

try {
  const savedTheme = window.localStorage.getItem(themeStorageKey);
  if (Array.from(themeSelect.options).some((option) => option.value === savedTheme)) {
    themeSelect.value = savedTheme;
    applyTheme(savedTheme);
  }
} catch {
  // The selector still works when the browser blocks local storage.
}

themeSelect.addEventListener("change", () => {
  applyTheme(themeSelect.value);
  try {
    window.localStorage.setItem(themeStorageKey, themeSelect.value);
  } catch {
    // Keep the selected theme for this visit.
  }
});
