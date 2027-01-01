import { niceDate } from "./dates.js";
import { searchPhotos, trackDownload } from "./photosearch.js";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthLabel = new Intl.DateTimeFormat("en-IE", { month: "long", year: "numeric", timeZone: "UTC" });
const STICKERS = ["🐄", "🎂", "🎀", "🦋", "💖", "🌸", "⭐", "🛍️", "💅", "✈️", "🏖️", "🎓", "🩺", "🍰", "🐾", "🎉", "💌", "🌈"];
const KS = "ml27-cal-stickers";

function loadAll() {
  let m = {};
  try { m = JSON.parse(localStorage.getItem(KS)) || {}; } catch (e) { m = {}; }
  for (const k in m) if (typeof m[k] === "string") m[k] = { e: m[k] };
  return m;
}
function saveAll(m) { localStorage.setItem(KS, JSON.stringify(m)); }
function dateKey(date) { return date.toISOString().slice(0, 10); }
function shift(date, days) { const c = new Date(date); c.setUTCDate(c.getUTCDate() + days); return c; }
function monday(date) { return shift(date, -((date.getUTCDay() + 6) % 7)); }

function button(text, cls, onClick) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = cls;
  el.textContent = text;
  el.addEventListener("click", onClick);
  return el;
}

export function createCalendar(before, onPick) {
  let mode = "week";
  let selected;
  const data = loadAll();

  const panel = document.createElement("section");
  panel.className = "cal";
  const controls = document.createElement("div");
  controls.className = "chips";
  const prev = button("\u2039", "chip", () => step(-1));
  const week = button("Week", "chip", () => { mode = "week"; drawGrid(); });
  const month = button("Month", "chip", () => { mode = "month"; drawGrid(); });
  const next = button("\u203A", "chip", () => step(1));
  controls.append(prev, week, month, next);
  const label = document.createElement("p");
  label.className = "cal-label";
  const grid = document.createElement("div");
  grid.className = "cal-grid";
  const picker = document.createElement("div");
  picker.className = "cal-picker";
  panel.append(controls, label, grid, picker);
  before.before(panel);

  function step(dir) {
    const d = new Date(selected + "T00:00:00Z");
    if (mode === "week") d.setUTCDate(d.getUTCDate() + 7 * dir);
    else { d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + dir); }
    onPick(dateKey(d));
  }

  function setEntry(patch) {
    const cur = Object.assign({}, data[selected] || {}, patch);
    for (const k of ["e", "i", "t"]) if (!cur[k]) delete cur[k];
    if (Object.keys(cur).length) data[selected] = cur; else delete data[selected];
    saveAll(data);
    drawGrid();
    picker.querySelectorAll(".cal-pick").forEach(b => b.classList.toggle("on", (data[selected] || {}).e === b.dataset.e));
  }

  function drawPicker() {
    picker.replaceChildren();
    const cur = data[selected] || {};
    const title = document.createElement("p");
    title.className = "cal-ptitle";
    title.textContent = "Decorate " + niceDate(selected);

    const row = document.createElement("div");
    row.className = "cal-stickers";
    STICKERS.forEach(e => {
      const b = button(e, "cal-pick" + (cur.e === e ? " on" : ""), () => setEntry({ e: e }));
      b.dataset.e = e;
      b.setAttribute("aria-label", "Sticker " + e);
      row.append(b);
    });

    const lbl = document.createElement("input");
    lbl.type = "text";
    lbl.maxLength = 18;
    lbl.placeholder = "Label (e.g. Birthday)";
    lbl.value = cur.t || "";
    lbl.className = "cal-input";
    lbl.addEventListener("change", () => setEntry({ t: lbl.value.trim() }));

    const sWrap = document.createElement("div");
    sWrap.className = "cal-search";
    const sIn = document.createElement("input");
    sIn.type = "search";
    sIn.placeholder = "Search Unsplash photos";
    sIn.className = "cal-input";
    const sRes = document.createElement("div");
    sRes.className = "cal-results";
    const run = async () => {
      const q = sIn.value.trim();
      if (!q) return;
      sRes.textContent = "Searching...";
      try {
        const out = await searchPhotos(q);
        sRes.replaceChildren();
        if (!out.photos.length) { sRes.textContent = "No photos found."; return; }
        out.photos.forEach(ph => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "cal-photo";
          b.setAttribute("aria-label", ph.alt || "photo");
          const im = document.createElement("img");
          im.src = ph.thumb;
          im.alt = "";
          b.append(im);
          b.addEventListener("click", () => { trackDownload(ph); setEntry({ i: ph.thumb }); });
          sRes.append(b);
        });
      } catch (err) { sRes.textContent = "Search failed: " + err.message; }
    };
    const go = button("Search", "chip", run);
    sIn.addEventListener("keydown", ev => { if (ev.key === "Enter") run(); });
    sWrap.append(sIn, go);

    const clear = button("Clear this day", "chip", () => { delete data[selected]; saveAll(data); drawGrid(); drawPicker(); });
    const credit = document.createElement("p");
    credit.className = "cal-credit";
    credit.textContent = "Photos from Unsplash";
    picker.append(title, row, lbl, sWrap, sRes, clear, credit);
  }

  function drawGrid() {
    const date = new Date(selected + "T00:00:00Z");
    const first = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
    const daysInMonth = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
    const start = mode === "week" ? monday(date) : monday(first);
    const count = mode === "week" ? 7 : Math.ceil((((first.getUTCDay() + 6) % 7) + daysInMonth) / 7) * 7;

    week.classList.toggle("on", mode === "week");
    month.classList.toggle("on", mode === "month");
    label.textContent = mode === "week" ? "Week of " + niceDate(dateKey(start)) : monthLabel.format(date);

    grid.replaceChildren();
    for (const name of weekdays) {
      const head = document.createElement("span");
      head.className = "cal-head";
      head.textContent = name;
      grid.append(head);
    }
    for (let i = 0; i < count; i++) {
      const current = shift(start, i);
      const key = dateKey(current);
      const d = data[key] || {};
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "cal-day" + (key === selected ? " on" : "") + (mode === "month" && current.getUTCMonth() !== date.getUTCMonth() ? " dim" : "") + (d.e || d.i ? " has" : "") + (d.i ? " pic" : "");
      const n = document.createElement("span");
      n.className = "n";
      n.textContent = String(current.getUTCDate());
      cell.append(n);
      if (d.i) {
        const im = document.createElement("img");
        im.className = "pimg";
        im.src = d.i;
        im.alt = "";
        cell.append(im);
      }
      if (d.e) {
        const s = document.createElement("span");
        s.className = "stk";
        s.textContent = d.e;
        cell.append(s);
      }
      if (d.t) {
        const t = document.createElement("span");
        t.className = "lbl";
        t.textContent = d.t;
        cell.append(t);
      }
      cell.setAttribute("aria-label", niceDate(key));
      cell.addEventListener("click", () => onPick(key));
      grid.append(cell);
    }
  }

  return function update(date) { selected = date; drawGrid(); drawPicker(); };
}
