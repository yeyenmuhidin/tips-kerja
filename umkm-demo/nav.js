(function () {
  const header = document.querySelector(".site-header");
  const menu = document.getElementById("site-menu");
  if (!header || !menu) return;

  const mq = window.matchMedia("(min-width: 48rem)");

  const sync = () => {
    if (mq.matches) {
      header.classList.add("is-wide");
      if (typeof menu.hidePopover === "function" && menu.matches(":popover-open")) {
        menu.hidePopover();
      }
    } else {
      header.classList.remove("is-wide");
    }
  };

  mq.addEventListener("change", sync);
  sync();

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (!mq.matches && typeof menu.hidePopover === "function") {
        menu.hidePopover();
      }
    });
  });
})();
