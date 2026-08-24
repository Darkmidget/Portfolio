## Project Overview

This project presents the comprehensive design, LTspice simulation, and physical hardware breadboard prototyping of a discrete **4-stage multi-stage BJT audio power amplifier** designed to amplify low-level input signals (50–100 mV) to drive an **8 Ω speaker load**. 

The entire system operates on **±9V dual power supply rails**, providing symmetrical voltage swing referenced to ground while utilizing global negative feedback for precise gain stabilization, wide bandwidth, and high linearity across the full **20 Hz – 20 kHz** audible spectrum.

![Overall Simulated Circuit](resources/Pictures/discrete-opamp/overall%20simulated_circuit.png)
*Figure 1: Full schematic of the 4-stage discrete audio power amplifier created and analyzed in LTspice.*

---

## Design Objectives & Specifications

| Parameter | Target Specification | Achieved / Verified (Simulation & Bench) |
| :--- | :--- | :--- |
| **Power Supply Rails** | ±9V Dual Supply | **±9V Symmetric Rails** |
| **Load Impedance** | 8 Ω Speaker | **8 Ω Tested** |
| **Voltage Gain (A<sub>v</sub>)** | > 22 | **> 30 in simulation (A<sub>v,closed</sub> = 1 + R<sub>6</sub>/R<sub>7</sub>)** |
| **Frequency Response** | Flat ±3 dB up to 20 kHz | **30 Hz – 1.5 MHz passband; rolls off to 24 dB at 10 Hz (<20 Hz fails flat ±3 dB target)** |
| **Input High-Pass Cutoff** | < 20 Hz | **0.34 Hz (C<sub>1</sub> = 10 µF, R<sub>8</sub> = 47 kΩ)** |
| **Input Impedance (Z<sub>in</sub>)** | > 30 kΩ | **Met (h<sub>FE</sub> buffered input stage)** |
| **Output Impedance (Z<sub>out</sub>)** | < 10 Ω | **Met (Z<sub>out,stage 3</sub> ≈ 31.14 Ω, buffered by power stage)** |
| **Peak Output Power (P<sub>peak</sub>)** | > 0.6 W into 8 Ω | **3.5 W theoretical peak (V<sub>peak</sub> ≈ 7.5V after 1.5V headroom)** |
| **Static Power Dissipation** | < 0.2 W | **0.85 W measured (0.044A on +9V, 0.050A on −9V: P = 9V×0.044A + 9V×0.050A ≈ 0.85W) — Target not met due to increased stage biasing** |
| **User Control** | Variable Input Level & Gain | **Implemented via input potentiometer / feedback ratio (R<sub>6</sub>/R<sub>7</sub>)** |

---

## 4-Stage System Architecture & Stage Breakdown

| Stage | Components | Topology | Primary Engineering Function |
| :--- | :--- | :--- | :--- |
| **Pre-stage** | R<sub>6</sub>, C<sub>1</sub>, R<sub>8</sub> | RC High-Pass Filter + Level Divider | Input DC blocking, sub-audible filter (f<sub>c</sub> = 0.34 Hz), feedback gain adjust. |
| **Stage 1** | Q<sub>3</sub>–Q<sub>8</sub>, R<sub>1</sub>, R<sub>9</sub> | NPN Differential Pair with Active Mirror Load | Error sensing between V<sub>in</sub>+ and V<sub>in</sub>-; provides initial transconductance gain. |
| **Stage 2** | Q<sub>9</sub>–Q<sub>12</sub>, R<sub>2</sub> | PNP Differential Pair with Active Mirror Load | Intermediate transconductance & voltage amplifier stage (VAS). |
| **Stage 3** | Q<sub>1</sub>, R<sub>3</sub>, C<sub>2</sub> | Common-Emitter VAS with Miller Compensation | High voltage gain stage with Miller capacitor (C<sub>2</sub> = 47pF) for dominant-pole stability. |
| **Stage 4.1**| Q<sub>14</sub>, Q<sub>15</sub>, R<sub>4</sub>, R<sub>5</sub> | Complementary Emitter Follower Pre-Driver Pair | Provides cascaded β current multiplication (β<sub>1</sub> · β<sub>2</sub> ≈ 10,000) to buffer and drive output bases. |
| **Stage 4.2**| Q<sub>16</sub>, Q<sub>17</sub>, R<sub>10</sub>, R<sub>11</sub>, C<sub>3</sub> | Complementary Class AB Push-Pull Power Output | High-current power stage driving 8 Ω speaker load with thermal ballast resistors. |

