// DM Catering Bekasi — Interactive Catalog, Real Media/Reels, Estimators & WhatsApp Inquiry Engine

(function () {
  "use strict";

  const data = window.DM_DATA;
  if (!data) return;

  const state = {
    venuePax: 500,
    venueRegion: "all",
    venueQuery: "",
    venueSort: "default",
    venueOnlyAvailable: true,
    venuePage: 1,
    venuesPerPage: 9,
    prasmananPax: 300
  };

  const formatIDR = (amount) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(amount);

  const formatCompactJt = (amount) => {
    const jt = amount / 1_000_000;
    const formatted = Number.isInteger(jt) ? jt.toString() : jt.toFixed(2).replace(".", ",");
    return `Rp ${formatted} Jt`;
  };

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // 0A. Render Real Instagram Reels (On-demand official embed player)
  function renderReels() {
    const grid = document.getElementById("reels-grid");
    if (!grid || !data.reels) return;

    grid.innerHTML = data.reels
      .map(
        (reel) => `
        <article class="reel-card">
          <div class="reel-stage" data-reel-stage="${escapeHtml(reel.code)}">
            <img src="${escapeHtml(reel.poster)}" alt="${escapeHtml(reel.title)}" loading="lazy" />
            <button type="button" class="reel-play-btn" data-play-reel="${escapeHtml(reel.code)}" aria-label="Putar Video Reel: ${escapeHtml(reel.title)}">
              <span class="reel-play-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <polygon points="8,5 20,12 8,19" />
                </svg>
              </span>
              <span class="reel-play-label">Tonton Reel</span>
            </button>
          </div>
          <div class="reel-meta">
            <h3>${escapeHtml(reel.title)}</h3>
            <div class="reel-foot">
              <span>${escapeHtml(reel.date)}</span>
              <a href="${escapeHtml(reel.url)}" target="_blank" rel="noopener">Instagram</a>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  }

  // 0B. Render Real Documentation Photo Gallery
  function renderRealGallery() {
    const grid = document.getElementById("real-gallery-grid");
    if (!grid || !data.gallery) return;

    grid.innerHTML = data.gallery
      .map(
        (item, idx) => `
        <figure class="doc-photo-card">
          <button type="button" class="doc-photo-trigger" data-open-lightbox="${idx}" aria-label="Perbesar foto: ${escapeHtml(item.title)}">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
          </button>
          <figcaption>
            <strong>${escapeHtml(item.title)}</strong>
            <span>${escapeHtml(item.meta)}</span>
          </figcaption>
        </figure>
      `
      )
      .join("");
  }

  // 1. Render Bonus Gubukan Strip for All-In + Venue (Collapsible on mobile to keep venue list immediately visible)
  function renderBonusStalls() {
    const container = document.getElementById("bonus-stalls-strip");
    if (!container) return;
    const stalls = data.bonusStallsByPax[state.venuePax] || [];
    const paxLabel = state.venuePax.toLocaleString("id-ID");
    const isDesktop = window.innerWidth > 680;

    container.innerHTML = `
      <details class="bonus-stalls-details" ${isDesktop ? "open" : ""}>
        <summary class="bonus-stalls-summary">
          <div>
            <strong>Bonus Gubukan &amp; After-Akad Termasuk (${paxLabel} Pax)</strong>
            <span>${stalls.length} menu otomatis termasuk di semua gedung</span>
          </div>
          <span class="bonus-toggle-pill">Rincian</span>
        </summary>
        <div class="bonus-stalls-list">
          ${stalls
            .map(
              (s) =>
                `<span class="stall-chip">${escapeHtml(s.name)} <em>${escapeHtml(s.qty)}</em></span>`
            )
            .join("")}
        </div>
      </details>
    `;
  }

  // Helper: list available pax tiers for a venue
  function getAvailableTiersText(prices) {
    const available = [300, 500, 1000]
      .filter((t) => prices[t] != null)
      .map((t) => t.toLocaleString("id-ID"));
    return available.length ? `Tersedia di ${available.join(" & ")} pax` : "Hubungi Admin";
  }

  // 2. Render Compact 3-Column Paginated Venue Grid (94 Exact Official Venues)
  function renderVenues() {
    const gridEl = document.getElementById("venue-cards-grid");
    const emptyEl = document.getElementById("venue-empty");
    const countNote = document.getElementById("venue-count-note");
    const paginationEl = document.getElementById("venue-pagination");
    const pageIndicator = document.getElementById("venue-page-indicator");
    const prevBtn = document.getElementById("venue-prev-btn");
    const nextBtn = document.getElementById("venue-next-btn");
    if (!gridEl) return;

    const paxLabel = state.venuePax.toLocaleString("id-ID");

    const q = state.venueQuery.trim().toLowerCase();
    let filtered = data.venues.filter((v) => {
      const regionMatch = state.venueRegion === "all" || v.region === state.venueRegion;
      const queryMatch =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.regionLabel.toLowerCase().includes(q);
      const availMatch = !state.venueOnlyAvailable || v.prices[state.venuePax] != null;
      return regionMatch && queryMatch && availMatch;
    });

    if (state.venueSort === "price-asc" || state.venueSort === "price-desc") {
      filtered = [...filtered].sort((a, b) => {
        const pa = a.prices[state.venuePax];
        const pb = b.prices[state.venuePax];
        if (pa == null && pb == null) return 0;
        if (pa == null) return 1;
        if (pb == null) return -1;
        return state.venueSort === "price-asc" ? pa - pb : pb - pa;
      });
    }

    if (filtered.length === 0) {
      gridEl.innerHTML = "";
      emptyEl.hidden = false;
      countNote.textContent = "Menampilkan 0 gedung rekanan.";
      if (paginationEl) paginationEl.hidden = true;
      return;
    }

    emptyEl.hidden = true;
    const perPage = window.innerWidth <= 680 ? 6 : state.venuesPerPage;
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    if (state.venuePage > totalPages) state.venuePage = totalPages;
    if (state.venuePage < 1) state.venuePage = 1;

    const startIdx = (state.venuePage - 1) * perPage;
    const visible = filtered.slice(startIdx, startIdx + perPage);

    gridEl.innerHTML = visible
      .map((v) => {
        const price = v.prices[state.venuePax];
        const priceHtml =
          price != null
            ? `<span class="venue-price-cell">${formatIDR(price)}</span>`
            : `<span class="venue-price-na">${escapeHtml(getAvailableTiersText(v.prices))}</span>`;
        const bookingLabel =
          price != null
            ? `All-In + Venue: ${v.name} (${paxLabel} Pax, ${formatCompactJt(price)})`
            : `All-In + Venue: ${v.name} (${getAvailableTiersText(v.prices)})`;
        const badgeHtml = v.badge
          ? `<span class="venue-badge">${escapeHtml(v.badge)}</span>`
          : "";

        return `
          <article class="venue-card">
            <div class="venue-card-top">
              <div>
                <div class="venue-card-name">${escapeHtml(v.name)}</div>
                <div class="venue-card-region">${escapeHtml(v.regionLabel)}</div>
              </div>
              ${badgeHtml}
            </div>
            <div class="venue-card-bottom">
              ${priceHtml}
              <button type="button" class="btn-table-action" data-open-booking="${escapeHtml(bookingLabel)}">
                Cek Tanggal
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    const endNum = Math.min(startIdx + visible.length, filtered.length);
    countNote.textContent = `Menampilkan ${startIdx + 1}-${endNum} dari ${filtered.length} gedung resmi (${paxLabel} pax).`;

    if (paginationEl) {
      paginationEl.hidden = totalPages <= 1;
      if (pageIndicator) pageIndicator.textContent = `Hal ${state.venuePage} / ${totalPages}`;
      if (prevBtn) prevBtn.disabled = state.venuePage <= 1;
      if (nextBtn) nextBtn.disabled = state.venuePage >= totalPages;
    }
  }

  // 3. Render All-In Non-Venue Packages & Scope
  function renderNonVenuePackages() {
    const listEl = document.getElementById("nonvenue-list");
    const scopeEl = document.getElementById("allin-scope-grid");

    if (listEl) {
      listEl.innerHTML = data.allInNonVenue
        .map((pkg) => {
          const paxStr = pkg.pax.toLocaleString("id-ID");
          const label = `${pkg.name} (${paxStr} Pax, ${formatIDR(pkg.price)})`;
          return `
            <article class="nonvenue-row ${pkg.featured ? "is-featured" : ""}">
              <div class="nonvenue-identity">
                <span class="nonvenue-tier">${escapeHtml(pkg.tierLabel)} · ${paxStr} Pax</span>
                <h3>${escapeHtml(pkg.name)}</h3>
                <p class="nonvenue-summary">${escapeHtml(pkg.summary)}</p>
              </div>
              <div class="nonvenue-stalls" aria-label="Bonus gubukan termasuk">
                ${pkg.stalls
                  .map((s) => `<span class="nonvenue-stall-tag">${escapeHtml(s)}</span>`)
                  .join("")}
              </div>
              <div class="nonvenue-price-col">
                <span class="nonvenue-price">${formatIDR(pkg.price)}</span>
                <span class="nonvenue-pax-label">Paket All-In ${paxStr} Tamu</span>
                <button type="button" class="btn ${pkg.featured ? "btn-gold" : "btn-burgundy"}" data-open-booking="${escapeHtml(label)}">
                  Minta Brosur Paket
                </button>
              </div>
            </article>
          `;
        })
        .join("");
    }

    if (scopeEl) {
      scopeEl.innerHTML = data.allInScopes
        .map(
          (col) => `
          <div class="scope-col">
            <h3>${escapeHtml(col.title)}</h3>
            <ul>
              ${col.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
            </ul>
          </div>
        `
        )
        .join("");
    }
  }

  // 4. Render Prasmanan "New Vanda" + Live Estimator
  function renderPrasmanan() {
    const grid = document.getElementById("vanda-grid");
    const paxDisplay = document.getElementById("prasmanan-pax-display");
    const vipStatus = document.getElementById("vip-status");
    const incList = document.getElementById("prasmanan-inclusions");

    const pax = state.prasmananPax;
    if (paxDisplay) {
      paxDisplay.textContent = `${pax.toLocaleString("id-ID")} Pax`;
    }
    if (vipStatus) {
      vipStatus.textContent =
        pax >= 500
          ? "Termasuk Gratis 1 Set VIP Table Setup (memenuhi syarat minimal 500 pax)."
          : `Tambah ${(500 - pax).toLocaleString("id-ID")} pax lagi untuk mendapatkan Gratis 1 Set VIP Table Setup.`;
    }

    if (grid) {
      grid.innerHTML = data.prasmanan
        .map((v) => {
          const total = v.pricePerPax * pax;
          const bookingLabel = `Prasmanan ${v.name} (${pax.toLocaleString("id-ID")} Pax, Estimasi ${formatIDR(total)})`;
          return `
            <article class="vanda-card ${v.featured ? "is-featured" : ""}">
              <div>
                <div class="vanda-head">
                  <h3>${escapeHtml(v.name)}</h3>
                  <p class="vanda-sub">${escapeHtml(v.highlight)}</p>
                </div>
                <div class="vanda-rate">
                  <strong>${formatIDR(v.pricePerPax)}</strong>
                  <span>/ pax · ${v.itemCount} menu</span>
                </div>
                <div class="vanda-total-box">
                  <span>Estimasi ${pax.toLocaleString("id-ID")} pax</span>
                  <strong>${formatIDR(total)}</strong>
                </div>
                <ul class="vanda-dishes">
                  ${v.dishes.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
                </ul>
              </div>
              <button type="button" class="btn ${v.featured ? "btn-gold" : "btn-burgundy"} btn-full" data-open-booking="${escapeHtml(bookingLabel)}">
                Pesan ${escapeHtml(v.name)}
              </button>
            </article>
          `;
        })
        .join("");
    }

    if (incList && incList.children.length === 0) {
      incList.innerHTML = data.prasmananInclusions
        .map((item) => `<li>${escapeHtml(item)}</li>`)
        .join("");
    }
  }

  // 5. Render Events & Official Posters (with Up-to-date Status Badges)
  function renderEvents() {
    const container = document.getElementById("events-cards");
    if (!container) return;

    container.innerHTML = data.events
      .map(
        (ev) => `
        <article class="event-item">
          <div class="event-item-grid">
            <a class="event-poster" href="${escapeHtml(ev.link)}" target="_blank" rel="noopener">
              <img src="${escapeHtml(ev.image)}" alt="Poster resmi ${escapeHtml(ev.title)} DM Catering Bekasi" loading="lazy" />
            </a>
            <div>
              ${
                ev.statusBadge
                  ? `<span class="event-status-badge ${ev.statusType === "upcoming" ? "is-upcoming" : "is-past"}">${escapeHtml(ev.statusBadge)}</span>`
                  : ""
              }
              <div class="event-item-head">
                <h3>${escapeHtml(ev.title)}</h3>
                <span class="event-date">${escapeHtml(ev.date)}</span>
              </div>
              <p class="event-location">${escapeHtml(ev.location)}</p>
              <ul>
                ${ev.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
              </ul>
              <a class="event-source-link" href="${escapeHtml(ev.link)}" target="_blank" rel="noopener">
                Lihat pengumuman asli di Instagram &rarr;
              </a>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  }

  // 5B. Render Booking Flow Steps & FAQ Accordion
  function renderBookingAndFaq() {
    const stepsEl = document.getElementById("booking-steps-grid");
    const faqEl = document.getElementById("faq-list");

    if (stepsEl && data.bookingSteps) {
      stepsEl.innerHTML = data.bookingSteps
        .map(
          (s) => `
          <li class="step-card">
            <span class="step-num">${escapeHtml(s.step)}</span>
            <h3>${escapeHtml(s.title)}</h3>
            <p>${escapeHtml(s.desc)}</p>
          </li>
        `
        )
        .join("");
    }

    if (faqEl && data.faqs) {
      faqEl.innerHTML = data.faqs
        .map(
          (item, i) => `
          <details class="faq-item" ${i === 0 ? "open" : ""}>
            <summary>${escapeHtml(item.q)}</summary>
            <p>${escapeHtml(item.a)}</p>
          </details>
        `
        )
        .join("");
    }
  }

  // 6. WhatsApp Message Composer
  function openWhatsApp(phone, lines) {
    const text = encodeURIComponent(lines.filter(Boolean).join("\n"));
    const url = `https://wa.me/${phone}?text=${text}`;
    window.open(url, "_blank", "noopener");
  }

  // 7. Drawer Controls
  const drawer = document.getElementById("booking-drawer");
  const drawerLabel = document.getElementById("drawer-selected-label");
  const drawerPackageInput = document.getElementById("d-package");
  const drawerClose = document.getElementById("drawer-close");
  const drawerNameInput = document.getElementById("d-name");
  let lastFocusedEl = null;

  function openDrawer(packageText) {
    if (!drawer) return;
    lastFocusedEl = document.activeElement;
    drawerLabel.textContent = packageText;
    drawerPackageInput.value = packageText;
    drawer.hidden = false;
    document.body.style.overflow = "hidden";
    if (drawerNameInput) drawerNameInput.focus();
  }

  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    drawer.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  // 8. Lightbox Controls
  const lightbox = document.getElementById("photo-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxMeta = document.getElementById("lightbox-meta");
  const lightboxLink = document.getElementById("lightbox-ig-link");
  const lightboxClose = document.getElementById("lightbox-close");

  function openLightbox(index) {
    const item = data.gallery && data.gallery[index];
    if (!item || !lightbox) return;
    lastFocusedEl = document.activeElement;
    lightboxImg.src = item.image;
    lightboxImg.alt = item.title;
    lightboxTitle.textContent = item.title;
    lightboxMeta.textContent = item.meta;
    lightboxLink.href = item.link;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  // 8B. Reel Cinema Modal Controls (Instant 1-click Native HTML5 Video + Synced Audio)
  const reelModal = document.getElementById("reel-modal");
  const reelModalTitle = document.getElementById("reel-modal-title");
  const reelModalDate = document.getElementById("reel-modal-date");
  const reelModalLink = document.getElementById("reel-modal-link");
  const reelModalStage = document.getElementById("reel-modal-stage");
  const reelModalClose = document.getElementById("reel-modal-close");

  function openReelModal(code) {
    const reel = data.reels && data.reels.find((r) => r.code === code);
    if (!reel || !reelModal) return;
    lastFocusedEl = document.activeElement;
    reelModalTitle.textContent = reel.title;
    reelModalDate.textContent = `${reel.date} · @dmcatering.bks`;
    reelModalLink.href = reel.url;

    reelModalStage.innerHTML = `
      <video id="active-reel-video" src="${escapeHtml(reel.video)}" poster="${escapeHtml(reel.poster)}" controls autoplay playsinline preload="auto"></video>
      <audio id="active-reel-audio" src="${escapeHtml(reel.audio)}" preload="auto"></audio>
    `;

    const videoEl = document.getElementById("active-reel-video");
    const audioEl = document.getElementById("active-reel-audio");
    if (videoEl && audioEl) {
      const syncAudio = () => {
        if (Math.abs(audioEl.currentTime - videoEl.currentTime) > 0.25) {
          audioEl.currentTime = videoEl.currentTime;
        }
      };
      videoEl.addEventListener("play", () => {
        syncAudio();
        audioEl.muted = videoEl.muted;
        audioEl.volume = videoEl.volume;
        audioEl.play().catch(() => {});
      });
      videoEl.addEventListener("pause", () => audioEl.pause());
      videoEl.addEventListener("seeking", syncAudio);
      videoEl.addEventListener("seeked", syncAudio);
      videoEl.addEventListener("volumechange", () => {
        audioEl.muted = videoEl.muted;
        audioEl.volume = videoEl.volume;
      });
      videoEl.addEventListener("ended", () => {
        audioEl.pause();
        audioEl.currentTime = 0;
      });
      videoEl.play().catch(() => {});
    }

    reelModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (reelModalClose) reelModalClose.focus();
  }

  function closeReelModal() {
    if (!reelModal || reelModal.hidden) return;
    const videoEl = document.getElementById("active-reel-video");
    const audioEl = document.getElementById("active-reel-audio");
    if (videoEl) videoEl.pause();
    if (audioEl) audioEl.pause();
    reelModal.hidden = true;
    reelModalStage.innerHTML = "";
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  // Event Delegation & Listeners
  document.addEventListener("click", (e) => {
    const playReelBtn = e.target.closest("[data-play-reel]");
    if (playReelBtn) {
      openReelModal(playReelBtn.getAttribute("data-play-reel"));
      return;
    }

    const lightboxBtn = e.target.closest("[data-open-lightbox]");
    if (lightboxBtn) {
      openLightbox(Number(lightboxBtn.getAttribute("data-open-lightbox")));
      return;
    }

    const bookTrigger = e.target.closest("[data-open-booking]");
    if (bookTrigger) {
      openDrawer(bookTrigger.getAttribute("data-open-booking"));
      return;
    }

    const paxBtn = e.target.closest("[data-venue-pax]");
    if (paxBtn) {
      state.venuePax = Number(paxBtn.getAttribute("data-venue-pax"));
      state.venuePage = 1;
      document.querySelectorAll("[data-venue-pax]").forEach((btn) => {
        const active = btn === paxBtn;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      renderBonusStalls();
      renderVenues();
      return;
    }

    const regionTab = e.target.closest("[data-region]");
    if (regionTab) {
      state.venueRegion = regionTab.getAttribute("data-region");
      state.venuePage = 1;
      document.querySelectorAll("[data-region]").forEach((tab) => {
        const active = tab === regionTab;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      renderVenues();
    }
  });

  const searchInput = document.getElementById("venue-search-input");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.venueQuery = e.target.value;
      state.venuePage = 1;
      renderVenues();
    });
  }

  const sortSelect = document.getElementById("venue-sort-select");
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      state.venueSort = e.target.value;
      state.venuePage = 1;
      renderVenues();
    });
  }

  const onlyAvailCheck = document.getElementById("venue-only-available");
  if (onlyAvailCheck) {
    onlyAvailCheck.addEventListener("change", (e) => {
      state.venueOnlyAvailable = e.target.checked;
      state.venuePage = 1;
      renderVenues();
    });
  }

  const resetFilterBtn = document.getElementById("reset-venue-filter");
  if (resetFilterBtn) {
    resetFilterBtn.addEventListener("click", () => {
      state.venueRegion = "all";
      state.venueQuery = "";
      state.venueSort = "default";
      state.venueOnlyAvailable = false;
      state.venuePage = 1;
      if (searchInput) searchInput.value = "";
      if (sortSelect) sortSelect.value = "default";
      if (onlyAvailCheck) onlyAvailCheck.checked = false;
      document.querySelectorAll("[data-region]").forEach((tab) => {
        const active = tab.getAttribute("data-region") === "all";
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      renderVenues();
    });
  }

  const prevPageBtn = document.getElementById("venue-prev-btn");
  const nextPageBtn = document.getElementById("venue-next-btn");
  if (prevPageBtn) {
    prevPageBtn.addEventListener("click", () => {
      if (state.venuePage > 1) {
        state.venuePage -= 1;
        renderVenues();
      }
    });
  }
  if (nextPageBtn) {
    nextPageBtn.addEventListener("click", () => {
      state.venuePage += 1;
      renderVenues();
    });
  }

  const prasmananRange = document.getElementById("prasmanan-pax-range");
  if (prasmananRange) {
    prasmananRange.addEventListener("input", (e) => {
      state.prasmananPax = Number(e.target.value);
      renderPrasmanan();
    });
  }

  // Overlay Mobile Menu Drawer (Floats Over Content with Smooth Transition)
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  function setMobileMenu(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    mobileDrawer.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMobileMenu(!isOpen);
    });
    mobileDrawer.addEventListener("click", (e) => {
      if (e.target === mobileDrawer || e.target.closest("a, button")) {
        setMobileMenu(false);
      }
    });
  }

  // Drawer & Lightbox close handlers
  if (drawerClose) drawerClose.addEventListener("click", closeDrawer);
  if (drawer) {
    drawer.addEventListener("click", (e) => {
      if (e.target === drawer) closeDrawer();
    });
  }
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  if (reelModalClose) reelModalClose.addEventListener("click", closeReelModal);
  if (reelModal) {
    reelModal.addEventListener("click", (e) => {
      if (e.target === reelModal) closeReelModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setMobileMenu(false);
      closeDrawer();
      closeLightbox();
      closeReelModal();
    }
  });

  // Inline Quote Form Submit
  const inlineForm = document.getElementById("inline-quote-form");
  const inlineError = document.getElementById("inline-form-error");
  if (inlineForm) {
    inlineForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = inlineForm.name.value.trim();
      if (!name) {
        inlineError.textContent = "Mohon isi nama calon pengantin atau PIC terlebih dahulu.";
        inlineError.hidden = false;
        inlineForm.name.focus();
        return;
      }
      inlineError.hidden = true;
      const service = inlineForm.service.value;
      const pax = inlineForm.pax.value || "-";
      const date = inlineForm.date.value || "Belum ditentukan";
      const note = inlineForm.note.value.trim();
      const admin = inlineForm.admin.value;

      openWhatsApp(admin, [
        "Halo Admin DM Catering Bekasi,",
        `Perkenalkan saya ${name}. Saya ingin konsultasi & meminta brosur terbaru untuk:`,
        `• Layanan: ${service}`,
        `• Estimasi Tamu: ${pax} pax`,
        `• Rencana Tanggal: ${date}`,
        note ? `• Catatan: ${note}` : "",
        "Terima kasih."
      ]);
    });
  }

  // Drawer Quote Form Submit
  const drawerForm = document.getElementById("drawer-quote-form");
  const drawerError = document.getElementById("drawer-form-error");
  if (drawerForm) {
    drawerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = drawerForm.name.value.trim();
      if (!name) {
        drawerError.textContent = "Mohon masukkan nama Anda agar admin dapat menyapa dengan tepat.";
        drawerError.hidden = false;
        drawerForm.name.focus();
        return;
      }
      drawerError.hidden = true;
      const pkg = drawerForm.package.value;
      const date = drawerForm.date.value || "Belum ditentukan";
      const note = drawerForm.note.value.trim();
      const admin = drawerForm.admin.value;

      openWhatsApp(admin, [
        "Halo Admin DM Catering Bekasi,",
        `Saya ${name}, tertarik dengan paket berikut dari website:`,
        `• Paket Pilihan: ${pkg}`,
        `• Rencana Tanggal: ${date}`,
        note ? `• Pertanyaan: ${note}` : "",
        "Mohon info ketersediaan tanggal & detail brosur resminya. Terima kasih."
      ]);
      closeDrawer();
    });
  }

  // Initial Render
  renderReels();
  renderRealGallery();
  renderBonusStalls();
  renderVenues();
  renderNonVenuePackages();
  renderPrasmanan();
  renderEvents();
  renderBookingAndFaq();
})();
