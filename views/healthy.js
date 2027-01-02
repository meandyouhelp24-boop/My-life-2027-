import { h, cover, toast, localToday } from "../ui.js";
import { SECTIONS } from "../sections.js";

const KEY = "ml-health-2027";
let store;
try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { store = {}; }
store.goals = Object.assign({ water: 8, steps: 8000, sleep: 8 }, store.goals);
store.days = store.days || {};
const save = () => localStorage.setItem(KEY, JSON.stringify(store));
const rec = d => (store.days[d] = store.days[d] || { water: 0, steps: 0, sleep: 0, food: [] });

const FOODS = [["fresh-orange-carrot-transparent.png", "Vegetables"], ["red-apple-transparent.png", "Fruit"], ["fried-chicken-drumstick-transparent.png", "Protein"], ["bread-roll-transparent.png", "Wholegrains"], ["plastic-water-bottle-transparent.png", "Water, not fizzy"], ["🥜", "Healthy fats"], ["classic-cheeseburger-transparent.png", "No junk food"]];
const pic = e => e.endsWith(".png") ? h("img", { src: e, alt: "", class: "himg" }) : h("span", null, e);
const DAY = 86400000;
const utc = s => Date.parse(s + "T00:00:00Z");
const iso = ms => new Date(ms).toISOString().slice(0, 10);
const zone = p => p >= 1 ? ["Great", "#7CF2B0"] : p >= 0.7 ? ["Good", "#B8F27C"] : p >= 0.4 ? ["Fair", "#FFD36B"] : ["Poor", "#FF8FA3"];
const svg = html => { const d = h("div"); d.innerHTML = html; return d; };

let ac;
function tone(freq, start, len, type, vol) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime + start;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq[0], t);
    o.frequency.exponentialRampToValueAtTime(freq[1], t + len * 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + len + 0.02);
  } catch (e) {}
}
const play = (file, fallback) => {
  try { const a = new Audio(file); a.play().catch(fallback); } catch (e) { fallback(); }
};
const gulp = () => play("mixkit-water-splash-1311.wav", () => { tone([380, 1100], 0, 0.22); tone([420, 1200], 0.13, 0.22); tone([700, 260], 0.28, 0.25); });
const drain = () => play("mixkit-water-splash-1311.wav", () => tone([700, 250], 0, 0.25));
const tick = () => play("freesound_community-pop-39222.mp3", () => tone([600, 900], 0, 0.12, "triangle", 0.25));
const cheer = () => play("mixkit-achievement-bell-600.wav", () => [523, 659, 784, 1047].forEach((f, i) => tone([f, f], i * 0.13, 0.3, "triangle", 0.3)));

function addStyle() {
  if (document.getElementById("hl-style")) return;
  const st = document.createElement("style");
  st.id = "hl-style";
  st.textContent = ".hl .hcard{border-radius:28px;padding:18px 16px;margin:14px 0;color:#fff;background:linear-gradient(145deg,rgba(150,40,110,.94),rgba(80,25,95,.94));border:2px solid rgba(255,255,255,.35);box-shadow:0 8px 0 rgba(0,0,0,.15),0 14px 24px rgba(0,0,0,.2)}" +
    ".hl .hcard h2{color:#fff;margin:0 0 6px;font-size:1.35rem}" +
    ".hl .hbig{text-align:center;font-size:1.05rem;margin:6px 0}" +
    ".hl .hrow{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin:10px 0}" +
    ".hl .hbtn{background:rgba(255,255,255,.22);color:#fff;border:1px solid rgba(255,255,255,.55);border-radius:999px;padding:12px 18px;font-weight:700;font-size:1rem}" +
    ".hl .hbtn.small{padding:6px 14px}" +
    ".hl .hbtn.main{background:#fff;color:#8A1F66}" +
    ".hl input{background:rgba(255,255,255,.9);color:#4A1535;border:2px solid #fff;border-radius:14px;padding:10px 12px;font-size:1.1rem;width:170px;text-align:center}" +
    ".hl .hgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:10px 0}" +
    ".hl .htile{background:rgba(255,255,255,.16);color:#fff;border:2px solid rgba(255,255,255,.4);border-radius:20px;padding:12px 6px;font-weight:700}" +
    ".hl .htile span{display:block;font-size:2.2rem;line-height:1.2}" +
    ".hl .htile.on{background:#fff;color:#8A1F66;transform:scale(1.04)}" +
    ".hl .hstat{display:flex;justify-content:space-around;text-align:center;margin-top:8px}" +
    ".hl .hstat b{display:block;font-size:1.5rem}" +
    ".hl .himg{width:64px;height:64px;object-fit:contain;display:block;margin:0 auto 4px;filter:drop-shadow(0 4px 4px rgba(0,0,0,.3))}";
  document.head.append(st);
}

