import { h, cover, segments } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { classicPages } from "./journalclassic.js";

function pagesPanel(panel) {
  panel.append(h("div", { class: "card" },
    h("h2", null, "Creative journal"),
    h("p", null, "Decorate pages with photos, stickers and your own writing. This part is being connected, stage by stage."),
    h("a", { class: "btn", href: "#/me/journal/edit/new" }, "Preview the editor screen")));
}

function editorPlaceholder(root, args) {
  root.append(h("div", { class: "pad" },
    h("a", { class: "btn ghost small", href: "#/me/journal" }, "\u2190 Back to My Journal"),
    h("h2", { style: "margin-top:1rem" }, "Editor screen"),
    h("p", null, "The top bar and the bottom tabs are hidden here, so the editor can use the whole screen."),
    h("p", { class: "hint" }, "Route: " + args.join(" / "))));
}

export async function journalView(root, id, args) {
  if (args && args[0] === "edit") return editorPlaceholder(root, args);
  const s = SECTIONS.journal;
  const seg = segments([
    { label: "Pages", render: pagesPanel },
    { label: "Classic pages", render: classicPages }]);
  root.append(cover(s), h("div", { class: "pad" }, h("p", { class: "lead" }, s.intro), seg));
  seg.open(0);
}
