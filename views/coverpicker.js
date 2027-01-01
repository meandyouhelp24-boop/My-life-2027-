import { h, guard, toast } from "../ui.js";
import { searchPhotos, trackDownload, SOURCE_URL } from "../photosearch.js";
import { setCover, uploadCover } from "../skills.js";

const CSS = `
.sk-cover{width:100%;height:120px;object-fit:cover;border-radius:16px;margin-bottom:10px;display:block}
.cp-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0}
.cp-grid button{border:0;padding:0;border-radius:12px;overflow:hidden;background:#eee;aspect-ratio:1}
.cp-grid img{width:100%;height:100%;object-fit:cover;display:block}
.cp-credit{font-size:.8rem;opacity:.75;text-align:center;margin:6px 0}
.cp-credit a{color:inherit}
.cp-row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
`;

export function loadCoverCss() {
  if (document.getElementById("cp-css")) return;
  const s = document.createElement("style");
  s.id = "cp-css";
  s.textContent = CSS;
  document.head.append(s);
}

export function creditLine(skill) {
  if (!skill.cover_credit) return null;
  return h("p", { class: "cp-credit" }, "Photo by ",
    h("a", { href: skill.cover_credit_url, target: "_blank", rel: "noopener" }, skill.cover_credit),
    " on ", h("a", { href: SOURCE_URL, target: "_blank", rel: "noopener" }, "Unsplash"));
}

export function skillCover(skill, url, base) {
  const bg = url ? "--cover:url('" + url.replace(/'/g, "%27") + "');" : "";
  return h("section", { class: "cover", style: bg + "--c1:" + base.c[0] + ";--c2:" + base.c[1] },
    h("div", { class: "cover-text" },
      h("span", { class: "script" }, skill.category),
      h("h1", null, skill.name)));
}

export function coverPicker(skill, onDone) {
  const status = h("p", { class: "hint" });
  const file = h("input", { type: "file", accept: "image/*", hidden: true });
  file.addEventListener("change", guard(async () => {
    const f = file.files[0];
    if (!f) return;
    status.textContent = "Saving...";
    const path = await uploadCover(f);
    const row = await setCover(skill, { cover_path: path });
    file.value = "";
    status.textContent = "";
    toast("Cover saved.");
    onDone(row);
  }));

  const q = h("input", { placeholder: "Search Unsplash, e.g. crochet", maxlength: "60" });
  const grid = h("div", { class: "cp-grid" });
  const search = guard(async e => {
    e.preventDefault();
    const term = q.value.trim();
    if (!term) return;
    status.textContent = "Searching...";
    const res = await searchPhotos(term);
    status.textContent = res.photos.length ? "" : "No photos found. Try another word.";
    grid.replaceChildren(...res.photos.map(p => h("button", { type: "button", "aria-label": p.alt || "Photo",
      onclick: guard(async () => {
        const row = await setCover(skill, { cover_src: p.src, cover_credit: p.photographer, cover_credit_url: p.url });
        trackDownload(p);
        toast("Cover saved.");
        onDone(row);
      }) }, h("img", { src: p.thumb, alt: p.alt || "", loading: "lazy" }))));
  });

  const remove = h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => {
    const row = await setCover(skill, {});
    toast("Cover removed.");
    onDone(row);
  }) }, "Remove cover");

  return h("div", { class: "stack" },
    h("div", { class: "cp-row" },
      h("button", { type: "button", class: "btn", onclick: () => file.click() }, "Take or choose a photo"),
      remove),
    file,
    h("form", { class: "inline", onsubmit: search }, q, h("button", { class: "btn" }, "Search")),
    status, grid);
}
