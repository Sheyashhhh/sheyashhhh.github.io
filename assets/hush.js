// Every dot is a real record. Noise pushes dots off their place; quiet lets them return.
const $ = s => document.querySelector(s), cv = $("#dots"), g = cv.getContext("2d"), tip = $("#tip");
const rest = $("#rest"), still = matchMedia("(prefers-reduced-motion:reduce)");
const data = await fetch(new URL("../data.json", import.meta.url)).then(r => r.json());
await document.fonts.load('800 100px Anek', "Shreyash").catch(() => {});

const INK = "#141214", RED = "#d3160f";
const upright = matchMedia("(max-width:600px), (max-width:1100px) and (orientation:portrait)");   // same test as the stylesheet: picture above the words
let W, H, D, phone, tall, N, box;
let x, y, vx, vy, tx, ty, r, tr, col, on, seed;
let scene = "name", word = "", noise = 1, labels = [], hits = [], fig = "primes", grip = null, caret = null, here = $("#hello"), off = 0;

function resize() {
  D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; phone = upright.matches; tall = phone && W >= 600 && H >= 900;
  cv.width = W * D; cv.height = H * D;
  const n = phone ? 4200 : 6200;
  if (n !== N) {
    N = n;
    [x, y, vx, vy, tx, ty, r, tr, on, seed] = Array.from({ length: 10 }, () => new Float32Array(N));
    col = new Array(N).fill(INK);
    for (let i = 0; i < N; i++) { x[i] = Math.random() * W; y[i] = Math.random() * H; seed[i] = Math.random(); r[i] = 2; }
  }
  // Where the picture lives: right of the text, or above it on a phone.
  const gut = Math.max(20, Math.min(64, W * .04));
  box = phone ? { l: gut, t: 70, w: W - 2 * gut, h: H * (tall ? .45 : .33) } : { l: W * .47, t: H * .14, w: W * .49, h: H * .72 };
  lay();
}

/* ---- layouts: each gives every dot a home ---- */
const put = (i, X, Y, R, c = INK) => { tx[i] = X; ty[i] = Y; tr[i] = R; col[i] = c; on[i] = 1; };
function spare(from) { for (let i = from; i < N; i++) { tr[i] = 0; on[i] = 0; tx[i] = box.l + seed[i] * box.w; ty[i] = box.t + ((seed[i] * 97) % 1) * box.h; } }

function letters(lines, b, middle) {
  const c = document.createElement("canvas"), k = c.getContext("2d", { willReadFrequently: true });
  c.width = Math.max(1, b.w | 0); c.height = Math.max(1, b.h | 0);
  const font = s => { k.font = `800 ${s}px Anek, "Anek Deva", sans-serif`; k.fontStretch = "condensed"; };
  font(100);
  const widest = Math.max(...lines.map(t => k.measureText(t).width)), size = Math.min(c.width / widest * 97, c.height / lines.length * 1.06);
  if (middle) b = { ...b, t: b.t + (b.h - size * .92 * lines.length) / 2 };
  font(size); k.textBaseline = "alphabetic";
  lines.forEach((t, i) => k.fillText(t, 0, size * .8 + i * size * .92));
  const px = k.getImageData(0, 0, c.width, c.height).data;
  let area = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 128) area++;
  const step = Math.max(2, Math.sqrt(area / (N * .97))); let i = 0;
  for (let Y = step / 2, row = 0; Y < c.height; Y += step, row++) for (let X = (row % 2) * step / 2; X < c.width; X += step)
    if (i < N && px[((Y | 0) * c.width + (X | 0)) * 4 + 3] > 128) put(i++, b.l + X, b.t + Y, step * .46);
  spare(i);
  const last = lines.length - 1, end = k.measureText(lines[last]).width;
  caret = { X: b.l + end + size * .05, T: b.t + last * size * .92 + size * .12, B: b.t + last * size * .92 + size * .8, step, wide: Math.max(2, Math.round(size * .05 / step)) };
}

