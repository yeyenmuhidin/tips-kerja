(() => {
  const dots = document.querySelectorAll(".hj-dots [role=tab]");
  if (!dots.length) return;
  const show = (i) => dots.forEach((d, j) => {
    const on = i === j;
    d.setAttribute("aria-selected", on ? "true" : "false");
    document.getElementById(d.getAttribute("aria-controls")).hidden = !on;
  });
  dots.forEach((d, i) => d.addEventListener("click", () => show(i)));
  // geser (swipe) di HP
  const box = document.getElementById("hj-slides");
  let x0 = null, cur = () => [...dots].findIndex((d) => d.getAttribute("aria-selected") === "true");
  box.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) < 40) return;
    show((cur() + (dx < 0 ? 1 : dots.length - 1)) % dots.length);
  });
})();