function gauge(pct, color, big, small) {
  const p = Math.max(0, Math.min(1, pct)), L = Math.PI * 80;
  return "<svg viewBox='0 0 200 125' width='100%' style='max-width:320px;display:block;margin:auto'>" +
    "<path d='M20 100 A80 80 0 0 1 180 100' fill='none' stroke='rgba(255,255,255,.3)' stroke-width='16' stroke-linecap='round'/>" +
    "<path d='M20 100 A80 80 0 0 1 180 100' fill='none' stroke='" + color + "' stroke-width='16' stroke-linecap='round' stroke-dasharray='" + (p * L) + " " + L + "'/>" +
    "<text x='100' y='92' text-anchor='middle' font-size='30' font-weight='700' fill='#fff'>" + big + "</text>" +
    "<text x='100' y='114' text-anchor='middle' font-size='11' fill='#fff'>" + small + "</text></svg>";
}

function glass(pct) {
  const p = Math.max(0, Math.min(1, pct)), y = (165 - p * 150).toFixed(1);
  return "<svg viewBox='0 0 120 175' width='190' style='display:block;margin:auto'>" +
    "<defs><clipPath id='gc'><path d='M20 15 H100 L92 158 Q91 166 84 166 H36 Q29 166 28 158 Z'/></clipPath></defs>" +
    "<g clip-path='url(#gc)'><rect x='0' y='0' width='120' height='175' fill='rgba(255,255,255,.12)'/>" +
    "<path d='M0 0 Q20 -8 40 0 T80 0 T120 0 T160 0 T200 0 V200 H0 Z' fill='#7FC8FF' transform='translate(0," + y + ")'>" +
    "<animateTransform attributeName='transform' type='translate' values='0 " + y + ";-40 " + y + "' dur='2s' repeatCount='indefinite'/></path></g>" +
    "<path d='M20 15 H100 L92 158 Q91 166 84 166 H36 Q29 166 28 158 Z' fill='none' stroke='#fff' stroke-width='3'/></svg>";
}

function bars(vals, goal, color) {
  const max = Math.max(goal, ...vals.map(v => v.v), 1), gy = 70 - Math.round(60 * goal / max);
  let s = "<svg viewBox='0 0 210 92' width='100%'>";
  vals.forEach((o, i) => {
    const hg = Math.max(2, Math.round(60 * o.v / max));
    s += "<rect x='" + (i * 30 + 6) + "' y='" + (70 - hg) + "' width='18' height='" + hg + "' rx='6' fill='" + (o.v >= goal ? "#7CF2B0" : color) + "' opacity='" + (o.now ? 1 : 0.75) + "'/>" +
      "<text x='" + (i * 30 + 15) + "' y='86' text-anchor='middle' font-size='9' fill='#fff'>" + o.l + "</text>";
  });
  return s + "<line x1='0' x2='210' y1='" + gy + "' y2='" + gy + "' stroke='#fff' stroke-dasharray='3 3' opacity='.55'/></svg>";
}

