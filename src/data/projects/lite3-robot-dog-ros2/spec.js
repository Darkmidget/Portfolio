const PROJECT_lite3_robot_dog_ros2 = {
  id: "lite3-robot-dog-ros2",
  title: "Lite3 Robot Dog: Autonomous ROS 2 Maze Mission",
  status: "in-progress",
  category: "Robotics",
  tags: ["ROS 2", "Behaviour Trees", "Nav2", "SLAM", "Quadruped", "C++", "Python", "MuJoCo", "Gazebo", "Computer Vision"],
  thumbnail: "resources/Pictures/lite3-robot-dog-ros2/cover.jpg",
  date: "2026",
  summary: "Full autonomy stack for a DEEP Robotics Lite3 quadruped: lidar SLAM, Nav2, a 600-node behaviour tree and tile-by-tile maze exploration, tested in MuJoCo, Gazebo and a 2D sim before running on the real dog.",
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
    "Mission Logic": "~600-node behaviour tree, 17 subtrees, 40 C++ plugins",
    "Exploration": "Custom tile explorer (1.02 m grid, BFS), 1.9k lines C++",
    "Perception": "YOLOv8n curtain / ball, depth stair detector, QR (quirc), VLM scene server",
    "Simulation": "MuJoCo (RL policy) + Gazebo + 2D turtle sim of the full BT",
    "Codebase": "~25k lines own code, 195 commits, 16 merged PRs in 4 weeks",
    "My Role": "Lead software / autonomy integration (≈99% of commits)",
    "Event": "SUTD Legged Robot Challenge 2026"
  },
  contentFile: "src/data/projects/lite3-robot-dog-ros2/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_lite3_robot_dog_ros2 = PROJECT_lite3_robot_dog_ros2;
