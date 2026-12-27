const $ = (s, r = document) => r.querySelector(s), D = 'assets/img/dl/', still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const near = (el, fn, m = '300px') => { const o = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); fn(); } }, { rootMargin: m }); o.observe(el); };
const seen = (el, st) => new IntersectionObserver((e) => (st.on = e[0].isIntersecting)).observe(el);

/* ---------- nav ---------- */
const nav = $('#nav');
const onScroll = () => { nav.classList.toggle('on', scrollY > 60); nav.style.setProperty('--p', Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4)); };
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const setMenu = (o) => { nav.classList.toggle('open', o); $('#menu').setAttribute('aria-expanded', o); $('#menu').textContent = o ? 'Close' : 'Menu'; };
$('#menu').onclick = () => setMenu(!nav.classList.contains('open')); nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

/* ---------- hero: the dawn comes in from the right and stops short of the words ---------- */
{
  const lit = $('#lit'), cv = $('#embers'), cx = cv.getContext('2d'), st = { on: true }; seen(cv, st);
  const rest = () => (innerWidth > 900 ? 30 : 0); let x = still ? rest() : 104, to = rest(), t0 = performance.now(), P = [];
  if (innerWidth > 900) addEventListener('pointermove', (e) => { if (st.on) to = 14 + (e.clientX / innerWidth) * 34; }, { passive: true });
  const size = () => { cv.width = cv.clientWidth; cv.height = cv.clientHeight; P = Array.from({ length: Math.min(80, cv.width / 16) }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, r: Math.random() * 1.7 + 0.5, v: Math.random() * 0.5 + 0.15, a: Math.random() * 0.6 + 0.2, f: Math.random() * 6 })); }; size(); addEventListener('resize', size);
  const draw = (n) => {
    if (st.on) {
      if (n - t0 > 500) x += (to - x) * (n - t0 < 5000 ? 0.012 : 0.03); lit.style.setProperty('--x', x.toFixed(2) + '%');
      cx.clearRect(0, 0, cv.width, cv.height); const L = (x / 100) * cv.width;
      for (const p of P) { p.y -= p.v; p.x += Math.sin(n / 1400 + p.f) * 0.3 + 0.15; if (p.y < -4) { p.y = cv.height + 4; p.x = Math.random() * cv.width; } const k = p.x > L ? 1 : 0.25; cx.fillStyle = `rgba(255,${170 + p.f * 9 | 0},100,${p.a * k * (0.6 + 0.4 * Math.sin(n / 500 + p.f * 3))})`; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); }
    }
    if (!still) requestAnimationFrame(draw);
  };
  if (still) lit.style.setProperty('--x', rest() + '%'); else requestAnimationFrame(draw);
}