export async function healthyView(root) {
  const s = SECTIONS.healthy;
  const today = localToday();
  const body = h("div", { class: "pad hl" });
  addStyle();

  function draw() {
    const d = rec(today), g = store.goals;
    const pw = d.water / g.water, ps = d.steps / g.steps, pz = d.sleep / g.sleep, pf = d.food.length / FOODS.length;
    const all = (Math.min(pw, 1) + Math.min(ps, 1) + Math.min(pz, 1) + Math.min(pf, 1)) / 4;
    const refresh = () => { save(); draw(); };
    const btn = (label, fn, cls) => h("button", { type: "button", class: "hbtn " + (cls || ""), onclick: fn }, label);
    const goalCtl = (key, step, min, fmt) => h("div", { class: "hrow" },
      h("span", null, "Goal: " + fmt(g[key])),
      btn("\u2212", () => { g[key] = Math.max(min, +(g[key] - step).toFixed(1)); refresh(); }, "small"),
      btn("+", () => { g[key] = +(g[key] + step).toFixed(1); refresh(); }, "small"));
    const addWater = n => {
      const before = d.water;
      d.water += n;
      gulp();
      if (before < g.water && d.water >= g.water) { setTimeout(cheer, 500); toast("Water goal reached!"); }
      refresh();
    };

    const week = [];
    for (let i = 6; i >= 0; i--) {
      const k = iso(utc(today) - i * DAY), r = store.days[k] || { water: 0, steps: 0, sleep: 0, food: [] };
      week.push({ l: ["S", "M", "T", "W", "T", "F", "S"][new Date(utc(k)).getUTCDay()], now: i === 0, w: r.water, st: r.steps, sl: r.sleep, f: r.food.length });
    }
    const all2 = Object.values(store.days);
    const tracked = all2.filter(r => r.water || r.steps || r.sleep || r.food.length).length;
    const glasses = all2.reduce((a, r) => a + r.water, 0);
    const slept = all2.filter(r => r.sleep > 0);
    const avgSleep = slept.length ? (slept.reduce((a, r) => a + r.sleep, 0) / slept.length).toFixed(1) : "0";

    const stepsInput = h("input", { type: "number", inputmode: "numeric", min: "0", placeholder: "Type your steps" });
    if (d.steps) stepsInput.value = d.steps;

    body.replaceChildren(
      h("div", { class: "hcard" }, h("h2", null, "\u2728 Today"), svg(gauge(all, zone(all)[1], Math.round(all * 100) + "%", "Today: " + zone(all)[0])),
        h("p", { class: "hbig" }, "Water, steps, sleep and food together")),

      h("div", { class: "hcard" }, h("h2", null, "\uD83D\uDCA7 Water"), svg(glass(pw)),
        h("p", { class: "hbig" }, d.water + " of " + g.water + " glasses \u00B7 " + +(d.water * 0.25).toFixed(2) + " of " + +(g.water * 0.25).toFixed(2) + " L"),
        h("div", { class: "hrow" }, btn("+ glass", () => addWater(1), "main"), btn("+ bottle", () => addWater(2), "main"),
          btn("Undo", () => { if (d.water > 0) { d.water -= 1; drain(); refresh(); } })),
        goalCtl("water", 1, 1, v => v + " glasses")),

      h("div", { class: "hcard" }, h("h2", null, "\uD83D\uDC5F Steps"),
        svg(gauge(ps, zone(ps)[1], d.steps.toLocaleString(), "of " + g.steps.toLocaleString() + " steps \u00B7 " + zone(ps)[0])),
        h("div", { class: "hrow" }, stepsInput, btn("Save", () => { d.steps = Math.max(0, parseInt(stepsInput.value, 10) || 0); tick(); if (d.steps >= g.steps) { cheer(); toast("Step goal reached!"); } refresh(); }, "main")),
        goalCtl("steps", 1000, 1000, v => v.toLocaleString())),

      h("div", { class: "hcard" }, h("h2", null, "\uD83D\uDE34 Sleep"),
        svg(gauge(pz, zone(pz)[1], d.sleep + " h", "Goal " + g.sleep + " h \u00B7 " + zone(pz)[0])),
        h("div", { class: "hrow" }, btn("\u2212 0.5 h", () => { d.sleep = Math.max(0, +(d.sleep - 0.5).toFixed(1)); tick(); refresh(); }),
          btn("+ 0.5 h", () => { d.sleep = Math.min(14, +(d.sleep + 0.5).toFixed(1)); tick(); refresh(); }, "main")),
        goalCtl("sleep", 0.5, 5, v => v + " h")),

      h("div", { class: "hcard" }, h("h2", null, "\uD83E\uDD57 Healthy food"),
        svg(gauge(pf, zone(pf)[1], d.food.length + " of " + FOODS.length, "How healthy was my food \u00B7 " + zone(pf)[0])),
        h("div", { class: "hgrid" }, FOODS.map(([e, name], i) =>
          h("button", { type: "button", class: "htile" + (d.food.includes(i) ? " on" : ""), onclick: () => {
            d.food = d.food.includes(i) ? d.food.filter(x => x !== i) : d.food.concat(i);
            tick(); refresh();
          } }, pic(e), name)))),

      h("div", { class: "hcard" }, h("h2", null, "\uD83D\uDCCA My week"),
        h("p", { class: "hbig" }, "Water"), svg(bars(week.map(o => ({ l: o.l, now: o.now, v: o.w })), g.water, "#7FC8FF")),
        h("p", { class: "hbig" }, "Steps"), svg(bars(week.map(o => ({ l: o.l, now: o.now, v: o.st })), g.steps, "#FFB86B")),
        h("p", { class: "hbig" }, "Sleep (hours)"), svg(bars(week.map(o => ({ l: o.l, now: o.now, v: o.sl })), g.sleep, "#C9A8FF")),
        h("p", { class: "hbig" }, "Healthy food"), svg(bars(week.map(o => ({ l: o.l, now: o.now, v: o.f })), FOODS.length, "#FF9FC2")),
        h("p", { class: "hbig" }, "Green bars reached the goal.")),

      h("div", { class: "hcard" }, h("h2", null, "\uD83C\uDFC6 My year so far"),
        h("div", { class: "hstat" },
          h("div", null, h("b", null, String(tracked)), "days tracked"),
          h("div", null, h("b", null, String(glasses)), "glasses of water"),
          h("div", null, h("b", null, avgSleep + " h"), "average sleep")),
        h("p", { class: "hbig" }, "Saved on this phone."))
    );
  }

  root.append(cover(s), body);
  draw();
}
