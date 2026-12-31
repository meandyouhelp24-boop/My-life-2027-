import { h } from "./ui.js";

export const pctOf = (done, total) => (total ? Math.round(done / total * 100) : 0);

export const progressBar = pct => h("div", { class: "meter", role: "progressbar", "aria-valuenow": String(Math.round(pct)) },
  h("i", { style: "width:" + Math.max(0, Math.min(100, pct)) + "%" }));

export const statusChip = (status, label) => h("span", { class: "status s-" + status }, label);

export const fmtDate = d => (d ? new Date(d + "T00:00:00").toLocaleDateString("en-IE", { day: "numeric", month: "short", year: "numeric" }) : "");