const words = () => here.querySelector("div").getBoundingClientRect().top - here.getBoundingClientRect().top;   // where this section's text starts
const LAY = {
  name() {
    const w = W - 2 * Math.max(20, Math.min(64, W * .04)), t = H < 480 ? 52 : phone ? 90 : 70, b = { l: (W - w) / 2, t, w, h: Math.max(60, words() - t - 28) };
    letters(["Shreyash", "Mundhe"], b, phone);
  },
  about() { FIG[fig](); },
  word() {                                                      // fill the space above the text, tails of y and g included
    const l = Math.max(20, Math.min(64, W * .04)), t = H < 480 ? 56 : 80, h = Math.min(H * .52, (words() - t - 24) / 1.14), say = [word.trim() || "say hi"];
    const b = h < 60 && !phone ? { l: W * .54, t, w: W * .42, h: H * .55 } : { l, t, w: W - 2 * l, h: Math.max(60, h) };   // no room above: go beside it
    letters(say, b); Object.assign($("#word").style, { left: b.l + "px", top: b.t + "px", width: b.w + "px", height: b.h + "px" });   // the real, see-through text box lies over the word
  },
  court() {                                                     // 1,000 cases, stacked by the year they ended
    const o = spot.open, ends = [1, 2, 3, 4].map(k => Math.round(o[k * 4 - 4]) - Math.round(o[k * 4])), piles = [...ends, Math.round(o[16])];
    const names = phone ? ["Year 1", "Year 2", "Year 3", "Year 4", "Still open"] : ["In year 1", "Year 2", "Year 3", "Year 4", "Still open"];
    const w = box.w / 5, base = box.t + box.h - 46, room = box.h - 90, across = Math.ceil(Math.sqrt(Math.max(560, ...piles) * w * .84 / room)), s = Math.min(w * .84 / across, room / Math.ceil(Math.max(560, ...piles) / across)); let i = 0;
    piles.forEach((n, b) => {
      const l = box.l + b * w;
      for (let q = 0; q < n && i < N; q++) put(i++, l + (q % across + .5) * s, base - (Math.floor(q / across) + .5) * s, s * .4, b === 4 ? INK : "#0c6340");
      labels.push([names[b], l, base + 22, 700], [n.toLocaleString("en-IN"), l, base + 43, 450]);
    });
    labels.push(["When 1,000 cases ended", box.l, box.t + 6, 700]);
    spare(i);
  },
  gone() {                                                      // one made-up customer: every copy of their details, place by place
    const now = data.gone[way] || data.gone.before, was = data.gone.before, edge = phone ? 82 : 122, h = (box.h - 40) / 7;
    const across = Math.ceil(Math.max(...was) / 2) || 1, s = Math.min((box.w - edge) / across, h * .42); let i = 0;
    PLACES.forEach((name, p) => {
      const Y = box.t + 36 + p * h;
      for (let q = 0; q < Math.max(was[p], now[p]); q++) {
        const X = box.l + edge + (Math.floor(q / 2) + .5) * s, y = Y + (q % 2 + .5) * s;
        put(i++, X, y, s * (q < now[p] ? .42 : .1), q < now[p] && way ? RED : INK);
      }
      labels.push([name, box.l, Y + s + 5, 700]);
    });
    labels.push([`Where ${data.gone.name.split(" ")[0]}'s details are`, box.l, box.t + 6, 700]);
    spare(i);
  },
  wait() {                                                      // 128 promised releases: a block still waiting, and a pile for each release they came in
    const n = data.wait.dots.length, w = box.w / 13, base = box.t + box.h - 46, room = box.h - 100, a = phone ? 26 : 19;
    const s = Math.min(box.w / a, room * .5 / Math.ceil(n / a)), q = Math.min(w * .9 / 3, room * .42 / 8), high = new Array(13).fill(0);
    data.wait.dots.forEach(([to, real], i) => {
      const late = real && Math.max(0, real - to), out = real && late <= later, k = out ? high[late]++ : i;
      const X = out ? box.l + late * w + (k % 3 + .5) * q : box.l + (k % a + .5) * s, Y = out ? base - (Math.floor(k / 3) + .5) * q : box.t + 22 + (Math.floor(k / a) + .5) * s;
      put(i, X, Y, (out ? q : s) * .42, out ? INK : RED); hits.push([X, Y, `Promised for 1.${to}, ${real ? "came in 1." + real : "still not finished"}`]);
    });
    [["On time", 0], ["+3", 3], ["+6", 6], ["+9", 9], ["+12", 12]].forEach(([t, b]) => labels.push([t, box.l + b * w, base + 22, 700]));
    labels.push(["Releases late, about four months each", box.l, base + 43, 450], ["Promised, still waiting", box.l, box.t + 6, 700]);
    spare(n);
  },
};
/* ---- pictures of things I like ---- */
const caption = (a, b) => labels.push([a, box.l, box.t + box.h - 20, 700], [b, box.l, box.t + box.h + 3, 450]);
const luck = Float32Array.from({ length: 6200 }, () => { let s = -6; for (let k = 0; k < 12; k++) s += Math.random(); return s; });
const FIG = {
  primes() {                                                    // Ulam's spiral: count outwards from the middle
    const side = Math.floor(Math.sqrt(N)) - (Math.floor(Math.sqrt(N)) % 2 ? 0 : 1), n = side * side, h = box.h - 50, s = Math.min(box.w, h) / side;
    const no = new Uint8Array(n + 1); no[1] = 1; for (let a = 2; a * a <= n; a++) if (!no[a]) for (let b = a * a; b <= n; b += a) no[b] = 1;
    let X = 0, Y = 0, dx = 1, dy = 0, run = 1, left = 1, turns = 0;
    for (let v = 1; v <= n; v++) {
      put(v - 1, box.l + box.w / 2 + X * s, box.t + h / 2 + Y * s, s * (no[v] ? .13 : .47), INK);
      X += dx; Y += dy; if (!--left) { [dx, dy] = [dy, -dx]; if (++turns % 2 === 0) run++; left = run; }
    }
    spare(n); caption("Counting outwards in a spiral", "Big dots are primes. See the diagonals?");
  },
  rule() {                                                      // Rule 90: a cell is on when exactly one of the two above it is
    const rows = phone ? 64 : 128, h = box.h - 50, s = Math.min(box.w / (2 * rows), h / rows); let row = [1], i = 0;
    for (let q = 0; q < rows; q++) {
      row.forEach((on, k) => { if (on) put(i++, box.l + box.w / 2 + (2 * k - q) * s, box.t + h - (rows - q - .5) * s, s * .86); });
      row = Array.from({ length: q + 2 }, (_, k) => (row[k - 1] || 0) ^ (row[k] || 0));
    }
    spare(i); caption("Draw a dot if exactly one above it is a dot", "Keep going and you get this.");
  },
  bell() {
    const bins = phone ? 25 : 33, w = box.w / bins, h = box.h - 50, count = new Array(bins).fill(0), at = [];
    for (let i = 0; i < N; i++) { const b = Math.max(0, Math.min(bins - 1, Math.floor((luck[i] + 3.4) / 6.8 * bins))); at.push([b, count[b]++]); }
    const most = Math.max(...count), cols = Math.max(2, Math.round(w * .9 / Math.sqrt(w * .9 * h / most))), s = Math.min(w * .9 / cols, h / Math.ceil(most / cols));
    at.forEach(([b, q], i) => put(i, box.l + b * w + (q % cols + .5) * s, box.t + h - (Math.floor(q / cols) + .5) * s, s * .42));
    caption(`${N.toLocaleString("en-IN")} random numbers`, "One tells you nothing. A lot of them look like this.");
  },
};
document.querySelectorAll("[data-fig]").forEach(b => {
  const show = () => { if (fig === b.dataset.fig) return; fig = b.dataset.fig; document.querySelectorAll("[data-fig]").forEach(o => o.setAttribute("aria-pressed", o === b)); if (scene === "about") go("about"); };
  b.onclick = b.onfocus = show; b.onpointerenter = e => e.pointerType === "mouse" && show();
});