/* ---------- the turn: twelve minutes of sky ---------- */
{
  const PH = [[0, 'Dawnline', 'A hard line of gold sweeps the ground. Lamps click off as it passes.'], [1.5, 'Twin day', 'Two suns up. Everything has two shadows.'], [4, 'Eclipse', 'A ship crosses the big sun. Half a minute of copper light.'], [4.5, 'Long gold', 'Low sun, long shadows. Walk behind someone and he sees yours first.'], [6, 'Blue hour', 'The big sun is gone. Lamps come on in a wave.'], [7.5, 'Moon night', 'Moon and stars. The map lights itself.'], [10.5, 'Deep night', 'The darkest stretch. Then a thin gold rim in the east.']];
  // time: zenith, middle, horizon, ground
  const K = [[0, '1a2036', '7a4a3c', 'ffb45e', '1a1014'], [0.9, '2f4a66', 'b98a66', 'ffd08a', '4a2c20'], [2.4, '2f7f97', '7cb6b8', 'f4dcae', '7a4630'], [3.9, '2d7488', '85aea6', 'f6d39a', '744028'], [4.1, '1a1820', '5e3a2a', 'c8743a', '2c1812'], [4.4, '1a1820', '5e3a2a', 'c8743a', '2c1812'], [4.6, '2c5a72', 'c08a5c', 'ffc274', '66341f'], [5.7, '2a3550', 'b0563c', 'ff9040', '431f18'], [6.4, '16254a', '35558c', 'c4685a', '161a2c'], [7.4, '0c1734', '22407a', '5a6ea4', '0d1322'], [8.4, '070d20', '16264c', '3d548c', '090e1a'], [10.4, '060a19', '101c3c', '2c3f70', '070a14'], [11.5, '04060f', '0a1128', '241f3c', '05060d'], [12, '1a2036', '7a4a3c', 'ffb45e', '1a1014']];
  const hex = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)), KK = K.map((k) => [k[0], ...k.slice(1).map(hex)]), mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f), rgb = (c, a = 1) => `rgba(${c.map((v) => v | 0)},${a})`, cl = (v) => Math.max(0, Math.min(1, v));
  const at = (t) => { let i = 0; while (i < KK.length - 2 && KK[i + 1][0] <= t) i++; const a = KK[i], b = KK[i + 1], f = cl((t - a[0]) / (b[0] - a[0])); return [1, 2, 3, 4].map((j) => mix(a[j], b[j], f)); };
  const cv = $('#sky'), cx = cv.getContext('2d'), dial = $('#dial'), st = { on: false }; seen(cv, st); let W, H, R = [], ST = [], t = 0, hold = 0, last = 0, cur = -1;
  let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const ridge = (n, amp, base, mesa) => { const o = []; let y = 0, flat = 0; for (let i = 0; i <= n; i++) { if (flat-- <= 0) { y = (rnd() - 0.35) * amp; flat = mesa ? 2 + rnd() * 9 : 1; } o.push(base - y - rnd() * amp * 0.08); } return o; };
  const size = () => { const d = Math.min(1.5, devicePixelRatio); W = cv.width = cv.clientWidth * d; H = cv.height = cv.clientHeight * d; sd = 7; R = [ridge(90, 0.13, 0.63, 1), ridge(70, 0.1, 0.68, 1), ridge(46, 0.05, 0.745, 0)]; ST = Array.from({ length: 170 }, () => [rnd(), rnd() * 0.62, rnd() * 1.3 + 0.4, rnd() * 6]); draw(); };
  const orb = (x, y, r, c, g, a) => { if (a <= 0) return; const G = cx.createRadialGradient(x, y, r * 0.4, x, y, r * g); G.addColorStop(0, rgb(c, 0.75 * a)); G.addColorStop(0.2, rgb(c, 0.24 * a)); G.addColorStop(1, rgb(c, 0)); cx.fillStyle = G; cx.fillRect(x - r * g, y - r * g, r * g * 2, r * g * 2); cx.fillStyle = rgb(mix(c, [255, 255, 255], 0.62), a); cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); };
  const arc = (a, b, h, sx = 0.94, ex = 0.1) => { const f = (t - a) / (b - a); return [W * (sx + (ex - sx) * f), H * (0.7 - Math.sin(Math.PI * f) * h), f]; };
  function draw() {
    if (!W) return; const [z, m, h, g] = at(t), hz = H * 0.7, night = cl((t - 6.4) / 1.2) * cl((12 - t) / 0.7), G = cx.createLinearGradient(0, 0, 0, hz);
    G.addColorStop(0, rgb(z)); G.addColorStop(0.62, rgb(m)); G.addColorStop(1, rgb(h)); cx.fillStyle = G; cx.fillRect(0, 0, W, H);
    if (night > 0) for (const s of ST) { cx.fillStyle = `rgba(230,238,255,${night * (0.35 + 0.35 * Math.sin(last / 700 + s[3]))})`; cx.fillRect(s[0] * W, s[1] * H, s[2] * 1.6, s[2] * 1.6); }
    const u = Math.min(W, H * 1.5);
    let [x, y, f] = arc(-0.25, 6.08, 0.5); if (f > 0 && f < 1) { const e = t > 4 && t < 4.45 ? 1 : 0; orb(x, y, u * 0.044, [255, 190, 96], 9, e ? 0.5 : 1);
      const q = (t - 4.22) / 0.42; if (Math.abs(q) < 1.6) { const px = x - q * u * 0.34, s = u * 0.13; cx.fillStyle = '#0c0b10'; cx.beginPath(); cx.moveTo(px - s, y + s * 0.03); cx.lineTo(px - s * 0.42, y - s * 0.13); cx.lineTo(px + s * 0.12, y - s * 0.24); cx.lineTo(px + s * 0.55, y - s * 0.2); cx.lineTo(px + s, y - s * 0.02); cx.lineTo(px + s * 0.8, y + s * 0.09); cx.lineTo(px + s * 0.3, y + s * 0.11); cx.lineTo(px + s * 0.16, y + s * 0.22); cx.lineTo(px - s * 0.14, y + s * 0.13); cx.closePath(); cx.fill(); cx.strokeStyle = 'rgba(138,217,37,.75)'; cx.lineWidth = Math.max(1, u * 0.0014); cx.stroke(); } }
    [x, y, f] = arc(1.3, 7.7, 0.4); if (f > 0 && f < 1) orb(x, y, u * 0.013, [150, 195, 255], 13, 0.95);
    [x, y, f] = arc(7.3, 11, 0.42); if (f > 0 && f < 1) { const r = u * 0.06; cx.globalAlpha = Math.min(1, night + 0.2); orb(x, y, r, [150, 172, 224], 5, 0.8); cx.strokeStyle = 'rgba(196,208,240,.7)'; cx.lineWidth = r * 0.07; cx.beginPath(); cx.ellipse(x, y, r * 1.85, r * 0.4, -0.35, 0.25, Math.PI - 0.25); cx.stroke(); cx.globalAlpha = 1; }
    // the line itself: brightest at first light
    const a = Math.max(cl(1 - t / 1.3), cl((t - 11.4) / 0.6)); if (a > 0) { const L = cx.createLinearGradient(0, 0, W, 0); L.addColorStop(0, 'rgba(255,190,100,0)'); L.addColorStop(0.72, `rgba(255,205,130,${a * 0.8})`); L.addColorStop(0.92, `rgba(255,250,235,${a})`); L.addColorStop(1, `rgba(255,220,150,${a})`); cx.fillStyle = L; const lw = H * 0.006; cx.shadowColor = '#ffae52'; cx.shadowBlur = 40; cx.fillRect(0, hz - H * 0.055, W, lw); cx.shadowBlur = 0; }
    R.forEach((r, i) => { const c = mix(mix(h, g, 0.5 + i * 0.2), [6, 7, 12], 0.12 + i * 0.22); cx.fillStyle = rgb(c); cx.beginPath(); cx.moveTo(0, H); r.forEach((v, j) => cx.lineTo((j / (r.length - 1)) * W, v * H)); cx.lineTo(W, H); cx.fill(); });
    // lamps on the ground at night, off in a wave as the line passes
    for (let i = 0; i < 26; i++) { const lx = ((i * 0.618) % 1), on = cl((t - 6 - (1 - lx) * 1.2) * 5) + cl((lx < 1 - t / 1.4 ? 1 : 0)); if (on <= 0) continue; const X = lx * W, Y = H * (0.765 + ((i * 0.37) % 1) * 0.12), r = H * 0.03; const Q = cx.createRadialGradient(X, Y, 0, X, Y, r); Q.addColorStop(0, `rgba(255,196,110,${0.8 * Math.min(1, on)})`); Q.addColorStop(0.12, `rgba(255,170,80,${0.4 * Math.min(1, on)})`); Q.addColorStop(1, 'rgba(255,150,60,0)'); cx.fillStyle = Q; cx.fillRect(X - r, Y - r, r * 2, r * 2); }
    const B = cx.createLinearGradient(0, H * 0.72, 0, H); B.addColorStop(0, 'rgba(7,8,13,0)'); B.addColorStop(1, 'rgba(7,8,13,.96)'); cx.fillStyle = B; cx.fillRect(0, H * 0.72, W, H * 0.28);
  }
  const say = () => { let i = PH.length - 1; while (PH[i][0] > t) i--; $('#phT').textContent = `${Math.floor(t)}:${String(Math.floor((t % 1) * 60)).padStart(2, '0')}`; if (i !== cur) { cur = i; $('#phN').textContent = PH[i][1]; $('#phP').textContent = PH[i][2]; [...$('#ph').children].forEach((b, j) => b.classList.toggle('on', j === i)); } };
  $('#ph').innerHTML = PH.map((p, i) => `<button style="--n:${(PH[i + 1]?.[0] ?? 12) - p[0]}" data-t="${p[0] + 0.02}"${i === 2 ? ' title="Eclipse" aria-label="Eclipse"' : ''}>${i === 2 ? '●' : p[1]}</button>`).join('');
  const set = (v, u) => { t = v % 12; if (u) hold = performance.now() + 9000; dial.value = t; say(); draw(); };
  dial.oninput = () => set(+dial.value, 1); $('#ph').onclick = (e) => { const b = e.target.closest('button'); if (b) set(+b.dataset.t + 0.18, 1); };
  new ResizeObserver(size).observe(cv); set(still ? 0.6 : 0);
  const loop = (n) => { const d = Math.min(60, n - last); last = n; if (st.on && !document.hidden && n > hold) set(t + d * 0.00026); else if (st.on) draw(); requestAnimationFrame(loop); }; if (!still) requestAnimationFrame(loop);
}

