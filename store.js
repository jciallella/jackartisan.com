/* Store: reads products.json and fills the shop grid (store.html) or one product (product.html). */
(() => {
  const $ = id => document.getElementById(id);
  const qs = new URLSearchParams(location.search);
  const preview = qs.has("preview");
  const money = n => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const safe = u => typeof u === "string" && /^https:\/\//.test(u) ? u : "";
  const photo = p => (p.photos && p.photos[0]) || { src: "", alt: p.name };
  const priceText = p => {
    const o = (p.options || []).filter(x => typeof x.price === "number");
    if (o.length) { const lo = Math.min(...o.map(x => x.price)); return (o.some(x => x.price !== lo) ? "From " : "") + money(lo); }
    return typeof p.price === "number" ? money(p.price) : "";
  };
  const link = p => "product.html?p=" + encodeURIComponent(p.id) + (preview ? "&preview" : "");

  fetch("products.json", { cache: "no-cache" }).then(r => r.json()).then(data => {
    const all = (data.products || []).filter(p => p && p.id && p.name && (preview || !p.sample));
    if ($("shop-grid")) shop(all, data); else if ($("product")) product(all, data);
  }).catch(() => { const e = $("shop-empty") || $("p-missing"); if (e) e.hidden = false; });

  function shop(items) {
    if (preview) $("shop-preview").hidden = false;
    if (!items.length) { $("shop-empty").hidden = false; return; }
    const cats = [...new Set(items.map(p => p.category).filter(Boolean))];
    const grid = $("shop-grid"), bar = $("shop-filters");
    const draw = cat => {
      grid.replaceChildren(...items.filter(p => !cat || p.category === cat).map(p => {
        const li = el("li", "shop-card"), a = el("a"), fig = el("figure"), img = el("img"), ph = photo(p);
        a.href = link(p);
        img.src = ph.src; img.alt = ph.alt || p.name; img.loading = "lazy"; img.decoding = "async"; img.width = 800; img.height = 1000;
        fig.append(img);
        if (p.status === "sold") fig.append(el("span", "shop-tag sold", "Sold"));
        else if (p.sample) fig.append(el("span", "shop-tag", "Sample"));
        else if (p.oneOfAKind) fig.append(el("span", "shop-tag", "One of a kind"));
        const line = el("p", "shop-line"); line.append(el("span", "", p.category || ""), el("b", "", priceText(p)));
        a.append(fig, el("h3", "", p.name), line); li.append(a); return li;
      }));
    };
    if (cats.length > 1) {
      ["All", ...cats].forEach((c, i) => {
        const b = el("button", "", c); b.type = "button"; b.setAttribute("aria-pressed", String(i === 0));
        b.addEventListener("click", () => { bar.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); draw(i ? c : ""); });
        bar.append(b);
      });
      bar.hidden = false;
    }
    draw("");
  }

  function product(items, data) {
    const p = items.find(x => x.id === qs.get("p"));
    if (!p) { $("p-missing").hidden = false; return; }
    const store = data.store || {};
    document.title = p.name + " | Jack Artisan";
    if (preview) { $("p-back").href = $("p-back2").href = "store.html?preview"; }
    $("p-cat").textContent = p.category || "";
    $("p-name").textContent = p.name;
    $("p-summary").textContent = p.summary || "";
    if (p.sample) $("p-sample").hidden = false;

    const photos = (p.photos || []).filter(x => x && x.src), img = $("p-img"), thumbs = $("p-thumbs");
    const show = ph => { img.src = ph.src; img.alt = ph.alt || p.name; $("p-full").href = ph.src; };
    if (photos.length) show(photos[0]);
    if (photos.length > 1) photos.forEach((ph, i) => {
      const b = el("button"), t = el("img"); b.type = "button"; b.setAttribute("aria-label", ph.alt || "Photo " + (i + 1)); b.setAttribute("aria-pressed", String(i === 0));
      t.src = ph.src; t.alt = ""; t.loading = "lazy"; b.append(t);
      b.addEventListener("click", () => { show(ph); thumbs.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); });
      thumbs.append(b);
    });

    const buy = $("p-buy"), label = $("p-buy-label"), note = $("p-note");
    const set = (price, url, what) => {
      $("p-price").textContent = typeof price === "number" ? money(price) : "";
      const ask = "mailto:" + (store.email || "") + "?subject=" + encodeURIComponent("Store: " + p.name + (what ? " (" + what + ")" : ""));
      buy.removeAttribute("aria-disabled"); buy.removeAttribute("target");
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
    $("product").hidden = false;
  }
})();
