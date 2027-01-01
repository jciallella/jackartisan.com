/* Silent clips: load and play only while on screen, always with a pause button. Nothing moves on its own if the visitor asked for less motion */
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clips = [...document.querySelectorAll("video[data-clip]")];
  if (!clips.length) return;
  clips.forEach(v => {
    v.muted = true;
    const b = document.createElement("button");
    const say = () => { const on = !v.paused; b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", (on ? "Pause: " : "Play: ") + v.getAttribute("aria-label")); };
    b.type = "button"; b.className = "clip-btn";
    b.addEventListener("click", () => { if (v.paused) { v.dataset.held = ""; v.play().catch(() => {}); } else { v.dataset.held = "1"; v.pause(); } });
    v.addEventListener("play", say); v.addEventListener("pause", say);
    v.closest(".clip").append(b); say();
  });
  if (calm || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.intersectionRatio >= (v.hasAttribute("data-eager") ? .05 : .25)) { if (!v.dataset.held) v.play().catch(() => {}); } else if (!v.paused) v.pause();
  }), { threshold: [.05, .25] });
  clips.forEach(v => io.observe(v));
})();
/* Before/after sliders */
document.querySelectorAll(".ba input").forEach(i => i.addEventListener("input", () => i.parentElement.style.setProperty("--p", i.value + "%")));
/* Story pages: click any photo to see it large. Arrows or keys step through, Esc closes */
(() => {
  const pics = [...document.querySelectorAll(".bi .pic:not(.clip) > img, .shots .pic > img")];
  if (!pics.length) return;
  const dlg = document.createElement("dialog");
  dlg.className = "lightbox"; dlg.setAttribute("aria-label", "Photo viewer");
  dlg.innerHTML = '<figure><img alt=""><figcaption><span class="lb-cap"></span><span class="lb-count"></span></figcaption></figure><button type="button" class="lb-prev" aria-label="Previous photo"></button><button type="button" class="lb-next" aria-label="Next photo"></button><button type="button" class="lb-close" aria-label="Close"></button>';
  document.body.append(dlg);
  const big = dlg.querySelector("img"), cap = dlg.querySelector(".lb-cap"), count = dlg.querySelector(".lb-count");
  let at = 0, opener = null;
  const show = i => {
    at = (i + pics.length) % pics.length; const img = pics[at];
    big.src = img.currentSrc || img.src; big.alt = img.alt;
    const fc = img.closest("figure") && img.closest("figure").querySelector("figcaption");
    cap.textContent = fc ? fc.textContent : img.alt; count.textContent = `${at + 1} of ${pics.length}`;
  };
  pics.forEach((img, i) => {
    const box = img.parentElement; box.classList.add("z"); box.tabIndex = 0; box.setAttribute("role", "button"); box.setAttribute("aria-label", "View larger: " + img.alt);
    const open = () => { opener = box; show(i); dlg.showModal(); };
    box.addEventListener("click", open);
    box.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
  dlg.querySelector(".lb-prev").addEventListener("click", () => show(at - 1));
  dlg.querySelector(".lb-next").addEventListener("click", () => show(at + 1));
  dlg.querySelector(".lb-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("keydown", e => { if (e.key === "ArrowRight") show(at + 1); if (e.key === "ArrowLeft") show(at - 1); });
  dlg.addEventListener("close", () => opener && opener.focus());
})();
/* Films: silent, calm, captioned by the page. Play, step a scene at a time, scrub, or go full screen. They run only while on screen */
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, figs = [...document.querySelectorAll("[data-film]")];
  if (!figs.length) return;
  const PLAY = '<path d="M7 4.500v15l13-7.500z"/>', PAUSE = '<path d="M6 4.500h4v15H6zM14 4.500h4v15h-4z"/>';
  const mk = (cls, label, d) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.setAttribute("aria-label", label); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`; return b; };
  const io = calm || !("IntersectionObserver" in window) ? null : new IntersectionObserver(es => es.forEach(e => {
    const v = e.target, ok = e.intersectionRatio >= (v.hasAttribute("data-eager") ? .05 : .35);
    if (ok) { if (!v.dataset.held) v.play().catch(() => {}); } else if (!v.paused) v.pause();
  }), { threshold: [.05, .35] });
  figs.forEach(fig => {
    const v = fig.querySelector("video"), ch = JSON.parse(fig.dataset.film), D = +fig.dataset.d, name = v.getAttribute("aria-label"), ui = fig.querySelector(".film-ui"), cap = ui.querySelector(".film-cap");
    v.muted = true;
    const ticks = document.createElement("div"); ticks.className = "film-ticks";
    ticks.innerHTML = ch.map((c, i) => `<i style="flex-grow:${((ch[i + 1] ? ch[i + 1][0] : D) - c[0]).toFixed(2)}"><b></b></i>`).join("") + `<input type="range" min="0" max="${D}" step=".1" value="0">`;
    const fills = [...ticks.querySelectorAll("b")], seek = ticks.querySelector("input"); seek.setAttribute("aria-label", "Scrub: " + name);
    ui.before(ticks);
    const pp = mk("pp", "Play", PLAY), prev = mk("st", "Previous scene", '<path d="M14.500 6 8.500 12l6 6"/>'), next = mk("st", "Next scene", '<path d="m9.500 6 6 6-6 6"/>'), full = mk("fs", "Full screen", '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>');
    ui.prepend(pp); ui.append(prev, next); if (v.requestFullscreen || v.webkitEnterFullscreen) ui.append(full);
    let at = -1;
    const show = () => {
      const t = v.currentTime; let i = 0; while (i + 1 < ch.length && t >= ch[i + 1][0]) i++;
      fills.forEach((f, k) => { const a = ch[k][0], b = ch[k + 1] ? ch[k + 1][0] : D; f.style.setProperty("--f", k < i ? 1 : k > i ? 0 : Math.min(1, Math.max(0, (t - a) / (b - a))).toFixed(3)); });
      seek.value = t;
      if (i !== at) { at = i; cap.innerHTML = ""; const b = document.createElement("b"), s = document.createElement("span"); b.textContent = ch[i][1]; s.textContent = ch[i][2]; cap.append(b, " ", s); seek.setAttribute("aria-valuetext", `${ch[i][1]} ${ch[i][2]}`.trim()); fig.dispatchEvent(new CustomEvent("scene", { detail: ch[i][3] })); }
    };
    const go = t => { const set = () => { v.currentTime = Math.min(D - .1, Math.max(0, t)); show(); }; if (v.readyState < 1) { v.addEventListener("loadedmetadata", set, { once: true }); v.preload = "auto"; v.load(); if (!v.dataset.held && !calm) v.play().catch(() => {}); } else set(); };
    const scene = i => { i = (i + ch.length) % ch.length; go(i ? ch[i][0] + .5 : 0); };
    fig.scene = scene; fig.scenes = ch;
    const toggle = () => { if (v.paused) { v.dataset.held = ""; v.play().catch(() => {}); } else { v.dataset.held = "1"; v.pause(); } };
    const state = () => { pp.firstChild.innerHTML = v.paused ? PLAY : PAUSE; pp.setAttribute("aria-label", (v.paused ? "Play: " : "Pause: ") + name); };
    pp.addEventListener("click", toggle); v.addEventListener("click", toggle);
    prev.addEventListener("click", () => scene(at - 1)); next.addEventListener("click", () => scene(at + 1));
    full.addEventListener("click", () => v.requestFullscreen ? v.requestFullscreen().catch(() => {}) : v.webkitEnterFullscreen());
    seek.addEventListener("input", () => go(+seek.value));
    ["play", "pause"].forEach(e => v.addEventListener(e, state)); ["timeupdate", "seeked"].forEach(e => v.addEventListener(e, show));
    state(); show(); if (io) io.observe(v);
  });
  /* Hero: each word belongs to a part of the film. The word lights up with its scenes, and pressing it jumps there */
  const say = document.querySelector(".say"), hero = document.querySelector(".say-hero [data-film]");
  if (say && hero) {
    const ws = [...say.querySelectorAll(".w")], on = g => { ws.forEach((w, i) => w.classList.toggle("on", i === g)); say.dispatchEvent(new CustomEvent("word", { detail: g })); };
    say.classList.add("live"); on(0);
    hero.addEventListener("scene", e => on(e.detail));
    ws.forEach((w, g) => w.addEventListener("click", () => hero.scene(hero.scenes.findIndex(c => c[3] === g))));
  }
})();

