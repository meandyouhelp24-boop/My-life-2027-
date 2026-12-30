import { sb } from "./supa.js";

const check = r => { if (r.error) throw r.error; return r.data; };

export const dueTime = r => new Date(r.snoozed_until || r.remind_at);
export const isDue = r => r.enabled && !r.dismissed_at && dueTime(r) <= new Date();

export async function listReminders() {
  return check(await sb.from("reminders").select("*")
    .is("dismissed_at", null).order("remind_at"));
}

export async function addReminder(title, kind, whenIso) {
  return check(await sb.from("reminders")
    .insert({ title, kind, remind_at: whenIso }).select().single());
}

export async function updateReminder(id, patch) {
  check(await sb.from("reminders").update(patch).eq("id", id));
}

export async function deleteReminder(id) {
  check(await sb.from("reminders").delete().eq("id", id));
}

export const dismiss = r =>
  updateReminder(r.id, { dismissed_at: new Date().toISOString() });

export const snooze = (r, minutes) =>
  updateReminder(r.id, {
    snoozed_until: new Date(Date.now() + minutes * 60000).toISOString() });

export function snoozeTomorrow(r) {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return updateReminder(r.id, { snoozed_until: d.toISOString() });
}
