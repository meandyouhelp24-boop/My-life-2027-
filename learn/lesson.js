import { h, toast, guard, localToday, shiftDay } from "../ui.js";
import * as store from "./store.js";
import { animation, canSpeak, speak } from "./anim.js";
import { videoBlock } from "./video.js";
import { previewOn, lessonId, SEASON, isoDate } from "./schedule.js";

const svgBox = html => { const d = document.createElement("div"); d.className = "ln-svg"; d.innerHTML = html; return d; };
const card = (kick, title, ...kids) => h("section", { class: "ln-card" },
  kick ? h("span", { class: "ln-kick" }, kick) : null,
  title ? h("h2", { class: "ln-h2" }, title) : null, ...kids);

export function renderLesson(o) {
  const { journey, jid, week, data, colors, unlock, doneWeeks } = o;
  const row = o.row || {};
  const lid = lessonId(jid, week);
  const cur = { done: !!row.done, note: row.note || "", answers: row.answers || {} };
  const today = localToday();
  const start = isoDate(unlock);

  const save = async patch => {
    await store.saveProgress(lid, patch);
    Object.assign(cur, patch);
    if (o.onChange) o.onChange(lid, cur);
  };

  const hero = h("section", { class: "ln-hero", style: "background:linear-gradient(150deg," + colors[0] + "," + colors[1] + ")" },
    h("div", { class: "in" },
      h("span", { class: "ln-script" }, journey.title + " \u00B7 Week " + week),
      h("h1", null, data.title),
      h("p", null, data.hook),
      h("div", { class: "ln-chips" }, data.chips.map(c => h("span", { class: "ln-chip" }, c)))),
    svgBox(data.hero));

  const strip = h("div", null,
    h("div", { class: "ln-weeks" }, Array.from({ length: SEASON }, (_, i) =>
      h("i", { class: doneWeeks.has(i + 1) ? "d" : (i + 1 === week ? "n" : "") }))),
    h("p", { class: "ln-wl" }, "Season 1 \u00B7 Week " + week + " of " + SEASON + " \u00B7 every earlier lesson stays in your history"));

  const listen = canSpeak()
    ? h("button", { type: "button", class: "btn ghost small", onclick: () => speak(data.listen) }, "\uD83D\uDD0A Listen to this lesson")
    : null;

  const pull = h("div", { class: "ln-pull" }, h("small", null, data.factH), data.fact);

  const story = card("Real life", null,
    h("div", { class: "ln-story" }, h("b", null, "Meet " + data.who), h("p", null, data.story)));

  const watch = data.videos
    ? card("Watch", data.videosTitle || "Watch and learn", videoBlock(data.videos))
    : (data.anim ? card("Watch", data.animTitle, animation(data.anim)) : null);

  const steps = card("Visual guide \u00B7 swipe", data.stepsTitle,
    h("div", { class: "ln-snap" }, data.steps.map((st, i) => h("div", { class: "ln-scard" },
      svgBox(st[2]), h("b", null, h("span", { class: "ln-n" }, String(i + 1)), st[0]), h("p", null, st[1])))));

  let quiz = null;
  if (data.quiz) {
    const q = data.quiz;
    let picked = typeof cur.answers.quiz === "number" ? cur.answers.quiz : -1;
    const fb = h("div", { class: "ln-fb" });
    const btns = q.opts.map((t, i) => h("button", { type: "button", class: "ln-opt", onclick: guard(async () => {
      picked = i;
      paintQ();
      await save({ answers: { ...cur.answers, quiz: i } });
    }) }, t));
    const paintQ = () => {
      btns.forEach((b, i) => { b.className = "ln-opt" + (picked >= 0 ? (i === q.right ? " good" : (i === picked ? " bad" : "")) : ""); });
      fb.textContent = picked < 0 ? "" : (picked === q.right ? q.why : "Not quite. Have another look.");
      fb.hidden = picked < 0;
    };
    quiz = card("Try it", q.q, btns, fb);
    paintQ();
  }

  const mist = card("Watch out", "Common mistakes",
    h("div", { class: "ln-mist" }, data.mist.map(m => h("div", null, h("b", null, m[0]), m[1]))));

  const days = Array.from({ length: 7 }, (_, k) => shiftDay(start, k));
  const goal = data.challenge.goal;
  const bar = h("i");
  const msg = h("p", { class: "ln-wl" });
  const dayBtns = days.map(d => {
    const b = h("button", { type: "button", class: "ln-day" },
      h("small", null, new Date(d + "T12:00:00").toLocaleDateString("en-IE", { weekday: "narrow" })),
      h("b", null, String(Number(d.slice(8)))));
    b.addEventListener("click", guard(async () => {
      if (d > today && !previewOn()) return;
      const set = { ...(cur.answers.days || {}) };
      if (set[d]) delete set[d]; else set[d] = true;
      await save({ answers: { ...cur.answers, days: set } });
      paintDays();
    }));
    return b;
  });
  const paintDays = () => {
    const set = cur.answers.days || {};
    let n = 0;
    days.forEach((d, i) => {
      const on = !!set[d];
      if (on) n++;
      dayBtns[i].classList.toggle("on", on);
      dayBtns[i].disabled = d > today && !previewOn();
    });
    bar.style.width = Math.min(100, Math.round(n / goal * 100)) + "%";
    msg.textContent = n + " of " + goal + " days" + (n >= goal ? " \u2014 challenge complete \u2B50" : "");
  };
  const challenge = card("This week's challenge", data.challenge.text,
    h("div", { class: "ln-days" }, dayBtns), h("div", { class: "ln-bar" }, bar), msg);
  paintDays();

  const note = h("textarea", { class: "ln-note", rows: "4", maxlength: "2000", placeholder: "Write here. Only you can see this." });
  note.value = cur.note;
  const reflect = card("Reflect", data.reflect, note,
    h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => {
      await save({ note: note.value.trim() || null });
      toast("Saved privately.");
    }) }, "Save my thoughts"));

  const star = h("div", { class: "ln-star" }, "\u2B50");
  const finish = h("button", { type: "button", class: "btn" });
  const paintDone = () => {
    star.classList.toggle("on", cur.done);
    finish.textContent = cur.done ? "\u2713 Lesson complete (tap to undo)" : "Mark this lesson complete";
  };
  finish.addEventListener("click", guard(async () => {
    const done = !cur.done;
    await save({ done, completed_at: done ? new Date().toISOString() : null });
    paintDone();
    toast(done ? "\u2B50 Lesson complete. Well done!" : "Marked as not complete.");
  }));
  paintDone();
  const fin = h("div", { class: "ln-card ln-fin" }, star, finish);

  const next = data.next ? h("div", { class: "ln-next" }, h("span", { class: "ln-kick" }, "Coming up"), h("h3", null, data.next)) : null;
  const src = data.sources
    ? h("p", { class: "ln-src" }, "Based on: ", data.sources.map(([t, u], i) => [i ? " \u00B7 " : "", h("a", { href: u, target: "_blank", rel: "noopener" }, t)]))
    : null;
  const disc = h("p", { class: "ln-src" }, "General guidance for learning, not medical advice. If something worries you, speak to a trusted adult, a pharmacist or a doctor.");

  return [hero, strip, listen, pull, story, watch, steps, quiz, mist, challenge, reflect, fin, next, src, disc].filter(Boolean);
}
