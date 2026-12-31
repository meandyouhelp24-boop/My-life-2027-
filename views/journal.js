import { h, cover, segments } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { sb } from "../supa.js";
import { classicPages } from "./journalclassic.js";

function pagesPanel(panel) {
  panel.append(h("div", { class: "card" },
    h("h2", null, "Creative journal"),
    h("p", null, "Decorate pages with text, stickers, photos and backgrounds. Your pages now save privately to your account."),
    h("a", { class: "btn", href: "#/me/journal/edit/new" }, "Open the creative editor")));
}

function editorScreen(root) {
  window.__mylifeSB = sb;
  root.append(h("div", { style: "position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;background:#fff" },
    h("div", { style: "padding:8px 12px;padding-top:max(8px,env(safe-area-inset-top));border-bottom:1px solid #0001" },
      h("a", { class: "btn ghost small", href: "#/me/journal" }, "\u2190 My Journal")),
    h("iframe", {
      src: "journal-app.html",
      title: "Creative journal editor",
      style: "flex:1;width:100%;border:0"
    })));
}

export async function journalView(root, id, args) {
  if (args && args[0] === "edit") return editorScreen(root);
  const s = SECTIONS.journal;
  const seg = segments([
    { label: "Pages", render: pagesPanel },
    { label: "Classic pages", render: classicPages }]);
  root.append(cover(s), h("div", { class: "pad" }, h("p", { class: "lead" }, s.intro), seg));
  seg.open(0);
}
