const PROJECT_semi_tech_zoomers_2026 = {
  id: "semi-tech-zoomers-2026",
  title: "SEMI TECH Zoomers Bootcamp 2.0: Hybrid Optical-Digital AI Inference",
  status: "completed",
  category: "Semiconductor",
  tier: "standard",
  roles: ["semiconductor-rf", "software-ai"],
  ownership: "Team Member, Group 8 (SUTD)",
  outcome: "Completed SUTD cleanroom training, SSMC and Siltronic fab visits, and a hybrid Meta-ONN inference pitch",
  evidence: ["Cleanroom Lab", "Slides"],
  brief: {
    problem: "AI compute is shifting to inference, where loading static model weights from HBM consumes more energy than arithmetic and crowds out multi-user batching.",
    approach: "Proposed offloading read-only linear and MoE FFN projections to a passive metasurface optical neural network while keeping dynamic state on GPUs.",
    role: "Co-developed the optical-digital architecture split, grounded feasibility constraints in Skalli and Brunner (2026), and co-presented the 10-minute pitch.",
    result: "Completed the 4-day immersion and pitched a DeepSeek-V4.1-Flash optical-digital split to judges from KLA, SUTD, SEMI, and SGN."
  },
  tags: ["Semiconductor", "Optical Neural Networks", "Cleanroom", "AI Inference", "Wafer Fab", "Photonics"],
  thumbnail: "resources/Pictures/semi-tech-zoomers-2026/group8-team.jpg",
  date: "2026",
  summary: "4-day SEMI semiconductor bootcamp covering SUTD cleanroom labs, SSMC and Siltronic fab tours, and a hybrid optical-digital AI inference proposal.",
  featured: false,
  links: {
    github: "",
    demo: "",
    other: ""
  },
  specs: {
    "Program": "SEMI TECH Zoomers Bootcamp 2.0 (SEMI SEA, SGN, SUTD, A*STAR)",
    "Dates": "22 to 25 September 2026 (4 days)",
    "Team": "Group 8, 5 SUTD students (8 regional teams)",
    "Facilities Visited": "SUTD Cleanroom, SSMC 8-inch fab, Siltronic 200/300 mm wafer plant",
    "Proposed Split": "Passive Meta-ONN (static linear/FFN) + GPU (KV cache, routing, nonlinearities)",
    "Reference Efficiency": "241 TOPS/W pure Meta-ONN (Luo et al.) vs. 9.14 TOPS/W H100 PCIe"
  },
  resume: {
    roles: ["semiconductor-rf", "software-ai"],
    org: "SEMI TECH Zoomers Bootcamp 2.0",
    roleTitle: "Participant, Group 8",
    period: "Sep 2026",
    bullets: [
      {
        lead: "Cleanroom and Fab Immersion",
        text: "Completed hands-on front-end cleanroom training at SUTD and technical facility tours of SSMC (8-inch specialty foundry) and Siltronic (200/300 mm wafer plant).",
        roles: ["semiconductor-rf"]
      },
      {
        lead: "Sustainable AI Architecture Proposal",
        text: "Co-developed a hybrid optical-digital AI inference proposal offloading static linear projections to metasurface optics while keeping dynamic KV cache and routing on GPUs, pitched to KLA, SUTD, and SEMI judges.",
        roles: ["semiconductor-rf", "software-ai"]
      }
    ]
  },
  contentFile: "src/data/projects/semi-tech-zoomers-2026/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_semi_tech_zoomers_2026 = PROJECT_semi_tech_zoomers_2026;