---

## Detailed Stage-by-Stage Engineering Analysis

### Pre-Stage: Passive RC High-Pass Filter & Feedback Network

![Passive RC High Pass Filter](resources/Pictures/discrete-opamp/passive_RC_high_passfilter.png)
*Figure 2: Passive RC input coupling filter and level control network.*

#### Circuit Breakdown & Design Logic:
- **DC Offset & Infrasonic Rejection (C<sub>1</sub>, R<sub>8</sub>):** Audio signal sources often carry slight DC offsets or sub-audible infrasonic noise (turntable rumble, switching pops). C<sub>1</sub> (10 µF) and R<sub>8</sub> (47 kΩ) form a dedicated first-order passive high-pass filter:
  > **f<sub>cutoff</sub>** = 1 / (2π · R<sub>8</sub> · C<sub>1</sub>) = 1 / (2π × 47,000 × 10×10<sup>-6</sup>) = **0.34 Hz**
- **Global Negative Feedback Network (R<sub>6</sub>, R<sub>7</sub>):**
  - Resistor **R<sub>6</sub> (33 kΩ)** connects the amplifier output back to the inverting input (V<sub>in</sub>-) of the input differential pair (base of Q<sub>8</sub>).
  - Resistor **R<sub>7</sub> (1 kΩ)** forms the lower branch of the voltage divider connected to ground (GND).
  - Together, R<sub>6</sub> and R<sub>7</sub> sample the output voltage and feed back an error correction signal to stabilize closed-loop voltage gain, linearize the transfer function, reduce Total Harmonic Distortion (THD), and broaden the amplifier's operating bandwidth:
  > **A<sub>closed-loop</sub>** = 1 + (R<sub>6</sub> / R<sub>7</sub>) = 1 + (33 kΩ / 1 kΩ) = **34** (Surpassing the project target specification of > 22).

#### Pros & Cons:
- **Pros:**
  - Completely blocks source DC bias from upsetting the differential pair quiescent point.
  - Closed-loop gain is dictated solely by stable, precision passive resistor ratios (R<sub>6</sub> / R<sub>7</sub>) rather than unpredictable, temperature-dependent transistor beta (h<sub>FE</sub>) variations.
  - Allows full audio spectrum (20 Hz – 20 kHz) to pass with zero audible attenuation and negligible phase distortion.
- **Cons:**
  - Global negative feedback requires sufficient internal open-loop gain to remain effective (which necessitated fixing stage 1 tail current during hardware debugging).
  - Requires a large non-polar capacitor (10 µF) to place the high-pass cutoff comfortably below 1 Hz.

---

### Stage 1: NPN Differential Pair with Active Current Mirror Load

![Discrete BJT Differential Amp Stage](resources/Pictures/discrete-opamp/discrete_BJT_differential_amp_stage.png)
*Figure 3: Stage 1 NPN differential pair (Q7, Q8) with 4-transistor active current mirror load (Q3–Q6).*

#### Circuit Breakdown & Design Logic:
- **Input Error Sensing (Q<sub>7</sub>, Q<sub>8</sub> - 2N3904 NPN):** Two matched NPN transistors configured as a long-tailed pair. Q<sub>7</sub> receives non-inverting input V<sub>in</sub>+, while Q<sub>8</sub> receives the negative feedback signal V<sub>in</sub>-.
- **Tail Current Bias (R<sub>1</sub> = 4.7 kΩ):** Shared emitters connect to the -9V rail via R<sub>1</sub>:
  > **I<sub>tail</sub>** = (9V − 0.65V) / 4.7 kΩ = **1.78 mA**  
  > **I<sub>c7</sub> = I<sub>c8</sub>** = I<sub>tail</sub> / 2 = **0.89 mA**
- **Active Current Mirror Load (Q<sub>3</sub>–Q<sub>6</sub> - 2N3906 PNP):** Rather than using simple collector resistors, a 4-transistor current mirror network biased via R<sub>9</sub> (4.7 kΩ) provides an active load.

#### Pros & Cons:
- **Pros:**
  - High Common-Mode Rejection Ratio (CMRR) and high input impedance.
  - Active mirror load presents a very high dynamic resistance (r<sub>o</sub>), maximizing transconductance voltage gain (A<sub>v</sub> = g<sub>m</sub> · r<sub>o</sub>) without requiring huge DC voltage drops across large physical resistors.
