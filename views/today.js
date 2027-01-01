import { h, segments, guard, toast, localToday, shiftDay } from "../ui.js";
import { niceDate } from "../dates.js";
import { listTasks, addTask, setDone, moveTask } from "../tasks.js";
import { listHabits, addHabit, entriesFor, isScheduled, setEntry } from "../habits.js";
import { weekSummary } from "../history.js";
import { createCalendar } from "../calendar.js";
import { listReminders, isDue, dueTime, addReminder, updateReminder, deleteReminder, dismiss, snooze, snoozeTomorrow } from "../reminders.js";
import { enableAlerts } from "../alerts.js";
import { choresSeg } from "./chores.js";

let day = localToday();
const label = d => (d === localToday() ? "Today" : niceDate(d));
const KINDS = { custom: "Reminder", task: "Task", habit: "Habit", appointment: "Appointment", deadline: "Deadline" };
const NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const when = d => d.toLocaleString("en-IE", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function dayBar(onChange) {
  const b = h("b", null, label(day));
  const go = d => { day = d; b.textContent = label(day); onChange(); };
  return h("div", { class: "daybar" },
    h("button", { type: "button", class: "btn ghost small", "aria-label": "Previous day", onclick: () => go(shiftDay(day, -1)) }, "\u2039"),
    b,
    h("button", { type: "button", class: "btn ghost small", "aria-label": "Next day", onclick: () => go(shiftDay(day, 1)) }, "\u203A"),
    h("button", { type: "button", class: "btn ghost small", onclick: () => go(localToday()) }, "Today"));
}

async function drawTasks(ul) {
  try {
    const tasks = await listTasks(day);
    ul.replaceChildren();
    if (!tasks.length) ul.append(h("li", { class: "empty" }, "Nothing planned for this day yet."));
    for (const t of tasks) {
      const cb = h("input", { type: "checkbox" });
      cb.checked = !!t.completed_at;
      cb.addEventListener("change", guard(async () => { await setDone(t, cb.checked); await drawTasks(ul); }));
      ul.append(h("li", { class: "row" + (t.completed_at ? " done" : "") },
        h("label", { class: "check" }, cb, h("span", null, t.title)),
        h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => { await moveTask(t, shiftDay(day, 1)); await drawTasks(ul); }) }, "Next day")));
    }
  } catch (e) { ul.replaceChildren(h("li", { class: "err" }, e.message)); }
}

function tasksSeg(panel) {
  const ul = h("ul", { class: "list" });
  const input = h("input", { placeholder: "Add a task for this day", maxlength: "200", required: true });
  const form = h("form", { class: "inline", onsubmit: guard(async e => {
    e.preventDefault();
    await addTask(input.value.trim(), day);
    input.value = "";
    await drawTasks(ul);
  }) }, input, h("button", { class: "btn" }, "Add"));
  panel.append(dayBar(() => drawTasks(ul)), form, ul);
  return drawTasks(ul);
}

async function drawHabits(ul, note) {
  try {
    const [habits, entries, c] = await Promise.all([listHabits(), entriesFor(day), weekSummary()]);
    note.textContent = "Last 7 days: " + c.done + " done, " + c.skipped + " skipped, " + c.notDone + " not done, " + c.notScheduled + " not scheduled";
    ul.replaceChildren();
    const list = habits.filter(x => isScheduled(x, day));
    if (!list.length) ul.append(h("li", { class: "empty" }, "No habits scheduled for this day."));
    for (const hb of list) {
      const e = entries.find(x => x.habit_id === hb.id);
      const st = e && e.status;
      ul.append(h("li", { class: "row" },
        h("span", { class: st === "done" ? "done" : "" }, hb.name),
        h("div", { class: "btns" },
          h("button", { type: "button", class: "btn small" + (st === "done" ? " on" : " ghost"), onclick: guard(async () => { await setEntry(hb, day, st === "done" ? null : "done"); await drawHabits(ul, note); }) }, st === "done" ? "Done \u2713" : "Done"),
          h("button", { type: "button", class: "btn small" + (st === "skipped" ? " on" : " ghost"), onclick: guard(async () => { await setEntry(hb, day, st === "skipped" ? null : "skipped"); await drawHabits(ul, note); }) }, st === "skipped" ? "Skipped" : "Skip"))));
    }
  } catch (e) { ul.replaceChildren(h("li", { class: "err" }, e.message)); }
}

