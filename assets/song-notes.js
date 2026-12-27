/* ==========================================================================
   Song Notes Catalog, Protected Preview & WhatsApp Purchase Controller
   Piano Beats with Dr. Manvi
   - Separate side-by-side scrollable columns for Hollywood & Bollywood songs
     with Scroll Up / Scroll Down controls and live search.
   - Only a small opening preview of preview-enabled songs is stored in code.
   - Pricing (configurable per song in USD, e.g. $1.50) appears only inside
     the WhatsApp Purchase Summary when a visitor clicks to purchase.
   ========================================================================== */
(() => {
  const WHATSAPP_NUMBER = "919730175224";
  const DEFAULT_PRICE_USD = 1.5;
  const LOGO_SRC = "assets/piano-beats-logo.png";

  // Songs with a live opening lyrics/notes preview popup
  const PREVIEW_SONGS = [
    {
      id: "my-heart-will-go-on",
      title: "My Heart Will Go On",
      subtitle: "Titanic Theme · Key of F · 3-Page Complete PDF",
      listSubtitle: "Titanic Theme · Key of F · Click to preview lyrics & chords",
      category: "hollywood",
      categoryLabel: "Hollywood Songs",
      pages: 3,
      priceUsd: 1.5,
      hasPreview: true,
      previewLabel: "Verse 1 (Opening Lyrics Preview):",
      previewPageLabel: "Page 1 of 3",
      previewPhrases: [
        {
          chords: "F              C",
          lyrics: "Every night in my dreams",
          notes: "F     F     F  F  E  F"
        },
        {
          chords: "  A#        C",
          lyrics: "I see you I feel you",
          notes: "F F E F   G A    G"
        },
        {
          chords: "F             C           A#",
          lyrics: "That is how I know you go on",
          notes: "F    F  F   F E    F   F  C"
        }
      ],
      lockedTitle: "Rest of the 3-page PDF is locked",
      lockedCaption:
        "Opening Music intro, Verse 2, full Chorus (“Near, Far, Wherever you are…”) & complete Chords guide unlock on purchase."
    }
  ];

  // Directory-listed songs available to purchase on WhatsApp (each can be
  // upgraded into PREVIEW_SONGS once its preview PDF is added)
  function buildDirectorySongs(titles, category, categoryLabel) {
    return titles.map((title, idx) => ({
      id:
        category +
        "-" +
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") +
        "-" +
        (idx + 1),
      title,
      listSubtitle: "Western piano notation PDF · Chords & melody",
      category,
      categoryLabel,
      pagesLabel: "Complete PDF Notes",
      priceUsd: DEFAULT_PRICE_USD,
      hasPreview: false
    }));
  }

  const HOLLYWOOD_DIRECTORY_SONGS = buildDirectorySongs(
    [
      "Bones",
      "Believer",
      "Faded",
      "Jingle Bells",
      "Memories",
      "Unstoppable",
      "Hundred Miles",
      "Despacito",
      "Harry Potter",
      "Cover Me in Sunshine",
      "Dance Monkey",
      "Proud of You",
      "Sunflower",
      "Mission Impossible",
      "Santa Claus",
      "The Final Countdown",
      "Twinkle Twinkle",
      "Waka Waka",
      "Merry Christmas",
      "Carol of the Bells",
      "Lavender",
      "Senorita",
      "Arabian Nights",
      "Pirates of the Caribbean",
      "Happy Birthday",
      "Raindrops on Roses"
    ],
    "hollywood",
    "Hollywood Songs"
  );

  const BOLLYWOOD_DIRECTORY_SONGS = buildDirectorySongs(
    [
      "Kal Ho Na Ho",
      "Main Agar Kahoon",
      "Teri Mitti",
      "Mere Naam Tu",
      "Lag Ja Gale",
      "O Saathi Re",
      "Rim Jhim Gire Sawan",
      "Vaaste",
      "Jeena Yahan Marna Yahan",
      "Pyar Manga Hai",
      "Ek Pyar Ka Nagma Hai",
      "Raata Lambiyaan",
      "Manike Mage Hithe",
      "Hum Tum",
      "Pal Ek Pal",
      "Pal Pal Dil Ke Paas",
      "Filhaal",
      "Roop Tera Mastana",
      "Pasoori",
      "Kesariya",
      "Kaun Tujhe",
      "Aaye Ho Meri",
      "Chup Chup Ke",
      "Namo Namo",
      "Lehra Do",
      "Kahin Dur Jab",
      "Humne Tumse Pyar Kitna"
    ],
    "bollywood",
    "Bollywood Songs"
  );

  const ALL_SONGS = [
    ...PREVIEW_SONGS,
    ...HOLLYWOOD_DIRECTORY_SONGS,
    ...BOLLYWOOD_DIRECTORY_SONGS
  ];

  const filterContainer = document.querySelector(".song-notes-section .notes-filters");
  const categoriesGrid = document.querySelector(".song-notes-categories");
  if (!filterContainer || !categoriesGrid) return;

  const filterButtons = Array.from(filterContainer.querySelectorAll("button[data-filter]"));
  const categoryPanels = Array.from(
    categoriesGrid.querySelectorAll(".song-category-panel[data-category]")
  );

  const previewModal = document.getElementById("song-preview-modal");
  const previewModalBody = document.getElementById("song-preview-modal-body");

  const checkoutModal = document.getElementById("song-checkout-modal");
  const checkoutList = document.getElementById("song-checkout-list");
  const checkoutCount = document.getElementById("song-checkout-count");
  const checkoutAmount = document.getElementById("song-checkout-amount");
  const checkoutMessage = document.getElementById("song-checkout-message");
  const checkoutWaLink = document.getElementById("song-checkout-wa-link");

  const selectedSongIds = new Set();

  const WHATSAPP_ICON_SVG =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.95L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.55 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.06 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.76.99 1-3.66-.24-.38a9.85 9.85 0 0 1-1.51-5.26c0-5.46 4.44-9.9 9.91-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.9-9.9 9.9Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z"/>' +
    "</svg>";

  const LOCK_ICON_SVG =
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>' +
    '<path d="M7 11V7a5 5 0 0 1 10 0v4"></path>' +
    "</svg>";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getSongPriceUsd(song) {
    const val = Number(song.priceUsd);
    return Number.isFinite(val) && val >= 0 ? val : DEFAULT_PRICE_USD;
  }

  function formatUsd(amount) {
    return `$${Number(amount).toFixed(2)}`;
  }

  function getSongPagesLabel(song) {
    if (song.pages) return `${song.pages}-Page PDF`;
    return song.pagesLabel || "Complete PDF Notes";
  }

  function renderSheetPreviewMarkup(song) {
    const phrasesHtml = (song.previewPhrases || [])
      .map(
        (phrase) =>
          '<div class="notation-phrase">' +
          (phrase.chords
            ? `<pre class="notation-chords">${escapeHtml(phrase.chords)}</pre>`
            : "") +
          (phrase.lyrics
            ? `<pre class="notation-lyrics">${escapeHtml(phrase.lyrics)}</pre>`
            : "") +
          `<pre class="notation-notes">${escapeHtml(phrase.notes)}</pre>` +
          "</div>"
      )
      .join("");

    return (
      '<div class="sheet-paper">' +
      '<span class="sheet-diagonal-mark" aria-hidden="true">Piano Beats Manvi</span>' +
      '<div class="sheet-paper-watermark">' +
      '<div class="sheet-paper-watermark-meta">' +
      "<span>Piano Beats with Dr. Manvi · Preview</span>" +
      `<span>${escapeHtml(song.previewPageLabel || `Page 1 of ${song.pages}`)}</span>` +
      "</div>" +
      `<img class="sheet-corner-logo" src="${LOGO_SRC}" alt="Piano Beats with Dr. Manvi logo" loading="lazy" />` +
      "</div>" +
      (song.previewLabel
        ? `<p class="sheet-section-label">${escapeHtml(song.previewLabel)}</p>`
        : "") +
      `<div class="notation-block">${phrasesHtml}</div>` +
      '<div class="locked-curtain">' +
      '<div class="locked-fake-lines" aria-hidden="true">' +
      "<div>X   X   X      X   X</div>" +
      "<div>• • • • • • •   • • • • • •</div>" +
      "<div>X      X       X</div>" +
      "<div>• • • • • • • • • • • • • •</div>" +
      "</div>" +
      '<div class="locked-fade">' +
      `<span class="locked-pill">${LOCK_ICON_SVG}${escapeHtml(song.lockedTitle)}</span>` +
      `<p class="locked-caption">${escapeHtml(song.lockedCaption)}</p>` +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function renderScrollableColumn(category, songs) {
    const categoryLabel =
      category === "bollywood" ? "Bollywood" : "Hollywood";
    const motif = category === "bollywood" ? "♪" : "♫";

    const itemsHtml = songs
      .map((song) => {
        const actionAttr = song.hasPreview
          ? `data-expand-song="${escapeHtml(song.id)}"`
          : `data-purchase-song="${escapeHtml(song.id)}"`;
        const ariaLabel = song.hasPreview
          ? `Preview and purchase ${song.title} piano notes`
          : `Purchase ${song.title} piano notes on WhatsApp`;
        const previewBadge = song.hasPreview
          ? '<span class="song-badge song-badge--free">Free Preview</span>'
          : "";

        return (
          `<button type="button" class="song-directory-item${song.hasPreview ? " song-directory-item--featured" : ""}" data-directory-item ${actionAttr} data-search-text="${escapeHtml(song.title.toLowerCase())}" aria-label="${escapeHtml(ariaLabel)}">` +
          '<span class="song-directory-main">' +
          `<span class="song-directory-num" aria-hidden="true">${motif}</span>` +
          '<span class="song-directory-info">' +
          `<span class="song-directory-title-row"><strong>${escapeHtml(song.title)}</strong>${previewBadge}</span>` +
          `<small>${escapeHtml(song.listSubtitle || "Western piano notation PDF · Chords & melody")}</small>` +
          "</span>" +
          "</span>" +
          '<span class="song-directory-arrow" aria-hidden="true">↗</span>' +
          "</button>"
        );
      })
      .join("");

    return (
      `<div class="song-directory" data-directory="${escapeHtml(category)}">` +
      '<div class="song-directory-toolbar">' +
      '<label class="song-directory-search">' +
      `<span class="sr-only">Search ${categoryLabel} songs</span>` +
      `<input type="search" placeholder="Search ${categoryLabel} songs…" data-directory-search="${escapeHtml(category)}" autocomplete="off" />` +
      "</label>" +
      '<span class="song-directory-tip">Click any song to preview or purchase on WhatsApp</span>' +
      "</div>" +
      '<div class="song-scroll-shell" data-scroll-shell="' + escapeHtml(category) + '">' +
      `<div class="song-scroll-viewport" data-scroll-viewport="${escapeHtml(category)}" tabindex="0" aria-label="${categoryLabel} songs list">` +
      `<div class="song-directory-grid" data-directory-grid="${escapeHtml(category)}">${itemsHtml}</div>` +
      `<p class="song-directory-empty" data-directory-empty="${escapeHtml(category)}" hidden>No matching songs in this list—message Dr. Manvi below to request it!</p>` +
      "</div>" +
      '<div class="song-scroll-fade" aria-hidden="true"></div>' +
      "</div>" +
      `<div class="song-scroll-controls" role="group" aria-label="Scroll ${categoryLabel} songs list">` +
      `<button type="button" class="song-scroll-btn" data-scroll-btn="${escapeHtml(category)}" data-scroll-dir="up" aria-label="Scroll ${categoryLabel} songs up"><span aria-hidden="true">↑</span> Scroll up</button>` +
      `<button type="button" class="song-scroll-btn song-scroll-btn--primary" data-scroll-btn="${escapeHtml(category)}" data-scroll-dir="down" aria-label="Scroll ${categoryLabel} songs down">Scroll down <span aria-hidden="true">↓</span></button>` +
      "</div>" +
      "</div>"
    );
  }

  function syncScrollButtons(category) {
    const viewport = document.querySelector(`[data-scroll-viewport="${category}"]`);
    const shell = document.querySelector(`[data-scroll-shell="${category}"]`);
    const upBtn = document.querySelector(
      `[data-scroll-btn="${category}"][data-scroll-dir="up"]`
    );
    const downBtn = document.querySelector(
      `[data-scroll-btn="${category}"][data-scroll-dir="down"]`
    );
    if (!viewport) return;

    const atTop = viewport.scrollTop <= 2;
    const atBottom =
      viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 2;

    if (upBtn) upBtn.disabled = atTop;
    if (downBtn) downBtn.disabled = atBottom;
    if (shell) {
      shell.classList.toggle("is-at-bottom", atBottom);
    }
  }

  function bindScrollControls() {
    document.querySelectorAll("[data-scroll-viewport]").forEach((viewport) => {
      const cat = viewport.dataset.scrollViewport;
      viewport.addEventListener("scroll", () => syncScrollButtons(cat), {
        passive: true
      });
      syncScrollButtons(cat);
    });

    document.querySelectorAll("[data-scroll-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.scrollBtn;
        const dir = btn.dataset.scrollDir;
        const viewport = document.querySelector(`[data-scroll-viewport="${cat}"]`);
        if (!viewport) return;

        const step = Math.max(220, Math.round(viewport.clientHeight * 0.72));
        viewport.scrollBy({
          top: dir === "up" ? -step : step,
          behavior: "smooth"
        });
      });
    });

    window.addEventListener("resize", () => {
      document.querySelectorAll("[data-scroll-viewport]").forEach((viewport) => {
        syncScrollButtons(viewport.dataset.scrollViewport);
      });
    });
  }

  function bindDirectorySearch() {
    document.querySelectorAll("[data-directory-search]").forEach((input) => {
      input.addEventListener("input", () => {
        const cat = input.dataset.directorySearch;
        const query = input.value.trim().toLowerCase();
        const grid = document.querySelector(`[data-directory-grid="${cat}"]`);
        const emptyEl = document.querySelector(`[data-directory-empty="${cat}"]`);
        const viewport = document.querySelector(`[data-scroll-viewport="${cat}"]`);
        if (!grid) return;

        let visibleCount = 0;
        grid.querySelectorAll("[data-directory-item]").forEach((item) => {
          const text = item.dataset.searchText || "";
          const match = !query || text.includes(query);
          item.hidden = !match;
          if (match) visibleCount += 1;
        });

        if (emptyEl) {
          emptyEl.hidden = visibleCount > 0;
        }
        if (viewport) {
          viewport.scrollTop = 0;
          syncScrollButtons(cat);
        }
      });
    });
  }

  function renderCatalog() {
    categoryPanels.forEach((panel) => {
      const cat = panel.dataset.category;
      const listEl = panel.querySelector(`[data-category-list="${cat}"]`);
      if (!listEl) return;

      const songsInCat = ALL_SONGS.filter((s) => s.category === cat);
      panel.classList.toggle("has-songs", songsInCat.length > 0);

      if (songsInCat.length === 0) {
        listEl.innerHTML = "";
        return;
      }

      listEl.innerHTML = renderScrollableColumn(cat, songsInCat);
    });

    bindDirectorySearch();
    bindScrollControls();
  }

  function openPreviewModal(songId) {
    const song = PREVIEW_SONGS.find((s) => s.id === songId);
    if (!song || !previewModal || !previewModalBody) return;

    previewModalBody.innerHTML =
      '<div class="song-modal-head">' +
      `<p class="eyebrow">${escapeHtml(song.categoryLabel)} · Free Preview</p>` +
      `<h3 id="song-preview-modal-title">${escapeHtml(song.title)}</h3>` +
      `<p>${escapeHtml(song.subtitle)} · Full PDF available on purchase</p>` +
      "</div>" +
      renderSheetPreviewMarkup(song) +
      '<div class="song-modal-footer">' +
      `<button type="button" class="purchase-cta-btn" data-purchase-song="${escapeHtml(song.id)}">` +
      `${WHATSAPP_ICON_SVG}Purchase Full ${song.pages}-Page PDF on WhatsApp` +
      "</button>" +
      "</div>";

    previewModal.hidden = false;
    document.body.classList.add("song-modal-open");
  }

  function closePreviewModal() {
    if (!previewModal) return;
    previewModal.hidden = true;
    syncBodyModalLock();
  }

  function updateCheckoutSummary() {
    const chosen = ALL_SONGS.filter((s) => selectedSongIds.has(s.id));
    const count = chosen.length;
    const totalCents = chosen.reduce(
      (sum, s) => sum + Math.round(getSongPriceUsd(s) * 100),
      0
    );
    const totalUsd = totalCents / 100;

    if (checkoutCount) {
      checkoutCount.textContent =
        count === 1 ? "1 song selected" : `${count} songs selected`;
    }
    if (checkoutAmount) {
      checkoutAmount.textContent = formatUsd(totalUsd);
    }

    if (!checkoutMessage || !checkoutWaLink) return;

    if (count === 0) {
      checkoutMessage.textContent =
        "Please select at least one song above to continue.";
      checkoutWaLink.classList.add("is-disabled");
      checkoutWaLink.setAttribute("aria-disabled", "true");
      checkoutWaLink.setAttribute("href", "#");
      return;
    }

    const songNames = chosen
      .map(
        (s) =>
          `"${s.title}" (${s.categoryLabel} - ${formatUsd(getSongPriceUsd(s))})`
      )
      .join(", ");
    const msg =
      `Hello Dr. Manvi, I would like to purchase the complete piano song notes PDF for: ${songNames}. ` +
      `Total (${count} ${count === 1 ? "song" : "songs"}): ${formatUsd(totalUsd)} USD. ` +
      "Please share the payment details.";

    checkoutMessage.textContent = msg;
    checkoutWaLink.classList.remove("is-disabled");
    checkoutWaLink.removeAttribute("aria-disabled");
    checkoutWaLink.setAttribute(
      "href",
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`
    );
  }

  function renderCheckoutItem(song, checked) {
    const priceLabel = formatUsd(getSongPriceUsd(song));
    return (
      `<label class="song-checkout-item">` +
      `<span class="song-checkout-item-left">` +
      `<input type="checkbox" value="${escapeHtml(song.id)}" ${checked ? "checked" : ""} />` +
      `<span><strong>${escapeHtml(song.title)}</strong>` +
      `<small>${escapeHtml(song.categoryLabel)} · ${escapeHtml(getSongPagesLabel(song))}</small></span>` +
      `</span>` +
      `<span class="song-checkout-item-price">${priceLabel}</span>` +
      `</label>`
    );
  }

  function renderCheckoutLists() {
    if (!checkoutList) return;

    const selectedSongs = ALL_SONGS.filter((s) => selectedSongIds.has(s.id));
    const otherSongs = ALL_SONGS.filter((s) => !selectedSongIds.has(s.id));

    let html = "";
    if (selectedSongs.length > 0) {
      html += selectedSongs.map((s) => renderCheckoutItem(s, true)).join("");
    } else {
      html +=
        '<p class="song-checkout-empty">No song selected yet. Choose a song below to calculate your total.</p>';
    }

    if (otherSongs.length > 0) {
      html +=
        '<details class="song-checkout-more">' +
        "<summary>+ Add more songs to this WhatsApp order</summary>" +
        '<div class="song-checkout-more-inner">' +
        '<input type="search" class="song-checkout-search" placeholder="Filter songs to add…" data-checkout-search autocomplete="off" />' +
        '<div class="song-checkout-more-list">' +
        otherSongs
          .map(
            (s) =>
              `<div data-checkout-option data-search-text="${escapeHtml(
                (s.title + " " + s.categoryLabel).toLowerCase()
              )}">${renderCheckoutItem(s, false)}</div>`
          )
          .join("") +
        "</div>" +
        "</div>" +
        "</details>";
    }

    checkoutList.innerHTML = html;

    checkoutList.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener("change", () => {
        if (cb.checked) {
          selectedSongIds.add(cb.value);
        } else {
          selectedSongIds.delete(cb.value);
        }
        renderCheckoutLists();
        updateCheckoutSummary();
      });
    });

    const modalSearch = checkoutList.querySelector("[data-checkout-search]");
    if (modalSearch) {
      modalSearch.addEventListener("input", () => {
        const q = modalSearch.value.trim().toLowerCase();
        checkoutList.querySelectorAll("[data-checkout-option]").forEach((opt) => {
          opt.hidden = Boolean(q) && !(opt.dataset.searchText || "").includes(q);
        });
      });
    }
  }

  function openCheckoutModal(songId) {
    if (!checkoutModal || !checkoutList) return;
    if (songId) {
      selectedSongIds.clear();
      selectedSongIds.add(songId);
    } else if (selectedSongIds.size === 0 && ALL_SONGS.length > 0) {
      selectedSongIds.add(ALL_SONGS[0].id);
    }

    closePreviewModal();
    renderCheckoutLists();
    updateCheckoutSummary();
    checkoutModal.hidden = false;
    document.body.classList.add("song-modal-open");
  }

  function closeCheckoutModal() {
    if (!checkoutModal) return;
    checkoutModal.hidden = true;
    syncBodyModalLock();
  }

  function syncBodyModalLock() {
    const anyOpen =
      (previewModal && !previewModal.hidden) ||
      (checkoutModal && !checkoutModal.hidden);
    document.body.classList.toggle("song-modal-open", Boolean(anyOpen));
  }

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

    requestAnimationFrame(() => {
      document.querySelectorAll("[data-scroll-viewport]").forEach((viewport) => {
        syncScrollButtons(viewport.dataset.scrollViewport);
      });
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFilter(btn.dataset.filter || "all");
    });
  });

  document.addEventListener("click", (event) => {
    const expandBtn = event.target.closest("[data-expand-song]");
    if (expandBtn) {
      openPreviewModal(expandBtn.dataset.expandSong);
      return;
    }

    const purchaseBtn = event.target.closest("[data-purchase-song]");
    if (purchaseBtn) {
      openCheckoutModal(purchaseBtn.dataset.purchaseSong);
      return;
    }

    if (event.target.closest("[data-close-preview]")) {
      closePreviewModal();
      return;
    }

    if (event.target.closest("[data-close-checkout]")) {
      closeCheckoutModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closePreviewModal();
      closeCheckoutModal();
    }
  });

  function syncFromHash() {
    if (
      window.location.hash === "#bollywood-songs" ||
      window.location.hash === "#hollywood-songs"
    ) {
      applyFilter("all");
    }
  }

  window.addEventListener("hashchange", syncFromHash);

  renderCatalog();
  applyFilter("all");
})();
