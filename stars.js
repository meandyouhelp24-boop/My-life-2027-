import { sb } from "./supa.js";

export async function listStars() {
  const r = await sb.rpc("check_stars");
  if (r.error) throw r.error;
  const { data, error } = await sb.from("stars")
    .select("*").order("awarded_at", { ascending: false });
  if (error) throw error;
  return data;
}
