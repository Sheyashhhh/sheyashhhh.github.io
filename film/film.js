// One street, one day. Every picture depends only on the time t, so the film plays, rewinds and scrubs with the scrollbar.
(() => {
const $ = s => document.querySelector(s), cv = $("#cv"), g = cv.getContext("2d");
const INK = "#141214", SUN = "#ff5226", FAR = "#e9e9e9", END = 88, PX = 10400 / END;
const lines = [...document.querySelectorAll("[data-at]")].map(e => [e, ...e.dataset.at.split(" ").map(Number)]);
const tips = [...document.querySelectorAll(".advice li")];
let t = 0, W, H, D, tall, ground, Z, cam, z;

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = v => { v = cl(v); return v * v * (3 - 2 * v); };
const on = (t, a, d = 1) => ease((t - a) / d);                    // 0 before a, 1 after a + d
const along = (keys, t) => {                                      // smooth moves between [time, value] marks
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [a, p] = keys[i - 1], [b, q] = keys[i]; return p + (q - p) * ease((t - a) / (b - a)); }
  return keys[keys.length - 1][1];
};
const BUS = 760, COURT = 1560, SHOP = 2420, BOARD = 3240, SITE = 4010, HOME = 5010;
const WALK = [[4.6, 0], [8, 200], [8.6, 200], [11.6, BUS - 86], [21.8, BUS - 86], [25.6, COURT - 232], [35, COURT - 232], [39.2, SHOP - 128], [48.4, SHOP - 128], [52.4, BOARD - 118], [61.2, BOARD - 118], [65.4, SITE - 158], [74, SITE - 158], [78.8, HOME - 40]];
const LOOK = [[0, 60], [4.4, 60], [8, 220], [11.6, BUS + 12], [21.8, BUS + 12], [25.8, COURT - 20], [35, COURT - 20], [39.2, SHOP], [48.4, SHOP], [52.4, BOARD + 28], [61.2, BOARD + 28], [65.4, SITE + 22], [74, SITE + 22], [79, HOME]];
const ZOOM = [[0, 1.12], [4.4, 1.12], [7, 1.35], [9, 1.3], [11.6, 1.1], [15, 1.1], [18, 1.22], [22, 1.1], [26, 1], [35, 1.07], [39, 1], [48, 1.06], [52, 1.05], [61, 1.12], [65, 1], [74, 1.06], [79, 1.1]];

const NARROW = [[22, 1], [26, .84], [35, .84], [39, 1], [61, 1], [65, .93], [74, .93], [79, 1]];   // step back on a phone where a place is wide

/* ---- drawing, in street units: x along the street, y up from the ground ---- */
const X = x => (x - cam) * z + W * (tall ? .5 : .7), Y = y => ground - y * z;
function shape(pts, fill, line = 3, close = true, dash) {
  g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); if (close) g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (line) { g.setLineDash(dash ? dash.map(d => d * z) : []); g.lineWidth = line * z; g.strokeStyle = INK; g.stroke(); g.setLineDash([]); }
}
const box = (x, y, w, h, fill = "#fff", line = 3, dash) => shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, line, true, dash);
const pen = (x, y, a, b, w = 3, c = INK) => { g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(a), Y(b)); g.lineWidth = w * z; g.strokeStyle = c; g.stroke(); };
const ball = (x, y, r, c = INK, line = 0) => { g.beginPath(); g.arc(X(x), Y(y), Math.max(0, r * z), 0, 7); if (c) { g.fillStyle = c; g.fill(); } if (line) { g.lineWidth = line * z; g.strokeStyle = INK; g.stroke(); } };
const words = (s, x, y, size, c = INK, at = "center", w = 750) => { g.font = `${w} ${size * z}px Anek, sans-serif`; g.fillStyle = c; g.textAlign = at; g.fillText(s, X(x), Y(y)); };
const seen = (x, w) => X(x + w) > -20 && X(x - w) < W + 20;

