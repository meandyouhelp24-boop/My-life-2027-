import { sb } from "./supa.js";

const check = r => { if (r.error) throw r.error; return r.data; };
const utc = s => Date.parse(s + "T00:00:00Z");

export const REPEATS = { daily: "Every day", every_two_days: "Every 2 days", saturday: "Every Saturday" };
export const WHEN = { both: "School days and holidays", school: "School days only", holiday: "Holidays only" };

async function uid() {
  const { data: { session } } = await sb.auth.getSession();
  return session.user.id;
}

export async function getMode() {
  const r = check(await sb.from("chore_list_settings").select("mode").maybeSingle());
  return r ? r.mode : "school";
}

export async function setMode(mode) {
  check(await sb.from("chore_list_settings").upsert({ user_id: await uid(), mode }, { onConflict: "user_id" }));
}

export async function listRules() {
  return check(await sb.from("chore_rules").select("*").is("archived_at", null).order("starts_on").order("title"));
}

export async function addRule(r) {
  return check(await sb.from("chore_rules").insert(r).select().single());
}

export async function removeRule(id) {
  check(await sb.from("chore_rules").update({ archived_at: new Date().toISOString() }).eq("id", id));
}

export async function ticksFor(day) {
  return check(await sb.from("chore_ticks").select("chore_id").eq("day", day));
}

export async function setTick(choreId, day, on) {
  if (on) {
    check(await sb.from("chore_ticks").upsert({ user_id: await uid(), chore_id: choreId, day }, { onConflict: "user_id,chore_id,day" }));
  } else {
    check(await sb.from("chore_ticks").delete().eq("chore_id", choreId).eq("day", day));
  }
}

export function dueOn(r, day, mode) {
  if (day < r.starts_on) return false;
  if (r.applies_in !== "both" && r.applies_in !== mode) return false;
  if (r.repeat_rule === "saturday") return new Date(utc(day)).getUTCDay() === 6;
  if (r.repeat_rule === "every_two_days") return Math.round((utc(day) - utc(r.starts_on)) / 86400000) % 2 === 0;
  return true;
}
