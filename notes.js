import { sb } from "./supa.js";

const check = r => { if (r.error) throw r.error; return r.data; };

export async function listNotes() {
  return check(await sb.from("notes").select("*")
    .order("created_at", { ascending: false }).limit(20));
}

export async function addNote(body) {
  return check(await sb.from("notes").insert({ body }).select().single());
}

export async function deleteNote(id) {
  check(await sb.from("notes").delete().eq("id", id));
}
