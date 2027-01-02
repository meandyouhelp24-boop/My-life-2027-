import { h, cover, guard, segments, toast } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { listPiggies, addPiggy, updatePiggy, deletePiggy } from "../piggy.js";

const CSS = `
.pg-card{background:#fffdf8;border-radius:30px;padding:24px 16px;margin:18px 0;box-shadow:0 8px 28px rgba(53,75,59,.16);text-align:center}
.pg-card h2{margin:0 0 10px;font-size:1.7rem}
.pg-chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0}
.pg-chip{border:0;border-radius:999px;padding:6px 12px;background:#F4EBDD;color:#354B3B;font:inherit;font-size:.85rem}
.pg-pig svg{width:100%;max-width:480px;height:auto;display:block;margin:10px auto}
.pg-fill{transform-box:fill-box;transform-origin:bottom;transform:scaleY(0);transition:transform .9s cubic-bezier(.2,.8,.2,1)}
.pg-coin{opacity:0}
.pg-coin.go{animation:pgdrop .8s ease-in}
.pg-pig.shake svg{animation:pgshake .5s ease-in-out .5s;transform-origin:50% 90%}
@keyframes pgshake{0%,100%{transform:rotate(0) translateX(0)}15%{transform:rotate(-4deg) translateX(-6px)}30%{transform:rotate(4deg) translateX(6px)}45%{transform:rotate(-3deg) translateX(-4px)}60%{transform:rotate(3deg) translateX(4px)}80%{transform:rotate(-1deg)}}
@keyframes pgdrop{0%{transform:translateY(-6px);opacity:0}25%{opacity:1}100%{transform:translateY(30px);opacity:0}}
.pg-big{font-size:1.7rem;font-weight:700;margin:6px 0}
.pg-to{font-size:1.4rem;color:#B5655A;font-weight:700;margin:0 0 14px}
.pg-to.ok{color:#354B3B}
.pg-lab{font-size:.95rem;opacity:.75;margin:14px 0 6px}
.pg-row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.pg-coinbtn{width:80px;height:80px;border-radius:50%;border:4px solid #B8893F;background:radial-gradient(circle at 35% 30%,#F6DE97,#E0B04A);color:#5d4310;font:inherit;font-size:1.3rem;font-weight:700;box-shadow:0 4px 0 #B8893F}
.pg-coinbtn:active{transform:translateY(2px);box-shadow:0 1px 0 #B8893F}
.pg-step{border:3px dashed #C48F76;background:#F9ECE7;border-radius:20px;padding:18px 26px;font:inherit;font-size:1.4rem;font-weight:700;color:#354B3B}
.pg-part{border:0;width:50px;height:50px;border-radius:50%;background:#F4EBDD;color:#354B3B;font:inherit;font-size:1.2rem;font-weight:700}
.pg-part.on{background:#354B3B;color:#fff}
.pg-custom{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap}
.pg-custom input{width:130px;padding:12px;border-radius:12px;border:1px solid #d9c7a8;font:inherit;font-size:1rem}
.pg-link{background:none;border:0;color:#8a7a6a;text-decoration:underline;font:inherit;font-size:.95rem;margin:10px 6px 0}
.pg-total{font-weight:700;margin:6px 0}
.pg-done{display:flex;justify-content:space-between;gap:10px;align-items:center;background:#fffdf8;border-radius:16px;padding:12px 16px;margin:8px 0}
`;

function loadCss() {
  if (document.getElementById("pg-css")) return;
  const s = document.createElement("style");
  s.id = "pg-css";
  s.textContent = CSS;
  document.head.append(s);
}

const eur = c => "\u20AC" + (c / 100).toFixed(c % 100 ? 2 : 0);
const toCents = v => {
  const n = Math.round(parseFloat(String(v).replace(",", ".")) * 100);
  return Number.isFinite(n) ? n : 0;
};

function splitAmounts(rem, parts) {
  const n = Math.max(1, Math.min(parts, rem));
  const base = Math.floor(rem / n);
  const out = Array(n).fill(base);
  out[n - 1] += rem - base * n;
  return out;
}

