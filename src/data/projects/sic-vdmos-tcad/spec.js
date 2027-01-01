const PROJECT_sic_vdmos_tcad = {
  id: "sic-vdmos-tcad",
  title: "Silicon Carbide (SiC) VDMOS TCAD Simulation & Doping Optimization",
  status: "completed",
  category: "Semiconductor",
  tier: "flagship",
  ownership: "Semiconductor Device Engineer (Group 05)",
  outcome: "Cut V_th by 7.20% & lowered R_DS(on) while holding 1.85 kV BVdss",
  evidence: ["Simulation"],
  brief: {
    problem: "Improve 4H-SiC VDMOS switching threshold and on-resistance without degrading its ~1.85 kV blocking capability.",
    approach: "Calibrated a baseline 4H-SiC VDMOS in Silvaco DeckBuild/Atlas, verified invariant geometry via TonyPlot cutlines, and tuned P-body epi doping from 5×10¹⁶ to 3×10¹⁶ cm⁻³.",
    role: "Simulated device physics, extracted 1D/2D cutline parameters, and analyzed breakdown vs. conduction trade-offs.",
    result: "Reduced V_th by 7.20% (3.830 V → 3.564 V) and R_DS(on) by 0.41% (64.109 → 63.848 mΩ) with only 0.05% BVdss change (1853.5 V → 1852.6 V)."
  },
  tags: [
    "Semiconductor TCAD",
    "Silvaco Atlas / DeckBuild",
    "SiC Power MOSFET",
    "VDMOS",
    "Device Physics",
    "Breakdown Voltage (BVdss)",
    "On-Resistance (R_DS(on))",
    "Doping Optimization"
  ],
  thumbnail: "resources/Pictures/sic-vdmos-tcad/grp_photo.jpeg",
  date: "2026",
  summary:
    "Silvaco TCAD optimization of a 4H-SiC VDMOS: P-body doping tuning cut V_th by 7.20% and lowered R_DS(on) while maintaining 1.85 kV breakdown.",
  featured: true,
  links: {
    github: "",
    demo: "",
    other: ""
  },
  specs: {
    "Device Architecture": "4H-SiC Vertical DMOS (VDMOS)",
    "Simulation Suite": "Silvaco TCAD (DeckBuild / Atlas / TonyPlot)",
    "Nominal Breakdown Voltage (BVdss)": "1853.487 V (~1.85 kV)",
    "Optimized Breakdown Voltage (BVdss)": "1852.633 V (0.05% change)",
    "Baseline Threshold Voltage (V_th)": "3.830 V",
    "Optimized Threshold Voltage (V_th)": "3.564 V (7.20% reduction)",
    "On-Resistance (R_ON / R_DS(on))": "64.109 mΩ → 63.848 mΩ (0.41% improvement)",
    "P-Body Epi Doping Variation": "5×10¹⁶ cm⁻³ → 3×10¹⁶ cm⁻³",
    "Conduction Band Energy Barrier": "2.72 eV → 2.70 eV",
    "Channel Length (L_ch)": "0.213 µm",
    "P-Well Junction Depth": "1.843 µm",
    "JFET Region Width": "0.840 µm (Half-cell = 0.42 µm)"
  },
  resume: {
    roles: ["semiconductor-rf"],
    org: "4H-SiC VDMOS TCAD Simulation",
    roleTitle: "Semiconductor Device Engineer",
    period: "2026",
    bullets: [
      {
        lead: "Silvaco TCAD Doping Optimization",
        text: "Simulated and optimized a 4H-SiC VDMOS in Silvaco Atlas/DeckBuild; tuned P-body epi doping (5e16 to 3e16 cm⁻³) to cut V_th by 7.20% (3.830 V to 3.564 V) and lower R_DS(on) while holding 1.85 kV breakdown.",
        roles: ["semiconductor-rf"]
      }
    ]
  },
  contentFile: "src/data/projects/sic-vdmos-tcad/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_sic_vdmos_tcad = PROJECT_sic_vdmos_tcad;