/* ---- forget me: what each way of deleting leaves behind, from the project's results file ---- */
let way = "", morning;
const PLACES = ["Shop app", "Change log", "Warehouse", "Reports", "Sent files", "Error log", "Backup"];
function erase(to) {
  way = to; clearTimeout(morning);
  const sum = k => data.gone[k].reduce((a, b) => a + b, 0), b = document.createElement("b"), first = data.gone.name.split(" ")[0], all = sum("before");
  document.querySelectorAll("[data-way]").forEach(o => o.setAttribute("aria-pressed", o.dataset.way === way.replace("next_morning", "tables")));
  b.textContent = !way ? `${all} copies.` : way === "mine" ? "None left to read." : way === "next_morning" ? `Next morning: ${sum(way)}.` : `${sum(way)} of ${all} still there.`;
  $("#left").replaceChildren(b, { "": " Pick a way to delete them.", button: " The profile is gone. The copies aren't.", tables: " Logs, backups and the files underneath still have them.",
    next_morning: " The nightly update read the old log and put them back.", mine: ` Every copy was locked with ${first}'s own key. India's new rules want details kept for a year, so the key is locked away first, then destroyed.` }[way]);
  if (scene === "gone") { if (!still.matches) noise = Math.max(noise, .35); lay(); }
  if (way === "tables") morning = setTimeout(() => erase("next_morning"), 4500);
}
$("#who").textContent = data.gone.name.split(" ")[0];
document.querySelectorAll("[data-way]").forEach(b => b.onclick = () => erase(b.dataset.way)); erase("");

