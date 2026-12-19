const PROJECT_semicon_apc_plasma_etch = {
  id: "semicon-apc-plasma-etch",
  title: "Next-Gen Plasma Etch: Advanced Real-Time Monitoring (Semicon Tech Zoomer)",
  status: "completed",
  category: "Semiconductor",
  tags: ["APC", "Plasma", "OES", "Virtual Metrology", "Machine Learning", "RIE"],
  thumbnail: "resources/Pictures/semicon_apc_plasma_etch/cover.png",
  date: "2025",
  summary: "Hybrid metrology framework linking plasma signals to wafer outcomes for closed-loop APC and reduced scrap.",
  featured: false,
  links: {
    github: "",
    demo: "",
    other: "",
  },
  specs: {
    "Metrology Type": "Hybrid (Virtual + In-situ)",
    "Monitoring Sensors": "OES, RF Impedance, QMS (Exhaust)",
    "Trigger Logic": "Surface Temp Deviation (+5°C)",
    "Process Type": "RIE (Reactive Ion Etching)",
    "APC Strategy": "ML-driven Closed-Loop Correction",
    "Key Competency": "Virtual Metrology & Digital Twins"
  },
  resume: {
    roles: ["semiconductor-rf"],
    org: "Semicon Tech Zoomer — Plasma Etch APC",
    roleTitle: "Process & Virtual Metrology Engineer",
    period: "2025",
    bullets: [
      {
        lead: "Hybrid Virtual Metrology & APC",
        text: "Designed a closed-loop ML-driven Advanced Process Control (APC) framework for RIE plasma etch linking OES, RF impedance, and QMS exhaust signals to wafer outcomes.",
        roles: ["semiconductor-rf"]
      }
    ]
  },
  contentFile: "src/data/projects/semicon_apc_plasma_etch/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_semicon_apc_plasma_etch = PROJECT_semicon_apc_plasma_etch;
