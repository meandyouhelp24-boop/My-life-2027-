import { sb } from "./supa.js";
import { TABS, SECTIONS } from "./sections.js";
import { h, icon } from "./ui.js";
import { listReminders, isDue } from "./reminders.js";
import { registerSW, notifyDue } from "./alerts.js";
import { homeView } from "./views/home.js";
import { todayView } from "./views/today.js";
import { hubView } from "./views/hub.js";
import { soonView } from "./views/soon.js";
import { wardrobeView } from "./views/wardrobe.js";
import { goalsView } from "./views/goals.js";
import { journalView } from "./views/journal.js";
import { progressView } from "./views/progress.js";
import { settingsView } from "./views/settings.js";
import { skillsView } from "./views/skills.js";
import { moneyView } from "./views/money.js";
import { experiencesView } from "./views/experiences.js";
import { monthlyView } from "./views/monthly.js";
import { readingView } from "./views/reading.js";
import { gardenView } from "./views/garden.js";
import { healthyView } from "./views/healthy.js";

const $ = id => document.getElementById(id);
const VIEWS = { wardrobe: wardrobeView, goals: goalsView, journal: journalView, progress: progressView, settings: settingsView, skills: skillsView, money: moneyView, experiences: experiencesView, monthly: monthlyView, growth: readingView, garden: gardenView garden: gardenView, healthy: healthyView };};
const TAB_VIEWS = {
  home: homeView,
  today: todayView,
  learn: r => hubView(r, "learn"),
  create: r => hubView(r, "create"),
    me: r => settingsView(r)
};
let session = null;
let badge = null;

function buildTabs() {
  const inner = h("div", { class: "tabs-in" });
  for (const t of TABS) {
    const a = h("a", { class: "tab", href: "#/" + t.id, "data-tab": t.id }, icon(t.icon), h("span", null, t.label));
    if (t.id === "today") { badge = h("i", { class: "badge", hidden: true }, "0"); a.append(badge); }
    inner.append(a);
  }
  $("tabs").replaceChildren(inner);
}

function paintBar(tab, sec, args, editing) {
  let backHref = "#/" + tab;
  let backText = TABS.find(t => t.id === tab).label;
  if (sec && args.length) {
    backHref = editing ? "#/" + tab + "/" + sec : "#/" + tab + "/" + sec + (args.length > 1 ? "/" + args[0] : "");
    backText = "Back";
  }
  const left = sec
    ? h("a", { class: "back", href: backHref }, icon("back"), h("span", null, backText))
    : h("span", { class: "brand" }, "MY LIFE 2027");
  const mid = h("b", { class: "bar-title" }, sec ? SECTIONS[sec].title : "");
  const right = tab === "home" && !sec
    ? h("span")
    : h("a", { class: "iconbtn", href: "#/home", "aria-label": "Home" }, icon("home"));
  $("bar").replaceChildren(left, mid, right);
}

async function route() {
  if (!session) return;
  const parts = location.hash.replace(/^#\/?/, "").split("/");
  const tab = TABS.some(t => t.id === parts[0]) ? parts[0] : "home";
  const sec = SECTIONS[parts[1]] && SECTIONS[parts[1]].tab === tab ? parts[1] : null;
  const args = sec ? parts.slice(2).filter(Boolean) : [];
  const editing = sec === "journal" && args[0] === "edit";
  document.body.className = "t-" + (sec || tab);
  document.querySelectorAll(".tab").forEach(a => a.classList.toggle("on", a.dataset.tab === tab));
  $("bar").hidden = editing;
  $("tabs").hidden = editing;
  $("shell").style.paddingBottom = editing ? "0" : "";
  paintBar(tab, sec, args, editing);
  const page = h("div", { class: "page" });
  $("view").replaceChildren(page);
  window.scrollTo(0, 0);
  try {
    if (sec) await (VIEWS[sec] || soonView)(page, sec, args);
    else await TAB_VIEWS[tab](page);
  } catch (e) {
    page.append(h("p", { class: "err pad" }, "Something went wrong: " + ((e && e.message) || e)));
  }
}

async function poll() {
  if (!session) return;
  try {
    const due = (await listReminders()).filter(isDue);
    badge.textContent = String(due.length);
    badge.hidden = !due.length;
    notifyDue(due);
  } catch (e) {}
}

function setSession(s) {
  const same = (s && s.user.id) === (session && session.user.id);
  session = s;
  $("auth").hidden = !!s;
  $("shell").hidden = !s;
  if (!s) { document.body.className = "t-auth"; return; }
  if (same && $("view").childNodes.length) return;
  route();
  poll();
}

$("f").onsubmit = async e => {
  e.preventDefault();
  $("msg").textContent = "Signing in...";
  const { error } = await sb.auth.signInWithPassword({ email: $("email").value.trim(), password: $("pw").value });
  $("msg").textContent = error ? "Could not sign in: " + error.message : "";
};

buildTabs();
registerSW();
window.addEventListener("hashchange", route);
sb.auth.onAuthStateChange((_event, s) => setTimeout(() => setSession(s), 0));
sb.auth.getSession().then(({ data }) => setSession(data.session));
setInterval(poll, 30000);
