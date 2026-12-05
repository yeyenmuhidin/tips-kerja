(() => {
  const THEME_KEY = "barangBergunaTema";
  const RECENT_KEY = "barangBergunaTerakhir";
  const MAX_RECENT = 8;
  const FLASH_IDS = [
    "sabun-cuci-piring-1-liter",
    "kain-lap-microfiber-30x30",
    "xykj-gantungan-motor-double-hook",
    "lampu-tulip-malam-20-bunga",
    "kaos-oversize-wanita-kupu-kupu",
    "headset-tws-inpods-i12-macaron"
  ];

  const escapeHtml = (value) => {
    if (window.BarangBerguna && typeof window.BarangBerguna.escapeHtml === "function") {
      return window.BarangBerguna.escapeHtml(value);
    }
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  };

  const formatRupiah = (value) => {
    if (window.BarangBerguna && typeof window.BarangBerguna.formatRupiah === "function") {
      return window.BarangBerguna.formatRupiah(value);
    }
    const amount = Number(value);
    if (!Number.isFinite(amount)) return "";
    return `Rp${amount.toLocaleString("id-ID")}`;
  };

  /* —— Mode gelap —— */
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const themeBtn = document.getElementById("btn-tema");
  const THEME_COLORS = { light: "#1f7a4d", dark: "#0e1813" };

  const systemTheme = () =>
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

  const storedTheme = () => {
    try {
      const value = localStorage.getItem(THEME_KEY);
      return value === "light" || value === "dark" ? value : "";
    } catch {
      return "";
    }
  };

  const currentTheme = () =>
    document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";

  const applyTheme = (theme, persist) => {
    const next = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    document.documentElement.style.colorScheme = next;
    if (themeColorMeta) themeColorMeta.setAttribute("content", THEME_COLORS[next]);
    if (themeBtn) {
      const dark = next === "dark";
      themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
      themeBtn.setAttribute("aria-label", dark ? "Aktifkan mode terang" : "Aktifkan mode gelap");
      themeBtn.title = dark ? "Mode terang" : "Mode gelap";
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        /* ignore */
      }
    }
  };

  applyTheme(storedTheme() || currentTheme() || systemTheme(), false);

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      applyTheme(currentTheme() === "dark" ? "light" : "dark", true);
    });
  }

  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystemTheme = (event) => {
    if (storedTheme()) return;
    applyTheme(event.matches ? "dark" : "light", false);
  };
  if (typeof media.addEventListener === "function") media.addEventListener("change", onSystemTheme);
  else if (typeof media.addListener === "function") media.addListener(onSystemTheme);

  /* —— Terakhir dilihat —— */
  const recentSection = document.getElementById("terakhir-dilihat");
  const recentRoot = document.getElementById("daftar-terakhir");
  const recentClear = document.getElementById("btn-hapus-terakhir");

  const readRecent = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((id) => typeof id === "string" && id.trim()).slice(0, MAX_RECENT);
    } catch {
      return [];
    }
  };

  const persistRecent = (ids) => {
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(ids.slice(0, MAX_RECENT)));
    } catch {
      /* ignore */
    }
  };

  const recordView = (id) => {
    const key = String(id || "").trim();
    if (!key) return;
    const next = [key, ...readRecent().filter((item) => item !== key)].slice(0, MAX_RECENT);
    persistRecent(next);
    renderRecent();
  };

  const productById = (id) => {
    const list = window.BarangBerguna && typeof window.BarangBerguna.getProducts === "function"
      ? window.BarangBerguna.getProducts()
      : [];
    return list.find((item) => String(item.id || "").trim() === id) || null;
  };

  const renderRecent = () => {
    if (!recentSection || !recentRoot) return;
    const ids = readRecent();
    const items = ids.map(productById).filter(Boolean);
    if (items.length === 0) {
      recentSection.hidden = true;
      recentRoot.innerHTML = "";
      return;
    }
    recentSection.hidden = false;
    recentRoot.innerHTML = items
      .map((item) => {
        const id = escapeHtml(item.id || "");
        const name = escapeHtml(item.nama || "Produk");
        const image = String(item.image || "").trim();
        const media = window.BarangBerguna && window.BarangBerguna.isProductImage && window.BarangBerguna.isProductImage(image)
          ? `<img src="${escapeHtml(image)}" alt="" width="140" height="140" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
          : `<div class="recent-fallback" aria-hidden="true">${escapeHtml(item.ikon || "🛒")}</div>`;
        const price = item.harga != null && Number.isFinite(Number(item.harga))
          ? `<p class="price">${escapeHtml(formatRupiah(item.harga))}</p>`
          : "";
        const href = String(item.link || "").startsWith("http")
          ? escapeHtml(item.link)
          : `#${id}`;
        const external = String(item.link || "").startsWith("http")
          ? ` target="_blank" rel="sponsored nofollow noopener noreferrer"`
          : "";
        return `<a class="recent-card" href="${href}"${external} data-source="card" data-item-id="${id}" data-item-name="${name}">
          ${media}
          <h3>${name}</h3>
          ${price}
        </a>`;
      })
      .join("");
  };

  if (recentClear) {
    recentClear.addEventListener("click", () => {
      persistRecent([]);
      renderRecent();
    });
  }

  document.addEventListener(
    "click",
    (event) => {
      if (event.target.closest(".btn-fav, .btn-hapus-terakhir, #btn-hapus-terakhir")) return;
      const link = event.target.closest("a[href]");
      const card = event.target.closest("article.card[id]");
      let id = "";
      if (link) {
        id = (link.getAttribute("data-item-id") || "").trim();
        if (!id) {
          const href = link.getAttribute("href") || "";
          if (href.startsWith("#") && href.length > 1) id = decodeURIComponent(href.slice(1));
        }
      }
      if (!id && card) id = (card.id || "").trim();
      if (id) recordView(id);
    },
    true
  );

  /* —— Promo hari ini —— */
  const promoRoot = document.getElementById("daftar-promo");
  const countdownRoot = document.getElementById("promo-countdown");
  let countdownTimer = 0;

  const remainingToMidnightWib = () => {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    }).formatToParts(new Date());
    const map = Object.fromEntries(parts.map((part) => [part.type, Number(part.value)]));
    const elapsed = (map.hour || 0) * 3600 + (map.minute || 0) * 60 + (map.second || 0);
    return (24 * 3600 - elapsed) % (24 * 3600) || 24 * 3600;
  };

  const renderCountdown = () => {
    if (!countdownRoot) return;
    const total = remainingToMidnightWib();
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    const pad = (value) => String(value).padStart(2, "0");
    countdownRoot.innerHTML = `<span class="promo-count" aria-label="Berakhir dalam ${hours} jam ${minutes} menit ${seconds} detik">
      <span><strong>${pad(hours)}</strong><em>jam</em></span>
      <span><strong>${pad(minutes)}</strong><em>menit</em></span>
      <span><strong>${pad(seconds)}</strong><em>detik</em></span>
    </span>`;
  };

  const startCountdown = () => {
    renderCountdown();
    if (countdownTimer) window.clearInterval(countdownTimer);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      countdownTimer = window.setInterval(renderCountdown, 1000);
      return;
    }
    countdownTimer = window.setInterval(renderCountdown, 1000);
  };

  const renderPromo = () => {
    if (!promoRoot) return;
    const api = window.BarangBerguna;
    if (!api || typeof api.getProducts !== "function") return;
    const catalog = api.getProducts();
    const picked = FLASH_IDS.map((id) => catalog.find((item) => String(item.id || "").trim() === id))
      .filter((item) => item && Number.isFinite(Number(item.harga)));
    if (picked.length === 0) {
      const fallback = catalog
        .filter((item) => Number.isFinite(Number(item.harga)) && Number(item.harga) > 0)
        .slice()
        .sort((a, b) => Number(a.harga) - Number(b.harga))
        .slice(0, 6);
      if (fallback.length === 0) {
        promoRoot.innerHTML = `<p class="error">Belum ada produk berharga untuk promo hari ini.</p>`;
        return;
      }
      picked.push(...fallback);
    }
    if (typeof api.renderList === "function") {
      api.renderList(promoRoot, picked, {
        ...(api.shopOptions || {}),
        badge: "Promo hari ini",
        source: "card"
      });
    }
    startCountdown();
  };

  const onProductsReady = () => {
    renderRecent();
    renderPromo();
  };

  document.addEventListener("bb:products-ready", onProductsReady);
  if (window.BarangBerguna && Array.isArray(window.BarangBerguna.getProducts()) && window.BarangBerguna.getProducts().length) {
    onProductsReady();
  }

  /* —— PWA / Pasang di HP —— */
  const installBtn = document.getElementById("btn-pasang");
  const installDialog = document.getElementById("dialog-pasang");
  const installDialogClose = document.getElementById("btn-tutup-pasang");
  let deferredPrompt = null;

  const isStandalone = () =>
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  const isIos = () => {
    const ua = window.navigator.userAgent || "";
    const iOSDevice = /iphone|ipad|ipod/i.test(ua);
    const iPadOs = window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1;
    return iOSDevice || iPadOs;
  };

  const showInstallButton = (wideLabel) => {
    if (!installBtn || isStandalone()) return;
    installBtn.hidden = false;
    if (wideLabel) {
      installBtn.classList.add("is-wide");
      const label = installBtn.querySelector(".btn-pasang-label");
      if (label) label.textContent = "Pasang di HP";
    }
  };

  if (installBtn && !isStandalone()) {
    if (isIos()) showInstallButton(true);
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    showInstallButton(true);
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    if (installBtn) installBtn.hidden = true;
  });

  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        try {
          await deferredPrompt.userChoice;
        } catch {
          /* ignore */
        }
        deferredPrompt = null;
        return;
      }
      if (installDialog && typeof installDialog.showModal === "function") {
        installDialog.showModal();
      }
    });
  }

  if (installDialogClose && installDialog) {
    installDialogClose.addEventListener("click", () => installDialog.close());
  }

  if ("serviceWorker" in navigator && window.isSecureContext) {
    const swUrl = new URL("sw.js", window.location.href);
    navigator.serviceWorker.register(swUrl, { scope: "./" }).catch(() => {
      /* biarkan halaman tetap jalan tanpa PWA */
    });
  }
})();
