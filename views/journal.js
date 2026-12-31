import { h, cover, guard } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { listNotes, addNote, deleteNote } from "../notes.js";

export async function journalView(root) {
  const s = SECTIONS.journal;
  let notes = [];
  const book = h("div", { class: "notebook" });

  const draw = () => {
    book.replaceChildren();
    if (!notes.length) book.append(h("p", { class: "empty" }, "Your first page is waiting."));
    for (const n of notes) {
      book.append(h("article", { class: "page-entry" },
        n.created_at ? h("span", { class: "script" }, new Date(n.created_at).toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long" })) : null,
        h("p", null, n.body),
        h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => {
          if (!confirm("Delete this entry?")) return;
          await deleteNote(n.id);
          await load();
        }) }, "Delete")));
    }
  };
  const load = async () => { notes = await listNotes(); draw(); };

  const body = h("textarea", { placeholder: "A thought, an idea, something you want to remember...", maxlength: "5000", required: true });
  const form = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    await addNote(body.value.trim());
    form.reset();
    await load();
  }) }, body, h("button", { class: "btn" }, "Save entry"));

  root.append(cover(s), h("div", { class: "pad" },
    h("p", { class: "lead" }, s.intro),
    h("details", { class: "sheet" }, h("summary", { class: "btn" }, "+ Write a new page"), form),
    book));
  await load();
}
