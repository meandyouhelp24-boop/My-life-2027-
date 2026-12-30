import { sb } from "./supa.js";
import { isScheduled, listHabits } from "./habits.js";
import { today } from "./tasks.js";
import { addDays } from "./dates.js";

export async function weekSummary() {
  const habits = await listHabits();
  const to = today();
  const from = addDays(to, -6);
  const { data, error } = await sb.from("habit_entries")
    .select("habit_id,entry_date,status")
    .gte("entry_date", from).lte("entry_date", to);
  if (error) throw error;
  const c = { done: 0, skipped: 0, notDone: 0, notScheduled: 0 };
  for (let i = 0; i < 7; i++) {
    const d = addDays(from, i);
    for (const h of habits) {
      if (!isScheduled(h, d)) { c.notScheduled++; continue; }
      const e = data.find(x => x.habit_id === h.id && x.entry_date === d);
      if (e) c[e.status]++;
      else if (d < to) c.notDone++;
    }
  }
  return c;
}
