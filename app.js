import { sb } from "./supa.js";
import { today, tomorrow, listTasks, addTask, setDone, moveTask } from "./tasks.js";
import { listHabits, addHabit, entriesFor, isScheduled, setEntry } from "./habits.js";

const $ = id => document.getElementById(id);

async function renderTasks() {
  const ul = $("tl");
  ul.replaceChildren();
  for (const t of await listTasks(today())) {
    const li = document.createElement("li");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = !!t.completed_at;
    cb.onchange = async () => { await setDone(t, cb.checked); renderTasks(); };
    const label = document.createElement("span");
    label.textContent = " " + t.title + " ";
    const mv = document.createElement("button");
    mv.textContent = "Tomorrow";
    mv.onclick = async () => { await moveTask(t, tomorrow()); renderTasks(); };
    li.append(cb, label, mv);
    ul.append(li);
  }
}

async function renderHabits() {
  const ul = $("hl");
  ul.replaceChildren();
  const d = today();
  const [habits, entries] = await Promise.all([listHabits(), entriesFor(d)]);
  for (const h of habits.filter(x => isScheduled(x, d))) {
    const e = entries.find(x => x.habit_id === h.id);
    const li = document.createElement("li");
    const done = document.createElement("button");
    done.textContent = (e && e.status === "done" ? "Done: " : "") + h.name;
    done.onclick = async () => {
      await setEntry(h, d, e && e.status === "done" ? null : "done");
      renderHabits();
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
}

async function show() {
  const { data: { session } } = await sb.auth.getSession();
  $("f").hidden = !!session;
  $("app").hidden = !session;
  if (session) {
    $("hi").textContent = "Signed in as " + session.user.email;
    renderTasks();
    renderHabits();
  }
}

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
  await addTask($("ttl").value.trim(), today());
  $("ttl").value = "";
  renderTasks();
};

$("hf").onsubmit = async e => {
  e.preventDefault();
  await addHabit($("hn").value.trim());
  $("hn").value = "";
  renderHabits();
};

$("out").onclick = async () => { await sb.auth.signOut(); show(); };
show();
