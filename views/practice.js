import { h, guard, localToday } from "../ui.js";
import { CONTENT } from "../learn/content.js";
import * as sch from "../learn/schedule.js";
import * as store from "../learn/store.js";

const ITEMS = {
  care: [
    "Did you brush your teeth this morning?",
    "Did you brush your teeth tonight?",
    "Did you wash your body?",
    "Did you brush your hair?",
    "Did you oil or moisturise your skin?"
  ],
  healthy: [
    "Did you eat a fruit or vegetable?",
    "Did you drink water through the day?",
    "Did you eat a balanced meal?"
  ],
  money: [
    "Did you write down what you spent?",
    "Did you check your piggy bank?"
  ],
  kitchen: [
    "Did you wash your hands before cooking?",
    "Did you turn pot handles in?",
    "Did you tidy up after cooking?"
  ],
  pgrowth: [
    "Did you do your tiny habit?",
    "Did you write one thing you are proud of?"
  ]
};

const ICON = {
  care: "\uD83E\uDDFC",
  healthy: "\uD83E\uDD57",
  money: "\uD83D\uDC37",
  kitchen: "\uD83C\uDF73",
  pgrowth: "\uD83C\uDF31"
};

const CSS = `
.pr-row{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:#fffdf8;border:0;border-radius:24px;padding:20px 18px;margin:10px 0;box-shadow:0 6px 20px rgba(53,75,59,.14);font:inherit;color:#26342B}
.pr-ico{font-size:2.2rem;flex:none}
.pr-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.pr-txt b{font-size:1.25rem}
.pr-txt small{opacity:.7;font-size:.95rem}
.pr-mini{height:8px;border-radius:99px;background:#DCE4D0;overflow:hidden}
.pr-mini i{display:block;height:100%;background:#354B3B;border-radius:99px}
.pr-go{font-size:1.8rem;opacity:.5;flex:none}
.pr-wrap h2{margin:10px 0 2px}
.pr-sub{opacity:.75;margin:0 0 6px}
.pr-nav{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:8px 0}
.pr-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:12px 0 6px}
.pr-day{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 0;border-radius:14px;border:2px solid #87977A;background:#fffdf8;font:inherit;color:#354B3B}
.pr-day small{font-size:.7rem;opacity:.7}
.pr-day b{font-size:1rem}
.pr-day.now{border-color:#C99B50}
.pr-day.sel{background:#354B3B;color:#fff;border-color:#354B3B}
.pr-day:disabled{opacity:.35}
.pr-h{display:flex;justify-content:space-between;align-items:baseline;margin:24px 0 10px;font-size:1.25rem}
.pr-h small{opacity:.7;font-size:.9rem}
.pr-list{display:flex;flex-direction:column;gap:10px}
.pr-item{display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:16px;border-radius:18px;border:2px solid #E6D9C3;background:#fffdf8;font:inherit;font-size:1.05rem;color:#26342B}
.pr-item.on{background:#E7EEDD;border-color:#87977A}
.pr-item:disabled{opacity:.5}
.pr-box{flex:none;width:32px;height:32px;border-radius:50%;border:3px solid #87977A;display:flex;align-items:center;justify-content:center;font-weight:700;color:#fff;background:#fff}
.pr-item.on .pr-box{background:#354B3B;border-color:#354B3B}
.pr-card{background:#fffdf8;border-radius:22px;padding:16px;margin:24px 0 16px;box-shadow:0 4px 16px rgba(53,75,59,.10)}
.pr-card p{margin:8px 0;display:flex;justify-content:space-between;gap:10px}
`;

function loadCss() {
  if (document.getElementById("pr-css")) return;
  const s = document.createElement("style");
  s.id = "pr-css";
  s.textContent = CSS;
  document.head.append(s);
}

const jobj = jid => ({ id: jid, ...sch.JOURNEYS[jid] });
const itemsOf = jid => ITEMS[jid] || [];
const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return sch.isoDate(d); };
const dayLetter = d => new Date(d + "T12:00:00").toLocaleDateString("en-IE", { weekday: "narrow" });

function weeksOf(jid) {
  const j = jobj(jid), c = CONTENT[jid], out = [];
  for (let w = 1; w <= sch.SEASON; w++) {
    const d = c.weeks[w];
    if (d && d.challenge && sch.isOpen(j, w)) out.push(w);
  }
  return out;
}

function rowFor(jid, d) {
  const ws = weeksOf(jid);
  if (!ws.length) return null;
  const j = jobj(jid);
  const started = ws.filter(w => sch.isoDate(sch.unlockAt(j, w)) <= d);
  const w = started.length ? started[started.length - 1] : ws[0];
  return { w, lid: sch.lessonId(jid, w), data: CONTENT[jid].weeks[w] };
}

const answersOf = (prog, r) => (prog.get(r.lid) || {}).answers || {};

function dayCount(prog, jid, d) {
  const r = rowFor(jid, d);
  if (!r) return { done: 0, total: 0 };
  const a = answersOf(prog, r);
  const day = (a.daily || {})[d] || {};
  const done = itemsOf(jid).filter((_, i) => day[i]).length + ((a.days || {})[d] ? 1 : 0);
  return { done, total: itemsOf(jid).length + 1 };
}

