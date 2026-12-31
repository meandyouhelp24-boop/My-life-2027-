import { sb } from "./supa.js";

const check = r => { if (r.error) throw r.error; return r.data; };

export async function listGoals() {
  return check(await sb.from("goals").select("*").order("created_at"));
}

export async function addGoal(title, kind) {
  return check(await sb.from("goals").insert({ title, kind }).select().single());
}

export async function setGoalDone(goal, done) {
  check(await sb.from("goals")
    .update({ achieved_at: done ? new Date().toISOString() : null })
    .eq("id", goal.id));
  if (done) {
    check(await sb.from("activity_log")
      .insert({ kind: "goal_achieved", ref_id: goal.id }));
  }
}
