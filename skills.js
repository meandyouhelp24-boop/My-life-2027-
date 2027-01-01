import { sb } from "./supa.js";
import { uploadPhoto, signedUrls, removePhotos } from "./photos.js";

const BUCKET = "skills";
const check = r => { if (r.error) throw r.error; return r.data; };
const tbl = t => sb.from(t);

export const STATUSES = { not_started: "Not started", learning: "Learning", in_progress: "In progress", completed: "Completed", paused: "Paused" };

export async function listSkills() { return check(await tbl("skills").select("*").order("created_at")); }

export async function skillOverview() {
  const [p, t] = await Promise.all([tbl("projects").select("skill_id,status"), tbl("skill_techniques").select("skill_id,done_at")]);
  return { projects: check(p), techniques: check(t) };
}

export async function getSkill(id) { return check(await tbl("skills").select("*").eq("id", id).single()); }

export async function addSkill({ name, category, preset, about, techniques }) {
  const skill = check(await tbl("skills").insert({ name, category, preset: preset || null, about: about || null }).select().single());
  if (techniques && techniques.length) check(await tbl("skill_techniques").insert(techniques.map(title => ({ skill_id: skill.id, title }))));
  return skill;
}

async function photoPaths(projectIds) {
  if (!projectIds.length) return [];
  return check(await tbl("project_photos").select("path").in("project_id", projectIds)).map(x => x.path);
}

export async function deleteSkill(skill) {
  const ids = check(await tbl("projects").select("id").eq("skill_id", skill.id)).map(p => p.id);
    const paths = (await photoPaths(ids)).concat(skill.cover_path ? [skill.cover_path] : []);
  check(await tbl("skills").delete().eq("id", skill.id));
  await removePhotos(BUCKET, paths);
}

export async function listTechniques(skillId) { return check(await tbl("skill_techniques").select("*").eq("skill_id", skillId).order("created_at")); }
export async function addTechnique(skillId, title) { return check(await tbl("skill_techniques").insert({ skill_id: skillId, title }).select().single()); }
export async function setTechniqueDone(t, done) { check(await tbl("skill_techniques").update({ done_at: done ? new Date().toISOString() : null }).eq("id", t.id)); }
export async function deleteTechnique(id) { check(await tbl("skill_techniques").delete().eq("id", id)); }

export async function listSkillNotes(skillId) { return check(await tbl("skill_notes").select("*").eq("skill_id", skillId).order("created_at", { ascending: false })); }
export async function addSkillNote(skillId, body) { return check(await tbl("skill_notes").insert({ skill_id: skillId, body }).select().single()); }
export async function deleteSkillNote(id) { check(await tbl("skill_notes").delete().eq("id", id)); }

export async function listProjects(skillId) { return check(await tbl("projects").select("*").eq("skill_id", skillId).order("created_at", { ascending: false })); }
export async function getProject(id) { return check(await tbl("projects").select("*").eq("id", id).single()); }
export async function addProject(skillId, f) { return check(await tbl("projects").insert({ skill_id: skillId, ...f }).select().single()); }

export async function updateProject(id, patch) {
  const p = { ...patch };
  if ("status" in p) p.completed_at = p.status === "completed" ? new Date().toISOString() : null;
  check(await tbl("projects").update(p).eq("id", id));
}

export async function deleteProject(project) {
  const paths = await photoPaths([project.id]);
  check(await tbl("projects").delete().eq("id", project.id));
  await removePhotos(BUCKET, paths);
}

export async function projectProgress(ids) {
  const map = new Map(ids.map(i => [i, { done: 0, total: 0 }]));
  if (!ids.length) return map;
  const rows = check(await tbl("project_tasks").select("project_id,done_at").in("project_id", ids));
  for (const r of rows) { const m = map.get(r.project_id); m.total++; if (r.done_at) m.done++; }
  return map;
}

export async function listProjectTasks(projectId) { return check(await tbl("project_tasks").select("*").eq("project_id", projectId).order("created_at")); }
export async function addProjectTask(projectId, title) { return check(await tbl("project_tasks").insert({ project_id: projectId, title }).select().single()); }
export async function setProjectTaskDone(t, done) { check(await tbl("project_tasks").update({ done_at: done ? new Date().toISOString() : null }).eq("id", t.id)); }
export async function deleteProjectTask(id) { check(await tbl("project_tasks").delete().eq("id", id)); }

export async function listProjectPhotos(projectId) {
  const rows = check(await tbl("project_photos").select("*").eq("project_id", projectId).order("created_at"));
  const urls = await signedUrls(BUCKET, rows.map(r => r.path));
  return rows.map(r => ({ ...r, url: urls.get(r.path) || null }));
}

export async function addProjectPhoto(projectId, kind, caption, file) {
  const path = await uploadPhoto(BUCKET, file);
  try {
    check(await tbl("project_photos").insert({ project_id: projectId, path, kind, caption: caption || null }));
  } catch (e) {
    await removePhotos(BUCKET, [path]);
    throw e;
  }
}

export async function deleteProjectPhoto(ph) {
  check(await tbl("project_photos").delete().eq("id", ph.id));
  await removePhotos(BUCKET, [ph.path]);
}

export async function setCover(skill, patch) {
  const base = { cover_src: null, cover_credit: null, cover_credit_url: null, cover_path: null };
  const row = check(await tbl("skills").update({ ...base, ...patch }).eq("id", skill.id).select().single());
  if (skill.cover_path && skill.cover_path !== row.cover_path) await removePhotos(BUCKET, [skill.cover_path]);
  return row;
}

export async function uploadCover(file) {
  return uploadPhoto(BUCKET, file);
}

export async function coverMap(list) {
  const paths = list.map(s => s.cover_path).filter(Boolean);
  const urls = await signedUrls(BUCKET, paths);
  return new Map(list.map(s => [s.id, s.cover_path ? (urls.get(s.cover_path) || null) : (s.cover_src || null)]));
}
