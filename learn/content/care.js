const TOOTH = "M20 4C8 -2 -4 8 0 26 2 38 8 46 9 58 10 66 16 66 18 56 20 48 26 48 28 56 30 66 36 66 37 58 38 46 44 38 46 26 50 8 38 -2 28 4 26 6 22 6 20 4Z";
const tooth = (x, y, s, f) => '<path transform="translate(' + x + " " + y + ") scale(" + (s || 1) + ')" d="' + TOOTH + '" fill="' + (f || "#fff") + '" stroke="#C99B50" stroke-width="2.5"/>';
const spark = (x, y, s) => '<path transform="translate(' + x + " " + y + ") scale(" + s + ')" d="M0-10 3-3 10 0 3 3 0 10-3 3-10 0-3-3Z" fill="#C99B50"/>';
const svg = (inner, vb) => '<svg viewBox="' + (vb || "0 0 120 90") + '" role="img">' + inner + "</svg>";

const NHS = ["NHS: How to keep your teeth clean", "https://www.nhs.uk/live-well/healthy-teeth-and-gums/how-to-keep-your-teeth-clean/"];
const NHSCARE = ["NHS: Take care of your teeth and gums", "https://www.nhs.uk/live-well/healthy-teeth-and-gums/take-care-of-your-teeth-and-gums/"];

export const care = {
  plan: ["Why brushing matters", "The two-minute technique", "Flossing and the dentist", "Bathing and body care"],
  weeks: {
    1: {
      title: "Why brushing matters",
      hook: "Your mouth is busy all day. Let's meet the tiny troublemaker living on your teeth, and see how two minutes beats it.",
      chips: ["5 min", "Animation", "5-day challenge"],
      hero: svg(tooth(120, 22, 1.5) + spark(70, 40, 1.3) + spark(250, 35, 1) + spark(215, 120, .8) +
        '<g transform="rotate(-38 250 95)"><rect x="205" y="86" width="100" height="14" rx="7" fill="#354B3B"/><rect x="186" y="78" width="36" height="30" rx="7" fill="#C99B50"/></g>', "0 0 320 150"),
      factH: "Night brushing wins",
      fact: "Brush last thing before bed, and on one other occasion in the day. The night-time brush is the important one.",
      who: "Ada",
      story: "Ada brushes in the morning, but at night she is tired and falls asleep with the TV on. Her cousin Tunde brushes both times, even when he is exhausted. A year from now, whose smile will be thanking them?",
      anim: "plaque",
      animTitle: "The life of plaque",
      stepsTitle: "Four things to know",
      steps: [
        ["Meet plaque", "A soft, sticky film of bacteria that builds up on your teeth all day.", svg(tooth(36, 8, .9) + '<circle cx="34" cy="40" r="5" fill="#B8893F"/><circle cx="84" cy="30" r="6" fill="#B8893F"/><circle cx="80" cy="60" r="5" fill="#B8893F"/>')],
        ["What it can do", "Left alone, it can lead to cavities, toothache and sore, bleeding gums.", svg(tooth(36, 8, .9) + '<circle cx="58" cy="34" r="7" fill="#5b4636"/><path d="M96 10c-6 10-10 14-10 20a10 10 0 0 0 20 0c0-6-4-10-10-20Z" fill="#C48F76"/>')],
        ["Brushing beats it", "Brushing with fluoride toothpaste removes plaque and helps strengthen your teeth.", svg(tooth(30, 12, .85, "#F4EBDD") + '<line x1="108" y1="8" x2="70" y2="44" stroke="#354B3B" stroke-width="9" stroke-linecap="round"/><line x1="70" y1="44" x2="60" y2="54" stroke="#C99B50" stroke-width="12" stroke-linecap="round"/>' + spark(24, 22, .9) + spark(96, 66, .7))],
        ["Twice a day", "Morning and night, for about 2 minutes each time.", svg('<circle cx="34" cy="42" r="15" fill="#C99B50"/><path d="M34 16v-8M34 76v-8M8 42h-8M68 42h-8M16 24l-6-6M52 60l6 6M52 24l6-6M16 60l-6 6" stroke="#C99B50" stroke-width="3" stroke-linecap="round"/><path d="M96 22a22 22 0 1 0 6 40 18 18 0 1 1-6-40Z" fill="#354B3B"/>')]
      ],
      quiz: {
        q: "Which one is true?",
        opts: ["Brushing once a week is enough if you rinse with water", "Brushing twice a day with fluoride toothpaste helps keep teeth and gums healthy", "Mouthwash can replace brushing"],
        right: 1,
        why: "Yes! Twice a day, about 2 minutes, with fluoride toothpaste."
      },
      mist: [["\uD83C\uDF19", "Skipping the night brush"], ["\u23F1\uFE0F", "Rushing for 20 seconds"], ["\uD83E\uDD1E", "Waiting for toothache before seeing a dentist"]],
      challenge: { text: "Brush twice a day: morning and last thing at night. Tick each day you did both.", goal: 5 },
      reflect: "What do I want my smile to be like in ten years? What is one thing I will do for it this week?",
      next: "Week 2: The two-minute technique",
      sources: [NHS, NHSCARE],
      listen: "Why brushing matters. All day long, food and sugar feed bacteria in your mouth, and a sticky film called plaque builds up on your teeth. Left alone, plaque can lead to cavities, toothache and sore gums. Brushing with fluoride toothpaste removes plaque and helps strengthen your teeth. Brush twice a day, for about two minutes each time, and make sure you brush last thing before bed. This week's challenge: brush morning and night, and tick each day you did both."
    }
  }
};