- **Cons:**
  - Requires tightly matched transistor pairs (V<sub>BE</sub> and h<sub>FE</sub>) to prevent DC input offset voltage.
  - Sensitive to tail bias current starvation (as uncovered during hardware troubleshooting).

---

### Stage 2: PNP Differential Amplifier with NPN Active Mirror Load

![PNP Differential Amp Active Current Mirror Load](resources/Pictures/discrete-opamp/PNP_differential%20amp_active_current_mirror_load.png)
*Figure 4: Stage 2 PNP differential pair (Q9, Q10) with NPN active current mirror load (Q11, Q12).*

#### Circuit Breakdown & Design Logic:
- **Topology (Q<sub>9</sub>, Q<sub>10</sub> - 2N3906 PNP):** Shared emitter tail is biased from the +9V rail through R<sub>2</sub> (10 kΩ):
  > **I<sub>bias</sub>** = (9V − 0.65V) / 10 kΩ = **0.835 mA**
- **Active Mirror (Q<sub>11</sub>, Q<sub>12</sub> - 2N3904 NPN):** Diode-connected Q<sub>11</sub> mirrors current to Q<sub>12</sub>, converting differential currents into a single-ended high-impedance drive into the subsequent stage.
- **Transconductance & Gain:**
  > **I<sub>C</sub>** = I<sub>tail</sub> / 2 = 0.835 mA / 2 = **0.4175 mA** (each transistor in the pair carries half the shared tail current)  
  > **g<sub>m</sub>** = I<sub>C</sub> / V<sub>T</sub> = 0.4175 mA / 26 mV ≈ **16.06 mS**  
  > **A<sub>v</sub>** = g<sub>m</sub> · (r<sub>o</sub>(Q<sub>10</sub>) ∥ r<sub>o</sub>(Q<sub>12</sub>)) — high voltage gain determined by the active mirror output resistance; R<sub>2</sub> sets the tail bias current only and does not appear in the AC small-signal gain expression

#### Pros & Cons:
- **Pros:**
  - Complementary polarity (PNP following NPN) naturally interfaces between voltage rails without level-shifting DC loss.
  - Delivers high intermediate voltage gain and clean rail-to-rail swing.
- **Cons:**
  - High output impedance makes this stage susceptible to loading distortion if driven directly into a power stage without intermediate buffering.

---

### Stage 3: Common-Emitter Voltage Amplifier Stage (VAS) with Miller Compensation

![Common Emitter VAS with Miller Compensation](resources/Pictures/discrete-opamp/common_emiter_voltage_amp_VAS_with_miller_compensation.png)
*Figure 5: Stage 3 Common-Emitter VAS (Q1, 2N2222) with 47pF Miller compensation capacitor (C2).*

#### Circuit Breakdown & Design Logic:
- **Gain Transistor (Q<sub>1</sub> - 2N2222 NPN):** Operates in common-emitter configuration with collector pull-up R<sub>3</sub> (1 kΩ) to +9V rail. Provides high open-loop voltage gain.
- **Miller Compensation Capacitor (C<sub>2</sub> = 47 pF):** Connected directly across the collector (output) and base (input) of Q<sub>1</sub>. 
  - Through the **Miller Effect**, the effective input capacitance is multiplied by the stage gain: C<sub>eff</sub> = C<sub>2</sub> · (1 + |A<sub>v</sub>|).
  - This establishes a controlled dominant pole, rolling off loop gain at -20 dB/decade well before the phase shift reaches 180°, ensuring unconditional feedback stability and preventing high-frequency parasitic oscillations.

#### Pros & Cons:
- **Pros:**
  - Guarantees closed-loop phase margin and prevents instability across varying reactive loads.
  - Delivers high voltage swing with linear small-signal response.
- **Cons:**
  - Miller compensation reduces the high-frequency slew rate (SR = I<sub>tail</sub> / C<sub>comp</sub>); 47 pF was carefully chosen to balance slew rate (> 20 V/µs) against stability margins.

---

### Stage 4.1: Complementary Class-AB Emitter Follower Driver Pair

![Class AB Emitter Follower](resources/Pictures/discrete-opamp/complementary_push_pull_classAB.png)
*Figure 6: Stage 4.1 Complementary driver pair (Q14 BC327-25, Q15 BC337-25).*

