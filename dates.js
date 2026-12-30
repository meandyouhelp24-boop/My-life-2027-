export const addDays = (s, n) => {
  const d = new Date(s + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("en-CA");
};

export const niceDate = s =>
  new Date(s + "T00:00:00").toLocaleDateString("en-IE",
    { weekday: "long", day: "numeric", month: "long" });
