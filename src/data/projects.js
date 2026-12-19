/* ========================================
   PORTFOLIO DATA - projects.js
   ========================================
   Profile + skills live here. Projects do NOT - each project is its own folder:

     src/data/projects/<project-id>/spec.js     card + quick-specs data
     src/data/projects/<project-id>/content.md  the full write-up (Markdown)
     resources/Pictures/<project-id>/           images
     resources/Videos/<project-id>/             videos

   ADD A PROJECT (creates all of the above and registers it in manifest.json):
     node tools/new-project.js my-project-id

   CHECK EVERYTHING BEFORE PUSHING (missing images, wrong filename case, etc.):
     node tools/check_projects.js

   The `projects` array below is built automatically from every loaded spec.js,
   in manifest.json order. See AI_CONTEXT.md for the full architecture.
   ======================================== */

const PORTFOLIO_DATA = {

  // ─── Profile ─────────────────────────────
  profile: {
    name: "Vincent Ho",
    title: "Multidisciplinary Engineer",
    bio: "As a versatile systems engineer, I blend robotics, electronics, coding, and business. Using a minimalist approach, I bridge multidisciplinary gaps to design, CAD, prototype, and build efficient, high-impact functional solutions with assistance from AI tools.",
    avatar: "resources/Pictures/self.png",
    links: {
      github: "https://github.com/Darkmidget",
      email: "vincentho322001@gmail.com",
      linkedin: "https://linkedin.com/in/vincent-yzho",
    }
  },

  // ─── Skills ──────────────────────────────
  skills: [
    // Robotics & Autonomy
    { name: "ROS 2 (Humble)", category: "Robotics & Autonomy", roles: ["multidisciplinary", "robotics", "software-ai"] },
    { name: "Nav2", category: "Robotics & Autonomy", roles: ["multidisciplinary", "robotics"] },
    { name: "Gazebo", category: "Robotics & Autonomy", roles: ["multidisciplinary", "robotics"] },
    { name: "MuJoCo", category: "Robotics & Autonomy", roles: ["robotics", "software-ai"] },
    { name: "Behavior Trees (BT.CPP / Groot2 / PyTrees)", category: "Robotics & Autonomy", roles: ["multidisciplinary", "robotics", "software-ai"] },
    { name: "SLAM Toolbox", category: "Robotics & Autonomy", roles: ["multidisciplinary", "robotics"] },
    { name: "MPPI / LQR Control", category: "Robotics & Autonomy", roles: ["multidisciplinary", "robotics"] },

    // Electronics & Hardware Design
    { name: "LTspice", category: "Electronics & Hardware Design", roles: ["multidisciplinary", "embedded-hw", "semiconductor-rf"] },
    { name: "EasyEDA", category: "Electronics & Hardware Design", roles: ["multidisciplinary", "embedded-hw"] },
    { name: "Multisim", category: "Electronics & Hardware Design", roles: ["multidisciplinary", "embedded-hw"] },
    { name: "PCB Design", category: "Electronics & Hardware Design", roles: ["multidisciplinary", "embedded-hw"] },
    { name: "Power Electronics", category: "Electronics & Hardware Design", roles: ["embedded-hw", "semiconductor-rf"] },
    { name: "Analog BJT Circuits", category: "Electronics & Hardware Design", roles: ["embedded-hw", "semiconductor-rf"] },

    // Embedded Systems & IoT
    { name: "C/C++", category: "Embedded Systems & IoT", roles: ["multidisciplinary", "robotics", "embedded-hw", "software-ai"] },
    { name: "Verilog / FPGA (Vivado)", category: "Embedded Systems & IoT", roles: ["embedded-hw"] },
    { name: "ESP32 / Arduino", category: "Embedded Systems & IoT", roles: ["multidisciplinary", "embedded-hw", "robotics"] },
    { name: "Raspberry Pi / Hailo-8", category: "Embedded Systems & IoT", roles: ["multidisciplinary", "embedded-hw", "robotics"] },
    { name: "PlatformIO", category: "Embedded Systems & IoT", roles: ["multidisciplinary", "embedded-hw"] },
    { name: "Sensor Fusion", category: "Embedded Systems & IoT", roles: ["multidisciplinary", "robotics", "embedded-hw"] },
    { name: "Hardware-in-the-Loop (HIL)", category: "Embedded Systems & IoT", roles: ["multidisciplinary", "embedded-hw", "robotics"] },

    // Semiconductor & RF
    { name: "Silvaco TCAD (Atlas / DeckBuild)", category: "Semiconductor & RF", roles: ["semiconductor-rf"] },
    { name: "CST Studio Suite", category: "Semiconductor & RF", roles: ["multidisciplinary", "semiconductor-rf"] },
    { name: "Antenna Magus", category: "Semiconductor & RF", roles: ["multidisciplinary", "semiconductor-rf"] },
    { name: "EM Simulation", category: "Semiconductor & RF", roles: ["multidisciplinary", "semiconductor-rf"] },
    { name: "Plasma Etch APC", category: "Semiconductor & RF", roles: ["semiconductor-rf"] },

    // Design & Engineering Tools
    { name: "Autodesk Fusion 360", category: "Design & Engineering Tools", roles: ["multidisciplinary", "robotics", "embedded-hw"] },
    { name: "Git / GitHub", category: "Design & Engineering Tools", roles: ["multidisciplinary", "robotics", "embedded-hw", "software-ai"] },
    { name: "Linux", category: "Design & Engineering Tools", roles: ["robotics", "embedded-hw", "software-ai"] },
    { name: "VS Code", category: "Design & Engineering Tools", roles: ["multidisciplinary", "embedded-hw", "software-ai"] },
    { name: "Rapid Prototyping", category: "Design & Engineering Tools", roles: ["multidisciplinary", "embedded-hw", "robotics"] },

    // Software & AI
    { name: "Python", category: "Software & AI", roles: ["multidisciplinary", "robotics", "software-ai", "semiconductor-rf"] },
    { name: "JavaScript / HTML / CSS", category: "Software & AI", roles: ["software-ai"] },
    { name: "YOLOv8 / 3D Perception", category: "Software & AI", roles: ["multidisciplinary", "robotics", "software-ai"] },
    { name: "Node.js", category: "Software & AI", roles: ["software-ai"] },
  ],

  // ─── Projects ────────────────────────────
  // Every spec.js assigns `window.PROJECT_<id> = {...}`. Collect them in load
  // (= manifest.json) order. Nothing to edit here when you add a project.
  projects: (function () {
    const seen = new Set();
    return Object.keys(window)
      .filter((k) => k.indexOf('PROJECT_') === 0)
      .map((k) => window[k])
      .filter((p) => {
        if (!p || typeof p !== 'object' || !p.id || seen.has(p.id)) return false;
        seen.add(p.id);
        return true;
      });
  })()
};