async function toggle(prog, jid, d, kind, idx) {
  const r = rowFor(jid, d);
  const row = prog.get(r.lid) || { lesson_id: r.lid, answers: {} };
  const answers = { ...(row.answers || {}) };
  if (kind === "c") {
    const set = { ...(answers.days || {}) };
    if (set[d]) delete set[d]; else set[d] = true;
    answers.days = set;
  } else {
    const daily = { ...(answers.daily || {}) };
    const day = { ...(daily[d] || {}) };
    if (day[idx]) delete day[idx]; else day[idx] = true;
    if (Object.keys(day).length) daily[d] = day; else delete daily[d];
    answers.daily = daily;
  }
  await store.saveProgress(r.lid, { answers });
  prog.set(r.lid, { ...row, answers });
}

function detail(root, ids, progs, goHome) {
  const today = localToday();
  let sel = today;
  const wrap = h("div", { class: "pad pr-wrap" });

  function draw() {
    const dow = (new Date(sel + "T12:00:00").getDay() + 6) % 7;
    const mon = addDays(sel, -dow);
    const days = Array.from({ length: 7 }, (_, k) => addDays(mon, k));
    const future = sel > today && !sch.previewOn();

    const back = h("button", { type: "button", class: "btn ghost small", onclick: () => { root.replaceChildren(); goHome(root); } }, "\u2190 Home");
    const title = h("h2", { class: "sec-title" }, "My daily practice");
    const sub = h("p", { class: "pr-sub" }, new Date(sel + "T12:00:00").toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long" }));

    const nextDisabled = addDays(mon, 7) > today && !sch.previewOn();
    const nav = h("div", { class: "pr-nav" },
      h("button", { type: "button", class: "btn ghost small", onclick: () => { sel = addDays(sel, -7); draw(); } }, "\u2190 Earlier"),
      h("b", null, mon === addDays(today, -((new Date(today + "T12:00:00").getDay() + 6) % 7)) ? "This week" : "Week of " + new Date(mon + "T12:00:00").toLocaleDateString("en-IE", { day: "numeric", month: "short" })),
      h("button", { type: "button", class: "btn ghost small", disabled: nextDisabled, onclick: () => { sel = addDays(sel, 7); draw(); } }, "Later \u2192"));

    const strip = h("div", { class: "pr-days" }, days.map(d =>
      h("button", { type: "button", class: "pr-day" + (d === sel ? " sel" : "") + (d === today ? " now" : ""),
        disabled: d > today && !sch.previewOn(), onclick: () => { sel = d; draw(); } },
        h("small", null, dayLetter(d)), h("b", null, String(Number(d.slice(8)))))));

    const tap = (label, on, fn) => h("button", { type: "button", class: "pr-item" + (on ? " on" : ""), disabled: future,
      onclick: guard(async () => { await fn(); draw(); }) },
      h("span", { class: "pr-box" }, on ? "\u2713" : ""), h("span", null, label));

    const blocks = [];
    for (const jid of ids) {
      const prog = progs.get(jid);
      const r = rowFor(jid, sel);
      if (!r) continue;
      const a = answersOf(prog, r);
      const day = (a.daily || {})[sel] || {};
      const c = dayCount(prog, jid, sel);
      blocks.push(
        h("h3", { class: "pr-h" }, h("span", null, (ICON[jid] || "") + " " + jobj(jid).title), h("small", null, c.done + " of " + c.total)),
        h("div", { class: "pr-list" },
          itemsOf(jid).map((q, i) => tap(q, !!day[i], () => toggle(prog, jid, sel, "i", i))),
          tap("This week: " + r.data.challenge.text, !!(a.days || {})[sel], () => toggle(prog, jid, sel, "c"))));
    }

    const summary = h("div", { class: "pr-card" }, h("b", null, "My week"),
      ids.map(jid => {
        const n = days.reduce((s, d) => s + dayCount(progs.get(jid), jid, d).done, 0);
        return h("p", null, h("span", null, (ICON[jid] || "") + " " + jobj(jid).title), h("b", null, n + (n === 1 ? " tick" : " ticks")));
      }));

    wrap.replaceChildren(back, title, sub, nav, strip, ...blocks, summary,
      h("a", { class: "btn ghost small", href: "#/learn" }, "Open the lessons in Learn"));
  }

  draw();
  root.replaceChildren(wrap);
  window.scrollTo(0, 0);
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
    const lists = await Promise.all(ids.map(id => store.getProgress(id)));
    const progs = new Map(ids.map((id, i) => [id, lists[i]]));
    const today = localToday();
    let done = 0, total = 0;
    ids.forEach(id => { const c = dayCount(progs.get(id), id, today); done += c.done; total += c.total; });
    box.replaceChildren(h("button", { type: "button", class: "pr-row", onclick: () => detail(root, ids, progs, goHome) },
      h("span", { class: "pr-ico" }, "\u2705"),
      h("span", { class: "pr-txt" },
        h("b", null, "My daily practice"),
        h("small", null, "Today: " + done + " of " + total + " ticked"),
        h("div", { class: "pr-mini" }, h("i", { style: "width:" + (total ? Math.round(done / total * 100) : 0) + "%" }))),
      h("span", { class: "pr-go" }, "\u203A")));
  })().catch(e => box.replaceChildren(h("p", { class: "err" }, "Could not load your practice: " + e.message)));
  return h("section", null, box);
}
