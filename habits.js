import { sb } from "./supa.js";

const check = r => { if (r.error) throw r.error; return r.data; };
const isoDow = d => (d.getDay() === 0 ? 7 : d.getDay());

export function isScheduled(h, dateStr) {
  if (dateStr < h.start_date) return false;
  const d = new Date(dateStr + "T00:00:00");
  if (h.repeat_type === "weekdays") return h.weekdays.includes(isoDow(d));
  const start = new Date(h.start_date + "T00:00:00");
  const days = Math.round((d - start) / 86400000);
  return days % h.every_n_days === 0;
}

export async function listHabits() {
  return check(await sb.from("habits").select("*")
    .is("archived_at", null).order("created_at"));
}

export async function addHabit(name, weekdays) {
  return check(await sb.from("habits")
    .insert({ name, weekdays }).select().single());
}

export async function entriesFor(date) {
  return check(await sb.from("habit_entries").select("*").eq("entry_date", date));
}

export async function setEntry(habit, date, status) {
  if (status === null) {
    check(await sb.from("habit_entries").delete()
      .eq("habit_id", habit.id).eq("entry_date", date));
    return;
  }
  check(await sb.from("habit_entries").upsert(
    { habit_id: habit.id, entry_date: date, status },
    { onConflict: "habit_id,entry_date" }));
  check(await sb.from("activity_log").insert({
    kind: status === "done" ? "habit_done" : "habit_skipped",
    ref_id: habit.id }));
}
