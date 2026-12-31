import { h, cover, segments, guard } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { progressBar, pctOf, statusChip } from "../widgets.js";
import { STATUSES, getSkill, getProject, updateProject, deleteProject, listProjectTasks, addProjectTask,
  setProjectTaskDone, deleteProjectTask, listProjectPhotos, addProjectPhoto, deleteProjectPhoto } from "../skills.js";

const KINDS = [["inspiration", "Inspiration"], ["progress", "Progress"], ["final", "Finished project"]];
const field = (label, el) => h("label", { class: "field" }, h("span", null, label), el);

async function details(p, project, skill) {
  const tasks = await listProjectTasks(project.id);
  const done = tasks.filter(t => t.done_at).length;
  const status = h("select", null, Object.entries(STATUSES).map(([v, n]) => h("option", { value: v }, n)));
  status.value = project.status;
  const start = h("input", { type: "date" });
  start.value = project.start_date || "";
  const target = h("input", { type: "date" });
  target.value = project.target_date || "";
  const desc = h("textarea", { maxlength: "3000", placeholder: "What are you making and why?" });
  desc.value = project.description || "";
  const mats = h("textarea", { maxlength: "3000", placeholder: "Materials needed" });
  mats.value = project.materials || "";
  const msg = h("p", { class: "hint" });
  const form = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    await updateProject(project.id, { status: status.value, start_date: start.value || null, target_date: target.value || null, description: desc.value.trim() || null, materials: mats.value.trim() || null });
    msg.textContent = "Saved.";
  }) }, field("Status", status), field("Start date", start), field("Target completion date", target),
    field("Description", desc), field("Materials", mats), h("button", { class: "btn" }, "Save details"), msg);
  p.append(statusChip(project.status, STATUSES[project.status]),
    h("p", { class: "hint" }, "Progress: " + done + "/" + tasks.length + " tasks done"),
    progressBar(pctOf(done, tasks.length)), form,
    h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => {
      if (!confirm("Delete this project and its photos? This cannot be undone.")) return;
      await deleteProject(project);
      location.hash = "#/create/skills/" + skill.id;
    }) }, "Delete this project"));
}

async function tasks(p, project) {
  const ul = h("ul", { class: "list" });
  const meter = h("div");
  const draw = async () => {
    const list = await listProjectTasks(project.id);
    const done = list.filter(t => t.done_at).length;
    meter.replaceChildren(h("p", { class: "hint" }, done + " of " + list.length + " done"), progressBar(pctOf(done, list.length)));
    ul.replaceChildren();
    if (!list.length) ul.append(h("li", { class: "empty" }, "Break your project into small steps."));
    for (const t of list) {
      const cb = h("input", { type: "checkbox" });
      cb.checked = !!t.done_at;
      cb.addEventListener("change", guard(async () => { await setProjectTaskDone(t, cb.checked); await draw(); }));
      ul.append(h("li", { class: "row" + (t.done_at ? " done" : "") },
        h("label", { class: "check" }, cb, h("span", null, t.title)),
        h("button", { type: "button", class: "btn ghost small", "aria-label": "Remove", onclick: guard(async () => { await deleteProjectTask(t.id); await draw(); }) }, "\u2715")));
    }
  };
  const input = h("input", { placeholder: "Add a step", maxlength: "200", required: true });
  const form = h("form", { class: "inline", onsubmit: guard(async e => {
    e.preventDefault();
    await addProjectTask(project.id, input.value.trim());
    input.value = "";
    await draw();
  }) }, input, h("button", { class: "btn" }, "Add"));
  p.append(meter, ul, form);
  await draw();
}

async function photos(p, project) {
  const gallery = h("div");
  const draw = async () => {
    const list = await listProjectPhotos(project.id);
    gallery.replaceChildren();
    if (!list.length) gallery.append(h("p", { class: "empty" }, "No photos yet."));
    for (const [kind, label] of KINDS) {
      const group = list.filter(x => x.kind === kind);
      if (!group.length) continue;
      gallery.append(h("h3", null, label), h("div", { class: "gallery" }, group.map(ph =>
        h("figure", { class: "polaroid" },
          ph.url ? h("img", { src: ph.url, alt: ph.caption || label, loading: "lazy" }) : null,
          h("figcaption", null, ph.caption || "",
            h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => {
              if (!confirm("Delete this photo?")) return;
              await deleteProjectPhoto(ph);
              await draw();
            }) }, "Delete"))))));
    }
  };
  const file = h("input", { type: "file", accept: "image/*", required: true });
  const kind = h("select", null, KINDS.map(([v, n]) => h("option", { value: v }, n)));
  kind.value = "progress";
  const caption = h("input", { placeholder: "Caption (optional)", maxlength: "150" });
  const status = h("p", { class: "hint" });
  const form = h("form", { class: "stack", onsubmit: async e => {
    e.preventDefault();
    status.textContent = "Saving...";
    try {
      await addProjectPhoto(project.id, kind.value, caption.value.trim(), file.files[0]);
      form.reset();
      kind.value = "progress";
      status.textContent = "Saved.";
      await draw();
    } catch (err) { status.textContent = "Could not save: " + err.message; }
  } }, file, kind, caption, h("button", { class: "btn" }, "Add photo"), status);
  p.append(h("details", { class: "sheet" }, h("summary", { class: "btn" }, "+ Add a photo"), form), gallery);
  await draw();
}

function reflection(p, project) {
  const box = h("textarea", { maxlength: "5000", placeholder: "What went well? What would you do differently? How do you feel about it?" });
  box.value = project.reflection || "";
  const msg = h("p", { class: "hint" });
  const form = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    await updateProject(project.id, { reflection: box.value.trim() || null });
    msg.textContent = "Saved.";
  }) }, box, h("button", { class: "btn" }, "Save reflection"), msg);
  p.append(form);
}

export async function projectView(root, skillId, projectId) {
  const [skill, project] = await Promise.all([getSkill(skillId), getProject(projectId)]);
  const seg = segments([
    { label: "Details", render: p => details(p, project, skill) },
    { label: "Steps", render: p => tasks(p, project) },
    { label: "Photos", render: p => photos(p, project) },
    { label: "Reflection", render: p => reflection(p, project) }]);
  root.append(cover({ ...SECTIONS.skills, title: project.title, tag: skill.name }), h("div", { class: "pad" }, seg));
  seg.open(0);
}