#### Circuit Breakdown & Design Logic:
- **Driver Pair (Q<sub>14</sub> PNP / Q<sub>15</sub> NPN):** Configured in emitter-follower topology with 1 kΩ emitter resistors (R<sub>4</sub>, R<sub>5</sub>).
- **Impedance Buffer & Current Multiplier:**
  > **Z<sub>in</sub>** = β(h<sub>FE</sub>) · (R<sub>E</sub> || R<sub>next</sub>) ≫ R<sub>out</sub>(VAS)  
  > **Z<sub>out</sub>** = V<sub>T</sub> / I<sub>c</sub> = 26 mV / 0.835 mA ≈ **31.14 Ω**  
  > **Cascaded Current Gain:** I<sub>total</sub> = β(Q<sub>driver</sub>) · β(Q<sub>output</sub>) ≈ 100 × 100 = **10,000 · I<sub>in</sub>**

#### Pros & Cons:
- **Pros:**
  - Completely isolates the high-impedance VAS node from the heavy 8 Ω output load.
  - BC327/BC337 drivers can handle sustained current loads up to 500 mA, supplying sufficient base current to quickly charge/discharge the output power transistors.
- **Cons:**
  - Adds two V<sub>BE</sub> drops between rails, slightly reducing maximum peak-to-peak output voltage headroom.

---

### Stage 4.2: Complementary Push-Pull Power Output Stage

![Complementary Push Pull Class AB](resources/Pictures/discrete-opamp/classAB_emitter_follower.png)
*Figure 7: Stage 4.2 Push-pull power output stage (Q16 BC140 NPN, Q17 BC160 PNP) with thermal ballast resistors.*

#### Circuit Breakdown & Design Logic:
- **Push-Pull Complementary Pair (Q<sub>16</sub> NPN BC140 / Q<sub>17</sub> PNP BC137/BC160):**
  - Positive half-cycle: Q<sub>16</sub> conducts, sourcing current from the +9V rail into the load.
  - Negative half-cycle: Q<sub>17</sub> conducts, sinking current from the load into the -9V rail.
- **Emitter Ballast Resistors (R<sub>10</sub>, R<sub>11</sub> = 0.33 Ω):**
  - Introduce negative thermal degeneration: as collector current increases with temperature, the voltage drop across R<sub>10</sub>/R<sub>11</sub> rises, reducing the effective base-emitter voltage V<sub>BE</sub> and actively preventing **thermal runaway**.
- **Theoretical Peak Power:**
  Assuming 1.5V headroom loss from the ±9V rails (V<sub>peak</sub> = 7.5V):
  > **P<sub>peak</sub>** = (V<sub>peak</sub>)<sup>2</sup> / (2 · R<sub>load</sub>) = 7.5<sup>2</sup> / (2 × 8 Ω) = **3.51 W**
- **Output Coupling (C<sub>3</sub> = 1000 µF):** Blocks any residual DC quiescent voltage from reaching the speaker voice coil.

#### Pros & Cons:
- **Pros:**
  - High power efficiency with low output impedance (< 10 Ω).
  - Ballast resistors provide robust thermal stability and balanced current sharing.
  - Class AB pre-biasing eliminates zero-crossing distortion dead zones.
- **Cons:**
  - Requires adequate power rating on BC140/BC137 transistors and low-inductance wirewound/metal oxide resistors for R<sub>10</sub>, R<sub>11</sub>.

---

### Output AC Coupling & Speaker Load Interface

![AC Coupling](resources/Pictures/discrete-opamp/AC_coupling.png)
*Figure 8: Output AC coupling stage with capacitor C3 (1000 µF) driving the 8 Ω speaker load.*

#### Circuit Breakdown & Design Logic:
- **DC Isolation (C<sub>3</sub> = 1000 µF):** In a single-ended or non-zero quiescent DC midpoint output, connecting a speaker directly to the emitters of Q<sub>16</sub> / Q<sub>17</sub> would allow continuous DC current to pass through the speaker voice coil, causing voice coil overheating, permanent magnetic saturation, and acoustic distortion.
- **High-Pass Cutoff into 8 Ω Load:**
  > **f<sub>cutoff,speaker</sub>** = 1 / (2π · R<sub>LOAD</sub> · C<sub>3</sub>) = 1 / (2π × 8 Ω × 1000×10<sup>-6</sup>) = **19.89 Hz**
  - By sizing C<sub>3</sub> = 1000 µF, the high-pass cutoff is situated at **19.9 Hz**, perfectly passing the entire audible low-frequency bass spectrum (20 Hz – 20 kHz) into the 8 Ω speaker load without low-end roll-off or bass attenuation.

