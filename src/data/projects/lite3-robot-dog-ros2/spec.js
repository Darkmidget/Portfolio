const PROJECT_lite3_robot_dog_ros2 = {
  id: "lite3-robot-dog-ros2",
  title: "Lite3 Robot Dog: Autonomous ROS 2 Maze Mission",
  status: "completed",
  category: "Robotics",
  tier: "flagship",
  ownership: "Lead Autonomy Engineer · 209/211 commits (99%)",
  outcome: "Full autonomous maze stack on 10-core CPU-only quadruped; IMU link 3–6 Hz → 87–186 Hz",
  evidence: ["Hardware Video", "Simulation", "Hardware"],
  brief: {
    problem: "Navigate an unknown 3×5 maze of ramps, stairs, and curtains autonomously within 12 minutes on a 10-core, 6 GB RAM CPU-only onboard computer.",
    approach: "Built a 580-node BehaviorTree.CPP v4 mission controller over ROS 2 Humble, Nav2 (DWB + Smac), slam_toolbox, custom BFS tile explorer, and team-trained YOLOv8n detectors.",
    role: "Lead software & autonomy integration (209 of 211 commits, 16 merged PRs) across perception, SLAM/Nav2, CPU budgeting, and 3 simulators.",
    result: "Validated in MuJoCo, Gazebo, 2D BT sim, and real plywood arena runs; cut YOLO CPU load from ~6 of 10 cores and lifted standing IMU rate from 3–6 Hz to 87–186 Hz."
  },
  tags: ["ROS 2", "Nav2", "SLAM", "Behaviour Trees", "Quadruped", "YOLO", "CPU Optimisation", "C++", "Python", "MuJoCo", "Gazebo", "AI-Assisted Development"],
  thumbnail: "resources/Pictures/lite3-robot-dog-ros2/team_photo.jpg",
  thumbnailFit: "contain",
  date: "2026",
  summary: "Autonomy stack for a DEEP Robotics Lite3 robot dog: SLAM, Nav2, team-trained YOLO detectors and a 580-node behaviour tree, squeezed onto a 10-core, no-GPU computer and tested in three simulators.",
  featured: true,
  links: {
    github: "",
    demo: "",
    other: ""
  },
  specs: {
    "Robot": "DEEP Robotics Lite3 (12-DOF quadruped)",
    "Sensors": "Livox Mid-360 lidar, RGB-D camera, leg odometry + IMU",
    "Compute": "Onboard CPU only (10 cores, 6 GB RAM, no GPU)",
    "Software": "ROS 2 Humble, BehaviorTree.CPP v4, Nav2, slam_toolbox",
    "Mission Logic": "BehaviorTree.CPP v4: ~580 nodes, 21 subtrees, 40 C++ plugins",
    "Exploration": "Custom tile explorer (1.02 m grid, BFS), 1.9k lines C++",
    "Perception": "Team-trained YOLOv8n (curtain 22/22 frames, ball 228/230), depth stair detector, VLM scenes",
    "Navigation": "4 local planners tried (MPPI, rotation shim, RPP, DWB); final DWB + Smac lattice",
    "CPU Budgeting": "Detectors capped from ~6 of 10 cores; IMU link 3–6 Hz → 87–186 Hz (standing)",
    "Simulation": "MuJoCo (RL policy) + Gazebo + 2D turtle sim of the full BT",
    "Codebase": "~24k lines own code, 211 commits (166 with Claude), 16 merged PRs",
    "My Role": "Lead software / autonomy integration (≈99% of commits)",
    "Event": "SUTD Legged Robot Challenge 2026"
  },
  resume: {
    roles: ["robotics", "embedded-hw", "software-ai", "multidisciplinary"],
    org: "SUTD Legged Robot Challenge 2026",
    roleTitle: "Lead Autonomy Engineer",
    period: "2026",
    bullets: [
      {
        lead: "Autonomy & Mission Logic",
        text: "Engineered a 581-node BehaviorTree.CPP v4 autonomy stack (ROS 2 Humble, Nav2, slam_toolbox, 40 C++ plugins) on a 10-core CPU-only quadruped.",
        roles: ["robotics", "software-ai", "multidisciplinary"]
      },
      {
        lead: "CPU & Sensor Optimization",
        text: "Cut YOLOv8n detector load from ~6 of 10 cores, lifted IMU link rate from 3.5 Hz to 190 Hz, and validated across MuJoCo, Gazebo, and 2D BT sim.",
        roles: ["robotics", "embedded-hw"]
      }
    ]
  },
  contentFile: "src/data/projects/lite3-robot-dog-ros2/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_lite3_robot_dog_ros2 = PROJECT_lite3_robot_dog_ros2;
