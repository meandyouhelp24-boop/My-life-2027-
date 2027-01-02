import { h, toast } from "../ui.js";
import { saveLog } from "../reading.js";
import { WEEKS } from "../bookweeks.js";
import { openBook } from "./flipbook.js";

const DAY = 86400000;
const EG = [
  "Hold the door open for someone. Drink one glass of water. Read just one page.",
  "Share your snack with a friend, then say: I am a kind person.",
  "Put your water bottle next to your bed, so you see it first thing in the morning.",
  "After I brush my teeth, I will make my bed.",
  "Play your favourite song while you tidy your room, and only then.",
  "Put your clothes out tonight, so getting dressed in the morning is easy.",
  "Put the fruit on the table and the sweets on a high shelf.",
  "After you finish your homework, stick a gold star on your chart.",
  "Tick a box on the calendar every time you drink your water.",
  "If you skip reading on Monday, read just one page on Tuesday.",
  "Leave the tablet in another room while you do your homework.",
  "Look back: I made my bed every day. I will keep doing that."
  ];
  const EG2 = [
  "Do two push-ups, or read one page, or send one message to a friend. The size doesn't matter, the daily repeat does.",
  "Instead of saying I want to save money, say I am a saver, then move 5 euro to savings today.",
  "Put your running shoes by the front door tonight, so you see them the moment you wake up.",
  "After I pour my morning coffee, I will write one line in my journal.",
  "Only listen to your favourite podcast while you fold the laundry, so tidying becomes something you look forward to.",
  "Pack your gym bag the night before, or lay out your work clothes, so starting takes no effort.",
  "Leave your phone charging in another room at night, and put your book on your pillow.",
  "After a workout or a study session, tick it off in a tracker and enjoy a small treat like a nice tea.",
  "Mark an X on the calendar for every day you do your habit, and try not to break the chain.",
  "If you skip the gym on Monday, do a 10-minute walk on Tuesday. Never let one miss become two.",
  "To cut down on scrolling, delete the app from your home screen, log out each time, and tell a friend to ask you about it.",
  "Look back at the 12 weeks: which habit helped most? Keep that one, and write down how you will keep it going."
];
const utc = s => Date.parse(s + "T00:00:00Z");

function addStyle() {
  if (document.getElementById("bk-style")) return;
  const st = document.createElement("style");
  st.id = "bk-style";
  st.textContent = ".bk{border-radius:22px;padding:16px;background:var(--paper) center/cover no-repeat;border:3px solid #fff;box-shadow:0 6px 0 rgba(0,0,0,.1)}" +
    ".bk .bk-in{background:rgba(255,255,255,.88);border-radius:16px;padding:12px 14px;margin:8px 0}" +
    ".bk .bk-pic{font-size:3.4rem;text-align:center;line-height:1.2}" +
    ".bk h2,.bk h3{margin:.2rem 0}" +
    "html[data-theme='pink'] .bk{background-image:url('book-pink.jpg')}" +
    "html[data-theme='leopard'] .bk{background-image:url('book-leopard.jpg')}" +
    "html[data-theme='money'] .bk{background-image:url('book-money.jpg')}";
  document.head.append(st);
}