function person(x, { c = INK, step = 0, swing = 0, dir = 1, size = 1, bun = false, a = 1 } = {}) {
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.translate(X(x), ground); g.scale(z * size * dir, z * size); g.lineCap = g.lineJoin = "round";
  const limb = (x0, y0, up, low, l, w, col) => { const kx = x0 + Math.sin(up) * l, ky = y0 + Math.cos(up) * l; g.beginPath(); g.moveTo(x0, y0); g.lineTo(kx, ky); g.lineTo(kx + Math.sin(low) * l, ky + Math.cos(low) * l); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
  const s = Math.sin(step) * swing, bob = -Math.abs(Math.cos(step)) * 2 * swing;
  g.translate(0, bob);
  const leg = q => limb(q * .5, -42, q * .55, q * .55 - Math.max(0, -Math.cos(step) * Math.sign(q || 1)) * .7 * swing, 19.5, 7, INK);
  limb(-1, -76, -s * .6, -s * .6 + .25 * swing, 16, 6, c);
  const stand = .16 * (1 - swing); leg(s + stand); leg(-s - stand);
  g.beginPath(); g.moveTo(-8, -81); g.quadraticCurveTo(0, -85, 8, -81); g.lineTo(14, -36); g.lineTo(-14, -36); g.closePath(); g.fillStyle = c; g.fill();
  const up = s * .6, low = up + .3 * swing;
  limb(1, -75, up, low, 16, 6 + 2.8 * swing, "#fff"); limb(1, -75, up, low, 16, 6, c);
  g.beginPath(); g.arc(1, -96, 10.5, 0, 7); g.fillStyle = INK; g.fill();
  if (bun) { g.beginPath(); g.arc(-9.5, -103, 5.5, 0, 7); g.fill(); }
  g.restore();
}
function tree(x, h) { pen(x, 0, x, h * .6, 4); ball(x, h * .78, h * .3, "#fff", 3); pen(x, h * .5, x, h * .82, 3); }
function lamp(x) { pen(x, 0, x, 150, 3.4); pen(x, 150, x + 26, 150, 3.4); ball(x + 26, 146, 5, INK); }

/* ---- the places ---- */
function house(x, open) {
  shape([[x - 80, 0], [x - 80, 104], [x, 156], [x + 80, 104], [x + 80, 0]], "#fff");
  box(x - 62, 48, 38, 34); pen(x - 43, 48, x - 43, 82); box(x - 18, 0, 38, 70, INK, 0);
  if (open < 1) box(x - 18, 0, 38 * (1 - open), 70, "#fff", 3);
  if (open < .5) ball(x + 12 - 38 * open, 34, 2.4);
}
function busAt(x, ghost, a = 1) {
  if (a <= 0) return; g.save(); g.globalAlpha = a; const d = ghost ? [7, 6] : 0;
  box(x, 14, 190, 84, ghost ? null : "#fff", 3, d);
  for (let i = 0; i < 4; i++) box(x + 12 + i * 34, 52, 26, 30, null, 3, d);
  box(x + 150, 24, 28, 58, null, 3, d);
  for (const w of [42, 128]) { g.beginPath(); g.arc(X(x + w), Y(14), 14 * z, 0, 7); g.setLineDash(d ? [5 * z, 5 * z] : []); if (!ghost) { g.fillStyle = "#fff"; g.fill(); } g.lineWidth = 3 * z; g.strokeStyle = INK; g.stroke(); g.setLineDash([]); }
  g.restore();
}
function stop(t) {
  const x = BUS;                                                  // the stop's sign lists 75 buses; one of them never comes
  pen(x - 48, 0, x - 48, 176, 4); pen(x + 118, 0, x + 118, 176, 4); box(x - 58, 112, 186, 72);
  for (let i = 0; i < 75; i++) {
    const a = x - 44 + (i % 15) * 11.3, b = 172 - Math.floor(i / 15) * 12, gone = i === 52, k = gone ? on(t, 15, .8) : 0;
    if (gone && k > 0) { ball(a, b, 3.7 + 1.2 * k, SUN); } else ball(a, b, 3.7, INK);
  }
  box(x - 20, 26, 112, 7, INK, 0); pen(x - 6, 0, x - 6, 26, 4); pen(x + 78, 0, x + 78, 26, 4);
}
const ghostBus = t => busAt(along([[11.2, BUS - 700], [13.6, BUS - 28], [15.4, BUS - 28]], t), true, on(t, 11.2, .6) * (1 - on(t, 14.2, 1.2)));

function court(t) {
  const x = COURT + 96, year = cl((t - 27.4) / 4.4) * 4;          // ten people, each a hundred cases: 78%, 60%, 37% still open
  shape([[x - 100, 0], [x - 100, 12], [x - 88, 12], [x - 88, 128], [x - 106, 128], [x, 186], [x + 106, 128], [x + 88, 128], [x + 88, 12], [x + 100, 12], [x + 100, 0]], "#fff");
  pen(x - 106, 128, x + 106, 128); pen(x - 88, 112, x + 88, 112); pen(x - 100, 12, x + 100, 12);
  for (const c of [-70, -36, 36, 70]) { pen(x + c - 6, 12, x + c - 6, 112); pen(x + c + 6, 12, x + c + 6, 112); }
  box(x - 20, 12, 40, 66, INK, 0);
  words(t < 27.4 ? "COURT" : year < .02 ? "YEAR 1" : `YEAR ${Math.min(4, Math.floor(year) + 1)}`, x, 141, 21);
  const leaves = [9, .5, 9, 1, 1.4, 9, 1.8, 2.8, 9, 3.6];         // when each of the ten gets out, in years
  leaves.forEach((y, i) => { const k = cl((year - y) / .55); person(COURT - 22 - i * 19 - k * 34, { c: INK, step: k * 9, swing: k > 0 && k < 1 ? 1 : 0, dir: k > 0 ? -1 : 1, size: .74 + (i * 37 % 10) / 90, a: 1 - k }); });
}

function shop(t) {
  const x = SHOP + 40;
  box(x - 78, 0, 156, 118); box(x - 78, 118, 156, 26, INK, 0); words("SHOP", x, 124, 19, "#fff");
  for (let i = 0; i < 6; i++) shape([[x - 84 + i * 28, 104], [x - 56 + i * 28, 104], [x - 56 + i * 28, 88], [x - 84 + i * 28, 88]], i % 2 ? "#fff" : INK, 3);
  box(x - 60, 22, 66, 48); box(x + 24, 0, 36, 74);
  pen(x - 190, 0, x - 190, 214, 4); pen(x + 122, 0, x + 122, 214, 4);
  const one = on(t, 41, 1.5), key = t - 45.2;                     // a hundred copies of her number: one falls, ninety-nine stay, then the key goes
  for (let r = 0; r < 4; r++) {
    const top = 209 - r * 17, sag = 7, y = u => top - sag * 4 * u * (1 - u);
    g.beginPath(); for (let u = 0; u <= 1.001; u += .05) g.lineTo(X(x - 190 + 312 * u), Y(y(u))); g.lineWidth = 1.6 * z; g.strokeStyle = INK; g.stroke();
    for (let i = 0; i < 25; i++) {
      const u = (i + .6) / 25.2, mine = r === 3 && i === 9, n = r * 25 + i, k = mine ? one : ease((key - (n * 61 % 100) / 100 * 1.3) / .7);
      if (k >= 1) continue; const p = x - 190 + 312 * u, q = y(u) - k * (mine ? 120 : 34);
      g.globalAlpha = mine ? 1 - cl((k - .8) * 5) : 1 - k; box(p - 3.9, q - 11, 7.8, 11, mine ? SUN : INK, 0); g.globalAlpha = 1;
    }
  }
  const spin = on(t, 44.2, .7) * (1 - on(t, 46.2, .6));           // the key
  if (spin > 0) { g.globalAlpha = spin; ball(x - 128, 118, 9, null, 5); pen(x - 119, 118, x - 94, 118, 5); pen(x - 98, 118, x - 98, 109, 5); pen(x - 106, 118, x - 106, 111, 5); if (t > 45.1) pen(x - 146, 134, x - 90, 102, 4 * on(t, 45.1, .2), SUN); g.globalAlpha = 1; }
}
function board(t) {
  const x = BOARD + 60, a = on(t, 54, .5);
  pen(x - 70, 0, x - 70, 70, 5); pen(x + 70, 0, x + 70, 70, 5); box(x - 122, 66, 244, 128);
  if (a < 1) {
    const ds = ["JUNE", "OCTOBER", "FEBRUARY", "JUNE"], p = cl((t - 50.9) / .95, 0, 3), i = Math.min(3, Math.floor(p)), f = i > 2 ? 0 : cl((p - i - .7) / .3);
    g.globalAlpha = 1 - a; words("NEW APP, OUT IN", x, 164, 18);
    const flip = (s, k) => { g.save(); g.translate(X(x), Y(110)); g.scale(1, k); g.font = `800 ${40 * z}px Anek, sans-serif`; g.textAlign = "center"; g.fillStyle = INK; g.fillText(s, 0, 14 * z); g.restore(); };
    flip(f < .5 ? ds[i] : ds[i + 1], Math.abs(1 - 2 * f)); g.globalAlpha = 1;
  }
  if (a > 0) [["Next release", 17], ["Later on", 4]].forEach(([s, n], r) => {   // of twenty dates, how many held
    g.globalAlpha = a; words(s, x - 106, 168 - r * 56, 16, INK, "left", 650);
    for (let i = 0; i < 20; i++) { const k = on(t, 54.4 + r * 1.1 + i * .045, .3); ball(x - 100 + i * 10.6, 149 - r * 56, 4, "#fff", 1.6); if (i < n && k) ball(x - 100 + i * 10.6, 149 - r * 56, 4.8 * k, SUN); }
    g.globalAlpha = 1;
  });
}
function site(t) {
  const x = SITE - 78, w = 34, h = 32; let n = 0;                 // twenty-nine rooms, eight finished
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) {
    if (r === 4 && c === 5) continue;
    const i = n++, k = i < 8 ? on(t, 66.6 + i * .16, .3) : 0;
    box(x + c * w, r * h, w, h, "#fff", 2.4); if (r > 1 || i > 7) pen(x + c * w, r * h, x + (c + 1) * w, (r + 1) * h, 1.2);
    if (i < 8) { box(x + c * w + 9, r * h + 8, w - 18, h - 16, k > 0 ? INK : "#fff", 2); if (k > 0) box(x + c * w, r * h, w, h, SUN, 2.4), box(x + c * w + 9, r * h + 8, w - 18, h - 16, "#fff", 2.4); }
  }
  const m = x + 6 * w + 34, j = 14 * Math.sin(t * .8);            // the crane
  pen(m - 7, 0, m - 7, 206, 3); pen(m + 7, 0, m + 7, 206, 3); for (let y = 0; y < 200; y += 20) pen(m - 7, y, m + 7, y + 20, 1.6);
  pen(m + 44, 206, m - 170, 206, 4); pen(m, 226, m - 150, 206, 2); pen(m, 226, m + 44, 206, 2); pen(m, 206, m, 226, 3); box(m + 26, 186, 20, 18, INK, 0);
  pen(m - 110 + j, 206, m - 110 + j, 188, 1.8); box(m - 122 + j, 174, 24, 14, "#fff", 2.4);
}

