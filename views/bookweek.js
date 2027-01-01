import { h, toast } from "../ui.js";
import { saveLog } from "../reading.js";
import { WEEKS } from "../learn/bookweeks.js";

const DAY = 86400000;
const utc = s => Date.parse(s + "T00:00:00Z");

function addStyle() {
  if (document.getElementById("bk-style")) return;
  const st = document.createElement("style");
  st.id = "bk-style";
  st.textContent = ".bk{border-radius:22px;padding:16px;background:var(--paper) center/cover no-repeat;border:3px solid #fff;box-shadow:0 6px 0 rgba(0,0,0,.1)}" +
    ".bk .bk-in{background:rgba(255,255,255,.88);border-radius:16px;padding:12px 14px;margin:8px 0}" +
    ".bk .bk-pic{font-size:3.4rem;text-align:center;line-height:1.2}" +
    ".bk h2,.bk h3{margin:.2rem 0}" +
    "html[data-theme='pink'] .bk{background-image:url('book-pink.jpg')}" +
    "html[data-theme='leopard'] .bk{background-image:url('book-leopard.jpg')}" +
    "html[data-theme='money'] .bk{background-image:url('book-money.jpg')}";
  document.head.append(st);
}

export function bookCard(level, monday, rows, redraw) {
  addStyle();
  const idx = Math.floor((utc(monday) - utc("2026-12-28")) / (7 * DAY));
  const n = ((idx % WEEKS.length) + WEEKS.length) % WEEKS.length;
  const w = WEEKS[n];
  const simple = level === "simple";
  const key = "book-" + monday + "-" + level;
  const done = rows.find(r => r.day === monday && r.kind === "book");
  const note = h("textarea", { placeholder: "What did I learn?", maxlength: "2000" });
  note.value = (done && done.note) || localStorage.getItem(key) || "";
  const save = async () => {
    const v = note.value.trim();
    localStorage.setItem(key, v);
    try { await saveLog(monday, "book", "Atomic Habits: " + w.t, n + 1, v); toast("Saved."); await redraw(); }
    catch (e) { toast("Saved on this phone."); }
  };
  return h("div", { class: "bk card" },
    h("span", { class: "script" }, "Book of the week \u00B7 Week " + (n + 1) + " of " + WEEKS.length),
    h("h2", null, w.t),
    h("p", { class: "hint" }, "Ideas from Atomic Habits by James Clear, in our own words"),
    simple ? h("div", { class: "bk-pic" }, w.pic) : null,
    h("div", { class: "bk-in" }, h("p", null, simple ? w.kid : w.big)),
    h("div", { class: "bk-in" }, h("b", null, "This week: "), simple ? w.kidTry : w.try),
    h("div", { class: "bk-in" }, h("b", null, "What I learned"), note,
      h("button", { type: "button", class: "btn", onclick: save }, "Save")));
}
