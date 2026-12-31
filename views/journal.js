import { h, cover, segments, chips, localToday, shiftDay } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { sb } from "../supa.js";
import { classicPages } from "./journalclassic.js";

const CATS = [
  ["daily", "Daily Journal"],
  ["gratitude", "Gratitude Journal"],
  ["growth", "Personal Growth"],
  ["memory", "Memory Journal"],
  ["thoughts", "My Thoughts"],
  ["special", "Special Moments"]
];
const LABEL = Object.fromEntries(CATS);
const niceDate = d => new Date(d + "T12:00:00").toLocaleDateString("en-IE", { day: "numeric", month: "short", year: "numeric" });

async function pagesPanel(panel) {
  const today = localToday();
  let date = today;
  let cat = "daily";

  const dateInput = h("input", { type: "date", value: today, max: today });
  dateInput.addEventListener("change", () => {
    if (dateInput.value) date = dateInput.value > today ? today : dateInput.value;
    dateInput.value = date;
  });
  const quick = chips([["t", "Today"], ["y", "Yesterday"]], v => {
    date = v === "t" ? today : shiftDay(today, -1);
    dateInput.value = date;
  }, "t");
  const catChips = chips(CATS, v => { cat = v; }, "daily");
  const start = h("a", { class: "btn", href: "#/me/journal/edit/new" }, "Start this page");
  start.addEventListener("click", e => {
    e.preventDefault();
    location.hash = "#/me/journal/edit/new/" + date + "/" + cat;
  });

  panel.append(h("div", { class: "card" },
    h("h2", null, "New creative page"),
    h("p", { class: "hint" }, "Which day is this page for?"),
    quick,
    h("label", { class: "field" }, h("span", null, "Or choose an earlier date"), dateInput),
    h("p", { class: "hint" }, "Category"),
    catChips,
    start));

  const list = h("div", { class: "stack" });
  panel.append(h("h2", { style: "margin-top:1.2rem" }, "My saved pages"), list);
  const { data, error } = await sb.from("journal_entries")
    .select("id,title,entry_date,category,thumb")
    .order("entry_date", { ascending: false })
    .order("updated_at", { ascending: false })
    .limit(30);
  if (error) { list.append(h("p", { class: "err" }, "Could not load your pages: " + error.message)); return; }
  if (!data.length) { list.append(h("p", { class: "empty" }, "No creative pages yet. Start your first one above.")); return; }
  for (const r of data) {
    list.append(h("a", { class: "card", href: "#/me/journal/edit/" + r.id, style: "display:flex;gap:12px;align-items:center;text-decoration:none;color:inherit" },
      r.thumb ? h("img", { src: r.thumb, alt: "", style: "width:56px;height:75px;object-fit:cover;border-radius:6px;flex:none" }) : null,
      h("div", null,
        h("b", null, r.title || "Untitled page"),
        h("p", { class: "hint" }, niceDate(r.entry_date) + " \u00B7 " + (LABEL[r.category] || r.category)))));
  }
}

function editorScreen(root, args) {
  window.__mylifeSB = sb;
  let src = "journal-app.html";
  const label = h("span", { class: "hint", style: "margin-left:10px" });
  if (args[1] === "new") {
    const d = /^\d{4}-\d{2}-\d{2}$/.test(args[2] || "") ? args[2] : localToday();
    const c = LABEL[args[3]] ? args[3] : "daily";
    src += "?date=" + d + "&cat=" + c;
    label.textContent = LABEL[c] + " \u00B7 " + niceDate(d);
  } else if (/^[0-9a-f-]{36}$/i.test(args[1] || "")) {
    src += "?id=" + args[1];
    sb.from("journal_entries").select("category,entry_date").eq("id", args[1]).maybeSingle()
      .then(({ data }) => { if (data) label.textContent = (LABEL[data.category] || "") + " \u00B7 " + niceDate(data.entry_date); });
  }
  root.append(h("div", { style: "position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;background:#fff" },
    h("div", { style: "padding:8px 12px;padding-top:max(8px,env(safe-area-inset-top));border-bottom:1px solid #0001" },
      h("a", { class: "btn ghost small", href: "#/me/journal" }, "\u2190 My Journal"), label),
    h("iframe", { src, title: "Creative journal editor", style: "flex:1;width:100%;border:0" })));
}

export async function journalView(root, id, args) {
  if (args && args[0] === "edit") return editorScreen(root, args);
  const s = SECTIONS.journal;
  const seg = segments([
    { label: "Pages", render: pagesPanel },
    { label: "Classic pages", render: classicPages }]);
  root.append(cover(s), h("div", { class: "pad" }, h("p", { class: "lead" }, s.intro), seg));
  seg.open(0);
}