export function bookCard(level, monday, rows, redraw) {
  addStyle();
  const idx = Math.floor((utc(monday) - utc("2026-12-28")) / (7 * DAY));
  const n = ((idx % WEEKS.length) + WEEKS.length) % WEEKS.length;
  const w = WEEKS[n];
  const simple = level === "simple";
  const key = "book-" + monday + "-" + level;
  const done = rows.find(r => r.day === monday && r.kind === "book");
  const note = h("textarea", { placeholder: "What did I learn?", maxlength: "2000" });
  note.value = (done && done.note) || localStorage.getItem(key) || "";
  const save = async () => {
    const v = note.value.trim();
    localStorage.setItem(key, v);
    try { await saveLog(monday, "book", "Atomic Habits: " + w.t, n + 1, v); toast("Saved."); await redraw(); }
    catch (e) { toast("Saved on this phone."); }
  };
    const PICS = {
    pink: ["0f60291ece39972424ced36c69f4f93a", "13c463e91af70a7ba54a852c47d33bc0", "15bda869cf9b23b0823496aabd4c8882", "164da44526e1b3eb9ea460f79850b7d0", "16557deae2c80bd3ad1b61f790ccb15e", "18e7792ad3e650fd26b2fad672e2c257", "18fdd91bfd49dbd712448daf2e41dc3c", "2365d86c6ee17437cffbb5e832e23b10", "3277f9e7d0e72b5581ab8d8a1a0ceece", "393be4f06c64ec34b400a4da39fff329", "41ba0e71cecdaff6ec07462d6f314c4e", "51203a2d8bca79f16c66b334a37a8f98"],
    leopard: ["5dbbd905c3ddc40564dd36748120be4b", "5fc9f25e14d2494e5e6f82734269bc3f", "6448bbb369da2236914909188a03a925", "653da80ddd2f8b64eee4180f0610667c", "6a03b3a8d5ee7ac80e6c899c149a6ac5", "6d5558388216589b81bb59d278980c1b", "77d5f6ddf43c7ffcfab19477c53f031c", "87b1f803d8e3e4526713ebb5a81439c8", "885d9383097c4934c0fe25a69ea29817", "8beedd03e544bb7d93f67d8befd59cc4", "a7f56fb3d926bfa576cbe42a531dc380", "adc7b462b6cb0c1ba3202f24b3005d7d"],
    money: ["b25e11bca1159b57b857f320054ad8f6", "bb47924cf61802f51e80ca15f8da4760", "bc3df599326db985b9b91688e64f4cc0", "be46b9bc8f931f5792f688e8f5445bb1", "c01194d7824378c8e8a39376941d688b", "c529afb16ad34ef07b97c5bd6419d12c", "cffd0c8b11677ade5cabe607834a9098", "d02e4d48c5251cab3589c678da738dd8", "d1fe474ba5aee062353302cf8b4baf97", "d204f8c311bd314f1ea208aa5539965c", "d5dea33d8673c1aac43d523aead935cb", "d9c5426ecc8e5f9bdc07f050b8611331"]
  };
  const list = PICS[document.documentElement.dataset.theme];
  const bg = list ? "background-image:url('" + list[n] + ".jpg')" : "";
    const bookBtn = h("button", { type: "button", class: "btn", onclick: () => openBook({
    type: "habits", key: "book-" + n + "-" + level, title: w.t, run: "ATOMIC HABITS",
    blocks: [
      { t: "h", text: w.t },
      { t: "p", text: simple ? w.kid : w.big },
      { t: "p", label: "This week: ", text: simple ? w.kidTry : w.try },
      { t: "p", label: "Real-life example: ", text: (simple ? EG : EG2)[n] }
    ],
    notes: () => {
      const ta = h("textarea", { placeholder: "What did I learn?", maxlength: "2000" });
      ta.value = note.value;
      ta.addEventListener("input", () => { note.value = ta.value; });
      return [h("h3", { class: "fb-h" }, "What I learned"), ta,
        h("button", { type: "button", class: "btn", onclick: () => { note.value = ta.value; save(); } }, "Save")];
    }
  }) }, "Open as a book");
  return h("div", { class: "bk card", style: bg },
    h("span", { class: "script" }, "Book of the week \u00B7 Week " + (n + 1) + " of " + WEEKS.length),
    h("h2", null, w.t),
    h("p", { class: "hint" }, "Ideas from Atomic Habits by James Clear, in our own words"),
               h("div", { class: "bk-in" }, bookBtn),
    simple ? h("div", { class: "bk-pic" }, w.pic) : null,
    h("div", { class: "bk-in" }, h("p", null, simple ? w.kid : w.big)),
    h("div", { class: "bk-in" }, h("b", null, "This week: "), simple ? w.kidTry : w.try),
                   h("div", { class: "bk-in" }, h("b", null, "Real-life example: "), (simple ? EG : EG2)[n]),
    h("div", { class: "bk-in" }, h("b", null, "What I learned"), note,
      h("button", { type: "button", class: "btn", onclick: save }, "Save")));
}
