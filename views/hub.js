import { h, tile } from "../ui.js";
import { SECTIONS, HUBS } from "../sections.js";

export function hubView(root, tab) {
  const hub = HUBS[tab];
  const grid = h("div", { class: "grid" });
  Object.entries(SECTIONS).filter(([, s]) => s.tab === tab)
    .forEach(([id, s], i) => grid.append(tile(id, s, i % 3 === 0 ? "wide" : "")));
  root.append(h("div", { class: "pad" },
    h("header", { class: "page-head" }, h("span", { class: "script" }, hub.kicker), h("h1", null, hub.title), h("p", null, hub.intro)),
    grid));
}
