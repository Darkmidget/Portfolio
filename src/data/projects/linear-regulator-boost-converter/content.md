## Project Overview & Software Stack

The primary objective of this project was to design, simulate, and physically manufacture a high-current, dual-rail discrete linear voltage regulator. Rather than using off-the-shelf integrated regulator ICs, this project was built from discrete components to deeply explore power control theories, thermodynamic limits, and robust safety mechanisms. 

All circuit logic, transient analysis, and thermal modeling were extensively simulated using **LTSpice** before committing to physical PCB manufacturing. This software-first approach ensured that the theoretical models were sound before we tackled the physical thermodynamic realities.

## Core Design Specifications

The system is engineered to support two critical voltage rails, managing a theoretical continuous draw of **13A** per rail.

| Parameter | 10V Rail Specification | 5V Rail Specification |
| :--- | :--- | :--- |
| **Input Voltage (V<sub>in</sub>)** | 12 V | 6 V |
| **Output Voltage (V<sub>out</sub>)** | 10 V | 5 V |
| **Maximum Current (I<sub>max</sub>)** | 13 A | 13 A |
| **Reference Voltage (V<sub>ref</sub>)** | 5.8 V | 2.495 V |

Handling this much power safely with a linear topology (P<sub>dissipated</sub> = (V<sub>in</sub> - V<sub>out</sub>) × I<sub>load</sub>) drove every choice in component selection, control logic and PCB layout.

## Architecture & Component Selection

Designing a discrete regulator requires carefully chosen components that form a negative feedback loop to stabilize the output voltage.

### The Core Components
- **Error Amplifier:** An operational amplifier acts as the brain. It continuously compares the feedback voltage (from the load) against a highly stable reference.
- **Voltage Reference:** A **TL431** adjustable shunt regulator was selected to provide a precise, temperature-stable comparison level (5.8V and 2.495V).
- **Pass Transistor:** In the final iteration, a heavy-duty **PMOS Transistor (IRF4905S)** was chosen as the series regulating element to handle the massive current.

## Key engineering decisions & adaptations

> [!PIVOT]
> **NMOS → PMOS + Bang-Bang Hysteresis:** Iteration 1's high-side NMOS required bootstrap/charge-pump gate drive above 12V. Switching to a PMOS pass element simplified gate drive, and replacing linear PID with a bang-bang hysteresis loop guaranteed unconditional stability under varying loads.

| Design Challenge | Trade-off | Resolution |
|---|---|---|
| High-side pass element | NMOS (lower $R_{DS(on)}$, complex gate boost) vs. PMOS | **PMOS (IRF4905S)** for simple ground-referenced gate drive and LDO capability |
| Control loop stability | Linear PID (oscillation risk) vs. Bang-Bang | **Bang-Bang hysteresis** for unconditional stability + **RC snubbers** to damp switching EMI |
| Manufacturing risk | Single-board all-in vs. staged | **Split into Iter 2A (full safety) & 2B** to isolate assembly risks |

---

## Iteration 1: The NMOS Proof of Concept

Every robust engineering project starts with functional validation. Iteration 1 utilized an **NMOS transistor** as the primary pass element to test the fundamental error-amplifier logic.

### Why NMOS? (Pros & Cons)
* **Pros:** NMOS transistors typically have lower R<sub>DS(on)</sub> (on-resistance) and are generally cheaper and faster than PMOS equivalents.
* **Cons (The Technical Hurdle):** When used as a high-side linear regulator, the load is connected to the Source (SO) pin. As the transistor turns on, the source voltage rises. To keep the transistor conducting (keeping V<sub>GS</sub> > V<sub>th</sub>), the Gate voltage must be pushed significantly *higher* than the Source. If our input is 12V and we want an output close to that, the gate would need to be driven to 15V-20V.

**Conclusion:** The NMOS logic worked in simulation, but the necessity of pushing the gate higher than the source required complex charge pumps or bootstrap capacitors. This introduces significant complexity and unacceptable points of failure for a robust power supply.

![Iteration 1 - NMOS Circuit](resources/Pictures/linear-regulator-boost-converter/1_nmos_6vto5v.png)
*Figure: LTSpice circuit drawing of the initial NMOS configuration. The schematic highlights the error amplifier and the complex gate-drive requirements, illustrating how the control circuitry struggles to provide adequate gate voltage without a secondary, higher voltage rail.*

![Iteration 1 - PCB Layout](resources/Pictures/linear-regulator-boost-converter/1_2D_pcb_4_layer.png)
![Iteration 1 - 3D View](resources/Pictures/linear-regulator-boost-converter/1_3D_pcb_4_layer.png)
*Figures: Iteration 1 PCB. This early 4-layer design proved the fundamental logic but highlighted the drive-complexity limitations.*

