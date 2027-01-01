import { h, cover, guard, toast, localToday } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { progressBar, pctOf } from "../widgets.js";
import { THEMES } from "../learn/monthly-data.js";
import { monthState, setItem, saveReflection } from "../monthly.js";

const shift = (m, n) => {
  const [y, mo] = m.split("-").map(Number);
  return new Date(Date.UTC(y, mo - 1 + n, 1)).toISOString().slice(0, 7);
};
const title = m => new Date(m + "-01T00:00:00").toLocaleDateString("en-IE", { month: "long", year: "numeric" });

export async function monthlyView(root) {
  let month = localToday().slice(0, 7);
  const label = h("b");
  const body = h("div");

  function tick(item, text, done) {
    const cb = h("input", { type: "checkbox" });
    cb.checked = done;
    cb.addEventListener("change", guard(async () => { await setItem(month, item, cb.checked); await draw(); }));
    return h("li", { class: "row" + (done ? " done" : "") }, h("label", { class: "check" }, cb, h("span", null, text)));
  }

  async function draw() {
    label.textContent = title(month);
    const t = THEMES[Number(month.slice(5)) - 1];
    const st = await monthState(month);
    const items = t.challenges.length + 1;
    const doneCount = t.challenges.filter((_, i) => st.done.has("c" + i)).length + (st.done.has("p") ? 1 : 0);

    const ta = h("textarea", { placeholder: "Write your thoughts for this month...", maxlength: "5000" });
    ta.value = st.body;
    const prompts = [...t.prompts, "What did I enjoy most this month?"];

    body.replaceChildren(
      h("div", { class: "card" },
        h("span", { class: "script" }, t.tag),
        h("h2", null, t.name),
        h("p", null, t.intro),
        t.irish ? h("p", { class: "hint" }, t.irish) : null),
      h("h3", null, "New things to learn"),
      ...t.learn.map(([n, txt]) => h("details", { class: "card" }, h("summary", null, h("b", null, n)), h("p", null, txt))),
      h("h3", null, "Challenges"),
      h("p", { class: "hint" }, doneCount + " of " + items + " done"),
      progressBar(pctOf(doneCount, items)),
      h("ul", { class: "list" }, t.challenges.map((c, i) => tick("c" + i, c, st.done.has("c" + i)))),
      h("h3", null, "Creative project"),
      h("ul", { class: "list" }, tick("p", t.project, st.done.has("p"))),
      h("h3", null, "Monthly reflection"),
      h("ul", null, prompts.map(p => h("li", null, p))),
      ta,
      h("button", { type: "button", class: "btn", onclick: guard(async () => { await saveReflection(month, ta.value.trim()); toast("Reflection saved."); }) }, "Save reflection"));
  }

  const go = n => { month = shift(month, n); return guard(draw)(); };
  const bar = h("div", { class: "daybar" },
    h("button", { type: "button", class: "btn ghost small", "aria-label": "Previous month", onclick: () => go(-1) }, "\u2039"),
    label,
    h("button", { type: "button", class: "btn ghost small", "aria-label": "Next month", onclick: () => go(1) }, "\u203A"),
    h("button", { type: "button", class: "btn ghost small", onclick: () => { month = localToday().slice(0, 7); guard(draw)(); } }, "This month"));

  root.append(cover(SECTIONS.monthly), h("div", { class: "pad" }, bar, body));
  await draw();
}
