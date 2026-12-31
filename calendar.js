import { niceDate } from "./dates.js";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthLabel = new Intl.DateTimeFormat("en-IE", { month: "long", year: "numeric", timeZone: "UTC" });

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

  const panel = document.createElement("section");
  panel.className = "cal";
  const controls = document.createElement("div");
  controls.className = "chips";
  const prev = button("\u2039", "chip", () => step(-1));
  const week = button("Week", "chip", () => { mode = "week"; draw(); });
  const month = button("Month", "chip", () => { mode = "month"; draw(); });
  const next = button("\u203A", "chip", () => step(1));
  controls.append(prev, week, month, next);
  const label = document.createElement("p");
  label.className = "cal-label";
  const grid = document.createElement("div");
  grid.className = "cal-grid";
  panel.append(controls, label, grid);
  before.before(panel);

  function step(dir) {
    const d = new Date(selected + "T00:00:00Z");
    if (mode === "week") d.setUTCDate(d.getUTCDate() + 7 * dir);
    else { d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + dir); }
    onPick(dateKey(d));
  }

  function draw() {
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
      const cell = button(String(current.getUTCDate()),
        "cal-day" + (key === selected ? " on" : "") + (mode === "month" && current.getUTCMonth() !== date.getUTCMonth() ? " dim" : ""),
        () => onPick(key));
      cell.setAttribute("aria-label", niceDate(key));
      grid.append(cell);
    }
  }

  return function update(date) { selected = date; draw(); };
}
