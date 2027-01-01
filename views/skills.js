import { h, cover, guard } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { PRESETS, CATEGORIES } from "../skillpresets.js";
import { progressBar, pctOf } from "../widgets.js";
import { listSkills, skillOverview, addSkill, coverMap } from "../skills.js";
import { skillSpace } from "./skillspace.js";
import { projectView } from "./project.js";
import { loadCoverCss } from "./coverpicker.js";

export async function skillsView(root, id, args) {
  if (args && args[1]) return projectView(root, args[0], args[1]);
  if (args && args[0]) return skillSpace(root, args[0]);

  loadCoverCss();
  const s = SECTIONS.skills;
  const [skills, ov] = await Promise.all([listSkills(), skillOverview()]);
  const covers = await coverMap(skills);
  const list = h("div");
  if (!skills.length) list.append(h("p", { class: "empty" }, "No skills yet. Add the first one you want to learn."));
  for (const c of [...new Set(skills.map(k => k.category))]) {
    list.append(h("h2", { class: "cat-title" }, c));
    for (const k of skills.filter(x => x.category === c)) {
      const tech = ov.techniques.filter(t => t.skill_id === k.id);
      const done = tech.filter(t => t.done_at).length;
      const n = ov.projects.filter(p => p.skill_id === k.id).length;
      const img = covers.get(k.id);
      list.append(h("a", { class: "skill-card", href: "#/create/skills/" + k.id },
        img ? h("img", { class: "sk-cover", src: img, alt: "", loading: "lazy" }) : null,
        h("h3", null, k.name),
        h("p", { class: "hint" }, n + (n === 1 ? " project" : " projects") + " \u00B7 " + done + "/" + tech.length + " techniques practised"),
        progressBar(pctOf(done, tech.length))));
    }
  }

  const preset = h("select", null,
    h("option", { value: "" }, "Start from a skill..."),
    Object.entries(PRESETS).map(([k, p]) => h("option", { value: k }, p.name)),
    h("option", { value: "other" }, "Something else (my own)"));
  const name = h("input", { placeholder: "Skill name", maxlength: "100", required: true });
  const cat = h("input", { list: "skill-cats", placeholder: "Category (choose or type your own)", maxlength: "60", required: true });
  const dl = h("datalist", { id: "skill-cats" }, CATEGORIES.map(c => h("option", { value: c })));
  const about = h("textarea", { placeholder: "Why do you want to learn this? (optional)", maxlength: "1000" });
  preset.addEventListener("change", () => {
    const p = PRESETS[preset.value];
    if (p) { name.value = p.name; cat.value = p.category; }
  });
  const form = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    const p = PRESETS[preset.value];
    const sk = await addSkill({ name: name.value.trim(), category: cat.value.trim(), preset: p ? preset.value : null, about: about.value.trim(), techniques: p ? p.techniques : [] });
    location.hash = "#/create/skills/" + sk.id;
  }) }, preset, name, cat, dl, about, h("button", { class: "btn" }, "Add skill"));

  root.append(cover(s), h("div", { class: "pad" },
    h("p", { class: "lead" }, s.intro),
    h("details", { class: "sheet" }, h("summary", { class: "btn" }, "+ Add a skill"), form),
    list));
}
