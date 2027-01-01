import { h, cover, segments, guard, toast, localToday } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { searchPhotos, trackDownload, SOURCE_URL } from "../photosearch.js";
import { LESSONS } from "../learn/garden-lessons.js";
import { KINDS, listPlants, addPlant, waterPlant, deletePlant, listPlantPhotos, addPlantPhoto, deletePlantPhoto, plantUrls } from "../garden.js";

const CSS = `
.gd-img{width:100%;height:170px;object-fit:cover;border-radius:14px;display:block;background:#e3e9da}
.gd-credit{font-size:.75rem;opacity:.7;margin:4px 0}
.gd-credit a{color:inherit}
.gd-row{display:flex;gap:10px;overflow-x:auto;padding:6px 2px 10px}
.gd-row figure{margin:0;flex:0 0 auto;background:#fff;padding:5px 5px 6px;box-shadow:0 2px 8px rgba(0,0,0,.15);border-radius:4px}
.gd-row img{display:block;height:130px;width:auto;max-width:200px;object-fit:cover}
.gd-row figcaption{font-size:.72rem;text-align:center;opacity:.7;margin-top:3px}
.gd-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.gd-due{font-weight:600}
`;

function loadCss() {
  if (document.getElementById("gd-css")) return;
  const s = document.createElement("style");
  s.id = "gd-css";
  s.textContent = CSS;
  document.head.append(s);
}

const DAY = 86400000;
const utc = s => Date.parse(s + "T00:00:00Z");
const iso = ms => new Date(ms).toISOString().slice(0, 10);
const niceDay = d => new Date(d + "T00:00:00").toLocaleDateString("en-IE", { day: "numeric", month: "short" });

async function lessonPhoto(q) {
  const key = "gd:" + q;
  try { const c = JSON.parse(localStorage.getItem(key)); if (c) return c; } catch (e) {}
  const r = await searchPhotos(q);
  const p = r.photos[0];
  if (!p) return null;
  trackDownload(p);
  const v = { src: p.src, photographer: p.photographer, url: p.url, alt: p.alt || q };
  try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {}
  return v;
}

function lessonsSeg(panel) {
  for (const l of LESSONS) {
    const pic = h("div");
    lessonPhoto(l.pic).then(v => {
      if (!v) return;
      pic.replaceChildren(
        h("img", { class: "gd-img", src: v.src, alt: v.alt, loading: "lazy" }),
        h("p", { class: "gd-credit" }, "Photo by ", h("a", { href: v.url, target: "_blank", rel: "noopener" }, v.photographer),
          " on ", h("a", { href: SOURCE_URL, target: "_blank", rel: "noopener" }, "Unsplash")));
    }).catch(() => {});
    panel.append(h("div", { class: "card" },
      pic, h("h2", null, l.title),
      h("ul", null, l.points.map(p => h("li", null, p))),
      h("p", null, h("b", null, "Try it: "), l.tryit)));
  }
}

function waterInfo(p, today) {
  if (!p.water_every_days) return null;
  const last = p.last_watered || p.planted_on;
  const diff = Math.round((utc(last) + p.water_every_days * DAY - utc(today)) / DAY);
  if (diff < 0) return { text: "Water overdue by " + -diff + (diff === -1 ? " day" : " days"), due: true };
  if (diff === 0) return { text: "Water today", due: true };
  return { text: "Water in " + diff + (diff === 1 ? " day" : " days"), due: false };
}

async function plantsSeg(panel) {
  const today = localToday();
  const list = h("div");

  async function draw() {
    const [plants, photos] = await Promise.all([listPlants(), listPlantPhotos()]);
    const urls = await plantUrls(photos);
    list.replaceChildren();
    if (!plants.length) list.append(h("p", { class: "empty" }, "No plants yet. Add the first one above."));
    for (const p of plants) {
      const mine = photos.filter(x => x.plant_id === p.id);
      const w = waterInfo(p, today);
      const file = h("input", { type: "file", accept: "image/*", multiple: true, hidden: true });
      file.addEventListener("change", guard(async () => {
        if (!file.files.length) return;
        toast("Saving photos...");
        for (const f of file.files) await addPlantPhoto(p.id, f);
        await draw();
      }));
      const age = Math.round((utc(today) - utc(p.planted_on)) / DAY);
      list.append(h("article", { class: "card" },
        h("h2", null, p.name),
        h("p", { class: "hint" }, KINDS[p.kind] + " \u00B7 planted " + niceDay(p.planted_on) + " (" + age + (age === 1 ? " day" : " days") + " ago)"),
        w ? h("p", { class: w.due ? "gd-due" : "hint" }, w.text) : null,
        mine.length ? h("div", { class: "gd-row" }, mine.map(x => h("figure", null,
          h("img", { src: urls.get(x.path) || "", alt: p.name, loading: "lazy", onclick: guard(async () => {
            if (!confirm("Delete this photo?")) return;
            await deletePlantPhoto(x);
            await draw();
          }) }),
          h("figcaption", null, niceDay(x.taken_on))))) : null,
        p.note ? h("p", null, p.note) : null,
        h("div", { class: "gd-btns" },
          p.water_every_days ? h("button", { type: "button", class: "btn small", onclick: guard(async () => { await waterPlant(p.id, today); await draw(); }) }, "Watered today") : null,
          h("button", { type: "button", class: "btn ghost small", onclick: () => file.click() }, "Add photos"),
          h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => {
            if (!confirm("Delete " + p.name + " and all its photos?")) return;
            await deletePlant(p, mine);
            await draw();
          }) }, "Delete plant")),
        file));
    }
  }

  const name = h("input", { placeholder: "Plant name, e.g. Basil", maxlength: "100", required: true });
  const kind = h("select", null, Object.entries(KINDS).map(([v, n]) => h("option", { value: v }, n)));
  const planted = h("input", { type: "date", value: today, required: true });
  const every = h("input", { type: "number", min: "1", max: "60", placeholder: "Water every how many days? (optional)" });
  const note = h("textarea", { placeholder: "Notes (optional)", maxlength: "3000" });
  const form = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    await addPlant({ name: name.value.trim(), kind: kind.value, planted_on: planted.value,
      water_every_days: every.value ? Number(every.value) : null, note: note.value.trim() || null });
    form.reset();
    await draw();
  }) }, name, kind,
    h("label", { class: "field" }, h("span", null, "Date planted"), planted),
    every, note, h("button", { class: "btn" }, "Add plant"));

  panel.append(h("details", { class: "sheet" }, h("summary", { class: "btn" }, "+ New plant"), form), list);
  await draw();
}

export async function gardenView(root) {
  loadCss();
  const seg = segments([
    { label: "Learn", render: lessonsSeg },
    { label: "My Plants", render: plantsSeg }]);
  root.append(cover(SECTIONS.garden), h("div", { class: "pad" },
    h("p", { class: "lead" }, SECTIONS.garden.intro), seg));
  seg.open(0);
}