function habitsSeg(panel) {
  const ul = h("ul", { class: "list" });
  const note = h("p", { class: "hint" });
  const name = h("input", { placeholder: "New habit", maxlength: "100", required: true });
  const chipsEl = h("div", { class: "chips" }, NAMES.map((n, i) =>
    h("label", { class: "pick" }, h("input", { type: "checkbox", value: String(i + 1), checked: true }), h("span", null, n))));
  const form = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    const days = [...chipsEl.querySelectorAll("input:checked")].map(x => +x.value);
    if (!days.length) { toast("Pick at least one day."); return; }
    await addHabit(name.value.trim(), days);
    name.value = "";
    await drawHabits(ul, note);
  }) }, name, chipsEl, h("button", { class: "btn" }, "Add habit"));
  panel.append(note, dayBar(() => drawHabits(ul, note)), ul, h("h3", null, "New habit"), form);
  return drawHabits(ul, note);
}

function calendarSeg(panel) {
  const anchor = h("div");
  const ul = h("ul", { class: "list" });
  const title = h("h3", null);
  panel.append(anchor, title, ul);
  const update = createCalendar(anchor, d => { day = d; paint(); });
  function paint() {
    title.textContent = "Tasks \u2022 " + label(day);
    update(day);
    drawTasks(ul);
  }
  paint();
}

async function remindersSeg(panel) {
  const status = h("p", { class: "hint" });
  const dueBox = h("div", { class: "duebox" });
  const upBox = h("ul", { class: "list" });
  const title = h("input", { placeholder: "What should I remind you about?", maxlength: "200", required: true });
  const kind = h("select", null, Object.entries(KINDS).map(([v, n]) => h("option", { value: v }, n)));
  const at = h("input", { type: "datetime-local", required: true });
  const form = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    await addReminder(title.value.trim(), kind.value, new Date(at.value).toISOString());
    form.reset();
    await refresh();
  }) }, title, kind, at, h("button", { class: "btn" }, "Add reminder"));
  const alertsBtn = h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => { status.textContent = await enableAlerts(); }) }, "Turn on alerts while the app is open");

  async function refresh() {
    const all = await listReminders();
    const due = all.filter(isDue);
    dueBox.replaceChildren();
    for (const r of due) {
      dueBox.append(h("div", { class: "card" },
        h("p", null, h("b", null, KINDS[r.kind] + ": "), r.title),
        h("div", { class: "chips" },
          h("button", { type: "button", class: "btn small", onclick: guard(async () => { await dismiss(r); await refresh(); }) }, "Done"),
          h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => { await snooze(r, 10); await refresh(); }) }, "10 min"),
          h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => { await snooze(r, 60); await refresh(); }) }, "1 hour"),
          h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => { await snoozeTomorrow(r); await refresh(); }) }, "Tomorrow 9am"))));
    }
    upBox.replaceChildren();
    const rest = all.filter(x => !isDue(x));
    if (!rest.length && !due.length) upBox.append(h("li", { class: "empty" }, "No reminders yet."));
    for (const r of rest) {
      const li = h("li", { class: "row" },
        h("span", null, KINDS[r.kind] + ": " + r.title + " \u2014 " + when(dueTime(r)) + (r.enabled ? "" : " (paused)")));
      const btns = h("div", { class: "btns" },
        h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => { await updateReminder(r.id, { enabled: !r.enabled }); await refresh(); }) }, r.enabled ? "Pause" : "Turn on"),
        h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => { if (!confirm("Delete this reminder?")) return; await deleteReminder(r.id); await refresh(); }) }, "Delete"));
      li.append(btns);
      upBox.append(li);
    }
  }
  panel.append(status, alertsBtn, dueBox, h("h3", null, "New reminder"), form, h("h3", null, "Upcoming"), upBox);
  await refresh();
}

export async function todayView(root) {
  day = localToday();
  const seg = segments([
    { label: "Tasks", render: tasksSeg },
    { label: "Chores", render: choresSeg },
    { label: "Habits", render: habitsSeg },
    { label: "Calendar", render: calendarSeg },
    { label: "Reminders", render: remindersSeg }]);
  root.append(h("div", { class: "pad" },
    h("header", { class: "page-head" }, h("span", { class: "script" }, "Plan your day"), h("h1", null, "Today")),
    seg));
  seg.open(0);
}
