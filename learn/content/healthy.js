import { svg, em, spark, pie } from "./kit.js";

const EAT = ["NHS: The Eatwell Guide", "https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/the-eatwell-guide/"];
const BAL = ["NHS: Eating a balanced diet", "https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/eating-a-balanced-diet/"];

export const healthy = {
  plan: ["A balanced plate", "Water", "Fruit and veg", "Protein and carbs"],
  weeks: {
    1: {
      title: "A balanced plate",
      hook: "Good food is not about diets or guilt. It is about knowing what a balanced plate looks like, and building one from the food you already love.",
      chips: ["5 min", "Video", "5-day challenge"],
      hero: svg(pie([[40, "#87977A"], [38, "#C99B50"], [12, "#C48F76"], [8, "#F4EBDD"], [2, "#B8893F"]], 62, 160, 75) +
        '<text x="44" y="70" font-size="38">\uD83E\uDD6C</text><text x="236" y="70" font-size="38">\uD83C\uDF5A</text><text x="236" y="120" font-size="38">\uD83D\uDC1F</text><text x="44" y="120" font-size="38">\uD83C\uDF4C</text>', "0 0 320 150"),
      factH: "Over the day, not every plate",
      fact: "You do not need to get the balance right at every single meal. Try to get it right over a day, or even over a week.",
      who: "Chika",
      story: "Chika's lunch is often just rice and stew. Her aunty did not tell her to stop eating it. She just said: add a handful of vegetables and an egg or some beans. Same favourite meal, much more balanced plate.",
      videosTitle: "Eat healthy",
      videos: [{ id: "vy4uYTUcZOc", vertical: true, title: "Eat healthy" }],
      stepsTitle: "Build your plate",
      steps: [
        ["Fruit and vegetables", "Just over a third of what you eat. Aim for at least 5 portions a day.", em("\uD83E\uDD6C")],
        ["Starchy foods", "Another third or so. Base your meals on rice, bread, potatoes, yam or plantain.", em("\uD83C\uDF5A")],
        ["Protein", "Some beans, fish, eggs or meat. Try to eat fish at least twice a week.", em("\uD83E\uDD5A")],
        ["A little dairy, a little oil", "Some milk, yoghurt or cheese (or alternatives), and small amounts of unsaturated oil.", em("\uD83E\uDD5B")]
      ],
      quiz: {
        q: "On a balanced plate, which two food groups are the biggest parts?",
        opts: ["Fruit and vegetables, and starchy foods", "Oils and sweets", "Protein only"],
        right: 0,
        why: "Yes! Each of them makes up just over a third of what we eat."
      },
      mist: [["\uD83C\uDF5A", "A plate that is only starch"], ["\uD83E\uDD6C", "Skipping fruit and vegetables"], ["\uD83D\uDE13", "Thinking every meal must be perfect"]],
      challenge: { text: "Add one fruit or vegetable to your main meal each day. Tick each day you did.", goal: 5 },
      reflect: "Which fruit or vegetable do I enjoy, and how can I add it to a meal this week?",
      next: "Week 2: Water",
      sources: [EAT, BAL],
      listen: "A balanced plate. Fruit and vegetables should make up just over a third of what you eat, and starchy foods like rice, bread, potatoes, yam or plantain another third or so. Add some protein, like beans, fish or eggs, a little dairy or an alternative, and small amounts of unsaturated oil. You do not need perfection at every meal. Aim for balance over a day or a week. This week's challenge: add one fruit or vegetable to your main meal each day."
    }
  }
};
