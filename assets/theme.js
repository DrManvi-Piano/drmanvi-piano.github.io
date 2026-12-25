const themeSelect = document.querySelector(".theme-picker select");
const page = document.querySelector("main");
const themeStorageKey = "piano-beats-theme-v5";
const pianoImage = document.querySelector(".piano-image");

function syncThemeExtras(theme) {
  const isChristmas = theme === "christmas";
  document.body.classList.toggle("is-christmas", isChristmas);

  if (pianoImage) {
    const nextSrc = isChristmas
      ? pianoImage.dataset.christmasSrc
      : pianoImage.dataset.defaultSrc;
    if (nextSrc && pianoImage.getAttribute("src") !== nextSrc) {
      pianoImage.setAttribute("src", nextSrc);
    }
  }

  document.dispatchEvent(
    new CustomEvent("pianobeats:themechange", { detail: { theme } })
  );
}

function applyTheme(theme) {
  page.classList.replace("theme-" + themeSelect.dataset.activeTheme, "theme-" + theme);
  themeSelect.dataset.activeTheme = theme;
  syncThemeExtras(theme);
}

themeSelect.dataset.activeTheme = themeSelect.value;

try {
  const savedTheme = window.localStorage.getItem(themeStorageKey);
  if (Array.from(themeSelect.options).some((option) => option.value === savedTheme)) {
    themeSelect.value = savedTheme;
    applyTheme(savedTheme);
  } else {
    syncThemeExtras(themeSelect.value);
  }
} catch {
  // The selector still works when the browser blocks local storage.
  syncThemeExtras(themeSelect.value);
}

themeSelect.addEventListener("change", () => {
  applyTheme(themeSelect.value);
  try {
    window.localStorage.setItem(themeStorageKey, themeSelect.value);
  } catch {
    // Keep the selected theme for this visit.
  }
});
