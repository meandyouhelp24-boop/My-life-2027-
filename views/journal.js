import { h, cover, guard } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { THEMES, FONTS, STICKERS, listNotes, addNote, updateNote, deleteNote } from "../notes.js";

export async function journalView(root) {
  const s = SECTIONS.journal;
  const stickers = ["", ...STICKERS];
  let notes = [];
  let editing = null;
  let theme = "lined";
  let font = "clean";
  let sticker = "";

  const book = h("div", { class: "notebook" });
  const title = h("input", { placeholder: "Headline (optional)", maxlength: "150" });
  const body = h("textarea", { placeholder: "Write your page...", maxlength: "5000", required: true });
  const stickerEl = h("span", { class: "sticker" });
  const paper = h("div", { class: "paper" }, stickerEl, title, body);
  const photo = h("input", { type: "file", accept: "image/*" });
  const removePhoto = h("input", { type: "checkbox" });
  const removeRow = h("label", { class: "check", hidden: true }, removePhoto, h("span", null, "Remove the current photo"));
  const status = h("p", { class: "hint" });
  const heading = h("summary", { class: "btn" }, "+ Write a new page");

  const themeBtns = THEMES.map(([v, n]) => {
    const b = h("button", { type: "button", class: "swatch th-" + v, "aria-label": n, title: n });
    b.addEventListener("click", () => { theme = v; sync(); });
    return b;
  });
  const fontBtns = FONTS.map(([v, n]) => {
    const b = h("button", { type: "button", class: "chip fn-" + v }, n);
    b.addEventListener("click", () => { font = v; sync(); });
    return b;
  });
  const stickerBtns = stickers.map(st => {
    const b = h("button", { type: "button", class: "chip" }, st || "None");
    b.addEventListener("click", () => { sticker = st; sync(); });
    return b;
  });

  function sync() {
    paper.className = "paper th-" + theme + " fn-" + font;
    THEMES.forEach(([v], i) => themeBtns[i].classList.toggle("on", v === theme));
    FONTS.forEach(([v], i) => fontBtns[i].classList.toggle("on", v === font));
    stickers.forEach((st, i) => stickerBtns[i].classList.toggle("on", st === sticker));
    stickerEl.textContent = sticker;
  }

  function reset() {
    editing = null;
    title.value = "";
    body.value = "";
    photo.value = "";
    removePhoto.checked = false;
    removeRow.hidden = true;
    theme = "lined";
    font = "clean";
    sticker = "";
    heading.textContent = "+ Write a new page";
    sync();
  }

  function edit(n) {
    editing = n;
    title.value = n.title || "";
    body.value = n.body;
    theme = n.theme || "lined";
    font = n.font || "clean";
    sticker = n.sticker || "";
    photo.value = "";
    removePhoto.checked = false;
    removeRow.hidden = !n.photo_path;
    heading.textContent = "Editing a page";
    sheet.open = true;
    sync();
    sheet.scrollIntoView({ behavior: "smooth" });
  }

  const form = h("form", { class: "stack", onsubmit: async e => {
    e.preventDefault();
    status.textContent = "Saving...";
    try {
      const f = { title: title.value.trim(), body: body.value.trim(), theme, font, sticker, file: photo.files[0] || null };
      if (editing) await updateNote(editing, { ...f, removePhoto: removePhoto.checked });
      else await addNote(f);
      reset();
      status.textContent = "Saved.";
      await load();
    } catch (err) { status.textContent = "Could not save: " + err.message; }
  } },
    paper,
    h("p", { class: "hint" }, "Paper"), h("div", { class: "swatches" }, themeBtns),
    h("p", { class: "hint" }, "Writing style"), h("div", { class: "chips" }, fontBtns),
    h("p", { class: "hint" }, "Sticker"), h("div", { class: "chips" }, stickerBtns),
    h("label", { class: "field" }, h("span", null, "Add a photo (optional)"), photo),
    removeRow,
    h("button", { class: "btn" }, "Save page"),
    h("button", { type: "button", class: "btn ghost small", onclick: reset }, "Clear"),
    status);

  const sheet = h("details", { class: "sheet" }, heading, form);

  const draw = () => {
    book.replaceChildren();
    if (!notes.length) book.append(h("p", { class: "empty" }, "Your first page is waiting."));
    for (const n of notes) {
      book.append(h("article", { class: "paper th-" + (n.theme || "lined") + " fn-" + (n.font || "clean") },
        n.sticker ? h("span", { class: "sticker" }, n.sticker) : null,
        n.created_at ? h("span", { class: "p-date" }, new Date(n.created_at).toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })) : null,
        n.title ? h("h3", { class: "p-title" }, n.title) : null,
        n.url ? h("img", { class: "p-photo", src: n.url, alt: "", loading: "lazy" }) : null,
        h("p", { class: "p-body" }, n.body),
        h("div", { class: "btns" },
          h("button", { type: "button", class: "btn ghost small", onclick: () => edit(n) }, "Edit"),
          h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => {
            if (!confirm("Delete this page?")) return;
            await deleteNote(n);
            await load();
          }) }, "Delete"))));
    }
  };
  const load = async () => { notes = await listNotes(); draw(); };

  root.append(cover(s), h("div", { class: "pad" }, h("p", { class: "lead" }, s.intro), sheet, book));
  sync();
  await load();
}
