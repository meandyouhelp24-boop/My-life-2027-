import { h, cover, chips, guard } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { listGoals, addGoal, setGoalDone } from "../goals.js";

const KINDS = { "2027": "2027 goal", january: "January goal", personal: "Personal goal" };

export async function goalsView(root) {
  const s = SECTIONS.goals;
  let goals = [];
  let filter = "all";
  const board = h("div", { class: "board" });

  const draw = () => {
    board.replaceChildren();
    const list = goals.filter(g => filter === "all" || g.kind === filter);
    if (!list.length) board.append(h("p", { class: "empty" }, "No goals here yet. Add your first dream above."));
    for (const g of list) {
      const cb = h("input", { type: "checkbox" });
      cb.checked = !!g.achieved_at;
      cb.addEventListener("change", guard(async () => { await setGoalDone(g, cb.checked); await load(); }));
      board.append(h("article", { class: "dream" + (g.achieved_at ? " got" : "") },
        h("span", { class: "kind" }, KINDS[g.kind]),
        h("p", null, g.title),
        h("label", { class: "check" }, cb, h("span", null, g.achieved_at ? "Achieved" : "Mark achieved"))));
    }
  };
  const load = async () => { goals = await listGoals(); draw(); };

  const title = h("input", { placeholder: "A goal or dream", maxlength: "200", required: true });
  const kind = h("select", null, Object.entries(KINDS).map(([v, n]) => h("option", { value: v }, n)));
  const form = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    await addGoal(title.value.trim(), kind.value);
    form.reset();
    await load();
  }) }, title, kind, h("button", { class: "btn" }, "Add goal"));

  root.append(cover(s), h("div", { class: "pad" },
    h("p", { class: "lead" }, s.intro),
    h("details", { class: "sheet" }, h("summary", { class: "btn" }, "+ Add a goal"), form),
    chips([["all", "All"], ...Object.entries(KINDS)], v => { filter = v; draw(); }, "all"),
    board));
  await load();
}