/* ---------- sides ---------- */
const S = {
  aurelian: { n: 'Aurelian', c: 'var(--au)', px: '56%', p: 'Old money in porcelain and gold. Beam guns that never need a magazine.', m: 'melee_knife', ml: 'Gilded knife' },
  ironwake: { n: 'Ironwake', c: 'var(--iw)', px: '48%', p: 'Rail barons and hot steel. Guns that hit like freight.', m: 'melee_shovel', ml: 'Trench shovel' },
  choir: { n: 'Choir', c: 'var(--ch)', px: '50%', p: 'Aliens. Everything they carry was grown, not built.', m: 'melee_claw', ml: 'Thorn claw' } };
$('#tri').innerHTML = Object.entries(S).map(([k, s]) => `<a class="sd" href="#arsenal" data-f="${k}" style="--c:${s.c};--px:${s.px}"><img class="p" src="${D}side_${k}.webp" alt="${s.n} soldier" loading="lazy"><span class="c"><img class="mk" src="assets/img/faction_${k}.svg" alt=""><h3>${s.n}</h3><p>${s.p}</p><span class="m"><img src="${D}${s.m}.webp" alt="${s.ml}" loading="lazy"></span></span></a>`).join('');

/* ---------- armory (names, prices and lines as in the game's own Armory) ---------- */
const NEW = new Set(['Candle', 'Lance', 'Parhelion', 'Hammerdown', 'Smelter', 'Gilded knife', 'Trench shovel', 'Thorn claw']);
const G = {
  aurelian: [['Candle', 'Sidearm', 0, 'Ten shots, then it vents.'], ['Vesper', 'SMG', 1250, 'Sprays fast up close. Light on your feet.'], ['Lattice', 'Shotgun', 1100, 'One blast clears a doorway. Short reach.'], ['Glint', 'Rifle', 1800, 'Accurate bursts at any range. The all-rounder.'], ['Bastion', 'Heavy', 2900, 'Holds a lane for a long time. Slow to move.'], ['Lance', 'Marksman', 3100, 'Beam rifle. Double damage to power suits.'], ['Parhelion', 'Special', 2400, 'Lobs a burst of light that blinds.']],
  ironwake: [['Patcher', 'Sidearm', 0, 'A rivet gun with ambitions.'], ['Rivet', 'SMG', 1050, 'Drum-fed. Cheap, loud, wide spread.'], ['Nailer', 'Shotgun', 1300, 'Brutal up close.'], ['Hammerdown', 'Heavy rifle', 2200, 'Hits hard, kicks hard.'], ['Smelter', 'Heavy', 2700, 'Short stream of slag. Leaves the ground burning.'], ['Longbore', 'Marksman', 3800, 'One heavy shot. Double damage to power suits.'], ['Breacher', 'Special', 2300, 'Sticky charges. Twice as hard on power suits.']],
  choir: [['Cradle', 'Sidearm', 0, 'Loaded with living seeds.'], ['Swarm', 'SMG', -1, 'Seeker spores that curve to your target.'], ['Hum', 'Shotgun', 900, 'Wide spread, close range.'], ['Choral', 'Rifle', 2000, 'Fast fire, easy to control.'], ['Mycel', 'Heavy', 2800, 'Fires faster the longer you hold.'], ['Quill', 'Marksman', 2500, 'Long, precise shots.'], ['Brood', 'Special', 2200, 'Sprouts a chitin barricade.']] };
