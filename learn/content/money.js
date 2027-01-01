import { svg, em, spark, pie } from "./kit.js";

const YC = ["Youth Central: How to budget and save", "https://www.youthcentral.vic.gov.au/money/how-budget-and-save"];

export const money = {
  plan: ["What money is for", "Needs and wants", "Your first budget", "Your first savings goal"],
  weeks: {
    1: {
      title: "What money is for",
      hook: "Same \u20AC20. Two very different months. The difference is one small habit.",
      chips: ["6 min", "Video", "5-day challenge"],
      hero: svg(pie([[50, "#354B3B"], [30, "#C48F76"], [20, "#C99B50"]], 62, 90, 75) +
        '<text x="190" y="50" font-size="15" font-weight="700" fill="#fff">Needs 50%</text><text x="190" y="80" font-size="15" font-weight="700" fill="#fff">Wants 30%</text><text x="190" y="110" font-size="15" font-weight="700" fill="#fff">Savings 20%</text>' + spark(290, 30, 1), "0 0 320 150"),
      factH: "A popular rule of thumb",
      fact: "Many money guides for young people suggest splitting money roughly into 50% needs, 30% wants and 20% savings or goals. It is a starting point, not a law. You can change it to fit your life.",
      who: "Sam",
      story: "Sam gets \u20AC20 pocket money. By day nine it has gone on snacks, data and a game top-up, and then a friend invites him to a birthday outing. Niamh got the same amount. On day one she split hers into three lists: must-have, nice-to-have and save. Guess who went to the outing?",
      videosTitle: "Watch: spending wisely",
      videos: [{ id: "AfKjLvMcbTo", vertical: true, title: "Money spending" }],
      stepsTitle: "Money has three jobs",
      steps: [
        ["Money comes in", "Allowance, gifts, small jobs. First know how much you really have.", em("\uD83D\uDCB0")],
        ["Needs first", "Things you must have: school things, transport, food, phone credit you truly need.", em("\uD83C\uDFEB")],
        ["Wants, on purpose", "Fun things are allowed. Choose which ones, instead of letting money disappear.", em("\uD83C\uDFAE")],
        ["Save a little", "Put some aside first, for something that matters to you.", em("\uD83D\uDC37")]
      ],
      quiz: {
        q: "Which of these is a need for a student?",
        opts: ["Bus fare to school", "New runners when yours are fine", "A game top-up"],
        right: 0,
        why: "Yes! Getting to school is a need. The other two are wants. Wants are fine, as long as you choose them on purpose."
      },
      mist: [["\uD83D\uDED2", "Spending before you plan"], ["\uD83E\uDDFE", "Forgetting the small spends"], ["\uD83E\uDEA3", "Saving only what is left over"]],
      challenge: { text: "Write down everything you spend, each night. No judging, just noticing. Tick each day you did it.", goal: 5 },
      reflect: "What do I spend money on most? Is it a need or a want, and am I happy about it?",
      next: "Week 2: Needs and wants",
      sources: [YC],
      listen: "What money is for. Money has three jobs. It pays for your needs, like the bus to school. It can pay for your wants, like games and treats, when you choose them on purpose. And some of it should be saved for something that matters to you. Many money guides suggest a rough split of fifty percent needs, thirty percent wants and twenty percent savings, but you can adjust it. This week's challenge: write down everything you spend, each night."
    }
  }
};
