import { sb } from "../supa.js";
import { h, guard } from "../ui.js";
import { SECTIONS } from "../sections.js";
import { exportAll } from "../export.js";

export async function settingsView(root) {
  const s = SECTIONS.settings;
  const { data: { session } } = await sb.auth.getSession();
  const msg = h("p", { class: "hint" });
  root.append(h("div", { class: "pad" },
    h("header", { class: "page-head" }, h("span", { class: "script" }, s.tag), h("h1", null, "Settings and Backup")),
    h("div", { class: "card" }, h("h2", null, "Your account"),
      h("p", null, "Signed in as " + (session ? session.user.email : "")),
      h("button", { type: "button", class: "btn ghost", onclick: () => sb.auth.signOut() }, "Sign out")),
    h("div", { class: "card" }, h("h2", null, "Backup"),
      h("p", null, "Download everything you have saved as a file."),
      h("button", { type: "button", class: "btn", onclick: guard(async () => {
        msg.textContent = "Preparing your backup...";
        await exportAll();
        msg.textContent = "Backup downloaded.";
      }) }, "Download my data"), msg)));
}
