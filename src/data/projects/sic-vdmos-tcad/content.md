## Project Context & Overview

This project was conducted as part of the **Netherlands-Southeast Asia Semiconductor Talent Programme 2026** (2nd Edition: *Building Semiconductor Talent Capabilities for Southeast Asia's Advanced Manufacturing Sector*) held across Kuala Lumpur and Penang, Malaysia (August 3–14, 2026).

Working in a multinational technical team (Group 05), we utilized industry-standard **Silvaco TCAD (Atlas / DeckBuild / TonyPlot)** to simulate, analyze, and optimize a high-voltage **Silicon Carbide Vertical Double-Diffused MOSFET (4H-SiC VDMOS)**. The primary objective was to investigate the microscopic device physics and electrical trade-offs when tuning structural and doping parameters—specifically tailoring the **P-body epitaxial doping concentration** to enhance switching performance without degrading high-voltage blocking capability.

| 2D Net Doping Profile (/cm³) | Device Material Composition & Electrodes |
| :---: | :---: |
| ![2D Net Doping Profile](resources/Pictures/sic-vdmos-tcad/net_doping_profile.png) | ![Material Layers Structure](resources/Pictures/sic-vdmos-tcad/material_layers_structure.png) |
| *Net doping distribution showing Gate, Source, Drain, and P-well/N-drift regions* | *Layer definition: Aluminum contacts, Polysilicon gate, 4H-SiC substrate, and SiO₂ gate dielectric* |

---

## Technical Motivation: Why SiC VDMOS?

Silicon Carbide (SiC) is a wide-bandgap (WBG) semiconductor material offering significant advantages over conventional Silicon (Si) for high-power, high-frequency, and harsh-environment applications:
- **10× Higher Critical Breakdown Field (E_c ≈ 3 MV/cm):** Allows much thinner and more heavily doped drift regions, drastically lowering specific on-resistance (R_on,sp).
- **3× Higher Thermal Conductivity:** Enables superior thermal dissipation, higher operating junction temperatures, and simplified cooling systems.
- **Lower Switching Losses & Higher Operating Frequency:** Facilitates smaller passive components in power converters.

The **VDMOS (Vertical DMOS)** architecture is a proven planar-gate power device topology consisting of source regions, P-wells, a gate electrode, JFET region, N-drift layer, and drain substrate.

## Key engineering decisions & trade-offs

> [!DECISION]
> **P-body epi doping reduction ($5\times 10^{16} \rightarrow 3\times 10^{16}\text{ cm}^{-3}$):** Lowering P-body doping reduces the built-in potential and conduction band barrier (2.72 eV → 2.70 eV) to achieve earlier channel inversion ($V_{th}$ −7.20%, $R_{DS(on)}$ −0.41%), while verifying via Silvaco Atlas that punch-through does not degrade the ~1.85 kV breakdown voltage (0.05% change).

---

## Baseline Device Structure & Parameter Extraction

Before implementing modifications, a calibrated baseline 4H-SiC VDMOS structure was synthesized in **Silvaco DeckBuild / Atlas**. The internal geometric boundaries and electrical parameters were rigorously verified via 1D cutline extraction in **TonyPlot**:

### 1. Geometric Boundary Verification
- **Channel Length (L_ch):** 0.213 µm — extracted across the lateral inversion region between the N⁺ source edge and the P-well / drift junction under the gate oxide.
- **P-Well Junction Depth (X_j):** 1.843 µm — measured vertically from the SiC/oxide interface to the metallurgical P-well / N-drift junction.
- **JFET Region Width (W_JFET):** 0.840 µm total (0.420 µm half-cell symmetry) — separating adjacent P-wells to balance JFET resistance against peak electric field stress.

### 2. Baseline Electrical Characteristics
- **Threshold Voltage (V_th):** 3.830 V (extracted at nominal drain bias from I_D - V_GS transfer curve)
- **On-Resistance (R_DS(on)):** 64.109 mΩ (calculated at V_DS / I_D = 0.769309 V / 12 A)
- **Breakdown Voltage (BV_dss):** 1853.487 V (~1.85 kV)

---

## Parametric Modification & Device Physics Investigation

### Optimization Strategy: P-Body Epi Doping Reduction
To evaluate the impact of doping concentration on carrier transport, inversion layer formation, and field distribution, the **P-body epi doping** was modified:

**P-Body Doping Concentration N_A:** 5 × 10¹⁶ cm⁻³ → 3 × 10¹⁶ cm⁻³

```
==========================================================================
                 DOPING VARIATION & DEVICE PHYSICS HYPOTHESIS
==========================================================================
 1. Lower Body Doping (NA)  ──>  Decreased Built-in Potential (Vbi)
                            ──>  Reduced Conduction Band Energy Barrier (Ec)
                            ──>  Earlier Channel Inversion (Lower Vth)
 2. Inversion Resistance   ──>  Higher Carrier Density in Channel at same VGS
                            ──>  Decreased R_channel & R_DS(on)
 3. Trade-off Risk Check    ──>  Evaluate Punch-Through & BVdss Degradation
==========================================================================
```

| Silvaco TCAD Workflow & Physics Methodology | DeckBuild Code & Parameter Definition |
| :---: | :---: |
| ![Silvaco TCAD Simulation Flowchart](resources/Pictures/sic-vdmos-tcad/simulation_flowchart.png) | ![Silvaco DeckBuild Code & Simulation Environment](resources/Pictures/sic-vdmos-tcad/deckbuild_structure.png) |
| *Silvaco Atlas TCAD simulation methodology flowchart* | *DeckBuild script setup defining 4H-SiC material parameters & meshes* |

---

## Simulation Results & Comparative Analysis

By executing identical bias meshes and physics models (including Selberherr impact ionization, Lombardi mobility models, and incomplete dopant ionization) in Silvaco Atlas, the baseline and modified devices were evaluated:

### 1. Geometric Stability Checks: Channel Length Verification (L_ch = 0.213 µm)
As expected, altering the background epi doping did not alter the physical diffusion geometry:
- **Channel Length:** 0.213 µm → 0.213 µm (0.00% difference)
- **P-Well Depth:** 1.843 µm → 1.843 µm (0.00% difference)
- **JFET Width:** 0.840 µm → 0.840 µm (0.00% difference)

#### 2D Structure Ruler Measurement:
| Baseline Structure (L_ch = 0.213 µm) | Modified Structure (L_ch = 0.213 µm) |
| :---: | :---: |
| ![Baseline 2D Ruler](resources/Pictures/sic-vdmos-tcad/channel_length_2d_baseline.png) | ![Modified 2D Ruler](resources/Pictures/sic-vdmos-tcad/channel_length_2d_modified.png) |
| *2D Ruler measurement on baseline mesh: ΔY = 0.213099 µm* | *2D Ruler measurement on modified mesh: ΔY = 0.213113 µm* |

#### 1D Cutline Doping Profile:
| Baseline Cutline (0.213 µm) | Modified Cutline (0.213 µm) |
| :---: | :---: |
| ![Baseline Cutline](resources/Pictures/sic-vdmos-tcad/channel_length_cutline_baseline.png) | ![Modified Cutline](resources/Pictures/sic-vdmos-tcad/channel_length_cutline_modified.png) |
| *Net doping cutline across the inversion channel (L_ch = 0.213 µm)* | *Modified structure channel length verified invariant (L_ch = 0.213 µm)* |

---

### 2. Geometric Stability Checks: P-Well Depth Verification (X_j = 1.843 µm)

The vertical metallurgical junction depth of the P-well into the N-drift region was verified across both structures to ensure consistent space-charge expansion and breakdown capability:

#### 2D Structure Ruler Measurement:
| Baseline Structure (X_j = 1.843 µm) | Modified Structure (X_j = 1.843 µm) |
| :---: | :---: |
| ![Baseline P-Well Depth Ruler](resources/Pictures/sic-vdmos-tcad/pwell_depth_2d_baseline.png) | ![Modified P-Well Depth Ruler](resources/Pictures/sic-vdmos-tcad/pwell_depth_2d_modified.png) |
| *2D Ruler measurement on baseline P-well: Length = 1.843 µm* | *2D Ruler measurement on modified P-well: Length = 1.84298 µm* |

#### 1D Cutline Doping Profile:
| Baseline Cutline (1.843 µm) | Modified Cutline (1.843 µm) |
| :---: | :---: |
| ![Baseline P-Well Depth Cutline](resources/Pictures/sic-vdmos-tcad/pwell_depth_cutline_baseline.png) | ![Modified P-Well Depth Cutline](resources/Pictures/sic-vdmos-tcad/pwell_depth_cutline_modified.png) |
| *Vertical 1D cutline from surface to P-well / N-drift junction (X_j = 1.843 µm)* | *Modified structure P-well depth confirmed identical (X_j = 1.843 µm)* |

---

### 3. Geometric Stability Checks: JFET Region Width Verification (W_JFET = 0.840 µm)

The full JFET region width between the adjacent P-wells is defined as:
**Full JFET Region Width = Half-Cell JFET Width × 2 = 0.42 µm × 2 = 0.840 µm**

#### 2D Structure Ruler Measurement:
| Baseline Structure (0.42 µm) | Modified Structure (0.42 µm) |
| :---: | :---: |
| ![Baseline JFET Width Ruler](resources/Pictures/sic-vdmos-tcad/jfet_width_2d_baseline.png) | ![Modified JFET Width Ruler](resources/Pictures/sic-vdmos-tcad/jfet_width_2d_modified.png) |
| *2D Ruler measurement on baseline JFET gap: Length = 0.42 µm (ΔX = -0.42)* | *2D Ruler measurement on modified JFET gap: Length = 0.42 µm (ΔX = -0.42)* |

#### 1D Cutline Doping Profile:
| Baseline Cutline (0.42 µm) | Modified Cutline (0.42 µm) |
| :---: | :---: |
| ![Baseline JFET Width Cutline](resources/Pictures/sic-vdmos-tcad/jfet_width_cutline_baseline.png) | ![Modified JFET Width Cutline](resources/Pictures/sic-vdmos-tcad/jfet_width_cutline_modified.png) |
| *1D lateral cutline across the half-cell JFET region (0.42 µm to P-well edge)* | *Modified structure JFET region width confirmed invariant (0.42 µm)* |

---

### 4. Threshold Voltage (V_th) & Energy Band Analysis

The transfer characteristics (I_D - V_GS) demonstrate that reducing the P-body doping shifts the conduction band barrier downward:
- **Conduction Band Energy Barrier (E_c):** Decreased from **2.72 eV** (2.726 eV) to **2.70 eV** (2.707 eV).
- **Threshold Voltage (V_th):** Shifted from **3.830 V** down to **3.564 V** — an improvement / reduction of **7.20%**.

This lower threshold voltage makes the power MOSFET significantly easier to drive with standard gate-driver ICs (e.g., 15V / 0V or 18V / -3V rails) and reduces switching dead-time delays.

#### Transfer Characteristics & V_th Extraction (I_D - V_GS):
| Baseline Structure (V_th = 3.830 V) | Modified Structure (V_th = 3.564 V) |
| :---: | :---: |
| ![Baseline Vth Curve](resources/Pictures/sic-vdmos-tcad/vth_curve_baseline.png) | ![Modified Vth Curve](resources/Pictures/sic-vdmos-tcad/vth_curve_modified.png) |
| *Baseline V_th = 3.8301 V extracted via Silvaco Victory Visual log* | *Modified V_th = 3.5637 V showing a 7.20% reduction* |

#### Conduction Band Energy Profile (E_c Barrier):
| Baseline Structure (E_c = 2.72 eV) | Modified Structure (E_c = 2.70 eV) |
| :---: | :---: |
| ![Baseline Band Diagram](resources/Pictures/sic-vdmos-tcad/band_diagram_baseline.png) | ![Modified Band Diagram](resources/Pictures/sic-vdmos-tcad/band_diagram_modified.png) |
| *Baseline peak conduction barrier: E_c = 2.726 eV* | *Modified peak conduction barrier: E_c = 2.707 eV (2.7 eV)* |

---

### 5. On-Resistance (R_DS(on)) & Conduction Performance

At identical on-state gate drive conditions (V_GS = 18 V, I_D = 12 A):
- **Baseline:** V_DS / I_D = 0.769309 V / 12 A = 64.1091 mΩ
- **Modified:** V_DS / I_D = 0.766179 V / 12 A = 63.8482 mΩ
- **Reduction:** **0.41% decrease in total on-resistance (64.109 mΩ → 63.848 mΩ)**, yielding lower static conduction losses (P_cond = I_RMS² · R_DS(on)) during continuous high-power operation.

#### On-Resistance & Output Extraction (V_DS vs V_GS @ I_D = 12 A):
| Baseline Structure (R_DS(on) = 64.109 mΩ) | Modified Structure (R_DS(on) = 63.848 mΩ) |
| :---: | :---: |
| ![Baseline Ron Curve](resources/Pictures/sic-vdmos-tcad/ron_curve_baseline.png) | ![Modified Ron Curve](resources/Pictures/sic-vdmos-tcad/ron_curve_modified.png) |
| *Baseline R_DS(on) = 64.1091 mΩ (V_DS = 0.7693 V)* | *Modified R_DS(on) = 63.8482 mΩ (V_DS = 0.7662 V)* |

---

### 6. Breakdown Voltage (BV_dss) & High-Voltage Blocking Capability

A critical concern when decreasing P-well doping in power MOSFETs is premature space-charge punch-through or peak electric field crowding near the oxide corner. Off-state breakdown simulation was conducted up to 2 kV:
- **Baseline BV_dss:** 1853.487 V (1.8535 kV)
- **Modified BV_dss:** 1852.633 V (1.8526 kV)
- **Degradation:** **Only 0.854 V (0.05%)**, effectively preserving the full ≈ 1.85 kV blocking capacity and avalanche immunity.

#### High-Voltage Blocking Characteristics (I_D vs V_DS Off-State):
| Baseline Structure (BV_dss = 1853.487 V) | Modified Structure (BV_dss = 1852.633 V) |
| :---: | :---: |
| ![Baseline BV Curve](resources/Pictures/sic-vdmos-tcad/breakdown_voltage_baseline.png) | ![Modified BV Curve](resources/Pictures/sic-vdmos-tcad/breakdown_voltage_modified.png) |
| *Baseline avalanche breakdown: BV_dss = 1853.487 V* | *Modified avalanche breakdown: BV_dss = 1852.633 V (Δ ≈ 0.05%)* |

---

## Summary Comparison Matrix

![SiC VDMOS Comparison Table](resources/Pictures/sic-vdmos-tcad/comparison_table.png)

| Device Parameter | Baseline Structure (5×10¹⁶ cm⁻³) | Modified Structure (3×10¹⁶ cm⁻³) | Percentage Difference | Impact / Assessment |
| :--- | :---: | :---: | :---: | :--- |
| **Channel Length (L_ch)** | 0.213 µm | 0.213 µm | ~0% | Geometry preserved |
| **P-Well Depth (X_j)** | 1.843 µm | 1.843 µm | ~0% | Thermal budget unchanged |
| **JFET Region Width** | 0.840 µm | 0.840 µm | ~0% | Cell pitch unchanged |
| **Conduction Band Edge (E_c)** | 2.72 eV | 2.70 eV | -0.74% | Lower carrier injection barrier |
| **Threshold Voltage (V_th)** | **3.830 V** | **3.564 V** | **-7.20%** | **Significant drive-loss reduction** |
| **On-Resistance (R_DS(on))** | **64.109 mΩ** | **63.848 mΩ** | **-0.41%** | **Enhanced current conduction** |
| **Breakdown Voltage (BV_dss)** | **1853.487 V** | **1852.633 V** | **-0.05%** | **Zero practical degradation in 1.85 kV rating** |

---

## Device Engineering Trade-Offs & Key Takeaways

```
========================================================================================
                          PHYSICS TRADE-OFF & SENSITIVITY
========================================================================================
  [ P-Body Epi Doping Reduction: 5e16 -> 3e16 cm⁻³ ]
       │
       ├──> Reduced Built-in Potential (Vbi)
       │       │
       │       ├──> Conduction Band Barrier Lowers: 2.72 eV -> 2.70 eV
       │       │       └──> Threshold Voltage (V_th) Drops 7.20% (3.830V -> 3.564V)
       │       │               └──> Lower Gate Drive Loss & Faster Turn-On
       │       │
       │       └──> Higher Inversion Channel Carrier Density at same V_GS
       │               └──> On-Resistance (R_DS(on)) Drops 0.41% (64.109 -> 63.848 mΩ)
       │
       └──> Slight Space-Charge Region Widening (Punch-Through Risk Evaluation)
               └──> BV_dss: 1853.487 V -> 1852.633 V (Only 0.05% change)
               └──> Robust 1.85 kV High-Voltage Blocking Preserved!
========================================================================================
```

### Engineering Insights
1. **Drive Efficiency vs. Blocking Reliability:** Lowering the P-body doping from 5×10¹⁶ to 3×10¹⁶ cm⁻³ yields an optimal sweet spot for 1.85 kV class devices. It provides a noticeable 7.20% drop in threshold voltage and lower on-state resistance without risking punch-through breakdown.
2. **Parasitic BJT & Latch-Up Mitigation:** While lower body doping reduces V_th, care must be taken in power MOSFET layout to maintain sufficient P-plus body contact doping to prevent turn-on of the parasitic NPN bipolar transistor (N⁺ source - P-body - N⁻ drift) during high dV/dt switching transients.

---

## Target Industry Applications

With a verified breakdown rating exceeding 1.85 kV and optimized conduction characteristics, this SiC VDMOS design is tailored for high-efficiency power electronics:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     TARGET INDUSTRIAL DEPLOYMENTS                       │
├─────────────────────────────────────────────────────────────────────────┤
│ ⚡ Switch-Mode Power Supplies (SMPS):                                    │
│    • High-voltage DC-DC telecom converters & industrial power systems   │
│ 🚗 Electric Vehicles (EV) & Fast Charging:                              │
│    • 800V+ EV traction inverters, on-board chargers (OBC), and BMS       │
│ ☀️ Renewable Energy Systems:                                            │
│    • High-voltage utility-scale solar string inverters & BESS converters│
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Team & Program Acknowledgments

![Group 05 Team Photo - Netherlands-Southeast Asia Semiconductor Talent Programme 2026](resources/Pictures/sic-vdmos-tcad/grp_photo.jpeg)

- **Programme:** Netherlands-Southeast Asia Semiconductor Talent Programme 2026 (2nd Edition)
- **Organizers / Sponsors:** Malaysian & Netherlands Semiconductor Industry Consortia & Academic Partners (August 2026, KL & Penang, Malaysia)
- **Technical Group 05 Collaborators:**
  - **Vincent Ho Yong Zhan** (Singapore University of Technology & Design, Singapore)
  - **Nor Farzana binti Abdul Salim** (Universiti Putra Malaysia, Malaysia)
  - **Dianne Rose Nava** (Colegio de Muntinlupa, Philippines)
  - **Filbert Garciano** (Institut Teknologi Bandung, Indonesia)
  - **Gan Jay Li** (Universiti Sains Malaysia, Malaysia)
  - **Neil Ivan Abaquita** (Mapua Malayan Colleges Laguna, Philippines)
