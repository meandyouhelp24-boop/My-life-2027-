import { sb } from "./supa.js";
import { uploadPhoto, signedUrls, removePhotos } from "./photos.js";
import { trackDownload } from "./photosearch.js";

const BUCKET = "scrapbook";
const check = r => { if (r.error) throw r.error; return r.data; };
const ROT = [-3, 2, -1.5, 3];
const round = n => Math.round(n * 100) / 100;

export const layoutFor = i => ({ x: 4 + (i % 2) * 48, y: 3 + (Math.floor(i / 2) * 24) % 72, w: 44, rot: ROT[i % 4], z: i + 1 });

export async function listVision() {
  const rows = check(await sb.from("vision_items").select("*").order("created_at"));
  const urls = await signedUrls(BUCKET, rows.filter(r => r.photo_path).map(r => r.photo_path));
  return rows.map((r, i) => {
    const d = layoutFor(i);
    return {
      ...r,
      url: r.source_url || urls.get(r.photo_path) || null,
      x: r.x ?? d.x, y: r.y ?? d.y, w: r.w ?? d.w, rot: r.rot ?? d.rot, z: r.z ?? d.z
    };
  });
}

export async function addVision(files, caption, goalId, onProgress, startIndex = 0) {
  let i = 0;
  for (const file of files) {
    if (onProgress) onProgress(i + 1);
    const path = await uploadPhoto(BUCKET, file);
    try {
      check(await sb.from("vision_items").insert({
        kind: "photo", photo_path: path, caption: caption || null, goal_id: goalId || null, ...layoutFor(startIndex + i)
      }));
    } catch (e) {
      await removePhotos(BUCKET, [path]);
      throw e;
    }
    i++;
  }
}

export async function addVisionFromSearch(photo, caption, goalId, index = 0) {
  check(await sb.from("vision_items").insert({
    kind: "photo",
    source_url: photo.src,
    credit_name: photo.photographer,
    credit_url: photo.url,
    caption: caption || null,
    goal_id: goalId || null,
    ...layoutFor(index)
  }));
  trackDownload(photo);
}

export async function addText(body, color, index = 0) {
  check(await sb.from("vision_items").insert({
    kind: "text", body, color, x: 10, y: 8 + (index * 9) % 70, w: 46, rot: -2, z: index + 1
  }));
}

export async function addSticker(emoji, index = 0) {
  check(await sb.from("vision_items").insert({
    kind: "sticker", body: emoji, x: 60, y: 10 + (index * 11) % 70, w: 16, rot: 6, z: index + 1
  }));
}

export async function updateVisionItem(it) {
  check(await sb.from("vision_items").update({
    x: round(it.x), y: round(it.y), w: round(it.w), rot: round(it.rot), z: it.z, body: it.body ?? null, color: it.color ?? null
  }).eq("id", it.id));
}

export async function deleteVision(item) {
  check(await sb.from("vision_items").delete().eq("id", item.id));
  if (item.photo_path) await removePhotos(BUCKET, [item.photo_path]);
}

export async function getBackground() {
  const r = await sb.from("vision_settings").select("background").maybeSingle();
  return (r.data && r.data.background) || "cork";
}

export async function setBackground(background) {
  check(await sb.from("vision_settings").upsert({ background }, { onConflict: "user_id" }));
}