/* ---- the moving deadline: drag time forward, one release at a time ---- */
let later = 0, clock;
function pass(n) {
  later = n; $("#later").value = n; const b = document.createElement("b"), all = data.wait.dots, out = all.filter(([to, real]) => real && real - to <= n).length, young = all.filter(([to, real]) => !real && data.wait.now - to < n).length;
  const years = Math.floor(n / 3), months = n % 3 * 4, long = [years && `${years} year${years > 1 ? "s" : ""}`, months && `${months} months`].filter(Boolean).join(" and ");
  b.textContent = n ? `${out} of ${all.length} are out.` : `${out} of ${all.length} came on time.`;
  $("#out").replaceChildren(b, n ? ` That's ${n} release${n > 1 ? "s" : ""} late, or about ${long}.${young ? ` (${young} of the red ones are too new to have waited that long.)` : ""}` : " The red ones didn't.");
  if (scene === "wait") lay();
}
$("#later").oninput = e => { clearTimeout(clock); clock = -1; $("#out").setAttribute("aria-live", "polite"); pass(+e.target.value); };
const play = () => { if (later < 12 && clock !== -1) { pass(later + 1); clock = setTimeout(play, 750); } };   // plays once by itself; touching the slider takes over
pass(still.matches ? 3 : 0);

