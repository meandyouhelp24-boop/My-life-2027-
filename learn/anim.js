import { h } from "../ui.js";

const TOOTH = "M20 4C8 -2 -4 8 0 26 2 38 8 46 9 58 10 66 16 66 18 56 20 48 26 48 28 56 30 66 36 66 37 58 38 46 44 38 46 26 50 8 38 -2 28 4 26 6 22 6 20 4Z";

const blobs = [[128, 50, 8], [170, 40, 7], [185, 78, 9], [122, 92, 8], [160, 105, 10], [140, 70, 7], [190, 112, 7], [118, 124, 7]]
  .map(([x, y, r]) => '<circle class="pl" cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#B8893F"/>').join("");
const sparkles = [[110, 50], [205, 60], [150, 20]]
  .map(([x, y]) => '<g transform="translate(' + x + " " + y + ')"><path class="sp" d="M0-10 3-3 10 0 3 3 0 10-3 3-10 0-3-3Z" fill="#C99B50"/></g>').join("");

const PLAQUE = {
  caps: [
    "Morning: a clean, shiny tooth.",
    "All day: food and sugar feed bacteria, and a sticky film called plaque builds up.",
    "Left on the tooth, plaque can start to damage it and irritate the gums.",
    "Brushing sweeps the plaque away.",
    "Clean again! Do it morning and night."
  ],
  svg: '<svg viewBox="0 0 320 200" role="img" aria-label="Plaque building up on a tooth and being brushed away">' +
    '<rect width="320" height="200" fill="#fffdf8"/>' +
    '<path transform="translate(105 8) scale(2.2)" d="' + TOOTH + '" fill="#fff" stroke="#C99B50" stroke-width="2.2"/>' +
    '<rect x="0" y="132" width="320" height="68" fill="#E5B7AA"/>' +
    blobs +
    '<circle class="cav" cx="150" cy="72" r="9" fill="#5b4636"/>' +
    '<g class="br"><g class="wg"><line x1="300" y1="30" x2="195" y2="95" stroke="#354B3B" stroke-width="12" stroke-linecap="round"/>' +
    '<line x1="195" y1="95" x2="165" y2="112" stroke="#C99B50" stroke-width="18" stroke-linecap="round"/></g></g>' +
    sparkles + "</svg>"
};

const ANIMS = { plaque: PLAQUE };

export function animation(name) {
  const A = ANIMS[name];
  if (!A) return h("span");
  let s = 0, timer = null, seen = false;
  const wrap = h("div", { class: "an", "data-s": "0" });
  wrap.innerHTML = A.svg;
  const cap = h("p", { class: "an-cap" });
  const play = h("button", { type: "button", class: "btn ghost small" }, "Pause");
  const dots = A.caps.map((_, i) => h("button", { type: "button", class: "an-dot", "aria-label": "Step " + (i + 1), onclick: () => { go(i); stop(); } }));

  function go(i) {
    s = i;
    wrap.dataset.s = String(i);
    cap.textContent = A.caps[i];
    dots.forEach((d, k) => d.classList.toggle("on", k === i));
  }
  function stop() { clearInterval(timer); timer = null; play.textContent = "Play"; }
  function start() { clearInterval(timer); timer = setInterval(() => go((s + 1) % A.caps.length), 3600); play.textContent = "Pause"; }
  play.addEventListener("click", () => (timer ? stop() : start()));

  go(0);
  start();
  const mo = new MutationObserver(() => {
    if (wrap.isConnected) seen = true;
    else if (seen) { clearInterval(timer); mo.disconnect(); }
  });
  mo.observe(document.body, { childList: true, subtree: true });

  return h("figure", { class: "ln-art" }, wrap, cap, h("div", { class: "an-ctl" }, dots, play));
}

export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;

export function speak(text) {
  if (!canSpeak()) return;
  const syn = window.speechSynthesis;
  if (syn.speaking) { syn.cancel(); return; }
  const u = new SpeechSynthesisUtterance(text);
  const voices = syn.getVoices();
  const v = voices.find(x => /^en[-_]NG/i.test(x.lang)) || voices.find(x => /^en[-_]GB/i.test(x.lang));
  if (v) u.voice = v;
  u.lang = v ? v.lang : "en-GB";
  u.rate = 0.95;
  syn.speak(u);
}
