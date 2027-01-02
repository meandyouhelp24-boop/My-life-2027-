import { h } from "../ui.js";

const K = 12;
const CURL = 2.6;
const ROWS = 14;

const CSS = `
.fb-root{--bg1:#ffe4f1;--bg2:#ffc2dc;--cov1:#ff4fa0;--cov2:#c2185b;--cpat:radial-gradient(circle,rgba(255,255,255,.5) 0 5px,transparent 6px) 0 0/30px 30px;--acc:#c2185b;--accl:rgba(194,24,91,.4);--g1:#ffd6ea;--g2:#ff8fc4;--r1:#ff4fa0;--r2:#a30f4a;
position:fixed;inset:0;z-index:900;display:flex;flex-direction:column;align-items:center;background:linear-gradient(160deg,var(--bg1),var(--bg2));touch-action:none;overscroll-behavior:contain;font-family:Georgia,serif}
.fb-root[data-fbt=leopard]{--bg1:#f4d2c6;--bg2:#d9a08c;--cov1:#9a2b4f;--cov2:#7a1f3d;--cpat:radial-gradient(ellipse at 30% 30%,#3a1620 0 4px,transparent 5px) 0 0/34px 30px,radial-gradient(ellipse at 75% 70%,#c98a4b 0 7px,transparent 8px) 0 0/34px 30px;--acc:#7a1f3d;--accl:rgba(122,31,61,.4);--g1:#d9b36c;--g2:#a57f36;--r1:#7a1f3d;--r2:#4d0f25}
.fb-root[data-fbt=money]{--bg1:#f6e7b8;--bg2:#d9c27a;--cov1:#256a56;--cov2:#1b4d3e;--cpat:radial-gradient(ellipse at 50% 100%,transparent 0 52%,rgba(232,190,90,.55) 54% 62%,transparent 64%) 0 0/26px 18px;--acc:#1b4d3e;--accl:rgba(27,77,62,.4);--g1:#e8be5a;--g2:#a8822a;--r1:#c9a24b;--r2:#8a6a22}
.fb-root[data-fbt=classic]{--bg1:#fff0f3;--bg2:#e9d3d8;--cov1:#6b4a55;--cov2:#3f2a33;--cpat:linear-gradient(transparent,transparent);--acc:#7a2b4d;--accl:rgba(122,43,77,.4);--g1:#e6c98a;--g2:#a98742;--r1:#b33a5c;--r2:#7c2440}
.fb-root *{box-sizing:border-box}
.fb-top{width:100%;height:52px;display:flex;align-items:center;justify-content:space-between;padding:0 12px;flex:none}
.fb-close{border:0;border-radius:999px;padding:9px 16px;font:700 .95rem system-ui;background:#fff;color:var(--acc);box-shadow:0 3px 0 rgba(0,0,0,.2)}
.fb-ttl{font:700 1rem system-ui;color:var(--acc);text-align:right;max-width:60%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fb-stage{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}
.fb-count{height:40px;flex:none;display:flex;align-items:center;color:var(--acc);font:700 .95rem system-ui}
.fb-wrap{position:relative;width:var(--w);height:var(--h)}
.fb-cover{position:absolute;inset:-13px -13px -15px;border-radius:16px;background:var(--cpat),linear-gradient(145deg,var(--cov1),var(--cov2));box-shadow:0 22px 40px rgba(0,0,0,.45),inset 0 0 0 3px var(--g1)}
.fb-bible .fb-cover{background:linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.25)),var(--cpat),linear-gradient(145deg,var(--cov1),var(--cov2));box-shadow:0 22px 40px rgba(0,0,0,.55),inset 0 0 0 2px var(--g1),inset 0 0 0 6px rgba(0,0,0,.35),inset 0 0 0 7px var(--g2)}
.fb-book{position:absolute;inset:0;touch-action:none;user-select:none;-webkit-user-select:none}
.fb-book textarea{touch-action:auto;user-select:text;-webkit-user-select:text}
.fb-leaves{position:absolute;inset:0;perspective:2200px;z-index:1}
.fb-leaf{position:absolute;left:50%;top:0;width:50%;height:100%;transform-style:preserve-3d;transform-origin:left center}
.fb-flat{position:absolute;inset:0;transform-style:preserve-3d}
.fb-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}
.fb-face.fb-back{transform:rotateY(180deg)}
.fb-strips{display:none;position:absolute;inset:0;transform-style:preserve-3d}
.fb-leaf.fb-active .fb-strips{display:block}
.fb-leaf.fb-active .fb-flat{display:none}
.fb-strip{position:absolute;top:0;height:100%;transform-style:preserve-3d;transform-origin:left center}
.fb-sf{position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.fb-sf.fb-b{transform:rotateY(180deg)}
.fb-pg{position:absolute;top:0;pointer-events:none}
.fb-sh{position:absolute;inset:0;pointer-events:none;background:#000;opacity:0}
.fb-paper{overflow:hidden;font-size:var(--fs)}
.fb-paper.fb-front{border-radius:0 8px 8px 0}
.fb-paper.fb-back{border-radius:8px 0 0 8px}
.fb-paper>.fb-pad,.fb-ghost>.fb-pad{position:absolute;inset:0;display:flex;flex-direction:column}
.fb-paper.fb-front>.fb-pad,.fb-ghost.fb-front>.fb-pad{padding:1.4em 1.1em 1.7em 2.3em}
.fb-paper.fb-back>.fb-pad,.fb-ghost.fb-back>.fb-pad{padding:1.4em 2.3em 1.7em 1.1em}
.fb-pn{position:absolute;bottom:.55em;font-size:.8em;opacity:.55}
.fb-front>.fb-pn{right:1.2em}.fb-back>.fb-pn{left:1.2em}
.fb-holes{position:absolute;top:0;bottom:0;width:18px;background:radial-gradient(circle at 50% 50%,#35142a 0 3.6px,rgba(0,0,0,.3) 4.4px,transparent 5.6px);background-size:18px calc(var(--h)/${ROWS})}
.fb-front>.fb-holes{left:4px}.fb-back>.fb-holes{right:4px}
.fb-ghost{display:none}
.fb-habits .fb-paper{line-height:1.55em;color:#3a2a2f;background:repeating-linear-gradient(transparent 0 calc(1.55em - 1px),rgba(120,160,200,.3) calc(1.55em - 1px) 1.55em) 0 2.6em,radial-gradient(ellipse at 30% 20%,rgba(255,255,255,.7),transparent 60%),linear-gradient(#fdf8ec,#f3ead3)}
.fb-habits .fb-paper.fb-front{box-shadow:inset 14px 0 18px -10px rgba(0,0,0,.3),inset -2px 0 0 #e7dcc0,inset -5px 0 0 #fbf5e6,inset -7px 0 0 #e7dcc0}
.fb-habits .fb-paper.fb-back{box-shadow:inset -14px 0 18px -10px rgba(0,0,0,.3),inset 2px 0 0 #e7dcc0,inset 5px 0 0 #fbf5e6,inset 7px 0 0 #e7dcc0}
.fb-bible .fb-paper{font-family:"Times New Roman",Times,serif;line-height:1.38;color:#231a12;background:repeating-linear-gradient(0deg,rgba(110,80,30,.04) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(255,255,255,.18) 0 1px,transparent 1px 5px),radial-gradient(ellipse at 50% 35%,#faf3dc,#eee2bf 100%)}
.fb-bible .fb-paper.fb-front{box-shadow:inset 16px 0 20px -10px rgba(60,35,10,.38),inset -1px 0 0 #d8c690}
.fb-bible .fb-paper.fb-back{box-shadow:inset -16px 0 20px -10px rgba(60,35,10,.38),inset 1px 0 0 #d8c690}
.fb-bible .fb-ghost{display:block;position:absolute;inset:0;transform:scaleX(-1);opacity:.075;filter:blur(.35px);pointer-events:none}
.fb-bible .fb-pn{color:#5a3a20}
.fb-run{flex:none;text-align:center;font-size:.8em;letter-spacing:.22em;color:var(--acc);border-bottom:1px solid var(--accl);padding-bottom:.25em;margin-bottom:.7em}
.fb-cols{flex:1;min-height:0;overflow:hidden;column-count:var(--cc,1);column-gap:1.3em;column-fill:auto;text-align:justify;hyphens:auto}
.fb-bible .fb-cols{column-rule:1px solid rgba(90,60,20,.25)}
.fb-cols .fb-h{margin:.1em 0 .5em;font:700 1.05em Georgia,serif;letter-spacing:.1em;text-align:center;color:var(--acc)}
.fb-habits .fb-cols .fb-h{letter-spacing:0;font-size:1.3em;text-align:left}
.fb-cols .fb-p{margin:0 0 .6em}
.fb-cols .fb-vp{margin:0}
.fb-cols sup{font-size:.62em;font-weight:700;color:var(--acc);margin-right:1px}
.fb-cn{float:left;font:700 2.6em/.8 Georgia,serif;color:var(--acc);margin:.08em .12em 0 0}
.fb-pad textarea{width:100%;flex:1;min-height:5em;margin:.4em 0;padding:.5em;font:inherit;color:inherit;border:1px solid var(--accl);border-radius:8px;background:rgba(255,255,255,.55);resize:none}
.fb-pad .btn{align-self:flex-start}
.fb-meas{position:absolute;left:0;top:0;width:50%;height:100%;visibility:hidden;pointer-events:none}
.fb-edge{position:absolute;top:4px;bottom:4px;width:0;pointer-events:none}
.fb-edge.fb-l{right:50%;margin-right:calc(var(--w)/2 - 1px);border-radius:6px 0 0 6px}
.fb-edge.fb-r{left:50%;margin-left:calc(var(--w)/2 - 1px);border-radius:0 6px 6px 0}
.fb-habits .fb-edge{background:repeating-linear-gradient(90deg,#fff 0 1px,#d9cfb4 1px 2px)}
.fb-bible .fb-edge{background:repeating-linear-gradient(90deg,var(--g1) 0 1px,var(--g2) 1px 2px)}
.fb-under{position:absolute;top:0;height:100%;width:50%;pointer-events:none;opacity:0;z-index:0}
.fb-under.fb-l{left:0;background:linear-gradient(270deg,rgba(0,0,0,.45),transparent 60%)}
.fb-under.fb-r{left:50%;background:linear-gradient(90deg,rgba(0,0,0,.45),transparent 60%)}
.fb-inside{position:absolute;top:0;width:50%;height:100%}
.fb-inside.fb-l{left:0;border-radius:8px 0 0 8px}
.fb-inside.fb-r{left:50%;border-radius:0 8px 8px 0}
.fb-habits .fb-inside{background:#eadbb6}
.fb-bible .fb-inside{background:var(--cov2)}
.fb-corner{position:absolute;bottom:0;width:7%;aspect-ratio:1;pointer-events:none;z-index:40;animation:fbnudge 2.4s ease-in-out infinite}
.fb-corner.fb-r{right:0;background:linear-gradient(315deg,transparent 50%,rgba(0,0,0,.18) 50%,#d9cba6 58%,#fbf5e2);border-radius:0 0 8px 0}
.fb-corner.fb-l{left:0;background:linear-gradient(45deg,transparent 50%,rgba(0,0,0,.18) 50%,#d9cba6 58%,#fbf5e2);border-radius:0 0 0 8px;transform-origin:bottom left}
@keyframes fbnudge{50%{transform:scale(1.25);transform-origin:bottom}}
.fb-spiral{position:absolute;left:50%;top:0;height:100%;width:0;z-index:50;pointer-events:none}
.fb-coil{position:absolute;left:-23px;width:46px;height:calc(var(--h)/${ROWS});display:flex;align-items:center;justify-content:center}
.fb-coil i{position:relative;display:block;width:44px;height:10px;border-radius:6px;transform:rotate(-7deg);background:linear-gradient(180deg,#fff 0,#cfd4db 28%,#6c7380 58%,#c9ced6 82%,#868d99);filter:drop-shadow(0 3px 2px rgba(0,0,0,.5))}
.fb-coil i::before,.fb-coil i::after{content:"";position:absolute;top:1px;width:8px;height:8px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#a0a7b1 55%,#555c68)}
.fb-coil i::before{left:-3px}.fb-coil i::after{right:-3px}
.fb-ribbon{display:none;position:absolute;left:calc(50% + 40px);top:60%;width:13px;height:calc(var(--h)*.5);z-index:49;background:linear-gradient(90deg,var(--r2),var(--r1) 50%,var(--r2));clip-path:polygon(0 0,100% 0,100% 100%,50% 92%,0 100%);filter:drop-shadow(1px 2px 2px rgba(0,0,0,.5))}
.fb-bible .fb-ribbon{display:block}
@media (prefers-reduced-motion:reduce){.fb-corner{animation:none}}
`;