/* ---- one frame ---- */
function sun(t) {
  const far = tall ? [.14, .86] : [.5, .95], p = cl((t + 3) / 82), top = ground - H * (tall ? .37 : .64);
  let x = W * (far[0] + (far[1] - far[0]) * p), y = ground - Math.sin(Math.PI * cl(p * 1.02)) * (ground - top) + H * .02, r = Math.min(H * .062, W * .085) * (1 + .5 * on(t, 72, 8));
  const k = Math.pow(cl((t - 84.6) / 2.6), 2.2); r += k * Math.hypot(W, H) * 1.1;
  return [x, y, r, k];
}
function draw(t) {
  cam = along(LOOK, t); z = Z * along(ZOOM, t) * (tall ? along(NARROW, t) : 1);
  g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.lineJoin = "round"; g.lineCap = "butt"; g.textBaseline = "alphabetic";
  const [sx, sy, sr, over] = sun(t);
  g.save(); g.beginPath(); g.rect(0, 0, W, ground); g.clip();
  g.fillStyle = SUN; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill();
  const f = z * .9, slide = cam * .28 * Z;                         // far roofs drift slower than the street
  g.fillStyle = FAR; for (let i = -1; i < 60; i++) { const w = 83 * Z, l = i * 82 * Z - slide, h = (26 + (i * 73 + 11) % 52) * f; if (l < W && l + w > 0) g.fillRect(l, ground - h, w, h); }
  g.restore();
  g.fillStyle = INK; g.fillRect(0, ground - 1.5 * z, W, 3 * z);

  if (seen(0, 90)) house(0, on(t, 3.6, .7) * (1 - on(t, 6.4, .7)));
  [[190, 96], [330, 120], [1090, 110], [1190, 90], [2010, 116], [2890, 104], [2960, 88], [3650, 112], [4390, 118], [4640, 104], [5230, 100], [5340, 122]].forEach(([x, h]) => seen(x, 60) && tree(x, h));
  [480, 1000, 1860, 2700, 3560, 4500, 4800].forEach(x => seen(x, 40) && lamp(x));
  if (t > 10.8 && t < 16) ghostBus(t); if (seen(BUS, 200)) stop(t); if (seen(COURT, 260)) court(t); if (seen(SHOP, 260)) shop(t); if (seen(BOARD, 220)) board(t); if (seen(SITE, 260)) site(t); if (seen(HOME, 100)) house(HOME, on(t, 78, .6) * (1 - on(t, 80, .6)));

  const x = along(WALK, t), go = cl(Math.abs(along(WALK, t + .05) - along(WALK, t - .05)) / 6);
  const inside = 1 - on(t, 4.1, .4) + on(t, 79.1, .5);
  if (inside < 1) person(x, { c: SUN, step: x / 13, swing: go, bun: true, a: 1 - inside });
  if (over > 0) { g.fillStyle = SUN; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill(); }

  for (const [e, a, b] of lines) {
    const first = a === 0, k = Math.min(first ? 1 : cl((t - a) / .4), cl((b - t) / .3));
    e.style.opacity = k; e.style.visibility = k > 0 ? "visible" : "hidden"; e.style.transform = `translateY(${(1 - (first ? 1 : on(t, a, .5))) * 10}px)`;
  }
  tips.forEach((e, i) => e.style.opacity = on(t, 76.2 + i * .9, .4));
  $("#bar").style.visibility = t > 84.6 ? "hidden" : "visible";
}