/* ---- settle or sue: the same sum as worth() in the project's analyse.py ---- */
const INDIA = { state: "", name: "All of India", open: data.court.india[0], tail: data.court.india[1] };
let spot = INDIA;
const towns = data.court.places.map(([state, name, open, tail]) => ({ state, name, open, tail }));
function worth({ open, tail }, amount, chance, rate = .15, start = 20000, yearly = 15000) {
  let paid = 0, years = 0;
  for (let k = 0; k < 16; k++) { const d = Math.exp(-rate * (k + .5) / 4); paid += (open[k] - open[k + 1]) / 1000 * d; years += open[k] / 1000 * d; }
  const later = Math.exp(-rate * 4) * open[16] / 1000 * Math.exp(-rate / 8) / (1 - (1 - tail) * Math.exp(-rate / 4));
  return Math.max(0, chance * (paid + tail * later) - (start + yearly * (years + later) / 4) / amount);
}
function judge() {
  const amount = +$("#cheque").value.replace(/\D/g, ""), chance = +$("#chance").value / 100, out = $("#floor");
  $("#chance").previousElementSibling.value = Math.round(chance * 100) + "%";
  if (!amount) { out.textContent = "Type the amount on the cheque."; return; }
  const v = worth(spot, amount, chance), rs = Math.round(v * amount / 1000) * 1000, b = document.createElement("b");
  b.textContent = rs ? `Take anything above ₹${rs.toLocaleString("en-IN")}.` : "Take whatever they offer.";
  out.replaceChildren(b, rs ? ` That's ${Math.round(v * 100)}% of the cheque. ` : " A lawyer would cost more than you'd get back. ",
    `${spot === INDIA ? "Across India" : "In " + spot.name}, ${Math.round(spot.open[8] / 10)}% of cases were still open after two years.`);
}
{
  const menu = $("#place"), groups = {}; menu.add(new Option(INDIA.name, -1));
  towns.forEach((t, i) => { if (!groups[t.state]) { groups[t.state] = document.createElement("optgroup"); groups[t.state].label = t.state; menu.append(groups[t.state]); } groups[t.state].append(new Option(t.name, i)); });
  menu.onchange = () => { spot = towns[menu.value] || INDIA; judge(); if (scene === "court") lay(); };
  $("#chance").oninput = judge;
  $("#cheque").oninput = e => { const n = e.target.value.replace(/\D/g, "").slice(0, 10); e.target.value = n && (+n).toLocaleString("en-IN"); judge(); };
  $("#court").onsubmit = e => e.preventDefault(); judge();
}

function lay() { labels = []; hits = []; caret = null; LAY[scene](); if (still.matches) { x.set(tx); y.set(ty); r.set(tr); noise = 0; } }

/* ---- the two small pictures in the list ---- */
for (const [name, [done, all]] of Object.entries(data.ipo)) {
  const row = document.createElement("i"); row.setAttribute("aria-hidden", "true");
  for (let k = 0; k < all; k++) { const dot = document.createElement("span"); dot.style.setProperty("--n", k); if (k < done) dot.className = "full"; row.append(dot); }
  $("#bars").append(`${name}: ${done} of ${all}`, row);
}
{
  const road = $("#road"), make = (tag, set, to = road) => { const e = document.createElementNS(road.namespaceURI, tag); for (const k in set) e.setAttribute(k, set[k]); to.append(e); return e; };
  make("path", { d: "M0 46H420", stroke: INK, "stroke-width": 3 });
  for (let k = 0; k < 5; k++) {                                   // the third bus is on the timetable and never comes
    const spot = make("g", { transform: `translate(${350 - k * 84} 0)` }), bus = make("g", { class: "drive", style: `--n:${k}` }, spot), look = $("#bus").getAttribute("d");
    const body = make("path", { d: look, fill: INK, "fill-rule": "evenodd", class: k === 2 ? "was" : "" }, bus);
    for (const X of [14, 50]) make("circle", { cx: X, cy: 38, r: 4.5, fill: INK }, k === 2 ? make("g", { class: "was" }, bus) : bus);
    if (k === 2) make("path", { d: "M6 7H56Q61 7 61 12V41H1V12Q1 7 6 7Z", class: "gone" }, bus);
  }
  const watch = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.replace("wait", "play"); watch.unobserve(e.target); } }), { threshold: .9 });
  for (const art of [$("#bars"), road]) {
    art.classList.add("wait"); watch.observe(art);
    art.closest("li").addEventListener("pointerenter", e => { if (e.pointerType !== "mouse" || !art.classList.contains("play") || art.getAnimations({ subtree: true }).some(a => a.playState === "running")) return; art.classList.remove("play"); art.getBoundingClientRect(); art.classList.add("play"); });
  }
}

