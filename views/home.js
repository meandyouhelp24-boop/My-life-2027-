import { h, tile, ring, localToday } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { listTasks } from "../tasks.js";
import { listHabits, entriesFor, isScheduled } from "../habits.js";
import { weekSummary } from "../history.js";
import { listReminders, isDue, dueTime } from "../reminders.js";
import { listStars } from "../stars.js";
import { listVision, getBackground } from "../vision.js";
import { renderBoard } from "../boardview.js";
import { listTags } from "../tags.js";
import { carousel } from "../carousel.js";
import { verseCard } from "../verse.js";
import { practiceSection } from "./practice.js";

const QUOTES = [
  "Small steps, taken often, build a whole new life.",
  "Be gentle with yourself. You are still growing.",
  "Today is a blank page. Write something you will love.",
  "Progress is quiet. Keep showing up.",
  "Make something with your hands today.",
  "Rest is part of the plan.",
  "A tidy corner can calm a busy mind.",
  "Learn one new thing. That is enough.",
  "Water the plants you want to see grow.",
  "You do not have to do it all today.",
  "Notice something beautiful, and write it down.",
  "Your dreams are allowed to take their time."
];

const PALETTE = [["#C99B50", "#D9B6A0"], ["#354B3B", "#87977A"], ["#C48F76", "#8A7A6A"], ["#6F8264", "#D9B6A0"]];

const stat = (label, value, sub) => h("div", { class: "stat" }, h("b", null, value), h("small", null, label + " " + sub));

function heroText(greet, now, withPill) {
  return h("div", { class: "cover-text" },
    h("p", { class: "masthead" }, "MY LIFE 2027"),
    h("span", { class: "script" }, greet),
    h("h1", null, "Different lives. Different dreams. One beautiful journey."),
    h("p", { class: "date" }, now.toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })),
    withPill ? h("span", { class: "hb-pill" }, "Open my vision board \u2192") : null);
}

function tagSlide(text, n) {
  const c = PALETTE[n % PALETTE.length];
  return h("a", { class: "cover home-cover", href: "#/me", style: "--c1:" + c[0] + ";--c2:" + c[1] },
    h("div", { class: "cover-text" },
      h("p", { class: "masthead" }, "MY LIFE 2027"),
      h("span", { class: "script" }, "Remember"),
      h("h1", null, text)));
}

async function fillHero(slot, greet, now) {
  const [items, bg, tags] = await Promise.all([listVision(), getBackground(), listTags().catch(() => [])]);
  const hasBoard = items.some(i => i.kind === "photo" && i.url);
  if (!hasBoard && !tags.length) return;
  const slides = [];
  if (hasBoard) {
    const canvas = h("div", { class: "canvas bg-" + bg });
    renderBoard(canvas, items);
    slides.push(h("a", { class: "cover home-cover home-board", href: "#/me/goals/vision" }, canvas, heroText(greet, now, true)));
  } else {
    slides.push(slot.firstChild);
  }
  tags.forEach((t, n) => slides.push(tagSlide(t.text, n)));
  slot.replaceChildren(carousel(slides));
}

async function fill(glance, coming) {
  const d = localToday();
  const [tasks, habits, entries, stars, week, rems] = await Promise.all([
    listTasks(d), listHabits(), entriesFor(d), listStars(), weekSummary(), listReminders()]);
  const sched = habits.filter(x => isScheduled(x, d));
  const hDone = sched.filter(x => entries.some(e => e.habit_id === x.id && e.status === "done")).length;
  const tDone = tasks.filter(t => t.completed_at).length;
  const total = week.done + week.notDone;
  glance.replaceChildren(
    stat("Tasks", tDone + "/" + tasks.length, "done"),
    stat("Habits", hDone + "/" + sched.length, "done"),
    stat("Stars", String(stars.length), "earned"),
    h("div", { class: "stat" }, ring(total ? week.done / total * 100 : 0), h("small", null, "This week")));
  const next = rems.filter(r => r.enabled).sort((a, b) => dueTime(a) - dueTime(b)).slice(0, 3);
  coming.replaceChildren(h("h2", null, "Coming up"));
  if (!next.length) coming.append(h("p", { class: "empty" }, "No reminders yet. Add one in Today."));
  for (const r of next) {
    coming.append(h("p", null, (isDue(r) ? "Due now: " : "") + r.title + " \u2014 " +
      dueTime(r).toLocaleString("en-IE", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })));
  }
}

export async function homeView(root) {
  const now = new Date();
  const hr = now.getHours();
  const greet = hr < 12 ? "Good morning" : hr < 18 ? "Good afternoon" : "Good evening";
  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
  const glance = h("section", { class: "glance" });
  const coming = h("section", { class: "card" }, h("h2", null, "Coming up"), h("p", { class: "hint" }, "Loading..."));
  const grid = h("div", { class: "grid" });
  Object.entries(SECTIONS).filter(([id, s]) => id !== "settings" && s.tab !== "learn")
    .forEach(([id, s], i) => grid.append(tile(id, s, i % 3 === 0 ? "wide" : "")));
  const hero = h("div", null,
    h("section", { class: "cover home-cover", style: "--cover:url('images/home.jpg');--c1:#C99B50;--c2:#D9B6A0" }, heroText(greet, now, false)));
  root.append(
    hero,
    h("div", { class: "pad" },
      h("div", { class: "card quote" }, QUOTES[dayOfYear % QUOTES.length], h("small", null, "Today's inspiration")),
            verseCard(dayOfYear),
      glance, coming,
      practiceSection(root, homeView),
      h("h2", { class: "sec-title" }, "Explore"),
      grid));
  fillHero(hero, greet, now).catch(() => {});
  fill(glance, coming).catch(e => coming.append(h("p", { class: "err" }, "Could not load your day: " + e.message)));
}