const ML = { aurelian: 'Porcelain grip, gold blade.', ironwake: 'Digs in, then digs you out.', choir: 'Grown, with light in the cracks.' };
for (const k in G) G[k].push([S[k].ml, 'Melee', 0, ML[k]]);
const gimg = (k, g) => (g[1] === 'Melee' ? D + S[k].m : 'assets/img/gun_' + g[0].toLowerCase()) + '.webp', slug = (n) => n.toLowerCase().replace(/ /g, '_');
const sideBtns = (el, list, fn) => { el.innerHTML = list.map(([k, n, c, ic]) => `<button data-f="${k}" style="--c:${c}" aria-pressed="false">${ic ? `<img src="${ic}" alt="">` : ''}${n}</button>`).join(''); el.onclick = (e) => { const b = e.target.closest('button'); if (b) fn(b.dataset.f); }; return (k) => [...el.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === k)); };
const IC = (k) => `assets/img/faction_${k}.svg`, B3 = Object.entries(S).map(([k, s]) => [k, s.n, s.c, IC(k)]);
{
  let f = 'aurelian', i = 0; const START = { aurelian: 5, ironwake: 4, choir: 7 };
  const stage = () => { const g = G[f][i], n = NEW.has(g[0]) ? ' <span class="new">New</span>' : '';
    $('#st').innerHTML = `<div class="big"><img src="${gimg(f, g)}" alt="${g[0]}"></div><div class="d"><div><h3>${g[0]}</h3><p>${g[3]}</p></div><div class="pr">${g[2] > 0 ? '$' + g[2].toLocaleString('en-US') : g[2] < 0 ? 'Soon' : 'Always with you'}<small>${g[1]}</small></div><a class="lnk" style="justify-self:start" href="hangar.html#${slug(g[0])}">Turn it around in 3D</a></div>`;
    [...$('#gl').children].forEach((l, j) => l.firstChild.setAttribute('aria-pressed', j === i)); };
  const mark = sideBtns($('#apick'), B3, (k) => side(k));
  const side = (k, idx) => { f = k; i = idx ?? START[k]; $('#arsenal').dataset.f = k; mark(k); $('#gl').innerHTML = G[k].map((g) => `<li><button><img src="${gimg(k, g)}" alt="" loading="lazy"><span><b>${g[0]}</b><small>${g[1]}</small></span>${NEW.has(g[0]) ? '<span class="new">New</span>' : '<span></span>'}</button></li>`).join(''); stage(); };
  $('#gl').onclick = (e) => { const l = e.target.closest('li'); if (!l) return; i = [...$('#gl').children].indexOf(l); stage(); if (innerWidth <= 1080) $('#st').scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); };
  $('#gl').addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); i = (i + d + G[f].length) % G[f].length; stage(); $('#gl').children[i].firstChild.focus(); });
  side('aurelian'); $('#tri').addEventListener('click', (e) => { const a = e.target.closest('.sd'); if (a) side(a.dataset.f); });
}
$('#gear').innerHTML = [['frag', 'Frag', 'Fire and shrapnel', 'frag'], ['flash', 'Flashbang', 'Whites out anyone looking', 'flashbang'], ['smoke', 'Smoke', 'Cuts a sightline', 'smoke'], ['armor', 'Body armor', 'Takes the first hits', 'vest'], ['cutkit', 'Cut kit', 'Cuts an uplink faster', 'cut_kit'], ['cell', 'Charge cell', 'Feeds your suit charge', 'charge_cell'], ['gunpod', 'Gun pod', 'Your order, from the sky', 'gun_pod'], ['suitpod', 'Suit pod', 'Brings your power suit', 'suit_pod'], ['supplypod', 'Supply pod', 'Ammo and gear', 'supply_pod'], ['crate', 'Supply crate', 'First hands get it', 'supply_crate'], ['suitbay', 'Suit bay', 'Change suit, restock', 'suit_bay'], ['medst', 'Med station', 'Patch up', 'med_station']].map(([f, n, p, h]) => `<a href="hangar.html#${h}"><span><img src="${D}gear_${f}.webp" alt="" loading="lazy"></span><b>${n}</b><small>${p}</small></a>`).join('');

