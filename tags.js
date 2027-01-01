import { sb } from "./supa.js";

const check = r => { if (r.error) throw r.error; return r.data; };

export async function listTags() {
  return check(await sb.from("banner_tags").select("*").order("created_at"));
}

export async function addTag(text) {
  return check(await sb.from("banner_tags").insert({ text }).select().single());
}

export async function removeTag(id) {
  check(await sb.from("banner_tags").delete().eq("id", id));
}
