import { sb } from "./supa.js";

const check = r => { if (r.error) throw r.error; return r.data; };

async function uid() {
  const { data: { session } } = await sb.auth.getSession();
  return session.user.id;
}

export async function getLevel() {
  const r = check(await sb.from("reading_settings").select("level").maybeSingle());
  return r ? r.level : "standard";
}

export async function setLevel(level) {
  check(await sb.from("reading_settings").upsert({ user_id: await uid(), level }, { onConflict: "user_id" }));
}

export async function logRows() {
  return check(await sb.from("reading_log").select("*").order("day", { ascending: false }).limit(400));
}

export async function saveLog(day, kind, ref, page, note) {
  check(await sb.from("reading_log").upsert(
    { user_id: await uid(), day, kind, ref, page, note: note || null },
    { onConflict: "user_id,day,kind" }));
}

export async function fetchPassage(ref, translation) {
  const r = await fetch("https://bible-api.com/" + encodeURIComponent(ref) + "?translation=" + translation);
  if (!r.ok) throw new Error("Could not load " + ref + " (" + r.status + ")");
  const d = await r.json();
  return { reference: d.reference || ref, verses: (d.verses || []).map(v => ({ n: v.verse, text: String(v.text).replace(/\s+/g, " ").trim() })) };
}
