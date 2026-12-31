const CATS = ["daily", "gratitude", "growth", "memory", "thoughts", "special"];
const BUCKET = "journal";

function fatal(msg) {
  const f = document.getElementById("fatal");
  f.hidden = false;
  f.innerHTML = "<h2>My Journal could not start</h2><p></p>";
  f.querySelector("p").textContent = msg;
}

async function main() {
  const params = new URLSearchParams(location.search);
  const ctx = {
    id: params.get("id"),
    cat: CATS.includes(params.get("cat")) ? params.get("cat") : "daily",
    date: /^\d{4}-\d{2}-\d{2}$/.test(params.get("date") || "") ? params.get("date") : null
  };

  let sb = null;
  try { if (window.parent && window.parent !== window) sb = window.parent.__mylifeSB || null; } catch (e) {}
  if (!sb) sb = (await import("./supa.js")).sb;

  const catOf = new Map();
  const uploaded = new Set();
  let queue = Promise.resolve();
  const COLS = "id,title,entry_date,category,background,thumb,updated_at";

  const unwrap = r => { if (r.error) throw new Error(r.error.message); return r.data; };
  const toRec = r => {
    catOf.set(r.id, r.category);
    return { id: r.id, title: r.title || "", date: r.entry_date, bg: r.background, thumb: r.thumb || "", updated: Date.parse(r.updated_at) };
  };
  async function uid() {
    const { data } = await sb.auth.getSession();
    if (!data.session) throw new Error("Please sign in again.");
    return data.session.user.id;
  }
  async function hash(s) {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return [...new Uint8Array(b)].slice(0, 16).map(x => x.toString(16).padStart(2, "0")).join("");
  }
  const toDataURL = blob => new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = () => no(r.error);
    r.readAsDataURL(blob);
  });

  async function doPut(rec) {
    const user = await uid();
    const keep = new Set();
    for (const o of (rec.json && rec.json.objects) || []) {
      if (typeof o.src === "string" && o.src.indexOf("data:") === 0) {
        const name = (await hash(o.src)) + ".jpg";
        const path = user + "/" + rec.id + "/" + name;
        if (!uploaded.has(path)) {
          const blob = await (await fetch(o.src)).blob();
          const up = await sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg", upsert: false });
          if (up.error && !/exist|duplicate/i.test(up.error.message)) throw new Error("Photo upload failed: " + up.error.message);
          uploaded.add(path);
        }
        o.storagePath = path;
        o.src = "";
      }
      if (o.storagePath) keep.add(o.storagePath.split("/").pop());
    }
    const row = {
      id: rec.id,
      entry_date: rec.date,
      category: catOf.get(rec.id) || ctx.cat,
      title: rec.title || null,
      background: rec.bg || "lined",
      page: rec.json,
      thumb: rec.thumb || null
    };
    unwrap(await sb.from("journal_entries").upsert(row, { onConflict: "id" }));
    catOf.set(rec.id, row.category);
    try {
      const folder = user + "/" + rec.id;
      const ls = await sb.storage.from(BUCKET).list(folder, { limit: 200 });
      const stale = (ls.data || []).filter(f => !keep.has(f.name)).map(f => folder + "/" + f.name);
      if (stale.length) {
        await sb.storage.from(BUCKET).remove(stale);
        stale.forEach(p => uploaded.delete(p));
      }
    } catch (e) {}
  }

  const JSTORE = {
    put(rec) {
      const run = queue.then(() => doPut(rec));
      queue = run.catch(() => {});
      return run;
    },
    async all() {
      const rows = unwrap(await sb.from("journal_entries").select(COLS).order("updated_at", { ascending: false }).limit(60));
      return rows.map(toRec);
    },
    async pageJson(rec) {
      const row = unwrap(await sb.from("journal_entries").select("page,category").eq("id", rec.id).single());
      catOf.set(rec.id, row.category);
      const page = row.page || {};
      for (const o of page.objects || []) {
        if (o.storagePath) {
          const d = await sb.storage.from(BUCKET).download(o.storagePath);
          if (d.error) throw new Error("Could not load a photo: " + d.error.message);
          o.src = await toDataURL(d.data);
        }
      }
      return page;
    },
    async del(id) {
      const user = await uid();
      unwrap(await sb.from("journal_entries").delete().eq("id", id));
      try {
        const folder = user + "/" + id;
        const ls = await sb.storage.from(BUCKET).list(folder, { limit: 200 });
        const all = (ls.data || []).map(f => folder + "/" + f.name);
        if (all.length) await sb.storage.from(BUCKET).remove(all);
      } catch (e) {}
    },
    async boot(api) {
      if (ctx.id) {
        const r = unwrap(await sb.from("journal_entries").select(COLS).eq("id", ctx.id).maybeSingle());
        if (r) return api.openRecord(toRec(r));
      } else if (!ctx.date) {
        const rows = unwrap(await sb.from("journal_entries").select(COLS).order("updated_at", { ascending: false }).limit(1));
        if (rows.length) return api.openRecord(toRec(rows[0]));
      }
      api.state.date = ctx.date || api.state.date;
      api.$("date").value = api.state.date;
      api.resetHist();
    }
  };
  window.JSTORE = JSTORE;

  const res = await fetch("journal-proto.js", { cache: "no-cache" });
  if (!res.ok) throw new Error("journal-proto.js could not be loaded.");
  let src = await res.text();

  const must = [
    ["save", /const dbPut = rec => tx\([^\n]*/, "const dbPut = rec => JSTORE.put(rec);"],
    ["list", /const dbAll = \(\) => tx\([^\n]*/, "const dbAll = () => JSTORE.all();"],
    ["delete", /const dbDel = id => tx\([^\n]*/, "const dbDel = id => JSTORE.del(id);"],
    ["open", /await restore\(rec\.json\);/, "await restore(await JSTORE.pageJson(rec));"],
    ["start", /const all = \(await dbAll\(\)\)\.sort\(\(a, b\) => b\.updated - a\.updated\);\s*if \(all\.length\) await openRecord\(all\[0\]\); else resetHist\(\);/,
      "await JSTORE.boot({ openRecord, resetHist, state, $ });"]
  ];
  for (const [label, re, to] of must) {
    if (!re.test(src)) throw new Error("Editor patch failed at: " + label);
    src = src.replace(re, () => to);
  }
  src = src.replace("Saved on this device", "Saved to your journal")
    .replace("Photos stay on this device. ", "Photos are saved privately to your account. ")
    .replace("Your pages save automatically on this device.", "Your pages save automatically to your account.");

  const s = document.createElement("script");
  s.textContent = src;
  document.body.append(s);
}

main().catch(e => fatal(e && e.message ? e.message : String(e)));
