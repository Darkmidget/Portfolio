const PROJECT_linear_regulator_boost_converter = {
  id: "linear-regulator-boost-converter",
  title: "Linear Regulator & Boost Converter",
  status: "completed",
  category: "Electronics",
  tags: ["Power Electronics", "Simulation", "Linear Regulator", "Boost Converter", "LTSpice", "PCB", "High Current", "Protection Circuits", "EMI Damping", "Bang-Bang Control"],
  thumbnail: "resources/Pictures/linear-regulator-boost-converter/cover.png",
  date: "2026",
  summary: "High-current dual-rail linear regulator and PMOS bang-bang boost converter (~$7.50 BOM) with 4-layer PCB, active thermal protection, and 30A amp-limiter.",
  featured: true,
  links: {
    github: "",
    demo: "",
    other: "",
  },
  specs: {
    "Software Used": "LTSpice",
    "Physical Dimensions": "40cm x 40cm (Max 50cm x 50cm)",
    "Total Build Cost": "~$7.50 USD",
    "Safety Architecture": "Active thermal monitoring & 30A Amp-Limiter cutoff",
    "Control Logic": "PMOS-driven Bang-Bang (Unconditionally Stable)",
    "EMI Mitigation": "RC dampening network",
    "Passive Performance": "8A sustained (> 5 mins)",
    "Active Performance": "30A max limit (with forced-air cooling)",
    "Debugging Tools": "Logic Analyzer & Digital Microscope"
  },
  resume: {
    roles: ["embedded-hw"],
    org: "Power Electronics — Linear Regulator & Boost Converter",
    roleTitle: "Hardware & PCB Designer",
    period: "2026",
    bullets: [
      {
        lead: "High-Current Power & Protection",
        text: "Designed and built a PMOS-driven bang-bang boost converter and dual-rail linear regulator (~$7.50 BOM) with RC EMI damping, active thermal monitoring, and 30A amp-limiter cutoff (8A passive sustained, 30A forced-air).",
        roles: ["embedded-hw"]
      }
    ]
  },
  contentFile: "src/data/projects/linear-regulator-boost-converter/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_linear_regulator_boost_converter = PROJECT_linear_regulator_boost_converter;
