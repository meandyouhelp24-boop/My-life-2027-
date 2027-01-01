const TOOTH = "M20 4C8 -2 -4 8 0 26 2 38 8 46 9 58 10 66 16 66 18 56 20 48 26 48 28 56 30 66 36 66 37 58 38 46 44 38 46 26 50 8 38 -2 28 4 26 6 22 6 20 4Z";
const tooth = (x, y, s, f) => '<path transform="translate(' + x + " " + y + ") scale(" + (s || 1) + ')" d="' + TOOTH + '" fill="' + (f || "#fff") + '" stroke="#C99B50" stroke-width="2.5"/>';
const spark = (x, y, s) => '<path transform="translate(' + x + " " + y + ") scale(" + s + ')" d="M0-10 3-3 10 0 3 3 0 10-3 3-10 0-3-3Z" fill="#C99B50"/>';
const svg = (inner, vb) => '<svg viewBox="' + (vb || "0 0 120 90") + '" role="img">' + inner + "</svg>";
const em = e => svg('<text x="60" y="62" text-anchor="middle" font-size="46">' + e + "</text>");

const NHS = ["NHS: How to keep your teeth clean", "https://www.nhs.uk/live-well/healthy-teeth-and-gums/how-to-keep-your-teeth-clean/"];
const NHSCARE = ["NHS: Take care of your teeth and gums", "https://www.nhs.uk/live-well/healthy-teeth-and-gums/take-care-of-your-teeth-and-gums/"];
const NHSINFORM = ["NHS inform: Teeth cleaning guide", "https://www.nhsinform.scot/healthy-living/dental-health/your-teeth/teeth-cleaning-guide"];
const NHSFOOT = ["NHS: Athlete's foot", "https://www.nhs.uk/conditions/athletes-foot/"];
const CDCFOOT = ["CDC: Foot hygiene", "https://www.cdc.gov/hygiene/about/foot-hygiene.html"];

