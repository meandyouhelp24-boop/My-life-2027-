import { h, guard, localToday, toast } from "../ui.js";
import { CONTENT } from "../learn/content.js";
import * as sch from "../learn/schedule.js";
import * as store from "../learn/store.js";
import { SECTIONS } from "../sections.js";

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

const MOTIVE = {
  care: [
    "The more you brush your teeth, the brighter your smile will be. Go on, you can do it!",
    "Clean body, fresh hair, happy you. Keep going, you are doing great!",
    "Small things every day add up. By the end of 2027 you will glow, and you will know you did it yourself.",
    "Look after yourself today. Your future self is already saying thank you!"
  ],
  healthy: [
    "Every colourful plate gives your body energy to shine. Go on, you can do it!",
    "One good choice at a time. Your body is thanking you!",
    "By the end of 2027, eating well will feel natural. Keep going!",
    "Drink your water, eat your colours, and be proud of yourself today!"
  ],
  money: [
    "Every coin counts. Keep saving and your dream gets closer every day. Go on, you can do it!",
    "Small savings, big dreams. You are building something real!",
    "By the end of 2027 you could have saved for something amazing. Keep going!",
    "Knowing where your money goes is a superpower. You are doing great!"
  ],
  kitchen: [
    "Safe hands make confident cooks. You are learning real skills. Go on, you can do it!",
    "Every time you cook safely, you get better. Keep going!",
    "By the end of 2027 you will be able to cook, clean and look after a home. You are on your way!",
    "Little by little, you are becoming independent. Be proud!"
  ],
  pgrowth: [
    "Tiny habits, big changes. Keep showing up. Go on, you can do it!",
    "You do not need to be perfect, you just need to keep going!",
    "By the end of 2027 you will not recognise how much you have grown. Keep going!",
    "Every tick is proof that you are becoming who you want to be!"
  ]
};

const CHEERS = [
  "Go on, you can do it! \uD83D\uDCAA",
  "Yes! That is how it's done \u2B50",
  "Well done, keep going! \uD83C\uDF1F",
  "Brilliant! One more step \uD83D\uDE4C",
  "You are doing amazing \uD83C\uDF89",
  "Proud of you! Keep it up \uD83D\uDC9B"
];