function addStyle() {
  if (document.getElementById("fb-style")) return;
  const st = document.createElement("style");
  st.id = "fb-style";
  st.textContent = CSS;
  document.head.append(st);
}

let flipAudio = null;
function playFlip() {
  try {
    if (!flipAudio) { flipAudio = new Audio("page-flip-sound.wav"); flipAudio.volume = 0.8; }
    flipAudio.currentTime = 0;
    const p = flipAudio.play();
    if (p && p.catch) p.catch(() => {});
  } catch (e) { /* sound is optional */ }
}

function cloneLive(node) {
  const c = node.cloneNode(true);
  const a = node.querySelectorAll("textarea,input");
  const b = c.querySelectorAll("textarea,input");
  a.forEach((el, i) => { if (b[i]) b[i].value = el.value; });
  return c;
}

function makeBlock(b) {
  if (b.t === "h") return h("h3", { class: "fb-h" }, b.text);
  if (b.t === "v") {
    return h("span", null, b.n === 1 ? h("span", { class: "fb-cn" }, "1") : h("sup", null, String(b.n)), b.text + " ");
  }
  return h("p", { class: "fb-p" }, b.label ? h("b", null, b.label) : null, b.text);
}

function addBlock(cols, b) {
  if (b.t === "v") {
    let p = cols.lastElementChild;
    if (!p || !p.classList.contains("fb-vp")) { p = h("p", { class: "fb-vp" }); cols.append(p); }
    p.append(makeBlock(b));
  } else cols.append(makeBlock(b));
}

