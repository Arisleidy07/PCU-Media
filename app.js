/* =========================================================
   PCU Media — PlayCenter Universal
   Aplicación cliente (vanilla JS, sin dependencias)
   ========================================================= */
(() => {
  "use strict";

  const VERSION = "2.1.0";

  // ---------- Utilidades ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const esc = (s) =>
    String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  function el(html) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  const I = {
    folder:
      '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    folderPlus:
      '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 10v6M9 13h6"/></svg>',
    folderMove:
      '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M10 13h6m0 0-2.5-2.5M16 13l-2.5 2.5"/></svg>',
    upload:
      '<svg viewBox="0 0 24 24"><path d="M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>',
    download:
      '<svg viewBox="0 0 24 24"><path d="M12 4v12m0 0 4.5-4.5M12 16l-4.5-4.5M4 20h16"/></svg>',
    share:
      '<svg viewBox="0 0 24 24"><path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
    edit:
      '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>',
    trash:
      '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>',
    more:
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/></svg>',
    link:
      '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    open:
      '<svg viewBox="0 0 24 24"><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z"/><circle cx="12" cy="12" r="3"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>',
    image:
      '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-9 9"/></svg>',
    video:
      '<svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="14" height="14" rx="2"/><path d="m16.5 10 5-3v10l-5-3"/></svg>',
    file:
      '<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
    files:
      '<svg viewBox="0 0 24 24"><path d="M15 3H8a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V7z"/><path d="M15 3v4h4M3 8v11a2 2 0 0 0 2 2h9"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    alert:
      '<svg viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
    info:
      '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    chevR: '<svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
    chevD: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 18 9 12l6-6"/></svg>',
    up: '<svg viewBox="0 0 24 24"><path d="M12 19V5m0 0-6 6m6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M12 5v14m0 0 6-6m-6 6-6-6"/></svg>',
    camera:
      '<svg viewBox="0 0 24 24"><path d="M4 8a2 2 0 0 1 2-2h1.5l1.5-2h6l1.5 2H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.5"/></svg>',
    search:
      '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    refresh:
      '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>',
    loader:
      '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9"/></svg>',
    iosShare:
      '<svg viewBox="0 0 24 24"><path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
    plusSquare:
      '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
  };

  // ---------- Dispositivo ----------
  const ua = navigator.userAgent || "";
  const device = {
    isIOS:
      /iPad|iPhone|iPod/.test(ua) ||
      (!/Android/i.test(ua) && navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
    isAndroid: /Android/i.test(ua),
    get isMobile() {
      return this.isIOS || this.isAndroid || /Mobi|Tablet/i.test(ua);
    },
    get coarse() {
      return window.matchMedia("(pointer: coarse)").matches;
    },
    get narrow() {
      return window.matchMedia("(max-width: 720px)").matches;
    },
    get standalone() {
      return (
        window.matchMedia("(display-mode: standalone)").matches ||
        navigator.standalone === true
      );
    },
    canShareFiles() {
      try {
        if (!navigator.canShare || typeof File === "undefined") return false;
        const probe = new File(["x"], "x.png", { type: "image/png" });
        return navigator.canShare({ files: [probe] });
      } catch (_) {
        return false;
      }
    },
  };

  // ---------- Formato ----------
  const fmt = {
    size(bytes) {
      const b = Number(bytes) || 0;
      if (b < 1024) return `${b} B`;
      const units = ["KB", "MB", "GB", "TB"];
      let v = b / 1024;
      let i = 0;
      while (v >= 1024 && i < units.length - 1) {
        v /= 1024;
        i++;
      }
      return `${v >= 100 ? Math.round(v) : v.toFixed(1).replace(/\.0$/, "")} ${units[i]}`;
    },
    date(d) {
      if (!d) return "";
      const date = d instanceof Date ? d : new Date(d);
      if (isNaN(date)) return "";
      return new Intl.DateTimeFormat("es", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date);
    },
    dateTime(d) {
      if (!d) return "—";
      const date = d instanceof Date ? d : new Date(d);
      if (isNaN(date)) return "—";
      return new Intl.DateTimeFormat("es", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
    },
    duration(sec) {
      const s = Math.max(0, Math.round(Number(sec) || 0));
      const h = Math.floor(s / 3600);
      const m = Math.floor((s % 3600) / 60);
      const r = String(s % 60).padStart(2, "0");
      return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
    },
    count(n, one, many) {
      return `${n} ${n === 1 ? one : many}`;
    },
    ext(name) {
      const s = String(name || "");
      const i = s.lastIndexOf(".");
      return i > 0 ? s.slice(i + 1).toUpperCase() : "ARCHIVO";
    },
    split(name) {
      const s = String(name || "");
      const i = s.lastIndexOf(".");
      return i > 0 ? { base: s.slice(0, i), ext: s.slice(i) } : { base: s, ext: "" };
    },
    typeLabel(t) {
      return t === "video" ? "Video" : t === "image" ? "Imagen" : "Documento";
    },
  };

  const MIME = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    webp: "image/webp",
    heic: "image/heic",
    heif: "image/heif",
    mp4: "video/mp4",
    m4v: "video/x-m4v",
    mov: "video/quicktime",
    webm: "video/webm",
    pdf: "application/pdf",
  };

  // ---------- Almacenamiento local ----------
  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (_) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (_) {}
    },
  };

  // ---------- API ----------
  async function request(method, url, body) {
    const opts = { method, headers: {} };
    if (body !== undefined) {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(body);
    }
    let res;
    try {
      res = await fetch(url, opts);
    } catch (_) {
      throw new Error(
        navigator.onLine
          ? "No se pudo conectar con el servidor"
          : "Sin conexión a internet",
      );
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Error del servidor (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data;
  }
  const api = {
    get: (u) => request("GET", u),
    post: (u, b) => request("POST", u, b || {}),
    del: (u) => request("DELETE", u),
    q: (params) => new URLSearchParams(params).toString(),
  };

  // ---------- Estado ----------
  const state = {
    tree: [],
    treeLoaded: false,
    flat: [],
    path: null,
    files: [],
    filter: "all",
    sort: store.get("pcu_sort", "custom"),
    query: "",
    folderOrder: store.get("pcu_folder_order", {}),
    treeOpen: new Set(store.get("pcu_tree_open", [])),
    localMeta: store.get("pcu_file_meta", {}),
    byFolder: new Map(), // carpeta -> archivos (toda la biblioteca en memoria)
    viewer: null, // { list, index }
    installPrompt: null,
  };

  // =========================================================
  // Datos
  // =========================================================
  function normalizeFile(f) {
    const local = state.localMeta[f.path];
    return {
      ...f,
      size: Number(f.size) || 0,
      date: f.modified ? new Date(f.modified) : null,
      type: f.type || "document",
      description: f.description || (local && local.description) || "",
      _localDesc: !f.description && local && local.description ? local.description : "",
    };
  }

  // La biblioteca completa se pide una vez y se guarda en este dispositivo:
  // al volver a abrir la app aparece al instante y se actualiza en segundo plano.
  const LIBRARY_KEY = "pcu_library";
  let libraryText = "";
  let libraryAt = 0;
  let librarySeq = 0; // cambia con cada modificación local

  const filesIn = (path) => state.byFolder.get(path || "") || [];

  function rebuildFlat() {
    state.flat = [];
    const walk = (nodes, depth) => {
      for (const n of nodes) {
        state.flat.push({ name: n.name, path: n.path, depth, node: n });
        walk(n.children || [], depth + 1);
      }
    };
    walk(state.tree, 0);
  }

  function applyLibrary(text) {
    const data = JSON.parse(text);
    if (!Array.isArray(data.folders) || !data.files) throw new Error("Respuesta no válida del servidor");
    state.tree = data.folders;
    applyFolderOrder();
    rebuildFlat();
    // Se conservan los objetos ya conocidos: así las tarjetas y el visor abiertos
    // siguen siendo los mismos y no parpadean al actualizar.
    const known = new Map();
    for (const list of state.byFolder.values()) for (const f of list) known.set(f.id, f);
    state.byFolder = new Map(
      Object.entries(data.files).map(([folder, list]) => [
        folder,
        list.map((raw) => {
          const fresh = normalizeFile(raw);
          const old = known.get(raw.id);
          return old ? Object.assign(old, fresh) : fresh;
        }),
      ]),
    );
    libraryText = text;
    state.treeLoaded = true;
  }

  function restoreLibrary() {
    try {
      const text = localStorage.getItem(LIBRARY_KEY);
      if (text) applyLibrary(text);
    } catch (_) {
      localStorage.removeItem(LIBRARY_KEY);
    }
    return state.treeLoaded;
  }

  // Devuelve true si había algo nuevo
  async function loadLibrary() {
    for (;;) {
      const seq = librarySeq;
      // index.html adelanta la primera petición para no esperar a este archivo
      const early = window.__pcuLibrary;
      window.__pcuLibrary = null;
      let res = early ? await early.catch(() => null) : null;
      if (!res || !res.ok) {
        res = await fetch("/api/library").catch(() => null);
      }
      if (!res) {
        throw new Error(navigator.onLine ? "No se pudo conectar con el servidor" : "Sin conexión a internet");
      }
      const text = await res.text();
      if (!res.ok) {
        let msg = "";
        try {
          msg = JSON.parse(text).error;
        } catch (_) {}
        throw new Error(msg || `Error del servidor (${res.status})`);
      }
      // Si algo cambió mientras llegaba la respuesta, está desfasada: pedir otra
      if (seq !== librarySeq) continue;
      libraryAt = Date.now();
      if (text === libraryText) return false;
      applyLibrary(text);
      try {
        localStorage.setItem(LIBRARY_KEY, text);
      } catch (_) {}
      return true;
    }
  }

  // Actualiza datos y pantalla; las llamadas simultáneas comparten la petición
  let refreshing = null;
  function refreshLibrary() {
    if (!refreshing) {
      refreshing = loadLibrary()
        .then((changed) => {
          if (changed) refreshScreen();
          return changed;
        })
        .finally(() => (refreshing = null));
    }
    return refreshing;
  }

  function refreshScreen() {
    renderTree();
    renderCrumbs();
    if (dragState.el) return; // no mover tarjetas mientras se arrastran
    renderView();
  }

  // Tras una modificación: descarta respuestas en curso y sincroniza por detrás
  function changed() {
    librarySeq++;
    libraryText = "";
    refreshLibrary().catch(() => {});
  }

  function refreshIfStale(ms = 30000) {
    if (document.visibilityState !== "visible" || !navigator.onLine) return;
    if (Date.now() - libraryAt > ms) refreshLibrary().catch(() => {});
  }

  function applyFolderOrder() {
    const sortLevel = (parentPath, nodes) => {
      const order = state.folderOrder[parentPath || ""] || [];
      const idx = new Map(order.map((p, i) => [p, i]));
      nodes.sort((a, b) => {
        const ai = idx.has(a.path) ? idx.get(a.path) : Infinity;
        const bi = idx.has(b.path) ? idx.get(b.path) : Infinity;
        if (ai !== bi) return ai - bi;
        return String(a.name).localeCompare(String(b.name), "es", { numeric: true });
      });
      nodes.forEach((n) => sortLevel(n.path, n.children || []));
    };
    sortLevel("", state.tree);
  }

  function findNode(path, nodes = state.tree, parent = null) {
    for (const n of nodes) {
      if (n.path === path) return { node: n, parent, siblings: nodes };
      const r = findNode(path, n.children || [], n);
      if (r) return r;
    }
    return null;
  }

  const parentOf = (p) => String(p || "").split("/").slice(0, -1).join("/");
  const nameOf = (p) => String(p || "").split("/").pop();

  // Migra descripciones guardadas solo en este dispositivo al servidor
  const migrating = new Set();
  function migrateLocalDescriptions(files) {
    for (const f of files) {
      if (!f._localDesc || migrating.has(f.path)) continue;
      migrating.add(f.path);
      api
        .post("/api/file/description", { path: f.path, description: f._localDesc })
        .then(() => {
          delete state.localMeta[f.path];
          store.set("pcu_file_meta", state.localMeta);
          f._localDesc = "";
        })
        .catch(() => migrating.delete(f.path));
    }
  }

  // =========================================================
  // Notificaciones (toasts)
  // =========================================================
  function toast({ title, message, variant = "info", action, duration } = {}) {
    const host = $("#toasts");
    const icon =
      variant === "success" ? I.check : variant === "error" ? I.alert : I.info;
    const t = el(`
      <div class="toast toast--${variant}" role="${variant === "error" ? "alert" : "status"}">
        <span class="toast__icon">${icon}</span>
        <div class="toast__text">
          ${title ? `<strong>${esc(title)}</strong>` : ""}
          ${message ? `<span>${esc(message)}</span>` : ""}
        </div>
        ${action ? `<button class="toast__action" type="button">${esc(action.label)}</button>` : ""}
        <button class="icon-btn icon-btn--sm toast__close" type="button" aria-label="Cerrar">${I.x}</button>
      </div>`);
    let timer = null;
    const close = () => {
      clearTimeout(timer);
      if (!t.isConnected) return;
      t.classList.add("is-leaving");
      setTimeout(() => t.remove(), 180);
    };
    $(".toast__close", t).addEventListener("click", close);
    if (action) {
      $(".toast__action", t).addEventListener("click", () => {
        close();
        action.run();
      });
    }
    host.appendChild(t);
    while (host.children.length > 3) host.firstElementChild.remove();
    const ms = duration === undefined ? (action ? 9000 : variant === "error" ? 6000 : 3500) : duration;
    if (ms) timer = setTimeout(close, ms);
    return close;
  }

  const errorToast = (e, title = "Algo salió mal") =>
    toast({ title, message: (e && e.message) || String(e), variant: "error" });

  // =========================================================
  // Capas: diálogos y menús
  // =========================================================
  const layers = [];

  function lockScroll() {
    document.body.classList.toggle(
      "is-locked",
      layers.length > 0 || !$("#viewer").hidden || $("#sidebar").classList.contains("is-open"),
    );
  }

  function openDialog({
    title,
    desc,
    icon = I.folder,
    danger = false,
    body,
    confirmText = "Aceptar",
    cancelText = "Cancelar",
    wide = false,
    footInfo = "",
    onConfirm,
    onClose,
  }) {
    const layer = el(`
      <div class="layer" role="dialog" aria-modal="true" aria-labelledby="dlg-title">
        <div class="layer__backdrop"></div>
        <form class="dialog ${wide ? "dialog--wide" : ""}" novalidate>
          <span class="dialog__grip"></span>
          <div class="dialog__head">
            <span class="dialog__icon ${danger ? "dialog__icon--danger" : ""}">${icon}</span>
            <div class="dialog__titles">
              <h2 class="dialog__title" id="dlg-title">${esc(title)}</h2>
              ${desc ? `<p class="dialog__desc">${desc}</p>` : ""}
            </div>
          </div>
          <div class="dialog__body"></div>
          <div class="dialog__foot">
            <span class="dialog__foot-info">${esc(footInfo)}</span>
            <button type="button" class="btn btn--quiet" data-cancel>${esc(cancelText)}</button>
            <button type="submit" class="btn ${danger ? "btn--danger" : "btn--primary"}" data-ok>${esc(confirmText)}</button>
          </div>
        </form>
      </div>`);
    const form = $(".dialog", layer);
    const bodyEl = $(".dialog__body", layer);
    const okBtn = $("[data-ok]", layer);
    if (body) {
      if (typeof body === "string") bodyEl.innerHTML = body;
      else bodyEl.appendChild(body);
    } else {
      bodyEl.remove();
    }

    const prevFocus = document.activeElement;
    let closed = false;
    const ctrl = {
      el: layer,
      form,
      okBtn,
      setInfo(text) {
        $(".dialog__foot-info", layer).textContent = text;
      },
      close() {
        if (closed) return;
        closed = true;
        const i = layers.indexOf(ctrl);
        if (i >= 0) layers.splice(i, 1);
        layer.remove();
        lockScroll();
        if (onClose) onClose();
        if (prevFocus && prevFocus.focus) prevFocus.focus({ preventScroll: true });
      },
    };

    $(".layer__backdrop", layer).addEventListener("click", () => ctrl.close());
    $("[data-cancel]", layer).addEventListener("click", () => ctrl.close());
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (okBtn.disabled) return;
      if (!onConfirm) return ctrl.close();
      okBtn.disabled = true;
      const label = okBtn.textContent;
      okBtn.textContent = "Procesando…";
      try {
        const keepOpen = (await onConfirm(ctrl)) === false;
        if (!keepOpen) ctrl.close();
      } catch (err) {
        errorToast(err);
      } finally {
        if (!closed) {
          okBtn.disabled = false;
          okBtn.textContent = label;
        }
      }
    });

    $("#layerHost").appendChild(layer);
    layers.push(ctrl);
    lockScroll();
    const first = $("input:not([type=hidden]):not([type=checkbox]), select, textarea", bodyEl);
    setTimeout(() => {
      if (first && !device.coarse) first.focus();
      else okBtn.focus({ preventScroll: true });
      if (first && first.select && first.type === "text" && !device.coarse) first.select();
    }, 40);
    return ctrl;
  }

  function confirmDialog(opts) {
    return new Promise((resolve) => {
      let ok = false;
      openDialog({
        ...opts,
        onConfirm: () => {
          ok = true;
        },
        onClose: () => resolve(ok),
      });
    });
  }

  let activeMenu = null;
  function closeMenu() {
    if (!activeMenu) return;
    const m = activeMenu;
    activeMenu = null;
    m.layer.remove();
    m.menu.remove();
    document.removeEventListener("pointerdown", m.outside, true);
    if (m.anchor && m.anchor.setAttribute) m.anchor.setAttribute("aria-expanded", "false");
  }

  function openMenu(anchor, items, { title, point } = {}) {
    closeMenu();
    const sheet = device.narrow;
    const layer = el(`<div class="menu-layer ${sheet ? "is-sheet" : ""}"></div>`);
    const menu = el(`<div class="menu ${sheet ? "is-sheet" : ""}" role="menu"></div>`);
    if (title) menu.appendChild(el(`<div class="menu__title">${esc(title)}</div>`));
    for (const it of items) {
      if (!it) continue;
      if (it === "sep") {
        menu.appendChild(el('<div class="menu__sep" role="separator"></div>'));
        continue;
      }
      const b = el(
        `<button type="button" class="menu__item ${it.danger ? "menu__item--danger" : ""}" role="menuitem">${it.icon || ""}<span>${esc(it.label)}</span></button>`,
      );
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        closeMenu();
        it.run();
      });
      menu.appendChild(b);
    }
    layer.addEventListener("click", closeMenu);
    layer.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      closeMenu();
    });
    // En escritorio el menú se cierra al pulsar fuera sin «comerse» ese clic
    const outside = (e) => {
      if (sheet || menu.contains(e.target)) return;
      closeMenu();
      if (anchor && anchor.contains && anchor.contains(e.target)) {
        // Pulsar otra vez el mismo botón solo cierra
        window.addEventListener("click", (c) => { c.preventDefault(); c.stopPropagation(); }, { capture: true, once: true });
      }
    };
    document.addEventListener("pointerdown", outside, true);
    document.body.append(layer, menu);
    activeMenu = { layer, menu, anchor, outside };
    if (anchor && anchor.setAttribute) anchor.setAttribute("aria-expanded", "true");

    if (!sheet) {
      const mw = menu.offsetWidth;
      const mh = menu.offsetHeight;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let left;
      let top;
      if (point) {
        left = point.x;
        top = point.y;
      } else {
        const r = anchor.getBoundingClientRect();
        left = r.right - mw;
        top = r.bottom + 6;
        if (top + mh > vh - 8) top = r.top - mh - 6;
      }
      left = Math.max(8, Math.min(left, vw - mw - 8));
      top = Math.max(8, Math.min(top, vh - mh - 8));
      menu.style.left = `${left}px`;
      menu.style.top = `${top}px`;
    }
    const firstItem = $(".menu__item", menu);
    if (firstItem && !device.coarse) firstItem.focus({ preventScroll: true });
  }

  // Pulsación larga en pantallas táctiles -> menú contextual
  function onLongPress(target, handler) {
    let timer = null;
    let start = null;
    let fired = false;
    target.addEventListener(
      "touchstart",
      (e) => {
        fired = false;
        const t = e.touches[0];
        start = { x: t.clientX, y: t.clientY };
        clearTimeout(timer);
        timer = setTimeout(() => {
          fired = true;
          if (navigator.vibrate) navigator.vibrate(8);
          handler(start);
        }, 520);
      },
      { passive: true },
    );
    target.addEventListener(
      "touchmove",
      (e) => {
        if (!start) return;
        const t = e.touches[0];
        if (Math.abs(t.clientX - start.x) > 10 || Math.abs(t.clientY - start.y) > 10) {
          clearTimeout(timer);
        }
      },
      { passive: true },
    );
    const cancel = () => {
      clearTimeout(timer);
      // Si el navegador no emite el clic posterior, no bloquear el siguiente toque
      if (fired) setTimeout(() => (fired = false), 350);
    };
    target.addEventListener("touchend", cancel, { passive: true });
    target.addEventListener("touchcancel", cancel, { passive: true });
    // Evita el clic que sigue a una pulsación larga
    target.addEventListener(
      "click",
      (e) => {
        if (fired) {
          fired = false;
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true,
    );
    // En Android el navegador emite contextmenu: lo gestionamos nosotros
    target.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      if (fired) return;
      if (device.coarse) {
        fired = true;
        handler({ x: e.clientX, y: e.clientY });
      } else {
        handler({ x: e.clientX, y: e.clientY }, true);
      }
    });
  }

  // =========================================================
  // Navegación
  // =========================================================
  function pathFromHash() {
    const m = location.hash.match(/^#\/f\/(.+)$/);
    if (!m) return "";
    try {
      return decodeURIComponent(m[1]);
    } catch (_) {
      return "";
    }
  }
  const hrefFor = (path) => (path ? `#/f/${encodeURIComponent(path)}` : "#/");

  function go(path) {
    const target = hrefFor(path);
    if (location.hash === target || (!path && (location.hash === "" || location.hash === "#/"))) {
      route();
    } else {
      location.hash = target;
    }
  }

  function route() {
    const path = pathFromHash();
    const changed = path !== state.path;
    state.path = path;
    if (changed) {
      state.filter = "all";
      setQuery("");
      window.scrollTo(0, 0);
    }
    toggleSidebar(false);
    if (path) {
      // Asegura que los ancestros estén desplegados en el árbol
      const parts = path.split("/");
      for (let i = 1; i < parts.length; i++) state.treeOpen.add(parts.slice(0, i).join("/"));
    }
    renderTree();
    renderCrumbs();
    renderView();
    if (state.treeLoaded) refreshIfStale();
  }

  function renderCrumbs() {
    const nav = $("#crumbs");
    const path = state.path || "";
    const parts = path ? path.split("/") : [];
    const html = [];
    if (!parts.length) {
      html.push('<span aria-current="page">Biblioteca</span>');
    } else {
      html.push('<a href="#/">Biblioteca</a>');
      parts.forEach((p, i) => {
        const sub = parts.slice(0, i + 1).join("/");
        html.push(`<span class="sep" aria-hidden="true">${I.chevR}</span>`);
        html.push(
          i === parts.length - 1
            ? `<span aria-current="page">${esc(p)}</span>`
            : `<a href="${hrefFor(sub)}">${esc(p)}</a>`,
        );
      });
    }
    nav.innerHTML = html.join("");
    $("#navHome").classList.toggle("is-active", !path);
    document.title = path ? `${nameOf(path)} · PCU Media` : "PCU Media · PlayCenter Universal";
  }

  function toggleSidebar(open) {
    const sb = $("#sidebar");
    const want = typeof open === "boolean" ? open : !sb.classList.contains("is-open");
    sb.classList.toggle("is-open", want);
    $("#scrim").classList.toggle("is-active", want);
    lockScroll();
  }

  // =========================================================
  // Árbol de carpetas (barra lateral)
  // =========================================================
  function renderTree() {
    const host = $("#folderTree");
    if (!state.treeLoaded) {
      host.innerHTML = '<div class="tree__empty">Cargando carpetas…</div>';
      return;
    }
    if (!state.tree.length) {
      host.innerHTML = '<div class="tree__empty">Aún no hay carpetas</div>';
      return;
    }
    const frag = document.createDocumentFragment();
    const build = (nodes, parent) => {
      for (const n of nodes) {
        const kids = n.children || [];
        const open = state.treeOpen.has(n.path);
        const row = el(`
          <div class="tree__row ${n.path === state.path ? "is-active" : ""}" role="treeitem" aria-expanded="${kids.length ? open : ""}">
            ${
              kids.length
                ? `<button class="tree__toggle" type="button" aria-label="${open ? "Contraer" : "Expandir"}" aria-expanded="${open}">${I.chevR}</button>`
                : '<span class="tree__spacer"></span>'
            }
            <a class="tree__link" href="${hrefFor(n.path)}">${I.folder}<span class="tree__name">${esc(n.name)}</span></a>
            <button class="icon-btn icon-btn--sm tree__more" type="button" aria-label="Opciones de ${esc(n.name)}" aria-haspopup="menu">${I.more}</button>
          </div>`);
        const toggle = $(".tree__toggle", row);
        if (toggle) {
          toggle.addEventListener("click", () => {
            if (state.treeOpen.has(n.path)) state.treeOpen.delete(n.path);
            else state.treeOpen.add(n.path);
            store.set("pcu_tree_open", [...state.treeOpen]);
            renderTree();
          });
        }
        const more = $(".tree__more", row);
        more.addEventListener("click", (e) => {
          e.stopPropagation();
          openFolderMenu(n, more);
        });
        onLongPress(row, (pt, isMouse) => openFolderMenu(n, more, isMouse ? pt : null));
        makeDropTarget(row, n.path);
        parent.appendChild(row);
        if (kids.length && open) {
          const box = el('<div class="tree__children" role="group"></div>');
          build(kids, box);
          parent.appendChild(box);
        }
      }
    };
    build(state.tree, frag);
    host.replaceChildren(frag);
  }

  // Soltar archivos arrastrados (desktop) sobre una carpeta para moverlos
  function makeDropTarget(elm, destPath) {
    elm.addEventListener("dragover", (e) => {
      if (!e.dataTransfer.types.includes("application/x-pcu-file")) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      elm.classList.add("is-drop");
    });
    elm.addEventListener("dragleave", () => elm.classList.remove("is-drop"));
    elm.addEventListener("drop", (e) => {
      const src = e.dataTransfer.getData("application/x-pcu-file");
      elm.classList.remove("is-drop");
      if (!src) return;
      e.preventDefault();
      e.stopPropagation();
      const file = state.files.find((f) => f.path === src);
      if (file) moveFile(file, destPath);
    });
  }

  // =========================================================
  // Vistas
  // =========================================================
  function renderView() {
    const view = $("#view");
    if (!state.path) {
      renderHome(view);
    } else if (!state.treeLoaded) {
      view.innerHTML = folderSkeleton();
    } else {
      state.files = filesIn(state.path);
      renderFolder(view);
      migrateLocalDescriptions(state.files);
    }
    hideSplash();
  }

  function folderSkeleton() {
    return `
      <div class="page-head"><div class="page-head__main"><div class="page-head__text">
        <p class="eyebrow">Carpeta</p><h1 class="page-title">${esc(nameOf(state.path))}</h1>
        <p class="page-sub">Cargando contenido…</p></div></div></div>
      <div class="media-grid">${'<div class="skeleton skeleton--card"></div>'.repeat(8)}</div>`;
  }

  function emptyHtml({ icon, title, text, actions = "" }) {
    return `
      <div class="empty">
        <div class="empty__icon">${icon}</div>
        <h3>${esc(title)}</h3>
        <p>${esc(text)}</p>
        <div class="empty__actions">${actions}</div>
      </div>`;
  }

  // ----- Inicio -----
  function renderHome(view) {
    const q = state.query.trim().toLowerCase();
    const folders = q
      ? state.flat.filter((f) => f.name.toLowerCase().includes(q)).map((f) => f.node)
      : state.tree;

    view.innerHTML = `
      <div class="page-head">
        <div class="page-head__main"><div class="page-head__text">
          <p class="eyebrow">PlayCenter Universal</p>
          <h1 class="page-title">Biblioteca multimedia</h1>
          <p class="page-sub">Videos, imágenes y documentos del equipo, listos para compartir.</p>
        </div></div>
      </div>
      <div class="stats" id="stats">
        ${statHtml("folders", I.folder, "Carpetas", "brand")}
        ${statHtml("videos", I.video, "Videos", "accent")}
        ${statHtml("images", I.image, "Imágenes", "")}
      </div>
      <div class="section-head">
        <h2 class="section-title">${q ? `Resultados para “${esc(state.query.trim())}”` : "Carpetas"}</h2>
      </div>
      <div class="folder-grid" id="folderGrid"></div>
      <div id="rootFiles"></div>`;
    renderStats();

    const grid = $("#folderGrid", view);
    if (!state.treeLoaded) {
      grid.innerHTML = '<div class="skeleton skeleton--folder"></div>'.repeat(6);
      return;
    }
    if (!folders.length) {
      grid.outerHTML = q
        ? emptyHtml({ icon: I.search, title: "Sin coincidencias", text: "No hay carpetas con ese nombre." })
        : emptyHtml({
            icon: I.folder,
            title: "Crea tu primera carpeta",
            text: "Organiza el contenido por campañas, sucursales o fechas.",
            actions: `<button class="btn btn--primary" data-new-folder>${I.folderPlus}<span>Nueva carpeta</span></button>`,
          });
      const nb = $("[data-new-folder]", view);
      if (nb) nb.addEventListener("click", () => createFolderDialog(""));
    } else {
      const cards = folders.map((n) => folderCard(n, !!q));
      loadFirst(cards, 12);
      grid.append(...cards);
    }

    // Archivos guardados fuera de carpetas (si existen)
    if (!q) {
      const files = filesIn("");
      if (files.length) {
        const host = $("#rootFiles", view);
        host.innerHTML = `
          <div class="section-head section-gap"><h2 class="section-title">Archivos sin carpeta</h2></div>
          <div class="media-grid"></div>`;
        $(".media-grid", host).append(...files.map((f) => mediaCard(f, files)));
      }
    }
  }

  function statHtml(key, icon, label, tone) {
    return `
      <div class="stat">
        <span class="stat__icon ${tone ? `stat__icon--${tone}` : ""}">${icon}</span>
        <div><div class="stat__value" data-stat="${key}">—</div><div class="stat__label">${label}</div></div>
      </div>`;
  }

  function renderStats() {
    const box = $("#stats");
    if (!box) return;
    const count = { folders: state.flat.length, videos: 0, images: 0 };
    for (const list of state.byFolder.values()) {
      for (const f of list) {
        if (f.type === "video") count.videos++;
        else if (f.type === "image") count.images++;
      }
    }
    for (const k of Object.keys(count)) {
      $(`[data-stat="${k}"]`, box).textContent = state.treeLoaded ? count[k].toLocaleString("es") : "—";
    }
  }

  function folderCard(node, showPath) {
    const subCount = (node.children || []).length;
    const card = el(`
      <article class="folder-card">
        <a class="folder-card__link" href="${hrefFor(node.path)}">
          <div class="folder-card__cover n-0"><div class="folder-card__placeholder">${I.folder}</div></div>
          <div class="folder-card__body">
            <span class="folder-card__icon">${I.folder}</span>
            <div class="folder-card__text">
              <div class="folder-card__name" title="${esc(node.name)}">${esc(node.name)}</div>
              <div class="folder-card__meta">${showPath && parentOf(node.path) ? esc(parentOf(node.path)) : subCount ? fmt.count(subCount, "subcarpeta", "subcarpetas") : "Carpeta"}</div>
            </div>
          </div>
        </a>
        <button class="icon-btn icon-btn--sm folder-card__more" type="button" aria-label="Opciones de ${esc(node.name)}" aria-haspopup="menu">${I.more}</button>
      </article>`);
    const more = $(".folder-card__more", card);
    more.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      openFolderMenu(node, more);
    });
    onLongPress(card, (pt, isMouse) => openFolderMenu(node, more, isMouse ? pt : null));
    makeDropTarget(card, node.path);

    const files = filesIn(node.path);
    if (!showPath) {
      const parts = [fmt.count(files.length, "archivo", "archivos")];
      if (subCount) parts.push(fmt.count(subCount, "subcarpeta", "subcarpetas"));
      $(".folder-card__meta", card).textContent = parts.join(" · ");
    }
    const visual = files.filter(isMedia).slice(0, 3);
    visual.forEach(ensureDerived);
    const covers = visual.filter(thumbSrc);
    if (covers.length) {
      const cover = $(".folder-card__cover", card);
      cover.className = `folder-card__cover n-${covers.length}`;
      cover.replaceChildren(...covers.map((f) => thumbImage(thumbSrc(f))));
    }
    return card;
  }

  // ----- Carpeta -----
  function visibleFiles() {
    const q = state.query.trim().toLowerCase();
    let list = state.files.slice();
    if (state.filter !== "all") {
      list = list.filter((f) =>
        state.filter === "document"
          ? f.type !== "image" && f.type !== "video"
          : f.type === state.filter,
      );
    }
    if (q) {
      list = list.filter(
        (f) =>
          String(f.name).toLowerCase().includes(q) ||
          String(f.description || "").toLowerCase().includes(q),
      );
    }
    const byDate = (a, b) => (b.date || 0) - (a.date || 0);
    if (state.sort === "recent") list.sort(byDate);
    else if (state.sort === "oldest") list.sort((a, b) => -byDate(a, b));
    else if (state.sort === "name")
      list.sort((a, b) => String(a.name).localeCompare(String(b.name), "es", { numeric: true }));
    else if (state.sort === "size") list.sort((a, b) => b.size - a.size);
    return list;
  }

  const canReorder = () =>
    state.sort === "custom" && state.filter === "all" && !state.query.trim() && !device.coarse;

  function renderFolder(view) {
    const path = state.path;
    const found = findNode(path);
    const node = found ? found.node : { name: nameOf(path), path, children: [] };
    const subs = node.children || [];
    const counts = {
      all: state.files.length,
      video: state.files.filter((f) => f.type === "video").length,
      image: state.files.filter((f) => f.type === "image").length,
    };
    counts.document = counts.all - counts.video - counts.image;
    const parent = parentOf(path);
    const parentName = parent ? nameOf(parent) : "Biblioteca";
    const totalSize = state.files.reduce((s, f) => s + f.size, 0);

    view.innerHTML = `
      <div class="page-head">
        <div class="page-head__main">
          <a class="icon-btn back-btn" href="${hrefFor(parent)}" aria-label="Volver a ${esc(parentName)}">${I.back}</a>
          <div class="page-head__text">
            <p class="eyebrow">${esc(parentName)}</p>
            <h1 class="page-title">${esc(node.name)}</h1>
            <p class="page-sub">${fmt.count(counts.all, "archivo", "archivos")}${subs.length ? ` · ${fmt.count(subs.length, "subcarpeta", "subcarpetas")}` : ""}${totalSize ? ` · ${fmt.size(totalSize)}` : ""}</p>
          </div>
        </div>
        <div class="page-head__actions">
          <button class="btn btn--ghost" type="button" data-folder-menu aria-haspopup="menu">${I.more}<span>Opciones</span></button>
        </div>
      </div>
      ${
        subs.length
          ? `<div class="chip-row">${subs
              .map(
                (s) =>
                  `<span class="chip" data-path="${esc(s.path)}"><a class="chip__link" href="${hrefFor(s.path)}">${I.folder}<span class="chip__name">${esc(s.name)}</span></a></span>`,
              )
              .join("")}</div>`
          : ""
      }
      ${
        counts.all
          ? `<div class="toolbar">
              <div class="segmented" role="group" aria-label="Filtrar por tipo">
                ${segBtn("all", "Todo", counts.all)}
                ${counts.video ? segBtn("video", "Videos", counts.video) : ""}
                ${counts.image ? segBtn("image", "Imágenes", counts.image) : ""}
                ${counts.document ? segBtn("document", "Docs", counts.document) : ""}
              </div>
              <label class="select">
                <span class="sr-only">Ordenar</span>
                <select id="sortSelect">
                  <option value="custom">Orden personalizado</option>
                  <option value="recent">Más recientes</option>
                  <option value="oldest">Más antiguos</option>
                  <option value="name">Nombre (A–Z)</option>
                  <option value="size">Tamaño</option>
                </select>
                ${I.chevD}
              </label>
            </div>
            <div class="media-grid" id="mediaGrid"></div>`
          : emptyHtml({
              icon: I.upload,
              title: "Esta carpeta está vacía",
              text: device.coarse
                ? "Sube videos o fotos desde tu galería o la cámara."
                : "Arrastra archivos aquí o usa el botón Subir.",
              actions: `<button class="btn btn--primary" data-upload-here>${I.upload}<span>Subir archivos</span></button>`,
            })
      }`;

    $$(".chip", view).forEach((c) => makeDropTarget(c, c.dataset.path));
    const menuBtn = $("[data-folder-menu]", view);
    menuBtn.addEventListener("click", () => openFolderMenu(node, menuBtn, null, true));
    const up = $("[data-upload-here]", view);
    if (up) up.addEventListener("click", () => openUpload());

    const sortSel = $("#sortSelect", view);
    if (sortSel) {
      sortSel.value = state.sort;
      sortSel.addEventListener("change", () => {
        state.sort = sortSel.value;
        store.set("pcu_sort", state.sort);
        renderGrid();
      });
      $$(".segmented button", view).forEach((b) =>
        b.addEventListener("click", () => {
          state.filter = b.dataset.filter;
          $$(".segmented button", view).forEach((x) =>
            x.setAttribute("aria-pressed", String(x === b)),
          );
          renderGrid();
        }),
      );
      renderGrid();
    }
  }

  function segBtn(key, label, n) {
    return `<button type="button" data-filter="${key}" aria-pressed="${state.filter === key}">${label} <span class="count">${n}</span></button>`;
  }

  function renderGrid() {
    const grid = $("#mediaGrid");
    if (!grid) return;
    const list = visibleFiles();
    if (!list.length) {
      grid.innerHTML = "";
      grid.appendChild(
        el(`<div style="grid-column:1/-1">${emptyHtml({
          icon: I.search,
          title: "Sin resultados",
          text: state.query ? "Ningún archivo coincide con la búsqueda." : "No hay archivos de este tipo.",
        })}</div>`),
      );
      return;
    }
    const cards = list.map((f) => mediaCard(f, list));
    loadFirst(cards, 16);
    grid.replaceChildren(...cards);
    setupReorder(grid);
  }

  // ----- Miniaturas -----
  const SMALL_IMAGE = 400 * 1024;
  // Nunca se usa un original pesado ni un video como miniatura
  const thumbSrc = (f) => f.thumbUrl || (f.type === "image" && f.size <= SMALL_IMAGE ? f.url : "");

  function thumbImage(src) {
    const img = new Image();
    img.alt = "";
    img.decoding = "async";
    img.loading = "lazy";
    img.draggable = false;
    const show = () => img.classList.add("is-loaded");
    img.onload = show;
    img.onerror = show;
    img.src = src;
    if (img.complete) show();
    return img;
  }

  // Las primeras tarjetas (lo que se ve al entrar) no esperan a la carga diferida
  function loadFirst(cards, n) {
    for (const card of cards.slice(0, n)) {
      for (const img of $$("img", card)) img.loading = "eager";
    }
  }

  // Pide al servidor las versiones ligeras que falten (por turnos)
  const derive = { queue: [], seen: new Set(), thumb: 0, stream: 0 };
  const DERIVE_LIMIT = { thumb: 2, stream: 1 }; // un video largo no frena las miniaturas
  function ensureDerived(file, { stream = false } = {}) {
    if (!isMedia(file) || !file.id || file.derivedReady) return;
    if (!file.thumbUrl) enqueueDerive(file.id, "thumb");
    if (stream && file.type === "video" && !file.playUrl) enqueueDerive(file.id, "stream");
  }
  function enqueueDerive(id, stage) {
    const key = `${id}:${stage}`;
    if (derive.seen.has(key)) return;
    derive.seen.add(key);
    derive.queue.push({ id, stage });
    pumpDerive();
  }
  function pumpDerive() {
    for (;;) {
      const i = derive.queue.findIndex((j) => derive[j.stage] < DERIVE_LIMIT[j.stage]);
      if (i < 0) return;
      const [job] = derive.queue.splice(i, 1);
      derive[job.stage]++;
      api
        .post("/api/derive", job)
        .then((d) => applyDerived(job.id, d.file || {}))
        .catch(() => {}) // la tarjeta conserva su icono; se reintenta en otra visita
        .finally(() => {
          derive[job.stage]--;
          pumpDerive();
        });
    }
  }
  function applyDerived(id, patch) {
    for (const list of state.byFolder.values()) {
      const f = list.find((x) => x.id === id);
      if (!f) continue;
      const hadThumb = !!f.thumbUrl;
      Object.assign(f, patch);
      if (hadThumb || !f.thumbUrl) return;
      if (state.path) {
        const card = $(`.card[data-path="${CSS.escape(f.path)}"]`);
        if (card) card.replaceWith(mediaCard(f, card._list));
      } else if (!layers.length && !activeMenu) {
        renderView();
      }
      return;
    }
  }

  // ----- Tarjeta de archivo -----
  const cardCache = new WeakMap(); // archivo -> { card, sig }

  function mediaCard(file, list) {
    const sig = [file.path, file.name, file.size, thumbSrc(file), file.duration, +file.date].join("|");
    const hit = cardCache.get(file);
    if (hit && hit.sig === sig) {
      hit.card._list = list;
      hit.card.classList.remove("is-pending", "is-dragging");
      return hit.card;
    }
    const card = buildCard(file);
    card._list = list;
    cardCache.set(file, { card, sig });
    return card;
  }

  function buildCard(file) {
    const isVideo = file.type === "video";
    const metaParts = [fmt.size(file.size)];
    if (file.date) metaParts.push(fmt.date(file.date));
    const src = thumbSrc(file);
    ensureDerived(file);
    // En un video sin portada basta con el botón de reproducir
    const placeholder = isVideo ? "" : `${file.type === "image" ? I.image : I.file}<span>${esc(fmt.ext(file.name))}</span>`;
    const card = el(`
      <article class="card" data-path="${esc(file.path)}">
        <button class="card__media" type="button" aria-label="Abrir ${esc(file.name)}">
          ${src ? "" : `<div class="card__doc"><div>${placeholder}</div></div>`}
          ${isVideo ? `<span class="card__play">${I.play}</span><span class="badge badge--br">${I.video}<span>${file.duration ? fmt.duration(file.duration) : "Video"}</span></span>` : ""}
        </button>
        <div class="card__body">
          <div class="card__text">
            <div class="card__title" title="${esc(file.name)}">${esc(file.name)}</div>
            <div class="card__meta">${esc(metaParts.join(" · "))}</div>
          </div>
          <button class="icon-btn icon-btn--sm card__more" type="button" aria-label="Opciones de ${esc(file.name)}" aria-haspopup="menu">${I.more}</button>
        </div>
      </article>`);
    const media = $(".card__media", card);
    if (src) media.prepend(thumbImage(src));
    if (isVideo && !device.coarse) setupHoverPreview(card, media, file);

    media.addEventListener("click", () => openViewer(card._list, card._list.indexOf(file)));
    const more = $(".card__more", card);
    more.addEventListener("click", (e) => {
      e.stopPropagation();
      openFileMenu(file, more);
    });
    onLongPress(card, (pt, isMouse) => openFileMenu(file, more, isMouse ? pt : null));

    // Arrastrar (escritorio): reordenar o soltar sobre una carpeta
    if (!device.coarse && parentOf(file.path)) {
      card.draggable = true;
      card.addEventListener("dragstart", (e) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("application/x-pcu-file", file.path);
        e.dataTransfer.setData("text/plain", file.name);
        card.classList.add("is-dragging");
        dragState.el = card;
      });
      card.addEventListener("dragend", () => {
        card.classList.remove("is-dragging");
        if (dragState.moved) saveOrder();
        dragState.el = null;
        dragState.moved = false;
      });
    }
    return card;
  }

  // Vista previa al dejar el ratón encima (solo escritorio). El reproductor se crea
  // en ese momento y se libera al salir: nunca hay más de uno en la galería.
  function setupHoverPreview(card, media, file) {
    let timer = null;
    let vid = null;
    const stop = () => {
      clearTimeout(timer);
      card.classList.remove("is-previewing");
      if (vid) releaseVideo(vid);
      vid = null;
    };
    card.addEventListener("mouseenter", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (state.viewer || !card.isConnected) return;
        vid = document.createElement("video");
        vid.className = "card__hover";
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.disablePictureInPicture = true;
        vid.tabIndex = -1;
        vid.setAttribute("aria-hidden", "true");
        vid.addEventListener("playing", () => card.classList.add("is-previewing"), { once: true });
        vid.src = file.playUrl || file.url;
        media.prepend(vid);
        vid.play().catch(() => {});
      }, 350);
    });
    card.addEventListener("mouseleave", stop);
    media.addEventListener("click", stop);
  }

  // Detiene la descarga y libera el decodificador
  function releaseVideo(vid) {
    vid.pause();
    vid.removeAttribute("src");
    vid.load();
    vid.remove();
  }

  // ----- Reordenar por arrastre -----
  const dragState = { el: null, moved: false };
  function setupReorder(grid) {
    if (grid._reorder) return;
    grid._reorder = true;
    grid.addEventListener("dragover", (e) => {
      if (!dragState.el || !canReorder()) return;
      e.preventDefault();
      const cards = $$(".card:not(.is-dragging)", grid);
      let target = null;
      for (const c of cards) {
        const r = c.getBoundingClientRect();
        const inRow = e.clientY >= r.top && e.clientY <= r.bottom;
        if (inRow && e.clientX < r.left + r.width / 2) {
          target = c;
          break;
        }
        if (e.clientY < r.top) {
          target = c;
          break;
        }
      }
      if (target) {
        if (target !== dragState.el.nextSibling) {
          grid.insertBefore(dragState.el, target);
          dragState.moved = true;
        }
      } else if (grid.lastElementChild !== dragState.el) {
        grid.appendChild(dragState.el);
        dragState.moved = true;
      }
    });
    grid.addEventListener("drop", (e) => {
      if (dragState.el) e.preventDefault();
    });
  }

  async function saveOrder() {
    if (!canReorder()) return;
    const order = $$("#mediaGrid .card").map((c) => c.dataset.path);
    const byPath = new Map(state.files.map((f) => [f.path, f]));
    state.files = order.map((p) => byPath.get(p)).filter(Boolean);
    state.byFolder.set(state.path, state.files);
    librarySeq++;
    try {
      await api.post("/api/order", { folder: state.path, order });
      changed();
      toast({ title: "Orden guardado", variant: "success", duration: 1800 });
    } catch (e) {
      errorToast(e, "No se pudo guardar el orden");
    }
  }

  // =========================================================
  // Menús de acciones
  // =========================================================
  function openFileMenu(file, anchor, point) {
    openMenu(
      anchor,
      [
        { label: "Abrir", icon: I.open, run: () => openViewer([file], 0) },
        { label: "Compartir", icon: I.share, run: () => shareFile(file) },
        {
          label: device.isIOS && isMedia(file) ? "Guardar en Fotos" : "Descargar",
          icon: I.download,
          run: () => downloadFile(file),
        },
        { label: "Copiar enlace", icon: I.link, run: () => copyLink(file) },
        "sep",
        { label: "Renombrar", icon: I.edit, run: () => renameFileDialog(file) },
        { label: "Mover a…", icon: I.folderMove, run: () => moveFileDialog(file) },
        "sep",
        { label: "Eliminar", icon: I.trash, danger: true, run: () => deleteFileDialog(file) },
      ],
      { title: file.name, point },
    );
  }

  function openFolderMenu(node, anchor, point, inside = false) {
    const info = findNode(node.path);
    const sibs = info ? info.siblings : [];
    const idx = sibs.indexOf(info && info.node);
    openMenu(
      anchor,
      [
        !inside && { label: "Abrir", icon: I.open, run: () => go(node.path) },
        { label: "Subir archivos aquí", icon: I.upload, run: () => openUpload(null, node.path) },
        { label: "Nueva subcarpeta", icon: I.folderPlus, run: () => createFolderDialog(node.path) },
        { label: "Renombrar", icon: I.edit, run: () => renameFolderDialog(node) },
        idx > 0 && { label: "Subir posición", icon: I.up, run: () => reorderFolder(node.path, -1) },
        idx >= 0 && idx < sibs.length - 1 && {
          label: "Bajar posición",
          icon: I.down,
          run: () => reorderFolder(node.path, 1),
        },
        "sep",
        { label: "Eliminar carpeta", icon: I.trash, danger: true, run: () => deleteFolderDialog(node) },
      ],
      { title: node.name, point },
    );
  }

  function reorderFolder(path, dir) {
    const info = findNode(path);
    if (!info) return;
    const arr = info.siblings;
    const i = arr.indexOf(info.node);
    const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    const key = parentOf(path);
    state.folderOrder[key] = arr.map((n) => n.path);
    store.set("pcu_folder_order", state.folderOrder);
    rebuildFlat();
    renderTree();
    if ((state.path || "") === key) renderView();
  }

  // =========================================================
  // Operaciones de carpetas
  // =========================================================
  function folderOptions(selected, { includeRoot = true, exclude } = {}) {
    const opts = [];
    if (includeRoot) opts.push(`<option value="">Biblioteca (raíz)</option>`);
    for (const f of state.flat) {
      if (exclude && (f.path === exclude || f.path.startsWith(exclude + "/"))) continue;
      const pad = "   ".repeat(f.depth);
      opts.push(
        `<option value="${esc(f.path)}" ${f.path === selected ? "selected" : ""}>${pad}${esc(f.name)}</option>`,
      );
    }
    return opts.join("");
  }

  function validateName(name) {
    const s = String(name || "").trim();
    if (!s) return "Escribe un nombre.";
    if (/[\/\\]/.test(s)) return "El nombre no puede contener / ni \\.";
    if (s === "." || s === "..") return "Ese nombre no está permitido.";
    if (s.length > 120) return "El nombre es demasiado largo.";
    return "";
  }

  // Espera a tener los datos nuevos (cambios que alteran el árbol de carpetas)
  async function syncNow() {
    librarySeq++;
    libraryText = "";
    await refreshLibrary();
  }

  function createFolderDialog(parent = state.path || "") {
    const body = el(`
      <div style="display:contents">
        <label class="field">
          <span class="field__label">Nombre</span>
          <input class="input" name="fname" type="text" maxlength="120" placeholder="Ej.: Campaña diciembre" autocomplete="off" />
        </label>
        <label class="field">
          <span class="field__label">Ubicación</span>
          <select class="input" name="parent">${folderOptions(parent)}</select>
        </label>
      </div>`);
    openDialog({
      title: "Nueva carpeta",
      icon: I.folderPlus,
      body,
      confirmText: "Crear carpeta",
      onConfirm: async (d) => {
        const name = d.form.fname.value.trim();
        const err = validateName(name);
        if (err) {
          toast({ title: err, variant: "error" });
          d.form.fname.focus();
          return false;
        }
        const res = await api.post("/api/folders", { parent: d.form.parent.value, name });
        if (d.form.parent.value) state.treeOpen.add(d.form.parent.value);
        await syncNow();
        toast({ title: "Carpeta creada", message: name, variant: "success" });
        go(res.path);
      },
    });
  }

  function renameFolderDialog(node) {
    const body = el(`
      <label class="field">
        <span class="field__label">Nuevo nombre</span>
        <input class="input" name="fname" type="text" maxlength="120" value="${esc(node.name)}" autocomplete="off" />
      </label>`);
    openDialog({
      title: "Renombrar carpeta",
      icon: I.edit,
      body,
      confirmText: "Guardar",
      onConfirm: async (d) => {
        const name = d.form.fname.value.trim();
        const err = validateName(name);
        if (err) {
          toast({ title: err, variant: "error" });
          return false;
        }
        if (name === node.name) return;
        const res = await api.post("/api/folder/rename", { path: node.path, newName: name });
        // Mantener orden local y estado de árbol
        const remap = (p) =>
          p === node.path ? res.path : p.startsWith(node.path + "/") ? res.path + p.slice(node.path.length) : p;
        for (const k of Object.keys(state.folderOrder)) {
          state.folderOrder[k] = state.folderOrder[k].map(remap);
        }
        store.set("pcu_folder_order", state.folderOrder);
        state.treeOpen = new Set([...state.treeOpen].map(remap));
        await syncNow();
        toast({ title: "Carpeta renombrada", message: name, variant: "success" });
        const cur = state.path || "";
        if (cur === node.path || cur.startsWith(node.path + "/")) go(remap(cur));
        else renderView();
      },
    });
  }

  function deleteFolderDialog(node) {
    openDialog({
      title: "Eliminar carpeta",
      desc: `Se eliminará <strong>${esc(node.name)}</strong> con todas sus subcarpetas y archivos. Esta acción no se puede deshacer.`,
      icon: I.trash,
      danger: true,
      confirmText: "Eliminar definitivamente",
      onConfirm: async () => {
        await api.del(`/api/folder?${api.q({ path: node.path })}`);
        await syncNow();
        toast({ title: "Carpeta eliminada", message: node.name, variant: "success" });
        const cur = state.path || "";
        if (cur === node.path || cur.startsWith(node.path + "/")) go(parentOf(node.path));
        else renderView();
      },
    });
  }

  // =========================================================
  // Operaciones de archivos
  // =========================================================
  const isMedia = (f) => f.type === "image" || f.type === "video";

  function updateFileEverywhere(oldPath, patch) {
    for (const f of filesIn(parentOf(oldPath))) if (f.path === oldPath) Object.assign(f, patch);
    if (state.viewer) for (const f of state.viewer.list) if (f.path === oldPath) Object.assign(f, patch);
  }

  async function renameFile(file, newName, overwrite = false) {
    try {
      const res = await api.post("/api/file/rename", { path: file.path, newName, overwrite });
      const oldPath = file.path;
      if (state.localMeta[oldPath]) {
        state.localMeta[res.path] = state.localMeta[oldPath];
        delete state.localMeta[oldPath];
        store.set("pcu_file_meta", state.localMeta);
      }
      updateFileEverywhere(oldPath, { name: res.name, path: res.path, url: res.url });
      changed();
      return true;
    } catch (e) {
      if (e.status === 409 && !overwrite) {
        const ok = await confirmDialog({
          title: "Ya existe un archivo con ese nombre",
          desc: `¿Quieres reemplazar <strong>${esc(newName)}</strong>? El archivo existente se eliminará.`,
          icon: I.alert,
          danger: true,
          confirmText: "Reemplazar",
        });
        return ok ? renameFile(file, newName, true) : false;
      }
      throw e;
    }
  }

  function renameFileDialog(file) {
    const { base, ext } = fmt.split(file.name);
    const body = el(`
      <label class="field">
        <span class="field__label">Nombre del archivo</span>
        <span class="field__group">
          <input class="input" name="fname" type="text" maxlength="160" value="${esc(base)}" autocomplete="off" />
          <span class="field__suffix">${esc(ext)}</span>
        </span>
      </label>`);
    openDialog({
      title: "Renombrar archivo",
      icon: I.edit,
      body,
      confirmText: "Guardar",
      onConfirm: async (d) => {
        const typed = d.form.fname.value.trim();
        const err = validateName(typed);
        if (err) {
          toast({ title: err, variant: "error" });
          return false;
        }
        const newName = typed + ext;
        if (newName === file.name) return;
        const ok = await renameFile(file, newName);
        if (!ok) return false;
        rerenderAfterChange();
        toast({ title: "Archivo renombrado", message: newName, variant: "success" });
      },
    });
  }

  async function moveFile(file, dest, overwrite = false) {
    const src = parentOf(file.path);
    if ((dest || "") === src) {
      toast({ title: "El archivo ya está en esa carpeta" });
      return false;
    }
    const card = $(`.card[data-path="${CSS.escape(file.path)}"]`);
    if (card) card.classList.add("is-pending");
    try {
      const res = await api.post("/api/file/move", { path: file.path, dest, overwrite });
      if (state.localMeta[file.path]) {
        state.localMeta[res.path] = state.localMeta[file.path];
        delete state.localMeta[file.path];
        store.set("pcu_file_meta", state.localMeta);
      }
      removeLocal(file);
      Object.assign(file, { path: res.path, url: res.url });
      state.byFolder.set(dest || "", [file, ...filesIn(dest)]);
      if (state.viewer) closeViewer();
      changed();
      rerenderAfterChange();
      const destName = dest ? nameOf(dest) : "Biblioteca";
      toast({
        title: "Archivo movido",
        message: `${file.name} → ${destName}`,
        variant: "success",
        action: { label: "Ver", run: () => go(dest) },
      });
      return true;
    } catch (e) {
      if (card) card.classList.remove("is-pending");
      if (e.status === 409 && !overwrite) {
        const ok = await confirmDialog({
          title: "Ya existe en la carpeta de destino",
          desc: "¿Quieres reemplazar el archivo existente?",
          icon: I.alert,
          danger: true,
          confirmText: "Reemplazar",
        });
        return ok ? moveFile(file, dest, true) : false;
      }
      errorToast(e, "No se pudo mover");
      return false;
    }
  }

  function moveFileDialog(file) {
    const src = parentOf(file.path);
    const firstOther = state.flat.find((f) => f.path !== src);
    const body = el(`
      <label class="field">
        <span class="field__label">Carpeta de destino</span>
        <select class="input" name="dest">${folderOptions(firstOther ? firstOther.path : "")}</select>
      </label>`);
    openDialog({
      title: "Mover archivo",
      desc: esc(file.name),
      icon: I.folderMove,
      body,
      confirmText: "Mover",
      onConfirm: async (d) => {
        await moveFile(file, d.form.dest.value);
      },
    });
  }

  function deleteFileDialog(file) {
    openDialog({
      title: "Eliminar archivo",
      desc: `¿Eliminar <strong>${esc(file.name)}</strong>? Esta acción no se puede deshacer.`,
      icon: I.trash,
      danger: true,
      confirmText: "Eliminar",
      onConfirm: async () => {
        await api.del(`/api/file?${api.q({ path: file.path })}`);
        if (state.localMeta[file.path]) {
          delete state.localMeta[file.path];
          store.set("pcu_file_meta", state.localMeta);
        }
        removeLocal(file);
        changed();
        if (state.viewer) {
          const v = state.viewer;
          v.list = v.list.filter((f) => f.path !== file.path);
          if (!v.list.length) closeViewer();
          else {
            v.index = Math.min(v.index, v.list.length - 1);
            renderViewerItem();
          }
        }
        rerenderAfterChange();
        toast({ title: "Archivo eliminado", message: file.name, variant: "success" });
      },
    });
  }

  function removeLocal(file) {
    const folder = parentOf(file.path);
    state.byFolder.set(folder, filesIn(folder).filter((f) => f.path !== file.path));
  }

  const rerenderAfterChange = () => renderView();

  async function copyLink(file) {
    try {
      await navigator.clipboard.writeText(file.url);
      toast({ title: "Enlace copiado", message: "Pégalo donde quieras compartirlo.", variant: "success" });
    } catch (_) {
      const ta = el(`<textarea style="position:fixed;opacity:0">${esc(file.url)}</textarea>`);
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        toast({ title: "Enlace copiado", variant: "success" });
      } catch (e) {
        errorToast(e, "No se pudo copiar");
      }
      ta.remove();
    }
  }

  // =========================================================
  // Compartir y descargar (archivo original)
  // =========================================================
  const blobCache = new Map(); // url -> { promise, file, size }
  const BLOB_CACHE_MAX = 260 * 1024 * 1024;

  function mimeFor(file, responseType) {
    const stored = String(file.mimetype || "").trim();
    if (stored && stored !== "application/octet-stream") return stored;
    const rt = String(responseType || "").split(";")[0].trim();
    if (rt && rt !== "application/octet-stream") return rt;
    return MIME[String(file.name).split(".").pop().toLowerCase()] || "application/octet-stream";
  }

  async function fetchBlob(url, signal) {
    const res = await fetch(url, { mode: "cors", credentials: "omit", signal });
    if (!res.ok) throw new Error(`No se pudo obtener el archivo (HTTP ${res.status})`);
    const type = res.headers.get("content-type") || "";
    if (/^text\/html/i.test(type)) throw new Error("El servidor devolvió una página en lugar del archivo");
    return { blob: await res.blob(), type };
  }

  // Obtiene el archivo original como File (con nombre, tipo y calidad originales)
  function getOriginalFile(file) {
    const hit = blobCache.get(file.url);
    if (hit) {
      blobCache.delete(file.url);
      blobCache.set(file.url, hit); // LRU
      return hit.promise;
    }
    const abort = new AbortController();
    const entry = { file: null, size: file.size || 0, abort };
    entry.promise = (async () => {
      let out;
      try {
        out = await fetchBlob(file.url, abort.signal);
      } catch (e) {
        if (e.name === "AbortError") throw e;
        // Respaldo en el mismo origen (si el bucket no permite CORS)
        out = await fetchBlob(`/api/download-proxy?${api.q({ path: file.path })}`, abort.signal);
      }
      if (!out.blob.size && file.size > 0) throw new Error("El archivo descargado está vacío");
      const f = new File([out.blob], file.name || "archivo", {
        type: mimeFor(file, out.type),
        lastModified: file.date ? +file.date : Date.now(),
      });
      entry.file = f;
      entry.size = f.size;
      return f;
    })();
    entry.promise.catch(() => {
      if (blobCache.get(file.url) === entry) blobCache.delete(file.url);
    });
    blobCache.set(file.url, entry);
    // Limitar memoria usada
    let total = 0;
    for (const v of blobCache.values()) total += v.size;
    for (const [k, v] of blobCache) {
      if (total <= BLOB_CACHE_MAX || blobCache.size <= 1) break;
      if (k === file.url) continue;
      total -= v.size;
      blobCache.delete(k);
    }
    return entry.promise;
  }

  const readyFile = (file) => {
    const hit = blobCache.get(file.url);
    return hit && hit.file ? hit.file : null;
  };

  // Precarga para que compartir sea instantáneo (dentro del gesto del usuario)
  function prefetchForShare(file, maxBytes = 60 * 1024 * 1024) {
    if (!file || !device.canShareFiles()) return;
    if (file.size && file.size > maxBytes) return;
    if (navigator.connection && navigator.connection.saveData) return;
    getOriginalFile(file).catch(() => {});
  }

  // Detiene precargas que ya no hacen falta (p. ej. al pasar a otro archivo)
  function cancelPrefetch(except) {
    if (busy.has("share") || busy.has("download")) return;
    for (const [url, entry] of blobCache) {
      if (entry.file || url === except) continue;
      blobCache.delete(url);
      entry.abort.abort();
    }
  }

  const busy = new Set();
  function setBusy(kind, on) {
    if (on) busy.add(kind);
    else busy.delete(kind);
    const ids = kind === "share" ? ["viewerShare", "dockShare"] : ["viewerDownload", "dockDownload"];
    for (const id of ids) {
      const b = document.getElementById(id);
      if (!b) continue;
      b.classList.toggle("is-busy", on);
      const svg = $("svg", b);
      if (svg) svg.outerHTML = on ? I.loader : kind === "share" ? I.share : I.download;
    }
  }

  async function nativeShareFile(file, { purpose = "share" } = {}) {
    let f = readyFile(file);
    if (!f) {
      setBusy(purpose, true);
      const closeNote =
        file.size > 8 * 1024 * 1024
          ? toast({ title: "Preparando archivo…", message: `${file.name} · ${fmt.size(file.size)}`, duration: 0 })
          : null;
      try {
        f = await getOriginalFile(file);
      } finally {
        setBusy(purpose, false);
        if (closeNote) closeNote();
      }
    }
    if (!navigator.canShare({ files: [f] })) {
      const e = new Error("Este dispositivo no permite compartir este tipo de archivo");
      e.name = "NotSupported";
      throw e;
    }
    try {
      await navigator.share({ files: [f], title: file.name });
      return true;
    } catch (e) {
      if (e.name === "AbortError") return true; // el usuario cerró el menú
      if (e.name === "NotAllowedError") {
        // El navegador exige un toque reciente: el archivo ya está listo
        toast({
          title: "Archivo listo",
          message: purpose === "download" ? "Toca Guardar para elegir «Guardar en Fotos»." : "Toca Compartir para enviarlo.",
          variant: "info",
          action: {
            label: purpose === "download" ? "Guardar" : "Compartir",
            run: () => nativeShareFile(file, { purpose }).catch((err) => errorToast(err)),
          },
          duration: 15000,
        });
        return true;
      }
      throw e;
    }
  }

  async function shareFile(file) {
    if (!file || busy.has("share")) return;
    try {
      if (device.canShareFiles()) {
        try {
          if (await nativeShareFile(file, { purpose: "share" })) return;
        } catch (e) {
          if (e.name !== "NotSupported") throw e;
        }
      }
      // Sin soporte para archivos: compartir enlace o copiarlo
      if (navigator.share) {
        try {
          await navigator.share({ title: file.name, url: file.url });
          return;
        } catch (e) {
          if (e.name === "AbortError") return;
        }
      }
      await copyLink(file);
    } catch (e) {
      errorToast(e, "No se pudo compartir");
    }
  }

  function clickDownload(href, name) {
    const a = document.createElement("a");
    a.href = href;
    a.download = name || "";
    a.rel = "noopener";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 1000);
  }

  async function downloadFile(file) {
    if (!file || busy.has("download")) return;

    // iPhone / iPad: el único camino a la galería es el menú nativo («Guardar video/imagen»)
    if (device.isIOS && isMedia(file) && device.canShareFiles() && (!file.size || file.size <= 500 * 1024 * 1024)) {
      try {
        if (!readyFile(file)) {
          toast({
            title: "Guardar en Fotos",
            message: `En el menú, elige «Guardar ${file.type === "video" ? "video" : "imagen"}».`,
            duration: 5000,
          });
        }
        await nativeShareFile(file, { purpose: "download" });
        return;
      } catch (e) {
        if (e.name !== "NotSupported") return errorToast(e, "No se pudo guardar");
      }
    }

    setBusy("download", true);
    try {
      // URL firmada: el navegador descarga el original con su nombre, sin abrir pestañas
      const data = await api.get(`/api/download-url?${api.q({ path: file.path })}`);
      if (data.signed && data.url) {
        clickDownload(data.url, file.name);
      } else {
        const f = await getOriginalFile(file);
        const url = URL.createObjectURL(f);
        clickDownload(url, file.name);
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      }
      toast({
        title: "Descarga iniciada",
        message: device.isAndroid && isMedia(file) ? `${file.name} · se guardará en Descargas y aparecerá en tu galería.` : file.name,
        variant: "success",
      });
    } catch (e) {
      // Último recurso: descarga desde el mismo origen
      try {
        clickDownload(`/api/download-proxy?${api.q({ path: file.path })}`, file.name);
        toast({ title: "Descarga iniciada", message: file.name, variant: "success" });
      } catch (_) {
        errorToast(e, "No se pudo descargar");
      }
    } finally {
      setBusy("download", false);
    }
  }

  // =========================================================
  // Visor
  // =========================================================
  const viewerEl = () => $("#viewer");

  function openViewer(list, index) {
    if (!list || !list.length || index < 0) return;
    const wasOpen = !!state.viewer;
    state.viewer = { list: list.slice(), index };
    const v = viewerEl();
    v.hidden = false;
    lockScroll();
    if (!wasOpen) history.pushState({ pcuViewer: true }, "", location.href);
    renderViewerItem();
    setTimeout(() => $("#viewerClose").focus({ preventScroll: true }), 30);
  }

  function closeViewer() {
    if (!state.viewer) return;
    if (history.state && history.state.pcuViewer) history.back();
    else closeViewerNow();
  }

  function closeViewerNow() {
    const v = viewerEl();
    const media = $("#viewerMedia");
    const vid = $("video", media);
    if (vid) releaseVideo(vid);
    media.innerHTML = "";
    clearTimeout(renderViewerItem._t);
    cancelPrefetch();
    v.hidden = true;
    v.classList.remove("show-panel");
    state.viewer = null;
    lockScroll();
  }

  function currentFile() {
    return state.viewer ? state.viewer.list[state.viewer.index] : null;
  }

  function renderViewerItem() {
    const file = currentFile();
    if (!file) return;
    const { list, index } = state.viewer;
    $("#viewerName").textContent = file.name;
    const meta = [fmt.typeLabel(file.type), fmt.size(file.size)];
    if (file.date) meta.push(fmt.date(file.date));
    $("#viewerMeta").textContent = meta.join(" · ");
    $("#viewerCounter").textContent = list.length > 1 ? `${index + 1} / ${list.length}` : "";
    $("#viewerPrev").disabled = index <= 0;
    $("#viewerNext").disabled = index >= list.length - 1;
    $("#dockDownloadLabel").textContent = device.isIOS && isMedia(file) ? "Guardar" : "Descargar";

    const media = $("#viewerMedia");
    const old = $("video", media);
    if (old) releaseVideo(old);
    cancelPrefetch(file.url);
    media.classList.remove("is-zoomed");
    media.innerHTML = '<div class="viewer__loader"><div class="spinner"></div></div>';
    const loader = $(".viewer__loader", media);
    const done = () => loader && loader.remove();
    // La miniatura ya está en caché: se ve al instante mientras llega el resto
    if (isMedia(file) && file.thumbUrl && Math.max(file.width || 0, file.height || 0) > 900) {
      const ph = new Image();
      ph.className = "viewer__ph";
      ph.alt = "";
      ph.src = file.thumbUrl;
      media.prepend(ph);
    }
    const clearPh = () => {
      const ph = $(".viewer__ph", media);
      if (ph) ph.remove();
    };

    if (file.type === "image") {
      const img = new Image();
      img.alt = file.name;
      img.decoding = "async";
      img.onload = () => {
        done();
        clearPh();
      };
      img.onerror = () => {
        done();
        media.innerHTML = `<div class="viewer__doc">${I.alert}<strong>No se pudo cargar la imagen</strong></div>`;
      };
      img.src = file.previewUrl || file.url;
      img.addEventListener("click", () => {
        const zoomed = media.classList.toggle("is-zoomed");
        // Al ampliar se carga el original a máxima calidad
        if (zoomed && file.previewUrl && !img._full) {
          img._full = new Image();
          img._full.onload = () => {
            if (img.isConnected) img.src = file.url;
          };
          img._full.src = file.url;
        }
      });
      media.appendChild(img);
    } else if (file.type === "video") {
      const vid = document.createElement("video");
      vid.controls = true;
      vid.playsInline = true;
      vid.preload = "auto";
      vid.setAttribute("controlsList", "nodownload");
      if (file.previewUrl) vid.poster = file.previewUrl;
      vid.addEventListener("loadeddata", () => {
        done();
        clearPh();
      }, { once: true });
      vid.addEventListener("error", () => {
        if (!vid.isConnected) return;
        if (vid.src !== file.url) {
          vid.src = file.url; // respaldo: el original
          vid.play().catch(() => {});
          return;
        }
        done();
        media.innerHTML = `<div class="viewer__doc">${I.alert}<strong>No se pudo reproducir el video</strong><span>Prueba a descargarlo para verlo en tu dispositivo.</span></div>`;
      });
      vid.src = file.playUrl || file.url;
      media.appendChild(vid);
      ensureDerived(file, { stream: true });
      vid.play().catch(() => {});
    } else if (/\.pdf$/i.test(file.name) && !device.isMobile) {
      const fr = document.createElement("iframe");
      fr.title = file.name;
      fr.src = file.url;
      fr.addEventListener("load", done, { once: true });
      media.appendChild(fr);
    } else {
      done();
      media.insertAdjacentHTML(
        "beforeend",
        `<div class="viewer__doc">${I.file}<strong>${esc(file.name)}</strong><span>${esc(fmt.ext(file.name))} · ${esc(fmt.size(file.size))}</span><button class="btn btn--primary" type="button" data-dl>${I.download}<span>Descargar</span></button></div>`,
      );
      $("[data-dl]", media).addEventListener("click", () => downloadFile(file));
    }

    fillViewerPanel(file);
    // Precarga de los vecinos y del archivo para compartir,
    // sin competir con lo que se está viendo
    clearTimeout(renderViewerItem._t);
    const warmUp = () => {
      if (currentFile() !== file) return;
      for (const n of [list[index + 1], list[index - 1]]) {
        const src = n && isMedia(n) && (n.previewUrl || thumbSrc(n));
        if (src) new Image().src = src;
      }
      prefetchForShare(file, 25 * 1024 * 1024);
    };
    const playing = $("video", media);
    if (playing) playing.addEventListener("canplaythrough", () => (renderViewerItem._t = setTimeout(warmUp, 800)), { once: true });
    else renderViewerItem._t = setTimeout(warmUp, 500);
  }

  function fillViewerPanel(file) {
    const { base, ext } = fmt.split(file.name);
    $("#viewerNameInput").value = base;
    $("#viewerNameExt").textContent = ext;
    $("#viewerDescInput").value = file.description || "";
    const rows = [
      ["Tipo", `${fmt.typeLabel(file.type)} · ${fmt.ext(file.name)}`],
      ["Tamaño", fmt.size(file.size)],
      ["Subido", fmt.dateTime(file.date)],
      ["Carpeta", parentOf(file.path) || "Biblioteca"],
    ];
    $("#viewerDetails").innerHTML = rows
      .map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`)
      .join("");
  }

  function stepViewer(d) {
    if (!state.viewer) return;
    const n = state.viewer.index + d;
    if (n < 0 || n >= state.viewer.list.length) return;
    state.viewer.index = n;
    renderViewerItem();
  }

  function togglePanel(force) {
    const v = viewerEl();
    const on = typeof force === "boolean" ? force : !v.classList.contains("show-panel");
    v.classList.toggle("show-panel", on);
    if (on && !device.coarse) setTimeout(() => $("#viewerDescInput").focus(), 60);
  }

  async function saveViewerForm(e) {
    e.preventDefault();
    const file = currentFile();
    if (!file) return;
    const btn = $("#viewerSave");
    const typed = $("#viewerNameInput").value.trim();
    const ext = $("#viewerNameExt").textContent;
    const desc = $("#viewerDescInput").value.trim();
    const err = validateName(typed);
    if (err) return toast({ title: err, variant: "error" });
    btn.disabled = true;
    btn.textContent = "Guardando…";
    try {
      const newName = typed + ext;
      if (newName !== file.name) {
        const ok = await renameFile(file, newName);
        if (!ok) return;
      }
      if (desc !== (file.description || "")) {
        await api.post("/api/file/description", { path: file.path, description: desc });
        updateFileEverywhere(file.path, { description: desc, _localDesc: "" });
        if (state.localMeta[file.path]) {
          delete state.localMeta[file.path];
          store.set("pcu_file_meta", state.localMeta);
        }
      }
      changed();
      renderViewerItemMetaOnly(currentFile() || file);
      renderView();
      toast({ title: "Cambios guardados", variant: "success" });
      if (device.narrow) togglePanel(false);
    } catch (er) {
      errorToast(er, "No se pudieron guardar los cambios");
    } finally {
      btn.disabled = false;
      btn.textContent = "Guardar cambios";
    }
  }

  function renderViewerItemMetaOnly(file) {
    $("#viewerName").textContent = file.name;
    fillViewerPanel(file);
  }

  function viewerMoreMenu(anchor) {
    const file = currentFile();
    if (!file) return;
    openMenu(
      anchor,
      [
        { label: "Copiar enlace", icon: I.link, run: () => copyLink(file) },
        { label: "Editar detalles", icon: I.edit, run: () => togglePanel(true) },
        { label: "Mover a…", icon: I.folderMove, run: () => moveFileDialog(file) },
        "sep",
        { label: "Eliminar", icon: I.trash, danger: true, run: () => deleteFileDialog(file) },
      ],
      { title: file.name },
    );
  }

  function setupViewer() {
    $("#viewerClose").addEventListener("click", closeViewer);
    $("#viewerPrev").addEventListener("click", () => stepViewer(-1));
    $("#viewerNext").addEventListener("click", () => stepViewer(1));
    $("#viewerInfo").addEventListener("click", () => togglePanel());
    $("#dockInfo").addEventListener("click", () => togglePanel());
    $("#viewerPanelClose").addEventListener("click", () => togglePanel(false));
    $("#viewerMore").addEventListener("click", (e) => viewerMoreMenu(e.currentTarget));
    $("#dockMore").addEventListener("click", (e) => viewerMoreMenu(e.currentTarget));
    $("#viewerForm").addEventListener("submit", saveViewerForm);

    for (const id of ["viewerShare", "dockShare"]) {
      const b = document.getElementById(id);
      b.addEventListener("pointerdown", () => prefetchForShare(currentFile(), Infinity));
      b.addEventListener("click", () => shareFile(currentFile()));
    }
    for (const id of ["viewerDownload", "dockDownload"]) {
      const b = document.getElementById(id);
      b.addEventListener("pointerdown", () => {
        if (device.isIOS) prefetchForShare(currentFile(), Infinity);
      });
      b.addEventListener("click", () => downloadFile(currentFile()));
    }

    // Deslizar para cambiar de archivo (táctil)
    const stage = $("#viewerStage");
    let sx = 0;
    let sy = 0;
    let st = 0;
    let tracking = false;
    stage.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1 || $("#viewerMedia").classList.contains("is-zoomed")) {
          tracking = false;
          return;
        }
        const t = e.touches[0];
        const vid = e.target.closest("video");
        // No interferir con la barra de controles del video
        if (vid) {
          const r = vid.getBoundingClientRect();
          if (t.clientY > r.bottom - 80) {
            tracking = false;
            return;
          }
        }
        sx = t.clientX;
        sy = t.clientY;
        st = Date.now();
        tracking = true;
      },
      { passive: true },
    );
    stage.addEventListener(
      "touchend",
      (e) => {
        if (!tracking) return;
        tracking = false;
        const t = e.changedTouches[0];
        const dx = t.clientX - sx;
        const dy = t.clientY - sy;
        if (Date.now() - st > 600) return;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) stepViewer(dx < 0 ? 1 : -1);
        else if (dy > 110 && Math.abs(dy) > Math.abs(dx) * 1.5) closeViewer();
      },
      { passive: true },
    );
  }

  // =========================================================
  // Subida de archivos
  // =========================================================
  const ACCEPT = (f) => /^(image|video)\//.test(f.type || "") || /\.(heic|heif|mov|mp4|m4v)$/i.test(f.name);
  let uploadDraft = null;

  function openUpload(initialFiles, destPath) {
    if (state.treeLoaded && !state.flat.length) {
      toast({
        title: "Primero crea una carpeta",
        message: "Los archivos se guardan dentro de carpetas.",
        action: { label: "Crear", run: () => createFolderDialog("") },
      });
      return;
    }
    if (uploadDraft) {
      if (initialFiles) addDraftFiles(initialFiles);
      return;
    }
    loadFirebase();
    const dest = destPath != null ? destPath : state.path || "";
    const body = el(`
      <div style="display:contents">
        <div class="dropzone" data-drop>
          <span class="dropzone__icon">${I.upload}</span>
          <strong>${device.coarse ? "Selecciona fotos o videos" : "Arrastra archivos aquí"}</strong>
          <span>Imágenes y videos · se conservan calidad y formato originales</span>
          <div class="dropzone__actions">
            <button class="btn btn--ghost" type="button" data-pick>${I.files}<span>${device.coarse ? "Galería o archivos" : "Elegir archivos"}</span></button>
            ${device.coarse ? `<button class="btn btn--ghost" type="button" data-camera>${I.camera}<span>Cámara</span></button>` : ""}
          </div>
        </div>
        <label class="field">
          <span class="field__label">Carpeta de destino</span>
          <select class="input" name="dest" required>
            <option value="" disabled ${dest ? "" : "selected"}>Selecciona una carpeta…</option>
            ${folderOptions(dest, { includeRoot: false })}
          </select>
        </label>
        <div class="upload-list" data-list></div>
      </div>`);

    const dlg = openDialog({
      title: "Subir archivos",
      icon: I.upload,
      body,
      wide: true,
      confirmText: "Subir",
      onConfirm: (d) => {
        const destVal = d.form.dest.value;
        if (!destVal) {
          toast({ title: "Elige la carpeta de destino", variant: "error" });
          d.form.dest.focus();
          return false;
        }
        const items = uploadDraft.items.map((it) => ({
          file: it.file,
          name:
            (it.name.trim().replace(/[\/\\]+/g, "-") || fmt.split(it.file.name).base.replace(/[\/\\]+/g, "-")) +
            fmt.split(it.file.name).ext,
          description: it.description.trim(),
        }));
        startUploads(items, destVal);
      },
      onClose: () => {
        if (uploadDraft) uploadDraft.items.forEach((it) => URL.revokeObjectURL(it.preview));
        uploadDraft = null;
      },
    });
    uploadDraft = { dlg, items: [] };

    const drop = $("[data-drop]", dlg.el);
    $("[data-pick]", dlg.el).addEventListener("click", () => $("#fileInput").click());
    const cam = $("[data-camera]", dlg.el);
    if (cam) cam.addEventListener("click", () => $("#cameraInput").click());
    drop.addEventListener("dragover", (e) => {
      e.preventDefault();
      drop.classList.add("is-over");
    });
    drop.addEventListener("dragleave", () => drop.classList.remove("is-over"));
    drop.addEventListener("drop", (e) => {
      e.preventDefault();
      e.stopPropagation();
      drop.classList.remove("is-over");
      addDraftFiles(e.dataTransfer.files);
    });
    dlg.form.dest.addEventListener("change", updateDraftFoot);
    if (initialFiles) addDraftFiles(initialFiles);
    updateDraftFoot();
  }

  function addDraftFiles(fileList) {
    if (!uploadDraft) return openUpload(fileList);
    const all = Array.from(fileList || []);
    const ok = all.filter(ACCEPT);
    if (all.length > ok.length) {
      toast({
        title: "Algunos archivos se omitieron",
        message: "Solo se admiten imágenes y videos.",
        variant: "error",
      });
    }
    for (const f of ok) {
      uploadDraft.items.push({
        file: f,
        name: fmt.split(f.name).base,
        description: "",
        preview: URL.createObjectURL(f),
      });
    }
    renderDraftList();
  }

  function renderDraftList() {
    if (!uploadDraft) return;
    const host = $("[data-list]", uploadDraft.dlg.el);
    host.replaceChildren(
      ...uploadDraft.items.map((it, i) => {
        const isVid = /^video\//.test(it.file.type) || /\.(mov|mp4|m4v)$/i.test(it.file.name);
        const row = el(`
          <div class="upload-item">
            <div class="upload-item__thumb">
              ${isVid ? `<video src="${it.preview}#t=0.1" muted playsinline preload="metadata"></video><span class="badge">Video</span>` : `<img src="${it.preview}" alt="" />`}
            </div>
            <div class="upload-item__fields">
              <span class="field__group">
                <input class="input" type="text" value="${esc(it.name)}" maxlength="160" aria-label="Nombre" />
                <span class="field__suffix">${esc(fmt.split(it.file.name).ext)}</span>
              </span>
              <textarea class="input input--area" rows="1" maxlength="2000" placeholder="Descripción (opcional)" aria-label="Descripción">${esc(it.description)}</textarea>
              <span class="upload-item__size">${esc(fmt.size(it.file.size))}</span>
            </div>
            <button class="icon-btn icon-btn--sm" type="button" aria-label="Quitar">${I.x}</button>
          </div>`);
        $("input", row).addEventListener("input", (e) => (it.name = e.target.value));
        $("textarea", row).addEventListener("input", (e) => (it.description = e.target.value));
        $("button", row).addEventListener("click", () => {
          URL.revokeObjectURL(it.preview);
          uploadDraft.items.splice(i, 1);
          renderDraftList();
        });
        return row;
      }),
    );
    updateDraftFoot();
  }

  function updateDraftFoot() {
    if (!uploadDraft) return;
    const { items, dlg } = uploadDraft;
    const total = items.reduce((s, it) => s + it.file.size, 0);
    dlg.okBtn.disabled = !items.length;
    dlg.okBtn.textContent = items.length ? `Subir ${items.length}` : "Subir";
    dlg.setInfo(items.length ? `${fmt.count(items.length, "archivo", "archivos")} · ${fmt.size(total)}` : "");
  }

  // Cola de subidas con progreso
  const uploads = { jobs: [], running: 0 };

  function startUploads(items, dest) {
    const tray = $("#uploads");
    if (!uploads.jobs.some((j) => j.state === "queued" || j.state === "running")) {
      uploads.jobs = [];
    }
    for (const it of items) {
      uploads.jobs.push({ ...it, dest, state: "queued", progress: 0, id: Math.random().toString(36).slice(2) });
    }
    tray.hidden = false;
    renderTray();
    if ((state.path || "") !== dest) go(dest);
    pumpUploads();
  }

  function renderTray() {
    const tray = $("#uploads");
    const jobs = uploads.jobs;
    const active = jobs.filter((j) => j.state === "queued" || j.state === "running").length;
    const failed = jobs.filter((j) => j.state === "error").length;
    const doneN = jobs.filter((j) => j.state === "done").length;
    const title = active
      ? `Subiendo ${jobs.length - active + 1} de ${jobs.length}`
      : failed
        ? `${doneN} subidos · ${failed} con error`
        : `${fmt.count(doneN, "archivo subido", "archivos subidos")}`;
    if (!tray._built) {
      tray.innerHTML = `
        <div class="uploads__head">
          <strong></strong>
          <button class="icon-btn icon-btn--sm" type="button" data-collapse aria-label="Contraer">${I.chevD}</button>
          <button class="icon-btn icon-btn--sm" type="button" data-close aria-label="Cerrar">${I.x}</button>
        </div>
        <div class="uploads__list"></div>`;
      $("[data-collapse]", tray).addEventListener("click", () => tray.classList.toggle("is-collapsed"));
      $("[data-close]", tray).addEventListener("click", () => {
        if (uploads.jobs.some((j) => j.state === "queued" || j.state === "running")) {
          tray.classList.add("is-collapsed");
          return;
        }
        tray.hidden = true;
      });
      tray._built = true;
    }
    $("strong", tray).textContent = title;
    $(".uploads__list", tray).innerHTML = jobs
      .map((j) => {
        const pct = Math.round(j.progress * 100);
        const stateTxt =
          j.state === "done" ? "Listo" : j.state === "error" ? "Error" : j.state === "queued" ? "En cola" : `${pct}%`;
        const cls = j.state === "done" ? "is-ok" : j.state === "error" ? "is-err" : "";
        return `
          <div class="up-row" title="${esc(j.error || "")}">
            <span class="up-row__name">${esc(j.name)}</span>
            <span class="up-row__state ${cls}">${stateTxt}</span>
            <div class="progress ${cls}"><span style="width:${j.state === "done" ? 100 : j.state === "error" ? 100 : pct}%"></span></div>
          </div>`;
      })
      .join("");
  }

  let trayTimer = null;
  function scheduleTrayRender() {
    if (trayTimer) return;
    trayTimer = setTimeout(() => {
      trayTimer = null;
      renderTray();
    }, 120);
  }

  function pumpUploads() {
    while (uploads.running < 2) {
      const job = uploads.jobs.find((j) => j.state === "queued");
      if (!job) break;
      uploads.running++;
      job.state = "running";
      runUpload(job)
        .then(() => {
          job.state = "done";
          job.progress = 1;
        })
        .catch((e) => {
          job.state = "error";
          job.error = (e && e.message) || "Error";
        })
        .finally(() => {
          uploads.running--;
          renderTray();
          changed();
          if (!uploads.jobs.some((j) => j.state === "queued" || j.state === "running")) finishUploads();
          else pumpUploads();
        });
    }
    renderTray();
  }


  function finishUploads() {
    const failed = uploads.jobs.filter((j) => j.state === "error");
    const okN = uploads.jobs.length - failed.length;
    if (failed.length) {
      toast({
        title: `${failed.length} archivo(s) no se pudieron subir`,
        message: failed[0].error,
        variant: "error",
        action: {
          label: "Reintentar",
          run: () => {
            failed.forEach((j) => {
              j.state = "queued";
              j.progress = 0;
              j.error = "";
            });
            pumpUploads();
          },
        },
      });
    } else {
      toast({ title: "Subida completada", message: fmt.count(okN, "archivo subido", "archivos subidos"), variant: "success" });
      setTimeout(() => {
        if (!uploads.jobs.some((j) => j.state !== "done")) $("#uploads").hidden = true;
      }, 4000);
    }
  }

  // El SDK de Firebase solo se necesita para subir: no retrasa la apertura de la app
  let firebaseLoad = null;
  function loadFirebase() {
    if (!firebaseLoad) {
      firebaseLoad = import(`/firebase.js?v=${VERSION}`)
        .then(() => window.pcuFirebase)
        .catch(() => {
          firebaseLoad = null;
          return null;
        });
    }
    return firebaseLoad;
  }

  async function runUpload(job) {
    const fb = await loadFirebase();
    const storageName = `${Date.now()}_${job.name}`;
    const path = job.dest ? `${job.dest}/${storageName}` : storageName;
    const mimetype = job.file.type || MIME[String(job.file.name).split(".").pop().toLowerCase()] || "application/octet-stream";
    const fileForUpload =
      job.file.type ? job.file : new File([job.file], job.file.name, { type: mimetype });
    if (fb && fb.ready) {
      const { promise } = fb.upload(path, fileForUpload, (p) => {
        job.progress = p;
        scheduleTrayRender();
      });
      const url = await promise;
      const saved = await api.post("/api/register-file", {
        name: job.name,
        path,
        url,
        size: job.file.size,
        mimetype,
        folder: job.dest,
        description: job.description,
      });
      prepareUploaded(saved.id, mimetype);
      return;
    }
    // Respaldo: subir a través del servidor
    await new Promise((resolve, reject) => {
      const form = new FormData();
      form.append("files", fileForUpload, job.name);
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `/api/upload?${api.q({ dest: job.dest })}`);
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          job.progress = e.loaded / e.total;
          scheduleTrayRender();
        }
      };
      xhr.onload = () => {
        let data = {};
        try {
          data = JSON.parse(xhr.responseText);
        } catch (_) {}
        if (xhr.status >= 200 && xhr.status < 300) {
          const saved = data.files && data.files[0];
          if (saved) prepareUploaded(saved.id, mimetype);
          if (saved && job.description) {
            api.post("/api/file/description", { path: saved.path, description: job.description }).catch(() => {});
          }
          resolve();
        } else reject(new Error(data.error || `Error ${xhr.status}`));
      };
      xhr.onerror = () => reject(new Error("Error de red durante la subida"));
      xhr.send(form);
    });
  }

  // Prepara miniatura y versión para ver en línea nada más subir
  function prepareUploaded(id, mimetype) {
    if (!id) return;
    enqueueDerive(id, "thumb");
    if (mimetype.startsWith("video/")) enqueueDerive(id, "stream");
  }

  // Avisar antes de cerrar con subidas en curso
  window.addEventListener("beforeunload", (e) => {
    if (uploads.jobs.some((j) => j.state === "queued" || j.state === "running")) {
      e.preventDefault();
      e.returnValue = "";
    }
  });

  // Arrastrar archivos desde el escritorio a cualquier parte de la app
  function setupGlobalDrop() {
    const overlay = $("#dropOverlay");
    let depth = 0;
    const hasFiles = (e) => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes("Files");
    window.addEventListener("dragenter", (e) => {
      if (!hasFiles(e) || uploadDraft) return;
      depth++;
      overlay.hidden = false;
    });
    window.addEventListener("dragleave", (e) => {
      if (!hasFiles(e) || uploadDraft) return;
      depth = Math.max(0, depth - 1);
      if (!depth) overlay.hidden = true;
    });
    window.addEventListener("dragover", (e) => {
      if (hasFiles(e)) e.preventDefault();
    });
    window.addEventListener("drop", (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      overlay.hidden = true;
      if (e.dataTransfer.files.length) openUpload(e.dataTransfer.files);
    });
  }

  // =========================================================
  // Búsqueda
  // =========================================================
  function setQuery(q) {
    state.query = q;
    const input = $("#searchInput");
    if (input.value !== q) input.value = q;
    $("#search").classList.toggle("has-value", !!q);
  }

  function setupSearch() {
    const input = $("#searchInput");
    const topbar = $("#topbar");
    let t = null;
    input.addEventListener("input", () => {
      setQuery(input.value);
      clearTimeout(t);
      t = setTimeout(() => {
        if (state.path) renderGrid();
        else renderHome($("#view"));
      }, 120);
    });
    $("#searchClear").addEventListener("click", () => {
      setQuery("");
      if (state.path) renderGrid();
      else renderHome($("#view"));
      input.focus();
    });
    $("#searchToggle").addEventListener("click", () => {
      topbar.classList.add("is-searching");
      input.focus();
    });
    input.addEventListener("blur", () => {
      if (!input.value) topbar.classList.remove("is-searching");
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        setQuery("");
        input.blur();
        topbar.classList.remove("is-searching");
        if (state.path) renderGrid();
        else renderHome($("#view"));
      }
    });
  }

  // =========================================================
  // PWA: instalación, actualizaciones y conexión
  // =========================================================
  function setupInstall() {
    const btn = $("#installBtn");
    if (device.standalone) return;
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      state.installPrompt = e;
      btn.hidden = false;
    });
    window.addEventListener("appinstalled", () => {
      state.installPrompt = null;
      btn.hidden = true;
      toast({ title: "PCU Media instalada", message: "Ábrela desde tu pantalla de inicio.", variant: "success" });
    });
    if (device.isIOS) btn.hidden = false;
    btn.addEventListener("click", async () => {
      if (state.installPrompt) {
        state.installPrompt.prompt();
        const choice = await state.installPrompt.userChoice.catch(() => null);
        if (choice && choice.outcome === "accepted") btn.hidden = true;
        state.installPrompt = null;
        return;
      }
      if (device.isIOS) {
        openDialog({
          title: "Instalar en iPhone o iPad",
          icon: I.plusSquare,
          body: `
            <ol class="steps">
              <li><span>Abre esta página en <strong>Safari</strong>.</span></li>
              <li><span>Toca el botón Compartir ${I.iosShare}</span></li>
              <li><span>Elige <strong>Añadir a pantalla de inicio</strong>.</span></li>
              <li><span>Toca <strong>Añadir</strong>. PCU Media se abrirá como una app.</span></li>
            </ol>`,
          confirmText: "Entendido",
          cancelText: "Cerrar",
        });
      }
    });
  }

  function setupServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    const secure = location.protocol === "https:" || location.hostname === "localhost";
    if (!secure) return;
    const hadController = !!navigator.serviceWorker.controller;
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || refreshing) return;
      refreshing = true;
      location.reload();
    });
    const promptUpdate = (worker) => {
      toast({
        title: "Nueva versión disponible",
        message: "Actualiza para usar la versión más reciente.",
        action: { label: "Actualizar", run: () => worker.postMessage({ type: "SKIP_WAITING" }) },
        duration: 0,
      });
    };
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          if (reg.waiting && hadController) promptUpdate(reg.waiting);
          reg.addEventListener("updatefound", () => {
            const w = reg.installing;
            if (!w) return;
            w.addEventListener("statechange", () => {
              if (w.state === "installed" && navigator.serviceWorker.controller) promptUpdate(w);
            });
          });
          const check = () => reg.update().catch(() => {});
          setInterval(check, 30 * 60 * 1000);
          document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "visible") check();
          });
        })
        .catch((e) => console.warn("SW no registrado:", e));
    });
  }

  function setupNetwork() {
    const update = (notify) => {
      const on = navigator.onLine;
      $("#netDot").classList.toggle("is-off", !on);
      $("#netLabel").textContent = on ? "Conectado" : "Sin conexión";
      if (notify) {
        toast(
          on
            ? { title: "Conexión restablecida", variant: "success" }
            : { title: "Sin conexión", message: "Algunas acciones no estarán disponibles.", variant: "error" },
        );
        if (on) {
          refreshLibrary().catch(() => {});
        }
      }
    };
    window.addEventListener("online", () => update(true));
    window.addEventListener("offline", () => update(true));
    update(false);
  }

  // =========================================================
  // Arranque
  // =========================================================
  let splashGone = false;
  function hideSplash() {
    if (splashGone) return;
    splashGone = true;
    const s = $("#splash");
    s.classList.add("is-hidden");
    setTimeout(() => s.remove(), 450);
  }

  function showLoadError(e) {
    const view = $("#view");
    view.innerHTML = emptyHtml({
      icon: I.alert,
      title: "No se pudo cargar la biblioteca",
      text: e.message,
      actions: `<button class="btn btn--ghost" data-retry>${I.refresh}<span>Reintentar</span></button>`,
    });
    $("[data-retry]", view).addEventListener("click", () => {
      route();
      refreshLibrary().catch(showLoadError);
    });
  }

  function setupChrome() {
    $("#menuBtn").addEventListener("click", () => toggleSidebar(true));
    $("#sidebarClose").addEventListener("click", () => toggleSidebar(false));
    $("#scrim").addEventListener("click", () => toggleSidebar(false));
    $("#uploadBtn").addEventListener("click", () => openUpload());
    $("#fabUpload").addEventListener("click", () => openUpload());
    $("#newFolderBtn").addEventListener("click", () => createFolderDialog(state.path || ""));
    $("#sidebarNewFolder").addEventListener("click", () => createFolderDialog(state.path || ""));

    for (const id of ["fileInput", "cameraInput"]) {
      const input = document.getElementById(id);
      input.addEventListener("change", () => {
        if (input.files && input.files.length) addDraftFiles(input.files);
        input.value = "";
      });
    }

    window.addEventListener("hashchange", route);
    window.addEventListener("popstate", () => {
      if (state.viewer && !(history.state && history.state.pcuViewer)) closeViewerNow();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (activeMenu) return closeMenu();
        if (layers.length) return layers[layers.length - 1].close();
        if (state.viewer) {
          if (viewerEl().classList.contains("show-panel")) return togglePanel(false);
          return closeViewer();
        }
        if ($("#sidebar").classList.contains("is-open")) return toggleSidebar(false);
        return;
      }
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || "");
      if (state.viewer && !layers.length && !typing) {
        if (e.key === "ArrowRight") stepViewer(1);
        else if (e.key === "ArrowLeft") stepViewer(-1);
        else if (e.key === "i") togglePanel();
        return;
      }
      if (!typing && !layers.length && e.key === "/" && !state.viewer) {
        e.preventDefault();
        $("#topbar").classList.add("is-searching");
        $("#searchInput").focus();
      }
    });
    window.addEventListener("resize", () => {
      if (activeMenu) closeMenu();
      if (window.innerWidth > 1080 && $("#sidebar").classList.contains("is-open")) toggleSidebar(false);
    });
  }

  async function boot() {
    setupChrome();
    setupViewer();
    setupSearch();
    setupGlobalDrop();
    setupInstall();
    setupNetwork();
    setupServiceWorker();

    restoreLibrary(); // datos de la última visita, al instante
    route();
    document.addEventListener("visibilitychange", () => refreshIfStale());
    // Analítica y SDK de subida, cuando ya no compiten con la galería
    setTimeout(loadFirebase, 6000);

    try {
      await refreshLibrary();
      if (state.treeLoaded && state.path && !findNode(state.path) && !filesIn(state.path).length) go("");
    } catch (e) {
      if (state.treeLoaded) {
        errorToast(e, "Mostrando la última copia guardada");
      } else {
        showLoadError(e);
      }
    }

    // Acceso directo del icono instalado: «Subir archivos»
    const params = new URLSearchParams(location.search);
    if (params.has("action") || params.has("source")) {
      const action = params.get("action");
      history.replaceState(history.state, "", location.pathname + location.hash);
      if (action === "upload") openUpload();
    }
  }

  window.PCUMedia = { version: VERSION, state };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
