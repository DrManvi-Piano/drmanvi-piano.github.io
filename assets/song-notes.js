/* Song Notes category filter controller for Bollywood Songs & Hollywood Songs */
(() => {
  const filterContainer = document.querySelector(".song-notes-section .notes-filters");
  const categoriesGrid = document.querySelector(".song-notes-categories");
  if (!filterContainer || !categoriesGrid) return;

  const filterButtons = Array.from(filterContainer.querySelectorAll("button[data-filter]"));
  const categoryPanels = Array.from(categoriesGrid.querySelectorAll(".song-category-panel[data-category]"));

  function applyFilter(filter) {
    const validFilter =
      filter === "bollywood" || filter === "hollywood" ? filter : "all";

    filterButtons.forEach((btn) => {
      const isActive = btn.dataset.filter === validFilter;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    categoriesGrid.classList.toggle("is-filtered", validFilter !== "all");

    categoryPanels.forEach((panel) => {
      const shouldShow =
        validFilter === "all" || panel.dataset.category === validFilter;
      panel.hidden = !shouldShow;
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFilter(btn.dataset.filter || "all");
    });
  });

  function syncFromHash() {
    if (window.location.hash === "#bollywood-songs") {
      applyFilter("all");
    } else if (window.location.hash === "#hollywood-songs") {
      applyFilter("all");
    }
  }

  window.addEventListener("hashchange", syncFromHash);
  applyFilter("all");
})();
