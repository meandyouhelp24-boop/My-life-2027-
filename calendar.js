import { niceDate } from "./dates.js";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthLabel = new Intl.DateTimeFormat("en-IE", {
  month: "long", year: "numeric", timeZone: "UTC"
});

function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

function shift(date, days) {
  const copy = new Date(date);
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

function monday(date) {
  return shift(date, -((date.getUTCDay() + 6) % 7));
}

function button(text, onClick) {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = text;
  el.addEventListener("click", onClick);
  return el;
}

export function createCalendar(before, onPick) {
  let mode = "week";
  let selected;

  const panel = document.createElement("section");
  panel.setAttribute("aria-label", "Planner calendar");

  const heading = document.createElement("h2");
  heading.textContent = "Calendar";

  const controls = document.createElement("div");
  controls.style.cssText = "display:flex;gap:.5rem";
  const week = button("Week", () => { mode = "week"; draw(); });
  const month = button("Month", () => { mode = "month"; draw(); });
  controls.append(week, month);

  const label = document.createElement("p");
  const grid = document.createElement("div");
  grid.style.cssText =
    "display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;text-align:center";

  panel.append(heading, controls, label, grid);
  before.before(panel);

  function draw() {
    const date = new Date(selected + "T00:00:00Z");
    const first = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
    const daysInMonth = new Date(Date.UTC(
      date.getUTCFullYear(), date.getUTCMonth() + 1, 0
    )).getUTCDate();
    const start = mode === "week" ? monday(date) : monday(first);
    const count = mode === "week" ? 7 :
      Math.ceil((((first.getUTCDay() + 6) % 7) + daysInMonth) / 7) * 7;

    week.setAttribute("aria-pressed", String(mode === "week"));
    month.setAttribute("aria-pressed", String(mode === "month"));
    label.textContent = mode === "week"
      ? "Week of " + niceDate(dateKey(start))
      : monthLabel.format(date);

    grid.replaceChildren();
    for (const name of weekdays) {
      const header = document.createElement("span");
      header.textContent = name;
      header.style.fontSize = ".75rem";
      grid.append(header);
    }

    for (let i = 0; i < count; i++) {
      const current = shift(start, i);
      const key = dateKey(current);
      const cell = button(String(current.getUTCDate()), () => {
        onPick(key);
        grid.querySelector('[aria-pressed="true"]')?.focus();
      });
      const active = key === selected;
      cell.setAttribute("aria-label", niceDate(key));
      cell.setAttribute("aria-pressed", String(active));
      cell.style.cssText = "padding:0;margin:0;min-height:44px;" +
        (active ? "background:#FFB627;outline:2px solid currentColor;outline-offset:-3px;" :
          "background:#34244d;color:#F6EDE3;") +
        (mode === "month" && current.getUTCMonth() !== date.getUTCMonth()
          ? "text-decoration:underline;" : "");
      grid.append(cell);
    }
  }

  return function update(date) {
    selected = date;
    draw();
  };
}
