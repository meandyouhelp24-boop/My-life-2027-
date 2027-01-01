import { h, cover, chips, guard, toast, localToday } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { searchPhotos, trackDownload, SOURCE_URL } from "../photosearch.js";
import { loadCoverCss } from "./coverpicker.js";
import { KINDS, PAPERS, STICKERS, listExperiences, addExperience, addPhotos, deleteExperience, photoUrls } from "../experiences.js";

const CSS = `
.xp{position:relative;border-radius:18px;padding:18px 16px 14px;margin:18px 0;box-shadow:0 6px 18px rgba(53,75,59,.12);border:1px solid rgba(0,0,0,.05)}
.xp::before{content:"";position:absolute;top:-9px;left:50%;width:70px;height:18px;transform:translateX(-50%) rotate(-2deg);background:rgba(201,155,80,.45);border-radius:2px}
.paper-cream{background:#fbf6ea}.paper-sage{background:#e3e9da}.paper-blush{background:#f3ddd2}.paper-gold{background:#f2e2bd}.paper-sky{background:#dde8ec}
.xp h3{margin:4px 0 2px}
.xp-meta{font-size:.85rem;opacity:.7;margin:0 0 8px}
.xp-photos{display:flex;gap:12px;overflow-x:auto;padding:8px 4px 14px}
.xp-photos figure{margin:0;flex:0 0 auto;background:#fff;padding:6px 6px 18px;box-shadow:0 3px 10px rgba(0,0,0,.18)}
.xp-photos figure:nth-child(odd){transform:rotate(-2deg)}
.xp-photos figure:nth-child(even){transform:rotate(2deg)}
.xp-photos img{display:block;height:150px;width:auto;max-width:230px;object-fit:cover}
.xp-stickers{font-size:1.5rem;letter-spacing:6px;margin:4px 0}
.xp-credit{font-size:.75rem;opacity:.7;margin:2px 0}
.xp-credit a{color:inherit}
.xp-month{margin:26px 0 0}
.xp-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.swatches{display:flex;gap:10px;margin:6px 0}
.swatch{width:38px;height:38px;border-radius:50%;border:2px solid rgba(0,0,0,.15)}
.swatch.on{border:3px solid #354B3B}
.stks{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
.stk{font-size:1.4rem;border:1px solid #ddd;background:#fff;border-radius:12px;padding:4px 8px}
.stk.on{background:#e3e9da;border-color:#354B3B}
.cp-grid button.on{outline:3px solid #354B3B}
`;

function loadCss() {
  if (document.getElementById("xp-css")) return;
  const s = document.createElement("style");
  s.id = "xp-css";
  s.textContent = CSS;
  document.head.append(s);
}

const monthName = key => new Date(key + "-01T00:00:00").toLocaleDateString("en-IE", { month: "long", year: "numeric" });
const niceDay = d => new Date(d + "T00:00:00").toLocaleDateString("en-IE", { weekday: "short", day: "numeric", month: "long" });

