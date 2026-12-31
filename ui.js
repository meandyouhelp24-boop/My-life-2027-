export function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === "class") e.className = v;
    else if (k === "style") e.style.cssText = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    e.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return e;
}

const PATHS = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-6h4v6"/>',
  today: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  learn: '<path d="M4 5.5c3-1 6-.8 8 1 2-1.8 5-2 8-1V19c-3-1-6-.8-8 1-2-1.8-5-2-8-1z"/><path d="M12 6.5V20"/>',
  create: '<path d="M12 3l2.2 5.3 5.3 2.2-5.3 2.2L12 18l-2.2-5.3L4.5 10.5l5.3-2.2z"/><path d="M19 17v4M17 19h4"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'
};

export function icon(name) {
  const s = document.createElement("span");
  s.className = "ico";
  s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (PATHS[name] || "") + "</svg>";
  return s;
}

export function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.hidden = true; }, 3500);
}

export const guard = fn => async (...args) => {
  try { return await fn(...args); }
  catch (e) { toast((e && e.message) || String(e)); }
};

export function localToday() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

export function shiftDay(value, n) {
  const d = new Date(value + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function coverVars(s) {
  return (s.img ? "--cover:url('images/" + s.img + "');" : "") + "--c1:" + s.c[0] + ";--c2:" + s.c[1];
}

export function cover(s) {
  return h("section", { class: "cover", style: coverVars(s) },
    h("div", { class: "cover-text" },
      h("span", { class: "script" }, s.tag),
      h("h1", null, s.title)));
}

export function tile(id, s, variant) {
  return h("a", { class: "tile " + (variant || ""), href: "#/" + s.tab + "/" + id, style: coverVars(s) },
    s.live ? null : h("span", { class: "soon" }, "Soon"),
    h("div", { class: "tile-text" }, h("h3", null, s.title), h("p", null, s.tag)));
}

export function chips(options, onPick, start) {
  const wrap = h("div", { class: "chips" });
  const btns = options.map(([v, l]) => {
    const b = h("button", { type: "button", class: "chip" + (v === start ? " on" : "") }, l);
    b.addEventListener("click", () => {
      btns.forEach(x => x.classList.remove("on"));
      b.classList.add("on");
      onPick(v);
    });
    return b;
  });
  wrap.append(...btns);
  return wrap;
}

export function segments(items) {
  const wrap = h("div", { class: "segwrap" });
  const bar = h("div", { class: "seg" });
  const panel = h("div", { class: "segpanel" });
  const btns = items.map((it, i) => {
    const b = h("button", { type: "button" }, it.label);
    b.addEventListener("click", () => open(i));
    return b;
  });
  bar.append(...btns);
  wrap.append(bar, panel);
  function open(i) {
    btns.forEach((b, j) => b.classList.toggle("on", i === j));
    panel.replaceChildren();
    Promise.resolve().then(() => items[i].render(panel))
      .catch(e => panel.append(h("p", { class: "err" }, "Something went wrong: " + ((e && e.message) || e))));
  }
  wrap.open = open;
  return wrap;
}

export function ring(pct) {
  const c = 2 * Math.PI * 34;
  const s = document.createElement("span");
  s.className = "ring";
  s.innerHTML = '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" class="ring-bg"/><circle cx="40" cy="40" r="34" class="ring-fg" stroke-dasharray="' +
    (c * pct / 100).toFixed(1) + " " + c.toFixed(1) + '" transform="rotate(-90 40 40)"/></svg><b>' + Math.round(pct) + "%</b>";
  return s;
}
