import { h, guard, localToday, shiftDay } from "../ui.js";
import { CONTENT } from "../learn/content.js";
import * as sch from "../learn/schedule.js";
import * as store from "../learn/store.js";
import { SECTIONS } from "../sections.js";

function loadCss() {
  if (document.getElementById("ln-css")) return;
  const l = document.createElement("link");
  l.id = "ln-css";
  l.rel = "stylesheet";
  l.href = "learn/learn.css";
  document.head.append(l);
}

const jobj = jid => ({ id: jid, ...sch.JOURNEYS[jid] });
const dayLetter = d => new Date(d + "T12:00:00").toLocaleDateString("en-IE", { weekday: "narrow" });

function weeksOf(jid) {
  const j = jobj(jid), c = CONTENT[jid], out = [];
  for (let w = 1; w <= sch.SEASON; w++) {
    const d = c.weeks[w];
    if (d && d.challenge && sch.isOpen(j, w)) out.push(w);
  }
  return out;
}

function pick(jid, ws) {
  const j = jobj(jid), t = localToday();
  const started = ws.filter(w => sch.isoDate(sch.unlockAt(j, w)) <= t);
  return started.length ? started[started.length - 1] : ws[0];
}

function tracker(jid, w, prog, onChange) {
  const j = jobj(jid);
  const data = CONTENT[jid].weeks[w];
  const lid = sch.lessonId(jid, w);
  const today = localToday();
  const start = sch.isoDate(sch.unlockAt(j, w));
  const days = Array.from({ length: 7 }, (_, k) => shiftDay(start, k));
  const goal = data.challenge.goal;
  const bar = h("i");
  const msg = h("p", { class: "ln-wl" });
  const setOf = () => ((prog.get(lid) || {}).answers || {}).days || {};
  const count = () => days.filter(d => setOf()[d]).length;
  const btns = days.map(d => {
    const b = h("button", { type: "button", class: "ln-day" },
      h("small", null, dayLetter(d)), h("b", null, String(Number(d.slice(8)))));
    b.addEventListener("click", guard(async () => {
      if (d > today && !sch.previewOn()) return;
      const row = prog.get(lid) || { lesson_id: lid, answers: {} };
      const set = { ...setOf() };
      if (set[d]) delete set[d]; else set[d] = true;
      const answers = { ...(row.answers || {}), days: set };
      await store.saveProgress(lid, { answers });
      prog.set(lid, { ...row, answers });
      paint();
      if (onChange) onChange();
    }));
    return b;
  });
  function paint() {
    const set = setOf();
    days.forEach((d, i) => {
      btns[i].classList.toggle("on", !!set[d]);
      btns[i].disabled = d > today && !sch.previewOn();
    });
    const n = count();
    bar.style.width = Math.min(100, Math.round(n / goal * 100)) + "%";
    msg.textContent = n + " of " + goal + " days" + (n >= goal ? " \u2014 challenge complete \u2B50" : "");
  }
  paint();
  return {
    el: h("div", null, h("div", { class: "ln-days" }, btns), h("div", { class: "ln-bar" }, bar), msg),
    count, goal,
    hasToday: days.includes(today),
    doneToday: () => !!setOf()[today],
    toggleToday: () => { const i = days.indexOf(today); if (i >= 0) btns[i].click(); }
  };
}

function detail(root, jid, prog, goHome) {
  const j = jobj(jid);
  const back = h("button", { type: "button", class: "btn ghost small", onclick: () => { root.replaceChildren(); goHome(root); } }, "\u2190 Home");
  const ws = weeksOf(jid).slice().reverse();
  const trackers = [];
  const cards = ws.map(w => {
    const d = CONTENT[jid].weeks[w];
    const t = tracker(jid, w, prog, () => paintTotal());
    trackers.push(t);
    return h("section", { class: "ln-card" },
      h("span", { class: "ln-kick" }, "Week " + w + " \u00B7 " + d.title),
      h("h2", { class: "ln-h2" }, d.challenge.text), t.el);
  });
  const total = h("p", { class: "ln-wl" });
  const paintTotal = () => {
    const n = trackers.reduce((a, t) => a + t.count(), 0);
    total.textContent = "You have ticked " + n + (n === 1 ? " day" : " days") + " across " + ws.length + (ws.length === 1 ? " week." : " weeks.");
  };
  paintTotal();
  const head = h("section", { class: "ln-card" },
    h("span", { class: "ln-kick" }, "My daily practice"), h("h2", { class: "ln-h2" }, j.title), total,
    h("a", { class: "btn ghost small", href: "#/learn/" + j.section }, "Open the lessons in Learn"));
  root.replaceChildren(h("div", { class: "pad" }, back, head, ...cards));
  window.scrollTo(0, 0);
}

function homeCard(jid, prog, root, goHome) {
  const j = jobj(jid);
  const w = pick(jid, weeksOf(jid));
  const data = CONTENT[jid].weeks[w];
  const btn = h("button", { type: "button", class: "btn" });
  const paintBtn = () => {
    btn.hidden = !t.hasToday;
    btn.textContent = t.doneToday() ? "\u2713 Done today (tap to undo)" : "I did it today";
  };
  const t = tracker(jid, w, prog, paintBtn);
  btn.addEventListener("click", t.toggleToday);
  paintBtn();
  return h("section", { class: "ln-card" },
    h("span", { class: "ln-kick" }, j.title + " \u00B7 Week " + w),
    h("h2", { class: "ln-h2" }, data.challenge.text),
    btn, t.el,
    h("button", { type: "button", class: "btn ghost small", onclick: () => detail(root, jid, prog, goHome) }, "See my progress \u2192"));
}

export function practiceSection(root, goHome) {
  loadCss();
  const box = h("div", null, h("p", { class: "hint" }, "Loading..."));
  (async () => {
    const ids = Object.keys(CONTENT).filter(id => sch.JOURNEYS[id] && weeksOf(id).length);
    if (!ids.length) {
      box.replaceChildren(h("p", { class: "hint" }, "Your daily practice will appear here when your first lesson opens."));
      return;
    }
    const progs = await Promise.all(ids.map(id => store.getProgress(id)));
    box.replaceChildren(...ids.map((id, i) => homeCard(id, progs[i], root, goHome)));
  })().catch(e => box.replaceChildren(h("p", { class: "err" }, "Could not load your practice: " + e.message)));
  return h("section", null, h("h2", { class: "sec-title" }, "My daily practice"), box);
}