/* ---- playing: the clock moves the scrollbar; touching the scrollbar takes over ---- */
const film = $("#film"), play = $("#play"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
let playing = false, last = 0, sent = -1, held = false, shown = -1;
const set = p => { playing = p; play.textContent = p ? "Pause" : "Play"; };
const place = () => scrollTo({ top: sent = Math.round(t * PX), behavior: "instant" });
function resize() {
  D = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D;
  tall = matchMedia("(max-width:600px), (max-width:1100px) and (orientation:portrait)").matches;
  ground = Math.round(H * (H < 480 ? .8 : .84)); Z = Math.min(H * (H < 480 ? .00135 : .00172), W / (tall ? 400 : 700)); draw(t);
}
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0), y = scrollY; last = now;
  if (playing && sent >= 0 && Math.abs(y - sent) > 3) set(false);
  if (playing) { if (!held) { t += dt; if (t >= END) { t = END; set(false); place(); $("#credits").scrollIntoView({ behavior: "smooth" }); } else place(); } }
  else { const to = cl(y / PX, 0, END); t = calm || Math.abs(to - t) > 12 ? to : t + (to - t) * Math.min(1, dt * 9); if (Math.abs(to - t) < .004) t = to; }
  if (Math.abs(t - shown) > 1e-4) { draw(t); shown = t; }
  requestAnimationFrame(frame);
}
const start = () => { if (t >= 84) t = 0; place(); set(true); };
play.onclick = () => playing ? set(false) : start();
$("#again").onclick = () => { t = 0; shown = -1; start(); };
$("#skip").onclick = () => { set(false); };
["wheel", "touchmove"].forEach(n => addEventListener(n, () => playing && set(false), { passive: true }));
$("#says").addEventListener("pointerover", e => held = e.pointerType === "mouse" && !!e.target.closest("a"));
$("#says").addEventListener("pointerout", () => held = false);
$("#says").addEventListener("focusin", e => held = e.target.matches(":focus-visible")); $("#says").addEventListener("focusout", () => held = false);
const marks = [0, 5.6, 10.8, 22.4, 35.8, 49, 61.8, 74.6];
addEventListener("keydown", e => {
  if (scrollY >= film.offsetHeight - 10 || e.target.closest("a,button") && e.key === " ") return;
  if (e.key === " ") { e.preventDefault(); playing ? set(false) : start(); }
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") { t = e.key === "ArrowRight" ? marks.find(m => m > t + .1) ?? 84.6 : [...marks].reverse().find(m => m < t - 1.2) ?? 0; place(); }
});
addEventListener("resize", resize); resize();
(document.fonts ? document.fonts.load("750 20px Anek") : Promise.resolve()).catch(() => {}).then(() => {
  t = cl(scrollY / PX, 0, END); draw(t); requestAnimationFrame(frame);
  if (!calm && scrollY < 10 && !location.hash) setTimeout(() => scrollY < 10 && start(), 300);
});
window.film = { at: v => { set(false); t = v; place(); draw(t); } };
})();
