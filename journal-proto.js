"use strict";
/* MY LIFE 2027 - My Journal prototype (standalone). Uses Fabric.js 6, vanilla JS, IndexedDB. No server, no API key. */
(function () {
  const LW = 900, LH = 1200;
  const $ = id => document.getElementById(id);

  function fatal(msg) { const f = $("fatal"); f.hidden = false; f.innerHTML = "<h2>My Journal could not start</h2><p>" + msg + "</p>"; }
  if (!window.fabric || !fabric.Canvas) { fatal("The drawing library (Fabric.js) did not load. Check your internet connection and reload the page."); return; }
  if (typeof ART === "undefined") { fatal("journal-proto-art.js did not load. Check it is uploaded next to this page."); return; }

  const IMG = fabric.FabricImage || fabric.Image;
  const PICS = [
  ["img:c01194d7824378c8e8a39376941d688b.jpg", "Pink 1"],
  ["img:c529afb16ad34ef07b97c5bd6419d12c.jpg", "Pink 2"],
  ["img:d204f8c311bd314f1ea208aa5539965c.jpg", "Pink 3"],
  ["img:fba9036adcc441a31443f85ebc0fbc6e.jpg", "Pink 4"]
];
const picCache = {};
PICS.forEach(([id, label]) => {
  BGS.push([id, label]);
  const im = new Image();
  im.onload = () => { picCache[id] = im; applyBg(); if (panelName === "paper") renderPanel(); };
  im.src = id.slice(4);
});
  const FONTS = ["Playfair Display", "Cormorant Garamond", "DM Sans", "Dancing Script", "Caveat", "Courier Prime"];
  const INKS = [PAL.ink, PAL.forest, PAL.sage, PAL.gold, PAL.rose, PAL.cream, "#FFFFFF", "#000000"];
  const EMOJI_FONT = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';
  const BASE = { cornerSize: 26, touchCornerSize: 52, transparentCorners: false, cornerColor: "#C99B50", cornerStrokeColor: "#354B3B",
    cornerStyle: "circle", borderColor: "#C99B50", borderScaleFactor: 2, padding: 6 };

  const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const state = { id: null, title: "", date: todayISO(), bg: "lined" };
  let canvas, lock = false, hist = [], hi = -1, pushT = 0, saveT = 0, panelName = null, artCat = CATS[0], editTarget = null;

  /* ---------- helpers ---------- */
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2200); }
  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const k in (attrs || {})) {
      if (k === "class") n.className = attrs[k]; else if (k === "html") n.innerHTML = attrs[k];
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), attrs[k]); else n.setAttribute(k, attrs[k]);
    }
    kids.flat().forEach(c => { if (c != null) n.append(c.nodeType ? c : document.createTextNode(c)); });
    return n;
  }
  const inkColor = () => (state.bg === "forest" ? PAL.cream : PAL.ink);
  const spot = () => {
    const n = canvas.getObjects().length, low = panelName ? 200 : 260, span = panelName ? 280 : 560;
    return { left: 260 + (n * 97) % 380, top: low + (n * 131) % span };
  };
  const zFront = o => (canvas.bringObjectToFront ? canvas.bringObjectToFront(o) : canvas.bringToFront(o));
  const zBack = o => (canvas.sendObjectToBack ? canvas.sendObjectToBack(o) : canvas.sendToBack(o));
  function addObj(o) { o.set(BASE); canvas.add(o); canvas.setActiveObject(o); canvas.requestRenderAll(); updateHint(); }
  function updateHint() { $("hint").hidden = canvas.getObjects().length > 0; }

  /* ---------- paper backgrounds (painted in code) ---------- */
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function paintBg(name, w, h) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d"); x.scale(w / LW, h / LH);
    const r = rng(7);
    const grain = (n, a, col) => { for (let i = 0; i < n; i++) { x.fillStyle = "rgba(" + col + "," + (a * r()).toFixed(3) + ")"; x.fillRect(r() * LW, r() * LH, 1 + r() * 2.5, 1 + r() * 2.5); } };
    const vign = (a) => { const g = x.createRadialGradient(LW / 2, LH / 2, LH * 0.35, LW / 2, LH / 2, LH * 0.78); g.addColorStop(0, "rgba(120,90,50,0)"); g.addColorStop(1, "rgba(120,90,50," + a + ")"); x.fillStyle = g; x.fillRect(0, 0, LW, LH); };
    const fill = col => { x.fillStyle = col; x.fillRect(0, 0, LW, LH); };
    const line = (x1, y1, x2, y2, col, lw) => { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); };
    if (name.indexOf("img:") === 0) { fill("#FFD6EA"); const im = picCache[name]; if (im) { const s = Math.max(LW / im.width, LH / im.height), dw = im.width * s, dh = im.height * s; x.drawImage(im, (LW - dw) / 2, (LH - dh) / 2, dw, dh); } return c; }
    if (name.indexOf("custom:") === 0) { fill(name.slice(7)); grain(2500, 0.07, "0,0,0"); vign(0.1); return c; }
    switch (name) {
      case "lined":
        fill("#F4EBDD"); grain(3500, 0.06, "90,70,40");
        for (let y = 190; y < LH - 40; y += 58) line(0, y, LW, y, "rgba(201,155,80,.5)", 2);
        line(120, 0, 120, LH, "rgba(181,101,90,.4)", 2.5);
        x.fillStyle = "#D6C9AC"; [220, 600, 980].forEach(y => { x.beginPath(); x.arc(44, y, 14, 0, 7); x.fill(); });
        vign(0.12); break;
      case "cream": fill("#F4EBDD"); grain(4500, 0.07, "90,70,40"); vign(0.14); break;
      case "dots": fill("#F4EBDD"); grain(2500, 0.05, "90,70,40"); x.fillStyle = "rgba(53,75,59,.4)";
        for (let yy = 50; yy < LH; yy += 50) for (let xx = 50; xx < LW; xx += 50) { x.beginPath(); x.arc(xx, yy, 2.6, 0, 7); x.fill(); } vign(0.1); break;
      case "grid": fill("#F4EBDD"); grain(2500, 0.05, "90,70,40");
        for (let xx = 0; xx <= LW; xx += 50) line(xx, 0, xx, LH, "rgba(53,75,59,.14)", 1.5);
        for (let yy = 0; yy <= LH; yy += 50) line(0, yy, LW, yy, "rgba(53,75,59,.14)", 1.5); vign(0.1); break;
      case "kraft": fill("#CDAE86"); grain(9000, 0.18, "70,45,20"); grain(2500, 0.2, "255,255,255"); vign(0.2); break;
      case "sage": fill("#DCE4D0");
        for (let xx = 0; xx < LW; xx += 6) line(xx, 0, xx, LH, "rgba(135,151,122,.1)", 1);
        for (let yy = 0; yy < LH; yy += 6) line(0, yy, LW, yy, "rgba(135,151,122,.1)", 1); grain(2500, 0.06, "53,75,59"); vign(0.1); break;
      case "blush": fill("#F0D6CB"); grain(4000, 0.08, "120,70,50"); x.fillStyle = "rgba(217,182,160,.5)";
        for (let yy = 40; yy < LH; yy += 60) for (let xx = (yy / 60 % 2 ? 40 : 10); xx < LW; xx += 60) { x.beginPath(); x.arc(xx, yy, 6, 0, 7); x.fill(); } vign(0.1); break;
      case "gold": { const g = x.createLinearGradient(0, 0, LW, LH); g.addColorStop(0, "#F7E6BC"); g.addColorStop(1, "#E0B866"); x.fillStyle = g; x.fillRect(0, 0, LW, LH); grain(3500, 0.07, "120,80,20"); vign(0.12); break; }
      case "forest": fill("#2F4235"); grain(3500, 0.1, "255,255,255"); x.fillStyle = "rgba(201,155,80,.35)";
        for (let i = 0; i < 70; i++) { x.beginPath(); x.arc(r() * LW, r() * LH, 2 + r() * 3, 0, 7); x.fill(); }
        x.strokeStyle = "rgba(201,155,80,.6)"; x.lineWidth = 3; x.strokeRect(34, 34, LW - 68, LH - 68); break;
      case "news":
        fill("#E8E2D2"); grain(4500, 0.08, "60,50,30");
        line(40, 70, LW - 40, 70, "rgba(40,40,40,.7)", 8); line(40, 84, LW - 40, 84, "rgba(40,40,40,.7)", 2);
        x.fillStyle = "rgba(40,40,40,.65)"; x.font = "700 64px 'Playfair Display',Georgia,serif"; x.textAlign = "center"; x.fillText("THE DAILY DIARY", LW / 2, 160);
        line(40, 190, LW - 40, 190, "rgba(40,40,40,.7)", 2); line(40, 198, LW - 40, 198, "rgba(40,40,40,.7)", 6);
        [300, 600].forEach(xx => line(xx, 230, xx, LH - 40, "rgba(40,40,40,.28)", 2));
        for (let col = 0; col < 3; col++) for (let yy = 240; yy < LH - 50; yy += 17) { const x0 = 40 + col * 300 + (col ? 10 : 0); line(x0, yy, x0 + 250 - r() * 40, yy, "rgba(40,40,40,.14)", 5); } break;
      case "botanical": {
        fill("#F4EBDD"); grain(3500, 0.06, "90,70,40");
        const leaf = new Path2D(LEAF);
        for (let i = 0; i < 18; i++) { x.save(); x.translate(r() * LW, r() * LH); x.rotate(r() * 6.28); const s = 1.2 + r() * 2; x.scale(s, s); x.fillStyle = "rgba(135,151,122," + (0.1 + r() * 0.1).toFixed(2) + ")"; x.fill(leaf); x.restore(); }
        vign(0.12); break;
      }
      default: fill("#F4EBDD");
    }
    return c;
  }
  function applyBg() { $("page").style.backgroundImage = "url(" + paintBg(state.bg, 600, 800).toDataURL("image/jpeg", 0.88) + ")"; }
  function setBg(name) { state.bg = name; applyBg(); scheduleSave(); if (panelName === "paper") renderPanel(); }

  /* ---------- canvas set-up ---------- */
  function fitPage() {
    const st = $("stage").getBoundingClientRect();
    const s = Math.min((st.width - 24) / LW, (st.height - 24) / LH);
    const w = Math.max(140, Math.floor(LW * s)), h = Math.floor(LH * s);
    const pg = $("page"); pg.style.width = w + "px"; pg.style.height = h + "px";
    canvas.setDimensions({ width: w, height: h }); canvas.setZoom(w / LW);
    if (canvas.calcOffset) canvas.calcOffset();
    canvas.requestRenderAll();
  }

  function initCanvas() {
    canvas = new fabric.Canvas("c", { width: 300, height: 400, preserveObjectStacking: true, selection: true, allowTouchScrolling: false,
      backgroundColor: null, enableRetinaScaling: true });
    canvas.on("object:added", e => { if (lock) return; if (e.target) e.target.set(BASE); changed(); });
    canvas.on("object:removed", () => { if (!lock) changed(); });
    canvas.on("object:modified", () => { if (!lock) changed(); });
    canvas.on("text:editing:exited", () => { if (!lock) changed(); });
    canvas.on("selection:created", buildCtx);
    canvas.on("selection:updated", buildCtx);
    canvas.on("selection:cleared", buildCtx);
    new ResizeObserver(fitPage).observe($("stage"));
    window.addEventListener("orientationchange", () => setTimeout(fitPage, 250));
  }

  /* ---------- history, autosave ---------- */
  function snapshot() { return JSON.stringify(canvas.toObject()); }
  function changed() { updateHint(); clearTimeout(pushT); pushT = setTimeout(pushHist, 250); scheduleSave(); }
  function pushHist() {
    if (lock) return;
    const s = snapshot();
    if (s === hist[hi]) return;
    hist = hist.slice(0, hi + 1); hist.push(s);
    if (hist.length > 30) hist.shift();
    hi = hist.length - 1; syncUndo();
  }
  function syncUndo() { $("bUndo").disabled = hi <= 0; $("bRedo").disabled = hi >= hist.length - 1; }
  async function restore(json) {
    lock = true;
    try {
      await canvas.loadFromJSON(typeof json === "string" ? JSON.parse(json) : json);
      canvas.getObjects().forEach(o => o.set(BASE));
      canvas.discardActiveObject(); canvas.requestRenderAll();
    } finally { lock = false; }
    updateHint(); buildCtx();
  }
  async function undo() { if (hi > 0) { hi--; await restore(hist[hi]); syncUndo(); scheduleSave(); } }
  async function redo() { if (hi < hist.length - 1) { hi++; await restore(hist[hi]); syncUndo(); scheduleSave(); } }
  function resetHist() { hist = [snapshot()]; hi = 0; syncUndo(); }
  function scheduleSave() { clearTimeout(saveT); saveT = setTimeout(() => savePage(true), 1500); }

  /* ---------- local storage (IndexedDB) ---------- */
  const dbp = new Promise((ok, no) => {
    const q = indexedDB.open("mylife2027-journal-proto", 1);
    q.onupgradeneeded = () => q.result.createObjectStore("pages", { keyPath: "id" });
    q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error);
  });
  async function tx(mode, fn) {
    const db = await dbp;
    return new Promise((ok, no) => {
      const t = db.transaction("pages", mode); const r = fn(t.objectStore("pages"));
      t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); t.onabort = () => no(t.error);
    });
  }
  const dbPut = rec => tx("readwrite", s => s.put(rec));
  const dbAll = () => tx("readonly", s => s.getAll());
  const dbDel = id => tx("readwrite", s => s.delete(id));

  function composite(scale) {
    const pw = canvas.getWidth(), ph = canvas.getHeight(), z = canvas.getZoom();
    canvas.setDimensions({ width: LW, height: LH }); canvas.setZoom(1);
    let layer;
    try { layer = canvas.toCanvasElement(1); } finally { canvas.setDimensions({ width: pw, height: ph }); canvas.setZoom(z); canvas.requestRenderAll(); }
    const out = document.createElement("canvas"); out.width = Math.round(LW * scale); out.height = Math.round(LH * scale);
    const cx = out.getContext("2d");
    cx.drawImage(paintBg(state.bg, out.width, out.height), 0, 0);
    cx.drawImage(layer, 0, 0, out.width, out.height);
    return out;
  }

  async function savePage(silent) {
    if (!state.id && canvas.getObjects().length === 0) return;
    try {
      if (!state.id) state.id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
      state.title = $("title").value.trim(); state.date = $("date").value || todayISO();
      await dbPut({ id: state.id, title: state.title, date: state.date, bg: state.bg, json: canvas.toObject(),
        thumb: composite(0.25).toDataURL("image/jpeg", 0.7), updated: Date.now() });
      if (!silent) toast("Saved on this device");
      if (panelName === "pages") renderPanel();
    } catch (e) { toast("Could not save: " + e.message); }
  }

  async function openRecord(rec) {
    clearTimeout(saveT); clearTimeout(pushT);
    state.id = rec.id; state.title = rec.title || ""; state.date = rec.date || todayISO(); state.bg = rec.bg || "lined";
    $("title").value = state.title; $("date").value = state.date; applyBg();
    await restore(rec.json); resetHist(); toast("Opened \u201C" + (state.title || "Untitled") + "\u201D");
  }
  async function newPage() {
    await savePage(true);
    clearTimeout(saveT); clearTimeout(pushT);
    state.id = null; state.title = ""; state.date = todayISO(); state.bg = "lined";
    $("title").value = ""; $("date").value = state.date; applyBg();
    lock = true; canvas.clear(); lock = false; updateHint(); resetHist(); buildCtx();
  }

  /* ---------- adding things ---------- */
  function textbox(text, o) {
    return new fabric.Textbox(text, Object.assign({ originX: "center", originY: "center", width: 560, fontSize: 44, fontFamily: "DM Sans",
      fill: inkColor(), textAlign: "left", lineHeight: 1.25, editable: true }, spot(), o || {}));
  }
  function addText(kind) {
    let t;
    if (kind === "heading") t = textbox("A beautiful day", { fontFamily: "Playfair Display", fontWeight: "bold", fontSize: 76, textAlign: "center", width: 700 });
    else if (kind === "note") t = textbox("A little note to remember...", { fontFamily: "Caveat", fontSize: 64, fill: state.bg === "forest" ? PAL.goldL : PAL.goldD });
    else if (kind === "quote") t = textbox("\u201CWrite your quote here\u201D", { fontFamily: "Cormorant Garamond", fontStyle: "italic", fontSize: 58, textAlign: "center" });
    else if (kind === "date") t = textbox(new Date(($("date").value || todayISO()) + "T12:00:00").toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).toUpperCase(),
      { fontFamily: "Courier Prime", fontSize: 34, fill: state.bg === "forest" ? PAL.goldL : PAL.goldD, textAlign: "center", charSpacing: 120 });
    else if (kind === "title") t = textbox($("title").value.trim() || "My Day", { fontFamily: "Playfair Display", fontWeight: "bold", fontSize: 84, textAlign: "center", width: 760 });
    else t = textbox("Tap Edit to write about your day...", {});
    addObj(t);
    if (kind === "body") openSheet(t);
  }
  function addArt(a) {
    const parts = a.parts.map(p => new fabric.Path(p.d, { fill: p.f || null, stroke: p.s || null, strokeWidth: p.w || 0, strokeLineCap: "round",
      strokeLineJoin: "round", fillRule: p.e ? "evenodd" : "nonzero", opacity: p.o == null ? 1 : p.o }));
    const g = new fabric.Group(parts);
    const k = (a.w > 100 ? 340 : 280) / Math.max(g.width, g.height);
    g.set({ scaleX: k, scaleY: k, originX: "center", originY: "center" });
    const sp = spot(); g.setPositionByOrigin(new fabric.Point(sp.left, sp.top), "center", "center");
    if (a.sh) g.set("shadow", new fabric.Shadow({ color: "rgba(38,52,43,.35)", blur: 10, offsetX: 3, offsetY: 4 }));
    g.setCoords(); addObj(g);
  }
  function addEmoji(e) {
    addObj(new fabric.Textbox(e, Object.assign({ originX: "center", originY: "center", width: 190, fontSize: 130, textAlign: "center", fontFamily: EMOJI_FONT, editable: false }, spot())));
  }
  async function shrink(file) {
    const bmp = await createImageBitmap(file);
    const s = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.86);
  }
  function frameStyle(img, f) {
    if (f === "white") img.set({ stroke: "#FFFFFF", strokeWidth: 26, strokeUniform: true, shadow: new fabric.Shadow({ color: "rgba(38,52,43,.38)", blur: 12, offsetX: 3, offsetY: 5 }) });
    else if (f === "gold") img.set({ stroke: PAL.gold, strokeWidth: 14, strokeUniform: true, shadow: new fabric.Shadow({ color: "rgba(38,52,43,.3)", blur: 10, offsetX: 3, offsetY: 4 }) });
    else img.set({ stroke: null, strokeWidth: 0, shadow: null });
  }
  async function addPhotos(files, frame) {
    for (const f of files) {
      try {
        const url = await shrink(f);
        const img = await IMG.fromURL(url);
        const k = 460 / Math.max(img.width, img.height);
        img.set(Object.assign({ originX: "center", originY: "center", scaleX: k, scaleY: k, angle: (Math.random() * 8 - 4) }, spot()));
        frameStyle(img, frame); addObj(img);
      } catch (e) { toast("Could not add that photo: " + e.message); }
    }
  }

  /* ---------- context toolbar ---------- */
  function cbtn(label, fn, cls) { return el("button", { type: "button", class: cls || "", onclick: fn }, label); }
  function buildCtx() {
    const c = $("ctx"); c.replaceChildren();
    const o = canvas.getActiveObject();
    if (!o) { c.append(el("span", { class: "note" }, "Tap anything on the page to edit it. Drag to move. Use the gold circles to resize and turn.")); return; }
    const isText = o instanceof fabric.Textbox && o.editable !== false;
    const refresh = () => { canvas.requestRenderAll(); canvas.fire("object:modified", { target: o }); };
    if (isText) {
      c.append(cbtn("Edit", () => openSheet(o), "on"));
      const sel = el("select", { "aria-label": "Font" }, FONTS.map(f => el("option", { value: f, style: "font-family:'" + f + "'" }, f)));
      sel.value = o.fontFamily; sel.addEventListener("change", async () => {
        o.set("fontFamily", sel.value);
        try { await document.fonts.load('40px "' + sel.value + '"'); if (fabric.util.clearFabricFontCache) fabric.util.clearFabricFontCache(sel.value); } catch (e) {}
        o.initDimensions(); o.setCoords(); refresh();
      });
      c.append(sel,
        cbtn("A\u2212", () => { o.set("fontSize", Math.max(14, Math.round(o.fontSize * 0.9))); o.initDimensions(); o.setCoords(); refresh(); }),
        cbtn("A+", () => { o.set("fontSize", Math.min(300, Math.round(o.fontSize * 1.1))); o.initDimensions(); o.setCoords(); refresh(); }),
        cbtn("B", () => { o.set("fontWeight", o.fontWeight === "bold" ? "normal" : "bold"); o.initDimensions(); o.setCoords(); refresh(); }),
        cbtn("I", () => { o.set("fontStyle", o.fontStyle === "italic" ? "normal" : "italic"); o.initDimensions(); o.setCoords(); refresh(); }),
        cbtn("Align", () => { const n = { left: "center", center: "right", right: "left" }; o.set("textAlign", n[o.textAlign] || "center"); refresh(); }),
        el("span", { class: "div" }));
      INKS.forEach(col => c.append(el("button", { type: "button", class: "sw", style: "background:" + col, "aria-label": "Colour " + col, onclick: () => { o.set("fill", col); refresh(); } })));
      const pick = el("input", { type: "color", "aria-label": "Custom colour" }); pick.value = typeof o.fill === "string" && o.fill[0] === "#" && o.fill.length === 7 ? o.fill : "#26342B";
      pick.addEventListener("input", () => { o.set("fill", pick.value); canvas.requestRenderAll(); });
      pick.addEventListener("change", refresh);
      c.append(pick, el("span", { class: "div" }));
    }
    if (o instanceof IMG) {
      c.append(cbtn("Frame", () => { const cur = o.stroke === "#FFFFFF" ? "white" : (o.stroke === PAL.gold ? "gold" : "none"); const n = { none: "white", white: "gold", gold: "none" }; frameStyle(o, n[cur]); refresh(); }), el("span", { class: "div" }));
    }
    c.append(
      cbtn("\u21BA", () => { o.rotate((o.angle || 0) - 15); o.setCoords(); refresh(); }),
      cbtn("\u21BB", () => { o.rotate((o.angle || 0) + 15); o.setCoords(); refresh(); }),
      cbtn("Smaller", () => { o.scale((o.scaleX || 1) * 0.9); o.setCoords(); refresh(); }),
      cbtn("Bigger", () => { o.scale((o.scaleX || 1) * 1.1); o.setCoords(); refresh(); }),
      cbtn("Front", () => { zFront(o); refresh(); }),
      cbtn("Back", () => { zBack(o); refresh(); }),
      cbtn("Copy", async () => { const cl = await o.clone(); cl.set({ left: o.left + 40, top: o.top + 40 }); addObj(cl); }),
      cbtn("Delete", () => { canvas.getActiveObjects().forEach(x => canvas.remove(x)); canvas.discardActiveObject(); canvas.requestRenderAll(); buildCtx(); }, "danger"));
  }

  /* ---------- text editing sheet ---------- */
  function openSheet(t) {
    editTarget = t; const ta = $("sheetText");
    ta.value = t.text; $("sheet").hidden = false;
    setTimeout(() => { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }, 80);
  }
  $("sheetText").addEventListener("input", () => {
    if (!editTarget) return;
    editTarget.set("text", $("sheetText").value); editTarget.setCoords(); canvas.requestRenderAll();
  });
  $("sheetDone").addEventListener("click", () => {
    $("sheet").hidden = true;
    if (editTarget) { canvas.fire("object:modified", { target: editTarget }); canvas.setActiveObject(editTarget); canvas.requestRenderAll(); }
    editTarget = null;
  });

  /* ---------- panels ---------- */
  function openPanel(name) {
    panelName = panelName === name ? null : name;
    document.querySelectorAll("#dock button").forEach(b => b.classList.toggle("on", b.dataset.p === panelName));
    renderPanel();
  }
  async function renderPanel() {
    const p = $("panel");
    if (!panelName) { p.hidden = true; return; }
    p.hidden = false; p.replaceChildren();
    if (panelName === "text") {
      p.append(el("h3", null, "Add text"), el("div", { class: "big" },
        el("button", { class: "btn", type: "button", onclick: () => addText("body") }, "Text box"),
        el("button", { class: "btn ghost", type: "button", onclick: () => addText("heading") }, "Heading"),
        el("button", { class: "btn ghost", type: "button", onclick: () => addText("title") }, "Page title on the page"),
        el("button", { class: "btn ghost", type: "button", onclick: () => addText("note") }, "Handwritten note"),
        el("button", { class: "btn ghost", type: "button", onclick: () => addText("quote") }, "Quote"),
        el("button", { class: "btn ghost", type: "button", onclick: () => addText("date") }, "Date stamp")));
    } else if (panelName === "photo") {
      const frame = el("select", null, el("option", { value: "white" }, "White border"), el("option", { value: "gold" }, "Gold border"), el("option", { value: "none" }, "No border"));
      const input = el("input", { type: "file", accept: "image/*", multiple: "", hidden: "" });
      input.addEventListener("change", async () => { const files = [...input.files]; input.value = ""; if (files.length) { toast("Adding photo..."); await addPhotos(files, frame.value); } });
      p.append(el("h3", null, "Add photographs"),
        el("label", { class: "field" }, "Frame ", frame),
        el("label", { class: "btn" }, "Choose photos", input),
        el("p", { class: "note" }, "Photos stay on this device. Tap a photo on the page to move, resize or change its frame."));
    } else if (panelName === "stickers") {
      p.append(el("div", { class: "chips" }, CATS.map(c => el("button", { type: "button", class: "chip" + (c === artCat ? " on" : ""), onclick: () => { artCat = c; renderPanel(); } }, c))));
      p.append(el("div", { class: "grid" }, ART.filter(a => a.cat === artCat).map(a => el("button", { type: "button", "aria-label": a.name, title: a.name, html: artSVG(a), onclick: () => addArt(a) }))));
    } else if (panelName === "emoji") {
      p.append(el("div", { class: "grid emoji" }, EMOJIS.map(e => el("button", { type: "button", onclick: () => addEmoji(e) }, e))));
    } else if (panelName === "paper") {
      const g = el("div", { class: "grid bgs" });
      BGS.forEach(([id, label]) => {
        const cv = paintBg(id, 90, 120);
        g.append(el("button", { type: "button", class: state.bg === id ? "on" : "", onclick: () => setBg(id) }, cv, el("small", null, label)));
      });
      const pick = el("input", { type: "color", value: state.bg.indexOf("custom:") === 0 ? state.bg.slice(7) : "#F4EBDD" });
      pick.addEventListener("change", () => setBg("custom:" + pick.value));
      p.append(el("h3", null, "Page paper"), g, el("label", { class: "field" }, "Your own page colour ", pick));
    } else if (panelName === "pages") {
      p.append(el("h3", null, "My pages"), el("button", { class: "btn small", type: "button", onclick: async () => { await newPage(); openPanel("pages"); } }, "+ New page"));
      const list = (await dbAll()).sort((a, b) => b.updated - a.updated);
      if (!list.length) p.append(el("p", { class: "note" }, "No saved pages yet. Your pages save automatically on this device."));
      list.forEach(rec => p.append(el("div", { class: "pg" },
        el("img", { src: rec.thumb || "", alt: "" }),
        el("div", null, el("b", null, rec.title || "Untitled page"), el("small", null, rec.date || "")),
        el("button", { class: "btn small", type: "button", onclick: async () => { await savePage(true); await openRecord(rec); openPanel("pages"); } }, "Open"),
        el("button", { class: "btn small ghost", type: "button", onclick: async () => {
          if (!confirm("Delete this page?")) return;
          await dbDel(rec.id); if (state.id === rec.id) state.id = null; renderPanel();
        } }, "Delete"))));
    }
  }

  /* ---------- export ---------- */
  function exportPNG() {
    const out = composite(1);
    out.toBlob(b => {
      if (!b) { toast("Could not create the picture"); return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(b);
      a.download = ($("title").value.trim().replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "journal-page") + ".png";
      document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast("Picture saved to your downloads");
    }, "image/png");
  }

  /* ---------- start ---------- */
  async function boot() {
    initCanvas();
    document.querySelectorAll("#dock button").forEach(b => b.addEventListener("click", () => openPanel(b.dataset.p)));
    $("bUndo").addEventListener("click", undo); $("bRedo").addEventListener("click", redo);
    $("bSave").addEventListener("click", () => savePage(false)); $("bExport").addEventListener("click", exportPNG);
    $("title").addEventListener("input", scheduleSave); $("date").addEventListener("change", scheduleSave);
    $("date").value = state.date;
    try { await Promise.all(FONTS.map(f => document.fonts.load('40px "' + f + '"'))); if (fabric.util.clearFabricFontCache) fabric.util.clearFabricFontCache(); } catch (e) {}
    applyBg(); fitPage(); buildCtx();
    try {
      const all = (await dbAll()).sort((a, b) => b.updated - a.updated);
      if (all.length) await openRecord(all[0]); else resetHist();
    } catch (e) { resetHist(); }
    updateHint();
    window.__journal = { canvas: canvas, state: state };
  }
  boot().catch(e => fatal(e && e.message ? e.message : String(e)));
})();
