const PROJECT_self_powered_iot_forest_monitoring_sensor = {
  id: "self-powered-iot-forest-monitoring-sensor",
  title: "Self-Powered IoT Forest Monitoring Sensor",
  status: "completed",
  category: "Hardware",
  tier: "standard",
  ownership: "IoT & Materials Engineer",
  outcome: "30–50 MHz canopy-penetrating RF · 1.33% moisture absorption enclosure",
  evidence: ["Hardware", "Bench Test"],
  brief: {
    problem: "Off-grid forest sensors fail under dense canopy RF attenuation and high-humidity enclosure degradation.",
    approach: "Combined 30–50 MHz low-frequency RF transmission with energy harvesting inside a 10:1 PETG + CaCO3 composite 3D-printed enclosure.",
    role: "Engineered the RF/energy-harvesting architecture and composite material enclosure testing.",
    result: "Achieved 1.33% moisture absorption and micro-reinforced impact resistance for Nature-Based Solutions MRV."
  },
  tags: [
    "IoT",
    "RF",
    "Energy Harvesting",
    "Materials",
    "3D Printing",
    "Composite",
    "PETG",
    "Electrical",
    "Mechanical"
  ],
  thumbnail: "resources/Pictures/self-powered-iot-forest-monitoring-sensor/cover.png",
  date: "2025",
  summary:
    "Modular self-powered IoT sensor for off-grid forest monitoring with low-frequency RF transmission and a PETG + CaCO3 composite enclosure.",
  featured: false,
  links: {
    github: "",
    demo: "",
    other: ""
  },
  specs: {
    "RF Transmission": "30–50 MHz (Dense canopy penetration)",
    "Enclosure Material": "10:1 PETG + CaCO3 Composite",
    "Energy System": "Self-Powered (Harvesting optimized)",
    "Moisture Resistance": "1.33% Absorption (Critical for forest deployment)",
    "Structural Impact": "Micro-reinforced impact resistance",
    "Application": "Real-time MRV for Nature-Based Solutions (NBS)"
  },
  resume: {
    roles: ["embedded-hw", "semiconductor-rf"],
    org: "Self-Powered IoT Forest Monitoring Sensor",
    roleTitle: "IoT & Materials Engineer",
    period: "2025",
    bullets: [
      {
        lead: "Off-Grid RF & Composite Enclosure",
        text: "Engineered a self-powered forest sensor using 30–50 MHz low-frequency RF for canopy penetration inside a 10:1 PETG + CaCO3 composite enclosure (1.33% moisture absorption).",
        roles: ["embedded-hw", "semiconductor-rf"]
      }
    ]
  },
  contentFile: "src/data/projects/self-powered-iot-forest-monitoring-sensor/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_self_powered_iot_forest_monitoring_sensor = PROJECT_self_powered_iot_forest_monitoring_sensor;
