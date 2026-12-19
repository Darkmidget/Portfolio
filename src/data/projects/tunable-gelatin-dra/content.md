## Project: The 900 MHz "Jelly" Antenna
This project, developed for the **Electromagnetic Waves** module, built a biocompatible, bendable and biodegradable antenna module for real-time health monitoring, aimed at wound-care patches.

![Jelly Antenna Poster - Project Overview](resources/Pictures/gelatin-dra/poster.jpg)

The goal was to use sustainable materials to make a **Dielectric Resonator Antenna (DRA)** practical enough to replace metallic ones in wearables.

---

## Phase 1: Material Fabrication & Dielectric Tuning
Water has a naturally high dielectric constant ($\epsilon_r \approx 80$). The material work was to lock that in: freeze it into a stable hydrogel (gelatin) matrix and tune it to a target value.

### Adjusting the Water-to-Impurity Ratio
The primary scientific question was: *How do we shift the dielectric constant to hit a specific 900 MHz resonance?* 

By starting with high-purity water and then **adjusting the ratio of impurities (gelatin and additives)**, we tuned the material to a stable dielectric constant of **$\kappa \approx 67$**, which balanced miniaturisation against radiation efficiency.

![Hydrogel Material Samples & Fabrication](resources/Pictures/gelatin-dra/fabrication.jpg)

---

## Phase 2: Prototype 1 - Proving the Concept
**Prototype 1** tested feasibility: whether a hydrogel block actually resonates at 900 MHz. A simple feed mechanism excited the resonant mode.

![Prototype 1 - The First Hardware Build](resources/Pictures/gelatin-dra/prototype_1_image.jpg)

### Testing & Initial Results
We measured the prototype with a Vector Network Analyzer (VNA) and confirmed resonance in the 900 MHz band. The signal was noisy, but a clear return-loss dip showed the hydrogel resonator works.

<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
  <div style="text-align: center;">
    ![Prototype 1 Measurement Setup](resources/Pictures/gelatin-dra/prototype_1_resonance_test.jpg)
    <p><small>Measurement setup</small></p>
  </div>
  <div style="text-align: center;">
    ![Prototype 1 S11 Results](resources/Pictures/gelatin-dra/prototype_1_resonance_900mhz.jpg)
    <p><small>Initial S11 plot</small></p>
  </div>
</div>

---

## Phase 3: Digital Twin - CST Simulation & Optimization
To shrink the block toward a wearable patch, we built a "digital twin" in **CST Studio Suite** and optimised the geometry and feed placement.

### Parameter Sweeps & Size Reduction
Parameter sweeps over substrate size and DRA length cut the antenna size by **75%** against our first iteration.

![CST Studio Parameter Sweep Logic](resources/Pictures/gelatin-dra/parameter_sweep_substrate_size.jpg)
![CST 3D Modeling & Theoretical Output](resources/Pictures/gelatin-dra/theoretical_sim_output.jpg)

Simulating the **electric field (E-field) distribution** confirmed the energy is focused inside the gelatin resonator, which is what sets gain and efficiency.

![3D Simulation Model of Optimized Prototype](resources/Pictures/gelatin-dra/prototype_2_cst_sim.jpg)

---

## Phase 4: Prototype 2 - The Final Build
**Prototype 2** applied the simulation results: a compact, durable modular antenna.

![Prototype 2 - Refined Miniaturized Device](resources/Pictures/gelatin-dra/prototype_2_image.jpg)

### Performance Analysis
Beyond resonance, we ran a **dielectric loss analysis** to check the antenna holds efficiency when bent or exposed to moisture.

![Dielectric Loss & Impedance Analysis](resources/Pictures/gelatin-dra/prototype_2_loss_analysis.jpg)

### Final Results
Measurements on the final prototype matched the simulated design closely.

- **Return Loss ($S_{11}$)**: **-20.74 dB at 900 MHz**.
- **Gain & Pattern**: **1.929 dBi** with an omnidirectional far-field pattern.
- **Bandwidth**: **63 MHz** (wide enough for IoT data transmission).

<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
  <div style="text-align: center;">
    ![Prototype 2 Far-Field Pattern](resources/Pictures/gelatin-dra/prototype_2_far_field_sim.jpg)
    <p><small>Radiation pattern</small></p>
  </div>
  <div style="text-align: center;">
    ![Final Verified Resonance Plot](resources/Pictures/gelatin-dra/prototype_2_resonance_900mhz_noise.jpg)
    <p><small>Final verified resonance</small></p>
  </div>
</div>

---

## Final Reflections: What We Learned
Two takeaways from this project for the **Electromagnetic Waves** module:

- **Material tunability is a design parameter.** Adjusting water-to-gelatin ratios shifts resonance without changing the antenna's geometry, which is useful when size and biocompatibility are fixed.
- **Simulation guided fabrication.** The CST digital twin did the geometry optimisation, so each hardware build tested one question instead of many.