(() => {
  const listRoot = document.getElementById("daftar-paket");
  const dialog = document.getElementById("dialog-paket");
  if (!listRoot || !dialog) return;

  const titleEl = document.getElementById("dialog-paket-judul");
  const descEl = document.getElementById("dialog-paket-desc");
  const itemsEl = document.getElementById("dialog-paket-items");
  const totalEl = document.getElementById("dialog-paket-total");
  const closeBtn = dialog.querySelector(".paket-dialog-close");

  const ARROW = `
    <svg class="btn-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M3 8h8.2L8.1 4.9 9.2 3.8 13.9 8l-4.7 4.2-1.1-1.1L11.2 8H3z"/>
    </svg>`;

  const SHOPEE_REL = "sponsored nofollow noopener noreferrer";

  const isLocalImage = (value) => {
    const image = String(value || "").trim();
    if (!image) return false;
    if (image.includes("..") || image.includes("\\") || image.includes(":") || image.startsWith("/")) {
      return false;
    }
    return /^img\/[A-Za-z0-9._-]+\.(webp|jpg|jpeg|png)$/i.test(image);
  };

  const isShopeeCdnImage = (value) =>
    /^https:\/\/down-[a-z0-9-]+\.img\.susercontent\.com\/file\/[A-Za-z0-9._-]+$/i.test(String(value || "").trim());

  const isLynkCdnImage = (value) =>
    /^https:\/\/cdn\.lynkid\.my\.id\/products\/\d{2}-\d{2}-\d{4}\/[A-Za-z0-9._-]+\.(webp|jpg|jpeg|png)$/i.test(
      String(value || "").trim()
    );

  const isProductImage = (value) => isLocalImage(value) || isShopeeCdnImage(value) || isLynkCdnImage(value);

  const isFilled = (link) => {
    if (!link) return false;
    const value = String(link).trim();
    return value.startsWith("http://") || value.startsWith("https://");
  };

  const hasPrice = (item) => {
    if (item == null || item.harga == null || item.harga === "") return false;
    return Number.isFinite(Number(item.harga));
  };

  const escapeHtml = (value) =>
    String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");

  const formatRupiah = (value) => {
    const amount = Number(value);
    if (!Number.isFinite(amount)) return "";
    return `Rp${amount.toLocaleString("id-ID")}`;
  };

  const loadJson = (url) =>
    fetch(url, { cache: "no-cache" }).then((res) => {
      if (!res.ok) throw new Error(`Gagal memuat ${url}`);
      return res.json();
    });

  let paketData = [];
  let lastItems = [];

  const resolvePaket = (bundle, catalog) => {
    const byId = new Map(catalog.map((item) => [String(item.id || "").trim(), item]));
    const products = (Array.isArray(bundle.produk) ? bundle.produk : [])
      .map((id) => byId.get(String(id || "").trim()))
      .filter((item) => item && item.nama && isFilled(item.link));
    const priced = products.filter(hasPrice);
    const total = priced.reduce((sum, item) => sum + Number(item.harga), 0);
    return {
      id: String(bundle.id || "").trim(),
      nama: bundle.nama || "Paket Hemat",
      deskripsi: bundle.deskripsi || "",
      ikon: bundle.ikon || "🛒",
      products,
      pricedCount: priced.length,
      total: priced.length ? total : null,
    };
  };

  const thumbHtml = (item, options) => {
    const name = escapeHtml(item.nama || "Produk");
    const rawImage = String(item.image || "").trim();
    const decorative = options && options.decorative;
    if (isProductImage(rawImage)) {
      const alt = decorative ? "" : name;
      return `<img src="${escapeHtml(rawImage)}" alt="${alt}" width="80" height="80" loading="lazy" decoding="async" referrerpolicy="no-referrer">`;
    }
    const icon = escapeHtml(item.ikon || "🛒");
    return `<span class="paket-thumb-icon" aria-hidden="true">${icon}</span>`;
  };

  const renderCard = (bundle) => {
    const name = escapeHtml(bundle.nama);
    const desc = bundle.deskripsi ? `<p class="card-desc">${escapeHtml(bundle.deskripsi)}</p>` : "";
    const countLabel = `${bundle.products.length} barang`;
    const totalText = bundle.total != null ? formatRupiah(bundle.total) : "Cek harga";
    const thumbs = bundle.products
      .slice(0, 6)
      .map((item) => `<li>${thumbHtml(item, { decorative: true })}</li>`)
      .join("");

    return `
      <article class="card paket-card" data-paket-id="${escapeHtml(bundle.id)}">
        <ul class="paket-thumbs" aria-hidden="true">${thumbs}</ul>
        <h3>${name}</h3>
        ${desc}
        <footer>
          <p class="price${bundle.total == null ? " price-cek" : ""}">${escapeHtml(totalText)}</p>
          <p class="price-note">total perkiraan, harga bisa berubah di Shopee</p>
          <p class="paket-count">${escapeHtml(countLabel)}</p>
          <div class="card-actions">
            <button type="button" class="btn paket-open" aria-haspopup="dialog" aria-controls="dialog-paket" data-paket-id="${escapeHtml(bundle.id)}">
              Lihat isi paket
              <span class="visually-hidden">: ${name}</span>
            </button>
          </div>
        </footer>
      </article>`;
  };

  const fillDialog = (bundle) => {
    if (titleEl) titleEl.textContent = bundle.nama;
    if (descEl) descEl.textContent = bundle.deskripsi || "";
    if (itemsEl) {
      itemsEl.innerHTML = bundle.products
        .map((item) => {
          const name = escapeHtml(item.nama || "Produk");
          const href = escapeHtml(String(item.link).trim());
          const rawCat = String(item.kategori || "").trim();
          const catLabel = (window.BarangBerguna && typeof window.BarangBerguna.categoryLabel === "function")
            ? window.BarangBerguna.categoryLabel(rawCat)
            : rawCat;
          const price = hasPrice(item)
            ? `<p class="price">${escapeHtml(formatRupiah(item.harga))}</p>`
            : `<p class="price price-cek">Cek harga</p>`;
          return `<li class="paket-item">
            <div class="paket-item-media">${thumbHtml(item)}</div>
            <div class="paket-item-body">
              <h3>${name}</h3>
              ${price}
              <p class="price-note">harga bisa berubah</p>
            </div>
            <a class="btn" href="${href}" target="_blank" rel="${SHOPEE_REL}" data-source="paket" data-item-id="${escapeHtml(item.id || "")}" data-item-name="${name}" data-item-category="${escapeHtml(catLabel || rawCat)}">
              Lihat di Shopee${ARROW}
              <span class="visually-hidden">: ${name}</span>
            </a>
          </li>`;
        })
        .join("");
    }
    if (totalEl) {
      if (bundle.total != null) {
        totalEl.textContent = `Total perkiraan ${formatRupiah(bundle.total)} — harga bisa berubah di Shopee`;
      } else {
        totalEl.textContent = "Cek harga masing-masing barang di Shopee. Harga bisa berubah.";
      }
    }
  };

  const openPaket = (id) => {
    const bundle = lastItems.find((item) => item.id === id);
    if (!bundle) return;
    fillDialog(bundle);
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    if (closeBtn) closeBtn.focus();
  };

  const closePaket = () => {
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
  };

  const render = (catalog) => {
    const products = Array.isArray(catalog) ? catalog : [];
    lastItems = paketData
      .map((bundle) => resolvePaket(bundle, products))
      .filter((bundle) => bundle.id && bundle.products.length >= 2);

    if (!paketData.length) {
      listRoot.innerHTML = `<p class="error">Daftar paket masih kosong. Isi file paket.json.</p>`;
      return;
    }

    if (lastItems.length === 0) {
      listRoot.innerHTML = `<p class="error">Paket hemat belum bisa ditampilkan. Coba muat ulang halaman ini.</p>`;
      return;
    }

    listRoot.innerHTML = lastItems.map(renderCard).join("");
  };

  listRoot.addEventListener("click", (event) => {
    const btn = event.target.closest(".paket-open");
    if (!btn || !listRoot.contains(btn)) return;
    openPaket(btn.getAttribute("data-paket-id"));
  });

  if (closeBtn) closeBtn.addEventListener("click", () => closePaket());

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closePaket();
  });

  const applyFromApp = () => {
    const api = window.BarangBerguna;
    if (api && typeof api.getProducts === "function") {
      const items = api.getProducts();
      if (Array.isArray(items) && items.length) render(items);
    }
  };

  loadJson("paket.json")
    .then((data) => {
      paketData = Array.isArray(data.paket) ? data.paket : [];
      applyFromApp();
    })
    .catch(() => {
      listRoot.innerHTML =
        `<p class="error">Gagal memuat paket hemat. Buka halaman ini lewat server lokal, jangan langsung klik file HTML-nya.</p>`;
    });

  window.BarangBergunaPaket = { render };
})();
