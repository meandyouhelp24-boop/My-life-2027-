import { sb } from "./supa.js";
import { uploadPhoto, removePhotos, signedUrls } from "./photos.js";

const BUCKET = "scrapbook";
const check = r => { if (r.error) throw r.error; return r.data; };

export const THEMES = [["lined", "Lined paper"], ["news", "Newspaper"], ["kraft", "Kraft paper"], ["bloom", "Blush bloom"], ["garden", "Sage garden"], ["gold", "Golden hour"], ["night", "Forest night"]];
export const FONTS = [["hand", "Handwritten"], ["type", "Typewriter"], ["serif", "Elegant"], ["clean", "Clean"]];
export const STICKERS = ["\u{1F338}", "\u{1F33F}", "\u2B50", "\u2615", "\u{1F4DA}", "\u{1F380}", "\u2728", "\u{1F49B}", "\u{1F98B}", "\u{1F343}", "\u{1F319}", "\u{1F9F5}"];

export async function listNotes() {
  const rows = check(await sb.from("notes").select("*").order("created_at", { ascending: false }));
  const urls = await signedUrls(BUCKET, rows.filter(r => r.photo_path).map(r => r.photo_path));
  return rows.map(r => ({ ...r, url: r.photo_path ? urls.get(r.photo_path) || null : null }));
}

export async function addNote({ title, body, theme, font, sticker, file }) {
  const path = file ? await uploadPhoto(BUCKET, file) : null;
  try {
    check(await sb.from("notes").insert({ title: title || null, body, theme, font, sticker: sticker || null, photo_path: path }));
  } catch (e) {
    if (path) await removePhotos(BUCKET, [path]);
    throw e;
  }
}

export async function updateNote(note, { title, body, theme, font, sticker, file, removePhoto }) {
  let path = note.photo_path;
  let newPath = null;
  if (file) { newPath = await uploadPhoto(BUCKET, file); path = newPath; }
  else if (removePhoto) path = null;
  try {
    check(await sb.from("notes").update({ title: title || null, body, theme, font, sticker: sticker || null, photo_path: path }).eq("id", note.id));
  } catch (e) {
    if (newPath) await removePhotos(BUCKET, [newPath]);
    throw e;
  }
  if (note.photo_path && note.photo_path !== path) await removePhotos(BUCKET, [note.photo_path]);
}

export async function deleteNote(note) {
  check(await sb.from("notes").delete().eq("id", note.id));
  if (note.photo_path) await removePhotos(BUCKET, [note.photo_path]);
}
