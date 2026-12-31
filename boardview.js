import { h } from "./ui.js";

export const BACKGROUNDS = [["cork", "Cork board"], ["kraft", "Kraft paper"], ["cream", "Cream paper"], ["news", "Newspaper"], ["blush", "Blush"], ["sage", "Sage"], ["forest", "Forest"], ["gold", "Gold"]];

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function place(n, it) {
  n.style.left = it.x + "%";
  n.style.top = it.y + "%";
  n.style.zIndex = String(it.z);
  n.style.setProperty("--w", String(it.w));
  n.style.transform = "rotate(" + it.rot + "deg)";
}

function itemNode(it) {
  const n = h("div", { class: "vi vi-" + it.kind });
  if (it.kind === "photo") {
    if (it.url) n.append(h("img", { src: it.url, alt: it.caption || "", draggable: "false" }));
    if (it.caption) n.append(h("span", { class: "vi-cap" }, it.caption));
  } else {
    n.textContent = it.body || "";
    if (it.kind === "text" && it.color) n.style.color = it.color;
  }
  place(n, it);
  return n;
}

export function renderBoard(canvas, items, opts = {}) {
  const { editable = false, onSelect, onCommit } = opts;
  canvas.replaceChildren();
  const nodes = new Map();

  function select(id) {
    nodes.forEach((n, k) => n.classList.toggle("sel", k === id));
    if (onSelect) onSelect(items.find(i => i.id === id) || null);
  }

  function wire(n, it) {
    n.classList.add("edit");
    n.addEventListener("pointerdown", e => {
      e.preventDefault();
      select(it.id);
      const r = canvas.getBoundingClientRect();
      const sx = e.clientX, sy = e.clientY, ox = it.x, oy = it.y;
      let moved = false;
      n.setPointerCapture(e.pointerId);
      const move = ev => {
        it.x = clamp(ox + (ev.clientX - sx) / r.width * 100, -10, 95);
        it.y = clamp(oy + (ev.clientY - sy) / r.height * 100, -10, 95);
        moved = true;
        place(n, it);
      };
      const up = () => {
        n.removeEventListener("pointermove", move);
        n.removeEventListener("pointerup", up);
        n.removeEventListener("pointercancel", up);
        if (moved && onCommit) onCommit(it);
      };
      n.addEventListener("pointermove", move);
      n.addEventListener("pointerup", up);
      n.addEventListener("pointercancel", up);
    });
  }

  for (const it of items) {
    const n = itemNode(it);
    nodes.set(it.id, n);
    canvas.append(n);
    if (editable) wire(n, it);
  }

  return {
    select,
    refresh(it) { const n = nodes.get(it.id); if (n) place(n, it); }
  };
}
