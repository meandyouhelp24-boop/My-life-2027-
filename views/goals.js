import { h, cover, chips, guard, segments } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { listGoals, addGoal, setGoalDone } from "../goals.js";
import { visionSeg } from "./visionboard.js";

const KINDS = { "2027": "2027 goal", january: "January goal", personal: "Personal goal" };

async function goalsSeg(panel) {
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

  panel.append(
    h("details", { class: "sheet" }, h("summary", { class: "btn" }, "+ Add a goal"), form),
    chips([["all", "All"], ...Object.entries(KINDS)], v => { filter = v; draw(); }, "all"),
    board);
  await load();
}

export async function goalsView(root, id, args) {
  const s = SECTIONS.goals;
  const seg = segments([
    { label: "Goals", render: goalsSeg },
    { label: "Vision board", render: visionSeg }]);
  root.append(cover(s), h("div", { class: "pad" }, h("p", { class: "lead" }, s.intro), seg));
  seg.open(args && args[0] === "vision" ? 1 : 0);
}
