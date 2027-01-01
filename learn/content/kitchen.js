import { svg, em, spark } from "./kit.js";

const KS = ["Kitchen and food safety (review article)", "https://pmc.ncbi.nlm.nih.gov/articles/PMC6124855/"];

export const kitchen = {
  plan: ["Kitchen safety", "A simple one-pot meal", "Clean a room in 15 minutes", "Laundry basics"],
  weeks: {
    1: {
      title: "Kitchen safety",
      hook: "The kitchen is where great meals are made, and where most home accidents can happen. Five small habits keep you safe.",
      chips: ["6 min", "2 videos", "3-day challenge"],
      hero: svg('<text x="60" y="100" font-size="70">\uD83C\uDF73</text><text x="140" y="100" font-size="70">\uD83E\uDDFC</text><text x="220" y="100" font-size="70">\uD83D\uDD2A</text>' + spark(40, 30, 1.1) + spark(285, 40, 1), "0 0 320 150"),
      factH: "Handles in",
      fact: "Turn pot handles inward, so nobody knocks the pot over. Use oven mitts or potholders for hot pots and pans, and never leave cooking food alone.",
      who: "Ada",
      story: "Ada was boiling water when her little brother ran in. The handle was sticking out, and he almost pulled the pot down. Now she always turns handles in and asks him to wait outside the cooking area.",
      videosTitle: "Watch and learn",
      videos: [
        { id: "-ur1VGdRGDA", title: "Kitchen safety for kids" },
        { id: "5-QW9URiIY4", vertical: true, title: "Stay away from hot pots" }
      ],
      stepsTitle: "Five safety habits",
      steps: [
        ["Wash your hands", "Use warm soapy water for at least 20 seconds before handling food.", em("\uD83E\uDDFC")],
        ["Handles in", "Turn pot handles inward so they cannot be knocked over.", em("\uD83C\uDF72")],
        ["Mitts, not bare hands", "Use oven mitts or potholders for hot pots and pans.", em("\uD83E\uDDE4")],
        ["Knife on a board", "Cut on a stable cutting board, never in your hand. Curl your fingertips under.", em("\uD83D\uDD2A")],
        ["Stay in the kitchen", "Never leave cooking food alone. If you are younger, ask an adult before using a knife or the stove.", em("\uD83D\uDC40")]
      ],
      quiz: {
        q: "Which way should pot handles point?",
        opts: ["Out towards the edge, so they are easy to grab", "Turned in, away from the edge", "It does not matter"],
        right: 1,
        why: "Yes! Turned in, so nobody can knock the pot over."
      },
      mist: [["\uD83D\uDD25", "Leaving cooking food alone"], ["\u270B", "Cutting food in your hand"], ["\uD83E\uDDFC", "Skipping handwashing"]],
      challenge: { text: "Each time you cook or help cook, do three things: wash your hands, turn handles in, cut on a board.", goal: 3 },
      reflect: "Which safety habit will be hardest for me, and how will I remember it?",
      next: "Week 2: A simple one-pot meal",
      sources: [KS],
      listen: "Kitchen safety. Wash your hands with warm soapy water for at least twenty seconds before you handle food. Turn pot handles inward so they cannot be knocked over. Use oven mitts for hot pots and pans. Cut food on a cutting board, never in your hand, and curl your fingertips under. Never leave cooking food alone, and if you are younger, ask an adult before using a knife or the stove. This week's challenge: each time you cook, wash your hands, turn the handles in, and cut on a board."
    }
  }
};