/* ---- noise comes from you ---- */
let px = -1, py = -1, pt = 0;
addEventListener("pointermove", e => {
  off = here.getBoundingClientRect().top;
  const now = performance.now(), dt = Math.max(8, now - pt);
  if (px >= 0 && e.pointerType === "mouse" && !still.matches) {
    const speed = Math.hypot(e.clientX - px, e.clientY - py) / dt;      // px per ms
    if (speed > 2.6) noise = Math.min(1, noise + (speed - 2.6) * .05);  // an ordinary reach for a link stays quiet
  }
  px = e.clientX; py = e.clientY; pt = now; hover();
}, { passive: true });
function hover() {
  let best = null, near = 14;
  if (noise < .1) for (const h of hits) { const d = Math.hypot(h[0] - px, h[1] + off - py); if (d < near) { near = d; best = h; } }
  tip.hidden = !best;
  if (best) { tip.textContent = best[2]; tip.style.transform = `translate(${Math.min(px + 16, W - 210)}px,${py + 18}px)`; }
}
addEventListener("pointerdown", e => {
  px = e.clientX; py = e.clientY; hover();
  if (e.pointerType === "touch" && !e.target.closest("a,button,input,label,select") && tip.hidden && !still.matches) noise = Math.min(1, noise + .6);
});

/* ---- the dots stir round the pointer, so you can tell they're loose. Once, if nobody has touched anything, a ripple crosses the name by itself ---- */
let near = false, touched = false, ripple = 0;
for (const t of ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"]) addEventListener(t, e => { touched = true; if (e.pointerType) near = e.pointerType === "mouse"; }, { passive: true });
document.documentElement.addEventListener("pointerleave", () => near = false);
setTimeout(() => { if (!touched && scene === "name" && !still.matches && scrollY < 9) ripple = performance.now(); }, 2600);
function stir() {                                               // where the stirring happens, and how wide
  if (still.matches || !toy() || grip) return null;
  const wide = Math.max(70, Math.min(130, W * .09));
  if (near) return [px, py - off, wide];
  const t = (performance.now() - ripple) / 1900; if (!ripple || t > 1 || scene !== "name" || !caret) return null;
  return [caret.X * 1.15 * t, (caret.T + caret.B) / 2 - (caret.B - caret.T) * .65 + Math.sin(t * 6.3) * (caret.B - caret.T) * .6, wide];
}

/* ---- hold to swirl, let go and they fly home ---- */
const toy = () => scene === "name" || scene === "word";
addEventListener("pointerdown", e => {
  if (!toy() || still.matches || e.button || e.target.closest(e.pointerType === "mouse" ? "a,button,p" : "a,button,p,input")) return;
  grip = { since: performance.now(), wait: e.pointerType === "mouse" ? 90 : 220 }; document.body.classList.add("held");
});
const drop = () => { if (grip && performance.now() - grip.since > grip.wait) noise = Math.max(noise, .3); grip = null; document.body.classList.remove("held"); };
for (const t of ["pointerup", "pointercancel", "blur"]) addEventListener(t, drop);

/* ---- type anywhere ---- */
let back;
const spell = t => {                                            // an empty word gives the name back
  word = t; const end = here.id === "bye"; if (end) $("#word").value = t;
  clearTimeout(back); go(t || end ? "word" : "name");
  if (t && !end) back = setTimeout(() => spell(""), 9000);
};
addEventListener("keydown", e => {
  if (e.target.matches("input,select") || e.ctrlKey || e.metaKey || e.altKey || !["name", "word"].includes(scene)) return;
  if (e.key === "Escape" && word) return spell("");
  if (e.key === "Backspace" && word) { e.preventDefault(); return spell(word.slice(0, -1)); }
  if (e.key === " " && word && !e.target.matches("a,button")) { e.preventDefault(); return spell((word + " ").slice(0, 12)); }
  if (/^[\p{L}\p{N}!?]$/u.test(e.key)) spell((word + e.key).slice(0, 12));
});
$("#word").oninput = e => { word = e.target.value; lay(); };

/* ---- mail: a computer may have no mail app, so open Gmail with my address filled in. Phones do have one. ---- */
if (matchMedia("(hover:hover)").matches) document.querySelectorAll(".mailto").forEach(a => {
  a.href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + a.getAttribute("href").slice(7); a.target = "_blank"; a.rel = "noopener";
});

/* ---- the microphone: talking shakes the dots, going quiet or saying shh settles them. Sound stays in this tab ---- */
let ear = null;
$("#mic").onclick = async e => {
  const b = e.currentTarget, tell = (t, on) => { b.setAttribute("aria-label", t); b.setAttribute("aria-pressed", on); };
  if (ear) { ear.stream.getTracks().forEach(t => t.stop()); ear.ctx.close(); ear = null; tell("Shush it with your voice", false); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { noiseSuppression: false, autoGainControl: false } });
    const ctx = new AudioContext(), an = ctx.createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(stream).connect(an);
    ear = { stream, ctx, an, bins: new Uint8Array(an.frequencyBinCount), calm: 0 }; tell("Listening. Press to stop", true); if (!still.matches) noise = 1;
  } catch { b.disabled = true; tell("No microphone here", false); }
};
function listen() {
  ear.an.getByteFrequencyData(ear.bins);
  const hz = ear.ctx.sampleRate / 1024, band = (a, b) => { let s = 0, n = 0; for (let i = a / hz | 0; i < b / hz && i < ear.bins.length; i++, n++) s += ear.bins[i]; return s / n; };
  const hiss = band(2500, 8000), voice = band(120, 900);               // "shh" is all hiss, talking is mostly low
  if (hiss > 45 && hiss > voice * .8) ear.calm = 1.5;
  ear.calm = Math.max(0, ear.calm - 1 / 60);
  const loud = ear.calm ? 0 : Math.max(0, Math.min(1, (voice - 70) / 90));
  noise += (loud - noise) * (loud > noise ? .2 : ear.calm ? .1 : .03);
}