export const care = {
  plan: ["Why brushing matters", "The two-minute technique", "Flossing and the dentist", "Bathing and body care"],
  weeks: {
    1: {
      title: "Why brushing matters",
      hook: "Your mouth is busy all day. Let's meet the tiny troublemaker living on your teeth, and see how two minutes beats it.",
      chips: ["5 min", "Video", "5-day challenge"],
      hero: svg(tooth(120, 22, 1.5) + spark(70, 40, 1.3) + spark(250, 35, 1) + spark(215, 120, .8) +
        '<g transform="rotate(-38 250 95)"><rect x="205" y="86" width="100" height="14" rx="7" fill="#354B3B"/><rect x="186" y="78" width="36" height="30" rx="7" fill="#C99B50"/></g>', "0 0 320 150"),
      factH: "Night brushing wins",
      fact: "Brush last thing before bed, and on one other occasion in the day. The night-time brush is the important one.",
      who: "Ada",
      story: "Ada brushes in the morning, but at night she is tired and falls asleep with the TV on. Her cousin Tunde brushes both times, even when he is exhausted. A year from now, whose smile will be thanking them?",
      videosTitle: "Brush before bed",
      videos: [{ id: "gjp18oPOMU4", vertical: true, title: "Brush your teeth before bed" }],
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
    },
    2: {
      title: "The two-minute technique",
      hook: "You already brush. Now let's make every one of those two minutes count.",
      chips: ["5 min", "Video", "5-day challenge"],
      hero: svg(tooth(90, 22, 1.5) + spark(60, 40, 1.2) + '<circle cx="250" cy="75" r="48" fill="#fff" stroke="#354B3B" stroke-width="6"/><path d="M250 75V42M250 75l22 12" stroke="#354B3B" stroke-width="6" stroke-linecap="round"/>', "0 0 320 150"),
      factH: "Spit, don't rinse",
      fact: "After brushing, spit out the extra toothpaste but don't rinse with lots of water straight away. The fluoride left behind keeps protecting your teeth.",
      who: "Tunde",
      story: "Tunde used to brush for half a minute with the tap running, then rinse like he was washing a plate. His friend showed him the quarter method: a 2-minute timer, 30 seconds for each part of the mouth. Tunde said his teeth felt properly clean for the first time.",
      videosTitle: "Brush with the timer",
      videos: [{ id: "gAODutgIIVQ", title: "Tooth brushing timer (about 2 minutes)" }],
      stepsTitle: "Brush like a pro",
      steps: [
        ["Angle it", "Hold the brush at about 45\u00B0 where tooth meets gum.", svg('<rect x="8" y="60" width="104" height="26" rx="12" fill="#E5B7AA"/>' + tooth(36, 6, .85) + '<line x1="104" y1="6" x2="66" y2="56" stroke="#354B3B" stroke-width="9" stroke-linecap="round"/><line x1="66" y1="56" x2="58" y2="64" stroke="#C99B50" stroke-width="12" stroke-linecap="round"/><text x="84" y="64" font-size="11" font-weight="700" fill="#B5655A">45\u00B0</text>')],
        ["Small circles", "Gentle, short circles and short back-and-forth strokes. No hard scrubbing.", svg(tooth(36, 10, .9) + '<circle cx="60" cy="42" r="26" fill="none" stroke="#C99B50" stroke-width="3" stroke-dasharray="7 6"/><path d="M84 42l-8-7M84 42l-9 6" stroke="#C99B50" stroke-width="3" fill="none"/>')],
        ["Three surfaces", "Outside, inside and the chewing surface of every tooth.", svg(tooth(6, 18, .7, "#F4EBDD") + tooth(44, 18, .7, "#DCE4D0") + tooth(82, 18, .7, "#F6E3DC") + '<text x="14" y="82" font-size="9" fill="#26342B">outside</text><text x="52" y="82" font-size="9" fill="#26342B">inside</text><text x="86" y="82" font-size="9" fill="#26342B">chewing</text>')],
        ["Four quarters", "About 30 seconds for each quarter of your mouth, 2 minutes in all.", svg('<circle cx="60" cy="45" r="34" fill="#DCE4D0"/><path d="M60 45V11A34 34 0 0 1 94 45Z" fill="#354B3B"/><path d="M60 45H94A34 34 0 0 1 60 79Z" fill="#87977A"/><path d="M60 45V79A34 34 0 0 1 26 45Z" fill="#C99B50"/><path d="M60 45H26A34 34 0 0 1 60 11Z" fill="#C48F76"/><circle cx="60" cy="45" r="13" fill="#F4EBDD"/><text x="60" y="49" text-anchor="middle" font-size="10" font-weight="700" fill="#354B3B">2 min</text>')]
      ],
      quiz: {
        q: "How long should each brush last?",
        opts: ["About 10 seconds", "About 2 minutes", "Until the toothpaste finishes"],
        right: 1,
        why: "About 2 minutes, twice a day, with fluoride toothpaste."
      },
      mist: [["\uD83D\uDCAA", "Scrubbing hard"], ["\uD83D\uDCA6", "Rinsing straight after"], ["\uD83E\uDDB7", "Rushing the back teeth"]],
      challenge: { text: "Set a 2-minute timer and brush all four quarters, morning and night. Tick each day you did it.", goal: 5 },
      reflect: "Which part of my mouth do I usually rush, and how will I slow down?",
      next: "Week 3: Flossing and the dentist",
      sources: [NHS, NHSINFORM],
      listen: "The two-minute technique. Hold your brush at about forty-five degrees where the tooth meets the gum. Brush in gentle short circles, not hard scrubbing. Clean the outside, the inside and the chewing surface of every tooth. Spend about thirty seconds on each quarter of your mouth, two minutes in all. Then spit out the extra toothpaste, but do not rinse with lots of water straight away. This week's challenge: brush with a two-minute timer, morning and night."
    },
    3: {
      title: "Flossing and the dentist",
      hook: "Your brush cannot reach everywhere. Meet the tiny gaps between your teeth, and the person who can check them.",
      chips: ["5 min", "Video", "5-day challenge"],
      hero: svg(tooth(90, 22, 1.4) + tooth(150, 22, 1.4) + '<path d="M140 10v130" stroke="#C99B50" stroke-width="5"/>' + spark(60, 40, 1.1) + spark(250, 50, 1.2), "0 0 320 150"),
      factH: "How often is a check-up?",
      fact: "Ask your dentist how often to come. Some dentists suggest every six months, and NHS advice is that adults should go at least once every two years.",
      who: "Tunde",
      story: "Tunde thought flossing was only for adults with braces. When his dentist showed him how much food was hiding between his teeth, he started flossing three nights a week, then every night.",
      videosTitle: "How to floss",
      videos: [{ id: "67QTv1ZRmnc", vertical: true, title: "How to floss" }],
      stepsTitle: "Floss step by step",
      steps: [
        ["Cut and hold", "Take about 30 to 45 cm of floss and hold 3 to 4 cm tight between your hands.", svg('<line x1="14" y1="50" x2="106" y2="50" stroke="#C99B50" stroke-width="3"/><circle cx="14" cy="50" r="9" fill="#C48F76"/><circle cx="106" cy="50" r="9" fill="#C48F76"/><text x="60" y="34" text-anchor="middle" font-size="11" fill="#26342B">30 to 45 cm</text>')],
        ["Slide between", "Gently slide it between two teeth, down to the gum.", svg(tooth(14, 14, .7) + tooth(58, 14, .7) + '<path d="M52 8v70" stroke="#C99B50" stroke-width="3"/>')],
        ["Curve into a C", "Wrap it round one tooth in a C-shape and slide it up and down.", svg(tooth(34, 14, .7) + '<path d="M70 16c-26 10-26 40 0 50" fill="none" stroke="#C99B50" stroke-width="3"/>')],
        ["Clean section each time", "Use a fresh part of the floss as you go. Never snap it into your gums.", svg(tooth(34, 14, .7) + '<path d="M96 14v62M88 22l8-8 8 8M88 68l8 8 8-8" stroke="#354B3B" stroke-width="3" fill="none"/>')]
      ],
      quiz: {
        q: "How often should you clean between your teeth?",
        opts: ["Never, brushing is enough", "Once a day", "Only at the dentist"],
        right: 1,
        why: "Once a day, with floss or small interdental brushes, as well as brushing twice a day."
      },
      mist: [["\uD83D\uDCA5", "Snapping the floss into the gum"], ["\uD83E\uDE78", "Stopping when gums bleed at first. If it continues, tell your dentist"], ["\uD83E\uDDB7", "Waiting for pain before seeing a dentist"]],
      challenge: { text: "Floss gently once a day, at night. Tick each day you did it.", goal: 5 },
      reflect: "What stops me from going to the dentist, and what is one small step I can take?",
      next: "Week 4: Bathing and body care",
      sources: [NHS, NHSCARE],
      listen: "Flossing and the dentist. A toothbrush cannot reach the tight spaces between your teeth, so clean there once a day with floss or small interdental brushes. Take about thirty to forty-five centimetres of floss, slide it gently between two teeth, curve it into a C-shape around each tooth, and move it up and down, using a clean section each time. Never snap it into your gums. Ask your dentist how often you should visit. This week's challenge: floss once a day, at night."
    },
    4: {
      title: "Bathing and body care",
      hook: "Bathing is more than a quick splash. Let's do it properly, from head to toe.",
      chips: ["6 min", "2 videos", "5-day challenge"],
      hero: svg('<text x="160" y="100" text-anchor="middle" font-size="90">\uD83D\uDEBF</text>' + spark(70, 40, 1.2) + spark(250, 35, 1), "0 0 320 150"),
      factH: "Between the toes",
      fact: "Dry your feet fully, especially between the toes. Warm, damp skin is where athlete's foot likes to grow.",
      who: "Obi",
      story: "After football, Obi used to just change his shirt, and his groin became itchy. Now he bathes or rinses after sport, dries properly and changes everything, and the itching has gone.",
      videosTitle: "Watch and follow along",
      videos: [
        { id: "0-_fBTjJuXo", vertical: true, title: "Shower routine" },
        { id: "zO9IsKYVmVs", vertical: true, title: "Clean feet before bed" }
      ],
      stepsTitle: "A simple bathing order",
      steps: [
        ["Start with your face", "Wet your body and wash your face gently with mild soap or face wash.", em("\uD83D\uDCA7")],
        ["Top to bottom", "Neck, behind the ears, arms, armpits, chest and back, with a clean sponge or your hands.", em("\uD83E\uDDFC")],
        ["Private areas: outside only", "Gentle water and mild soap on the outside. No hard scrubbing, and no washing inside.", em("\uD83D\uDEBF")],
        ["Feet and toes", "Wash your feet, and between every toe.", em("\uD83E\uDDB6")],
        ["Dry well", "Dry everywhere, especially between the toes and in skin folds. Then put on clean clothes.", em("\uD83E\uDDFA")]
      ],
      quiz: {
        q: "What should you do before putting on clean clothes?",
        opts: ["Dry properly, even between your toes and in skin folds", "Nothing, just air-dry inside your clothes", "Spray perfume instead"],
        right: 0,
        why: "Yes! Damp skin can get itchy and sore, so dry well first."
      },
      mist: [["\uD83E\uDDFD", "Using the same wet sponge for weeks"], ["\uD83D\uDC5A", "Putting dirty clothes back on"], ["\uD83E\uDDB6", "Not drying between the toes"]],
      challenge: { text: "Bathe every day, and dry between your toes each time. Tick each day you did both.", goal: 5 },
      reflect: "Which part of my body do I usually forget to wash or dry?",
      next: "Week 5: Hands and nails",
      sources: [NHSFOOT, CDCFOOT],
      listen: "Bathing and body care. Start by washing your face gently, then wash from top to bottom: neck, behind the ears, arms, armpits, chest and back. Wash your private areas gently on the outside only, with mild soap and water. Wash your feet and between every toe. Then dry properly, especially between your toes and in skin folds, before putting on clean clothes. This week's challenge: bathe every day and dry between your toes each time."
    }
  }
};
