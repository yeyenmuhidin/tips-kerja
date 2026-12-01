(() => {
  const HAND_HIDDEN = -240;
  const THRESHOLD = 84;
  const MAX_VISUAL = 220;

  const reduced = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const atTop = () => (window.scrollY || document.documentElement.scrollTop || 0) <= 0;

  const isIgnoredTarget = (el) => {
    if (!el || !el.closest) return false;
    if (el.closest("input, textarea, select, option, [contenteditable='true']")) return true;
    const scroller = el.closest(".cat-row, nav ul, .tools-grid, .pills");
    if (!scroller) return false;
    return scroller.scrollWidth > scroller.clientWidth + 4;
  };

  const rubberBand = (distance) => {
    if (distance <= 0) return 0;
    const dim = 420;
    const c = 0.85;
    return (distance * dim * c) / (dim + c * distance);
  };

  const handFromPull = (pull) => {
    if (pull <= 0) return HAND_HIDDEN;
    return -198 + pull * 0.86;
  };

  const fingerLayout = (pull, w) => {
    const handY = handFromPull(pull);
    const sx = 168 / 220;
    const sy = 230 / 300;
    const left = w / 2 - 84;
    const tips = [
      { x: 55.3, y: 233.5, r: 11 },
      { x: 90.3, y: 259.9, r: 13 },
      { x: 128.0, y: 270.0, r: 14 },
      { x: 165.3, y: 253.8, r: 13 },
      { x: 198.0, y: 176.0, r: 12 }
    ];
    return tips.map((t) => ({ x: left + t.x * sx, y: handY + t.y * sy, r: t.r }));
  };

  const HAND_SVG = `
    <svg viewBox="0 0 220 300" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="bbPtrSkin" x1="40" y1="20" x2="180" y2="260" gradientUnits="userSpaceOnUse">
          <stop stop-color="#ffc5cf"/>
          <stop offset="0.45" stop-color="#f39eac"/>
          <stop offset="1" stop-color="#e07a8c"/>
        </linearGradient>
        <linearGradient id="bbPtrSkinLight" x1="0" y1="0" x2="1" y2="1">
          <stop stop-color="#ffd6dc"/>
          <stop offset="1" stop-color="#f4a3b1"/>
        </linearGradient>
        <linearGradient id="bbPtrCuff" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="#fff6f1"/>
          <stop offset="1" stop-color="#ffe4d6"/>
        </linearGradient>
      </defs>
      <path d="M78 0h64c10 0 18 8 18 18v38c0 10-10 16-22 16H82c-12 0-22-6-22-16V18C60 8 68 0 78 0Z" fill="url(#bbPtrCuff)" stroke="#e8c4b0" stroke-width="2"/>
      <path d="M70 46h80" stroke="#e0b8a2" stroke-width="2" stroke-linecap="round"/>
      <path d="M86 28h48" stroke="#d7a894" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="3 6"/>
      <path d="M56 78c-4 36 6 70 28 86 8 6 18 8 26 8 16 0 32-6 46-18 18-16 32-28 40-52 6-20-2-44-24-52-16-6-30-2-40 4-8-16-36-22-52-10-14 10-22 22-24 34Z" fill="url(#bbPtrSkin)" stroke="#d66f82" stroke-width="2"/>
      <path d="M158 96c22-4 46 14 48 38 2 20-10 40-28 48-14 6-26-2-30-16-6-20-8-42-4-58 2-8 8-12 14-12Z" fill="url(#bbPtrSkin)" stroke="#d66f82" stroke-width="2"/>
      <ellipse cx="186" cy="142" rx="11" ry="14" fill="#ffd0d8" opacity="0.7"/>
      <g stroke="#d66f82" stroke-width="2">
        <rect x="48" y="148" width="28" height="86" rx="14" fill="url(#bbPtrSkinLight)" transform="rotate(-9 62 191)"/>
        <rect x="78" y="158" width="30" height="102" rx="15" fill="url(#bbPtrSkin)" transform="rotate(-3 93 209)"/>
        <rect x="112" y="160" width="32" height="110" rx="16" fill="url(#bbPtrSkinLight)"/>
        <rect x="146" y="156" width="30" height="98" rx="15" fill="url(#bbPtrSkin)" transform="rotate(5 161 205)"/>
      </g>
      <g fill="#ffd4db" opacity="0.8">
        <ellipse cx="66" cy="160" rx="9" ry="7"/>
        <ellipse cx="96" cy="168" rx="10" ry="7"/>
        <ellipse cx="128" cy="172" rx="10" ry="7"/>
        <ellipse cx="158" cy="166" rx="9" ry="7"/>
      </g>
    </svg>`;

  const fx = document.createElement("div");
  fx.id = "bb-ptr-fx";
  fx.setAttribute("aria-hidden", "true");
  const membrane = document.createElement("canvas");
  membrane.id = "bb-ptr-membrane";
  const film = document.createElement("canvas");
  film.id = "bb-ptr-film";
  const hand = document.createElement("div");
  hand.className = "bb-ptr-hand";
  hand.innerHTML = HAND_SVG;
  fx.append(membrane, hand, film);

  const toast = document.createElement("div");
  toast.className = "bb-ptr-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  toast.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="7" stroke="currentColor" stroke-width="1.6"/><path d="m5 8 2 2 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg> Diperbarui`;

  const refreshBtn = document.createElement("button");
  refreshBtn.type = "button";
  refreshBtn.className = "bb-ptr-btn";
  refreshBtn.title = "Perbarui daftar produk";
  refreshBtn.setAttribute("aria-label", "Perbarui daftar produk");
  refreshBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.5-6.4L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.4L3 16"/><path d="M3 21v-5h5"/></svg>`;

  const sheet = document.createElement("div");
  sheet.id = "bb-ptr-sheet";
  const bodyKids = [...document.body.childNodes];
  bodyKids.forEach((node) => sheet.appendChild(node));
  document.body.append(fx, sheet, toast);

  const headerBar = sheet.querySelector(".header-bar");
  const logo = headerBar && headerBar.querySelector(".logo");
  if (logo) headerBar.insertBefore(refreshBtn, logo.nextSibling);
  else if (headerBar) headerBar.appendChild(refreshBtn);
  else sheet.prepend(refreshBtn);

  const ctx = membrane.getContext("2d");
  const filmCtx = film.getContext("2d");
  const offscreen = document.createElement("canvas");
  const offCtx = offscreen.getContext("2d", { willReadFrequently: true });

  const st = {
    mode: "idle",
    raw: 0,
    contentY: 0,
    contentV: 0,
    membrane: 0,
    membraneV: 0,
    handY: HAND_HIDDEN,
    startX: 0,
    startY: 0,
    tracking: false,
    dragging: false,
    willRefresh: false,
    toastTimer: 0,
    raf: 0,
    lastT: 0
  };

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = Math.max(st.contentY, st.membrane, 1);
    [membrane, film].forEach((c) => {
      c.width = Math.max(1, Math.round(w * dpr));
      c.height = Math.max(1, Math.round(h * dpr));
      c.style.width = w + "px";
      c.style.height = h + "px";
    });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    filmCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function heightAt(px, py, pull, w, lobes) {
    const top = Math.min(1, py / 18);
    const bottom = Math.min(1, Math.max(0, (pull - py) / 26));
    const edge = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, px / w))), 0.7);
    let hgt = 0;
    for (const f of lobes) {
      const dx = (px - f.x) / f.sx;
      const dy = (py - f.y) / f.sy;
      hgt += f.a * Math.exp(-(dx * dx + dy * dy) / 2);
    }
    return hgt * top * bottom * (0.3 + 0.7 * edge);
  }

  function drawWrinkles(c, fingers, pull, strength) {
    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";
    const rays = [
      [1.15, 1.4, 1.7],
      [1.25, 1.5, 1.78],
      [1.35, 1.57, 1.82],
      [1.45, 1.7, 1.95],
      [0.85, 1.15, 1.45]
    ];
    fingers.forEach((f, fi) => {
      rays[fi].forEach((ang, i) => {
        const len = (16 + pull * 0.26) * (0.75 + i * 0.12);
        const start = f.r + 2;
        const x0 = f.x + Math.cos(ang) * start;
        const y0 = f.y + Math.sin(ang) * start;
        const x2 = f.x + Math.cos(ang) * (start + len);
        const y2 = f.y + Math.sin(ang) * (start + len);
        const bendDir = fi < 2 ? -1 : fi > 2 ? 1 : i === 0 ? -0.6 : 0.6;
        const bend = (7 + pull * 0.04) * (0.5 + i * 0.25) * bendDir;
        const px = (x0 + x2) / 2 + Math.cos(ang + Math.PI / 2) * bend;
        const py = (y0 + y2) / 2 + Math.sin(ang + Math.PI / 2) * bend;
        c.beginPath();
        c.moveTo(x0, y0);
        c.quadraticCurveTo(px, py, x2, y2);
        c.strokeStyle = `rgba(154, 47, 18, ${0.12 + strength * 0.32})`;
        c.lineWidth = 1.05 + strength * 0.9;
        c.stroke();
      });
    });
    const cx = fingers.reduce((s, f) => s + f.x, 0) / fingers.length;
    const cy = fingers[2].y + 6;
    for (let r = 0; r < 4; r++) {
      const rx = 34 + r * (16 + pull * 0.07);
      const ry = 20 + r * (11 + pull * 0.05);
      c.beginPath();
      c.ellipse(cx, cy, rx, ry, 0, Math.PI * 0.12, Math.PI * 0.88);
      c.strokeStyle = `rgba(154, 47, 18, ${Math.max(0, 0.06 + strength * 0.18 - r * 0.03)})`;
      c.lineWidth = 0.9 + strength * 0.4;
      c.stroke();
    }
    c.restore();
  }

  function drawMembrane(pull) {
    const w = window.innerWidth;
    ctx.clearRect(0, 0, w, Math.max(pull, 1) + 8);
    filmCtx.clearRect(0, 0, w, Math.max(pull, 1) + 8);
    if (pull < 0.4) return;

    const fingers = fingerLayout(pull, w);
    const gap = pull;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, gap + 1);
    ctx.clip();

    const base = ctx.createLinearGradient(0, 0, 0, gap);
    base.addColorStop(0, "#fffaf6");
    base.addColorStop(1, "#ffe4d6");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, gap + 1);

    const lobes = fingers.map((f, i) => ({
      x: f.x,
      y: f.y + 6,
      sx: f.r * (1.7 + pull * 0.006),
      sy: f.r * (1.9 + pull * 0.007),
      a: [0.95, 1.1, 1.25, 1.1, 0.8][i]
    }));
    lobes.push({
      x: (fingers[1].x + fingers[2].x) / 2,
      y: fingers[2].y - 28,
      sx: 52 + pull * 0.08,
      sy: 36 + pull * 0.05,
      a: 0.85
    });

    const step = w > 700 ? 3.5 : 2.5;
    const cols = Math.max(2, Math.ceil(w / step));
    const rows = Math.max(2, Math.ceil((gap + 2) / step));
    if (offscreen.width !== cols || offscreen.height !== rows) {
      offscreen.width = cols;
      offscreen.height = rows;
    }
    const img = offCtx.createImageData(cols, rows);
    const data = img.data;
    const maxH = 0.0001 + lobes.reduce((s, f) => s + f.a, 0) * 0.4;

    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = i * step;
        const y = j * step;
        const h0 = heightAt(x, y, pull, w, lobes);
        const hL = heightAt(x - step, y, pull, w, lobes);
        const hR = heightAt(x + step, y, pull, w, lobes);
        const hU = heightAt(x, y - step, pull, w, lobes);
        const hD = heightAt(x, y + step, pull, w, lobes);
        let nx = (hL - hR) * 2.2;
        let ny = (hU - hD) * 2.2;
        let nz = 1.15;
        const inv = 1 / Math.hypot(nx, ny, nz);
        nx *= inv; ny *= inv; nz *= inv;
        const lx = 0.22, ly = 0.75, lz = 0.62;
        const diff = Math.max(0, nx * lx + ny * ly + nz * lz);
        const hx = lx, hy = ly, hz = lz + 1.1;
        const hlen = Math.hypot(hx, hy, hz);
        const spec = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hlen), 40);
        const ao = 1 - (h0 / maxH) * 0.5;
        const shade = (0.5 + 0.5 * diff) * ao;
        const r = Math.min(255, 255 * shade + spec * 220 + 4);
        const g = Math.min(255, 246 * shade + spec * 200 - h0 * 8);
        const b = Math.min(255, 241 * shade + spec * 185 - h0 * 10);
        const p = (j * cols + i) * 4;
        data[p] = r;
        data[p + 1] = g;
        data[p + 2] = b;
        data[p + 3] = 255;
      }
    }
    offCtx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(offscreen, 0, 0, w, gap + 2);

    const strength = Math.min(1, pull / 140);
    drawWrinkles(ctx, fingers, pull, strength);
    ctx.restore();

    filmCtx.save();
    filmCtx.beginPath();
    filmCtx.rect(0, 0, w, gap + 1);
    filmCtx.clip();
    fingers.forEach((f) => {
      const cy = f.y - 4;
      const g = filmCtx.createRadialGradient(f.x, cy, 1, f.x, cy + 4, f.r * 2.6);
      g.addColorStop(0, `rgba(255,252,248,${0.22 + strength * 0.12})`);
      g.addColorStop(0.4, `rgba(255,248,242,${0.12 + strength * 0.08})`);
      g.addColorStop(1, "rgba(255,248,242,0)");
      filmCtx.fillStyle = g;
      filmCtx.beginPath();
      filmCtx.ellipse(f.x, cy + 2, f.r * 1.8, f.r * 2.0, 0, 0, Math.PI * 2);
      filmCtx.fill();
    });
    filmCtx.restore();
  }

  function applyTransforms() {
    const y = st.contentY;
    sheet.style.transform = y > 0.15 ? `translate3d(0, ${y}px, 0)` : "";
    hand.style.transform = `translate3d(0, ${st.handY}px, 0)`;
    fx.style.height = Math.max(st.membrane, y, 0) + "px";
  }

  function draw() {
    const need = Math.max(st.contentY, st.membrane, 1);
    if (membrane.height < need * (window.devicePixelRatio || 1) - 1) resizeCanvas();
    applyTransforms();
    if (reduced()) {
      ctx.clearRect(0, 0, window.innerWidth, need + 8);
      filmCtx.clearRect(0, 0, window.innerWidth, need + 8);
      if (st.contentY > 0.5) {
        ctx.fillStyle = "#fff6f1";
        ctx.fillRect(0, 0, window.innerWidth, st.contentY + 1);
      }
      return;
    }
    drawMembrane(st.membrane);
  }

  function showToast(ok) {
    toast.innerHTML = ok
      ? `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="7" stroke="currentColor" stroke-width="1.6"/><path d="m5 8 2 2 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg> Diperbarui`
      : `Gagal memperbarui`;
    toast.classList.add("is-on");
    clearTimeout(st.toastTimer);
    st.toastTimer = setTimeout(() => toast.classList.remove("is-on"), 1800);
  }

  function refreshCatalog() {
    const api = window.BarangBerguna;
    if (!api || typeof api.refreshProducts !== "function") {
      return Promise.reject(new Error("refresh hook missing"));
    }
    return api.refreshProducts();
  }

  function resizeHeroBirds() {
    const api = window.__heroBirds;
    if (api && typeof api.resize === "function") api.resize();
  }

  function holdAt(rawPx) {
    cancelAnimationFrame(st.raf);
    st.mode = "dragging";
    st.raw = Math.max(0, rawPx);
    st.contentY = rubberBand(st.raw);
    st.membrane = st.contentY;
    st.handY = reduced() ? HAND_HIDDEN : handFromPull(st.contentY);
    st.contentV = 0;
    st.membraneV = 0;
    resizeCanvas();
    draw();
  }

  function restNow() {
    cancelAnimationFrame(st.raf);
    st.mode = "idle";
    st.raw = 0;
    st.contentY = 0;
    st.membrane = 0;
    st.handY = HAND_HIDDEN;
    st.contentV = 0;
    st.membraneV = 0;
    st.dragging = false;
    st.willRefresh = false;
    draw();
    resizeHeroBirds();
  }

  function springStep(x, v, target, k, c, dt) {
    const a = -k * (x - target) - c * v;
    v += a * dt;
    x += v * dt;
    return { x, v };
  }

  function doRefreshAndToast() {
    refreshCatalog()
      .then(() => showToast(true))
      .catch(() => showToast(false));
  }

  function startRelease(fromButton) {
    st.willRefresh = st.contentY >= THRESHOLD || !!fromButton;
    st.mode = "releasing";
    st.dragging = false;
    st.raw = 0;
    const pending = st.willRefresh;
    if (reduced()) {
      st.contentY = 0;
      st.membrane = 0;
      st.handY = HAND_HIDDEN;
      st.mode = "idle";
      draw();
      resizeHeroBirds();
      if (pending) doRefreshAndToast();
      return;
    }
    st.handY = HAND_HIDDEN;
    st.lastT = performance.now();
    cancelAnimationFrame(st.raf);
    st.raf = requestAnimationFrame((now) => tickRelease(now, pending));
  }

  function tickRelease(now, pending) {
    const dt = Math.min(0.032, (now - st.lastT) / 1000) || 0.016;
    st.lastT = now;
    const cSpring = springStep(st.contentY, st.contentV, 0, 210, 16, dt);
    st.contentY = cSpring.x;
    st.contentV = cSpring.v;
    const mSpring = springStep(st.membrane, st.membraneV, 0, 980, 44, dt);
    st.membrane = Math.max(0, mSpring.x);
    st.membraneV = st.membrane === 0 ? 0 : mSpring.v;
    draw();
    const settled =
      Math.abs(st.contentY) < 0.4 &&
      Math.abs(st.contentV) < 4 &&
      Math.abs(st.membrane) < 0.4;
    if (settled) {
      st.contentY = 0;
      st.membrane = 0;
      st.handY = HAND_HIDDEN;
      st.mode = "idle";
      draw();
      resizeHeroBirds();
      if (pending) doRefreshAndToast();
      return;
    }
    st.raf = requestAnimationFrame((t) => tickRelease(t, pending));
  }

  function onPointerDown(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (st.mode === "releasing") return;
    if (isIgnoredTarget(e.target)) return;
    if (!atTop()) return;
    st.tracking = true;
    st.dragging = false;
    st.startX = e.clientX;
    st.startY = e.clientY;
  }

  function onPointerMove(e) {
    if (!st.tracking) return;
    const dy = e.clientY - st.startY;
    const dx = e.clientX - st.startX;
    if (!st.dragging) {
      const threshold = e.pointerType === "mouse" ? 28 : 10;
      if (dy < threshold) return;
      if (Math.abs(dx) > dy * 0.7) {
        st.tracking = false;
        return;
      }
      if (!atTop() || isIgnoredTarget(e.target)) {
        st.tracking = false;
        return;
      }
      st.dragging = true;
      st.mode = "dragging";
      try { document.documentElement.setPointerCapture(e.pointerId); } catch (_) {}
    }
    if (e.cancelable) e.preventDefault();
    st.raw = Math.max(0, dy);
    st.contentY = rubberBand(st.raw);
    st.membrane = st.contentY;
    st.handY = reduced() ? HAND_HIDDEN : handFromPull(st.contentY);
    draw();
  }

  function endPointer() {
    if (!st.tracking && !st.dragging) return;
    st.tracking = false;
    if (st.dragging) startRelease(false);
    st.dragging = false;
  }

  document.addEventListener("pointerdown", onPointerDown);
  document.addEventListener("pointermove", onPointerMove, { passive: false });
  document.addEventListener("pointerup", endPointer);
  document.addEventListener("pointercancel", endPointer);

  refreshBtn.addEventListener("click", () => {
    if (st.mode !== "idle") return;
    if (reduced()) {
      doRefreshAndToast();
      return;
    }
    st.contentY = 96;
    st.membrane = 96;
    st.handY = handFromPull(96);
    resizeCanvas();
    draw();
    requestAnimationFrame(() => startRelease(true));
  });

  window.addEventListener("resize", () => {
    resizeCanvas();
    draw();
  });
  resizeCanvas();
  draw();

  window.__demo = {
    hold(rawPx) { holdAt(rawPx); },
    release() { startRelease(false); },
    rest() { restNow(); },
    showToast: () => showToast(true),
    state() {
      return {
        mode: st.mode,
        contentY: st.contentY,
        membrane: st.membrane,
        handY: st.handY
      };
    }
  };
})();
