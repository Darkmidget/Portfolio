const PROJECT_fpga_signal_processor = {
  id: "fpga-signal-processor",
  title: "FPGA Random Number Generator & Game of Life (V1 & V2)",
  status: "completed",
  category: "Electronics",
  tier: "flagship",
  ownership: "Lead Electronics & Systems Integration Developer",
  outcome: "Native Verilog FPGA Game of Life + SSRN Preprint & GitHub Repo",
  evidence: ["Hardware Video", "Hardware", "Paper", "Code"],
  brief: {
    problem: "Seed Conway's Game of Life with high-entropy biometric randomness without bottlenecking a microcontroller over raw image transfers.",
    approach: "Evolved from V1 (FeatherWing M4 compressing fingerprints over UART to an FPGA Verilog randomizer) to V2 (fully native hardware-accelerated Verilog implementation on FPGA).",
    role: "Led electronics integration, M4 C++ firmware, bidirectional UART/SPI protocol, and Fusion 360 enclosure.",
    result: "Delivered working V1 & V2 hardware prototypes, open-sourced V2 on GitHub, and published technical write-up on SSRN."
  },
  tags: ["FPGA", "Verilog", "C++", "FeatherWing M4", "UART", "SPI", "Conway's Game of Life", "CAD"],
  thumbnail: "resources/Pictures/fpga-signal-processor/rendered.png",
  date: "2026",
  summary: "Design and implement an FPGA-based hardware random seed generator for Conway's Game of Life. V1 uses a FeatherWing M4 and C++ graphics via UART. V2 is a fully integrated hardware-accelerated Verilog implementation running natively on the FPGA.",
  featured: false,
  links: {
    github: "https://github.com/Darkmidget/PRNG_V2",
    paper: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=6818538",
    demo: "",
    other: "",
  },
  specs: {
    "Languages": "Verilog, C++, PowerShell",
    "Hardware": "FPGA Board, FeatherWing M4, TFT Display",
    "Toolchain": "Xilinx Vivado, Arduino IDE / C++, Fusion 360",
    "Interfaces": "UART, Custom SPI",
    "Status": "Completed"
  },
  resume: {
    roles: ["embedded-hw", "software-ai"],
    org: "SUTD Digital Systems — FPGA Signal Processor",
    roleTitle: "FPGA & Embedded Developer",
    period: "2026",
    bullets: [
      {
        lead: "Verilog Hardware Acceleration",
        text: "Designed and implemented an FPGA-based hardware random seed generator and native Verilog Conway's Game of Life (V2), evolving from a FeatherWing M4 + C++ UART/SPI prototype (V1) in Xilinx Vivado.",
        roles: ["embedded-hw", "software-ai"]
      }
    ]
  },
  contentFile: "src/data/projects/fpga-signal-processor/content.md"
};
if (typeof window !== 'undefined') window.PROJECT_fpga_signal_processor = PROJECT_fpga_signal_processor;
