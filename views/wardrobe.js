import { h, cover, chips, guard } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { listItems, addItem, deleteItem } from "../wardrobe.js";

const CATS = { top: "Tops", bottom: "Bottoms", dress: "Dresses", outerwear: "Outerwear", shoes: "Shoes", bag: "Bags", accessory: "Accessories", other: "Other" };
const COLOURS = ["black", "white", "grey", "beige", "brown", "red", "pink", "orange", "yellow", "green", "blue", "purple", "multi"];
const cap = s => s[0].toUpperCase() + s.slice(1);

export async function wardrobeView(root) {
  const s = SECTIONS.wardrobe;
  let items = [];
  let filter = "all";
  const grid = h("div", { class: "garments" });
  const count = h("p", { class: "hint" });

  const draw = () => {
    const list = items.filter(i => filter === "all" || i.category === filter);
    count.textContent = items.length + (items.length === 1 ? " piece" : " pieces") + " in your wardrobe";
    grid.replaceChildren();
    if (!list.length) grid.append(h("p", { class: "empty" }, items.length ? "Nothing in this category yet." : "Your wardrobe is empty. Add your first piece above."));
    for (const it of list) {
      grid.append(h("article", { class: "garment" },
        it.url ? h("img", { src: it.url, alt: it.name, loading: "lazy" }) : h("div", { class: "noimg" }, "No photo"),
        h("div", { class: "g-info" }, h("b", null, it.name), h("small", null, CATS[it.category] + " \u00B7 " + cap(it.colour))),
        h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => {
          if (!confirm("Delete " + it.name + "?")) return;
          await deleteItem(it);
          await load();
        }) }, "Delete")));
    }
  };
  const load = async () => { items = await listItems(); draw(); };

  const name = h("input", { placeholder: "Name, e.g. Blue denim jacket", maxlength: "100", required: true });
  const cat = h("select", null, Object.entries(CATS).map(([v, n]) => h("option", { value: v }, n)));
  const col = h("select", null, COLOURS.map(c => h("option", { value: c }, cap(c))));
  col.value = "multi";
  const file = h("input", { type: "file", accept: "image/*" });
  const status = h("p", { class: "hint" });
  const form = h("form", { class: "stack", onsubmit: async e => {
    e.preventDefault();
    status.textContent = "Saving...";
    try {
      await addItem({ name: name.value.trim(), category: cat.value, colour: col.value, file: file.files[0] || null });
      form.reset();
      col.value = "multi";
      status.textContent = "Saved.";
      await load();
    } catch (err) { status.textContent = "Could not save: " + err.message; }
  } }, name, cat, col, file, h("button", { class: "btn" }, "Save piece"), status);

  root.append(cover(s), h("div", { class: "pad" },
    h("p", { class: "lead" }, s.intro),
    h("details", { class: "sheet" }, h("summary", { class: "btn" }, "+ Add a piece"), form),
    chips([["all", "All"], ...Object.entries(CATS)], v => { filter = v; draw(); }, "all"),
    count, grid));
  await load();
}
