import { h, cover, chips, guard, toast, localToday } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { searchPhotos, trackDownload, SOURCE_URL } from "../photosearch.js";
import { PEOPLE } from "../learn/people.js";
import { getLevel, setLevel, logRows, saveLog, fetchPassage } from "../reading.js";import { bookCard } from "./bookweek.js";
import { openBook } from "./flipbook.js";

const DAY = 86400000;
const utc = s => Date.parse(s + "T00:00:00Z");
const iso = ms => new Date(ms).toISOString().slice(0, 10);
const mondayOf = s => iso(utc(s) - ((new Date(utc(s)).getUTCDay() + 6) % 7) * DAY);

function streak(rows, today) {
  const days = new Set(rows.map(r => r.day));
  let d = days.has(today) ? today : iso(utc(today) - DAY);
  let n = 0;
  while (days.has(d)) { n++; d = iso(utc(d) - DAY); }
  return n;
}

function speak(text) {
  if (!("speechSynthesis" in window)) { toast("Listening is not available on this phone."); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-IE";
  u.rate = 0.9;
  speechSynthesis.speak(u);
}

function passageBlock(p) {
  return h("div", null,
    h("b", null, p.reference),
    p.verses.map(v => h("p", null, h("sup", null, v.n + " "), v.text)),
    h("button", { type: "button", class: "btn ghost small", onclick: () => speak(p.verses.map(v => v.text).join(" ")) }, "Listen"));
}

function passageBlocks(p) {
  return [{ t: "h", text: String(p.reference || "").toUpperCase() }]
    .concat(p.verses.map(v => ({ t: "v", n: Number(v.n), text: v.text })));
}

function notesPage(note, doSave) {
  const ta = h("textarea", { placeholder: "What did I learn?", maxlength: "2000" });
  ta.value = note.value;
  ta.addEventListener("input", () => { note.value = ta.value; });
  const btn = h("button", { type: "button", class: "btn" }, "I have read it. Save");
  btn.addEventListener("click", guard(async () => {
    note.value = ta.value;
    await doSave();
    btn.textContent = "Saved \u2713";
    setTimeout(() => { btn.textContent = "I have read it. Save"; }, 2500);
  }));
  return [h("h3", { class: "fb-h" }, "What I learned"), ta, btn];
}

export async function readingView(root) {
  const s = SECTIONS.growth;
  const today = localToday();
  let level = await getLevel();
  const body = h("div");

  async function draw() {
    const rows = await logRows();
    body.replaceChildren();
    body.append(h("p", { class: "hint" }, "Reading streak: " + streak(rows, today) + (streak(rows, today) === 1 ? " day" : " days")));

    const note = h("textarea", { placeholder: "What did I learn?", maxlength: "2000" });
    let save;

    if (level === "standard") {
      const done = rows.find(r => r.day === today && r.kind === "psalm");
      const n = done ? done.page : (rows.filter(r => r.kind === "psalm").length % 150) + 1;
      note.value = done && done.note ? done.note : "";
      const holder = h("div", null, h("p", { class: "hint" }, "Loading Psalm " + n + "..."));
      let psg = null;
      const bookBtn = h("button", { type: "button", class: "btn", disabled: true }, "Open as a book");
      bookBtn.addEventListener("click", () => {
        if (!psg) return;
        openBook({
          type: "bible", key: "psalm-" + n, title: "Psalm " + n, run: "PSALMS",
          blocks: passageBlocks(psg),
          notes: () => notesPage(note, async () => { await save(); toast("Saved."); await draw(); })
        });
      });
      fetchPassage("Psalm " + n, "web").then(p => { psg = p; holder.replaceChildren(passageBlock(p)); bookBtn.disabled = false; })
        .catch(e => holder.replaceChildren(h("p", { class: "err" }, e.message)));
      save = () => saveLog(today, "psalm", "Psalm " + n, n, note.value.trim());
      body.append(h("div", { class: "card" }, h("h2", null, "Psalm of the day"), h("p", { class: "hint" }, "Psalm " + n), holder, bookBtn));
    } else {
      const monday = mondayOf(today);
      const idx = Math.floor((utc(monday) - utc("2026-12-28")) / (7 * DAY));
      const p = PEOPLE[((idx % PEOPLE.length) + PEOPLE.length) % PEOPLE.length];
      const done = rows.find(r => r.day === monday && r.kind === "person");
      note.value = done && done.note ? done.note : "";
      const pic = h("div");
      searchPhotos(p.pic).then(r => {
        const ph = r.photos[0];
        if (!ph) return;
        trackDownload(ph);
        pic.replaceChildren(
          h("img", { src: ph.src, alt: ph.alt || p.name, style: "width:100%;border-radius:14px;display:block" }),
          h("p", { class: "hint" }, "Photo by ", h("a", { href: ph.url, target: "_blank", rel: "noopener" }, ph.photographer), " on ",
            h("a", { href: SOURCE_URL, target: "_blank", rel: "noopener" }, "Unsplash")));
      }).catch(() => {});
      const video = p.video
        ? h("div", null,
            h("iframe", { src: "https://www.youtube-nocookie.com/embed/" + p.video, title: p.name + " story", loading: "lazy", allowfullscreen: true,
              allow: "encrypted-media; picture-in-picture", style: "width:100%;aspect-ratio:16/9;border:0;border-radius:14px" }),
            h("a", { class: "btn ghost small", href: "https://www.youtube.com/watch?v=" + p.video, target: "_blank", rel: "noopener" }, "Open on YouTube"))
        : h("a", { class: "btn", href: "https://www.youtube.com/results?search_query=" + encodeURIComponent(p.name + " Bible story for kids"), target: "_blank", rel: "noopener" }, "Find a video about " + p.name);
      const holder = h("div", null, h("p", { class: "hint" }, "Loading " + p.passage + "..."));
      let psg = null;
      const bookBtn = h("button", { type: "button", class: "btn", disabled: true }, "Open as a book");
      bookBtn.addEventListener("click", () => {
        if (!psg) return;
        openBook({
          type: "bible", key: "friend-" + (idx + 1), title: p.name, run: "BIBLE FRIEND",
          blocks: [{ t: "h", text: p.name.toUpperCase() }, { t: "p", text: p.story },
            { t: "p", label: "What we can learn: ", text: p.lesson }].concat(passageBlocks(psg)),
          notes: () => notesPage(note, async () => { await save(); toast("Saved."); await draw(); })
        });
      });
      fetchPassage(p.passage, "bbe").then(r => { psg = r; holder.replaceChildren(passageBlock(r)); bookBtn.disabled = false; })
        .catch(e => holder.replaceChildren(h("p", { class: "err" }, e.message)));
      save = () => saveLog(monday, "person", p.name, idx + 1, note.value.trim());
      body.append(h("div", { class: "card" },
        h("span", { class: "script" }, "Bible friend of the week"),
        h("h2", null, p.name),
        pic,
        h("p", null, p.story),
        h("button", { type: "button", class: "btn ghost small", onclick: () => speak(p.story) }, "Listen to the story"),
        h("p", null, h("b", null, "What we can learn: "), p.lesson),
        video),
        h("div", { class: "card" }, h("h2", null, "Read it in the Bible"), h("p", { class: "hint" }, "Bible in Basic English"), holder, bookBtn));
    }

    body.append(h("div", { class: "card" }, h("h2", null, "What I learned"), note,
      h("button", { type: "button", class: "btn", onclick: guard(async () => { await save(); toast("Saved."); await draw(); }) }, "I have read it. Save"),
      h("p", { class: "hint" }, rows.some(r => r.day === today || (level === "simple" && r.kind === "person" && r.day === mondayOf(today))) ? "Saved for this reading." : "")));

        body.append(bookCard(level, mondayOf(today), rows, draw));
    const past = rows.filter(r => r.note).slice(0, 15);
    if (past.length) {
      body.append(h("details", { class: "sheet" }, h("summary", { class: "btn ghost small" }, "My past notes"),
        past.map(r => h("article", { class: "page-entry" }, h("span", { class: "script" }, r.day + " \u00B7 " + r.ref), h("p", null, r.note)))));
    }
  }

  const switcher = chips([["standard", "Standard"], ["simple", "Simple"]],
    guard(async v => { level = v; await setLevel(v); await draw(); }), level);

  root.append(cover(s), h("div", { class: "pad" },
    h("p", { class: "lead" }, "Read a little each day, and write what you learn. Standard has a Psalm each day. Simple has a Bible friend each week, with a story, pictures and a video."),
    h("p", { class: "hint" }, "Reading style"), switcher, body));
  await draw();
}
