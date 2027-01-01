const PROJECT_advanced_feedback_control_drone = {
  id: "advanced-feedback-control-drone",
  title: "Advanced Feedback Control (Drone)",
  status: "completed",
  category: "Robotics",
  tier: "flagship",
  ownership: "Control & Perception Engineer",
  outcome: "12 balloon hits day & night · 10–13 ms/frame on Hailo-8",
  evidence: ["Hardware Video", "Hardware"],
  brief: {
    problem: "Launch an unmarked white paper plane from a robot dog and steer it into a 2 m balloon 15 m away using only a single onboard camera.",
    approach: "Replaced an unworkable 4-state LQR with a 1 s window PD controller on heading error driving 30 ms stick taps via an I2C DAC, paired with motion-based plane tracking and Hailo-8 YOLOv8n.",
    role: "Designed the short-window tap PD controller, camera/Hailo-8 perception pipeline, and GP8413 I2C DAC remote interface.",
    result: "12 verified balloon hits across day and night flights (at most four 30 ms taps per flight); detector generalized from white training balloons to a blue competition balloon."
  },
  tags: ["Control Systems", "Computer Vision", "Raspberry Pi", "YOLOv8", "Hailo-8", "Python", "PD Control"],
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
    "Course": "EPD 30.114 Advanced Feedback & Control, SUTD",
    "Compute": "Raspberry Pi 5 + Hailo-8 AI HAT+ (26 TOPS)",
    "Sensor": "Pi Camera Module 3, 1280×720 @ 30–60 fps (only sensor)",
    "Actuation": "GP8413 I²C DAC wired in place of the RC remote's stick potentiometers",
    "Detector": "YOLOv8n, 2 classes (plane, ball), on the Hailo-8, ~10–13 ms/frame",
    "Detector accuracy": "Ball mAP50 0.99, plane mAP50 0.98 (held-out flights)",
    "Controller": "PD on camera heading error, 1 s window: one 30 ms tap per 10°",
    "Plane": "White paper plane, no markers or paint",
    "Launcher": "Rubber-band catapult on a 300 mm MGN12 rail at 10°, 182 mm stroke, cam-released latch",
    "Mounting": "Bolts to the Lite3's 4 NUC-mount M3 standoffs; all parts printed support-free (Fusion 360 CAD)",
    "Result": "12 balloon hits, day and night"
  },
  resume: {
    roles: ["robotics", "embedded-hw", "software-ai"],
    org: "SUTD 30.114 Advanced Feedback & Control",
    roleTitle: "Control & Perception Engineer",
    period: "2026",
    bullets: [
      {
        lead: "Edge Vision & PD Control",
        text: "Built a Raspberry Pi 5 + Hailo-8 (26 TOPS) YOLOv8n tracker (~10–13 ms/frame; ball mAP50 0.99, plane mAP50 0.98) driving a PD controller via GP8413 I2C DAC to steer a paper plane into a 2 m balloon 15 m away (12 hits, day and night).",
        roles: ["robotics", "embedded-hw", "software-ai"]
      }
    ]
  },
  contentFile: "src/data/projects/advanced-feedback-control-drone/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_advanced_feedback_control_drone = PROJECT_advanced_feedback_control_drone;
