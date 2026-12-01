(() => {
  const SOURCES = new Set(["card", "paket", "artikel", "digital"]);

  const trackableHost = (hostname) => {
    const host = String(hostname || "").replace(/^www\./, "").toLowerCase();
    return (
      host === "s.shopee.co.id" ||
      host === "shopee.co.id" ||
      host.endsWith(".shopee.co.id") ||
      host === "lynk.id" ||
      host.endsWith(".lynk.id")
    );
  };

  const isTrackableUrl = (href) => {
    try {
      return trackableHost(new URL(href, window.location.href).hostname);
    } catch {
      return false;
    }
  };

  const inferSource = (link) => {
    const attr = (link.getAttribute("data-source") || "").trim();
    if (SOURCES.has(attr)) return attr;
    if (link.closest("#dialog-paket, .paket-item, .paket-card")) return "paket";
    if (link.closest(".article-product, .article-body, .article-page")) return "artikel";
    if (/digital\.html$/i.test(window.location.pathname)) return "digital";
    if (link.closest(".card")) return "card";
    return attr || "card";
  };

  const itemFromDom = (link) => {
    const article = link.closest(".article-product, .card, .paket-item");
    const heading = article && article.querySelector("h3, h2");
    return {
      item_id: (link.getAttribute("data-item-id") || (article && article.id) || "").trim(),
      item_name: (link.getAttribute("data-item-name") || (heading && heading.textContent) || "").trim(),
      item_category: (link.getAttribute("data-item-category") || "").trim(),
      source: inferSource(link)
    };
  };

  const fire = (params) => {
    const payload = {
      item_id: params.item_id || "",
      item_name: params.item_name || "",
      item_category: params.item_category || "",
      source: params.source || "",
      transport_type: "beacon"
    };
    if (typeof window.gtag !== "function") return;
    window.gtag("event", "klik_affiliate", payload);
    window.gtag("event", "select_item", {
      item_list_id: payload.source,
      item_list_name: payload.source,
      items: [
        {
          item_id: payload.item_id,
          item_name: payload.item_name,
          item_category: payload.item_category
        }
      ],
      transport_type: "beacon"
    });
  };

  document.addEventListener(
    "click",
    (event) => {
      const link = event.target.closest("a[href]");
      if (!link || !isTrackableUrl(link.href)) return;
      fire(itemFromDom(link));
    },
    true
  );

  window.BarangBergunaTrack = { fire };
})();
