import { sb } from "./supa.js";
import { listReminders, isDue, dueTime, addReminder, updateReminder,
  deleteReminder, snooze, snoozeTomorrow, dismiss } from "./reminders.js";
import { registerSW, enableAlerts, notifyDue } from "./alerts.js";

const kinds = { custom: "Reminder", task: "Task", habit: "Habit",
  appointment: "Appointment", deadline: "Deadline" };

const fmt = d => d.toLocaleString("en-IE", { weekday: "short", day: "numeric",
  month: "short", hour: "2-digit", minute: "2-digit" });

function el(tag, text) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  return e;
}

function btn(text, fn) {
  const b = el("button", text);
  b.type = "button";
  b.style.width = "auto";
  b.style.minHeight = "40px";
  b.style.marginRight = ".4rem";
  b.onclick = fn;
  return b;
}

export function initReminders() {
  const box = el("section");
  const h = el("h2", "Notifications");
  const status = el("p");
  const alertsBtn = btn("Turn on alerts while the app is open", async () => {
    status.textContent = await enableAlerts();
  });
  const dueBox = el("div");

  const form = el("form");
  const title = el("input");
  title.placeholder = "New reminder";
  title.maxLength = 200;
  title.required = true;
  const kind = el("select");
  for (const [v, n] of Object.entries(kinds)) {
    const o = el("option", n);
    o.value = v;
    kind.append(o);
  }
  const when = el("input");
  when.type = "datetime-local";
  when.required = true;
  form.append(title, kind, when, el("button", "Add reminder"));

  const upHead = el("h3", "Upcoming and paused");
  const upBox = el("ul");
  box.append(h, status, alertsBtn, dueBox, form, upHead, upBox);
  document.getElementById("hi").after(box);

  function editTime(li, r) {
    const input = el("input");
    input.type = "datetime-local";
    const save = btn("Save time", async () => {
      if (!input.value) return;
      await updateReminder(r.id, {
        remind_at: new Date(input.value).toISOString(), snoozed_until: null });
      refresh();
    });
    li.append(input, save);
  }

  async function refresh() {
    const { data: { session } } = await sb.auth.getSession();
    box.hidden = !session;
    if (!session) return;
    const all = await listReminders();
    const due = all.filter(isDue);
    h.textContent = "Notifications (" + due.length + " due)";

    dueBox.replaceChildren();
    for (const r of due) {
      const row = el("div");
      row.append(el("p", kinds[r.kind] + ": " + r.title),
        btn("Done", async () => { await dismiss(r); refresh(); }),
        btn("10 min", async () => { await snooze(r, 10); refresh(); }),
        btn("1 hour", async () => { await snooze(r, 60); refresh(); }),
        btn("Tomorrow 9am", async () => { await snoozeTomorrow(r); refresh(); }));
      dueBox.append(row);
    }

    upBox.replaceChildren();
    for (const r of all.filter(x => !isDue(x))) {
      const li = el("li", kinds[r.kind] + ": " + r.title + " - " +
        fmt(dueTime(r)) + (r.enabled ? "" : " (paused)") + " ");
      li.append(
        btn(r.enabled ? "Pause" : "Turn on", async () => {
          await updateReminder(r.id, { enabled: !r.enabled }); refresh(); }),
        btn("Change time", () => editTime(li, r)),
        btn("Delete", async () => { await deleteReminder(r.id); refresh(); }));
      upBox.append(li);
    }
    notifyDue(due);
  }

  form.onsubmit = async e => {
    e.preventDefault();
    await addReminder(title.value.trim(), kind.value,
      new Date(when.value).toISOString());
    form.reset();
    refresh();
  };

  registerSW();
  refresh();
  setInterval(refresh, 30000);
  sb.auth.onAuthStateChange(() => setTimeout(refresh, 0));
}