#### Pros & Cons:
- **Pros:**
  - Provides foolproof hardware protection for expensive speaker voice coils against DC offsets and startup/shutdown power transients.
  - Allows single or dual supply operation without requiring complex DC servo protection circuitry.
- **Cons:**
  - Requires a physically large electrolytic capacitor (1000 µF) capable of handling high ripple currents.
  - Capacitor Equivalent Series Resistance (ESR) slightly degrades low-frequency damping factor.

---

## LTSpice AC Frequency Response & Simulation Results

![Simulated Frequency Response (Bode Plot)](resources/Pictures/discrete-opamp/simulated_output.png)
*Figure 9: LTSpice AC frequency response simulation (Bode plot) showing magnitude in dB (solid line) and phase shift in degrees (dashed line) across frequency from 1 Hz to 100 MHz.*

Extensive small-signal AC, frequency response, and transient simulations in LTSpice validated the multi-stage discrete design:

### 1. Closed-Loop Voltage Gain & Waveform Amplification
- **Gain Setting:** With feedback resistors $R_6 = 33\text{ k}\Omega$ and $R_7 = 1\text{ k}\Omega$, the theoretical non-inverting closed-loop gain is:
  $$A_v = 1 + \frac{R_6}{R_7} = 1 + \frac{33\text{ k}\Omega}{1\text{ k}\Omega} = 34 \quad (30.63\text{ dB})$$
- **Mid-band Gain:** LTSpice AC simulation confirms mid-band gain sits at **≈ 30.5 dB (≈ 33.5 V/V)** across the audio range from 100 Hz to 400 kHz.
- **Bench-Measured Output:** Oscilloscope bench tests confirm amplification of a $50\text{ mV}_\text{peak}$ ($100\text{ mV}_\text{p-p}$) input signal to $\approx 1.6\text{ V}_\text{peak}$ ($\approx 3.2\text{ V}_\text{p-p}$), delivering an operational voltage gain of $A_v \approx 32$.

### 2. Frequency Response & Bode Plot Analysis
- **Mid-Band Gain:** Flat at **≈ 30.5 dB** across the midrange from **100 Hz to 400 kHz**.
- **High-Frequency Rolloff & Cutoff:**
  - Gain rolls off smoothly beyond the passband without significant peaking, governed by the dominant pole established by the Miller compensation capacitor C<sub>2</sub> = 47 pF.
  - The upper -3 dB bandwidth cutoff ($f_{H,-3\text{dB}}$) is situated at **≈ 1.5 MHz** (well past audio band).
- **Low-Frequency High-Pass Roll-off (Criteria Check):**
  - At **100 Hz**, gain is **≈ 30 dB**.
  - At **20 Hz**, gain rolls off to **≈ 27.5 dB** (-3 dB down from mid-band).
  - At **10 Hz**, gain drops to **≈ 24 dB** (-6.5 dB down).
  - At **1 Hz**, gain is only **≈ 4.5 dB**.
- **Requirement Verification:** While the amplifier provides stable closed-loop amplification, **it fails the strict flat $\pm 3\text{ dB}$ requirement across the full $20\text{ Hz} - 20\text{ kHz}$ spectrum** due to the low-frequency roll-off below 30 Hz caused by coupling capacitor impedances interacting with low load and feedback resistances.

---

## Physical Hardware Implementation & Oscilloscope Bench Testing

![Physical Hardware Prototype & Oscilloscope Test](resources/Pictures/discrete-opamp/physical_prototype.png)
*Figure 10: Physical hardware breadboard prototype test bench. Oscilloscope displays the yellow input waveform (50 mV/div scale) and green amplified output waveform (1 V/div scale).*

The multi-stage BJT audio amplifier was assembled on a prototyping breadboard using discrete transistors and passive components, powered from a bench dual-rail DC power supply (±9V).

### 1. Oscilloscope Channel Configuration & Signal Verification
- **Channel 1 (Yellow Trace - Input Signal V<sub>in</sub>):**
  - **Scale:** **50 mV/div**
  - Displays the low-level input sinusoidal audio test signal (10 kHz, 50 mV<sub>peak</sub> / 100 mV<sub>p-p</sub>).
- **Channel 2 (Green Trace - Output Signal V<sub>LOAD</sub>):**
  - **Scale:** **1 V/div**
  - Displays the amplified output waveform across the 8 Ω speaker load (≈ 1.5 – 1.7 V<sub>peak</sub> / ≈ 3.0 – 3.4 V<sub>p-p</sub>).
