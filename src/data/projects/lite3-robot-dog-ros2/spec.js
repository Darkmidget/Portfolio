const PROJECT_lite3_robot_dog_ros2 = {
  id: "lite3-robot-dog-ros2",
  title: "Lite3 Robot Dog: Autonomous ROS 2 Maze Mission",
  status: "in-progress",
  category: "Robotics",
  tags: ["ROS 2", "Nav2", "SLAM", "Behaviour Trees", "Quadruped", "YOLO", "CPU Optimisation", "C++", "Python", "MuJoCo", "Gazebo", "AI-Assisted Development"],
  thumbnail: "resources/Pictures/lite3-robot-dog-ros2/cover.jpg",
  date: "2026",
  summary: "Full autonomy stack for a DEEP Robotics Lite3 robot dog: SLAM, Nav2, custom-trained YOLO detectors and a 580-node behaviour tree, squeezed onto a 10-core, no-GPU computer and tested in three simulators.",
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
    "Mission Logic": "BehaviorTree.CPP v4: 581 nodes, 21 subtrees, 40 C++ plugins",
    "Exploration": "Custom tile explorer (1.02 m grid, BFS), 1.9k lines C++",
    "Perception": "Self-trained YOLOv8n (curtain 22/22, ball 228/230), depth stair detector, QR, VLM",
    "Navigation": "6 local-planner configs tried (MPPI, RPP, shim, DWB); final DWB + Smac lattice",
    "CPU Budgeting": "Detectors cut from ~6 of 10 cores; IMU link 3.5 Hz → 190 Hz",
    "Simulation": "MuJoCo (RL policy) + Gazebo + 2D turtle sim of the full BT",
    "Codebase": "~25k lines own code, 222 commits (159 with Claude), 16 merged PRs in 4 weeks",
    "My Role": "Lead software / autonomy integration (≈99% of commits)",
    "Event": "SUTD Legged Robot Challenge 2026"
  },
  contentFile: "src/data/projects/lite3-robot-dog-ros2/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_lite3_robot_dog_ros2 = PROJECT_lite3_robot_dog_ros2;
