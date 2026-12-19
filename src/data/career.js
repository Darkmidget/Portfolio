/* ========================================
   CAREER DATA - career.js
   ========================================
   Single Source of Truth for education, work experience,
   leadership, awards, and role-tailored profile summaries.
   Loaded by resume.html and tools/build-resume-context.js.
   ======================================== */

const CAREER_DATA = {
  contact: {
    fullName: "HO YONG ZHAN VINCENT",
    displayName: "Vincent Ho",
    email: "vincentho322001@gmail.com",
    linkedin: "www.linkedin.com/in/vincent-yzho",
    linkedinUrl: "https://linkedin.com/in/vincent-yzho",
    portfolio: "darkmidget.github.io/Portfolio/",
    portfolioUrl: "https://darkmidget.github.io/Portfolio/",
    github: "github.com/Darkmidget",
    githubUrl: "https://github.com/Darkmidget",
    location: "Singapore",
    phone: "" // Keep empty in git; override via Secrets/resume-private.json or resume.html localStorage
  },

  profiles: {
    multidisciplinary: {
      headline: "Multidisciplinary Engineer",
      summary: "Multidisciplinary Engineer specializing in embedded systems, CAD, electronics and robotics. Driven by a minimalist design philosophy that favors low-infrastructure, high-reliability architectures. Experienced in hardware-software co-design and rapid prototyping."
    },
    robotics: {
      headline: "Robotics & Autonomy Engineer",
      summary: "Robotics & Autonomy Engineer experienced in ROS 2 Humble, Nav2, BehaviorTree.CPP, MPPI control, and Gazebo/MuJoCo simulation. Proven track record shipping full autonomy stacks on resource-constrained onboard compute and leading university robotics teams."
    },
    "embedded-hw": {
      headline: "Embedded Systems & Hardware Engineer",
      summary: "Embedded Systems & Hardware Engineer skilled in FPGA/Verilog, power electronics, discrete analog design, PCB layout, and edge AI integration. Focused on deterministic, low-infrastructure hardware-software co-design from LTSpice simulation to physical prototypes."
    },
    "semiconductor-rf": {
      headline: "Semiconductor & RF Engineer",
      summary: "Engineering Product Development undergraduate with hands-on experience in 4H-SiC VDMOS TCAD simulation (Silvaco Atlas/DeckBuild), plasma etch virtual metrology (APC), and biocompatible dielectric resonator antenna design (CST Studio Suite)."
    },
    "software-ai": {
      headline: "Software & AI Systems Engineer",
      summary: "Systems-minded Software & AI Engineer experienced in C++, Python, ROS 2, YOLOv8 edge perception, and full-stack web tooling. Focused on reliable, low-overhead architectures that bridge real-time hardware and clean user interfaces."
    }
  },

  education: [
    {
      id: "sutd",
      institution: "Singapore University of Technology and Design (SUTD)",
      degree: "Engineering Product Development",
      location: "Singapore",
      period: "Sep 23 - Present",
      bullets: ["GPA: 3.83 / 5.0"],
      includeByDefault: true,
      roles: ["all"]
    },
    {
      id: "sp",
      institution: "Singapore Polytechnic",
      degree: "Diploma in Engineering with Business",
      location: "Singapore",
      period: "Apr 18 - Apr 21",
      bullets: [
        "GPA: 3.78 / 4.0",
        "Engineering Academy Singapore Polytechnic"
      ],
      includeByDefault: true,
      roles: ["all"]
    },
    {
      id: "huayi",
      institution: "Hua Yi Secondary School",
      degree: "General Certificate of Education",
      location: "Singapore",
      period: "Jan 14 - Dec 17",
      bullets: [],
      includeByDefault: false,
      roles: ["multidisciplinary"]
    }
  ],

  experience: [
    {
      id: "griffin-labs",
      company: "Griffin Labs",
      role: "Robotics R&D Intern",
      location: "Singapore",
      period: "Sept 25 - Jan 26",
      projectId: "toilet-cleaning-robot",
      roles: ["multidisciplinary", "robotics", "embedded-hw", "software-ai"],
      bullets: [
        {
          lead: "Autonomous Navigation & Path Planning",
          text: "Optimized a ROS2 Humble navigation stack using MPPI, achieving high-speed trajectory tracking and dynamic obstacle avoidance in complex environments.",
          roles: ["multidisciplinary", "robotics", "software-ai"]
        },
        {
          lead: "Intelligent Autonomy",
          text: "Architected decision-making logic using Behavior Trees (Groot2/PyTrees) and implemented Frontier Exploration for autonomous mapping of unknown spaces.",
          roles: ["multidisciplinary", "robotics", "software-ai"]
        },
        {
          lead: "Simulation",
          text: "Developed a Gazebo-based digital twin to validate kinematics and sensor fusion, streamlining the transition from simulation to hardware.",
          roles: ["multidisciplinary", "robotics", "embedded-hw"]
        },
        {
          lead: "3D Perception",
          text: "Engineered computer vision pipelines for 3D object identification and landmark-based self-alignment to ensure high-precision task execution.",
          roles: ["multidisciplinary", "robotics", "software-ai"]
        }
      ]
    }
  ],

  leadership: [
    {
      id: "soar-vp",
      organization: "SUTD Organisation of Autonomous Robotics (SOAR)",
      role: "Vice-President",
      location: "Singapore",
      period: "Dec 23 - Mar 25",
      projectId: "sand-e-beach-cleaning-robot",
      roles: ["all"],
      bullets: [
        {
          lead: "",
          text: "Oversaw strategic project pipelines and club operations, ensuring technical developments and community events met rigorous institutional standards.",
          roles: ["all"]
        },
        {
          lead: "",
          text: "Delivered a public technical presentation at RoboSG 2025, detailing the development of the \"SAND-E\" robot platform and mapping the strategic roadmap for robotics at SUTD.",
          roles: ["all"]
        }
      ]
    }
  ],

  awards: [
    {
      category: "Technical Excellence",
      items: [
        {
          text: "Best Prototype Award (SUTD 30.007 Module), 2025",
          year: "2025",
          projectId: "firefighter-display",
          roles: ["all"]
        }
      ]
    },
    {
      category: "National Robotics Competition 2024 (NRC)",
      items: [
        {
          text: "1st Place (SMORPHI PILOT) & 1st Place (SMORPHI AUTONOMOUS)",
          year: "2024",
          projectId: "national-robotics-competition-2024",
          roles: ["multidisciplinary", "robotics", "embedded-hw"]
        }
      ]
    },
    {
      category: "Institutional Honors",
      items: [
        {
          text: "SUTD Sustainability Spirit Award (2025) | SUTD Laurel Award (2025) | SUTD Outstanding Student Organisation Award (2025)",
          year: "2025",
          roles: ["all"]
        }
      ]
    },
    {
      category: "Design & Innovation",
      items: [
        {
          text: "Finalist, IKEA Young Designer Award (2019)",
          year: "2019",
          roles: ["multidisciplinary", "embedded-hw"]
        }
      ]
    },
    {
      category: "Global Exposure",
      items: [
        {
          text: "Freshmore Asian Cross-curricular Trips (FACT) Program (SUTD x UNAIR, 2025)",
          year: "2025",
          roles: ["multidisciplinary"]
        },
        {
          text: "International Capstone Design Program (Global CDP, 2018 – 2019)",
          year: "2019",
          roles: ["multidisciplinary"]
        },
        {
          text: "Learning Express Program (2019)",
          year: "2019",
          roles: ["multidisciplinary"]
        }
      ]
    }
  ]
};

if (typeof window !== 'undefined') window.CAREER_DATA = CAREER_DATA;
if (typeof module !== 'undefined') module.exports = CAREER_DATA;