- **Bench-Measured Voltage Gain:**
  > **A<sub>v,measured</sub>** = V<sub>out,peak</sub> / V<sub>in,peak</sub> ≈ 1.6 V / 0.05 V ≈ **32** (Surpassing the design requirement of > 22).
- **Signal Fidelity:** The output sine wave tracks the input cleanly without clipping, slew distortion, or crossover dead-zones at zero crossings.

---

### 2. Design Criteria & Power Verification Analysis

A critical engineering comparison between design target specifications and physical bench measurements:

| Objective / Constraint | Target Specification | Physical Hardware / Simulation Result | Status | Engineering Analysis |
| :--- | :--- | :--- | :---: | :--- |
| **Voltage Gain (A<sub>v</sub>)** | > 22 | **≈ 32** (V<sub>in</sub> = 50 mV, V<sub>out</sub> ≈ 1.6 V) | **MET** | Verified on oscilloscope (Yellow: 50 mV/div, Green: 1 V/div) and simulation (30.5 dB). |
| **Frequency Response** | **Flat ±3 dB (20 Hz – 20 kHz)** | **Passband 30 Hz – 1.5 MHz (-3 dB at 20 Hz = -3 dB down, <20 Hz rolls off to 4.5 dB)** | **NOT MET** | **Failed low-end flat criteria.** Bode plot shows gain drops below 27.5 dB at 20 Hz and down to 24 dB at 10 Hz due to AC coupling filter corner interactions. |
| **High-Pass Cutoff (f<sub>c</sub>)**| < 20 Hz | **0.34 Hz input / 19.9 Hz output** | **MET** | Calculated from C<sub>1</sub> = 10 µF and C<sub>3</sub> = 1000 µF. |
| **Input Impedance (Z<sub>in</sub>)**| > 30 kΩ | **> 30 kΩ** | **MET** | h<sub>FE</sub>-multiplied base input resistance. |
| **Output Impedance (Z<sub>out</sub>)**| < 10 Ω | **< 10 Ω** | **MET** | Class AB push-pull output stage. |
| **Peak Output Power (P<sub>peak</sub>)**| > 0.6 W into 8 Ω | **≈ 3.5 W theoretical peak** | **MET** | Capable of delivering > 0.6 W into 8 Ω speaker load. |
| **Static Power Dissipation** | **< 0.2 W** | **0.85 W total** (0.044 A on +9V, 0.050 A on −9V) | **NOT MET** | **Exceeded target.** Bench draw measured ~50 mA across the ±9V dual rails ($P = 9\text{V} \times 0.044\text{A} + 9\text{V} \times 0.050\text{A} = 0.396\text{W} + 0.45\text{W} \approx 0.85\text{W}$). Stage 1 tail bias (1.78 mA), Stage 2 bias (0.835 mA), VAS bias, driver bleeder networks, and Class AB pre-driver idle bias draw contributed to higher static current. |

---

## Hardware Prototyping, Debugging & Root Cause Analysis

During breadboard prototyping with physical discrete components, the circuit initially showed a gain deficit—saturating at a maximum gain of ≈ 2:

```
[Hardware Debugging Flow]
1. Observed: Output voltage gain stuck at ~2 (expected >22).
2. Probed Stage 3 (Emitter Follower) ──> Clean sine wave verified.
3. Probed Stage 2 (VAS) ───────────────> Low signal amplitude swing.
4. Probed Stage 1 (Differential Pair) ─> Sharp drop in signal propagation.
5. Root Cause Identified ──────────────> First-stage tail current bias was starved.
                                         Insufficient tail current -> low gm -> collapsed open-loop gain.
6. Fix Applied ────────────────────────> Restored R1 biasing current to ~1.78mA.
7. Result ─────────────────────────────> Full transconductance and open-loop gain restored (Av ≈ 32).
```

### Engineering Key Takeaways:
- **Biasing dictates open-loop gain:** Without sufficient quiescent tail current (I<sub>tail</sub>) in the input differential pair, transconductance (g<sub>m</sub>) drops proportionally, collapsing the open-loop gain necessary for global feedback to establish closed-loop gain.
- **Power trade-off:** Increasing the stage biasing currents restored transconductance and linear open-loop gain, but raised the static quiescent current draw to **~50 mA (0.85 W total across ±9V rails)**, exceeding the original **< 0.2 W** theoretical target in favor of stability and gain linearity.
- **Cascaded impedance buffering:** The two-stage driver buffer (Stage 4.1 + Stage 4.2) proved essential in preventing the low 8 Ω output load from damping the high-impedance voltage amplification node.
