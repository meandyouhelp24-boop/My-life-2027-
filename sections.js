export const TABS = [
  { id: "home", label: "Home", icon: "home" },
  { id: "today", label: "Today", icon: "today" },
  { id: "learn", label: "Learn", icon: "learn" },
  { id: "create", label: "Create", icon: "create" },
  { id: "me", label: "Settings", icon: "me" }
];

export const HUBS = {
  learn: { title: "Learn", kicker: "Little lessons, big changes", intro: "Gentle, practical guides for looking after yourself, your home and your garden." },
  create: { title: "Create", kicker: "Make something beautiful", intro: "Your studio, your wardrobe and your memory book." },
  me: { title: "Me", kicker: "Your story so far", intro: "Goals, thoughts, money and everything you have achieved." }
};

const SOON = "This space is being built and is not available yet. When it opens, everything you add will be saved privately to your own account.";

export const SECTIONS = {
  care: { tab: "learn", title: "Personal Care", tag: "Look after yourself, beautifully", img: "personal-care.jpg", c: ["#C48F76", "#D9B6A0"], live: false, status: SOON,
    intro: "A calm, illustrated space to learn how to look after your teeth, skin, hair, bedroom and clothes, with morning and evening routines you can make your own.",
    inside: ["Oral hygiene", "Body hygiene", "Skincare", "Hair care", "Bedroom hygiene", "Laundry and clothing care", "Custom routines"] },
  healthy: { tab: "learn", title: "Healthy Living", tag: "Nourish yourself with joy", img: "healthy-living.jpg", c: ["#B8893F", "#87977A"], live: false, status: SOON,
    intro: "Learn about food and balanced eating, keep a food diary with photos, and discover affordable meals, without diets, calorie counting or food guilt.",
    inside: ["Food diary with photos", "Fruit and vegetables", "Protein and carbohydrates", "Healthy fats", "Vitamins and minerals", "Water and fibre", "Simple recipes"] },
  garden: { tab: "learn", title: "My Little Garden", tag: "Grow something wonderful", img: "garden.jpg", c: ["#354B3B", "#87977A"], live: false, status: SOON,
    intro: "An illustrated botanical journal: learn about soil, sunlight and seeds, and keep a page for every plant you grow.",
    inside: ["Gardening basics", "Soil, sun and watering", "Herbs and vegetables", "Indoor plants", "Composting", "My Plants with progress photos"] },
  lifeskills: { tab: "learn", title: "Life Skills Academy", tag: "Everyday know-how", img: "life-skills.jpg", c: ["#354B3B", "#C99B50"], live: false, status: SOON,
    intro: "Illustrated lessons with step-by-step instructions and small activities for the skills that make life easier.",
    inside: ["Basic cooking and baking", "Cleaning and laundry", "Budgeting and saving", "Planning and organisation", "Communication", "Basic home maintenance"] },
  growth: { tab: "learn", title: "My Growth", tag: "Become who you want to be", img: "growth.jpg", c: ["#6F8264", "#D9B6A0"], live: false, status: SOON,
    intro: "Small lessons and reflections on confidence, communication, time and emotions, with a reading tracker and learning goals.",
    inside: ["Confidence", "Communication", "Time management", "Reading tracker", "Emotional awareness", "Positive routines"] },
  monthly: { tab: "learn", title: "Monthly Discovery", tag: "A new theme every month", img: "monthly.jpg", c: ["#C99B50", "#D9B6A0"], live: false, status: SOON,
    intro: "Every month brings a theme, something new to learn, activities to try and a reflection to write.",
    inside: ["Monthly theme", "New things to learn", "Challenges", "Creative projects", "Monthly reflection"] },
  skills: { tab: "create", title: "My Skills Studio", tag: "Learn it. Make it. Keep it.", img: "skills.jpg", c: ["#C99B50", "#C48F76"], live: false, status: SOON,
    intro: "Your creative workspace for crochet, sewing, drawing, cooking, coding or any skill you choose, with lessons, projects, progress photos and notes.",
    inside: ["Add any skill", "Beginner lessons", "Projects with photos", "Materials and tasks", "Progress tracking", "Reflections and achievements"] },
  wardrobe: { tab: "create", title: "My Wardrobe", tag: "Your personal boutique", img: "wardrobe.jpg", c: ["#C48F76", "#8A7A6A"], live: true,
    intro: "Photograph your clothes, sort them into categories and keep everything you own in one beautiful place." },
  experiences: { tab: "create", title: "My Experiences", tag: "A memory book of your life", img: "experiences.jpg", c: ["#87977A", "#C99B50"], live: false, status: SOON,
    intro: "A scrapbook for places, foods, events and milestones, with photos, dates and your own notes.",
    inside: ["Places visited", "Foods tried", "Events", "Milestones", "Photos and notes"] },
  goals: { tab: "me", title: "Goals and Dreams", tag: "Your vision board", img: "goals.jpg", c: ["#C99B50", "#C48F76"], live: true,
    intro: "Write down what you are dreaming of and tick each goal off when you achieve it." },
  journal: { tab: "me", title: "My Journal", tag: "Your private pages", img: "journal.jpg", c: ["#B8893F", "#D9B6A0"], live: true,
    intro: "Write down thoughts, ideas and reflections. Only you can read these pages." },
  money: { tab: "me", title: "My Money", tag: "Small savings, big dreams", img: "money.jpg", c: ["#B8893F", "#354B3B"], live: false, status: SOON,
    intro: "Set savings goals, record spending, plan a budget and learn how money works.",
    inside: ["Savings goals", "Spending records", "Budget planning", "Wishlist", "Money lessons"] },
  progress: { tab: "me", title: "My Progress", tag: "Look how far you've come", img: "progress.jpg", c: ["#87977A", "#354B3B"], live: true,
    intro: "Your stars, earned from the things you really did, and how your week is going." },
  settings: { tab: "me", title: "Settings and Backup", tag: "Your account", img: null, c: ["#354B3B", "#87977A"], live: true,
    intro: "Sign out or download a backup of your data." }
};
SECTIONS.skills.live = true;
SECTIONS.experiences.live = true;
SECTIONS.monthly.live = true;
SECTIONS.growth.live = true;
SECTIONS.garden.live = true;
SECTIONS.healthy.live = true;