let audio = null;

function coinSound() {
  const beep = () => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audio = audio || new AC();
      if (audio.state === "suspended") audio.resume();
      const t = audio.currentTime;
      [[1318.5, 0], [1975.5, 0.09]].forEach(([f, d]) => {
        const o = audio.createOscillator();
        const g = audio.createGain();
        o.type = "triangle";
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + d);
        g.gain.exponentialRampToValueAtTime(0.25, t + d + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.5);
        o.connect(g);
        g.connect(audio.destination);
        o.start(t + d);
        o.stop(t + d + 0.55);
      });
    } catch (e) {}
  };
  setTimeout(() => {
    try {
      const a = new Audio("mixkit-gold-coin-prize-1999.wav");
      a.play().catch(beep);
    } catch (e) { beep(); }
  }, 500);
}

function pigSvg(id) {
  const el = h("div", { class: "pg-pig" });
  const line = 'stroke="#C48F76" stroke-width="3"';
  el.innerHTML =
    '<svg viewBox="0 0 230 160" role="img" aria-label="Piggy bank">' +
    '<defs><clipPath id="pgc' + id + '"><ellipse cx="112" cy="84" rx="76" ry="52"/></clipPath></defs>' +
    '<path d="M70 50L76 14L106 40Z" fill="#E9AFA3" ' + line + ' stroke-linejoin="round"/>' +
    '<path d="M126 40L154 14L158 52Z" fill="#E9AFA3" ' + line + ' stroke-linejoin="round"/>' +
    '<path d="M38 80C14 80 12 56 30 54" fill="none" stroke="#E9AFA3" stroke-width="6" stroke-linecap="round"/>' +
    '<rect x="62" y="120" width="20" height="28" rx="9" fill="#E9AFA3" ' + line + '/>' +
    '<rect x="92" y="122" width="20" height="26" rx="9" fill="#E9AFA3" ' + line + '/>' +
    '<rect x="128" y="122" width="20" height="26" rx="9" fill="#E9AFA3" ' + line + '/>' +
    '<rect x="158" y="120" width="20" height="28" rx="9" fill="#E9AFA3" ' + line + '/>' +
    '<ellipse cx="112" cy="84" rx="76" ry="52" fill="#F6D3CA"/>' +
    '<g clip-path="url(#pgc' + id + ')"><rect class="pg-fill" x="30" y="30" width="170" height="108" fill="#F0C96B"/></g>' +
    '<ellipse cx="112" cy="84" rx="76" ry="52" fill="none" ' + line + '/>' +
    '<ellipse cx="190" cy="88" rx="17" ry="14" fill="#E9AFA3" ' + line + '/>' +
    '<circle cx="185" cy="88" r="2.5" fill="#B5655A"/><circle cx="195" cy="88" r="2.5" fill="#B5655A"/>' +
    '<circle cx="164" cy="68" r="4.5" fill="#354B3B"/>' +
    '<rect x="95" y="38" width="36" height="7" rx="3.5" fill="#354B3B"/>' +
    '<text class="pg-pct" x="112" y="100" text-anchor="middle" font-size="34" font-weight="700" fill="#354B3B">0%</text>' +
    '<g class="pg-coin"><circle cx="113" cy="14" r="12" fill="#E0B04A" stroke="#B8893F" stroke-width="2.5"/>' +
    '<text x="113" y="19" text-anchor="middle" font-size="14" font-weight="700" fill="#6b4c12">\u20AC</text></g>' +
    "</svg>";
  const fill = el.querySelector(".pg-fill");
  const pct = el.querySelector(".pg-pct");
  const coin = el.querySelector(".pg-coin");
  return {
    el,
    set(p, drop) {
      setTimeout(() => { fill.style.transform = "scaleY(" + p / 100 + ")"; }, 30);
      pct.textContent = p + "%";
      if (drop) {
        coin.classList.remove("go");
        el.classList.remove("shake");
        void coin.getBoundingClientRect();
        coin.classList.add("go");
        el.classList.add("shake");
        coinSound();
        setTimeout(() => { try { if (navigator.vibrate) navigator.vibrate(40); } catch (e) {} }, 500);
      }
    }
  };
}