export async function experiencesView(root) {
  loadCss();
  loadCoverCss();
  const s = SECTIONS.experiences;
  let filter = "all";
  const stats = h("p", { class: "hint" });
  const list = h("div");

  async function draw() {
    const all = await listExperiences();
    const urls = await photoUrls(all);
    const year = localToday().slice(0, 4);
    const n = all.filter(e => e.happened_on.slice(0, 4) === year).length;
    stats.textContent = n + (n === 1 ? " memory" : " memories") + " so far in " + year;
    const shown = all.filter(e => filter === "all" || e.kind === filter);
    list.replaceChildren();
    if (!shown.length) list.append(h("p", { class: "empty" }, all.length ? "Nothing here yet." : "Your memory book is empty. Add your first memory above."));
    let lastMonth = "";
    for (const e of shown) {
      const key = e.happened_on.slice(0, 7);
      if (key !== lastMonth) { list.append(h("h2", { class: "xp-month" }, monthName(key))); lastMonth = key; }
      list.append(card(e, urls));
    }
  }

  function card(e, urls) {
    const mine = (e.photo_paths || []).map(p => urls.get(p)).filter(Boolean)
      .map(u => h("figure", null, h("img", { src: u, alt: "", loading: "lazy" })));
    const web = (e.web_photos || []).map(p => h("figure", null, h("img", { src: p.src, alt: "", loading: "lazy" })));
    const credits = (e.web_photos || []).map(p => h("p", { class: "xp-credit" }, "Photo by ",
      h("a", { href: p.url, target: "_blank", rel: "noopener" }, p.credit), " on ",
      h("a", { href: SOURCE_URL, target: "_blank", rel: "noopener" }, "Unsplash")));
    const add = h("input", { type: "file", accept: "image/*", multiple: true, hidden: true });
    add.addEventListener("change", guard(async () => {
      if (!add.files.length) return;
      toast("Saving photos...");
      await addPhotos(e, [...add.files]);
      await draw();
    }));
    return h("article", { class: "xp paper-" + e.paper },
      (e.stickers || []).length ? h("div", { class: "xp-stickers" }, e.stickers.join(" ")) : null,
      h("h3", null, e.title),
      h("p", { class: "xp-meta" }, niceDay(e.happened_on) + (e.place ? " \u00B7 " + e.place : "") + " \u00B7 " + KINDS[e.kind]),
      mine.length || web.length ? h("div", { class: "xp-photos" }, mine, web) : null,
      credits,
      e.note ? h("p", null, e.note) : null,
      h("div", { class: "xp-btns" },
        h("button", { type: "button", class: "btn ghost small", onclick: () => add.click() }, "Add photos"),
        h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => {
          if (!confirm("Delete this memory and its photos?")) return;
          await deleteExperience(e);
          await draw();
        }) }, "Delete")),
      add);
  }

  let paper = "cream";
  const stickers = new Set();
  let chosen = [];

  const kind = h("select", null, Object.entries(KINDS).map(([v, n]) => h("option", { value: v }, n.replace(/s$/, ""))));
  const title = h("input", { placeholder: "What was it? e.g. Trip to Howth", maxlength: "150", required: true });
  const date = h("input", { type: "date", value: localToday(), required: true });
  const place = h("input", { placeholder: "Where? (optional)", maxlength: "150" });
  const note = h("textarea", { placeholder: "Your note: how did it feel?", maxlength: "5000" });
  const phone = h("input", { type: "file", accept: "image/*", multiple: true });

  const swatchEls = PAPERS.map(p => {
    const b = h("button", { type: "button", class: "swatch paper-" + p + (p === paper ? " on" : ""), "aria-label": p });
    b.addEventListener("click", () => { paper = p; swatchEls.forEach(x => x.classList.toggle("on", x === b)); });
    return b;
  });
  const stickerEls = STICKERS.map(st => {
    const b = h("button", { type: "button", class: "stk" }, st);
    b.addEventListener("click", () => { stickers.has(st) ? stickers.delete(st) : stickers.add(st); b.classList.toggle("on", stickers.has(st)); });
    return b;
  });

  const status = h("p", { class: "hint" });
  const grid = h("div", { class: "cp-grid" });
  const q = h("input", { placeholder: "Search Unsplash, e.g. beach", maxlength: "60" });
  const runSearch = guard(async () => {
    const term = q.value.trim();
    if (!term) return;
    status.textContent = "Searching...";
    const res = await searchPhotos(term);
    status.textContent = res.photos.length ? "Tap photos to choose them." : "No photos found.";
    grid.replaceChildren(...res.photos.map(p => {
      const b = h("button", { type: "button", "aria-label": p.alt || "Photo" }, h("img", { src: p.thumb, alt: p.alt || "", loading: "lazy" }));
      b.classList.toggle("on", chosen.some(c => c.id === p.id));
      b.addEventListener("click", () => {
        if (chosen.some(c => c.id === p.id)) chosen = chosen.filter(c => c.id !== p.id);
        else chosen.push(p);
        b.classList.toggle("on", chosen.some(c => c.id === p.id));
        picked.textContent = chosen.length + " Unsplash photo" + (chosen.length === 1 ? "" : "s") + " chosen";
      });
      return b;
    }));
  });
  q.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); runSearch(); } });
  const picked = h("p", { class: "hint" }, "0 Unsplash photos chosen");

  const form = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    toast("Saving your memory...");
    const web = chosen.map(p => ({ src: p.src, credit: p.photographer, url: p.url }));
    await addExperience({
      kind: kind.value, title: title.value.trim(), happened_on: date.value,
      place: place.value.trim() || null, note: note.value.trim() || null,
      paper, stickers: [...stickers], web_photos: web
    }, [...phone.files]);
    chosen.forEach(trackDownload);
    form.reset();
    chosen = []; stickers.clear(); paper = "cream";
    stickerEls.forEach(b => b.classList.remove("on"));
    swatchEls.forEach((b, i) => b.classList.toggle("on", i === 0));
    grid.replaceChildren(); status.textContent = ""; picked.textContent = "0 Unsplash photos chosen";
    toast("Saved to your memory book.");
    await draw();
  }) },
    kind, title,
    h("label", { class: "field" }, h("span", null, "Date"), date),
    place, note,
    h("label", { class: "field" }, h("span", null, "Photos from your phone"), phone),
    h("div", null, h("b", null, "Or find photos on Unsplash"),
      h("div", { class: "inline" }, q, h("button", { type: "button", class: "btn", onclick: runSearch }, "Search")),
      status, grid, picked),
    h("div", null, h("b", null, "Paper colour"), h("div", { class: "swatches" }, swatchEls)),
    h("div", null, h("b", null, "Stickers"), h("div", { class: "stks" }, stickerEls)),
    h("button", { class: "btn" }, "Save memory"));

  const kindChips = chips([["all", "All"], ...Object.entries(KINDS)], v => { filter = v; guard(draw)(); }, "all");

  root.append(cover(s), h("div", { class: "pad" },
    h("p", { class: "lead" }, s.intro),
    h("details", { class: "sheet" }, h("summary", { class: "btn" }, "+ New memory"), form),
    stats, kindChips, list));
  await draw();
}
