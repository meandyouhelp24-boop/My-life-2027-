import { sb } from "./supa.js";

const check = r => { if (r.error) throw r.error; return r.data; };

export async function listPiggies() {
  return check(await sb.from("piggy_goals").select("*").order("created_at"));
}

export async function addPiggy(title, items) {
  const target_cents = items.reduce((a, i) => a + i.cents, 0);
  return check(await sb.from("piggy_goals").insert({ title, items, target_cents }).select().single());
}

export async function updatePiggy(id, patch) {
  return check(await sb.from("piggy_goals").update(patch).eq("id", id).select().single());
}

export async function deletePiggy(id) {
  check(await sb.from("piggy_goals").delete().eq("id", id));
}