---

## Iteration 2: Engineering for Production (PMOS & Bang-Bang)

To resolve the NMOS gate-drive complexity, Iteration 2 completely overhauled the architecture. The pass element was switched to a **PMOS transistor**. 

### Why PMOS Over NMOS?
A **PMOS transistor** configured as a high-side switch has its source connected to the input voltage (e.g., 12V). To turn it *on*, the gate simply needs to be pulled *lower* than the source (e.g., V<sub>GS</sub> < -4V). The op-amp or comparator can easily pull the gate toward ground to turn the transistor fully on. This elegantly eliminates the need for any complex voltage boosting circuitry and fundamentally increases the reliability of the system. Additionally, PMOS allows for excellent Low Dropout (LDO) performance, as it can conduct even when the input and output voltages are very close, constrained only by R<sub>DS(on)</sub>.

### The Bang-Bang Control Topology
The most significant design evolution was abandoning traditional linear PID control in favor of a **Bang-Bang configuration** (hysteresis controller). 

* **Why Bang-Bang? (Pros & Cons)**
  * **Pros:** It is **unconditionally stable**, with no frequency compensation to tune. Traditional PID loops are prone to oscillation under varying loads; a bang-bang controller simply switches between an upper and lower threshold (fully ON or fully OFF) and cannot overshoot into instability.
  * **Cons:** The harsh ON/OFF switching generates significant high-frequency noise and Electromagnetic Interference (EMI), which can fail regulatory approval.

### Aggressive EMI Dampening for Faster Production Approval
To solve the EMI cons of the bang-bang topology, we integrated an aggressive dampening strategy. The circuit features a dense network of specifically calculated capacitors and resistors (RC snubbers). 

* **Why and How:** These components do not regulate voltage; they are there strictly to dampen the harsh switching signal edges and absorb inductive kickback. By removing parasitic oscillations and smoothing the ripple, we account for strict EMI standards. This ensures that in the future, these circuits can be easily approved by regulatory bodies (FCC/CE) and put into mass production much faster and easier.

![Iteration 2 - PMOS Circuit](resources/Pictures/linear-regulator-boost-converter/2_pmos_circuit.png)
*Figure: The revised Iteration 2 circuit drawing in LTSpice utilizing the PMOS pass element and the bang-bang control loop. Notice the simplified gate drive: the comparator can directly pull the PMOS gate low to turn it on, and the dense RC snubber networks placed around the switching nodes to mitigate EMI.*

### Transient Analysis & Simulation Outcomes
Before committing to hardware, we heavily relied on LTSpice to validate the bang-bang control loop and the effectiveness of the RC snubbers. 

![Transient Analysis](resources/Pictures/linear-regulator-boost-converter/2_circuit_sim_transient.png)
*Figure: LTSpice transient analysis of the response to dynamic load changes.*

**Simulation Insights:**
- **Startup Transient:** The simulation confirmed a smooth and controlled voltage ramp-up without dangerous overshoot that could damage sensitive loads.
- **Ripple Voltage:** Due to the bang-bang nature, some output ripple is inevitable. The simulation helped us precisely tune the hysteresis thresholds to keep the peak-to-peak ripple well within acceptable limits for both the 10V and 5V rails.
- **EMI Dampening Verification:** The RC dampening network visibly rounds off the harsh switching edges, smoothing the ripple and removing the high-frequency oscillations that would drive EMI.

---

## Final Hardware Integration: Iteration 2A & 2B

To mitigate manufacturing risks, the final physical realization of Iteration 2 was branched into two sub-iterations.

### Iteration 2A: The Flagship Design
Iteration 2A is the full integration version, featuring comprehensive safety suites:
- **Active Thermal Protection (Thermo):** Continuous temperature monitoring.
- **Amp Limiter Safety Cutoff:** A current-sense circuit that is hard-calibrated to physically cut off the circuit at approximately **30 Amps**. 
  * **Why:** If a dead-short occurs, pushing 30A+ through the board would instantly melt the traces or start a fire. The amp limiter forces the system to stop working for absolute safety.

![Iteration 2A - 2D Layout](resources/Pictures/linear-regulator-boost-converter/2A_2D_pcb_4_layer.png)
![Iteration 2A - 3D View](resources/Pictures/linear-regulator-boost-converter/2A_3D_pcb_4_layer.png)
*Figures: Iteration 2A PCB. The 2D drawing shows the dense component placement and wide polygon pours needed for the 30 A limiter and EMI snubbers; the 3D view shows the size of the power components and connectors.*

