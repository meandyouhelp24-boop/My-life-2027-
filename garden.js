import { sb } from "./supa.js";
import { uploadPhoto, signedUrls, removePhotos } from "./photos.js";

const check = r => { if (r.error) throw r.error; return r.data; };
const BUCKET = "garden";

export const KINDS = { herb: "Herb", vegetable: "Vegetable", flower: "Flower", indoor: "Indoor plant", other: "Other" };

export async function listPlants() {
  return check(await sb.from("plants").select("*").order("created_at", { ascending: false }));
}

export async function addPlant(row) {
  return check(await sb.from("plants").insert(row).select().single());
}

export async function waterPlant(id, day) {
  check(await sb.from("plants").update({ last_watered: day }).eq("id", id));
}

export async function deletePlant(plant, photos) {
  check(await sb.from("plants").delete().eq("id", plant.id));
  await removePhotos(BUCKET, photos.map(p => p.path));
}

export async function listPlantPhotos() {
  return check(await sb.from("plant_photos").select("*").order("taken_on").order("created_at"));
}

export async function addPlantPhoto(plantId, file) {
  const path = await uploadPhoto(BUCKET, file);
  return check(await sb.from("plant_photos").insert({ plant_id: plantId, path }).select().single());
}

export async function deletePlantPhoto(photo) {
  check(await sb.from("plant_photos").delete().eq("id", photo.id));
  await removePhotos(BUCKET, [photo.path]);
}

export async function plantUrls(photos) {
  return signedUrls(BUCKET, photos.map(p => p.path));
}
