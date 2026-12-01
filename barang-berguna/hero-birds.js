(() => {
  const host = document.getElementById("hero-vanta");
  if (!host) return;

  const reduced = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canWebGL = () => {
    try {
      const canvas = document.createElement("canvas");
      return !!(canvas.getContext("webgl") || canvas.getContext("experimental-webgl"));
    } catch {
      return false;
    }
  };

  const loadScript = (src) =>
    new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error("Gagal memuat " + src));
      document.head.appendChild(script);
    });

  let effect = null;

  const lockCanvas = () => {
    host.querySelectorAll("canvas").forEach((canvas) => {
      canvas.style.pointerEvents = "none";
      canvas.setAttribute("aria-hidden", "true");
    });
  };

  const quantity = () =>
    window.matchMedia("(max-width: 40rem)").matches ? 2 : 3;

  const destroy = () => {
    if (effect && typeof effect.destroy === "function") {
      try {
        effect.destroy();
      } catch {
        /* ignore */
      }
    }
    effect = null;
  };

  const init = () => {
    if (reduced() || !canWebGL()) return;
    if (!window.VANTA || typeof window.VANTA.BIRDS !== "function" || !window.THREE) return;
    destroy();
    try {
      effect = window.VANTA.BIRDS({
        el: host,
        THREE: window.THREE,
        mouseControls: false,
        touchControls: false,
        gyroControls: false,
        minHeight: 200,
        minWidth: 200,
        scale: 1,
        scaleMobile: 1,
        backgroundColor: 0xc2410c,
        backgroundAlpha: 0,
        color1: 0xfff8f3,
        color2: 0xffe082,
        colorMode: "lerpGradient",
        birdSize: 1.05,
        wingSpan: 24,
        speedLimit: 3.5,
        separation: 28,
        alignment: 22,
        cohesion: 22,
        quantity: quantity()
      });
    } catch {
      effect = null;
      return;
    }
    lockCanvas();
  };

  const resize = () => {
    if (effect && typeof effect.resize === "function") {
      try {
        effect.resize();
      } catch {
        /* ignore */
      }
    }
    lockCanvas();
  };

  const start = () => {
    if (reduced() || !canWebGL()) return Promise.resolve();
    if (window.VANTA && window.VANTA.BIRDS && window.THREE) {
      init();
      return Promise.resolve();
    }
    return loadScript("vendor/three.min.js")
      .then(() => loadScript("vendor/vanta.birds.min.js"))
      .then(init)
      .catch(() => {
        /* remain on the static orange gradient */
      });
  };

  start();

  window.addEventListener("resize", resize);
  const hero = host.closest(".hero");
  if (window.ResizeObserver && hero) {
    new ResizeObserver(resize).observe(hero);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) destroy();
    else start();
  });
  window.addEventListener("pagehide", destroy);

  window.__heroBirds = {
    ready: () => !!(effect && host.querySelector("canvas")),
    resize,
    destroy,
    init
  };
})();
