import { h, cover } from "../ui.js";
import { SECTIONS } from "../sections.js";

let learn = null;
try {
  const [c, s] = await Promise.all([import("../learn/content.js"), import("../learn/schedule.js")]);
  learn = { CONTENT: c.CONTENT, journeysOf: s.journeysOf };
  for (const id of Object.keys(SECTIONS)) {
    if (s.journeysOf(id).some(j => c.CONTENT[j.id])) SECTIONS[id].live = true;
  }
} catch (e) {
  learn = null;
}

export async function soonView(root, id, args) {
  if (learn && learn.journeysOf(id).some(j => learn.CONTENT[j.id])) {
    const { learnView } = await import("./learn.js");
    return learnView(root, id, args);
  }
  const s = SECTIONS[id];
  root.append(cover(s),
    h("div", { class: "pad" },
      h("p", { class: "lead" }, s.intro),
      h("h2", null, "Inside this space"),
      h("div", { class: "chips static" }, (s.inside || []).map(x => h("span", { class: "chip" }, x))),
      h("div", { class: "note" }, h("b", null, "Being built"), h("p", null, s.status))));
}