/* ---- draw ---- */
function go(name) { scene = name; if (!still.matches && name !== "word") noise = Math.max(noise, .45); lay(); tip.hidden = true; }
const text = document.querySelectorAll("#hello .top a, #mic, #hello > div, #bye p, section[data-scene]:not(#hello, #bye) > div");
const canType = matchMedia("(hover:hover)");
let gap = 0, was = scrollY;
function hush() {                                               // where the words on screen are, in the picture's own coordinates
  gap = Math.max(40, Math.min(120, Math.abs(scrollY - was) * 1.5), gap * .8); was = scrollY;   // the page can move before the dots are redrawn, so flying dots keep further away while scrolling
  return Array.from(text, t => t.getBoundingClientRect()).filter(q => q.bottom > 0 && q.top < H).map(q => [q.left - 6, q.top - off - 6, q.right + 6, q.bottom - off + 6]);
}
function frame() {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  const q = rest.getBoundingClientRect(); if (q.top <= 0 && q.bottom >= H) return;   // nothing to see behind it
  off = here.getBoundingClientRect().top;                                             // the picture belongs to its section and scrolls with it
  if (ear) listen(); else noise *= .965;
  if (noise < .004) noise = 0;
  g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.translate(0, off);
  const pull = .055 * (1 - noise) + .002, shake = noise * noise * 5.2, paths = new Map(), quiet = hush();
  const spin = grip && performance.now() - grip.since > grip.wait, wide = Math.min(W, H) * .4, time = performance.now() / 1000;
  const round = stir();
  for (let i = 0; i < N; i++) {
    if (still.matches) { x[i] = tx[i]; y[i] = ty[i]; vx[i] = vy[i] = 0; }
    else if (spin && on[i]) {                                     // three arms winding out from the pointer, loose at the edges
      const q = seed[i], loose = (q * 7919) % 1 - .5, ring = 10 + wide * q ** .8, a = (i % 3) * 2.0944 + q * 4.6 + loose * Math.abs(loose) * 3.2 - time * 2.4;
      vx[i] = (vx[i] + (px + Math.cos(a) * ring - x[i]) * .03) * .8; vy[i] = (vy[i] + (py - off + Math.sin(a) * ring - y[i]) * .03) * .8;
      x[i] += vx[i]; y[i] += vy[i];
    }
    else {
      if (round && on[i]) {
        const X = x[i] - round[0], Y = y[i] - round[1], d = Math.hypot(X, Y) || 1;
        if (d < round[2]) { const f = 1 - d / round[2]; vx[i] += (X * 1.1 - Y * 1.7) / d * f; vy[i] += (Y * 1.1 + X * 1.7) / d * f; }
      }
      vx[i] = (vx[i] + (tx[i] - x[i]) * pull + (Math.random() - .5) * shake) * .8;
      vy[i] = (vy[i] + (ty[i] - y[i]) * pull + (Math.random() - .5) * shake) * .8;
      x[i] += vx[i]; y[i] += vy[i];
    }
    const want = on[i] ? tr[i] : noise > .15 ? 1.4 : 0;
    r[i] += (want - r[i]) * .12;
    const far = !on[i] || Math.abs(x[i] - tx[i]) + Math.abs(y[i] - ty[i]) > 8 ? gap : 0;
    for (const [L, T, R, B] of quiet) if (x[i] > L && x[i] < R && y[i] > T - far && y[i] < B + far) r[i] = 0;   // never on top of the words; it grows back once past them
    if (r[i] < .25) continue;
    let p = paths.get(col[i]); if (!p) paths.set(col[i], p = new Path2D());
    p.moveTo(x[i] + r[i], y[i]); p.arc(x[i], y[i], r[i], 0, 6.2832);
  }
  for (const [c, p] of paths) { g.fillStyle = c; g.fill(p); }
  if (caret && !spin && noise < .12 && (scene === "word" || canType.matches) && (still.matches || performance.now() % 1060 < 560)) {   // a blinking cursor, made of dots
    g.fillStyle = INK; g.beginPath(); const { X, T, B, step, wide } = caret;
    for (let Y = T; Y < B; Y += step) for (let q = 0; q < wide; q++) { g.moveTo(X + q * step + step * .46, Y); g.arc(X + q * step, Y, step * .46, 0, 6.2832); }
    g.fill();
  }
  if (labels.length && noise < .3) {
    g.globalAlpha = 1 - noise / .3; g.fillStyle = INK;
    for (const [t, X, Y, wt, al] of labels) { g.font = `${wt} ${phone && !tall ? 14 : 18}px Anek, sans-serif`; g.textAlign = al || "left"; g.fillText(t, X, Y); }
    g.globalAlpha = 1;
  }
}

const seen = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  document.body.style.setProperty("--bg", e.target.dataset.bg);
  if (!e.target.dataset.scene) return;
  if (here !== e.target) {
    const jump = here.getBoundingClientRect().top - e.target.getBoundingClientRect().top;
    for (let i = 0; i < N; i++)
      if (phone) { x[i] = box.l + Math.random() * box.w; y[i] = box.t + Math.random() * box.h; vx[i] = vy[i] = r[i] = 0; }   // start as noise inside the new picture, never fly over the words
      else y[i] += jump;                                                                                                       // same spot on screen, new section
    here = e.target; drop(); word = ""; clearTimeout(back); $("#word").value = "";
    if (scene === "word") scene = "";
    if (here.id === "deadline" && !clock && !still.matches) clock = setTimeout(play, 1800);
  }
  if (scene !== e.target.dataset.scene) go(e.target.dataset.scene);
}), { rootMargin: "-49% 0px -50% 0px" });
resize(); addEventListener("resize", resize); still.addEventListener("change", lay);
document.querySelectorAll("[data-bg]").forEach(s => seen.observe(s));
frame();
