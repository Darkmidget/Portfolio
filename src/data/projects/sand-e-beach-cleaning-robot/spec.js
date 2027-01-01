const PROJECT_sand_e_beach_cleaning_robot = {
  id: "sand-e-beach-cleaning-robot",
  title: "Sand‑E — Beach Cleaning Robot",
  status: "completed",
  category: "Robotics",
  tier: "flagship",
  ownership: "Project Lead (27-student team) & SOAR VP",
  outcome: "Field-tested at Pasir Ris Park; featured in The Straits Times",
  evidence: ["Hardware Video", "Hardware", "Press", "Simulation"],
  brief: {
    problem: "Traverse loose beach sand and collect coastal debris reliably without getting bogged down or requiring complex custom-machined frames.",
    approach: "Repurposed a commercial trolley with 263:1 planetary-geared 795 DC motors in Phase 1 (RC), then migrated to ROS 2 Humble/Jazzy with GNSS+IMU fusion and LiDAR obstacle avoidance in Phase 2.",
    role: "Directed the 27-student technical roadmap, Fusion 360 chassis design, and ROS 2 autonomy migration.",
    result: "Completed RC field trials at Pasir Ris Park (covered by The Straits Times), presented at RoboSG 2025, and validated ROS 2 autonomous navigation."
  },
  tags: ["CAD", "3D Printing", "Mechanical Design", "Electronics", "ROS2", "Autonomy", "Embedded"],
  thumbnail: "resources/Pictures/sand-e/cover.png",
  date: "2026",
  summary: "Beach-cleaning robot that crosses loose sand and collects debris, from RC prototype to simulated ROS 2 autonomy. Field-tested at Pasir Ris Park, featured in The Straits Times.",
  featured: true,
  links: {
    github: "",
    demo: "",
    other: "https://www.straitstimes.com/singapore/environment/meet-sand-e-the-trash-picking-robot-developed-by-sutd-students-that-can-walk-on-sand",
  },
  specs: {
    "Status": "Completed (RC + simulated autonomy)",
    "Compute (Active)": "Intel Core i9 Mini PC",
    "Software Stack": "ROS 2 (Humble/Jazzy)",
    "Driveline": "12V 795 DC motors + 263:1 Planetary Gearboxes",
    "Localization": "Multi-constellation GNSS + IMU Sensor Fusion",
    "Navigation": "Mapless Navigation (ROS 2)",
    "Control Interface": "Cloud-Based Web UI",
    "Safety Systems": "LiDAR Obstacle Detection",
    "Mechanical Base": "Modified Professional Mechanical Trolley",
    "Press Coverage": "Featured in Straits Times"
  },
  resume: {
    roles: ["robotics", "multidisciplinary"],
    org: "SUTD SOAR — SAND-E Autonomous Beach Cleaner",
    roleTitle: "Robotics Systems Lead",
    period: "2026",
    bullets: [
      {
        lead: "Field Robotics & Navigation",
        text: "Led ROS 2 (Humble/Jazzy) autonomous migration with multi-constellation GNSS + IMU fusion, LiDAR obstacle avoidance, and cloud web UI; field-tested at Pasir Ris Park and featured in The Straits Times.",
        roles: ["robotics", "multidisciplinary"]
      }
    ]
  },
  contentFile: "src/data/projects/sand-e-beach-cleaning-robot/content.md"
};

if (typeof window !== 'undefined') window.PROJECT_sand_e_beach_cleaning_robot = PROJECT_sand_e_beach_cleaning_robot;
