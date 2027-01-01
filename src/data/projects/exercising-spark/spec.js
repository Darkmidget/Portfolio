const PROJECT_exercising_spark = {
  id: "exercising-spark",
  title: "Exercising Spark",
  status: "completed",
  category: "Mobile App",
  tier: "archive",
  roles: ["software-ai"],
  ownership: "Mobile App Developer",
  outcome: "Firebase + Google Maps + SQLite community fitness app",
  evidence: [],
  tags: ["Firebase", "Google Maps", "SQLite", "WebView"],
  thumbnail: "resources/Pictures/exercising-spark/cover.svg",
  date: "2020",
  summary: "A community-driven mobile app that connects neighbors for fitness activities, making exercise social and local.",
  featured: false,
  links: {
    github: "",
    demo: "",
    other: "",
  },
  specs: {
    "Platform": "Mobile App",
    "Backend": "Firebase Realtime Database",
    "Authentication": "Firebase Auth",
    "Local Storage": "SQLite",
    "Mapping": "Google Maps API",
    "Features": "Real-time Chat, Radius-based Matchmaking"
  },
  contentFile: "src/data/projects/exercising-spark/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_exercising_spark = PROJECT_exercising_spark;
