import { sb } from "./supa.js";

const check = r => { if (r.error) throw r.error; return r.data; };

async function uid() {
  const { data: { session } } = await sb.auth.getSession();
  return session.user.id;
}

export async function monthState(month) {
  const [p, r] = await Promise.all([
    sb.from("monthly_progress").select("item").eq("month", month),
    sb.from("monthly_reflections").select("body").eq("month", month).maybeSingle()
  ]);
  return { done: new Set(check(p).map(x => x.item)), body: (check(r) || {}).body || "" };
}

export async function setItem(month, item, on) {
  if (on) {
    check(await sb.from("monthly_progress").upsert({ user_id: await uid(), month, item }, { onConflict: "user_id,month,item" }));
  } else {
    check(await sb.from("monthly_progress").delete().eq("month", month).eq("item", item));
  }
}

export async function saveReflection(month, body) {
  check(await sb.from("monthly_reflections").upsert(
    { user_id: await uid(), month, body, updated_at: new Date().toISOString() },
    { onConflict: "user_id,month" }));
}
