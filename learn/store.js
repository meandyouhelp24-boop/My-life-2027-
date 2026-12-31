import { sb } from "../supa.js";

const ok = r => { if (r.error) throw new Error(r.error.message); return r.data; };

async function uid() {
  const { data } = await sb.auth.getSession();
  if (!data.session) throw new Error("Please sign in again.");
  return data.session.user.id;
}

export async function getProgress(journeyId) {
  const rows = ok(await sb.from("lesson_progress")
    .select("lesson_id,done,note,answers,completed_at")
    .like("lesson_id", journeyId + "-w%"));
  return new Map(rows.map(r => [r.lesson_id, r]));
}

export async function saveProgress(lessonId, patch) {
  const user = await uid();
  ok(await sb.from("lesson_progress").upsert(
    { user_id: user, lesson_id: lessonId, ...patch, updated_at: new Date().toISOString() },
    { onConflict: "user_id,lesson_id" }));
}
