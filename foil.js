/* Gold foil: stamps the hero words in metal, lights the one the film is showing, and runs a light across it as you scroll.
   Paints only when something moved. No WebGL: the page keeps flat gold. */
(() => {
  const stock = document.querySelector(".stock"), box = document.querySelector(".foil");
  if (!stock || !box) return;
  const cv = box.querySelector("canvas"), root = document.documentElement;
  const gl = cv.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl || !gl.getExtension("OES_standard_derivatives")) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const words = [...stock.querySelectorAll(".w")], glow = words.map(() => 1), want = words.map(() => 1);

  const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  const FS = `#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform sampler2D T; uniform vec2 R; uniform float D, L, A, I; uniform vec3 M;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
vec3 metal(float x){ /* what the foil sees: dark room, warm wall, soft window */
  vec3 c=mix(vec3(.27,.165,.045),vec3(.69,.47,.175),smoothstep(0.,.40,x));
  c=mix(c,vec3(.91,.70,.37),smoothstep(.34,.62,x));
  return mix(c,vec3(1.,.90,.70),smoothstep(.62,.95,x)); }
void main(){
  vec2 px=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D, uv=px/R;
  vec4 t=texture2D(T,uv); vec2 e=1.1/R;
  vec2 g=vec2(texture2D(T,uv+vec2(e.x,0)).r-texture2D(T,uv-vec2(e.x,0)).r,texture2D(T,uv+vec2(0,e.y)).r-texture2D(T,uv-vec2(0,e.y)).r);
  vec2 gu=vec2(texture2D(T,uv+vec2(e.x,0)).g-texture2D(T,uv-vec2(e.x,0)).g,texture2D(T,uv+vec2(0,e.y)).g-texture2D(T,uv-vec2(0,e.y)).g);
  float s=(px.x+px.y*.42)/(R.x+R.y*.42);
  float grain=n(px*1.15)-.5, fine=h(floor(px*D))-.5, wave=n(px*vec2(.0042,.009)+3.)*.62+n(px*vec2(.013,.021))*.24;
  float d=s-L;
  /* foil */
  float w=.026+.022*wave, sd=d+(wave-.43)*.09+grain*.034-dot(g,vec2(.05,.03));
  float flash=exp(-sd*sd/(w*w)), halo=exp(-d*d/.030), tr=(sd+.17)/.018, trail=exp(-tr*tr);
  float x=.60+.30*sin(6.2832*(s*1.35+wave*.72-A*.9))+.13*sin(6.2832*(s*3.1-wave*1.3+A*.55)+1.2);
  x+=grain*.13+fine*.05-dot(g,vec2(.42,.62));
  float m=M.z*exp(-dot(px-M.xy,px-M.xy)/42000.)*(.8+grain);
  vec3 gold=metal(clamp(x*.86+halo*.22+m*.6,0.,1.));
  gold+=vec3(1.,.93,.78)*(flash*(.50+grain*.5)+trail*.22+m*.14);
  /* black stock, with the tagline in clear gloss */
  float tooth=(n(px*.9)-.5)*.010+fine*.006;
  vec3 c=vec3(.051,.051,.058)+tooth+vec3(.060,.056,.050)*halo+vec3(.03,.028,.024)*m;
  float gq=(d+dot(gu,vec2(.05,.05)))/.10, gf=exp(-gq*gq);
  vec3 gloss=vec3(.030,.030,.036)+vec3(.55,.54,.52)*gf+vec3(.16)*m+max(-dot(gu,vec2(.09,.14)),0.);
  c=mix(c,gloss,t.g);
  float shown=smoothstep(.02,-.05,s-I);
  c=mix(c,gold,t.r*shown);
  gl_FragColor=vec4(c+fine*.006,1.);
}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
  const U = Object.fromEntries(["R", "D", "L", "A", "I", "M"].map(k => [k, gl.getUniformLocation(pr, k)]));

  /* The stamping plate: red = foil, green = clear gloss. Laid out from the live page. */
  const plate = document.createElement("canvas"), c = plate.getContext("2d");
  const base = el => { const b = document.createElement("i"); b.style.cssText = "display:inline-block;width:0;height:0"; el.prepend(b); const r = b.getBoundingClientRect(); b.remove(); return r; };
  let W = 0, H = 0, dpr = 1;
  let spot = [];
  const press = () => {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = "#000"; c.fillRect(0, 0, W, H); c.textBaseline = "alphabetic";
    spot.forEach((s, i) => { c.font = s.font; if ("letterSpacing" in c) c.letterSpacing = s.ls; c.fillStyle = `rgb(${Math.round(glow[i] * 255)},0,0)`; c.fillText(s.t, s.x, s.y); });
    c.fillStyle = "#f00"; c.fillRect(0, H - 3, W, 3); /* gilded edge */
    gl.viewport(0, 0, cv.width, cv.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, plate);
  };
  const layout = () => {
    const o = cv.getBoundingClientRect();
    W = o.width; H = o.height;
    dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5e6 / (W * H)));
    cv.width = plate.width = Math.round(W * dpr); cv.height = plate.height = Math.round(H * dpr);
    spot = words.map(w => { const s = getComputedStyle(w), r = base(w); return { t: w.textContent, x: r.left - o.left, y: r.bottom - o.top, font: `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`, ls: s.letterSpacing === "normal" ? "0px" : s.letterSpacing }; });
    press();
  };

  const goal = () => Math.max(0, Math.min(1.2, scrollY / Math.max(260, Math.min(420, H * .5))));
  let p = goal(), intro = calm ? 9 : -.3, mx = 0, my = 0, mz = 0, tx = 0, ty = 0, tz = 0, raf = 0, last = 0, seen = true;
  const draw = () => {
    const light = intro < 1.35 ? intro : -.14 + p * 1.45;
    gl.uniform2f(U.R, W, H); gl.uniform1f(U.D, cv.height / H);
    gl.uniform1f(U.L, light); gl.uniform1f(U.A, p); gl.uniform1f(U.I, intro < 1.35 ? intro : 9); gl.uniform3f(U.M, mx, my, mz);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const step = now => {
    raf = 0;
    const dt = Math.min(50, now - last || 16); last = now;
    const ease = 1 - Math.exp(-dt / 90), g = goal();
    if (intro < 1.35) intro += dt / 900;
    p += (g - p) * ease; mx += (tx - mx) * ease; my += (ty - my) * ease; mz += (tz - mz) * ease * .6;
    let lit = false; glow.forEach((g, i) => { const d = want[i] - g; if (Math.abs(d) > .004) { glow[i] = g + d * (1 - Math.exp(-dt / 160)); lit = true; } else glow[i] = want[i]; });
    if (lit) press();
    draw();
    if (seen && (lit || intro < 1.35 || Math.abs(g - p) > .0005 || Math.abs(tx - mx) + Math.abs(ty - my) > .5 || Math.abs(tz - mz) > .01)) kick();
  };
  const kick = () => { if (!raf) { raf = requestAnimationFrame(step); } };

  const start = () => {
    root.classList.add("foil-on"); layout(); draw();
    if (calm) return addResize();
    last = performance.now(); kick(); addResize();
    addEventListener("scroll", () => { if (seen) { if (!raf) last = performance.now() - 16; kick(); } }, { passive: true });
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const hero = stock.closest(".hero");
      hero.addEventListener("pointermove", e => { const o = cv.getBoundingClientRect(); tx = e.clientX - o.left; ty = e.clientY - o.top; if (mz < .02) { mx = tx; my = ty; } tz = ty < H ? 1 : 0; if (!raf) last = performance.now() - 16; kick(); });
      hero.addEventListener("pointerleave", () => { tz = 0; kick(); });
    }
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = performance.now(); kick(); } }).observe(box);
  };
  const addResize = () => { let was = innerWidth; new ResizeObserver(() => { const o = box.getBoundingClientRect(); if (Math.abs(o.width - W) > .5 || Math.abs(o.height - H) > 4) { layout(); draw(); } }).observe(box); };
  cv.addEventListener("webglcontextlost", () => root.classList.remove("foil-on"));
  const say = stock.querySelector(".say");
  const word = g => { want.fill(.5); want[g] = 1; if (calm) { glow.splice(0, glow.length, ...want); if (W) { press(); draw(); } } else if (W) { if (!raf) last = performance.now() - 16; kick(); } };
  say.addEventListener("word", e => word(e.detail));
  document.fonts.load(`600 90px "Jost JA"`).then(() => document.fonts.ready).then(() => { const i = words.findIndex(w => w.classList.contains("on")); if (i >= 0) word(i); start(); }, () => {});
})();
