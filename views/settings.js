import { sb } from "../supa.js";
import { h, guard, toast } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { exportAll } from "../export.js";
import { listTags, addTag, removeTag } from "../tags.js";

function installCard() {
  const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
  const note = h("p", { class: "hint" });
  const btn = h("button", { type: "button", class: "btn" }, "Install app");
  const paint = () => {
    if (isStandalone()) {
      btn.hidden = true;
      note.textContent = "The app is installed on this device.";
    } else if (window.__installPrompt) {
      btn.hidden = false;
      note.textContent = "Tap Install app to add MY LIFE 2027 to your home screen.";
    } else if (isIos) {
      btn.hidden = false;
      note.textContent = "On iPhone or iPad: tap the Share button in Safari, then Add to Home Screen.";
    } else {
      btn.hidden = false;
      note.textContent = "If nothing opens, use your browser menu (the three dots) and choose Install app or Add to Home screen.";
    }
  };
  btn.addEventListener("click", guard(async () => {
    const p = window.__installPrompt;
    if (!p) { paint(); toast(isIos ? "Use Share, then Add to Home Screen." : "Use the browser menu, then Install app."); return; }
    p.prompt();
    const choice = await p.userChoice;
    window.__installPrompt = null;
    toast(choice && choice.outcome === "accepted" ? "Installing..." : "No problem. You can install it later.");
    paint();
  }));
  window.addEventListener("installready", paint);
  window.addEventListener("appinstalled", paint);
  paint();
  return h("div", { class: "card" }, h("h2", null, "Install the app"),
    h("p", null, "Put MY LIFE 2027 on your phone like a normal app."), btn, note);
}

export async function settingsView(root) {
  const s = SECTIONS.settings;
  const { data: { session } } = await sb.auth.getSession();
  const msg = h("p", { class: "hint" });

  const tagList = h("ul", { class: "list" });
  const drawTags = async () => {
    const tags = await listTags();
    tagList.replaceChildren();
    if (!tags.length) tagList.append(h("li", { class: "empty" }, "No reminders yet."));
    for (const t of tags) {
      tagList.append(h("li", { class: "row" },
        h("span", null, t.text),
        h("button", { type: "button", class: "btn ghost small", onclick: guard(async () => { await removeTag(t.id); await drawTags(); }) }, "Remove")));
    }
  };
  const tagIn = h("input", { placeholder: "e.g. Brush your teeth, morning and night", maxlength: "120", required: true });
  const tagForm = h("form", { class: "inline", onsubmit: guard(async e => {
    e.preventDefault();
    await addTag(tagIn.value.trim());
    tagIn.value = "";
    await drawTags();
  }) }, tagIn, h("button", { class: "btn" }, "Add"));

  const pw1 = h("input", { type: "password", placeholder: "New password (at least 8 characters)", minlength: "8", autocomplete: "new-password", required: true });
  const pw2 = h("input", { type: "password", placeholder: "Type it again", minlength: "8", autocomplete: "new-password", required: true });
  const pwForm = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    if (pw1.value !== pw2.value) { toast("The two passwords do not match."); return; }
    const { error } = await sb.auth.updateUser({ password: pw1.value });
    if (error) throw error;
    pwForm.reset();
    toast("Password changed.");
  }) }, pw1, pw2, h("button", { class: "btn" }, "Change password"));

  const em = h("input", { type: "email", placeholder: "New email address", autocomplete: "email", required: true });
  const emForm = h("form", { class: "stack", onsubmit: guard(async e => {
    e.preventDefault();
    const { error } = await sb.auth.updateUser({ email: em.value.trim() });
    if (error) throw error;
    emForm.reset();
    toast("Confirmation links were sent. Open them to finish the change.");
  }) }, em, h("button", { class: "btn" }, "Change email"));

  root.append(h("div", { class: "pad" },
    h("header", { class: "page-head" }, h("span", { class: "script" }, "Your account"), h("h1", null, "Settings")),
    h("div", { class: "card" }, h("h2", null, "Your account"),
      h("p", null, "Signed in as " + (session ? session.user.email : "")),
      h("button", { type: "button", class: "btn ghost", onclick: () => sb.auth.signOut() }, "Sign out")),
    installCard(),
    h("div", { class: "card" }, h("h2", null, "My banner reminders"),
      h("p", { class: "hint" }, "These appear on the banner at the top of Home, after your vision board. Only you see yours."),
      tagList, tagForm),
    h("div", { class: "card" }, h("h2", null, "Change password"), pwForm),
    h("div", { class: "card" }, h("h2", null, "Change email"), emForm),
    h("div", { class: "card" }, h("h2", null, "Backup"),
      h("p", null, "Download everything you have saved as a file."),
      h("button", { type: "button", class: "btn", onclick: guard(async () => {
        msg.textContent = "Preparing your backup...";
        await exportAll();
        msg.textContent = "Backup downloaded.";
      }) }, "Download my data"), msg)));
  await drawTags();
}
