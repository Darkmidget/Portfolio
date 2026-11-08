const PROJECT_discrete_opamp = {
  id: "discrete-opamp",
  title: "Discrete Multi-Stage BJT Audio Power Amplifier",
  status: "completed",
  category: "Electronics",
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
    "Design, simulation, and physical breadboard hardware implementation of a 4-stage discrete BJT audio amplifier running on ±9V rails to drive an 8Ω load. Features a differential input pair with active mirror load, complementary common-emitter VAS, emitter follower driver, and a Class AB push-pull output stage with global negative feedback.",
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
  contentFile: "src/data/projects/discrete-opamp/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_discrete_opamp = PROJECT_discrete_opamp;
