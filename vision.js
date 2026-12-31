import { sb } from "./supa.js";
import { uploadPhoto, signedUrls, removePhotos } from "./photos.js";
import { trackDownload } from "./photosearch.js";

const BUCKET = "scrapbook";
const check = r => { if (r.error) throw r.error; return r.data; };

export async function listVision() {
  const rows = check(await sb.from("vision_items").select("*").order("created_at", { ascending: false }));
  const urls = await signedUrls(BUCKET, rows.filter(r => r.photo_path).map(r => r.photo_path));
  return rows.map(r => ({ ...r, url: r.source_url || urls.get(r.photo_path) || null }));
}

export async function addVision(files, caption, goalId, onProgress) {
  let i = 0;
  for (const file of files) {
    i++;
    if (onProgress) onProgress(i);
    const path = await uploadPhoto(BUCKET, file);
    try {
      check(await sb.from("vision_items").insert({ photo_path: path, caption: caption || null, goal_id: goalId || null }));
    } catch (e) {
      await removePhotos(BUCKET, [path]);
      throw e;
    }
  }
}

export async function addVisionFromSearch(photo, caption, goalId) {
  check(await sb.from("vision_items").insert({
    source_url: photo.src,
    credit_name: photo.photographer,
    credit_url: photo.url,
    caption: caption || null,
    goal_id: goalId || null
  }));
  trackDownload(photo);
}

export async function deleteVision(item) {
  check(await sb.from("vision_items").delete().eq("id", item.id));
  if (item.photo_path) await removePhotos(BUCKET, [item.photo_path]);
}
