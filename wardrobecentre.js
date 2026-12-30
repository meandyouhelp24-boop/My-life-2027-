import { sb } from "./supa.js";
import { listItems, addItem, deleteItem } from "./wardrobe.js";

const categories = { top: "Top", bottom: "Bottom", dress: "Dress",
  outerwear: "Outerwear", shoes: "Shoes", bag: "Bag",
  accessory: "Accessory", other: "Other" };

const colours = ["black", "white", "grey", "beige", "brown", "red", "pink",
  "orange", "yellow", "green", "blue", "purple", "multi"];

function el(tag, text) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  return e;
}

function options(select, entries) {
  for (const [v, n] of entries) {
    const o = el("option", n);
    o.value = v;
    select.append(o);
  }
}

export function initWardrobe() {
  const box = el("section");
  const h = el("h2", "Wardrobe");
  const form = el("form");
  const name = el("input");
  name.placeholder = "Name, e.g. Blue denim jacket";
  name.maxLength = 100;
  name.required = true;
  const cat = el("select");
  options(cat, Object.entries(categories));
  const col = el("select");
  options(col, colours.map(c => [c, c[0].toUpperCase() + c.slice(1)]));
  col.value = "multi";
  const file = el("input");
  file.type = "file";
  file.accept = "image/*";
  const add = el("button", "Add piece");
  const status = el("p");
  form.append(name, cat, col, file, add, status);

  const grid = el("div");
  grid.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:.6rem";
  box.append(h, form, grid);
  document.getElementById("app").append(box);

  async function refresh() {
    const { data: { session } } = await sb.auth.getSession();
    box.hidden = !session;
    if (!session) return;
    const items = await listItems();
    h.textContent = "Wardrobe (" + items.length + ")";
    grid.replaceChildren();
    for (const it of items) {
      const card = el("div");
      card.style.cssText = "background:#34244d;border-radius:12px;padding:.5rem";
      if (it.url) {
        const img = el("img");
        img.src = it.url;
        img.alt = it.name;
        img.loading = "lazy";
        img.style.cssText =
          "width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:8px";
        card.append(img);
      }
      const t = el("b", it.name);
      t.style.display = "block";
      const sub = el("small", categories[it.category] + " \u00B7 " + it.colour);
      const del = el("button", "Delete");
      del.type = "button";
      del.style.minHeight = "40px";
      del.onclick = async () => {
        if (!confirm("Delete " + it.name + "?")) return;
        await deleteItem(it);
        refresh();
      };
      card.append(t, sub, del);
      grid.append(card);
    }
  }

  form.onsubmit = async e => {
    e.preventDefault();
    add.disabled = true;
    status.textContent = "Saving...";
    try {
      await addItem({ name: name.value.trim(), category: cat.value,
        colour: col.value, file: file.files[0] || null });
      form.reset();
      col.value = "multi";
      status.textContent = "Saved.";
      await refresh();
    } catch (err) {
      status.textContent = "Could not save: " + err.message;
    }
    add.disabled = false;
  };

  refresh();
  sb.auth.onAuthStateChange(() => setTimeout(refresh, 0));
}
