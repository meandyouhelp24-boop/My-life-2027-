export const START = "2027-01-04";
export const SEASON = 12;

export const JOURNEYS = {
  care: { title: "Personal Care", section: "care", day: 1, kind: "core", mins: 5 },
  healthy: { title: "Healthy Living", section: "healthy", day: 1, kind: "core", mins: 5 },
  wardrobe: { title: "Wardrobe", section: "wardrobe", day: 1, kind: "mini", mins: 2 },
  money: { title: "My Money", section: "money", day: 2, kind: "core", mins: 5 },
  kitchen: { title: "Home and Kitchen", section: "lifeskills", day: 2, kind: "core", mins: 5 },
  goals: { title: "Goals and Dreams", section: "goals", day: 2, kind: "mini", mins: 2 },
  personality: { title: "Personality", section: "growth", day: 3, kind: "core", mins: 5 },
  pgrowth: { title: "Personal Growth", section: "growth", day: 3, kind: "core", mins: 5 },
  journal: { title: "My Journal", section: "journal", day: 3, kind: "mini", mins: 2 },
  education: { title: "Education", section: "lifeskills", day: 4, kind: "core", mins: 5 },
  organisation: { title: "Organisation", section: "lifeskills", day: 4, kind: "core", mins: 5 },
  monthly: { title: "Monthly Discovery", section: "monthly", day: 4, kind: "mini", mins: 2 },
  skills: { title: "My Skills Studio", section: "skills", day: 5, kind: "core", mins: 5 },
  garden: { title: "My Little Garden", section: "garden", day: 5, kind: "core", mins: 5 },
  experiences: { title: "My Experiences", section: "experiences", day: 5, kind: "mini", mins: 2 }
};

export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export const journeysOf = section =>
  Object.entries(JOURNEYS).filter(([, j]) => j.section === section).map(([id, j]) => ({ id, ...j }));

export function unlockAt(j, week) {
  const d = new Date(START + "T06:00:00");
  d.setDate(d.getDate() + (week - 1) * 7 + (j.day - 1));
  return d;
}

export function previewOn() {
  try { return localStorage.getItem("ml_preview") === "1"; } catch (e) { return false; }
}

export function setPreview(on) {
  try { if (on) localStorage.setItem("ml_preview", "1"); else localStorage.removeItem("ml_preview"); } catch (e) {}
}

export const isOpen = (j, week, now = new Date()) => previewOn() || now >= unlockAt(j, week);

export const whenText = d => d.toLocaleDateString("en-IE", { weekday: "short", day: "numeric", month: "short" });

export const isoDate = d =>
  d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");

export function countdown(target, now = new Date()) {
  const ms = Math.max(0, target - now);
  const days = Math.floor(ms / 864e5);
  const hrs = Math.floor((ms % 864e5) / 36e5);
  if (days) return days + (days > 1 ? " days " : " day ") + hrs + " h";
  return hrs + " h " + Math.floor((ms % 36e5) / 6e4) + " min";
}

export function currentWeek(now = new Date()) {
  const s = new Date(START + "T00:00:00");
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((today - s) / 864e5);
  if (days < 0) return 0;
  return Math.min(Math.floor(days / 7) + 1, SEASON);
}

export const lessonId = (jid, week) => jid + "-w" + String(week).padStart(2, "0");
