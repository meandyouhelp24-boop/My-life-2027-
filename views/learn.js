import { h, cover } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { CONTENT } from "../learn/content.js";
import * as sch from "../learn/schedule.js";
import * as store from "../learn/store.js";
import { renderLesson } from "../learn/lesson.js";

function loadCss() {
  if (document.getElementById("ln-css")) return;
  const l = document.createElement("link");
  l.id = "ln-css";
  l.rel = "stylesheet";
  l.href = "learn/learn.css";
  document.head.append(l);
}

export async function learnView(root, sectionId) {
  loadCss();
  const s = SECTIONS[sectionId];
  const journeys = sch.journeysOf(sectionId).filter(j => CONTENT[j.id]);
  const progress = new Map();
  for (const j of journeys) progress.set(j.id, await store.getProgress(j.id));

  const page = h("div", { class: "pad" });
  root.append(cover(s), page);

  function doneWeeks(j) {
    const set = new Set();
    for (const r of progress.get(j.id).values()) {
      if (r.done) set.add(Number(r.lesson_id.slice(-2)));
    }
    return set;
  }

  function showLesson(j, week) {
    const data = CONTENT[j.id].weeks[week];
    const back = h("button", { type: "button", class: "btn ghost small", onclick: showHome }, "\u2190 " + j.title);
    const nodes = renderLesson({
      journey: j, jid: j.id, week, data, colors: s.c, unlock: sch.unlockAt(j, week),
      doneWeeks: doneWeeks(j), row: progress.get(j.id).get(sch.lessonId(j.id, week)),
      onChange: (lid, cur) => progress.get(j.id).set(lid, { lesson_id: lid, ...cur })
    });
    page.replaceChildren(back, ...nodes);
    window.scrollTo(0, 0);
  }

  function journeyCard(j) {
    const c = CONTENT[j.id];
    const done = doneWeeks(j);
    const cw = sch.currentWeek();
    const rows = c.plan.map((title, i) => {
      const wk = i + 1;
      const open = sch.isOpen(j, wk);
      const ready = !!c.weeks[wk];
      const isDone = done.has(wk);
      const when = sch.unlockAt(j, wk);
      const sub = !open ? "Unlocks " + sch.whenText(when) + " at 6:00"
        : !ready ? "Being finished, coming very soon"
        : isDone ? "Complete" : (wk === cw ? "This week \u00B7 ready" : "Ready");
      return h("button", { type: "button", class: "ln-jrow" + (isDone ? " on" : "") + (!open || !ready ? " lock" : ""),
        disabled: !open || !ready, onclick: () => showLesson(j, wk) },
        h("span", { class: "ln-chk" }, isDone ? "\u2713" : (!open ? "\uD83D\uDD12" : String(wk))),
        h("span", null, h("b", null, "Week " + wk + " \u00B7 " + title), h("small", null, sub)));
    });
    return h("div", { class: "ln-card" },
      h("span", { class: "ln-kick" }, "New lesson every " + sch.DAY_NAMES[j.day - 1]),
      h("h2", { class: "ln-h2" }, j.title),
      h("p", { class: "ln-wl" }, done.size + " of " + sch.SEASON + " lessons complete in Season 1"),
      h("div", { class: "ln-bar" }, h("i", { style: "width:" + Math.round(done.size / sch.SEASON * 100) + "%" })),
      rows);
  }

  function showHome() {
    const now = new Date();
    const first = sch.unlockAt({ day: 1 }, 1);
    const kids = [h("p", { class: "lead" }, s.intro)];
    if (now < first && !sch.previewOn()) {
      kids.push(h("div", { class: "ln-next" }, h("span", { class: "ln-kick" }, "Season 1 begins"),
        h("h3", null, "Monday 4 January"), h("p", { class: "ln-wl" }, "Opens in " + sch.countdown(first, now))));
    }
    journeys.forEach(j => kids.push(journeyCard(j)));
    const on = sch.previewOn();
    kids.push(h("div", { class: "ln-card" },
      h("p", { class: "ln-wl" }, "Preview mode lets you open upcoming lessons early, to try them out. " + (on ? "It is ON." : "It is off.")),
      h("button", { type: "button", class: "btn ghost small", onclick: () => { sch.setPreview(!on); showHome(); } }, on ? "Turn preview off" : "Turn preview on")));
    page.replaceChildren(...kids);
  }

  showHome();
}
