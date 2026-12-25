// Clan page: nav, menu, card foil, and the join box.
const $ = (s, el = document) => el.querySelector(s);
const nav = $('#nav');
const onScroll = () => { nav.classList.toggle('on', scrollY > 60); nav.style.setProperty('--p', Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4)); };
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const setMenu = (o) => { nav.classList.toggle('open', o); $('#menu').setAttribute('aria-expanded', o); $('#menu').textContent = o ? 'Close' : 'Menu'; };
$('#menu').onclick = () => setMenu(!nav.classList.contains('open'));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

// Cards tilt toward the pointer; the foil only shows while they are turned.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('.pc').forEach((c) => {
  c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.transform = `perspective(900px) rotateY(${(x - .5) * 14}deg) rotateX(${(.5 - y) * 10}deg)`;
    c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--on', 1);
  });
  c.addEventListener('pointerleave', () => { c.style.transform = ''; c.style.setProperty('--on', 0); });
});

// Join box: same mailbox as the playtest sign-up, marked as a clan request.
const url = (window.IC_CONFIG || {}).signupEndpoint;
if (url) {
  $('#signup').innerHTML = `<form class="sign"><input type="email" name="email" required autocomplete="email" placeholder="Your email" aria-label="Your email"><input type="hidden" name="_subject" value="Dawnline: wants to join [SK]"><input type="hidden" name="_template" value="table"><input type="hidden" name="_captcha" value="false"><input type="text" name="_honey" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn">Count me in</button><span class="ok" role="status"></span></form>`;
  $('.sign').onsubmit = async (e) => {
    e.preventDefault(); const f = e.target, ok = $('.ok', f), b = $('button', f); b.disabled = true; ok.textContent = 'Sending…';
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
      const d = await r.json().catch(() => ({})); if (!r.ok || String(d.success) !== 'true') throw 0;
      f.reset(); ok.textContent = "Got it. We'll write when clans open.";
    } catch (_) { ok.textContent = 'That did not go through. Try again in a minute.'; }
    b.disabled = false;
  };
}
