import { h, cover, chips, guard, segments } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { listGoals, addGoal, setGoalDone } from "../goals.js";
import { listVision, addVision, addVisionFromSearch, deleteVision } from "../vision.js";
import { searchPhotos, SOURCE_NAME, SOURCE_URL } from "../photosearch.js";

const KINDS = { "2027": "2027 goal", january: "January goal", personal: "Personal goal" };
const IDEAS = ["good grades", "dream home", "travel", "healthy life", "graduation", "savings", "happy family", "career success"];

async function goalsSeg(panel) {
  let goals = [];
  let filter = "all";
  const board = h("div", { class: "board" });

  const draw = () => {
    board.replaceChildren();
    const list = goals.filter(g => filter === "all" || g.kind === filter);
    if (!list.length) board.append(h("p", { class: "empty" }, "No goals here yet. Add your first dream above."));
    for (const g of list) {
      const cb = h("input", { type: "checkbox" });
      cb.checked = !!g.achieved_at;
      cb.addEventListener("change", guard(async () => { await setGoalDone(g, cb.checked); await load(); }));
      board.append(h("article", { class: "dream" + (g.achieved_at ? " got" : "") },
        h("span", { class: "kind" }, KINDS[g.kind]),
        h("p", null, g.title),
        h("label", { class: "check" }, cb, h("span", null, g.achieved_at ? "Achieved" : "Mark achieved"))));
    }
  };
  const load = async () => { goals = await listGoals(); draw(); };

  const title = h("input", { placeholder: "A goal or dream", maxlength: "200", required: true });
  const kind = h("select", null, Object.entries(KINDS).map(([v, n]) => h("option", { value: v }, n)));
  const form = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    await addGoal(title.value.trim(), kind.value);
    form.reset();
    await load();
  }) }, title, kind, h("button", { class: "btn" }, "Add goal"));

  panel.append(
    h("details", { class: "sheet" }, h("summary", { class: "btn" }, "+ Add a goal"), form),
    chips([["all", "All"], ...Object.entries(KINDS)], v => { filter = v; draw(); }, "all"),
    board);
  await load();
}

async function visionSeg(panel) {
  const goals = await listGoals();
  const titles = new Map(goals.map(g => [g.id, g.title]));
  const goalSelect = () => h("select", null, h("option", { value: "" }, "Not linked to a goal"), goals.map(g => h("option", { value: g.id }, g.title)));
  let items = [];
  const board = h("div", { class: "vision" });

  const draw = () => {
    board.replaceChildren();
    if (!items.length) { board.append(h("p", { class: "empty" }, "Your board is empty. Search or upload the pictures that inspire you.")); return; }
    for (const it of items) {
      const linked = it.goal_id && titles.get(it.goal_id);
      board.append(h("figure", { class: "vision-tile" },
        it.url ? h("img", { src: it.url, alt: it.caption || "Vision board picture", loading: "lazy" }) : null,
        it.caption || linked || it.credit_name ? h("figcaption", null,
          it.caption || "",
          linked ? h("small", null, "\u2192 " + linked) : null,
          it.credit_name ? h("small", null, "Photo by ", h("a", { href: it.credit_url, target: "_blank", rel: "noopener" }, it.credit_name), " on ", h("a", { href: SOURCE_URL, target: "_blank", rel: "noopener" }, SOURCE_NAME)) : null) : null,
        h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => {
          if (!confirm("Remove this picture?")) return;
          await deleteVision(it);
          await load();
        }) }, "Remove")));
    }
  };
  const load = async () => { items = await listVision(); draw(); };

  const q = h("input", { type: "search", placeholder: "Search pictures, e.g. good grades", maxlength: "80" });
  const sCaption = h("input", { placeholder: "Caption for pictures you add (optional)", maxlength: "150" });
  const sLink = goalSelect();
  const results = h("div", { class: "results" });
  const sStatus = h("p", { class: "hint" });
  const more = h("button", { type: "button", class: "btn ghost small", hidden: true }, "More results");
  let page = 1;
  let lastQuery = "";

  function resultTile(p) {
    const btn = h("button", { type: "button", class: "btn small" }, "+ Add");
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      btn.textContent = "Adding...";
      try {
        await addVisionFromSearch(p, sCaption.value.trim(), sLink.value);
        btn.textContent = "Added \u2713";
        await load();
      } catch (e) {
        btn.disabled = false;
        btn.textContent = "+ Add";
        sStatus.textContent = "Could not add: " + e.message;
      }
    });
    return h("figure", { class: "result" },
      h("img", { src: p.thumb, alt: p.alt || "", loading: "lazy" }),
      h("figcaption", null, h("small", null, "Photo by ", h("a", { href: p.url, target: "_blank", rel: "noopener" }, p.photographer)), btn));
  }

  async function run(reset) {
    if (reset) { page = 1; results.replaceChildren(); lastQuery = q.value.trim(); }
    if (!lastQuery) return;
    sStatus.textContent = "Searching...";
    try {
      const { photos, hasMore } = await searchPhotos(lastQuery, page);
      sStatus.textContent = !photos.length && reset ? "No pictures found. Try different words." : "";
      for (const p of photos) results.append(resultTile(p));
      more.hidden = !hasMore;
    } catch (err) { sStatus.textContent = "Search failed: " + err.message; }
  }
  more.addEventListener("click", () => { page++; run(false); });
  const searchForm = h("form", { class: "stack", onsubmit: e => { e.preventDefault(); run(true); } },
    q, h("button", { class: "btn" }, "Search"),
    h("div", { class: "chips" }, IDEAS.map(t => h("button", { type: "button", class: "chip", onclick: () => { q.value = t; run(true); } }, t))),
    sCaption, sLink, sStatus, results, more,
    h("p", { class: "hint" }, "Photos provided by ", h("a", { href: SOURCE_URL, target: "_blank", rel: "noopener" }, SOURCE_NAME)));

  const files = h("input", { type: "file", accept: "image/*", multiple: true, required: true });
  const caption = h("input", { placeholder: "Caption or affirmation (optional)", maxlength: "150" });
  const link = goalSelect();
  const status = h("p", { class: "hint" });
  const form = h("form", { class: "stack", onsubmit: async e => {
    e.preventDefault();
    const list = [...files.files];
    if (!list.length) return;
    try {
      await addVision(list, caption.value.trim(), link.value, i => { status.textContent = "Uploading " + i + " of " + list.length + "..."; });
      form.reset();
      status.textContent = "Added to your board.";
      await load();
    } catch (err) { status.textContent = "Could not save: " + err.message; }
  } }, files, caption, link, h("button", { class: "btn" }, "Add to my board"), status);

  panel.append(
    h("details", { class: "sheet", open: true }, h("summary", { class: "btn" }, "\u{1F50D} Search pictures"), searchForm),
    h("details", { class: "sheet" }, h("summary", { class: "btn" }, "+ Upload my own pictures"), form),
    board);
  await load();
}

export async function goalsView(root, id, args) {
  const s = SECTIONS.goals;
  const seg = segments([
    { label: "Goals", render: goalsSeg },
    { label: "Vision board", render: visionSeg }]);
  root.append(cover(s), h("div", { class: "pad" }, h("p", { class: "lead" }, s.intro), seg));
  seg.open(args && args[0] === "vision" ? 1 : 0);
}