function piggyCard(g, reload) {
  const pig = pigSvg(g.id);
  const dyn = h("div");

  const add = async (delta, parts) => {
    const saved = Math.max(0, g.saved_cents + delta);
    const real = saved - g.saved_cents;
    if (!real) return;
    const rem = Math.max(0, g.target_cents - saved);
    const log = [...(g.log || []), { d: real, t: new Date().toISOString() }].slice(-40);
    const p = Math.max(1, Math.min(parts != null ? parts : g.parts, Math.max(1, rem)));
    Object.assign(g, await updatePiggy(g.id, { saved_cents: saved, log, parts: p }));
    draw(real > 0);
  };

  const undo = async () => {
    const log = [...(g.log || [])];
    const last = log.pop();
    if (!last) return;
    const saved = Math.max(0, g.saved_cents - last.d);
    Object.assign(g, await updatePiggy(g.id, { saved_cents: saved, log }));
    draw(false);
  };

  const setParts = async n => {
    Object.assign(g, await updatePiggy(g.id, { parts: n }));
    draw(false);
  };

  function draw(drop) {
    const rem = Math.max(0, g.target_cents - g.saved_cents);
    const pct = Math.min(100, Math.round(g.saved_cents / g.target_cents * 100));
    pig.set(pct, drop);
    const kids = [
      h("p", { class: "pg-big" }, eur(g.saved_cents) + " saved of " + eur(g.target_cents)),
      h("p", { class: "pg-to" + (rem ? "" : " ok") }, rem ? eur(rem) + " more to go" : "Goal reached! \uD83C\uDF89")
    ];
    if (rem) {
      const maxParts = Math.min(5, rem);
      kids.push(h("p", { class: "pg-lab" }, "Split what is left into:"),
        h("div", { class: "pg-row" }, Array.from({ length: maxParts }, (_, i) => i + 1).map(n =>
          h("button", { type: "button", class: "pg-part" + (n === Math.min(g.parts, maxParts) ? " on" : ""),
            onclick: guard(async () => setParts(n)) }, String(n)))));
      const amounts = splitAmounts(rem, g.parts);
      kids.push(h("div", { class: "pg-row", style: "margin-top:10px" }, amounts.map(a =>
        h("button", { type: "button", class: "pg-step", onclick: guard(async () => add(a, amounts.length - 1)) }, "+ " + eur(a)))));
    }
    kids.push(h("p", { class: "pg-lab" }, "Add a coin or note:"),
      h("div", { class: "pg-row" }, [1, 2, 5, 10, 20].map(n =>
        h("button", { type: "button", class: "pg-coinbtn", onclick: guard(async () => add(n * 100)) }, "+" + n))));
    const amt = h("input", { type: "text", inputmode: "decimal", placeholder: "Other amount" });
    kids.push(h("div", { class: "pg-custom", style: "margin-top:14px" }, amt,
      h("button", { type: "button", class: "btn small", onclick: guard(async () => {
        const c = toCents(amt.value);
        if (c <= 0) { toast("Type an amount first."); return; }
        amt.value = "";
        await add(c);
      }) }, "Add"),
      h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => {
        const c = toCents(amt.value);
        if (c <= 0) { toast("Type an amount first."); return; }
        amt.value = "";
        await add(-c);
      }) }, "Take out")));
    if (!rem) {
      kids.push(h("button", { type: "button", class: "btn", style: "margin-top:14px", onclick: guard(async () => {
        await updatePiggy(g.id, { bought_at: new Date().toISOString() });
        await reload();
      }) }, "I bought it! \uD83D\uDECD\uFE0F"));
    }
    const links = [];
    if ((g.log || []).length) links.push(h("button", { type: "button", class: "pg-link", onclick: guard(undo) }, "Undo last"));
    links.push(h("button", { type: "button", class: "pg-link", onclick: guard(async () => {
      if (!confirm("Delete this piggy bank?")) return;
      await deletePiggy(g.id);
      await reload();
    }) }, "Delete"));
    kids.push(h("div", null, links));
    dyn.replaceChildren(...kids);
  }

  draw(false);
  return h("section", { class: "pg-card" },
    h("h2", null, g.title),
    h("div", { class: "pg-chips" }, (g.items || []).map(i => h("span", { class: "pg-chip" }, i.name + " " + eur(i.cents)))),
    pig.el, dyn);
}