export function openBook(opts) {
  addStyle();
  const type = opts.type === "habits" ? "habits" : "bible";
  const theme = document.documentElement.getAttribute("data-theme") || "classic";
  const progKey = "fb-prog-" + (opts.key || "book");
  const blocks = opts.blocks || [];

  const wrap = h("div", { class: "fb-wrap" });
  const count = h("div", { class: "fb-count" });
  const root = h("div", { class: "fb-root fb-" + type, "data-fbt": theme, role: "dialog", "aria-label": opts.title || "Book" },
    h("div", { class: "fb-top" },
      h("button", { type: "button", class: "fb-close", onclick: () => close() }, "\u2715 Close"),
      h("span", { class: "fb-ttl" }, opts.title || "")),
    h("div", { class: "fb-stage" }, wrap),
    count);
  document.body.append(root);

  const leavesBox = h("div", { class: "fb-leaves" });
  const ul = h("div", { class: "fb-under fb-l" });
  const ur = h("div", { class: "fb-under fb-r" });
  const el = h("div", { class: "fb-edge fb-l" });
  const er = h("div", { class: "fb-edge fb-r" });
  const cr = h("div", { class: "fb-corner fb-r" });
  const cl = h("div", { class: "fb-corner fb-l" });
  const spiral = h("div", { class: "fb-spiral" });
  for (let i = 0; i < ROWS; i++) {
    const c = h("div", { class: "fb-coil" }, h("i"));
    c.style.top = "calc(var(--h)/" + ROWS + "*" + i + ")";
    spiral.append(c);
  }
  const book = h("div", { class: "fb-book" },
    h("div", { class: "fb-inside fb-l" }), h("div", { class: "fb-inside fb-r" }),
    el, er, ul, ur, leavesBox, cr, cl, spiral, h("div", { class: "fb-ribbon" }));
  wrap.append(h("div", { class: "fb-cover" }), book);

  let nodes = [];
  let starts = [];
  let leaves = [];
  let N = 0;
  let cur = 0;
  let lock = false;
  let lastW = 0;

  function layout() {
    const vw = window.innerWidth, vh = window.innerHeight;
    const narrow = vw < 700;
    const ratio = vw >= vh ? 0.62 : (narrow ? 1.12 : 0.8);
    const availW = Math.min(vw * 0.92, 1500);
    const availH = vh - 52 - 40 - 30;
    const w = Math.min(availW, availH / ratio);
    const hh = w * ratio;
    const one = w / 2 < 300;
    const fs = type === "bible"
      ? (one ? Math.max(13, w / 26) : Math.max(11, w / 54))
      : (one ? Math.max(13, w / 26) : Math.max(12, w / 40));
    wrap.style.setProperty("--w", w + "px");
    wrap.style.setProperty("--h", hh + "px");
    wrap.style.setProperty("--fs", fs.toFixed(1) + "px");
    wrap.style.setProperty("--cc", type === "bible" && !one ? "2" : "1");
    lastW = vw;
  }

  function runHead() {
    return opts.run ? h("div", { class: "fb-run" }, opts.run) : null;
  }

  function paginate() {
    const meas = h("div", { class: "fb-paper fb-front fb-meas" });
    const cols = h("div", { class: "fb-cols" });
    meas.append(h("div", { class: "fb-pad" }, runHead(), cols));
    wrap.append(meas);
    const groups = [];
    let curG = [];
    const over = () => cols.scrollWidth > cols.clientWidth + 2;
    blocks.forEach((b, i) => {
      addBlock(cols, b);
      if (over() && curG.length) {
        groups.push(curG); curG = [];
        cols.replaceChildren();
        addBlock(cols, b);
      }
      curG.push(i);
    });
    if (curG.length) groups.push(curG);
    meas.remove();
    nodes = []; starts = [];
    groups.forEach(g => {
      const c = h("div", { class: "fb-cols" });
      g.forEach(i => addBlock(c, blocks[i]));
      nodes.push(h("div", { class: "fb-pad" }, runHead(), c));
      starts.push(g[0]);
    });
    if (opts.notes) {
      nodes.push(h("div", { class: "fb-pad" }, h("div", { class: "fb-run" }, "MY NOTES"),
        h("div", { style: "flex:1;min-height:0;display:flex;flex-direction:column" }, opts.notes())));
      starts.push(blocks.length);
    }
    if (nodes.length % 2) { nodes.push(h("div", { class: "fb-pad" })); starts.push(blocks.length + 1); }
    if (!nodes.length) { nodes.push(h("div", { class: "fb-pad" }), h("div", { class: "fb-pad" })); starts.push(0, 1); }
  }

  function faceHTML(side, idx, live) {
    const otherIdx = idx + (side === "front" ? 1 : -1);
    const f = h("div", { class: "fb-paper fb-" + side });
    f.append(h("div", { class: "fb-holes" }));
    const ghost = h("div", { class: "fb-ghost fb-" + (side === "front" ? "back" : "front") });
    if (nodes[otherIdx]) ghost.append(cloneLive(nodes[otherIdx]));
    f.append(ghost);
    f.append(live ? nodes[idx] : cloneLive(nodes[idx]));
    f.append(h("span", { class: "fb-pn" }, String(idx + 1)));
    return f;
  }

  function buildLeaves() {
    leavesBox.replaceChildren();
    leaves = [];
    N = nodes.length / 2;
    for (let i = 0; i < N; i++) {
      const fr = faceHTML("front", 2 * i, true); fr.classList.add("fb-face");
      const bk = faceHTML("back", 2 * i + 1, true); bk.classList.add("fb-face");
      const leaf = h("div", { class: "fb-leaf" }, h("div", { class: "fb-flat" }, fr, bk), h("div", { class: "fb-strips" }));
      leavesBox.append(leaf);
      leaves.push(leaf);
    }
  }

  function buildStrips(i) {
    const l = leaves[i];
    const W = l.clientWidth, H = l.clientHeight, sw = W / K;
    let parent = l.querySelector(".fb-strips");
    parent.replaceChildren();
    for (let k = 0; k < K; k++) {
      const s = h("div", { class: "fb-strip" });
      s.style.cssText = "left:" + (k ? sw : 0) + "px;width:" + sw + "px";
      const f = faceHTML("front", 2 * i, false); f.classList.add("fb-pg");
      f.style.cssText = "left:" + (-k * sw) + "px;width:" + W + "px;height:" + H + "px";
      const b = faceHTML("back", 2 * i + 1, false); b.classList.add("fb-pg");
      b.style.cssText = "left:" + (-(K - 1 - k) * sw) + "px;width:" + W + "px;height:" + H + "px";
      s.append(h("div", { class: "fb-sf" }, f, h("div", { class: "fb-sh" })),
               h("div", { class: "fb-sf fb-b" }, b, h("div", { class: "fb-sh" })));
      parent.append(s);
      parent = s;
    }
  }

  function curl(i, p) {
    const l = leaves[i];
    const s = Math.sin(Math.PI * p), B = CURL * s;
    let cum = -180 * p;
    l.style.transform = "rotateY(" + (-180 * p) + "deg)";
    l.querySelectorAll(".fb-strip").forEach((st, k) => {
      if (k > 0) { st.style.transform = "rotateY(" + B + "deg)"; cum += B; }
      const a = cum * Math.PI / 180;
      const o = Math.min(0.55, 0.3 * (1 - Math.cos(a)) + 0.16 * s * (k / K));
      for (const c of st.children) if (c.classList.contains("fb-sf")) c.lastElementChild.style.opacity = o.toFixed(3);
    });
    const u = (s * 0.55).toFixed(2);
    ul.style.opacity = u; ur.style.opacity = u;
  }

  function z(a) {
    leaves.forEach((l, i) => { l.style.zIndex = i < cur ? i + 1 : N - i + 1; });
    if (a != null && leaves[a]) leaves[a].style.zIndex = 500;
  }

  function settle() {
    leaves.forEach((l, i) => {
      l.classList.remove("fb-active");
      l.querySelector(".fb-strips").replaceChildren();
      l.style.transform = "rotateY(" + (i < cur ? -180 : 0) + "deg)";
    });
    ul.style.opacity = 0; ur.style.opacity = 0;
    z();
    count.textContent = cur === 0 ? "Cover" : cur === N ? "The end" : "Pages " + (2 * cur) + " and " + (2 * cur + 1);
    cr.style.display = cur === N ? "none" : "block";
    cl.style.display = cur === 0 ? "none" : "block";
    el.style.width = (cur / N * 9) + "px";
    er.style.width = ((N - cur) / N * 9) + "px";
    try { localStorage.setItem(progKey, String(starts[Math.min(2 * cur, starts.length - 1)] || 0)); } catch (e) { /* ignore */ }
  }

  function begin(i, p) {
    playFlip();
    leaves[i].classList.add("fb-active");
    buildStrips(i);
    z(i);
    curl(i, p);
  }

  function anim(i, from, to, ms, cb) {
    lock = true;
    const t0 = performance.now();
    (function f(t) {
      const x = Math.min(1, (t - t0) / ms);
      const e = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
      curl(i, from + (to - from) * e);
      if (x < 1) requestAnimationFrame(f); else { lock = false; cb(); }
    })(t0);
  }

  function go(dir) {
    if (lock) return;
    if (dir > 0 && cur < N) {
      const i = cur; begin(i, 0);
      anim(i, 0, 1, 750, () => { cur = i + 1; settle(); });
    } else if (dir < 0 && cur > 0) {
      const i = cur - 1; cur = i; begin(i, 1);
      anim(i, 1, 0, 750, settle);
    }
  }

  let drag = null;
  book.addEventListener("pointerdown", e => {
    if (lock) return;
    if (e.target.closest && e.target.closest("textarea,button,input,a")) return;
    const r = book.getBoundingClientRect();
    const fwd = e.clientX - r.left > r.width / 2;
    if ((fwd && cur >= N) || (!fwd && cur <= 0)) return;
    drag = { fwd, sx: e.clientX, w: r.width, i: fwd ? cur : cur - 1, moved: false, p: fwd ? 0 : 1 };
    try { book.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  book.addEventListener("pointermove", e => {
    if (!drag) return;
    const dx = e.clientX - drag.sx;
    if (!drag.moved && Math.abs(dx) > 6) {
      drag.moved = true;
      if (!drag.fwd) cur = drag.i;
      begin(drag.i, drag.p);
    }
    if (!drag.moved) return;
    const p = drag.fwd ? Math.min(1, Math.max(0, -dx / (drag.w * 0.55)))
                       : Math.min(1, Math.max(0, 1 - dx / (drag.w * 0.55)));
    drag.p = p;
    curl(drag.i, p);
  });
  function endDrag() {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.moved) { go(d.fwd ? 1 : -1); return; }
    const done = d.fwd ? d.p > 0.3 : d.p < 0.7;
    const to = done ? 1 : 0;
    anim(d.i, d.p, to, Math.max(250, 500 * Math.abs(to - d.p) + 200), () => {
      cur = done ? (d.fwd ? d.i + 1 : d.i) : (d.fwd ? d.i : d.i + 1);
      settle();
    });
  }
  book.addEventListener("pointerup", endDrag);
  book.addEventListener("pointercancel", endDrag);

  function onKey(e) {
    if (e.target && e.target.closest && e.target.closest("textarea,input")) return;
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "Escape") close();
  }
  document.addEventListener("keydown", onKey);

  let rt = null;
  function onResize() {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const a = document.activeElement;
      if (a && a.closest && a.closest(".fb-root") && /TEXTAREA|INPUT/.test(a.tagName)) return;
      if (Math.abs(window.innerWidth - lastW) < 40 && lock) return;
      build(starts[Math.min(2 * cur, starts.length - 1)]);
    }, 250);
  }
  window.addEventListener("resize", onResize);

  function build(anchor) {
    layout();
    paginate();
    buildLeaves();
    let page = 0;
    starts.forEach((s, i) => { if (s <= anchor) page = i; });
    cur = Math.min(Math.floor(page / 2), N);
    settle();
  }

  function close() {
    document.removeEventListener("keydown", onKey);
    window.removeEventListener("resize", onResize);
    clearTimeout(rt);
    root.remove();
    if (opts.onClose) opts.onClose();
  }

  let saved = 0;
  try { saved = parseInt(localStorage.getItem(progKey) || "0", 10) || 0; } catch (e) { saved = 0; }
  build(saved);
  return { close };
}
