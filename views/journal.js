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
const COLS = "id,title,entry_date,category,thumb";
const pad = n => String(n).padStart(2, "0");
const ymd = (y, m, d) => y + "-" + pad(m + 1) + "-" + pad(d);
const niceDate = d => new Date(d + "T12:00:00").toLocaleDateString("en-IE", { day: "numeric", month: "short", year: "numeric" });
const shortDate = d => new Date(d + "T12:00:00").toLocaleDateString("en-IE", { day: "numeric", month: "short" });
const monthName = (y, m) => new Date(y, m, 1).toLocaleDateString("en-IE", { month: "long", year: "numeric" });
const GRID3 = "display:grid;grid-template-columns:repeat(3,1fr);gap:10px";

function thumbCard(r) {
  return h("a", { href: "#/me/journal/edit/" + r.id, style: "text-decoration:none;color:inherit;display:block" },
    r.thumb
      ? h("img", { src: r.thumb, alt: "", loading: "lazy", style: "width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:8px;box-shadow:0 2px 8px #0002" })
      : h("div", { style: "width:100%;aspect-ratio:3/4;border-radius:8px;background:#F4EBDD" }),
    h("small", { style: "display:block;margin-top:4px;line-height:1.2" }, shortDate(r.entry_date) + " \u00B7 " + (r.title || "Untitled")));
}

async function calendarPanel(panel) {
  const today = localToday();
  const now = new Date();
  let y = now.getFullYear();
  let m = now.getMonth();
  let sel = today;
  let addCat = "daily";
  let rows = [];
  let err = "";

  const head = h("div", { style: "display:flex;align-items:center;justify-content:space-between;margin-bottom:8px" });
  const grid = h("div", { style: "display:grid;grid-template-columns:repeat(7,1fr);gap:4px" });
  const day = h("div", { class: "stack", style: "margin-top:14px" });
  const month = h("div", { style: "margin-top:18px" });
  panel.append(head, grid, day, month);

  const isNow = () => y === now.getFullYear() && m === now.getMonth();

  function go(delta) {
    m += delta;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    sel = isNow() ? today : null;
    load();
  }

  async function load() {
    const last = new Date(y, m + 1, 0).getDate();
    const { data, error } = await sb.from("journal_entries").select(COLS)
      .gte("entry_date", ymd(y, m, 1)).lte("entry_date", ymd(y, m, last))
      .order("entry_date").order("updated_at");
    err = error ? error.message : "";
    rows = error ? [] : data;
    draw();
  }

  function draw() {
    head.replaceChildren(
      h("button", { type: "button", class: "btn ghost small", onclick: () => go(-1) }, "\u2039"),
      h("b", null, monthName(y, m)),
      h("button", { type: "button", class: "btn ghost small", disabled: isNow(), onclick: () => go(1) }, "\u203A"));

    grid.replaceChildren();
    ["M", "T", "W", "T", "F", "S", "S"].forEach(w =>
      grid.append(h("span", { class: "hint", style: "text-align:center" }, w)));
    const lead = (new Date(y, m, 1).getDay() + 6) % 7;
    for (let i = 0; i < lead; i++) grid.append(h("span"));
    const total = new Date(y, m + 1, 0).getDate();
    for (let d = 1; d <= total; d++) {
      const ds = ymd(y, m, d);
      const has = rows.some(r => r.entry_date === ds);
      const on = ds === sel;
      const isToday = ds === today;
      grid.append(h("button", {
        type: "button",
        onclick: () => { sel = ds; draw(); },
        style: "aspect-ratio:1;border-radius:12px;font:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0;cursor:pointer;" +
          "border:" + (isToday ? "2px solid #C99B50" : "1px solid #0001") + ";" +
          "background:" + (on ? "#354B3B" : "#fffdf8") + ";color:" + (on ? "#fff" : "inherit") + ";" +
          (ds > today ? "opacity:.45;" : "")
      }, h("span", null, String(d)),
        h("i", { style: "width:6px;height:6px;border-radius:50%;background:" + (has ? "#C99B50" : "transparent") })));
    }

    day.replaceChildren();
    if (err) day.append(h("p", { class: "err" }, "Could not load your pages: " + err));
    if (!sel) {
      day.append(h("p", { class: "hint" }, "Tap a day to see its pages."));
    } else {
      const here = rows.filter(r => r.entry_date === sel);
      day.append(h("h3", null, niceDate(sel)));
      if (!here.length) day.append(h("p", { class: "hint" }, "No pages on this day yet."));
      else day.append(h("div", { style: GRID3 }, here.map(thumbCard)));
      if (sel > today) {
        day.append(h("p", { class: "hint" }, "You can write pages for today or earlier days."));
      } else {
        const add = h("a", { class: "btn", href: "#" }, "Add a page for this day");
        add.addEventListener("click", e => {
          e.preventDefault();
          location.hash = "#/me/journal/edit/new/" + sel + "/" + addCat;
        });
        day.append(h("p", { class: "hint" }, "Category for a new page"), chips(CATS, v => { addCat = v; }, addCat), add);
      }
    }

    month.replaceChildren();
    if (rows.length) month.append(h("h3", { style: "margin-bottom:8px" }, "Pages in " + monthName(y, m)), h("div", { style: GRID3 }, rows.map(thumbCard)));
    else if (!err) month.append(h("p", { class: "hint" }, "No pages in " + monthName(y, m) + " yet."));
  }

  await load();
}

async function memoriesPanel(panel) {
  let filter = "all";
  const list = h("div", { style: "margin-top:12px" });
  panel.append(chips([["all", "All"], ...CATS], v => { filter = v; load(); }, "all"), list);

  async function load() {
    list.replaceChildren(h("p", { class: "hint" }, "Loading..."));
    let q = sb.from("journal_entries").select(COLS)
      .order("entry_date", { ascending: false }).order("updated_at", { ascending: false }).limit(90);
    if (filter !== "all") q = q.eq("category", filter);
    const { data, error } = await q;
    list.replaceChildren();
    if (error) { list.append(h("p", { class: "err" }, "Could not load your pages: " + error.message)); return; }
    if (!data.length) { list.append(h("p", { class: "empty" }, "No pages here yet.")); return; }
    const groups = new Map();
    for (const r of data) {
      const k = r.entry_date.slice(0, 7);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(r);
    }
    for (const [k, items] of groups) {
      const [yy, mm] = k.split("-").map(Number);
      list.append(h("h3", { style: "margin:16px 0 8px" }, monthName(yy, mm - 1)), h("div", { style: GRID3 }, items.map(thumbCard)));
    }
    if (data.length === 90) list.append(h("p", { class: "hint", style: "margin-top:12px" }, "Showing your latest 90 pages. Use the Calendar to find older ones."));
  }
  await load();
}

function newPagePanel(panel) {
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
  const start = h("a", { class: "btn", href: "#" }, "Start this page");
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
    chips(CATS, v => { cat = v; }, "daily"),
    start));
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
    { label: "Calendar", render: calendarPanel },
    { label: "Memories", render: memoriesPanel },
    { label: "New page", render: newPagePanel },
    { label: "Classic", render: classicPages }]);
  root.append(cover(s), h("div", { class: "pad" }, h("p", { class: "lead" }, s.intro), seg));
  seg.open(0);
}
