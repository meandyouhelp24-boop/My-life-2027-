import { sb } from "./supa.js";

async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob(
    b => b ? ok(b) : no(new Error("Could not process the photo")), "image/jpeg", 0.85));
}

export async function uploadPhoto(bucket, file) {
  const { data: { session } } = await sb.auth.getSession();
  const blob = await shrink(file);
  const path = session.user.id + "/" + crypto.randomUUID() + ".jpg";
  const up = await sb.storage.from(bucket).upload(path, blob, { contentType: "image/jpeg" });
  if (up.error) throw up.error;
  return path;
}

export async function signedUrls(bucket, paths) {
  if (!paths.length) return new Map();
  const { data, error } = await sb.storage.from(bucket).createSignedUrls(paths, 3600);
  if (error) throw error;
  return new Map(data.map(s => [s.path, s.signedUrl]));
}

export async function removePhotos(bucket, paths) {
  if (paths.length) await sb.storage.from(bucket).remove(paths);
}
