const notified = new Set();

export async function registerSW() {
  if (!("serviceWorker" in navigator)) return;
  try { await navigator.serviceWorker.register("./sw.js"); } catch (e) {}
}

export async function enableAlerts() {
  if (!("Notification" in window)) return "This browser does not support notifications.";
  const p = await Notification.requestPermission();
  return p === "granted"
    ? "Alerts are on while the app is open."
    : "Alerts are off (permission: " + p + ").";
}

export async function notifyDue(list) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  if (!("serviceWorker" in navigator)) return;
  const reg = await navigator.serviceWorker.ready;
  for (const r of list) {
    const key = r.id + "|" + (r.snoozed_until || "");
    if (notified.has(key)) continue;
    notified.add(key);
    await reg.showNotification("MY LIFE 2027", { body: r.title, tag: r.id });
  }
}
