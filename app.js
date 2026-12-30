import { sb } from "./supa.js";
import { today, listTasks, addTask, setDone, moveTask } from "./tasks.js";
import { listHabits, addHabit, entriesFor, isScheduled, setEntry } from "./habits.js";
import { listNotes, addNote, deleteNote } from "./notes.js";
import { exportAll } from "./export.js";
import { addDays, niceDate } from "./dates.js";
import { weekSummary } from "./history.js";
import { listGoals, addGoal, setGoalDone } from "./goals.js";
import { listStars } from "./stars.js";

import { createCalendar } from "./calendar.js";

const $ = id => document.getElementById(id);

function plannerToday() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const date = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${date}`;
}

function plannerShift(value, amount) {
  const d = new Date(value + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + amount);
  return d.toISOString().slice(0, 10);
}

let day = plannerToday();

const updateCalendar = createCalendar($("dn"), selected => {
  day = selected;
  renderDay();
});

async function renderStars() {
  const stars = await listStars();
  $("sc").textContent = "Stars earned: " + stars.length;
  const ul = $("sl");
  ul.replaceChildren();
  for (const s of stars) {
    const li = document.createElement("li");
    li.textContent = "\u2605 " + s.title + " (" +
      new Date(s.awarded_at).toLocaleDateString("en-IE") + ")";
    ul.append(li);
  }
}

async function renderTasks() {
  const ul = $("tl");
  ul.replaceChildren();
  for (const t of await listTasks(day)) {
    const li = document.createElement("li");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = !!t.completed_at;
    cb.onchange = async () => { await setDone(t, cb.checked); renderTasks(); renderStars(); };
    const label = document.createElement("span");
    label.textContent = " " + t.title + " ";
    const mv = document.createElement("button");
    mv.textContent = "Next day";
    mv.onclick = async () => { await moveTask(t, addDays(day, 1)); renderTasks(); };
    li.append(cb, label, mv);
    ul.append(li);
  }
}

async function renderHabits() {
  const ul = $("hl");
  ul.replaceChildren();
  const d = day;
  const [habits, entries] = await Promise.all([listHabits(), entriesFor(d)]);
  for (const h of habits.filter(x => isScheduled(x, d))) {
    const e = entries.find(x => x.habit_id === h.id);
    const li = document.createElement("li");
    const done = document.createElement("button");
    done.textContent = (e && e.status === "done" ? "Done: " : "") + h.name;
    done.onclick = async () => {
      await setEntry(h, d, e && e.status === "done" ? null : "done");
      renderHabits(); renderStars();
    };
    const skip = document.createElement("button");
    skip.textContent = e && e.status === "skipped" ? "Skipped (undo)" : "Skip";
    skip.onclick = async () => {
      await setEntry(h, d, e && e.status === "skipped" ? null : "skipped");
      renderHabits();
    };
    li.append(done, skip);
    ul.append(li);
  }
  const c = await weekSummary();
  $("wk").textContent = "Last 7 days: " + c.done + " done, " + c.skipped +
    " skipped, " + c.notDone + " not done, " + c.notScheduled + " not scheduled";
}

async function renderGoals() {
  const ul = $("gl");
  ul.replaceChildren();
  const names = { "2027": "2027", january: "January", personal: "Personal" };
  for (const g of await listGoals()) {
    const li = document.createElement("li");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = !!g.achieved_at;
    cb.onchange = async () => { await setGoalDone(g, cb.checked); renderGoals(); renderStars(); };
    const label = document.createElement("span");
    label.textContent = " " + g.title + " (" + names[g.kind] + ")";
    li.append(cb, label);
    ul.append(li);
  }
}

async function renderNotes() {
  const ul = $("nl");
  ul.replaceChildren();
  for (const n of await listNotes()) {
    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = n.body + " ";
    const del = document.createElement("button");
    del.textContent = "Delete";
    del.onclick = async () => { await deleteNote(n.id); renderNotes(); };
    li.append(text, del);
    ul.append(li);
  }
}

function renderDay() {
  $("dl").textContent = day === plannerToday() ? "Today" : niceDate(day);
  updateCalendar(day);
  renderTasks();
  renderHabits();
}

async function show() {
  const { data: { session } } = await sb.auth.getSession();
  $("f").hidden = !!session;
  $("app").hidden = !session;
  if (session) {
    $("hi").textContent = "Signed in as " + session.user.email;
    renderDay();
    renderGoals();
    renderNotes();
    renderStars();
  }
}

$("pd").onclick = () => { day = plannerShift(day, -1); renderDay(); };
$("nd").onclick = () => { day = plannerShift(day, 1); renderDay(); };
$("td").onclick = () => { day = plannerToday(); renderDay(); };

$("f").onsubmit = async e => {
  e.preventDefault();
  $("msg").textContent = "Signing in...";
  const { error } = await sb.auth.signInWithPassword({
    email: $("email").value, password: $("pw").value });
  $("msg").textContent = error ? "Could not sign in: " + error.message : "";
  show();
};

$("tf").onsubmit = async e => {
  e.preventDefault();
  await addTask($("ttl").value.trim(), day);
  $("ttl").value = "";
  renderTasks();
};

$("hf").onsubmit = async e => {
  e.preventDefault();
  const days = [...document.querySelectorAll("#wd input:checked")].map(x => +x.value);
  if (!days.length) { alert("Pick at least one day."); return; }
  await addHabit($("hn").value.trim(), days);
  $("hn").value = "";
  renderHabits();
};

$("gf").onsubmit = async e => {
  e.preventDefault();
  await addGoal($("gt").value.trim(), $("gk").value);
  $("gt").value = "";
  renderGoals();
};

$("nf").onsubmit = async e => {
  e.preventDefault();
  await addNote($("nb").value.trim());
  $("nb").value = "";
  renderNotes();
  renderStars();
};

$("ex").onclick = async () => {
  $("msg").textContent = "Preparing your backup...";
  try { await exportAll(); $("msg").textContent = "Backup downloaded."; }
  catch (err) { $("msg").textContent = "Backup failed: " + err.message; }
};

$("out").onclick = async () => { await sb.auth.signOut(); show(); };
show();
import { initReminders } from "./notifcentre.js";
initReminders();
import { initWardrobe } from "./wardrobecentre.js";
initWardrobe();
