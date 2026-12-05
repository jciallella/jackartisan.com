/* Jack Artisan: small, dependency-free behaviours. Everything degrades to a working static page. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Year and live local time (East Coast) */
  $$("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));
  const clocks = $$("[data-clock]");
  if (clocks.length) {
    const fmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York", timeZoneName: "short" });
    const tick = () => { const t = fmt.format(new Date()); clocks.forEach(c => (c.textContent = t)); };
    tick(); setInterval(tick, 30000);
  }

  /* Tape: size the inch to whole pixels (a multiple of 8, so eighths stay crisp)
     so fifteen inches fit the blade, then number every inch. Labels sit on odd inches. */
  const tape = $("#tape"), blade = tape && $(".tape-blade", tape);
  if (blade) {
    let last = 0;
    const draw = w => {
      const inch = Math.max(56, Math.floor(w / 15 / 8) * 8);
      if (inch !== last) { tape.style.setProperty("--inch", inch + "px"); last = inch; }
      $$(".num", blade).forEach(n => n.remove());
      const frag = document.createDocumentFragment();
      for (let k = 1; k * inch < w - 20; k++) {
        const s = document.createElement("span");
        s.className = "num"; s.setAttribute("aria-hidden", "true");
        s.textContent = k; s.style.left = k * inch + 5 + "px";
        frag.append(s);
      }
      blade.append(frag);
    };
    new ResizeObserver(([e]) => draw(Math.round(e.contentRect.width))).observe(blade);
  }

  /* Menus: close on outside click, Esc, or choosing a link */
  const menus = $$(".top details");
  document.addEventListener("click", e => menus.forEach(d => { if (!d.contains(e.target)) d.open = false; }));
  document.addEventListener("keydown", e => { if (e.key === "Escape") menus.forEach(d => (d.open = false)); });
  menus.forEach(d => $$("a", d).forEach(a => a.addEventListener("click", () => (d.open = false))));

  /* Hero prints: one pile, dealt out once the name has risen; then drag to shuffle */
  const fan = $("#fan");
  if (fan) {
    const prints = $$("img", fan);
    let top = prints.length;
    prints.forEach((p, i) => { p.style.zIndex = i + 1; p.style.setProperty("--s", (i % 2 ? 1 : -1) * i * 0.6 + "deg"); });
    if (!calm) {
      fan.classList.add("stacked");
      const order = prints.map((_, i) => i).sort((a, b) => Math.abs(a - 3) - Math.abs(b - 3));
      setTimeout(() => {
        prints.forEach(p => { p.style.transition = "none"; p.style.transform = "translate(-50%, -10px) rotate(var(--s))"; });
        fan.classList.remove("stacked");
        fan.getBoundingClientRect();
        order.forEach((idx, n) => setTimeout(() => {
          const p = prints[idx];
          p.style.transition = ""; p.style.transform = ""; p.style.zIndex = ++top;
        }, 150 * n));
      }, 1000);
    }
    prints.forEach(p => {
      let sx, sy, ox, oy;
      p.addEventListener("pointerdown", e => {
        p.setPointerCapture(e.pointerId);
        p.classList.add("dragging"); p.style.zIndex = ++top;
        sx = e.clientX; sy = e.clientY;
        ox = parseFloat(p.style.getPropertyValue("--dx")) || 0;
        oy = parseFloat(p.style.getPropertyValue("--dy")) || 0;
      });
      p.addEventListener("pointermove", e => {
        if (!p.classList.contains("dragging")) return;
        p.style.setProperty("--dx", ox + e.clientX - sx + "px");
        p.style.setProperty("--dy", Math.max(-260, Math.min(40, oy + e.clientY - sy)) + "px");
      });
      const drop = () => p.classList.remove("dragging");
      p.addEventListener("pointerup", drop);
      p.addEventListener("pointercancel", drop);
    });
  }

  /* Disciplines index: a framed print follows the cursor */
  const peek = $(".peek");
  if (peek && hover) {
    let x = 0, y = 0, raf = 0;
    const move = () => { peek.style.left = x + 48 + "px"; peek.style.top = y + "px"; raf = 0; };
    $$(".row").forEach(r => {
      r.addEventListener("mouseenter", () => { if (r.dataset.img) { peek.src = r.dataset.img; peek.classList.add("on"); } });
      r.addEventListener("mouseleave", () => peek.classList.remove("on"));
      r.addEventListener("mousemove", e => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(move); });
    });
  }

  /* Magnetic buttons: a few pixels of pull toward the cursor */
  if (hover && !calm) {
    $$("[data-magnetic]").forEach(el => {
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        el.style.transform = `translate(${dx * 10}px, ${dy * 10}px)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
  }

  /* Lightbox: click a photo, step with arrows or keys, Esc or a click outside closes */
  const shots = $$(".tile img");
  if (shots.length) {
    const dlg = document.createElement("dialog");
    dlg.className = "lightbox";
    dlg.setAttribute("aria-label", "Photo viewer");
    dlg.innerHTML = '<figure><img alt=""><figcaption><span class="lb-cap"></span><span class="lb-count"></span></figcaption></figure>' +
      '<button type="button" class="lb-prev" aria-label="Previous photo"></button>' +
      '<button type="button" class="lb-next" aria-label="Next photo"></button>' +
      '<button type="button" class="lb-close" aria-label="Close"></button>';
    document.body.append(dlg);
    const big = $("img", dlg), cap = $(".lb-cap", dlg), count = $(".lb-count", dlg);
    let at = 0, opener = null;
    const show = i => {
      at = (i + shots.length) % shots.length;
      const img = shots[at];
      big.src = img.currentSrc || img.src; big.alt = img.alt;
      const fc = img.closest("figure").querySelector("figcaption");
      cap.textContent = fc ? fc.textContent : img.alt;
      count.textContent = `${at + 1} of ${shots.length}`;
    };
    shots.forEach((img, i) => {
      const fig = img.closest(".tile"), fc = $("figcaption", fig);
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "zoom";
      btn.setAttribute("aria-label", "View larger: " + (fc ? fc.textContent : img.alt));
      btn.addEventListener("click", () => { opener = btn; show(i); dlg.showModal(); });
      fig.append(btn);
    });
    $(".lb-prev", dlg).addEventListener("click", () => show(at - 1));
    $(".lb-next", dlg).addEventListener("click", () => show(at + 1));
    $(".lb-close", dlg).addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", e => { if (e.key === "ArrowRight") show(at + 1); if (e.key === "ArrowLeft") show(at - 1); });
    dlg.addEventListener("close", () => opener && opener.focus());
  }

  /* Rules draw themselves in as each block scrolls into view */
  $$(".row").forEach((r, i) => r.style.setProperty("--i", i));
  const blocks = $$(".entry, .index, .also, .job, .stats");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -12% 0px" });
    blocks.forEach(b => io.observe(b));
  } else blocks.forEach(b => b.classList.add("in"));
})();

/* Narrations: the audio loads only when its button is pressed; a file that fails takes its button away */
(() => {
  const btns = [...document.querySelectorAll(".listen[data-audio], .voice[data-audio]")];
  let current = null;
  btns.forEach(btn => {
    const src = btn.dataset.audio;
    let audio = null;
    btn.setAttribute("aria-pressed", "false");
    btn.addEventListener("click", () => {
      if (!audio) {
        audio = new Audio(src);
        audio.addEventListener("error", () => { btn.hidden = true; });
        audio.addEventListener("pause", () => { btn.classList.remove("playing"); btn.setAttribute("aria-pressed", "false"); });
        audio.addEventListener("play", () => { btn.classList.add("playing"); btn.setAttribute("aria-pressed", "true"); });
        audio.addEventListener("timeupdate", () => btn.style.setProperty("--p", audio.duration ? audio.currentTime / audio.duration : 0));
        audio.addEventListener("ended", () => { btn.classList.remove("playing"); btn.style.setProperty("--p", 0); });
      }
      if (audio.paused) {
        if (current && current !== audio) current.pause();
        current = audio;
        audio.play().catch(() => {});
      } else audio.pause();
    });
  });
})();

/* Split-flap counters: 2012 figures plus a daily rate, flipped into place when they come into view */
(() => {
  const els = [...document.querySelectorAll(".flap[data-base]")];
  if (!els.length) return;
  const day = 864e5, start = Date.UTC(2012, 11, 31);
  const now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.floor((today - start) / day);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const half = (cls, ch) => { const i = document.createElement("i"); i.className = cls; const b = document.createElement("b"); b.textContent = ch; i.append(b); return i; };
  const boards = els.map(el => {
    const value = (+el.dataset.base + +el.dataset.rate * days).toLocaleString("en-US");
    el.textContent = "";
    const sr = document.createElement("span"); sr.className = "sr"; sr.textContent = value;
    const board = document.createElement("span"); board.className = "flap-board"; board.setAttribute("aria-hidden", "true");
    const cells = [];
    for (const ch of value) {
      if (ch === ",") { const s = document.createElement("span"); s.className = "flap-sep"; s.textContent = ","; board.append(s); continue; }
      const c = document.createElement("span"); c.className = "flap-cell";
      const shown = still ? ch : "0";
      c.append(half("up", shown), half("dn", shown), half("fu", shown), half("fd", shown));
      c.dataset.cur = shown; c.dataset.to = ch;
      board.append(c); cells.push(c);
    }
    el.append(sr, board);
    return cells;
  });
  if (still) return;
  const step = (c, next) => new Promise(done => {
    const [up, dn, fu, fd] = c.children, cur = c.dataset.cur;
    up.firstChild.textContent = next; fu.firstChild.textContent = cur;
    fd.firstChild.textContent = next; dn.firstChild.textContent = cur;
    fu.style.visibility = "visible";
    fu.animate([{ transform: "rotateX(0)" }, { transform: "rotateX(-90deg)" }], { duration: 55, easing: "ease-in", fill: "forwards" }).onfinish = () => {
      fu.style.visibility = "hidden"; fd.style.visibility = "visible";
      fd.animate([{ transform: "rotateX(90deg)" }, { transform: "rotateX(0)" }], { duration: 65, easing: "cubic-bezier(.3,1.6,.6,1)", fill: "forwards" }).onfinish = () => {
        dn.firstChild.textContent = next; fd.style.visibility = "hidden"; c.dataset.cur = next; done();
      };
    };
  });
  const run = async (c, k) => {
    await new Promise(r => setTimeout(r, k * 90));
    const to = +c.dataset.to; let d = +c.dataset.cur;
    const laps = 10 + to + k % 3 * 10;          /* every plate spins at least once round */
    for (let n = 0; n < laps && !(n >= 10 && d === to); n++) { d = (d + 1) % 10; await step(c, String(d)); }
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    boards[els.indexOf(e.target)].forEach(run);
  }), { threshold: .6 });
  els.forEach(el => io.observe(el));
})();

/* Quote form: check the fields, then open the visitor's email app with a tidy, filled-in request */
(() => {
  const form = document.getElementById("quote-form");
  if (!form) return;
  const to = form.getAttribute("action").replace(/^mailto:/, "");
  const $ = id => document.getElementById(id);
  const show = (id, on, field) => { $(id).hidden = !on; if (field) field.closest(".field").classList.toggle("bad", on); };
  form.addEventListener("submit", e => {
    e.preventDefault();
    const f = n => form.elements[n].value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f("email"));
    show("err-need", !f("need"), form.elements.need);
    show("err-details", !f("details"), form.elements.details);
    show("err-name", !f("name"), form.elements.name);
    show("err-email", !emailOk, form.elements.email);
    const first = form.querySelector(".error:not([hidden])");
    if (first) { const t = first.closest(".field, fieldset").querySelector("input, textarea"); t && t.focus(); return; }
    const opt = (label, v) => v ? `${label}: ${v}` : null;
    const lines = [
      `Name: ${f("name")}`, `Email: ${f("email")}`, opt("Phone", f("phone")), opt("Location", f("location")),
      `Need: ${f("need")}`, opt("Budget", f("budget")), opt("Timeline", f("timeline")),
      "", "Project details:", f("details")
    ].filter(l => l !== null);
    const subject = `Quote request: ${f("need")} (${f("name")})`;
    location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    $("quote-done").hidden = false;
  });
  form.addEventListener("input", e => { const fl = e.target.closest(".field"); if (fl) { fl.classList.remove("bad"); const er = fl.querySelector(".error"); if (er) er.hidden = true; } });
})();

/* Team page: switch a card's main photo from its thumbnails */
document.querySelectorAll("[data-gallery]").forEach(card => {
  const img = card.querySelector("figure img");
  card.querySelectorAll(".crew-alts button").forEach(btn => btn.addEventListener("click", () => {
    img.src = btn.dataset.src; img.alt = btn.dataset.alt;
    card.querySelectorAll(".crew-alts button").forEach(x => x.setAttribute("aria-pressed", String(x === btn)));
  }));
});