/* ---------- skins ---------- */
{
  // [file, name, side, suit it calls down, is a power suit]. Finished 3D models only (Jack 12-25).
  const K = [['skin_au_glasswright', 'Glasswright', 'au'], ['skin_au_premium_woman', 'Dawnspire', 'au'], ['skin_au_checkmate', 'Checkmate', 'au'], ['skin_au_indigo_enamel', 'Indigo Enamel', 'au'], ['skin_au_dune_pilgrim', 'Dune Pilgrim', 'au'],
    ['skin_iw_premium_woman', 'Ember Widow', 'iw'], ['skin_iw_premium_man', 'Slagwarden', 'iw'], ['skin_iw_emberglass', 'Emberglass', 'iw'],
    ['skin_ch_reliquary', 'Reliquary', 'ch'], ['skin_ch_premium_man', 'Thornhart', 'ch'], ['skin_ch_haymaker', 'Haymaker', 'ch'], ['armor_nt_prospector', 'Prospector', 'nt', 0, 1]];
  const C = { au: ['Aurelian', 'var(--au)'], iw: ['Ironwake', 'var(--iw)'], ch: ['Choir', 'var(--ch)'], nt: ['No side', '#d9cfc2'] };
  let cur = [], at = 0; const row = $('#row'), dlg = $('#look');
  const mark = sideBtns($('#spick'), Object.entries(C).map(([k, v]) => [k, v[0], v[1]]), (k) => show(k));
  const show = (k) => { mark(k); $('#skins').style.setProperty('--side', C[k][1]); dlg.style.setProperty('--side', C[k][1]); cur = K.filter((s) => s[2] === k); row.innerHTML = cur.map((s) => { const wide = /scepter|thornback/.test(s[0]); return `<button class="fg" style="--h:${wide ? 0.8 : s[4] ? 0.97 : 0.86}"><img src="${D}${s[0]}.webp" alt="" loading="lazy"><span>${s[1]}<small>${s[4] ? 'Power suit' : s[3] ? 'With its own suit' : 'Skin'}</small></span></button>`; }).join(''); row.scrollLeft = 0; };
  const open = (i) => { at = (i + cur.length) % cur.length; const s = cur[at]; $('#fs').innerHTML = `<img class="${s[3] ? 's' : ''}" src="${D}${s[0]}.webp" alt="${s[1]}">${s[3] ? `<img src="${D}${s[3]}.webp" alt="${s[1]} power suit">` : ''}`; $('#lkN').textContent = s[1]; $('#lkP').textContent = s[4] ? 'Power suit' : s[3] ? 'The skin and its power suit' : C[s[2]][0] + ' skin'; if (!dlg.open) dlg.showModal(); };
  row.onclick = (e) => { const b = e.target.closest('.fg'); if (b) open([...row.children].indexOf(b)); };
  dlg.onclick = (e) => { const b = e.target.closest('button'); if (b?.dataset.d) open(at + +b.dataset.d); else if (b || e.target.id === 'fs') dlg.close(); };
  dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') open(at + 1); if (e.key === 'ArrowLeft') open(at - 1); });
  document.querySelectorAll('.arrow').forEach((b, i) => (b.onclick = () => row.scrollBy({ left: (i ? 1 : -1) * row.clientWidth * 0.7, behavior: still ? 'auto' : 'smooth' })));
  show('au');
}

