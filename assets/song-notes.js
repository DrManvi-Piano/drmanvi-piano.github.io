/* ==========================================================================
   Song Notes Catalog, Protected Preview & WhatsApp Purchase Controller
   Piano Beats with Dr. Manvi
   - Only a small opening preview of each song is included in page code.
   - Pricing (configurable per song in USD, e.g. $1.50) appears only inside
     the WhatsApp Purchase Summary when a visitor chooses to purchase and
     connect on WhatsApp.
   ========================================================================== */
(() => {
  const WHATSAPP_NUMBER = "919730175224";
  const DEFAULT_PRICE_USD = 1.5;
  const LOGO_SRC = "assets/piano-beats-logo.png";

  const SONG_NOTES_CATALOG = [
    {
      id: "my-heart-will-go-on",
      title: "My Heart Will Go On",
      subtitle: "Titanic Theme · Key of F · 3-Page Complete PDF",
      category: "hollywood",
      categoryLabel: "Hollywood Songs",
      pages: 3,
      priceUsd: 1.5,
      badges: ["Key of F", "Notes + Chords"],
      previewLabel: "Verse 1 (Opening Lyrics Preview):",
      previewPageLabel: "Page 1 of 3",
      previewPhrases: [
        {
          chords: "F              C",
          lyrics: "Every night in my dreams",
          notes:  "F     F     F  F  E  F"
        },
        {
          chords: "  A#        C",
          lyrics: "I see you I feel you",
          notes:  "F F E F   G A    G"
        },
        {
          chords: "F             C           A#",
          lyrics: "That is how I know you go on",
          notes:  "F    F  F   F E    F   F  C"
        }
      ],
      lockedTitle: "Rest of the 3-page PDF is locked",
      lockedCaption:
        "Opening Music intro, Verse 2, full Chorus (“Near, Far, Wherever you are…”) & complete Chords guide unlock on purchase.",
      includes: [
        "Complete <strong>3-page branded PDF</strong> (Music Intro, Full Verses &amp; Chorus)",
        "Clear letter melody notes aligned with song lyrics",
        "Full left-hand <strong>Chords guide</strong> (F, C, A#, Dm notes)",
        "Direct delivery on WhatsApp from Dr. Manvi"
      ]
    }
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
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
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

  function renderSongCard(song) {
    const extraBadges = (song.badges || [])
      .map((badge) => `<span class="song-badge">${escapeHtml(badge)}</span>`)
      .join("");

    const checklistItems = (song.includes || [])
      .map(
        (item) =>
          `<li><span class="purchase-check" aria-hidden="true">✓</span><span>${item}</span></li>`
      )
      .join("");

    return (
      `<article class="song-sheet-row" data-song-id="${escapeHtml(song.id)}">` +
      '<div class="song-preview-col">' +
      '<div class="song-meta-head">' +
      "<div>" +
      `<h4>${escapeHtml(song.title)}</h4>` +
      `<p class="song-meta-sub">${escapeHtml(song.subtitle)}</p>` +
      "</div>" +
      '<div class="song-badges">' +
      '<span class="song-badge song-badge--free">Free Preview</span>' +
      extraBadges +
      "</div>" +
      "</div>" +
      renderSheetPreviewMarkup(song) +
      '<div class="sheet-preview-footer">' +
      '<span class="sheet-preview-hint">Showing opening lyrics preview only</span>' +
      `<button type="button" class="expand-preview-btn" data-expand-song="${escapeHtml(song.id)}">Expand preview <span aria-hidden="true">↗</span></button>` +
      "</div>" +
      "</div>" +
      `<aside class="song-purchase-col" aria-label="Purchase full notes for ${escapeHtml(song.title)}">` +
      "<div>" +
      '<div class="purchase-col-kicker"><span aria-hidden="true">✦</span> Purchase Full PDF</div>' +
      '<div class="purchase-headline-box">' +
      "<h5>Unlock the Complete Arrangement</h5>" +
      `<p>Get the full ${song.pages}-page branded PDF sent directly to you by Dr. Manvi on WhatsApp.</p>` +
      "</div>" +
      '<p class="purchase-includes-title">Included in the complete PDF:</p>' +
      `<ul class="purchase-checklist">${checklistItems}</ul>` +
      "</div>" +
      "<div>" +
      `<button type="button" class="purchase-cta-btn" data-purchase-song="${escapeHtml(song.id)}">` +
      `${WHATSAPP_ICON_SVG}Purchase on WhatsApp` +
      "</button>" +
      '<p class="song-whatsapp-note">View total &amp; connect directly with Dr. Manvi on WhatsApp.</p>' +
      "</div>" +
      "</aside>" +
      "</article>"
    );
  }

  function renderCatalog() {
    const counts = { all: SONG_NOTES_CATALOG.length, hollywood: 0, bollywood: 0 };

    categoryPanels.forEach((panel) => {
      const cat = panel.dataset.category;
      const listEl = panel.querySelector(`[data-category-list="${cat}"]`);
      if (!listEl) return;

      const songs = SONG_NOTES_CATALOG.filter((s) => s.category === cat);
      counts[cat] = songs.length;
      panel.classList.toggle("has-songs", songs.length > 0);

      if (songs.length === 0) {
        listEl.innerHTML = "";
        return;
      }

      listEl.innerHTML =
        '<div class="catalog-columns-bar" aria-hidden="true">' +
        "<span>Song &amp; Free Opening Preview</span>" +
        "<span>Purchase Full Notes</span>" +
        "</div>" +
        songs.map(renderSongCard).join("");
    });

    Object.entries(counts).forEach(([key, count]) => {
      const badge = filterContainer.querySelector(`[data-filter-count="${key}"]`);
      if (badge) badge.textContent = String(count);
    });
  }

  function openPreviewModal(songId) {
    const song = SONG_NOTES_CATALOG.find((s) => s.id === songId);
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

  function getSongPriceUsd(song) {
    const val = Number(song.priceUsd);
    return Number.isFinite(val) && val >= 0 ? val : DEFAULT_PRICE_USD;
  }

  function formatUsd(amount) {
    return `$${Number(amount).toFixed(2)}`;
  }

  function updateCheckoutSummary() {
    const chosen = SONG_NOTES_CATALOG.filter((s) => selectedSongIds.has(s.id));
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
      checkoutMessage.textContent = "Please select at least one song above to continue.";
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

  function openCheckoutModal(songId) {
    if (!checkoutModal || !checkoutList) return;
    if (songId) selectedSongIds.add(songId);
    if (selectedSongIds.size === 0 && SONG_NOTES_CATALOG.length > 0) {
      selectedSongIds.add(SONG_NOTES_CATALOG[0].id);
    }

    closePreviewModal();

    checkoutList.innerHTML = SONG_NOTES_CATALOG.map((song) => {
      const checked = selectedSongIds.has(song.id) ? "checked" : "";
      const priceLabel = formatUsd(getSongPriceUsd(song));
      return (
        `<label class="song-checkout-item">` +
        `<span class="song-checkout-item-left">` +
        `<input type="checkbox" value="${escapeHtml(song.id)}" ${checked} />` +
        `<span><strong>${escapeHtml(song.title)}</strong>` +
        `<small>${escapeHtml(song.categoryLabel)} · ${song.pages}-Page PDF</small></span>` +
        `</span>` +
        `<span class="song-checkout-item-price">${priceLabel}</span>` +
        `</label>`
      );
    }).join("");

    checkoutList.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener("change", () => {
        if (cb.checked) {
          selectedSongIds.add(cb.value);
        } else {
          selectedSongIds.delete(cb.value);
        }
        updateCheckoutSummary();
      });
    });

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
