const PROJECT_tunable_gelatin_dra = {
  id: "tunable-gelatin-dra",
  title: "Tunable Gelatin-based Dielectric Resonator Antenna (DRA)",
  status: "completed",
  category: "Electromagnetic Waves",
  tier: "standard",
  ownership: "RF & Materials Researcher",
  outcome: "-20.74 dB S11 at 900 MHz · 75% smaller than traditional DRA",
  evidence: ["Hardware", "Simulation", "Bench Test"],
  brief: {
    problem: "Conventional ceramic Dielectric Resonator Antennas (DRAs) at 900 MHz are rigid and bulky for wearable biomedical/IoT applications.",
    approach: "Formulated a biocompatible gelatin hydrogel (κ ≈ 67) and simulated/tuned the resonator geometry in CST Studio Suite.",
    role: "RF simulation in CST Studio Suite, dielectric characterization, and antenna fabrication/measurement.",
    result: "Measured -20.74 dB return loss (S11) at 900 MHz, 1.929 dBi gain, 63 MHz bandwidth, and 75% size reduction."
  },
  tags: [
    "RF Design",
    "Antennas",
    "Dielectrics",
    "CST Studio",
    "Simulations",
    "Material Science",
    "Wearables"
  ],
  thumbnail: "resources/Pictures/gelatin-dra/thumbnail.jpg",
  date: "2024",
  summary: "A tunable-dielectric gelatin hydrogel used to build a 75% smaller Dielectric Resonator Antenna (DRA) for wearables, measured at -20.74 dB at 900 MHz.",
  featured: true,
  links: {
    github: "",
    demo: "",
    other: "",
  },
  specs: {
    "Center Frequency": "900 MHz",
    "Return Loss (S11)": "-20.74 dB",
    "Gain": "1.929 dBi",
    "Bandwidth": "63 MHz",
    "Dielectric Matrix": "Tunable Hydrogel (Gelatin + Water, κ ≈ 67)",
    "Size Reduction": "75% smaller vs traditional DRA",
    "Simulation Tool": "CST Studio Suite",
    "Primary Goal": "Soft-matter biocompatible RF for wearables"
  },
  resume: {
    roles: ["semiconductor-rf", "multidisciplinary"],
    org: "Tunable Gelatin Dielectric Resonator Antenna (DRA)",
    roleTitle: "RF & Materials Researcher",
    period: "2024",
    bullets: [
      {
        lead: "Miniaturized 900 MHz Wearable DRA",
        text: "Simulated in CST Studio Suite and fabricated a tunable hydrogel (κ ≈ 67) 900 MHz DRA achieving -20.74 dB S11, 1.929 dBi gain, 63 MHz bandwidth, and 75% size reduction.",
        roles: ["semiconductor-rf", "multidisciplinary"]
      }
    ]
  },
  contentFile: "src/data/projects/tunable-gelatin-dra/content.md"
};

if (typeof window !== 'undefined') window.PROJECT_tunable_gelatin_dra = PROJECT_tunable_gelatin_dra;
