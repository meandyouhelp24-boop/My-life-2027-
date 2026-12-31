import { h, cover } from "../ui.js";
import { SECTIONS } from "../sections.js";

export function soonView(root, id) {
  const s = SECTIONS[id];
  root.append(cover(s),
    h("div", { class: "pad" },
      h("p", { class: "lead" }, s.intro),
      h("h2", null, "Inside this space"),
      h("div", { class: "chips static" }, (s.inside || []).map(x => h("span", { class: "chip" }, x))),
      h("div", { class: "note" }, h("b", null, "Being built"), h("p", null, s.status))));
}
