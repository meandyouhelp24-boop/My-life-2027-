import { sb } from "./supa.js";

export const dateStr = d => d.toLocaleDateString("en-CA");
export const today = () => dateStr(new Date());
export const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return dateStr(d);
};

const check = r => { if (r.error) throw r.error; return r.data; };

export async function listTasks(date) {
  return check(await sb.from("tasks").select("*")
    .eq("due_date", date).order("created_at"));
}

export async function addTask(title, date) {
  return check(await sb.from("tasks")
    .insert({ title, due_date: date }).select().single());
}

export async function setDone(task, done) {
  check(await sb.from("tasks")
    .update({ completed_at: done ? new Date().toISOString() : null })
    .eq("id", task.id));
  check(await sb.from("activity_log").insert({
    kind: done ? "task_completed" : "task_uncompleted", ref_id: task.id }));
}

export async function moveTask(task, toDate) {
  check(await sb.from("task_moves").insert({
    task_id: task.id, from_date: task.due_date, to_date: toDate }));
  check(await sb.from("tasks")
    .update({ due_date: toDate }).eq("id", task.id));
}