async function piggySeg(panel) {
  loadCss();
  const list = h("div");

  async function load() {
    const all = await listPiggies();
    const active = all.filter(g => !g.bought_at);
    const done = all.filter(g => g.bought_at);
    list.replaceChildren();
    if (!active.length) list.append(h("p", { class: "empty" }, "No piggy banks yet. Tap + New piggy bank and tell me what you are saving for."));
    active.forEach(g => list.append(piggyCard(g, load)));
    if (done.length) {
      list.append(h("h2", { class: "sec-title" }, "Bought \uD83D\uDECD\uFE0F"));
      done.forEach(g => list.append(h("div", { class: "pg-done" },
        h("span", null, g.title + " \u00B7 " + eur(g.target_cents)),
        h("button", { type: "button", class: "pg-link", onclick: guard(async () => {
          if (!confirm("Remove this from your list?")) return;
          await deletePiggy(g.id);
          await load();
        }) }, "Remove"))));
    }
  }

  const items = [];
  const itemName = h("input", { placeholder: "What do you want? e.g. chocolate", maxlength: "60" });
  const itemPrice = h("input", { type: "text", inputmode: "decimal", placeholder: "Price in euro, e.g. 2.50" });
  const titleIn = h("input", { placeholder: "Name this piggy (optional)", maxlength: "80" });
  const chipsBox = h("div", { class: "pg-chips" });
  const totalP = h("p", { class: "pg-total" });

  const drawItems = () => {
    chipsBox.replaceChildren(...items.map((it, i) => h("button", { type: "button", class: "pg-chip",
      onclick: () => { items.splice(i, 1); drawItems(); } }, it.name + " " + eur(it.cents) + " \u2715")));
    totalP.textContent = items.length ? "Total: " + eur(items.reduce((a, i) => a + i.cents, 0)) : "";
  };
  const pushItem = () => {
    const name = itemName.value.trim();
    const cents = toCents(itemPrice.value);
    if (!name || cents <= 0) return false;
    items.push({ name, cents });
    itemName.value = "";
    itemPrice.value = "";
    drawItems();
    return true;
  };

  const details = h("details", { class: "sheet" });
  const form = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    pushItem();
    if (!items.length) { toast("Add at least one item with a price."); return; }
    const title = (titleIn.value.trim() || items.map(i => i.name).join(" + ")).slice(0, 120);
    await addPiggy(title, [...items]);
    items.length = 0;
    drawItems();
    form.reset();
    details.open = false;
    await load();
  }) },
    itemName, itemPrice,
    h("button", { type: "button", class: "btn ghost small", onclick: () => { if (!pushItem()) toast("Type what you want and its price."); } }, "+ Add to my list"),
    chipsBox, totalP, titleIn,
    h("button", { class: "btn" }, "Create my piggy bank"));
  details.append(h("summary", { class: "btn" }, "+ New piggy bank"), form);

  panel.append(details, list);
  await load();
}

async function lessonsSeg(panel) {
  const { learnView } = await import("./learn.js");
  const tmp = h("div");
  await learnView(tmp, "money");
  panel.append(tmp.lastElementChild);
}

export async function moneyView(root, id, args) {
  const s = SECTIONS.money;
  const seg = segments([
    { label: "Piggy bank", render: piggySeg },
    { label: "Lessons", render: lessonsSeg }]);
  root.append(cover(s), h("div", { class: "pad" },
    h("p", { class: "lead" }, "Save up for what you want. Add your coins and watch your piggy bank fill."), seg));
  seg.open(args && args[0] === "lessons" ? 1 : 0);
}
