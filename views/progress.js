import { h, cover, ring, icon } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { listStars } from "../stars.js";
import { weekSummary } from "../history.js";

export async function progressView(root) {
  const s = SECTIONS.progress;
  const [stars, week] = await Promise.all([listStars(), weekSummary()]);
  const total = week.done + week.notDone;
  const grid = h("div", { class: "stars" });
  if (!stars.length) grid.append(h("p", { class: "empty" }, "Your first star is waiting. Complete a task, tick a habit, write a note or achieve a goal."));
  for (const st of stars) {
    grid.append(h("div", { class: "star-card" }, icon("star"), h("b", null, st.title),
      h("small", null, new Date(st.awarded_at).toLocaleDateString("en-IE", { day: "numeric", month: "short", year: "numeric" }))));
  }
  root.append(cover(s), h("div", { class: "pad" },
    h("p", { class: "lead" }, s.intro),
    h("div", { class: "card" }, h("h2", null, "This week"),
      h("div", { class: "inline" }, ring(total ? week.done / total * 100 : 0),
        h("p", null, week.done + " done, " + week.skipped + " skipped, " + week.notDone + " not done, " + week.notScheduled + " not scheduled"))),
    h("h2", null, "Stars earned (" + stars.length + ")"),
    grid));
}
