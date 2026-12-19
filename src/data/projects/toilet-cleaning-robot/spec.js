const PROJECT_toilet_cleaning_robot = {
  id: "toilet-cleaning-robot",
  title: "Toilet Cleaning Robot",
  status: "completed",
  category: "Work / Internship",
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

