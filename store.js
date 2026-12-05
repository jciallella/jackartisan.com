/* Store: reads products.json and fills the shop (store.html) or one product (product.html). */
(() => {
  const $ = id => document.getElementById(id);
  const qs = new URLSearchParams(location.search);
  const preview = qs.has("preview");
  const money = n => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const safe = u => typeof u === "string" && /^https:\/\//.test(u) ? u : "";
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const pics = p => (p.photos || []).filter(x => x && x.src);
  const priceText = p => {
    const o = (p.options || []).filter(x => typeof x.price === "number");
    if (o.length) { const lo = Math.min(...o.map(x => x.price)); return (o.some(x => x.price !== lo) ? "From " : "") + money(lo); }
    return typeof p.price === "number" ? money(p.price) : "";
  };
  const link = p => "product.html?p=" + encodeURIComponent(p.id) + (preview ? "&preview" : "");

  function card(p, cls) {
    const li = el("li", "shop-card" + (cls ? " " + cls : "")), a = el("a"), fig = el("figure", "ph"), ph = pics(p);
    a.href = link(p);
    ph.slice(0, 2).forEach((x, i) => { const img = el("img"); img.src = x.src; img.alt = i ? "" : (x.alt || p.name); img.loading = "lazy"; img.decoding = "async"; img.width = 1600; img.height = 900; fig.append(img); });
    if (p.status === "sold") fig.append(el("span", "shop-tag sold", "Sold"));
    else if (p.oneOfAKind) fig.append(el("span", "shop-tag", "One of a kind"));
    if (ph.length > 1) fig.append(el("span", "shop-count", ph.length + " photos"));
    const text = el("div", "shop-text"), meta = el("div", "shop-meta");
    meta.append(el("h3", "", p.name), el("b", "", p.status === "sold" ? "Sold" : priceText(p)));
    text.append(meta); if (p.summary) text.append(el("p", "shop-sum", p.summary));
    a.append(fig, text); li.append(a); return li;
  }

  fetch("products.json", { cache: "no-cache" }).then(r => r.json()).then(data => {
    const all = (data.products || []).filter(p => p && p.id && p.name && (preview || !p.sample));
    if ($("shop-sections")) shop(all, data); else if ($("product")) product(all, data);
  }).catch(() => { const e = $("shop-empty") || $("p-missing"); if (e) e.hidden = false; });

  function shop(items, data) {
    if (preview) $("shop-preview").hidden = false;
    if (!items.length) { $("shop-empty").hidden = false; return; }
    const f = items.find(p => p.featured && p.status !== "sold") || items[0], fp = pics(f)[0];
    if (fp) {
      $("cover-link").href = link(f); $("cover-img").src = (f.cover || fp.src); $("cover-img").alt = fp.alt || f.name;
      $("cover-name").textContent = f.name; $("cover-sum").textContent = f.summary || ""; $("cover-price").textContent = priceText(f);
      $("shop-cover").hidden = false;
    }
    const notes = data.categories || {}, order = Object.keys(notes);
    const cats = [...new Set(items.map(p => p.category || "Other"))].sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
    const nav = $("shop-nav"), wrap = $("shop-sections"); let wides = 0;
    cats.forEach((c, n) => {
      const list = items.filter(p => (p.category || "Other") === c), id = "cat-" + slug(c);
      const a = el("a", "", c); a.href = "#" + id; a.append(el("span", "", String(list.length))); nav.append(a);
      const sec = el("section", "shop-cat"), head = el("div", "shop-cat-head"), grid = el("ul", "shop-grid");
      sec.id = id; sec.setAttribute("aria-label", c);
      head.append(el("h2", "", c)); if (notes[c]) head.append(el("p", "", notes[c]));
      list.forEach((p, i) => grid.append(card(p, list.length % 2 && i === 0 ? "wide" + (wides++ % 2 ? " flip" : "") : "")));
      sec.append(head, grid); wrap.append(sec);
    });
    if (cats.length > 1) nav.hidden = false;
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }

  function product(items, data) {
    const p = items.find(x => x.id === qs.get("p"));
    if (!p) { $("p-missing").hidden = false; return; }
    const store = data.store || {};
    document.title = p.name + " | Jack Artisan";
    const home = "store.html" + (preview ? "?preview" : "");
    $("p-back").href = $("p-back2").href = home;
    $("p-cat").textContent = p.category || ""; $("p-cat").href = home + "#cat-" + slug(p.category || "Other");
    $("p-name").textContent = p.name;
    $("p-summary").textContent = p.summary || "";
    if (p.sample) $("p-sample").hidden = false;

    const photos = pics(p), gal = $("p-gallery"), lb = $("lb"); let at = 0;
    const show = i => { at = (i + photos.length) % photos.length; $("lb-img").src = photos[at].src; $("lb-img").alt = photos[at].alt || p.name; $("lb-count").textContent = (at + 1) + " / " + photos.length; };
    photos.forEach((ph, i) => {
      const b = el("button", i === 0 || (i === photos.length - 1 && photos.length % 2 === 0) ? "full" : ""), img = el("img");
      b.type = "button"; b.setAttribute("aria-label", "Open photo " + (i + 1) + " of " + photos.length);
      img.src = ph.src; img.alt = ph.alt || p.name; img.width = 1600; img.height = 900; if (i) img.loading = "lazy"; else img.fetchPriority = "high";
      b.append(img); b.addEventListener("click", () => { show(i); lb.showModal(); }); gal.append(b);
    });
    $("lb-x").addEventListener("click", () => lb.close());
    $("lb-prev").addEventListener("click", () => show(at - 1));
    $("lb-next").addEventListener("click", () => show(at + 1));
    lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", e => { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); });
    if (photos.length < 2) { $("lb-prev").hidden = $("lb-next").hidden = true; }

    const buy = $("p-buy"), label = $("p-buy-label"), note = $("p-note");
    const set = (price, url, what) => {
      $("p-price").textContent = typeof price === "number" ? money(price) : "";
      const ask = "mailto:" + (store.email || "") + "?subject=" + encodeURIComponent("Store: " + p.name + (what ? " (" + what + ")" : ""));
      buy.removeAttribute("aria-disabled");
      if (p.status === "sold") { label.textContent = "Sold"; buy.setAttribute("aria-disabled", "true"); buy.removeAttribute("href"); note.textContent = ""; }
      else if (p.sample) { label.textContent = "Sample item"; buy.setAttribute("aria-disabled", "true"); buy.removeAttribute("href"); note.textContent = ""; }
      else if (safe(url)) { label.textContent = "Buy now"; buy.href = safe(url); note.textContent = "Secure checkout by Stripe. Cards, Apple Pay and Google Pay."; }
      else { label.textContent = "Ask to buy"; buy.href = ask; note.textContent = "Opens an email to Jack about this piece."; }
    };
    const opts = (p.options || []).filter(o => o && o.label);
    if (opts.length) {
      const box = $("p-options"); $("p-options-label").textContent = p.optionsLabel || "Choose one";
      opts.forEach((o, i) => {
        const l = el("label"), r = el("input"); r.type = "radio"; r.name = "opt"; r.checked = i === 0;
        r.addEventListener("change", () => set(o.price, o.buy, o.label));
        l.append(r, el("span", "", o.label)); box.append(l);
      });
      box.hidden = false; set(opts[0].price, opts[0].buy, opts[0].label);
    } else set(p.price, p.buy, "");

    const facts = [];
    if (p.status !== "sold") {
      if (p.oneOfAKind) facts.push("One of a kind. When it's gone, it's gone.");
      facts.push(p.digital ? (store.digital || "Digital item. Nothing ships.") : (p.shipping || store.shipping || ""));
      if (!p.digital && p.leadTime) facts.push(p.leadTime);
      if (store.returns) facts.push(store.returns);
    } else facts.push("Want one like it? Request a quote.");
    $("p-facts").replaceChildren(...facts.filter(Boolean).map(f => el("li", "", f)));

    const desc = [].concat(p.description || []).filter(Boolean);
    $("p-desc").replaceChildren(...desc.map(t => el("p", "", t)));
    if (!desc.length) $("p-about-title").parentElement.hidden = true;
    const det = Object.entries(p.details || {}).filter(([, v]) => v);
    if (det.length) {
      $("p-details").replaceChildren(...det.map(([k, v]) => { const d = el("div"); d.append(el("dt", "", k), el("dd", "", String(v))); return d; }));
      $("p-details-wrap").hidden = false;
    }
    const others = items.filter(x => x.id !== p.id).sort((a, b) => (b.category === p.category) - (a.category === p.category)).slice(0, 3);
    if (others.length) { $("p-next-grid").replaceChildren(...others.map(x => card(x))); $("p-next").hidden = false; }
    $("product").hidden = false;
  }
})();