/* ---------- maps ---------- */
{
  const c = $('#cmp'), r = $('input', c), set = (v) => c.style.setProperty('--x', v + '%'); let touched = false; r.oninput = () => { touched = true; set(r.value); };
  const st = { on: false }; seen(c, st); if (!still) { const l = (n) => { if (touched) return; if (st.on) { const v = 50 + Math.sin(n / 2100) * 24; set(v); r.value = v; } requestAnimationFrame(l); }; requestAnimationFrame(l); }
  const M = [['dawn', 'The Dawn Runner', 'Free for all, 15 players', 'A train as fast as the sun. Tunnel ahead? Get below the yellow line.'], ['low', 'Low Water', '6 v 6 v 6', 'The sea leaves. You fight on the harbor floor. A horn blows, and it comes back.'], ['giant', 'The Sleeping Giant', '6 v 6 v 6', 'The roads run through his head, his chest and his drill arm.'], ['zenith', 'Zenith', '6 v 6 v 6', 'A beam of light turns above the city. It is a bridge, to two roofs at a time.'], ['anchor', 'The Anchor', '6 v 6 v 6', 'The foot of a space elevator. The cable goes up through the middle of everything.'], ['hollow', 'Sporefall', 'Free for all, 15 players', 'A rainforest in a hole in the mountain. No sides, no friends.']];
  const I = $('#mvi'), N = $('#mvn'); I.innerHTML = M.map((m) => `<img alt="${m[1]}" data-s="${D}mp_${m[0]}.webp">`).join(''); N.innerHTML = M.map((m) => `<button><img src="${D}mp_${m[0]}_s.webp" alt="" loading="lazy" width="480" height="270"><b>${m[1]}</b></button>`).join('');
  const ld = (i) => { const m = I.children[i]; if (!m.src) m.src = m.dataset.s; }, go = (i) => { ld(i); [...I.children].forEach((m, k) => m.classList.toggle('on', k === i)); [...N.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $('#mvt').innerHTML = `<small>${M[i][2]}</small><h3>${M[i][1]}</h3><p>${M[i][3]}</p>`; ld((i + 1) % M.length); };
  N.onclick = (e) => { const b = e.target.closest('button'); if (b) go([...N.children].indexOf(b)); }; near($('#mv'), () => go(0), '700px');
}

/* ---------- screens ---------- */
{
  const T = [['Armory', 'ui_armory_iw', 'Buy with one key. You see what your squad is buying too.'], ['You are down', 'ui_down', 'Who got you, with what, and what it pays to get even.'], ['Scores', 'ui_scores', 'The race to 75, and what each side has earned.'], ['Victory', 'ui_victory', 'The winning side takes the screen.'], ['Results', 'ui_results', 'Your match, the best of the match, and what you take home.'], ['Main menu', 'ui_menu', 'Where you wait for the next one.']];
  $('#tabs').innerHTML = T.map((t) => `<button role="tab">${t[0]}</button>`).join(''); $('#scr').innerHTML = T.map((t) => `<img alt="${t[0]} screen" data-s="${D}${t[1]}.webp" width="1600" height="900">`).join('');
  const I = [...$('#scr').children], B = [...$('#tabs').children], load = (i) => { if (I[i] && !I[i].src) I[i].src = I[i].dataset.s; }, show = (i) => { load(i); I.forEach((m, j) => m.classList.toggle('on', j === i)); B.forEach((b, j) => b.setAttribute('aria-selected', j === i)); $('#cap').textContent = T[i][2]; load((i + 1) % T.length); };
  $('#tabs').onclick = (e) => { const i = B.indexOf(e.target.closest('button')); if (i >= 0) show(i); }; near($('#scr'), () => show(0), '700px');
}

/* ---------- 3D ---------- */
near($('#bay3d'), async () => {
  const bar = $('#ld b'), ld = $('#ld'), hint = $('#hint');
  try {
    const { mount } = await import('./bay.js?v=3'), ul = $('#bl');
    const bay = mount($('#bay3d'), { progress: (p) => { ld.style.opacity = 1; bar.style.width = p * 100 + '%'; }, done: () => { ld.style.opacity = 0; hint.textContent = 'Drag to turn'; }, fail: () => { ld.style.opacity = 0; hint.textContent = 'This model did not load. Try another.'; }, select: (i) => [...ul.children].forEach((l, j) => l.firstChild.setAttribute('aria-pressed', j === i)) });
    ul.innerHTML = bay.items.map((m) => `<li><button style="--c:${m.c}">${m.n}<small>${m.s}</small></button></li>`).join(''); ul.onclick = (e) => { const l = e.target.closest('li'); if (l) bay.pick([...ul.children].indexOf(l)); }; bay.pick(0);
  } catch (e) { ld.style.opacity = 0; hint.textContent = '3D needs a browser with WebGL.'; }
}, '500px');

/* ---------- sign-up: the list is kept by our own small service (listEndpoint in config.js), Jack gets a note through FormSubmit ---------- */
{
  const C = window.IC_CONFIG || {}, url = C.listEndpoint, note = C.signupEndpoint, box = $('#signup');
  const from = (new URLSearchParams(location.search).get('from') || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 24);
  if (url && box) {
    box.innerHTML = `<p class="lead" style="margin-inline:auto">Playtest invites go to the list first.</p><form class="sign" novalidate><fieldset class="pick"><legend>What should we write to you about?</legend><label><input type="checkbox" name="topics" value="playtest"><span>Playtest nights</span></label><label><input type="checkbox" name="topics" value="news"><span>Big news</span></label><label><input type="checkbox" name="topics" value="weekend"><span>Bonus weekends</span></label></fieldset><input type="email" name="email" required autocomplete="email" placeholder="Your email" aria-label="Your email"><input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn">Join the list</button><span class="ok" role="status"></span></form><p class="fine">Leave any time. We never sell or share your address. <a href="privacy.html">Privacy</a></p>`;
    const f = $('.sign', box), ok = $('.ok', f), b = $('button', f);
    f.onsubmit = async (e) => {
      e.preventDefault();
      const topics = [...f.querySelectorAll('[name=topics]:checked')].map((x) => x.value), mail = f.email.value.trim();
      if (!topics.length) { ok.textContent = 'Pick at least one thing to hear about.'; f.querySelector('[name=topics]').focus(); return; }
      if (!f.email.checkValidity() || !mail) { ok.textContent = 'That email address does not look right.'; f.email.focus(); return; }
      b.disabled = true; ok.textContent = 'Sending…';
      try {
        const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: mail, topics, website: f.website.value, source: from || 'front' }) });
        const d = await r.json().catch(() => ({}));
        if (r.status === 429) { ok.textContent = 'That is a lot of sign-ups from one place. Try again tomorrow.'; b.disabled = false; return; }
        if (d.why === 'email') { ok.textContent = 'That email address does not look right.'; b.disabled = false; return; }
        if (!r.ok || !d.ok) throw 0;
        if (note && !f.website.value) fetch(note, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ email: mail, wants: topics.join(', '), _subject: 'Dawnline sign-up', _template: 'table', _captcha: 'false' }) }).catch(() => {});
        thanks();
      } catch (_) { ok.textContent = 'That did not go through. Try again in a minute.'; b.disabled = false; }
    };
    /* The player's own phone or app sends the message, never we */
    function thanks() {
      const link = 'https://jackartisan.com/IC/?from=friend', msg = `Dawnline: three armies, six maps, free on PC. Join the list so we get into the playtest together: ${link}`;
      const phone = /Android|iPhone|iPad/i.test(navigator.userAgent), sep = /iPhone|iPad/i.test(navigator.userAgent) ? '&' : '?';
      box.innerHTML = `<h3 class="yes" tabindex="-1">You're on the list.</h3><p class="lead" style="margin-inline:auto">Three armies need squads. Bring yours.</p><div class="squad">${phone ? `<a class="btn" href="sms:${sep}body=${encodeURIComponent(msg)}">Text a friend</a>` : ''}<button class="btn${phone ? ' alt' : ''}" data-copy>Copy the invite</button>${navigator.share ? '<button class="btn alt" data-share>Share</button>' : ''}</div><p class="ok" role="status"></p>`;
      const st = $('.ok', box); $('.yes', box).focus({ preventScroll: true });
      $('[data-copy]', box).onclick = async () => { try { await navigator.clipboard.writeText(msg); st.textContent = 'Copied. Paste it to your friends.'; } catch (_) { st.textContent = link; } };
      const sh = $('[data-share]', box); if (sh) sh.onclick = () => navigator.share({ title: 'Dawnline', text: msg }).catch(() => {});
    }
  }
}
