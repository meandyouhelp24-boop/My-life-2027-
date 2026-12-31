import { h, guard } from "../ui.js";
import { STICKERS } from "../notes.js";
import { listVision, addVision, addVisionFromSearch, addText, addSticker, updateVisionItem, deleteVision, getBackground, setBackground } from "../vision.js";
import { BACKGROUNDS, renderBoard, clamp } from "../boardview.js";
import { searchPhotos, SOURCE_NAME, SOURCE_URL } from "../photosearch.js";

const IDEAS = ["good grades", "dream home", "travel", "healthy life", "graduation", "savings", "happy family", "career success"];
const INKS = [["Ink", "#2B2B2B"], ["Cream", "#FFF8EA"], ["Gold", "#B8893F"], ["Rose", "#B5655A"], ["Forest", "#354B3B"]];

export async function visionSeg(panel) {
  let items = [];
  let bg = "cork";
  let arrange = false;
  let selId = null;
  let api = null;

  const canvas = h("div", { class: "canvas board-frame" });
  const hint = h("p", { class: "hint" });
  const arrangeBtn = h("button", { type: "button", class: "btn" }, "\u270B Arrange");
  const bgSel = h("select", { "aria-label": "Board background" }, BACKGROUNDS.map(([v, n]) => h("option", { value: v }, n)));
  const controls = h("div", { class: "vb-controls", hidden: true });
  const credits = h("details", { class: "sheet" });

  const sel = () => items.find(i => i.id === selId) || null;
  const act = fn => guard(async () => { const it = sel(); if (it) await fn(it); });
  const change = async it => { api.refresh(it); await updateVisionItem(it); };
  const tool = (label, fn) => h("button", { type: "button", class: "btn small ghost", onclick: act(fn) }, label);
  const editBtn = tool("Edit text", async it => {
    if (it.kind !== "text") return;
    const t = prompt("Edit text", it.body || "");
    if (t && t.trim()) { it.body = t.trim().slice(0, 300); await updateVisionItem(it); draw(); }
  });
  controls.append(
    tool("\u2212", it => { it.w = clamp(it.w / 1.12, 8, 100); return change(it); }),
    tool("+", it => { it.w = clamp(it.w * 1.12, 8, 100); return change(it); }),
    tool("\u21BA", it => { it.rot = clamp(it.rot - 8, -45, 45); return change(it); }),
    tool("\u21BB", it => { it.rot = clamp(it.rot + 8, -45, 45); return change(it); }),
    tool("Front", it => { it.z = Math.max(...items.map(i => i.z)) + 1; return change(it); }),
    editBtn,
    tool("Remove", async it => {
      if (!confirm("Remove this from your board?")) return;
      await deleteVision(it);
      selId = null;
      await load();
    }));

  function syncControls() {
    const it = sel();
    controls.hidden = !(arrange && it);
    editBtn.hidden = !(it && it.kind === "text");
    hint.textContent = arrange ? "Drag to move. Tap a picture, note or sticker, then use the buttons to resize, turn or bring it to the front." : "";
  }

  function drawCredits() {
    const seen = new Map();
    items.filter(i => i.credit_name).forEach(i => seen.set(i.credit_url, i.credit_name));
    credits.replaceChildren();
    credits.hidden = !seen.size;
    if (!seen.size) return;
    credits.append(
      h("summary", { class: "btn ghost small" }, "Photo credits"),
      h("ul", { class: "credits" }, [...seen].map(([u, n]) =>
        h("li", null, "Photo by ", h("a", { href: u, target: "_blank", rel: "noopener" }, n), " on ", h("a", { href: SOURCE_URL, target: "_blank", rel: "noopener" }, SOURCE_NAME)))));
  }

  function draw() {
    canvas.className = "canvas board-frame bg-" + bg + (arrange ? " arranging" : "");
    api = renderBoard(canvas, items, {
      editable: arrange,
      onSelect: it => { selId = it ? it.id : null; syncControls(); },
      onCommit: it => updateVisionItem(it).catch(e => { hint.textContent = "Could not save: " + e.message; })
    });
    if (!items.length) canvas.append(h("p", { class: "canvas-empty" }, "Your board is empty. Search or upload pictures below, then tap Arrange to make your collage."));
    if (arrange && selId && items.some(i => i.id === selId)) api.select(selId); else selId = null;
    syncControls();
    drawCredits();
  }

  canvas.addEventListener("pointerdown", e => { if (arrange && e.target === canvas && api) api.select(null); });
  arrangeBtn.addEventListener("click", () => {
    arrange = !arrange;
    arrangeBtn.textContent = arrange ? "\u2713 Done" : "\u270B Arrange";
    draw();
  });
  bgSel.addEventListener("change", guard(async () => { bg = bgSel.value; draw(); await setBackground(bg); }));

  const load = async () => { items = await listVision(); draw(); };

  // Search
  const q = h("input", { type: "search", placeholder: "Search pictures, e.g. good grades", maxlength: "80" });
  const sCaption = h("input", { placeholder: "Caption for pictures you add (optional)", maxlength: "150" });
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
        await addVisionFromSearch(p, sCaption.value.trim(), "", items.length);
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
    sCaption, sStatus, results, more,
    h("p", { class: "hint" }, "Photos provided by ", h("a", { href: SOURCE_URL, target: "_blank", rel: "noopener" }, SOURCE_NAME)));

  // Upload
  const files = h("input", { type: "file", accept: "image/*", multiple: true, required: true });
  const caption = h("input", { placeholder: "Caption (optional)", maxlength: "150" });
  const upStatus = h("p", { class: "hint" });
  const upForm = h("form", { class: "stack", onsubmit: async e => {
    e.preventDefault();
    const list = [...files.files];
    if (!list.length) return;
    try {
      await addVision(list, caption.value.trim(), "", i => { upStatus.textContent = "Uploading " + i + " of " + list.length + "..."; }, items.length);
      upForm.reset();
      upStatus.textContent = "Added to your board.";
      await load();
    } catch (err) { upStatus.textContent = "Could not save: " + err.message; }
  } }, files, caption, h("button", { class: "btn" }, "Add to my board"), upStatus);

  // Writing and stickers
  const textIn = h("input", { placeholder: "Write on your board...", maxlength: "120", required: true });
  const ink = h("select", { "aria-label": "Ink colour" }, INKS.map(([n, c]) => h("option", { value: c }, n)));
  const textForm = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    await addText(textIn.value.trim(), ink.value, items.length);
    textForm.reset();
    await load();
  }) }, textIn, ink, h("button", { class: "btn" }, "Add writing"));
  const stickerRow = h("div", { class: "chips" }, STICKERS.map(s =>
    h("button", { type: "button", class: "chip", onclick: guard(async () => { await addSticker(s, items.length); await load(); }) }, s)));

  panel.append(
    h("div", { class: "vb-tools" }, arrangeBtn, bgSel),
    hint, canvas, controls,
    h("details", { class: "sheet", open: true }, h("summary", { class: "btn" }, "\u{1F50D} Search pictures"), searchForm),
    h("details", { class: "sheet" }, h("summary", { class: "btn" }, "+ Upload my own pictures"), upForm),
    h("details", { class: "sheet" }, h("summary", { class: "btn" }, "\u270D Write on the board"), textForm),
    h("details", { class: "sheet" }, h("summary", { class: "btn" }, "\u2728 Add a sticker"), stickerRow),
    credits);

  bg = await getBackground();
  bgSel.value = bg;
  await load();
}
