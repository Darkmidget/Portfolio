const PROJECT_discrete_opamp = {
  id: "discrete-opamp",
  title: "Discrete Multi-Stage BJT Audio Power Amplifier",
  status: "completed",
  category: "Electronics",
  tier: "standard",
  ownership: "Analog Circuit Designer",
  outcome: "Gain >30, 30 Hz–1.5 MHz passband into 8 Ω on breadboard & LTSpice",
  evidence: ["Hardware", "Simulation", "Bench Test"],
  brief: {
    problem: "Design a discrete BJT audio power amplifier on ±9V rails driving an 8 Ω load with >22 closed-loop gain and ≥0.6 W output without an op-amp IC.",
    approach: "Built a 4-stage topology (differential pair, VAS, emitter follower, Class AB push-pull) with negative feedback, simulated in LTSpice and tested on breadboard.",
    role: "Circuit design, LTSpice simulation, and physical breadboard verification.",
    result: "Achieved >30 voltage gain, 30 Hz–1.5 MHz passband, and 3.5 W theoretical peak power; documented low-frequency roll-off (<30 Hz) and 0.85 W static dissipation."
  },
  tags: [
    "Audio Amplifier",
    "BJT",
    "Differential Pair",
    "Current Mirror",
    "Voltage Amplification Stage",
    "Emitter Follower",
    "Class AB Push-Pull",
    "Negative Feedback",
    "LTSpice",
    "Hardware Prototyping"
  ],
  thumbnail: "resources/Pictures/discrete-opamp/overall simulated_circuit.png",
  thumbnailFit: "contain",
  date: "2026",
  summary:
    "4-stage discrete BJT audio power amplifier on ±9V rails driving an 8 Ω load (>30 gain, 30 Hz–1.5 MHz passband), simulated in LTSpice and breadboard-tested.",
  featured: true,
  links: {
    github: "",
    demo: "",
    other: ""
  },
  specs: {
    "Architecture": "4-Stage Discrete BJT (Diff Pair + VAS + Emitter Follower + Class AB)",
    "Power Supply": "±9V Dual Supply Rails",
    "Target Load": "8 Ω Speaker Load",
    "Voltage Gain (A_v)": "> 30 (Closed-loop design target > 22)",
    "Frequency Bandwidth": "30 Hz – 1.5 MHz passband (rolls off below 30 Hz, fails <20 Hz ±3dB target)",
    "Input High-Pass Cutoff": "0.34 Hz (C1 = 10µF, R8 = 47kΩ)",
    "Input / Output Impedance": "Z_in > 30 kΩ, Z_out < 10 Ω (Z_out stage 3 ~ 31.14 Ω)",
    "Theoretical Peak Power": "3.5 W into 8 Ω (0.6W min target)",
    "Static Power Dissipation": "0.85 W measured (0.044A on +9V, 0.050A on -9V, < 0.2W target not met)",
    "Active Components": "2N3904 (NPN), 2N3906 (PNP), 2N2222 (NPN), BC337-25, BC327-25, BC140, BC137 / BC160",
    "Simulation Tool": "LTSpice"
  },
  resume: {
    roles: ["embedded-hw", "semiconductor-rf"],
    org: "Analog Electronics — Discrete BJT Audio Amplifier",
    roleTitle: "Analog Circuit Designer",
    period: "2026",
    bullets: [
      {
        lead: "4-Stage Discrete BJT Amplifier",
        text: "Simulated in LTSpice and breadboard-prototyped a ±9V 4-stage discrete BJT amplifier (differential pair, VAS, emitter follower, Class AB push-pull) driving an 8 Ω load with >30 voltage gain and 30 Hz–1.5 MHz passband.",
        roles: ["embedded-hw", "semiconductor-rf"]
      }
    ]
  },
  contentFile: "src/data/projects/discrete-opamp/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_discrete_opamp = PROJECT_discrete_opamp;
