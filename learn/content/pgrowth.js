import { svg, em, spark } from "./kit.js";

const SURREY = ["University of Surrey: Does it really take 66 days to form a habit?", "https://www.surrey.ac.uk/news/does-it-really-take-66-days-form-habit-we-asked-expert-dr-pippa-lally"];
const HAB = ["Making health habitual: the psychology of habit formation", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3505409/"];

export const pgrowth = {
  plan: ["What is a habit", "Tiny habits", "Learning from mistakes", "The two-minute start"],
  weeks: {
    1: {
      title: "What is a habit",
      hook: "You already have dozens of habits. Some help you, some do not. Here is how to build the ones you want.",
      chips: ["5 min", "Video", "5-day challenge"],
      hero: svg('<circle cx="70" cy="75" r="38" fill="#ffffff40" stroke="#fff" stroke-width="4"/><text x="70" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">Cue</text><circle cx="160" cy="75" r="38" fill="#ffffff40" stroke="#fff" stroke-width="4"/><text x="160" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Routine</text><circle cx="250" cy="75" r="38" fill="#ffffff40" stroke="#fff" stroke-width="4"/><text x="250" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Reward</text><path d="M112 75h6M202 75h6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>', "0 0 320 150"),
      factH: "How long does a habit take?",
      fact: "A well-known study found it took about 66 days on average for a new behaviour to feel automatic, but people varied a lot. Missing a day now and then did not ruin it.",
      who: "Ada",
      story: "Ada wanted to read more but always forgot. She put her book on her pillow every morning, so she sees it at bedtime. Now reading before sleep happens almost without thinking. The book on the pillow is her cue.",
      videosTitle: "The habit loop in 80 seconds",
      videos: [{ id: "WeyDjx6orm0", title: "The Habit Loop: How Habits Really Work" }],
      stepsTitle: "The habit loop",
      steps: [
        ["Cue", "Something that triggers the habit: a time, a place, a feeling, or something you just did.", em("\uD83D\uDD14")],
        ["Routine", "The action itself. Make it small and clear: brush my teeth, drink a glass of water.", em("\uD83E\uDEA5")],
        ["Reward", "The good feeling afterwards. It teaches your brain to repeat it.", em("\uD83C\uDF89")],
        ["Attach it", "Link a new habit to one you already do: after breakfast, I will brush my teeth.", em("\uD83D\uDD17")]
      ],
      quiz: {
        q: "In the habit loop, what comes first?",
        opts: ["The reward", "The cue", "The routine"],
        right: 1,
        why: "Yes! The cue starts the loop, then the routine, then the reward."
      },
      mist: [["\uD83D\uDCAA", "Relying on willpower alone"], ["\uD83D\uDE80", "Starting too big"], ["\uD83D\uDE1E", "Quitting after one missed day"]],
      challenge: { text: "Pick one tiny habit and attach it to something you already do. Tick each day you did it.", goal: 5 },
      reflect: "What one tiny habit do I want, and what will be my cue?",
      next: "Week 2: Tiny habits",
      sources: [SURREY, HAB],
      listen: "What is a habit. A habit is something you do almost automatically. Every habit has a loop: a cue that triggers it, a routine, which is the action itself, and a reward that makes your brain want to repeat it. To build a new habit, make it small, and attach it to something you already do, like brushing your teeth after breakfast. Missing a day now and then will not ruin it. This week's challenge: pick one tiny habit and tick each day you do it."
    }
  }
};
