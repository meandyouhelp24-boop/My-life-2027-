import { sb } from "./supa.js";

const TABLES = ["profiles", "tasks", "task_moves", "activity_log",
  "habits", "habit_entries", "notes", "goals", "stars",
  "reminders", "wardrobe_items", "skills", "skill_techniques",
  "skill_notes", "projects", "project_tasks", "project_photos",
  "vision_items"];

export async function exportAll() {
  const out = { app: "MY LIFE 2027", exported_at: new Date().toISOString() };
  for (const t of TABLES) {
    const { data, error } = await sb.from(t).select("*");
    if (error) throw error;
    out[t] = data;
  }
  const blob = new Blob([JSON.stringify(out, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "my-life-2027-backup-" + new Date().toLocaleDateString("en-CA") + ".json";
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
