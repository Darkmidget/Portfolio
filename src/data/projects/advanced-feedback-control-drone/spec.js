const PROJECT_advanced_feedback_control_drone = {
  id: "advanced-feedback-control-drone",
  title: "Advanced Feedback Control (Drone)",
  status: "completed",
  category: "Robotics",
  tags: ["Control Systems", "Computer Vision", "Raspberry Pi", "YOLOv8", "Hailo-8", "Python", "LQR"],
  thumbnail: "resources/Pictures/advanced-feedback-control-drone/photo_lite3_mounted_side.jpg",
  date: "2026",
  summary: "A camera on a robot dog watches a plain white paper plane after launch, and a PD controller steers it into a 2 m balloon 15 m away.",
  featured: true,
  links: {
    github: "",
    demo: "",
    other: ""
  },
  specs: {
    "Course": "EPD 30.114 Advanced Feedback & Control, SUTD (Group 15)",
    "Compute": "Raspberry Pi 5 + Hailo-8 AI HAT+ (26 TOPS)",
    "Sensor": "Pi Camera Module 3, 1280×720 @ 30–60 fps (only sensor)",
    "Actuation": "GP8413 I²C DAC wired in place of the RC remote's stick potentiometers",
    "Detector": "YOLOv8n, 2 classes (plane, ball), on the Hailo-8, ~10–13 ms/frame",
    "Detector accuracy": "Ball mAP50 0.99, plane mAP50 0.98 (held-out flights)",
    "Controller": "PD on camera heading error, 1 s window: one 30 ms tap per 10°",
    "Plane": "Unmodified white paper plane, no markers or paint",
    "Launcher": "Rubber-band catapult on a 300 mm MGN12 rail at 10°, 182 mm stroke, cam-released latch",
    "Mounting": "Bolts to the Lite3's 4 NUC-mount M3 standoffs; all parts printed support-free (Fusion 360 CAD)",
    "Result": "12 balloon hits, day and night"
  },
  contentFile: "src/data/projects/advanced-feedback-control-drone/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_advanced_feedback_control_drone = PROJECT_advanced_feedback_control_drone;