### Iteration 2B: The Backup Board
Iteration 2B is a fallback build. It omits the amp-limiter safety circuitry.
* **Why:** If the intricate amp-limiter logic failed during manufacturing or initial testing, Iteration 2B guaranteed we still had a functional, albeit less protected, power delivery system.

![Iteration 2B - 2D Layout](resources/Pictures/linear-regulator-boost-converter/2B_2D_pcb_4_layer.png)
![Iteration 2B - 3D View](resources/Pictures/linear-regulator-boost-converter/2B_3D_pcb_4_layer.png)
*Figures: The Iteration 2B backup PCB. Without the safety circuitry, routing is simpler and focused on raw power delivery.*

---

## Hardware Debugging & Rapid Recovery

Despite extensive simulation, physical manufacturing often reveals unforeseen challenges. During the assembly and testing of Iteration 2A, a critical error was identified: the **operational amplifier's inverting and non-inverting inputs were accidentally swapped** in the PCB layout.

### Diagnosis with a Logic Analyzer and Microscope
To identify why the control loop was failing to regulate, we utilized a **Logic Analyzer** to monitor the switching frequency and duty cycle of the bang-bang controller. The data showed the comparator was stuck in a permanent "OFF" state regardless of the load. 

Further inspection under a **Digital Microscope** (as seen below) allowed us to trace the fine-pitch components and confirm the pinout mismatch between the schematic and the physical footprint.

### The Last-Minute Fix: Wire Bridging
With the deadline close and no time for a PCB re-spin, we repaired the board:
1. **Trace Cutting:** The incorrect traces leading to the op-amp inputs were physically severed.
2. **Wire Bridging:** Thin enamel-coated wires bridge the correct signals to the op-amp pins, restoring the intended input polarity.

![Last-Minute Attempt](resources/Pictures/linear-regulator-boost-converter/Lastminute_wire_bidging.jpg)
*Figure: Thin wires soldered directly to the op-amp pins to bypass the swapped PCB traces.*

![Verification under Microscope](resources/Pictures/linear-regulator-boost-converter/Lastminute_wire_bidging_2.jpg)
*Figure: Checking the rework under a digital microscope to confirm no solder bridges or shorts.*

### Lessons Learned
* **Pinout Double-Checking:** Always verify the physical footprint pinout against the datasheet, especially for parts with similar packages but different internal configurations.
* **Agile Hardware Rework:** Precise bridging (or "dead-bugging") lets a team validate function even when the first PCB has errors.
* **Debugging tools:** The logic analyzer and digital microscope turned what would have been guesswork into a minutes-long check.

---

## Physical Architecture and Thermodynamics

Managing the extreme heat generated by a linear regulator at high currents dictated the entire physical form factor.

### The Circular Footprint
Cooling here is passive surface area, so the PCB is a large circular board measuring approximately **40cm by 40cm** (under the 50cm × 50cm size constraint).
* **Why:** The large copper area spreads the thermal load across the planes before components reach critical temperature.

### 4-Layer Stackup and Thermal Vias (PA Holes)
We used a 4-layer PCB stackup:
1. **Layer 1 (Top):** Component placement and critical logic routing.
2. **Layer 2 (Internal):** Dedicated common ground plane for noise reduction.
3. **Layer 3 (Internal):** Voltage Planes (5V and 6V) acting as massive internal thermal heat sinks.
4. **Layer 4 (Bottom):** High-current power traces.

* **How Heat is Handled:** Heat is generated on Layer 1 and conducted down to the internal planes and bottom layer through **thermal vias** (plated-through holes that act as vertical copper heat paths). A large heat sink attaches to the bottom of the PCB to spread this heat into the air.

---

## Experimental Results & Final Findings

Physical testing of Iteration 2A yielded critical real-world data regarding thermodynamics versus electrical capability.

### Measured Electrical Efficiency
| Parameter | 10V Rail Result | 5V Rail Result |
| :--- | :--- | :--- |
| **Measured Output** | 9.94 V | 4.80 V |
| **Voltage Error** | -0.06 V | -0.20 V |
| **Efficiency (Estimated)** | **82.6%** | **79.8%** |

### Critical Performance Outcomes & Lessons Learned

1. **Low build cost:** Careful component selection kept the total cost of the final Iteration 2 board to **$7.50 USD**.
2. **The Thermal Bottleneck:** Physical stress testing revealed a physical flaw: the PCB itself struggled to transfer heat through the Thermal Vias to the attached bottom heatsink fast enough under extreme loads. 
3. **Passive resilience:** Despite the bottleneck, the board ran continuously at **8 A** for at least **5 minutes** on passive cooling alone, with no components damaged.
4. **Headroom to 30 A:** Transient and thermal simulations indicate the circuitry can reach its **30 A cutoff limit** once the thermal bottleneck is resolved, most directly with **active fan cooling**.