const CSS = `
.pr-row{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:#fffdf8;border:0;border-radius:24px;padding:18px;margin:10px 0;box-shadow:0 6px 20px rgba(53,75,59,.14);font:inherit;color:#26342B}
.pr-ico{font-size:2.2rem;flex:none}
.pr-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.pr-txt b{font-size:1.25rem}
.pr-txt small{opacity:.7;font-size:.95rem}
.pr-mini{height:8px;border-radius:99px;background:#DCE4D0;overflow:hidden}
.pr-mini i{display:block;height:100%;background:#354B3B;border-radius:99px}
.pr-go{font-size:1.8rem;opacity:.5;flex:none}
.pr-wrap h2{margin:10px 0 2px}
.pr-sub{opacity:.75;margin:0 0 6px}
.pr-cheer{background:linear-gradient(135deg,#F9ECE7,#F4EBDD);border-radius:20px;padding:16px;margin:12px 0;text-align:center}
.pr-cheer p{margin:0 0 8px;font-size:1.1rem;font-weight:600;color:#354B3B;line-height:1.4}
.pr-cheer small{color:#B5655A;font-weight:700;font-size:1rem}
.pr-nav{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:8px 0}
.pr-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:12px 0 6px}
.pr-day{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 0;border-radius:14px;border:2px solid #87977A;background:#fffdf8;font:inherit;color:#354B3B}
.pr-day small{font-size:.7rem;opacity:.7}
.pr-day b{font-size:1rem}
.pr-day.now{border-color:#C99B50}
.pr-day.sel{background:#354B3B;color:#fff;border-color:#354B3B}
.pr-day:disabled{opacity:.35}
.pr-h{display:flex;justify-content:space-between;align-items:baseline;margin:20px 0 10px;font-size:1.25rem}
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

function streakOf(prog) {
  const dates = new Set();
  for (const row of prog.values()) {
    const a = row.answers || {};
    Object.keys(a.daily || {}).forEach(d => dates.add(d));
    Object.keys(a.days || {}).forEach(d => dates.add(d));
  }
  let d = localToday();
  if (!dates.has(d)) d = addDays(d, -1);
  let n = 0;
  while (dates.has(d)) { n++; d = addDays(d, -1); }
  return n;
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
  const one = ids.length === 1;
  const wrap = h("div", { class: "pad pr-wrap" });

  function draw() {
    const dow = (new Date(sel + "T12:00:00").getDay() + 6) % 7;
    const mon = addDays(sel, -dow);
    const days = Array.from({ length: 7 }, (_, k) => addDays(mon, k));
    const future = sel > today && !sch.previewOn();

    const back = h("button", { type: "button", class: "btn ghost small", onclick: () => { root.replaceChildren(); goHome(root); } }, "\u2190 Home");
    const title = h("h2", { class: "sec-title" }, one ? (ICON[ids[0]] || "") + " " + jobj(ids[0]).title : "My daily practice");
    const sub = h("p", { class: "pr-sub" }, new Date(sel + "T12:00:00").toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long" }));

    let cheer = null;
    if (one) {
      const msgs = MOTIVE[ids[0]] || ["Go on, you can do it!"];
      const num = Math.floor(new Date(sel + "T12:00:00").getTime() / 86400000);
      const n = streakOf(progs.get(ids[0]));
      cheer = h("div", { class: "pr-cheer" },
        h("p", null, msgs[num % msgs.length]),
        h("small", null, n > 0 ? "\uD83D\uDD25 " + n + (n === 1 ? " day" : " day") + " streak" + (n > 1 ? "! Keep it going" : "") : "Start your streak today!"));
    }

    const thisMon = addDays(today, -((new Date(today + "T12:00:00").getDay() + 6) % 7));
    const nextDisabled = addDays(mon, 7) > today && !sch.previewOn();
    const nav = h("div", { class: "pr-nav" },
      h("button", { type: "button", class: "btn ghost small", onclick: () => { sel = addDays(sel, -7); draw(); } }, "\u2190 Earlier"),
      h("b", null, mon === thisMon ? "This week" : "Week of " + new Date(mon + "T12:00:00").toLocaleDateString("en-IE", { day: "numeric", month: "short" })),
      h("button", { type: "button", class: "btn ghost small", disabled: nextDisabled, onclick: () => { sel = addDays(sel, 7); draw(); } }, "Later \u2192"));

    const strip = h("div", { class: "pr-days" }, days.map(d =>
      h("button", { type: "button", class: "pr-day" + (d === sel ? " sel" : "") + (d === today ? " now" : ""),
        disabled: d > today && !sch.previewOn(), onclick: () => { sel = d; draw(); } },
        h("small", null, dayLetter(d)), h("b", null, String(Number(d.slice(8)))))));

    const tap = (jid, label, on, fn) => h("button", { type: "button", class: "pr-item" + (on ? " on" : ""), disabled: future,
      onclick: guard(async () => {
        await fn();
        draw();
        if (!on) {
          const c = dayCount(progs.get(jid), jid, sel);
          if (c.total && c.done >= c.total) toast("All done today! You are amazing! \uD83C\uDF89");
          else toast(CHEERS[Math.floor(Math.random() * CHEERS.length)]);
        }
      }) },
      h("span", { class: "pr-box" }, on ? "\u2713" : ""), h("span", null, label));

    const blocks = [];
    for (const jid of ids) {
      const prog = progs.get(jid);
      const r = rowFor(jid, sel);
      if (!r) continue;
      const a = answersOf(prog, r);
      const day = (a.daily || {})[sel] || {};
      const c = dayCount(prog, jid, sel);
      if (!one) blocks.push(h("h3", { class: "pr-h" }, h("span", null, (ICON[jid] || "") + " " + jobj(jid).title), h("small", null, c.done + " of " + c.total)));
      else blocks.push(h("h3", { class: "pr-h" }, h("span", null, "Today's list"), h("small", null, c.done + " of " + c.total)));
      blocks.push(h("div", { class: "pr-list" },
        itemsOf(jid).map((q, i) => tap(jid, q, !!day[i], () => toggle(prog, jid, sel, "i", i))),
        tap(jid, "This week: " + r.data.challenge.text, !!(a.days || {})[sel], () => toggle(prog, jid, sel, "c"))));
    }

    const summary = h("div", { class: "pr-card" }, h("b", null, "My week"),
      ids.map(jid => {
        const n = days.reduce((s, d) => s + dayCount(progs.get(jid), jid, d).done, 0);
        return h("p", null, h("span", null, (ICON[jid] || "") + " " + jobj(jid).title), h("b", null, n + (n === 1 ? " tick" : " ticks")));
      }));

    const sec = one ? jobj(ids[0]).section : null;
    const link = h("a", { class: "btn ghost small", href: sec ? "#/" + SECTIONS[sec].tab + "/" + sec : "#/learn" }, "Open the lessons");

    wrap.replaceChildren(back, title, sub, cheer, nav, strip, ...blocks, summary, link);
  }

  draw();
  root.replaceChildren(wrap);
  window.scrollTo(0, 0);
}

function homeRow(jid, progs, root, goHome) {
  const c = dayCount(progs.get(jid), jid, localToday());
  return h("button", { type: "button", class: "pr-row", onclick: () => detail(root, [jid], progs, goHome) },
    h("span", { class: "pr-ico" }, ICON[jid] || "\u2B50"),
    h("span", { class: "pr-txt" },
      h("b", null, jobj(jid).title),
      h("small", null, "Today: " + c.done + " of " + c.total + " ticked"),
      h("div", { class: "pr-mini" }, h("i", { style: "width:" + (c.total ? Math.round(c.done / c.total * 100) : 0) + "%" }))),
    h("span", { class: "pr-go" }, "\u203A"));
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
    box.replaceChildren(...ids.map(id => homeRow(id, progs, root, goHome)));
  })().catch(e => box.replaceChildren(h("p", { class: "err" }, "Could not load your practice: " + e.message)));
  return h("section", null, box);
}
