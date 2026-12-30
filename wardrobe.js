import { sb } from "./supa.js";

const BUCKET = "wardrobe";
const check = r => { if (r.error) throw r.error; return r.data; };

async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob(
    b => b ? ok(b) : no(new Error("Could not process the photo")),
    "image/jpeg", 0.85));
}

export async function listItems() {
  const items = check(await sb.from("wardrobe_items")
    .select("*").order("created_at", { ascending: false }));
  const paths = items.filter(i => i.photo_path).map(i => i.photo_path);
  if (paths.length) {
    const signed = check(await sb.storage.from(BUCKET).createSignedUrls(paths, 3600));
    const map = new Map(signed.map(s => [s.path, s.signedUrl]));
    for (const i of items) i.url = map.get(i.photo_path) || null;
  }
  return items;
}

export async function addItem({ name, category, colour, file }) {
  const { data: { session } } = await sb.auth.getSession();
  let path = null;
  if (file) {
    const blob = await shrink(file);
    path = session.user.id + "/" + crypto.randomUUID() + ".jpg";
    const up = await sb.storage.from(BUCKET)
      .upload(path, blob, { contentType: "image/jpeg" });
    if (up.error) throw up.error;
  }
  const r = await sb.from("wardrobe_items")
    .insert({ name, category, colour, photo_path: path }).select().single();
  if (r.error) {
    if (path) await sb.storage.from(BUCKET).remove([path]);
    throw r.error;
  }
  return r.data;
}

export async function deleteItem(item) {
  check(await sb.from("wardrobe_items").delete().eq("id", item.id));
  if (item.photo_path) await sb.storage.from(BUCKET).remove([item.photo_path]);
}
