/* ==========================================================================
   Claret ’92 · Anuario de la Promoción 1992
   Lógica de la página: render, modo edición, formularios y persistencia local.
   ========================================================================== */
(() => {
  "use strict";

  /* ---------- Constantes ---------- */
  const STORAGE_KEY = "claret92-anuario-v1";
  const BASE_VERSION = (window.ANUARIO_DATA && window.ANUARIO_DATA.version) || "demo-1992-v1";
  const PROFILE_COLORS = ["gold", "blue", "coral", "teal", "sky", "lilac"];
  const NOTE_COLORS = ["gold", "coral", "mint", "sky", "cream"];
  const ART_KEYS = ["patio", "salon", "bus", "recreo", "festival", "grado"];
  const PREFERRED_CATEGORIES = ["Fiesta", "Cerebritos", "Deportistas", "Artistas", "Parceros", "Líderes"];
  const DEFAULT_CATEGORY = "Promo ’92";
  const GRADUATION_YEAR = 1992;

  /* ---------- Utilidades generales ---------- */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const escapeHtml = (value = "") =>
    String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));

  const cleanString = (value, maxLength = 400) => {
    if (value === null || value === undefined) return "";
    return String(value).trim().slice(0, maxLength);
  };

  const normalizeText = (value = "") =>
    String(value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const motionOK = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const uid = (prefix = "id") => {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return `${prefix}-${window.crypto.randomUUID()}`;
    }
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  };

  const safeUrl = (value) => {
    const url = cleanString(value, 500);
    if (!url) return "";
    try {
      const parsed = new URL(url, window.location.href);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") return parsed.href;
    } catch (error) {
      return "";
    }
    return "";
  };

  const safePhoto = (value) => {
    const photo = cleanString(value, 4_000_000);
    if (!photo) return "";
    if (/^(https?:\/\/|data:image\/)/i.test(photo)) return photo;
    // Rutas relativas a fotos propias (ej.: assets/fotos/andres.jpg)
    if (/^[a-z][a-z0-9+.-]*:/i.test(photo)) return "";
    return photo;
  };

  const youtubeSearch = (query) =>
    `https://www.youtube.com/results?search_query=${encodeURIComponent(cleanString(query, 140) || "música 1992")}`;

  const getInitials = (name) => {
    const parts = cleanString(name, 80).split(/\s+/).filter(Boolean);
    if (!parts.length) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const getCheckedValue = (name) => {
    const input = document.querySelector(`input[name="${name}"]:checked`);
    return input ? input.value : "";
  };

  const isProfileIncomplete = (profile) =>
    !profile.phrase && !profile.bio && !profile.studied && !profile.likes &&
    !profile.memory && !profile.now && !profile.photo;

  const getFirstName = (name) => cleanString(name, 80).split(/\s+/)[0] || "la promo";

  // Orden alfabético en español (las tildes cuentan igual que su vocal base).
  const nameCollator = new Intl.Collator("es", { sensitivity: "base", numeric: true });
  const sortPeopleByName = (a, b) => nameCollator.compare(a.name || "", b.name || "");

  const sortStateNames = () => {
    state.profiles.sort(sortPeopleByName);
    state.memorial.sort(sortPeopleByName);
  };

  /* ---------- Normalización de datos ---------- */
  const unwrapData = (raw) => {
    if (
      raw && typeof raw === "object" && !Array.isArray(raw) &&
      raw.data && typeof raw.data === "object" && !Array.isArray(raw.data) &&
      !Array.isArray(raw.profiles)
    ) {
      return raw.data;
    }
    return raw;
  };

  const pickColor = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);

  const normalizeData = (raw) => {
    const src = unwrapData(raw) || {};
    const result = {
      profiles: [],
      memorial: [],
      memories: [],
      messages: [],
      memorialMessages: [],
      candles: [],
      playlist: []
    };
    const usedIds = new Set();

    const uniqueId = (value, prefix) => {
      let id = cleanString(value, 80) || uid(prefix);
      while (usedIds.has(id)) id = uid(prefix);
      usedIds.add(id);
      return id;
    };

    if (Array.isArray(src.profiles)) {
      src.profiles.forEach((item, index) => {
        if (!item || typeof item !== "object") return;
        const name = cleanString(item.name, 60);
        if (!name) return;
        result.profiles.push({
          id: uniqueId(item.id, "p"),
          name,
          nickname: cleanString(item.nickname, 40),
          category: cleanString(item.category, 30) || DEFAULT_CATEGORY,
          phrase: cleanString(item.phrase, 140),
          bio: cleanString(item.bio, 320),
          studied: cleanString(item.studied, 220),
          likes: cleanString(item.likes, 220),
          memory: cleanString(item.memory, 320),
          now: cleanString(item.now, 320),
          city: cleanString(item.city, 40),
          color: pickColor(item.color, PROFILE_COLORS, PROFILE_COLORS[index % PROFILE_COLORS.length]),
          photo: safePhoto(item.photo),
          source: safeUrl(item.source),
          demo: Boolean(item.demo)
        });
      });
    }

    if (Array.isArray(src.memorial)) {
      src.memorial.forEach((item) => {
        if (!item || typeof item !== "object") return;
        const name = cleanString(item.name, 80);
        if (!name) return;
        result.memorial.push({
          id: uniqueId(item.id, "mem"),
          name,
          epitaph: cleanString(item.epitaph, 90),
          tribute: cleanString(item.tribute, 600),
          photo: safePhoto(item.photo),
          source: safeUrl(item.source)
        });
      });
    }

    const memorialIds = new Set(result.memorial.map((person) => person.id));

    if (Array.isArray(src.memorialMessages)) {
      src.memorialMessages.forEach((item) => {
        if (!item || typeof item !== "object") return;
        const to = cleanString(item.to, 80);
        const text = cleanString(item.text, 400);
        if (!text || !memorialIds.has(to)) return;
        result.memorialMessages.push({
          id: uniqueId(item.id, "mmsg"),
          to,
          name: cleanString(item.name, 40) || "Anónimo",
          text,
          date: cleanString(item.date, 40) || new Date().toISOString()
        });
      });
    }

    if (Array.isArray(src.candles)) {
      result.candles = Array.from(new Set(
        src.candles.filter((id) => typeof id === "string" && memorialIds.has(id))
      ));
    }

    if (Array.isArray(src.memories)) {
      src.memories.forEach((item, index) => {
        if (!item || typeof item !== "object") return;
        const title = cleanString(item.title, 60);
        if (!title) return;
        result.memories.push({
          id: uniqueId(item.id, "m"),
          title,
          year: cleanString(item.year, 24),
          caption: cleanString(item.caption, 260),
          art: ART_KEYS.includes(item.art) ? item.art : ART_KEYS[index % ART_KEYS.length],
          photo: safePhoto(item.photo),
          demo: Boolean(item.demo)
        });
      });
    }

    if (Array.isArray(src.messages)) {
      src.messages.forEach((item) => {
        if (!item || typeof item !== "object") return;
        const text = cleanString(item.text, 280);
        if (!text) return;
        result.messages.push({
          id: uniqueId(item.id, "msg"),
          name: cleanString(item.name, 40) || "Anónimo",
          text,
          color: pickColor(item.color, NOTE_COLORS, "gold"),
          date: cleanString(item.date, 40) || new Date().toISOString(),
          demo: Boolean(item.demo)
        });
      });
    }

    if (Array.isArray(src.playlist)) {
      src.playlist.forEach((item) => {
        if (!item || typeof item !== "object") return;
        const title = cleanString(item.title, 80);
        if (!title) return;
        const artist = cleanString(item.artist, 80);
        const url = safeUrl(item.url) || youtubeSearch(`${title} ${artist}`);
        result.playlist.push({
          id: uniqueId(item.id, "t"),
          title,
          artist,
          url
        });
      });
    }

    // El directorio y el memorial siempre se muestran en orden alfabético.
    result.profiles.sort(sortPeopleByName);
    result.memorial.sort(sortPeopleByName);
    return result;
  };

  const getBaseData = () => normalizeData(window.ANUARIO_DATA || {});

  const loadState = () => {
    const base = getBaseData();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved && saved.version === BASE_VERSION && saved.data) {
          return normalizeData(saved.data);
        }
      }
    } catch (error) {
      console.warn("No se pudo leer el contenido guardado:", error);
    }
    return base;
  };

  /* ---------- Estado de la interfaz ---------- */
  let state = loadState();
  let editMode = false;
  let activeCategory = "Todos";
  let searchTerm = "";
  let toastTimer = null;
  let lightboxIndex = 0;
  let lastAddedMessageId = null;
  let confirmState = null;

  // Variables temporales de los formularios
  let profileFormPhoto = "";
  let memoryFormPhoto = "";
  let memoryFormArt = "patio";
  let memorialFormPhoto = "";
  let lastAddedMemorialMessageId = null;

  /* ---------- Referencias del DOM ---------- */
  const els = {
    header: $("#site-header"),
    nav: $("#main-nav"),
    navToggle: $("#nav-toggle"),
    editToggle: $("#edit-toggle"),
    profileSearch: $("#profile-search"),
    searchClear: $("#search-clear"),
    filterChips: $("#filter-chips"),
    profilesGrid: $("#profile-grid"),
    profilesCount: $("#profiles-count"),
    addProfileBtn: $("#add-profile-btn"),
    profilesDemoBanner: $("#profiles-demo-banner"),
    albumGrid: $("#album-grid"),
    albumDemoBanner: $("#album-demo-banner"),
    addMemoryBtn: $("#add-memory-btn"),
    wallDemoBanner: $("#wall-demo-banner"),
    clearDemoMessagesBtn: $("#clear-demo-messages"),
    tracklist: $("#tracklist"),
    tracksCount: $("#tracks-count"),
    addTrackBtn: $("#add-track-btn"),
    notesBoard: $("#notes-board"),
    memorialGrid: $("#memorial-grid"),
    memorialStatus: $("#memorial-status"),
    addMemorialBtn: $("#add-memorial-btn"),
    messageForm: $("#message-form"),
    messageName: $("#message-name"),
    messageText: $("#message-text"),
    messageCounter: $("#message-counter"),
    shareBtn: $("#share-btn"),
    toTop: $("#to-top"),
    editBar: $("#edit-bar"),
    exportBtn: $("#export-btn"),
    importBtn: $("#import-btn"),
    resetBtn: $("#reset-btn"),
    editDoneBtn: $("#edit-done-btn"),
    importInput: $("#import-input"),
    profileDialog: $("#profile-dialog"),
    profileView: $("#profile-view"),
    profileFormDialog: $("#profile-form-dialog"),
    profileForm: $("#profile-form"),
    profileFormTitle: $("#profile-form-title"),
    profileFormKicker: $("#profile-form-kicker"),
    profileId: $("#profile-id"),
    profilePreview: $("#profile-preview"),
    profilePhotoBtn: $("#profile-photo-btn"),
    profilePhotoRemove: $("#profile-photo-remove"),
    profilePhotoInput: $("#profile-photo-input"),
    profileName: $("#profile-name"),
    profileNickname: $("#profile-nickname"),
    profileCategory: $("#profile-category"),
    profileCity: $("#profile-city"),
    profilePhrase: $("#profile-phrase"),
    profileStudied: $("#profile-studied"),
    profileLikes: $("#profile-likes"),
    profileBio: $("#profile-bio"),
    profileMemory: $("#profile-memory"),
    profileNow: $("#profile-now"),
    profileSource: $("#profile-source"),
    fieldProfileName: $("#field-profile-name"),
    memoryDialog: $("#memory-dialog"),
    lightbox: $("#lightbox"),
    memoryFormDialog: $("#memory-form-dialog"),
    memoryForm: $("#memory-form"),
    memoryFormTitle: $("#memory-form-title"),
    memoryFormKicker: $("#memory-form-kicker"),
    memoryId: $("#memory-id"),
    memoryPreview: $("#memory-preview"),
    memoryPhotoBtn: $("#memory-photo-btn"),
    memoryPhotoRemove: $("#memory-photo-remove"),
    memoryPhotoInput: $("#memory-photo-input"),
    memoryTitle: $("#memory-title"),
    memoryYear: $("#memory-year"),
    memoryCaption: $("#memory-caption"),
    fieldMemoryTitle: $("#field-memory-title"),
    memoryArtOptions: $("#memory-art-options"),
    trackFormDialog: $("#track-form-dialog"),
    trackForm: $("#track-form"),
    trackFormTitle: $("#track-form-title"),
    trackFormKicker: $("#track-form-kicker"),
    trackId: $("#track-id"),
    trackTitle: $("#track-title"),
    trackArtist: $("#track-artist"),
    trackUrl: $("#track-url"),
    fieldTrackTitle: $("#field-track-title"),
    memorialMessageDialog: $("#memorial-message-dialog"),
    memorialMessageForm: $("#memorial-message-form"),
    memorialMessageKicker: $("#memorial-message-kicker"),
    memorialMessageTitle: $("#memorial-message-title"),
    memorialMessageSub: $("#memorial-message-sub"),
    memorialMessageTo: $("#memorial-message-to"),
    memorialMessageName: $("#memorial-message-name"),
    memorialMessageText: $("#memorial-message-text"),
    memorialMessageCounter: $("#memorial-message-counter"),
    fieldMemorialMessageName: $("#field-memorial-message-name"),
    fieldMemorialMessageText: $("#field-memorial-message-text"),
    memorialFormDialog: $("#memorial-form-dialog"),
    memorialForm: $("#memorial-form"),
    memorialFormTitle: $("#memorial-form-title"),
    memorialFormKicker: $("#memorial-form-kicker"),
    memorialId: $("#memorial-id"),
    memorialPreview: $("#memorial-preview"),
    memorialPhotoBtn: $("#memorial-photo-btn"),
    memorialPhotoRemove: $("#memorial-photo-remove"),
    memorialPhotoInput: $("#memorial-photo-input"),
    memorialName: $("#memorial-name"),
    memorialEpitaph: $("#memorial-epitaph"),
    memorialTribute: $("#memorial-tribute"),
    memorialSource: $("#memorial-source"),
    fieldMemorialName: $("#field-memorial-name"),
    confirmDialog: $("#confirm-dialog"),
    confirmTitle: $("#confirm-title"),
    confirmMessage: $("#confirm-message"),
    confirmOk: $("#confirm-ok"),
    confirmCancel: $("#confirm-cancel"),
    toast: $("#toast")
  };

  /* ---------- Persistencia ---------- */
  const persist = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: BASE_VERSION, data: state }));
      return true;
    } catch (error) {
      console.warn("No se pudo guardar el anuario:", error);
      showToast("No se pudo guardar: el almacenamiento está lleno. Prueba con fotos más pequeñas o exporta tus datos.");
      return false;
    }
  };

  /* ---------- Toast y confirmación ---------- */
  function showToast(message, duration = 3800) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => els.toast.classList.remove("is-visible"), duration);
  }

  function openDialog(dialog) {
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    syncModalLock();
  }

  function closeDialog(dialog) {
    if (dialog && dialog.open) dialog.close();
  }

  function syncModalLock() {
    document.body.classList.toggle("has-modal", Boolean(document.querySelector("dialog[open]")));
  }

  function confirmAction({ title, message, confirmLabel = "Confirmar", danger = true }) {
    return new Promise((resolve) => {
      if (confirmState) {
        resolve(false);
        return;
      }
      confirmState = { resolve };
      els.confirmTitle.textContent = title;
      els.confirmMessage.textContent = message;
      els.confirmOk.textContent = confirmLabel;
      els.confirmOk.classList.toggle("btn--danger", danger);
      els.confirmOk.classList.toggle("btn--primary", !danger);
      els.confirmDialog.returnValue = "";
      openDialog(els.confirmDialog);
    });
  }

  /* ---------- Año y textos dinámicos ---------- */
  function updateDynamicCopy() {
    const currentYear = new Date().getFullYear();
    const yearsSince = Math.max(0, currentYear - GRADUATION_YEAR);
    $$("[data-years-since]").forEach((el) => { el.textContent = String(yearsSince); });
    $$("[data-current-year]").forEach((el) => { el.textContent = String(currentYear); });
  }

  function updateDemoBanners() {
    const needsProfilesBanner = state.profiles.some((p) => p.demo || isProfileIncomplete(p));
    const demoMemories = state.memories.some((m) => m.demo);
    const demoMessages = state.messages.some((m) => m.demo);
    if (els.profilesDemoBanner) els.profilesDemoBanner.hidden = !needsProfilesBanner;
    if (els.albumDemoBanner) els.albumDemoBanner.hidden = !demoMemories;
    if (els.wallDemoBanner) els.wallDemoBanner.hidden = !demoMessages;
  }

  /* ==========================================================================
     RENDER: PERFILES
     ========================================================================== */
  function portraitHtml(profile) {
    if (profile.photo) {
      return `<img src="${escapeHtml(profile.photo)}" alt="Foto de ${escapeHtml(profile.name)}" loading="lazy">`;
    }
    return `<div class="initials-art" aria-hidden="true">
      <span class="initials-art__stripe"></span>
      <span class="initials-art__initials">${escapeHtml(getInitials(profile.name))}</span>
      <span class="initials-art__tag">CLARET · 92</span>
    </div>`;
  }

  function getProfileCategories() {
    const categories = [];
    state.profiles.forEach((profile) => {
      if (profile.category && !categories.includes(profile.category)) categories.push(profile.category);
    });
    categories.sort((a, b) => {
      if (a === DEFAULT_CATEGORY) return -1;
      if (b === DEFAULT_CATEGORY) return 1;
      const ia = PREFERRED_CATEGORIES.indexOf(a);
      const ib = PREFERRED_CATEGORIES.indexOf(b);
      const va = ia === -1 ? 99 : ia;
      const vb = ib === -1 ? 99 : ib;
      return va - vb || a.localeCompare(b, "es");
    });
    if (activeCategory !== "Todos" && !categories.includes(activeCategory)) {
      activeCategory = "Todos";
    }
    return categories;
  }

  function renderChips(focusActive = false) {
    const categories = getProfileCategories();
    // Con una sola categoría (o ninguna) los filtros no aportan nada: los ocultamos.
    els.filterChips.hidden = categories.length <= 1;
    const all = ["Todos", ...categories];
    els.filterChips.innerHTML = all.map((category) => {
      const count = category === "Todos"
        ? state.profiles.length
        : state.profiles.filter((p) => p.category === category).length;
      const active = category === activeCategory;
      return `<button class="chip${active ? " is-active" : ""}" type="button" data-category="${escapeHtml(category)}" aria-pressed="${active}">${escapeHtml(category)} <span class="chip__count">${count}</span></button>`;
    }).join("");

    if (focusActive) {
      const activeChip = $$(".chip", els.filterChips).find((chip) => chip.dataset.category === activeCategory);
      if (activeChip) activeChip.focus();
    }
  }

  function getVisibleProfiles() {
    const term = normalizeText(searchTerm.trim());
    return state.profiles.filter((profile) => {
      if (activeCategory !== "Todos" && profile.category !== activeCategory) return false;
      if (!term) return true;
      return normalizeText([
        profile.name, profile.nickname, profile.category, profile.phrase,
        profile.bio, profile.studied, profile.likes, profile.memory, profile.now, profile.city
      ].join(" ")).includes(term);
    });
  }

  function profileCardHtml(profile, listIndex) {
    const number = String(listIndex + 1).padStart(2, "0");
    const incomplete = isProfileIncomplete(profile);
    const badge = profile.demo ? "Ejemplo" : (incomplete ? "Por completar" : "");
    return `<article class="profile-card" data-color="${escapeHtml(profile.color)}" style="--i:${listIndex}">
      <div class="profile-card__photo">
        ${portraitHtml(profile)}
        ${badge ? `<span class="profile-card__badge">${badge}</span>` : ""}
        <div class="profile-card__edit edit-only">
          <button class="icon-btn" type="button" data-edit-profile="${escapeHtml(profile.id)}" aria-label="Editar perfil de ${escapeHtml(profile.name)}" title="Editar">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-pencil"/></svg>
          </button>
          <button class="icon-btn icon-btn--danger" type="button" data-delete-profile="${escapeHtml(profile.id)}" aria-label="Eliminar perfil de ${escapeHtml(profile.name)}" title="Eliminar">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"/></svg>
          </button>
        </div>
      </div>
      <div class="profile-card__body">
        <div class="profile-card__top">
          <span class="pill">${escapeHtml(profile.category)}</span>
          <span class="profile-card__num">N° ${number}</span>
        </div>
        <h3 class="profile-card__name">${escapeHtml(profile.name)}</h3>
        ${profile.nickname ? `<p class="profile-card__nick">«${escapeHtml(profile.nickname)}»</p>` : ""}
        ${profile.now ? `<p class="profile-card__role">${escapeHtml(profile.now)}</p>` : ""}
        ${profile.phrase
          ? `<p class="profile-card__phrase">“${escapeHtml(profile.phrase)}”</p>`
          : (incomplete ? '<p class="profile-card__phrase profile-card__phrase--empty">Su historia está por escribirse…</p>' : "")}
        <button class="profile-card__more" type="button" data-view-profile="${escapeHtml(profile.id)}">
          Ver su historia
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-arrow-right"/></svg>
        </button>
      </div>
    </article>`;
  }

  function renderProfiles() {
    const visible = getVisibleProfiles();
    const total = state.profiles.length;
    const filtered = Boolean(searchTerm.trim()) || activeCategory !== "Todos";

    if (els.profilesCount) {
      if (!total) {
        els.profilesCount.textContent = "Sin compañeros por ahora";
      } else if (filtered) {
        els.profilesCount.textContent = `Mostrando ${visible.length} de ${total}`;
      } else {
        els.profilesCount.textContent = `${total} ${total === 1 ? "compañero en la lista" : "compañeros en la lista"}`;
      }
    }

    if (!visible.length) {
      const hasProfiles = total > 0;
      els.profilesGrid.innerHTML = `<div class="empty-state">
        <p class="empty-state__title">${hasProfiles ? "No encontramos a ese compañero… todavía." : "La lista está esperando a la promo."}</p>
        <p>${hasProfiles ? "Prueba con otro nombre, cambia el filtro o agrégalo a la lista." : "Agrega a tus compañeros y empieza a llenar el anuario."}</p>
        <button class="btn btn--gold btn--sm" type="button" data-add-profile-empty>
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-plus"/></svg>
          Agregar compañero
        </button>
      </div>`;
      return;
    }

    els.profilesGrid.innerHTML = visible.map((profile) => {
      const index = state.profiles.indexOf(profile);
      return profileCardHtml(profile, index);
    }).join("");
  }

  function openProfileView(id) {
    const profile = state.profiles.find((item) => item.id === id);
    if (!profile) return;
    const index = state.profiles.indexOf(profile);
    const number = String(index + 1).padStart(2, "0");
    const blocks = [];
    if (profile.bio) blocks.push({ label: "Así era", text: profile.bio });
    if (profile.studied) blocks.push({ label: "Qué estudió", text: profile.studied });
    if (profile.likes) blocks.push({ label: "Lo que le gusta hacer", text: profile.likes });
    if (profile.memory) blocks.push({ label: "Ese recuerdo que no se borra", text: profile.memory });
    if (profile.now) blocks.push({ label: "Hoy", text: profile.now });
    const incomplete = isProfileIncomplete(profile);
    const badge = profile.demo ? "Perfil de ejemplo" : (incomplete ? "Por completar" : "");
    const sourceUrl = safeUrl(profile.source);

    els.profileView.innerHTML = `<div class="pv" data-color="${escapeHtml(profile.color)}">
      <div class="pv__visual">
        ${profile.photo
          ? `<img src="${escapeHtml(profile.photo)}" alt="Foto de ${escapeHtml(profile.name)}">`
          : `<div class="initials-art" aria-hidden="true">
              <span class="initials-art__stripe"></span>
              <span class="initials-art__initials">${escapeHtml(getInitials(profile.name))}</span>
              <span class="initials-art__tag">CLARET · 92</span>
            </div>`}
        <span class="pv__num">N° ${number} · Promo ’92</span>
        ${badge ? `<span class="pv__badge">${badge}</span>` : ""}
      </div>
      <div class="pv__content">
        <button class="modal-close pv__close" type="button" data-close-dialog aria-label="Cerrar perfil">
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-close"/></svg>
        </button>
        <div><span class="pill">${escapeHtml(profile.category)}</span></div>
        <h2 class="pv__name" id="profile-dialog-title">${escapeHtml(profile.name)}</h2>
        ${profile.nickname ? `<p class="pv__nick">«${escapeHtml(profile.nickname)}»</p>` : ""}
        ${profile.phrase ? `<p class="pv__phrase">“${escapeHtml(profile.phrase)}”</p>` : ""}
        <div class="pv__blocks">
          ${blocks.length
            ? blocks.map((block) => `<section class="pv__block"><h4>${escapeHtml(block.label)}</h4><p>${escapeHtml(block.text)}</p></section>`).join("")
            : '<section class="pv__block"><h4>Así era</h4><p>Esta historia todavía está por escribir. Si eres tú o alguien de la promo, activa «Personalizar» y cuéntanosla aquí.</p></section>'}
        </div>
        <div class="pv__foot">
          <div class="pv__foot-meta">
            ${profile.city
              ? `<span class="pv__city"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-pin"/></svg>${escapeHtml(profile.city)}</span>`
              : ""}
            ${sourceUrl
              ? `<a class="pv__source" href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">Fuente pública <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-external"/></svg></a>`
              : ""}
          </div>
          <button class="btn btn--gold btn--sm edit-only" type="button" data-edit-profile="${escapeHtml(profile.id)}">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-pencil"/></svg>
            Editar perfil
          </button>
        </div>
      </div>
    </div>`;
    openDialog(els.profileDialog);
  }

  /* ==========================================================================
     RENDER: ÁLBUM
     ========================================================================== */
  function memoryMediaHtml(memory, inLightbox = false) {
    if (memory.photo) {
      return `<img src="${escapeHtml(memory.photo)}" alt="${escapeHtml(memory.title)}"${inLightbox ? "" : ' loading="lazy"'}>`;
    }
    const art = ART_KEYS.includes(memory.art) ? memory.art : "patio";
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="${inLightbox ? "xMidYMid meet" : "xMidYMid slice"}" role="img" aria-label="${escapeHtml(memory.title)}"><use href="#art-${art}"></use></svg>`;
  }

  function memoryCardHtml(memory, index) {
    const meta = [memory.year, "Recuerdo"].filter(Boolean).map(escapeHtml).join(' <span aria-hidden="true">·</span> ');
    return `<figure class="memory memory--l${index % 6}" data-memory-id="${escapeHtml(memory.id)}" style="--i:${index}">
      <div class="memory__photo">
        <button class="memory__open" type="button" data-memory-open="${escapeHtml(memory.id)}" aria-label="Ampliar recuerdo: ${escapeHtml(memory.title)}">
          <div class="memory__frame">${memoryMediaHtml(memory)}</div>
        </button>
        <span class="memory__tape" aria-hidden="true"></span>
        ${memory.demo ? '<span class="memory__badge">Ejemplo</span>' : ""}
        <div class="memory__edit edit-only">
          <button class="icon-btn" type="button" data-edit-memory="${escapeHtml(memory.id)}" aria-label="Editar recuerdo ${escapeHtml(memory.title)}" title="Editar">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-pencil"/></svg>
          </button>
          <button class="icon-btn icon-btn--danger" type="button" data-delete-memory="${escapeHtml(memory.id)}" aria-label="Eliminar recuerdo ${escapeHtml(memory.title)}" title="Eliminar">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"/></svg>
          </button>
        </div>
      </div>
      <figcaption class="memory__caption">
        <div class="memory__meta">${meta}</div>
        <h3 class="memory__title">${escapeHtml(memory.title)}</h3>
        ${memory.caption ? `<p class="memory__text">${escapeHtml(memory.caption)}</p>` : ""}
      </figcaption>
    </figure>`;
  }

  function renderAlbum() {
    if (!state.memories.length) {
      els.albumGrid.innerHTML = `<div class="empty-state empty-state--light">
        <p class="empty-state__title">El álbum está en blanco (por ahora).</p>
        <p>Sube la primera foto o escoge una ilustración para empezar a llenarlo de recuerdos.</p>
        <button class="btn btn--primary btn--sm" type="button" data-add-memory-empty>
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-plus"/></svg>
          Agregar recuerdo
        </button>
      </div>`;
      return;
    }
    els.albumGrid.innerHTML = state.memories.map(memoryCardHtml).join("");
  }

  function renderLightbox() {
    const memory = state.memories[lightboxIndex];
    if (!memory) {
      closeDialog(els.memoryDialog);
      return;
    }
    const total = state.memories.length;
    els.lightbox.innerHTML = `<div class="lightbox__stage">
        ${memoryMediaHtml(memory, true)}
        <span class="lightbox__counter">${lightboxIndex + 1} / ${total}</span>
        <button class="modal-close lightbox__close" type="button" data-close-dialog aria-label="Cerrar recuerdo">
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-close"/></svg>
        </button>
        ${total > 1 ? `
          <button class="lightbox__nav lightbox__nav--prev" type="button" data-lightbox-prev aria-label="Recuerdo anterior">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-chevron-left"/></svg>
          </button>
          <button class="lightbox__nav lightbox__nav--next" type="button" data-lightbox-next aria-label="Siguiente recuerdo">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-chevron-right"/></svg>
          </button>` : ""}
      </div>
      <div class="lightbox__caption">
        <div>
          <p class="lightbox__meta">${memory.year ? `${escapeHtml(memory.year)} · ` : ""}Recuerdo de la promo</p>
          <h2 class="lightbox__title" id="lightbox-title">${escapeHtml(memory.title)}</h2>
          ${memory.caption ? `<p class="lightbox__text">${escapeHtml(memory.caption)}</p>` : ""}
        </div>
        <button class="btn btn--gold btn--sm edit-only" type="button" data-edit-memory="${escapeHtml(memory.id)}">
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-pencil"/></svg>
          Editar recuerdo
        </button>
      </div>`;
  }

  function openLightbox(index) {
    if (!state.memories.length) return;
    lightboxIndex = (index + state.memories.length) % state.memories.length;
    renderLightbox();
    openDialog(els.memoryDialog);
  }

  function openLightboxById(id) {
    const index = state.memories.findIndex((item) => item.id === id);
    if (index !== -1) openLightbox(index);
  }

  function stepLightbox(delta) {
    if (!state.memories.length) return;
    lightboxIndex = (lightboxIndex + delta + state.memories.length) % state.memories.length;
    renderLightbox();
  }

  /* ==========================================================================
     RENDER: PLAYLIST
     ========================================================================== */
  function renderPlaylist() {
    if (!state.playlist.length) {
      els.tracklist.innerHTML = '<li class="tracklist__empty">La playlist está vacía. Activa «Personalizar» y agrega la primera canción.</li>';
    } else {
      els.tracklist.innerHTML = state.playlist.map((track, index) => {
        const url = safeUrl(track.url) || youtubeSearch(`${track.title} ${track.artist}`);
        return `<li class="track">
          <span class="track__num">${String(index + 1).padStart(2, "0")}</span>
          <div class="track__info">
            <span class="track__title">${escapeHtml(track.title)}</span>
            <span class="track__artist">${escapeHtml(track.artist || "Artista desconocido")}</span>
          </div>
          <div class="track__actions">
            <a class="track__link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" aria-label="Buscar ${escapeHtml(track.title)} en YouTube">
              <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-play"/></svg>
              <span>YouTube</span>
            </a>
            <div class="track__edit edit-only">
              <button class="icon-btn icon-btn--flat" type="button" data-edit-track="${escapeHtml(track.id)}" aria-label="Editar canción ${escapeHtml(track.title)}" title="Editar">
                <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-pencil"/></svg>
              </button>
              <button class="icon-btn icon-btn--flat icon-btn--danger-flat" type="button" data-delete-track="${escapeHtml(track.id)}" aria-label="Eliminar canción ${escapeHtml(track.title)}" title="Eliminar">
                <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"/></svg>
              </button>
            </div>
          </div>
        </li>`;
      }).join("");
    }
    if (els.tracksCount) els.tracksCount.textContent = String(state.playlist.length);
  }

  /* ==========================================================================
     RENDER: MURO
     ========================================================================== */
  function renderBoard() {
    if (!state.messages.length) {
      els.notesBoard.classList.add("notes--empty");
      els.notesBoard.innerHTML = '<p class="board__empty">El muro está esperando tu primer recuerdo.<br>¿Te animas a estrenarlo?</p>';
      return;
    }

    els.notesBoard.classList.remove("notes--empty");
    els.notesBoard.innerHTML = state.messages.map((message) => {
      const color = NOTE_COLORS.includes(message.color) ? message.color : "gold";
      const isNew = message.id === lastAddedMessageId;
      return `<article class="note note--${color}${isNew ? " note--new" : ""}" data-message-id="${escapeHtml(message.id)}">
        <span class="note__pin" aria-hidden="true"></span>
        ${message.demo ? '<span class="note__demo">Ejemplo</span>' : ""}
        <button class="icon-btn icon-btn--danger edit-only note__del" type="button" data-delete-message="${escapeHtml(message.id)}" aria-label="Eliminar mensaje de ${escapeHtml(message.name)}" title="Eliminar">
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"/></svg>
        </button>
        <p class="note__text">${escapeHtml(message.text)}</p>
        <footer class="note__meta">
          <span class="note__who">— ${escapeHtml(message.name || "Anónimo")}</span>
          <span class="note__heart">Promo ’92 <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-heart"/></svg></span>
        </footer>
      </article>`;
    }).join("");
    lastAddedMessageId = null;
  }

  /* ==========================================================================
     RENDER Y LÓGICA: MEMORIAL
     ========================================================================== */
  function memorialPlaceholderHtml(person) {
    return `<div class="memorial__placeholder" aria-hidden="true">
      <svg class="memorial__placeholder-star" viewBox="0 0 24 24"><use href="#i-star"></use></svg>
      <span class="memorial__monogram">${escapeHtml(getInitials(person.name || "En Memoria"))}</span>
      <span class="memorial__placeholder-tag">Claret ’92 · In memoriam</span>
    </div>`;
  }

  function memorialPortraitHtml(person) {
    if (person.photo) {
      return `<img src="${escapeHtml(person.photo)}" alt="Foto de ${escapeHtml(person.name)}" loading="lazy">`;
    }
    return memorialPlaceholderHtml(person);
  }

  function memorialMessageHtml(message) {
    return `<div class="memorial-msg${message.id === lastAddedMemorialMessageId ? " memorial-msg--new" : ""}" data-memorial-message-id="${escapeHtml(message.id)}">
      <button class="icon-btn icon-btn--danger edit-only memorial-msg__del" type="button" data-delete-memorial-message="${escapeHtml(message.id)}" aria-label="Eliminar mensaje de ${escapeHtml(message.name)}" title="Eliminar">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"/></svg>
      </button>
      <p class="memorial-msg__text">“${escapeHtml(message.text)}”</p>
      <p class="memorial-msg__who">— ${escapeHtml(message.name)}</p>
    </div>`;
  }

  function memorialCardHtml(person, index) {
    const lit = state.candles.includes(person.id);
    const messages = state.memorialMessages.filter((message) => message.to === person.id);
    const short = getFirstName(person.name);
    const sourceUrl = safeUrl(person.source);
    const listHtml = messages.length
      ? `<div class="memorial-messages__list" data-messages-for="${escapeHtml(person.id)}">${messages.map(memorialMessageHtml).join("")}</div>`
      : '<p class="memorial-messages__empty">Aún no hay mensajes. Deja el primero y quedará guardado aquí.</p>';

    return `<article class="memorial-card${lit ? " is-lit" : ""}" data-memorial-id="${escapeHtml(person.id)}" style="--i:${index}">
      <div class="memorial__stage">
        <div class="memorial__frame">
          <div class="memorial__portrait">${memorialPortraitHtml(person)}</div>
          <div class="memorial__shade" aria-hidden="true"></div>
          <div class="memorial__warmth" aria-hidden="true"></div>
          <div class="memorial__glow" aria-hidden="true"></div>
          <span class="memorial__badge">In memoriam</span>
        </div>
        <button class="candle-btn" type="button" data-toggle-candle="${escapeHtml(person.id)}" aria-pressed="${lit}" aria-label="${lit ? "Apagar" : "Encender"} la velita por ${escapeHtml(person.name)}" title="${lit ? "Toca para apagar la velita" : "Toca para encender la velita"}">
          <span class="candle" aria-hidden="true">
            <svg class="candle__flame" viewBox="0 0 24 36"><use href="#i-flame"></use></svg>
            <span class="candle__wick"></span>
            <span class="candle__wax"></span>
          </span>
          <span class="candle-btn__label">${lit ? "Apagar velita" : "Encender velita"}</span>
        </button>
        <div class="memorial__edit edit-only">
          <button class="icon-btn" type="button" data-upload-memorial="${escapeHtml(person.id)}" aria-label="Subir foto de ${escapeHtml(person.name)}" title="Subir foto">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-camera"/></svg>
          </button>
          <button class="icon-btn" type="button" data-edit-memorial="${escapeHtml(person.id)}" aria-label="Editar a ${escapeHtml(person.name)}" title="Editar">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-pencil"/></svg>
          </button>
          <button class="icon-btn icon-btn--danger" type="button" data-delete-memorial="${escapeHtml(person.id)}" aria-label="Eliminar a ${escapeHtml(person.name)} del memorial" title="Eliminar">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-trash"/></svg>
          </button>
        </div>
      </div>
      <div class="memorial__body">
        <h3 class="memorial__name">${escapeHtml(person.name)}</h3>
        ${person.epitaph ? `<p class="memorial__epitaph">${escapeHtml(person.epitaph)}</p>` : ""}
        ${person.tribute
          ? `<p class="memorial__tribute">${escapeHtml(person.tribute)}</p>`
          : `<p class="memorial__tribute memorial__tribute--empty">Aquí escribiremos lo que siempre recordaremos de ${escapeHtml(short)}.</p>`}
        <div class="memorial__actions">
          <button class="btn btn--gold btn--sm" type="button" data-message-memorial="${escapeHtml(person.id)}">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-heart"/></svg>
            Dejar un mensaje
          </button>
        </div>
        ${sourceUrl
          ? `<p class="memorial__source"><a href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">Fuente pública <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-external"/></svg></a></p>`
          : ""}
        <div class="memorial-messages">
          <div class="memorial-messages__head">
            <span>Palabras para ${escapeHtml(short)}</span>
            <span>${messages.length}</span>
          </div>
          ${listHtml}
        </div>
      </div>
    </article>`;
  }

  function updateMemorialStatus() {
    if (!els.memorialStatus) return;
    const total = state.memorial.length;
    const litCount = state.memorial.filter((person) => state.candles.includes(person.id)).length;
    if (!total) {
      els.memorialStatus.textContent = "Memorial";
    } else if (!litCount) {
      els.memorialStatus.textContent = "Toca una velita para encenderla.";
    } else if (litCount === total && total > 1) {
      els.memorialStatus.textContent = "Todas las velitas están encendidas.";
    } else {
      els.memorialStatus.textContent = `${litCount} ${litCount === 1 ? "velita encendida" : "velitas encendidas"} por la promo.`;
    }
  }

  function renderMemorial() {
    if (!els.memorialGrid) return;
    if (!state.memorial.length) {
      els.memorialGrid.innerHTML = `<div class="empty-state">
        <p class="empty-state__title">Aquí honraremos a los que siguen en la promo.</p>
        <p>Cuando agregues un compañero, su foto se mostrará en blanco y negro y podrás encender una velita por él.</p>
      </div>`;
    } else {
      els.memorialGrid.innerHTML = state.memorial.map(memorialCardHtml).join("");
    }
    updateMemorialStatus();
    lastAddedMemorialMessageId = null;
  }

  function toggleCandle(id) {
    const person = state.memorial.find((item) => item.id === id);
    if (!person) return;
    const lit = !state.candles.includes(id);
    state.candles = lit
      ? Array.from(new Set([...state.candles, id]))
      : state.candles.filter((candleId) => candleId !== id);
    persist();

    const card = $$(".memorial-card").find((el) => el.dataset.memorialId === id);
    if (card) {
      card.classList.toggle("is-lit", lit);
      const button = card.querySelector("[data-toggle-candle]");
      if (button) {
        button.setAttribute("aria-pressed", String(lit));
        button.setAttribute("aria-label", `${lit ? "Apagar" : "Encender"} la velita por ${person.name}`);
        button.setAttribute("title", lit ? "Toca para apagar la velita" : "Toca para encender la velita");
        const label = button.querySelector(".candle-btn__label");
        if (label) label.textContent = lit ? "Apagar velita" : "Encender velita";
      }
    }
    updateMemorialStatus();
    showToast(lit ? `Velita encendida por ${getFirstName(person.name)}.` : "Velita apagada.");
  }

  function updateMemorialMessageCounter() {
    const length = els.memorialMessageText.value.length;
    els.memorialMessageCounter.textContent = `${length} / 400`;
    els.memorialMessageCounter.classList.toggle("is-near", length >= 350);
  }

  function openMemorialMessageForm(id) {
    const person = state.memorial.find((item) => item.id === id);
    if (!person) return;
    els.memorialMessageForm.reset();
    clearInvalid(els.memorialMessageForm);
    els.memorialMessageTo.value = person.id;
    els.memorialMessageKicker.textContent = "Memorial · En memoria";
    els.memorialMessageTitle.textContent = `Un mensaje para ${getFirstName(person.name)}`;
    els.memorialMessageSub.textContent = `En memoria de ${person.name}`;
    updateMemorialMessageCounter();
    openDialog(els.memorialMessageDialog);
    window.setTimeout(() => els.memorialMessageName.focus(), 60);
  }

  function submitMemorialMessage(event) {
    event.preventDefault();
    clearInvalid(els.memorialMessageForm);
    const to = els.memorialMessageTo.value;
    const person = state.memorial.find((item) => item.id === to);
    const name = cleanString(els.memorialMessageName.value, 40);
    const text = cleanString(els.memorialMessageText.value, 400);

    if (!person) {
      showToast("No encontramos a esa persona en el memorial.");
      return;
    }
    if (!name || !text) {
      els.fieldMemorialMessageName.classList.toggle("is-invalid", !name);
      els.fieldMemorialMessageText.classList.toggle("is-invalid", !text);
      (!name ? els.memorialMessageName : els.memorialMessageText).focus();
      return;
    }

    const newMessage = { id: uid("mmsg"), to, name, text, date: new Date().toISOString() };
    state.memorialMessages.push(newMessage);
    lastAddedMemorialMessageId = newMessage.id;
    persist();
    closeDialog(els.memorialMessageDialog);
    renderMemorial();
    showToast(`Mensaje dejado en memoria de ${getFirstName(person.name)}.`);

    window.setTimeout(() => {
      const list = $$(".memorial-messages__list").find((el) => el.dataset.messagesFor === to);
      if (list) list.scrollTop = list.scrollHeight;
      const newEl = $$(".memorial-msg").find((el) => el.dataset.memorialMessageId === newMessage.id);
      if (newEl) newEl.scrollIntoView({ behavior: motionOK() ? "smooth" : "auto", block: "nearest" });
    }, 160);
  }

  async function deleteMemorialMessage(id) {
    const message = state.memorialMessages.find((item) => item.id === id);
    if (!message) return;
    const ok = await confirmAction({
      title: "Eliminar mensaje",
      message: "¿Seguro que quieres borrar este mensaje del memorial? Esta acción no se puede deshacer.",
      confirmLabel: "Eliminar",
      danger: true
    });
    if (!ok) return;
    state.memorialMessages = state.memorialMessages.filter((item) => item.id !== id);
    persist();
    renderMemorial();
    showToast("Mensaje eliminado del memorial.");
  }

  function updateMemorialPreview() {
    const name = cleanString(els.memorialName.value, 80) || "Nombre Apellido";
    els.memorialPreview.innerHTML = memorialFormPhoto
      ? `<img src="${escapeHtml(memorialFormPhoto)}" alt="Vista previa de la foto">`
      : memorialPlaceholderHtml({ name });
    els.memorialPhotoRemove.hidden = !memorialFormPhoto;
    els.memorialPhotoBtn.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-camera"/></svg>${memorialFormPhoto ? "Cambiar foto" : "Subir foto"}`;
  }

  function openMemorialForm(id = "") {
    const existing = id ? state.memorial.find((item) => item.id === id) : null;
    els.memorialForm.reset();
    clearInvalid(els.memorialForm);
    memorialFormPhoto = existing ? existing.photo : "";
    els.memorialId.value = existing ? existing.id : "";
    els.memorialFormTitle.textContent = existing ? "Editar compañero" : "Agregar al memorial";
    els.memorialFormKicker.textContent = existing ? "Memorial · Editar" : "Memorial · Nuevo";
    els.memorialName.value = existing ? existing.name : "";
    els.memorialEpitaph.value = existing ? existing.epitaph : "";
    els.memorialTribute.value = existing ? existing.tribute : "";
    els.memorialSource.value = existing ? existing.source : "";
    updateMemorialPreview();
    openDialog(els.memorialFormDialog);
    window.setTimeout(() => els.memorialName.focus(), 60);
  }

  function submitMemorialForm(event) {
    event.preventDefault();
    clearInvalid(els.memorialForm);
    const id = els.memorialId.value;
    const data = {
      name: cleanString(els.memorialName.value, 80),
      epitaph: cleanString(els.memorialEpitaph.value, 90),
      tribute: cleanString(els.memorialTribute.value, 600),
      photo: memorialFormPhoto,
      source: safeUrl(els.memorialSource.value)
    };
    if (!data.name) {
      els.fieldMemorialName.classList.add("is-invalid");
      els.memorialName.focus();
      return;
    }
    if (id) {
      const existing = state.memorial.find((item) => item.id === id);
      if (existing) Object.assign(existing, data);
    } else {
      state.memorial.push({ id: uid("mem"), ...data });
    }
    sortStateNames();
    persist();
    closeDialog(els.memorialFormDialog);
    renderMemorial();
    showToast(id ? "Memorial actualizado." : "Compañero agregado al memorial.");
  }

  async function deleteMemorial(id) {
    const person = state.memorial.find((item) => item.id === id);
    if (!person) return;
    const ok = await confirmAction({
      title: "Eliminar del memorial",
      message: `¿Seguro que quieres quitar a ${person.name} del memorial? También se borrarán los mensajes y la velita dedicados a su memoria.`,
      confirmLabel: "Eliminar",
      danger: true
    });
    if (!ok) return;
    state.memorial = state.memorial.filter((item) => item.id !== id);
    state.memorialMessages = state.memorialMessages.filter((item) => item.to !== id);
    state.candles = state.candles.filter((candleId) => candleId !== id);
    persist();
    renderMemorial();
    showToast("Registro eliminado del memorial.");
  }

  /* ==========================================================================
     TOGGLE DE MODO EDICIÓN
     ========================================================================== */
  function setEditMode(next) {
    editMode = Boolean(next);
    document.body.classList.toggle("is-editing", editMode);
    els.editBar.hidden = !editMode;
    els.editToggle.setAttribute("aria-pressed", String(editMode));
    const label = $(".header__edit-label", els.editToggle);
    if (label) label.textContent = editMode ? "Terminar" : "Personalizar";
    if (editMode) {
      showToast("Modo edición activado. Toca el lápiz de una tarjeta para cambiarla.");
    }
  }

  /* ==========================================================================
     FORMULARIO DE PERFIL
     ========================================================================== */
  function clearInvalid(form) {
    $$(".field.is-invalid", form).forEach((field) => field.classList.remove("is-invalid"));
  }

  function refreshProfilePhotoButton() {
    els.profilePhotoBtn.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-camera"/></svg>${profileFormPhoto ? "Cambiar foto" : "Subir foto"}`;
    els.profilePhotoRemove.hidden = !profileFormPhoto;
  }

  function updateProfilePreview() {
    const color = pickColor(getCheckedValue("profile-color"), PROFILE_COLORS, "gold");
    const name = cleanString(els.profileName.value, 60) || "Nuevo Compañero";
    els.profilePreview.dataset.color = color;
    els.profilePreview.innerHTML = profileFormPhoto
      ? `<img src="${escapeHtml(profileFormPhoto)}" alt="Vista previa de la foto">`
      : `<div class="initials-art" aria-hidden="true">
          <span class="initials-art__stripe"></span>
          <span class="initials-art__initials">${escapeHtml(getInitials(name))}</span>
          <span class="initials-art__tag">CLARET · 92</span>
        </div>`;
    refreshProfilePhotoButton();
  }

  function openProfileForm(id = "") {
    const existing = id ? state.profiles.find((item) => item.id === id) : null;
    els.profileForm.reset();
    clearInvalid(els.profileForm);
    profileFormPhoto = existing ? existing.photo : "";

    els.profileId.value = existing ? existing.id : "";
    els.profileFormTitle.textContent = existing ? "Editar compañero" : "Agregar compañero";
    els.profileFormKicker.textContent = existing ? "Directorio · Editar perfil" : "Directorio · Nuevo perfil";

    els.profileName.value = existing ? existing.name : "";
    els.profileNickname.value = existing ? existing.nickname : "";
    els.profileCategory.value = existing ? existing.category : DEFAULT_CATEGORY;
    els.profileCity.value = existing ? existing.city : "";
    els.profilePhrase.value = existing ? existing.phrase : "";
    els.profileStudied.value = existing ? existing.studied : "";
    els.profileLikes.value = existing ? existing.likes : "";
    els.profileBio.value = existing ? existing.bio : "";
    els.profileMemory.value = existing ? existing.memory : "";
    els.profileNow.value = existing ? existing.now : "";
    els.profileSource.value = existing ? existing.source : "";

    const color = existing ? existing.color : PROFILE_COLORS[state.profiles.length % PROFILE_COLORS.length];
    const colorInput = document.querySelector(`input[name="profile-color"][value="${color}"]`);
    if (colorInput) colorInput.checked = true;

    updateProfilePreview();
    openDialog(els.profileFormDialog);
    window.setTimeout(() => els.profileName.focus(), 60);
  }

  function submitProfileForm(event) {
    event.preventDefault();
    clearInvalid(els.profileForm);
    const id = els.profileId.value;
    const data = {
      name: cleanString(els.profileName.value, 60),
      nickname: cleanString(els.profileNickname.value, 40),
      category: cleanString(els.profileCategory.value, 30) || DEFAULT_CATEGORY,
      city: cleanString(els.profileCity.value, 40),
      phrase: cleanString(els.profilePhrase.value, 140),
      studied: cleanString(els.profileStudied.value, 220),
      likes: cleanString(els.profileLikes.value, 220),
      bio: cleanString(els.profileBio.value, 320),
      memory: cleanString(els.profileMemory.value, 320),
      now: cleanString(els.profileNow.value, 320),
      color: pickColor(getCheckedValue("profile-color"), PROFILE_COLORS, "gold"),
      photo: profileFormPhoto,
      source: safeUrl(els.profileSource.value),
      demo: false
    };

    if (!data.name) {
      els.fieldProfileName.classList.add("is-invalid");
      els.profileName.focus();
      return;
    }

    if (id) {
      const existing = state.profiles.find((item) => item.id === id);
      if (existing) Object.assign(existing, data);
    } else {
      const newProfile = { id: uid("p"), ...data };
      state.profiles.push(newProfile);
      // Si había un filtro o búsqueda activos, los limpiamos para que el nuevo perfil quede visible.
      activeCategory = "Todos";
      searchTerm = "";
      els.profileSearch.value = "";
      els.searchClear.hidden = true;
      window.setTimeout(() => scrollToNewCard("profile", newProfile.id), 140);
    }

    sortStateNames();
    persist();
    closeDialog(els.profileFormDialog);
    renderChips();
    renderProfiles();
    updateDemoBanners();
    showToast(id ? "Perfil actualizado. ¡Gracias por poner al día la historia!" : "¡Compañero agregado a la promo!");
  }

  /* ==========================================================================
     FORMULARIO DE RECUERDO
     ========================================================================== */
  function updateMemoryPreview() {
    memoryFormArt = ART_KEYS.includes(getCheckedValue("memory-art")) ? getCheckedValue("memory-art") : "patio";
    els.memoryPreview.innerHTML = memoryFormPhoto
      ? `<img src="${escapeHtml(memoryFormPhoto)}" alt="Vista previa de la foto">`
      : `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Vista previa de la ilustración"><use href="#art-${memoryFormArt}"></use></svg>`;
    els.memoryPhotoRemove.hidden = !memoryFormPhoto;
    els.memoryPhotoBtn.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-camera"/></svg>${memoryFormPhoto ? "Cambiar foto" : "Subir foto"}`;
  }

  function openMemoryForm(id = "") {
    const existing = id ? state.memories.find((item) => item.id === id) : null;
    els.memoryForm.reset();
    clearInvalid(els.memoryForm);
    memoryFormPhoto = existing ? existing.photo : "";

    els.memoryId.value = existing ? existing.id : "";
    els.memoryFormTitle.textContent = existing ? "Editar recuerdo" : "Agregar recuerdo";
    els.memoryFormKicker.textContent = existing ? "Álbum · Editar recuerdo" : "Álbum · Nuevo recuerdo";

    els.memoryTitle.value = existing ? existing.title : "";
    els.memoryYear.value = existing ? existing.year : "";
    els.memoryCaption.value = existing ? existing.caption : "";

    const art = existing && ART_KEYS.includes(existing.art)
      ? existing.art
      : ART_KEYS[state.memories.length % ART_KEYS.length];
    const artInput = document.querySelector(`input[name="memory-art"][value="${art}"]`);
    if (artInput) artInput.checked = true;

    updateMemoryPreview();
    openDialog(els.memoryFormDialog);
    window.setTimeout(() => els.memoryTitle.focus(), 60);
  }

  function submitMemoryForm(event) {
    event.preventDefault();
    clearInvalid(els.memoryForm);
    const id = els.memoryId.value;
    const data = {
      title: cleanString(els.memoryTitle.value, 60),
      year: cleanString(els.memoryYear.value, 24),
      caption: cleanString(els.memoryCaption.value, 260),
      art: ART_KEYS.includes(getCheckedValue("memory-art")) ? getCheckedValue("memory-art") : "patio",
      photo: memoryFormPhoto,
      demo: false
    };

    if (!data.title) {
      els.fieldMemoryTitle.classList.add("is-invalid");
      els.memoryTitle.focus();
      return;
    }

    if (id) {
      const existing = state.memories.find((item) => item.id === id);
      if (existing) Object.assign(existing, data);
    } else {
      const newMemory = { id: uid("m"), ...data };
      state.memories.push(newMemory);
      window.setTimeout(() => scrollToNewCard("memory", newMemory.id), 140);
    }

    persist();
    closeDialog(els.memoryFormDialog);
    if (els.memoryDialog.open) closeDialog(els.memoryDialog);
    renderAlbum();
    updateDemoBanners();
    showToast(id ? "Recuerdo actualizado. ¡Qué buena historia!" : "¡Recuerdo agregado al álbum!");
  }

  /* ==========================================================================
     FORMULARIO DE CANCIÓN
     ========================================================================== */
  function openTrackForm(id = "") {
    const existing = id ? state.playlist.find((item) => item.id === id) : null;
    els.trackForm.reset();
    clearInvalid(els.trackForm);
    els.trackId.value = existing ? existing.id : "";
    els.trackFormTitle.textContent = existing ? "Editar canción" : "Agregar canción";
    els.trackFormKicker.textContent = existing ? "Banda sonora · Editar" : "Banda sonora · Nueva";
    els.trackTitle.value = existing ? existing.title : "";
    els.trackArtist.value = existing ? existing.artist : "";
    els.trackUrl.value = existing ? existing.url : "";
    openDialog(els.trackFormDialog);
    window.setTimeout(() => els.trackTitle.focus(), 60);
  }

  function submitTrackForm(event) {
    event.preventDefault();
    clearInvalid(els.trackForm);
    const id = els.trackId.value;
    const title = cleanString(els.trackTitle.value, 80);
    const artist = cleanString(els.trackArtist.value, 80);
    const rawUrl = cleanString(els.trackUrl.value, 500);

    if (!title) {
      els.fieldTrackTitle.classList.add("is-invalid");
      els.trackTitle.focus();
      return;
    }

    let url = safeUrl(rawUrl);
    if (rawUrl && !url) {
      showToast("El enlace debe empezar por http:// o https://. Usamos una búsqueda de YouTube.");
      url = "";
    }
    if (!url) url = youtubeSearch(`${title} ${artist}`);

    if (id) {
      const existing = state.playlist.find((item) => item.id === id);
      if (existing) Object.assign(existing, { title, artist, url });
    } else {
      state.playlist.push({ id: uid("t"), title, artist, url });
    }

    persist();
    closeDialog(els.trackFormDialog);
    renderPlaylist();
    showToast(id ? "Canción actualizada." : "¡Canción agregada a la playlist!");
  }

  /* ==========================================================================
     COMPRESIÓN DE IMÁGENES
     ========================================================================== */
  function compressImage(file, { maxSize = 1100, quality = 0.82 } = {}) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Ese archivo no es una imagen."));
        return;
      }
      if (file.size > 25 * 1024 * 1024) {
        reject(new Error("La foto es muy grande (máximo 25 MB)."));
        return;
      }

      const reader = new FileReader();
      reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("La imagen no se pudo abrir. Prueba con otra foto."));
        img.onload = () => {
          let width = img.naturalWidth || img.width;
          let height = img.naturalHeight || img.height;
          if (!width || !height) {
            reject(new Error("La imagen no tiene un tamaño válido."));
            return;
          }
          const scale = Math.min(1, maxSize / Math.max(width, height));
          width = Math.max(1, Math.round(width * scale));
          height = Math.max(1, Math.round(height * scale));

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const context = canvas.getContext("2d");
          if (!context) {
            reject(new Error("Tu navegador no permite procesar la imagen."));
            return;
          }
          context.fillStyle = "#f7efdd";
          context.fillRect(0, 0, width, height);
          context.drawImage(img, 0, 0, width, height);

          try {
            resolve(canvas.toDataURL("image/jpeg", quality));
          } catch (error) {
            reject(new Error("No se pudo procesar la imagen."));
          }
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  async function handlePhotoInput(input, onReady, button, options) {
    const file = input.files && input.files[0];
    if (!file) return;
    const original = button.innerHTML;
    button.disabled = true;
    button.textContent = "Procesando…";
    try {
      const dataUrl = await compressImage(file, options);
      onReady(dataUrl);
    } catch (error) {
      showToast(error && error.message ? error.message : "No se pudo cargar la foto.");
    } finally {
      button.disabled = false;
      // Si el procesamiento falló, el botón sigue diciendo «Procesando…»: lo restauramos.
      // Si salió bien, la vista previa ya lo actualizó a «Cambiar foto».
      if (button.textContent.trim() === "Procesando…") button.innerHTML = original;
      input.value = "";
    }
  }

  /* ==========================================================================
     SCROLL A TARJETA NUEVA
     ========================================================================== */
  function scrollToNewCard(kind, id) {
    const button = kind === "profile"
      ? $$("[data-view-profile]").find((btn) => btn.dataset.viewProfile === id)
      : $$("[data-memory-open]").find((btn) => btn.dataset.memoryOpen === id);
    const card = button ? button.closest(kind === "profile" ? ".profile-card" : ".memory") : null;
    if (card) card.scrollIntoView({ behavior: motionOK() ? "smooth" : "auto", block: "center" });
  }

  /* ==========================================================================
     ELIMINAR ELEMENTOS
     ========================================================================== */
  async function deleteProfile(id) {
    const profile = state.profiles.find((item) => item.id === id);
    if (!profile) return;
    const ok = await confirmAction({
      title: "Eliminar compañero",
      message: `¿Seguro que quieres quitar a ${profile.name} de la lista? Esta acción no se puede deshacer.`,
      confirmLabel: "Eliminar",
      danger: true
    });
    if (!ok) return;
    state.profiles = state.profiles.filter((item) => item.id !== id);
    persist();
    renderChips();
    renderProfiles();
    updateDemoBanners();
    showToast("Compañero eliminado de la lista.");
  }

  async function deleteMemory(id) {
    const memory = state.memories.find((item) => item.id === id);
    if (!memory) return;
    const ok = await confirmAction({
      title: "Eliminar recuerdo",
      message: `¿Seguro que quieres borrar «${memory.title}» del álbum? Esta acción no se puede deshacer.`,
      confirmLabel: "Eliminar",
      danger: true
    });
    if (!ok) return;
    state.memories = state.memories.filter((item) => item.id !== id);
    persist();
    if (els.memoryDialog.open) closeDialog(els.memoryDialog);
    renderAlbum();
    updateDemoBanners();
    showToast("Recuerdo eliminado del álbum.");
  }

  async function deleteMessage(id) {
    const message = state.messages.find((item) => item.id === id);
    if (!message) return;
    const ok = await confirmAction({
      title: "Eliminar mensaje",
      message: `¿Seguro que quieres borrar el mensaje de ${message.name}? Esta acción no se puede deshacer.`,
      confirmLabel: "Eliminar",
      danger: true
    });
    if (!ok) return;
    state.messages = state.messages.filter((item) => item.id !== id);
    persist();
    renderBoard();
    updateDemoBanners();
    showToast("Mensaje eliminado del muro.");
  }

  async function deleteTrack(id) {
    const track = state.playlist.find((item) => item.id === id);
    if (!track) return;
    const ok = await confirmAction({
      title: "Eliminar canción",
      message: `¿Seguro que quieres quitar «${track.title}» de la playlist?`,
      confirmLabel: "Eliminar",
      danger: true
    });
    if (!ok) return;
    state.playlist = state.playlist.filter((item) => item.id !== id);
    persist();
    renderPlaylist();
    showToast("Canción eliminada de la playlist.");
  }

  async function clearDemoMessages() {
    const demoCount = state.messages.filter((message) => message.demo).length;
    if (!demoCount) {
      showToast("No quedan mensajes de ejemplo en el muro.");
      return;
    }
    const ok = await confirmAction({
      title: "Borrar mensajes de ejemplo",
      message: "Se quitarán del muro los mensajes de muestra. Los que tú o tu promo hayan escrito se conservarán.",
      confirmLabel: "Borrar ejemplos",
      danger: true
    });
    if (!ok) return;
    state.messages = state.messages.filter((message) => !message.demo);
    persist();
    renderBoard();
    updateDemoBanners();
    showToast("Mensajes de ejemplo eliminados. El muro es todo suyo.");
  }

  /* ==========================================================================
     EXPORTAR / IMPORTAR / RESTABLECER
     ========================================================================== */
  function exportData() {
    const payload = {
      version: BASE_VERSION,
      exportedAt: new Date().toISOString(),
      profiles: state.profiles,
      memorial: state.memorial,
      memories: state.memories,
      messages: state.messages,
      memorialMessages: state.memorialMessages,
      candles: state.candles,
      playlist: state.playlist
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "anuario-claret-92.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast("Datos exportados. Guarda el archivo para no perder tus cambios.");
  }

  async function handleImportFile(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const raw = JSON.parse(text);
      const source = unwrapData(raw);
      const keys = ["profiles", "memories", "messages", "playlist"];
      if (!source || typeof source !== "object" || !keys.every((key) => Array.isArray(source[key]))) {
        throw new Error("Formato no válido");
      }
      const ok = await confirmAction({
        title: "Importar datos",
        message: "Esto reemplazará todo el contenido que tengas guardado en este navegador. ¿Quieres continuar?",
        confirmLabel: "Sí, importar",
        danger: false
      });
      if (!ok) return;
      const imported = normalizeData(source);
      // Compatibilidad con exportaciones antiguas que aún no traían el memorial.
      if (!Array.isArray(source.memorial)) imported.memorial = state.memorial;
      if (!Array.isArray(source.memorialMessages)) imported.memorialMessages = state.memorialMessages;
      if (!Array.isArray(source.candles)) imported.candles = state.candles;
      state = imported;
      activeCategory = "Todos";
      searchTerm = "";
      els.profileSearch.value = "";
      els.searchClear.hidden = true;
      persist();
      renderAll();
      showToast("Datos importados. ¡La promo quedó actualizada!");
    } catch (error) {
      console.warn("Importación fallida:", error);
      showToast("No pudimos leer ese archivo. Asegúrate de que sea un JSON exportado desde este anuario.");
    } finally {
      els.importInput.value = "";
    }
  }

  async function resetData() {
    const ok = await confirmAction({
      title: "Restablecer el anuario",
      message: "Se borrarán tus cambios y volverán los perfiles, el memorial, los recuerdos, las canciones y los mensajes iniciales. Esta acción no se puede deshacer.",
      confirmLabel: "Sí, restablecer",
      danger: true
    });
    if (!ok) return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.warn("No se pudo limpiar el almacenamiento:", error);
    }
    state = getBaseData();
    activeCategory = "Todos";
    searchTerm = "";
    els.profileSearch.value = "";
    els.searchClear.hidden = true;
    renderAll();
    showToast("Anuario restablecido con el contenido inicial.");
  }

  /* ==========================================================================
     MURO: CONTADOR Y ENVÍO
     ========================================================================== */
  function updateMessageCounter() {
    const length = els.messageText.value.length;
    els.messageCounter.textContent = `${length} / 280`;
    els.messageCounter.classList.toggle("is-near", length >= 240);
  }

  function submitMessage(event) {
    event.preventDefault();
    const nameField = els.messageName.closest(".field");
    const textField = els.messageText.closest(".field");
    const name = cleanString(els.messageName.value, 40);
    const text = cleanString(els.messageText.value, 280);

    nameField.classList.toggle("is-invalid", !name);
    textField.classList.toggle("is-invalid", !text);

    if (!name) {
      showToast("Escribe tu nombre para firmar el recuerdo.");
      els.messageName.focus();
      return;
    }
    if (!text) {
      showToast("Cuéntanos algo: el mensaje no puede estar vacío.");
      els.messageText.focus();
      return;
    }

    const color = pickColor(getCheckedValue("note-color"), NOTE_COLORS, "gold");
    const newMessage = {
      id: uid("msg"),
      name,
      text,
      color,
      date: new Date().toISOString(),
      demo: false
    };
    state.messages.push(newMessage);
    lastAddedMessageId = newMessage.id;
    persist();
    renderBoard();
    updateDemoBanners();

    els.messageForm.reset();
    nameField.classList.remove("is-invalid");
    textField.classList.remove("is-invalid");
    updateMessageCounter();
    showToast("¡Mensaje pegado en el muro!");

    const newNote = $$(".note", els.notesBoard).find((note) => note.dataset.messageId === newMessage.id);
    if (newNote) {
      window.setTimeout(() => newNote.scrollIntoView({ behavior: motionOK() ? "smooth" : "auto", block: "center" }), 120);
    }
  }

  /* ==========================================================================
     COMPARTIR Y VOLVER ARRIBA
     ========================================================================== */
  async function shareYearbook() {
    const shareData = {
      title: "Claret ’92 · Anuario de la Promoción 1992",
      text: "La amistad no se gradúa. Mira el anuario de la promo del 92 del Colegio Claret de Cali.",
      url: window.location.href
    };

    if (navigator.share && window.location.protocol !== "file:") {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Enlace copiado. Compártelo con la promo.");
    } catch (error) {
      showToast("Copia el enlace de la barra de direcciones para compartirlo con la promo.");
    }
  }

  function goToTop() {
    window.scrollTo({ top: 0, behavior: motionOK() ? "smooth" : "auto" });
  }

  /* ==========================================================================
     NAVEGACIÓN MÓVIL, HEADER Y SCROLLSPY
     ========================================================================== */
  function closeMobileNav() {
    els.header.classList.remove("is-menu-open");
    els.navToggle.setAttribute("aria-expanded", "false");
    els.navToggle.setAttribute("aria-label", "Abrir menú");
    els.navToggle.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-menu"/></svg>';
  }

  function toggleMobileNav() {
    const isOpen = !els.header.classList.contains("is-menu-open");
    els.header.classList.toggle("is-menu-open", isOpen);
    els.navToggle.setAttribute("aria-expanded", String(isOpen));
    els.navToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
    els.navToggle.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#${isOpen ? "i-close" : "i-menu"}"/></svg>`;
  }

  function initNavigation() {
    const onScroll = () => els.header.classList.toggle("is-scrolled", window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    els.navToggle.addEventListener("click", toggleMobileNav);
    els.nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMobileNav();
    });
    document.addEventListener("click", (event) => {
      if (!els.header.classList.contains("is-menu-open")) return;
      // Usamos composedPath porque al abrir/cerrar el menú se reemplaza el icono del botón
      // y el objetivo original del clic puede quedar fuera del DOM.
      const path = typeof event.composedPath === "function" ? event.composedPath() : [];
      if (!path.includes(els.header)) closeMobileNav();
    });

    // Scrollspy: resalta la sección visible en el menú
    const navLinks = $$("a", els.nav);
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);
    if ("IntersectionObserver" in window && sections.length) {
      const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
          });
        });
      }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });
      sections.forEach((section) => spy.observe(section));
    }
  }

  /* ==========================================================================
     EVENTOS
     ========================================================================== */
  function bindEvents() {
    /* --- Header y modo edición --- */
    els.editToggle.addEventListener("click", () => {
      closeMobileNav();
      setEditMode(!editMode);
    });
    els.editDoneBtn.addEventListener("click", () => {
      setEditMode(false);
      showToast("Cambios guardados. ¡Quedó chévere!");
    });
    els.exportBtn.addEventListener("click", exportData);
    els.importBtn.addEventListener("click", () => els.importInput.click());
    els.importInput.addEventListener("change", handleImportFile);
    els.resetBtn.addEventListener("click", resetData);

    document.addEventListener("click", (event) => {
      const enterEdit = event.target.closest("[data-enter-edit]");
      if (enterEdit) {
        closeMobileNav();
        setEditMode(true);
      }
    });

    /* --- Búsqueda y filtros de la promo --- */
    els.profileSearch.addEventListener("input", () => {
      searchTerm = els.profileSearch.value;
      els.searchClear.hidden = !searchTerm;
      renderProfiles();
    });
    els.searchClear.addEventListener("click", () => {
      searchTerm = "";
      els.profileSearch.value = "";
      els.searchClear.hidden = true;
      renderProfiles();
      els.profileSearch.focus();
    });
    els.filterChips.addEventListener("click", (event) => {
      const chip = event.target.closest("[data-category]");
      if (!chip) return;
      activeCategory = chip.dataset.category;
      renderChips(true);
      renderProfiles();
    });
    els.addProfileBtn.addEventListener("click", () => openProfileForm());

    /* --- Acciones de perfiles (delegación) --- */
    document.addEventListener("click", (event) => {
      const editButton = event.target.closest("[data-edit-profile]");
      if (editButton) {
        const id = editButton.dataset.editProfile;
        if (els.profileDialog.open) closeDialog(els.profileDialog);
        setEditMode(true);
        openProfileForm(id);
        return;
      }
      const deleteButton = event.target.closest("[data-delete-profile]");
      if (deleteButton) {
        deleteProfile(deleteButton.dataset.deleteProfile);
        return;
      }
      const viewButton = event.target.closest("[data-view-profile]");
      if (viewButton) {
        openProfileView(viewButton.dataset.viewProfile);
        return;
      }
      const addEmptyButton = event.target.closest("[data-add-profile-empty]");
      if (addEmptyButton) {
        setEditMode(true);
        openProfileForm();
      }
    });

    /* --- Álbum (delegación) --- */
    els.albumGrid.addEventListener("click", (event) => {
      const editButton = event.target.closest("[data-edit-memory]");
      if (editButton) {
        event.stopPropagation();
        setEditMode(true);
        openMemoryForm(editButton.dataset.editMemory);
        return;
      }
      const deleteButton = event.target.closest("[data-delete-memory]");
      if (deleteButton) {
        event.stopPropagation();
        deleteMemory(deleteButton.dataset.deleteMemory);
        return;
      }
      const emptyButton = event.target.closest("[data-add-memory-empty]");
      if (emptyButton) {
        event.stopPropagation();
        openMemoryForm();
        return;
      }
      const card = event.target.closest(".memory");
      if (card) openLightboxById(card.dataset.memoryId);
    });

    document.addEventListener("click", (event) => {
      const editButton = event.target.closest("[data-edit-memory]");
      if (editButton && !els.albumGrid.contains(editButton)) {
        if (els.memoryDialog.open) closeDialog(els.memoryDialog);
        setEditMode(true);
        openMemoryForm(editButton.dataset.editMemory);
        return;
      }
      const deleteButton = event.target.closest("[data-delete-memory]");
      if (deleteButton && !els.albumGrid.contains(deleteButton)) {
        deleteMemory(deleteButton.dataset.deleteMemory);
        return;
      }
      const prev = event.target.closest("[data-lightbox-prev]");
      if (prev) {
        stepLightbox(-1);
        return;
      }
      const next = event.target.closest("[data-lightbox-next]");
      if (next) stepLightbox(1);
    });

    els.addMemoryBtn.addEventListener("click", () => openMemoryForm());

    /* --- Playlist (delegación) --- */
    els.addTrackBtn.addEventListener("click", () => openTrackForm());
    els.tracklist.addEventListener("click", (event) => {
      const editButton = event.target.closest("[data-edit-track]");
      if (editButton) {
        setEditMode(true);
        openTrackForm(editButton.dataset.editTrack);
        return;
      }
      const deleteButton = event.target.closest("[data-delete-track]");
      if (deleteButton) deleteTrack(deleteButton.dataset.deleteTrack);
    });

    /* --- Formularios --- */
    els.profileForm.addEventListener("submit", submitProfileForm);
    els.profileForm.addEventListener("input", (event) => {
      if (event.target === els.profileName || event.target.name === "profile-color") updateProfilePreview();
      const field = event.target.closest(".field.is-invalid");
      if (field) field.classList.remove("is-invalid");
    });
    els.profileForm.addEventListener("change", (event) => {
      if (event.target.name === "profile-color") updateProfilePreview();
    });
    els.profilePhotoBtn.addEventListener("click", () => els.profilePhotoInput.click());
    els.profilePhotoInput.addEventListener("change", () => {
      handlePhotoInput(els.profilePhotoInput, (dataUrl) => {
        profileFormPhoto = dataUrl;
        updateProfilePreview();
      }, els.profilePhotoBtn, { maxSize: 900, quality: 0.82 });
    });
    els.profilePhotoRemove.addEventListener("click", () => {
      profileFormPhoto = "";
      updateProfilePreview();
    });

    els.memoryForm.addEventListener("submit", submitMemoryForm);
    els.memoryForm.addEventListener("input", (event) => {
      const field = event.target.closest(".field.is-invalid");
      if (field) field.classList.remove("is-invalid");
    });
    els.memoryArtOptions.addEventListener("change", (event) => {
      if (event.target.name === "memory-art") {
        memoryFormPhoto = "";
        updateMemoryPreview();
      }
    });
    els.memoryPhotoBtn.addEventListener("click", () => els.memoryPhotoInput.click());
    els.memoryPhotoInput.addEventListener("change", () => {
      handlePhotoInput(els.memoryPhotoInput, (dataUrl) => {
        memoryFormPhoto = dataUrl;
        updateMemoryPreview();
      }, els.memoryPhotoBtn, { maxSize: 1400, quality: 0.8 });
    });
    els.memoryPhotoRemove.addEventListener("click", () => {
      memoryFormPhoto = "";
      updateMemoryPreview();
    });

    els.trackForm.addEventListener("submit", submitTrackForm);
    els.trackForm.addEventListener("input", (event) => {
      const field = event.target.closest(".field.is-invalid");
      if (field) field.classList.remove("is-invalid");
    });

    /* --- Formularios del memorial --- */
    els.memorialMessageForm.addEventListener("submit", submitMemorialMessage);
    els.memorialMessageText.addEventListener("input", () => {
      updateMemorialMessageCounter();
      const field = els.memorialMessageText.closest(".field.is-invalid");
      if (field) field.classList.remove("is-invalid");
    });
    els.memorialMessageName.addEventListener("input", () => {
      const field = els.memorialMessageName.closest(".field.is-invalid");
      if (field) field.classList.remove("is-invalid");
    });

    els.memorialForm.addEventListener("submit", submitMemorialForm);
    els.memorialForm.addEventListener("input", (event) => {
      if (event.target === els.memorialName) updateMemorialPreview();
      const field = event.target.closest(".field.is-invalid");
      if (field) field.classList.remove("is-invalid");
    });
    els.memorialPhotoBtn.addEventListener("click", () => els.memorialPhotoInput.click());
    els.memorialPhotoInput.addEventListener("change", () => {
      handlePhotoInput(els.memorialPhotoInput, (dataUrl) => {
        memorialFormPhoto = dataUrl;
        updateMemorialPreview();
      }, els.memorialPhotoBtn, { maxSize: 1000, quality: 0.82 });
    });
    els.memorialPhotoRemove.addEventListener("click", () => {
      memorialFormPhoto = "";
      updateMemorialPreview();
    });

    /* --- Muro --- */
    els.messageText.addEventListener("input", () => {
      updateMessageCounter();
      const field = els.messageText.closest(".field.is-invalid");
      if (field) field.classList.remove("is-invalid");
    });
    els.messageName.addEventListener("input", () => {
      const field = els.messageName.closest(".field.is-invalid");
      if (field) field.classList.remove("is-invalid");
    });
    els.messageForm.addEventListener("submit", submitMessage);

    els.notesBoard.addEventListener("click", (event) => {
      const deleteButton = event.target.closest("[data-delete-message]");
      if (deleteButton) deleteMessage(deleteButton.dataset.deleteMessage);
    });
    els.clearDemoMessagesBtn.addEventListener("click", clearDemoMessages);

    /* --- Memorial (delegación) --- */
    els.memorialGrid.addEventListener("click", (event) => {
      const candleButton = event.target.closest("[data-toggle-candle]");
      if (candleButton) {
        toggleCandle(candleButton.dataset.toggleCandle);
        return;
      }
      const messageButton = event.target.closest("[data-message-memorial]");
      if (messageButton) {
        openMemorialMessageForm(messageButton.dataset.messageMemorial);
        return;
      }
      const uploadButton = event.target.closest("[data-upload-memorial]");
      if (uploadButton) {
        setEditMode(true);
        openMemorialForm(uploadButton.dataset.uploadMemorial);
        els.memorialPhotoInput.click();
        return;
      }
      const editButton = event.target.closest("[data-edit-memorial]");
      if (editButton) {
        setEditMode(true);
        openMemorialForm(editButton.dataset.editMemorial);
        return;
      }
      const deleteButton = event.target.closest("[data-delete-memorial]");
      if (deleteButton) {
        deleteMemorial(deleteButton.dataset.deleteMemorial);
        return;
      }
      const deleteMsgButton = event.target.closest("[data-delete-memorial-message]");
      if (deleteMsgButton) {
        deleteMemorialMessage(deleteMsgButton.dataset.deleteMemorialMessage);
        return;
      }
      const addEmptyButton = event.target.closest("[data-add-memorial-empty]");
      if (addEmptyButton) {
        setEditMode(true);
        openMemorialForm();
      }
    });
    els.addMemorialBtn.addEventListener("click", () => openMemorialForm());

    /* --- Footer --- */
    els.shareBtn.addEventListener("click", shareYearbook);
    els.toTop.addEventListener("click", goToTop);

    /* --- Diálogos: cerrar, confirmar, teclado --- */
    document.addEventListener("click", (event) => {
      const closeButton = event.target.closest("[data-close-dialog]");
      if (closeButton) {
        const dialog = closeButton.closest("dialog");
        if (dialog) closeDialog(dialog);
      }
    });

    $$("dialog").forEach((dialog) => {
      dialog.addEventListener("close", () => window.setTimeout(syncModalLock, 0));
      dialog.addEventListener("click", (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside = event.clientX >= rect.left && event.clientX <= rect.right &&
          event.clientY >= rect.top && event.clientY <= rect.bottom;
        if (!inside) closeDialog(dialog);
      });
    });

    els.confirmOk.addEventListener("click", () => els.confirmDialog.close("ok"));
    els.confirmCancel.addEventListener("click", () => els.confirmDialog.close("cancel"));
    els.confirmDialog.addEventListener("close", () => {
      const current = confirmState;
      confirmState = null;
      if (current) current.resolve(els.confirmDialog.returnValue === "ok");
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && els.header.classList.contains("is-menu-open")) {
        closeMobileNav();
      }
      if (els.memoryDialog.open && state.memories.length > 1) {
        if (event.key === "ArrowLeft") { event.preventDefault(); stepLightbox(-1); }
        if (event.key === "ArrowRight") { event.preventDefault(); stepLightbox(1); }
      }
    });
  }

  /* ==========================================================================
     INICIALIZACIÓN
     ========================================================================== */
  function renderAll() {
    updateDynamicCopy();
    renderChips();
    renderProfiles();
    renderAlbum();
    renderPlaylist();
    renderBoard();
    renderMemorial();
    updateDemoBanners();
    updateMessageCounter();
  }

  function init() {
    renderAll();
    bindEvents();
    initNavigation();
    setEditMode(false);
  }

  init();
})();
