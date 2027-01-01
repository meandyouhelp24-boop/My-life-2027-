import { h, segments, guard } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { PRESETS } from "../skillpresets.js";
import { progressBar, pctOf, statusChip, fmtDate } from "../widgets.js";
import { STATUSES, getSkill, deleteSkill, listTechniques, addTechnique, setTechniqueDone, deleteTechnique,
  listSkillNotes, addSkillNote, deleteSkillNote, listProjects, projectProgress, addProject, coverMap } from "../skills.js";
import { coverPicker, loadCoverCss, creditLine, skillCover } from "./coverpicker.js";

const stat = (label, value) => h("div", { class: "stat" }, h("b", null, value), h("small", null, label));

async function overview(p, skill, preset, redraw) {
  const [tech, projects] = await Promise.all([listTechniques(skill.id), listProjects(skill.id)]);
  const done = tech.filter(t => t.done_at).length;
  p.append(
    skill.about ? h("div", { class: "note" }, h("b", null, "Why I'm learning this"), h("p", null, skill.about)) : null,
    h("p", { class: "lead" }, preset ? preset.intro : "Your own space for learning " + skill.name + ". Add techniques to practise, start projects and keep notes."),
    h("div", { class: "glance three" },
      stat("techniques practised", done + "/" + tech.length),
      stat("projects", String(projects.length)),
      stat("completed", String(projects.filter(x => x.status === "completed").length))),
    h("details", { class: "sheet" }, h("summary", { class: "btn ghost small" }, "Change cover picture"),
      coverPicker(skill, row => { Object.assign(skill, row); redraw(); })),
    preset ? h("div", { class: "card" }, h("h2", null, "Materials and equipment"), h("ul", null, preset.materials.map(m => h("li", null, m)))) : null,
    preset ? h("div", { class: "card" }, h("h2", null, "How to begin"), h("ol", null, preset.steps.map(m => h("li", null, m)))) : null,
    h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => {
      if (!confirm("Delete " + skill.name + " and all its projects, photos and notes? This cannot be undone.")) return;
      await deleteSkill(skill);
      location.hash = "#/create/skills";
    }) }, "Delete this skill"));
}

async function techniques(p, skill) {
  const ul = h("ul", { class: "list" });
  const meter = h("div");
  const draw = async () => {
    const list = await listTechniques(skill.id);
    const done = list.filter(t => t.done_at).length;
    meter.replaceChildren(h("p", { class: "hint" }, done + " of " + list.length + " practised"), progressBar(pctOf(done, list.length)));
    ul.replaceChildren();
    if (!list.length) ul.append(h("li", { class: "empty" }, "No techniques yet. Add the first one below."));
    for (const t of list) {
      const cb = h("input", { type: "checkbox" });
      cb.checked = !!t.done_at;
      cb.addEventListener("change", guard(async () => { await setTechniqueDone(t, cb.checked); await draw(); }));
      ul.append(h("li", { class: "row" + (t.done_at ? " done" : "") },
        h("label", { class: "check" }, cb, h("span", null, t.title)),
        h("button", { type: "button", class: "btn ghost small", "aria-label": "Remove", onclick: guard(async () => { await deleteTechnique(t.id); await draw(); }) }, "\u2715")));
    }
  };
  const input = h("input", { placeholder: "Add a technique to practise", maxlength: "150", required: true });
  const form = h("form", { class: "inline", onsubmit: guard(async e => {
    e.preventDefault();
    await addTechnique(skill.id, input.value.trim());
    input.value = "";
    await draw();
  }) }, input, h("button", { class: "btn" }, "Add"));
  p.append(meter, ul, form);
  await draw();
}

async function projects(p, skill) {
  const list = h("div");
  const projs = await listProjects(skill.id);
  const prog = await projectProgress(projs.map(x => x.id));
  if (!projs.length) list.append(h("p", { class: "empty" }, "No projects yet. Start your first one below."));
  for (const pr of projs) {
    const g = prog.get(pr.id);
    list.append(h("a", { class: "project-card", href: "#/create/skills/" + skill.id + "/" + pr.id },
      statusChip(pr.status, STATUSES[pr.status]),
      h("h3", null, pr.title),
      pr.target_date ? h("p", { class: "hint" }, "Target: " + fmtDate(pr.target_date)) : null,
      progressBar(pctOf(g.done, g.total)),
      h("small", null, g.done + "/" + g.total + " tasks done")));
  }
  const title = h("input", { placeholder: "Project name, e.g. My first crochet handbag", maxlength: "150", required: true });
  const desc = h("textarea", { placeholder: "What are you making?", maxlength: "3000" });
  const mats = h("textarea", { placeholder: "Materials needed", maxlength: "3000" });
  const status = h("select", null, Object.entries(STATUSES).map(([v, n]) => h("option", { value: v }, n)));
  const start = h("input", { type: "date" });
  const target = h("input", { type: "date" });
  const form = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    const pr = await addProject(skill.id, { title: title.value.trim(), description: desc.value.trim() || null, materials: mats.value.trim() || null, status: status.value, start_date: start.value || null, target_date: target.value || null });
    location.hash = "#/create/skills/" + skill.id + "/" + pr.id;
  }) }, title, desc, mats,
    h("label", { class: "field" }, h("span", null, "Status"), status),
    h("label", { class: "field" }, h("span", null, "Start date"), start),
    h("label", { class: "field" }, h("span", null, "Target completion date"), target),
    h("button", { class: "btn" }, "Start project"));
  p.append(h("details", { class: "sheet" }, h("summary", { class: "btn" }, "+ New project"), form), list);
}

async function notes(p, skill) {
  const box = h("div");
  const draw = async () => {
    const list = await listSkillNotes(skill.id);
    box.replaceChildren();
    if (!list.length) box.append(h("p", { class: "empty" }, "No notes yet."));
    for (const n of list) {
      box.append(h("article", { class: "page-entry" },
        h("span", { class: "script" }, new Date(n.created_at).toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long" })),
        h("p", null, n.body),
        h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => { if (!confirm("Delete this note?")) return; await deleteSkillNote(n.id); await draw(); }) }, "Delete")));
    }
  };
  const body = h("textarea", { placeholder: "What did you learn or notice today?", maxlength: "5000", required: true });
  const form = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    await addSkillNote(skill.id, body.value.trim());
    form.reset();
    await draw();
  }) }, body, h("button", { class: "btn" }, "Save note"));
  p.append(form, box);
  await draw();
}

export async function skillSpace(root, skillId) {
  loadCoverCss();
  const skill = await getSkill(skillId);
  const preset = PRESETS[skill.preset] || null;
  const head = h("div");
  const redraw = async () => {
    const m = await coverMap([skill]);
    head.replaceChildren(skillCover(skill, m.get(skill.id), SECTIONS.skills), creditLine(skill));
  };
  await redraw();
  const seg = segments([
    { label: "Overview", render: p => overview(p, skill, preset, redraw) },
    { label: "Techniques", render: p => techniques(p, skill) },
    { label: "Projects", render: p => projects(p, skill) },
    { label: "Notes", render: p => notes(p, skill) }]);
  root.append(head, h("div", { class: "pad" }, seg));
  seg.open(0);
}
