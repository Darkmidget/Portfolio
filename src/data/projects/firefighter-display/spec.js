const PROJECT_firefighter_display = {
  id: "firefighter-display",
  title: "Adam & Eve — Firefighter HUD",
  status: "completed",
  category: "Hardware",
  tier: "flagship",
  ownership: "Embedded & Hardware Lead",
  outcome: "Best Prototype Award (2025) · 83% human detection (IoU)",
  evidence: ["Hardware Video", "Hardware", "Award"],
  brief: {
    problem: "Firefighter SCBA masks fog up in smoke, while handheld thermal cameras occupy a hand and force head-down viewing.",
    approach: "Built a non-destructive helmet/mask retrofit combining an AXISFlying 256×196 thermal camera, Raspberry Pi 5 human detection, 2.4 GHz Wi-Fi streaming, and a custom optical HUD path.",
    role: "Led hardware/embedded integration, custom optical lens path prototyping, and thermal-AI pipeline.",
    result: "Won Best Prototype Award (SUTD 30.007, 2025); 83% IoU detection accuracy, 35–40 min operational durability, and 30-participant legibility validation."
  },
  tags: ["Raspberry Pi", "Thermal Imaging", "Embedded", "AI", "Optics", "3D Printing", "Safety", "Business", "Product", "Public Safety", "helmet", "Electrical", "Mechanical"],
  thumbnail: "resources/Pictures/firefighter-display/cover.png",
  date: "2025",
  summary: "A compact, retrofittable thermal heads-up display (HUD) helmet retrofit for firefighters that provides a hands-free, real-time thermal overlay in zero-visibility environments.",
  featured: false,  links: {
    github: "",
    demo: "",
    other: "",
  },
  specs: {
    "Processing Unit": "Raspberry Pi 5",
    "Thermal Camera": "AXISFlying (256x196, 25 fps)",
    "AI Engine": "RPi-based Human Detection",
    "Detection Accuracy": "83% (IoU method)",
    "Connectivity": "2.4 GHz Wi-Fi Streaming",
    "Battery Life": "35–40 minutes (Matching standard fire cycles)",
    "Awards": "Best Prototype (Adam & Eve HUD)"
  },
  resume: {
    roles: ["embedded-hw", "multidisciplinary"],
    org: "SUTD 30.007 — Adam & Eve Firefighter HUD",
    roleTitle: "Embedded & Hardware Lead",
    period: "2025",
    bullets: [
      {
        lead: "Best Prototype Award (2025)",
        text: "Built a retrofittable thermal HUD on Raspberry Pi 5 + AXISFlying thermal camera (256×196, 25 fps) with 83% IoU human detection and 35–40 min battery life for zero-visibility firefighting.",
        roles: ["embedded-hw", "multidisciplinary"]
      }
    ]
  },
  contentFile: "src/data/projects/firefighter-display/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_firefighter_display = PROJECT_firefighter_display;
