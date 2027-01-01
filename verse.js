import { h } from "./ui.js";

const TRANSLATION = "web";

const REFS = [
  "Proverbs 3:5-6", "Jeremiah 29:11", "Philippians 4:13", "Psalm 23:1-3", "Joshua 1:9",
  "Isaiah 41:10", "Psalm 46:1", "Matthew 6:33", "Romans 8:28", "Proverbs 16:3",
  "Psalm 121:1-2", "Philippians 4:6-7", "2 Timothy 1:7", "Psalm 37:4-5", "Isaiah 40:31",
  "Psalm 118:24", "Matthew 11:28", "John 14:27", "Romans 12:12", "Galatians 6:9",
  "Proverbs 4:23", "Psalm 27:1", "Psalm 34:8", "Colossians 3:23", "1 Corinthians 16:14",
  "Proverbs 18:10", "Psalm 139:14", "Micah 6:8", "Ecclesiastes 3:1", "Lamentations 3:22-23",
  "Psalm 90:12", "Proverbs 15:1", "Psalm 119:105", "James 1:5", "Hebrews 11:1",
  "Proverbs 11:25", "1 Peter 5:7", "Psalm 28:7", "Isaiah 26:3", "Romans 15:13",
  "Psalm 30:5", "Proverbs 27:17", "Ephesians 4:32", "Psalm 16:8", "Deuteronomy 31:6",
  "Psalm 55:22", "Matthew 5:16", "1 Thessalonians 5:16-18", "Psalm 62:1-2", "Proverbs 31:25"
];

function cached(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
}

export function verseCard(dayOfYear) {
  const ref = REFS[dayOfYear % REFS.length];
  const key = "verse:" + TRANSLATION + ":" + ref;
  const text = h("p", null, "Loading today's verse...");
  const cite = h("small", null, ref);
  const card = h("div", { class: "card quote" }, text, cite);

  const show = v => {
    text.textContent = "\u201C" + v.text + "\u201D";
    cite.textContent = v.reference + " (" + v.version + ") \u00B7 Today's verse";
  };

  const hit = cached(key);
  if (hit) show(hit);

  fetch("https://bible-api.com/" + encodeURIComponent(ref) + "?translation=" + TRANSLATION)
    .then(r => { if (!r.ok) throw new Error("status " + r.status); return r.json(); })
    .then(d => {
      const v = {
        text: String(d.text || "").replace(/\s+/g, " ").trim(),
        reference: d.reference || ref,
        version: String(d.translation_id || TRANSLATION).toUpperCase()
      };
      if (!v.text) throw new Error("empty");
      try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {}
      show(v);
    })
    .catch(() => {
      if (!hit) { text.textContent = ref; cite.textContent = "Today's verse (connect to the internet to read it)"; }
    });

  return card;
}
