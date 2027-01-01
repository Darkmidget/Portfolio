const PROJECT_toilet_cleaning_robot = {
  id: "toilet-cleaning-robot",
  title: "Toilet Cleaning Robot",
  status: "completed",
  category: "Work / Internship",
  tier: "flagship",
  roles: ["multidisciplinary", "robotics", "embedded-hw", "software-ai"],
  ownership: "Robotics R&D Intern · Griffin Labs",
  outcome: "Digital twin approved hardware build; ≥95% surface coverage toolpaths",
  evidence: ["Hardware Video", "Sim Video", "Simulation", "Internship", "NDA"],
  brief: {
    problem: "Develop a full autonomy stack for a commercial toilet-cleaning robot before the physical hardware existed.",
    approach: "Co-built a Gazebo digital twin to settle LiDAR placement, then implemented greedy frontier exploration, MPPI navigation, stance alignment, and end-effector-aware 3D toolpaths in ROS 2 Humble.",
    role: "Robotics R&D Intern owning simulation environment, frontier exploration, mission-oriented navigation, and sim-to-hardware debugging.",
    result: "Director approved physical LiDAR mounting from digital-twin results; algorithms deployed onto physical hardware and integrated into Griffin Labs' stack."
  },
  tags: ["ROS2 Humble", "MPPI", "Behavior Trees", "Gazebo", "Digital Twin"],
  thumbnail: "resources/Pictures/toilet-cleaning-robot/cover.png",
  date: "2025",
  summary: "Autonomy stack for a toilet-cleaning robot: Gazebo digital twin, frontier exploration, MPPI navigation and toolpath generation, built before the hardware existed.",
  featured: true,
  links: {
    github: "",
    demo: "",
    other: ""
  },
  specs: {
    "Autonomy Stack": "ROS2 Humble",
    "Simulation": "Gazebo Digital Twin (STL-integrated)",
    "Algorithms": "MPPI / MPC Predictive Control",
    "Logic Engine": "Behavior Trees (Groot2 / PyTrees)",
    "Perception": "3D Point Cloud Processing & Semantic Mapping",
    "Availability": "NDA / Confidential until April 2026"
  },
  contentFile: "src/data/projects/toilet-cleaning-robot/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_toilet_cleaning_robot = PROJECT_toilet_cleaning_robot;

