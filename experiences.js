import { sb } from "./supa.js";
import { uploadPhoto, signedUrls, removePhotos } from "./photos.js";

const check = r => { if (r.error) throw r.error; return r.data; };
const BUCKET = "experiences";

export const KINDS = { place: "Places", food: "Foods", event: "Events", milestone: "Milestones" };
export const PAPERS = ["cream", "sage", "blush", "gold", "sky"];
export const STICKERS = ["\u{1F338}", "\u2B50", "\u2764\uFE0F", "\u{1F370}", "\u2708\uFE0F", "\u{1F389}", "\u{1F33F}", "\u{1F4CD}", "\u2600\uFE0F", "\u{1F4F8}"];

export async function listExperiences() {
  return check(await sb.from("experiences").select("*")
    .order("happened_on", { ascending: false }).order("created_at", { ascending: false }));
}

export async function addExperience(row, files) {
  const photo_paths = [];
  for (const f of files) photo_paths.push(await uploadPhoto(BUCKET, f));
  return check(await sb.from("experiences").insert({ ...row, photo_paths }).select().single());
}

export async function addPhotos(e, files) {
  const paths = [...(e.photo_paths || [])];
  for (const f of files) paths.push(await uploadPhoto(BUCKET, f));
  return check(await sb.from("experiences").update({ photo_paths: paths }).eq("id", e.id).select().single());
}

export async function deleteExperience(e) {
  check(await sb.from("experiences").delete().eq("id", e.id));
  await removePhotos(BUCKET, e.photo_paths || []);
}

export async function photoUrls(list) {
  return signedUrls(BUCKET, list.flatMap(e => e.photo_paths || []));
}
