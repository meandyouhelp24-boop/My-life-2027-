import { h, guard, chips, localToday, shiftDay } from "../ui.js";
import { niceDate } from "../dates.js";
import { REPEATS, WHEN, getMode, setMode, listRules, addRule, removeRule, ticksFor, setTick, dueOn } from "../chores.js";

const SLOTS = [["morning", "Morning"], ["evening", "Evening"], ["anytime", "Any time"]];
const QUICK = [
  ["Wash the dishes and clean the kitchen", "evening", "both", "daily"],
  ["Wash the dishes", "morning", "holiday", "daily"],
  ["Wash my clothes and my sister's clothes", "anytime", "both", "saturday"],
  ["Clean the kitchen floor", "anytime", "both", "daily"],
  ["Clean the tables", "anytime", "both", "daily"],
  ["Empty the toilet bin and clean the toilet floor", "anytime", "both", "every_two_days"]
];

export async function choresSeg(panel) {
  let day = localToday();
  let mode = await getMode();
  const dayLabel = h("b");
  const note = h("p", { class: "hint" });
  const box = h("div");
  const manage = h("ul", { class: "list" });

  function item(r, doneIds) {
    const cb = h("input", { type: "checkbox" });
    cb.checked = doneIds.has(r.id);
    cb.addEventListener("change", guard(async () => { await setTick(r.id, day, cb.checked); await draw(); }));
    return h("li", { class: "row" + (cb.checked ? " done" : "") },
      h("label", { class: "check" }, cb, h("span", null, r.title)));
  }

  async function draw() {
    dayLabel.textContent = day === localToday() ? "Today" : niceDate(day);
    const [rules, ticks] = await Promise.all([listRules(), ticksFor(day)]);
    const doneIds = new Set(ticks.map(t => t.chore_id));
    const due = rules.filter(r => dueOn(r, day, mode));
    note.textContent = due.length ? due.filter(r => doneIds.has(r.id)).length + " of " + due.length + " done" : "";
    box.replaceChildren();
    if (!due.length) box.append(h("p", { class: "empty" }, rules.length ? "Nothing to do on this day." : "No chores yet. Add your first one below."));
    for (const [slot, name] of SLOTS) {
      const items = due.filter(r => r.slot === slot);
      if (items.length) box.append(h("h3", null, name), h("ul", { class: "list" }, items.map(r => item(r, doneIds))));
    }
    manage.replaceChildren(...rules.map(r => h("li", { class: "row" },
      h("span", null, r.title + " \u2014 " + REPEATS[r.repeat_rule] + ", " + WHEN[r.applies_in].toLowerCase()),
      h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => {
        if (!confirm("Remove this chore? Past ticks are kept.")) return;
        await removeRule(r.id);
        await draw();
      }) }, "Remove"))));
  }

  const go = n => { day = shiftDay(day, n); return guard(draw)(); };
  const bar = h("div", { class: "daybar" },
    h("button", { type: "button", class: "btn ghost small", "aria-label": "Previous day", onclick: () => go(-1) }, "\u2039"),
    dayLabel,
    h("button", { type: "button", class: "btn ghost small", "aria-label": "Next day", onclick: () => go(1) }, "\u203A"),
    h("button", { type: "button", class: "btn ghost small", onclick: () => { day = localToday(); guard(draw)(); } }, "Today"));

  const modeChips = chips([["school", "School days"], ["holiday", "Holiday"]],
    guard(async v => { mode = v; await setMode(v); await draw(); }), mode);

  const quick = h("select", null, h("option", { value: "" }, "Quick add..."),
    QUICK.map((q, i) => h("option", { value: String(i) }, q[0])));
  const title = h("input", { placeholder: "Chore, e.g. Clean the kitchen floor", maxlength: "150", required: true });
  const slot = h("select", null, SLOTS.map(([v, n]) => h("option", { value: v }, n)));
  const when = h("select", null, Object.entries(WHEN).map(([v, n]) => h("option", { value: v }, n)));
  const rep = h("select", null, Object.entries(REPEATS).map(([v, n]) => h("option", { value: v }, n)));
  const start = h("input", { type: "date", value: localToday(), required: true });
  quick.addEventListener("change", () => {
    const q = QUICK[quick.value];
    if (!q) return;
    title.value = q[0]; slot.value = q[1]; when.value = q[2]; rep.value = q[3];
  });
  const form = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    await addRule({ title: title.value.trim(), slot: slot.value, applies_in: when.value, repeat_rule: rep.value, starts_on: start.value });
    form.reset();
    await draw();
  }) }, quick, title,
    h("label", { class: "field" }, h("span", null, "Time of day"), slot),
    h("label", { class: "field" }, h("span", null, "When"), when),
    h("label", { class: "field" }, h("span", null, "How often"), rep),
    h("label", { class: "field" }, h("span", null, "Starts on (sets the every-2-days rhythm)"), start),
    h("button", { class: "btn" }, "Add chore"));

  panel.append(
    h("p", { class: "hint" }, "Only you see your chores. Switch to Holiday when school is off."),
    modeChips, bar, note, box,
    h("h3", null, "New chore"), form,
    h("details", { class: "sheet" }, h("summary", { class: "btn ghost small" }, "All my chores"), manage));
  await draw();
}
