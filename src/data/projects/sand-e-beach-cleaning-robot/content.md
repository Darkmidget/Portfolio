## Project Video

<video width="100%" controls preload="metadata" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/sand-e/Journey_.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

## Evolution from RC to Autonomy

Sand‑E moved from a **remote-controlled (RC) prototype** to an autonomous system in two phases. The project is complete:

1.  **Phase 1 (Completed Jan 2025):** Mechanical chassis and teleoperated control system. Field-tested at Pasir Ris Beach and covered in the press.
2.  **Phase 2 (Completed 2026):** Full autonomy using **GPS/IMU sensor fusion**, **Intel i9 compute** and a **ROS 2** navigation stack for grid-based beach cleaning.

![Sand-E Robot Overview](resources/Pictures/sand-e/overview.png)

## Demonstration Video (Phase 1)

<video width="100%" controls preload="metadata" poster="resources/Pictures/sand-e/cover.png" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/sand-e/sand-e-demo.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

---

## **Phase 1: The Remote-Controlled Prototype (2024 – Jan 2025)**

The initial objective was to build a rugged, high-traction mechanical platform capable of traversing loose sand. This phase was purely teleoperated, focusing on mechanical reliability rather than advanced perception.

### **Role & Core Contributions (Phase 1)**
- Directed overall technical roadmap from concept to field deployment, coordinating cross-functional teams across mechanical, electronics, and software domains.
- Led team of 27 students to deliver a functional prototype capable of teleoperated operation on sandy terrain.
- Managed stakeholder communications with SUTD DAI pillar, SOAR student club, and Polymate alumni startup for resource integration.

### **Mechanical Engineering & CAD Design**
- Developed the complete mechanical design exclusively in **Fusion360**, creating a modular chassis optimized for sandy terrain traversal.
- **Trolley Repurposing:** Successfully modified a professional mechanical trolley into a robot chassis, integrating a vertical sweeper and conveyor-based collection mechanism.

> **Key Achievement:** Turned a hand trolley into a deployable robot through mechanical redesign and component selection.

![Primary CAD Render of the Sand-E Assembly](resources/Pictures/sand-e/cad.png)
*Full assembly showing the chassis and collection mechanism designed in Fusion 360.*

### **Planning & Conceptual Ideation**
The design process involved rapid iteration of chassis topology and collection mechanisms through sketches and low-fidelity prototyping.

- **Requirements & Use Cases:** Defined operational envelope (beach slopes, sand types, debris sizes), stakeholder needs (speed, throughput, safety), and constraints (transportability, battery life, budget).
- **Concept & Feasibility:** Rapid CAD mockups and off-the-shelf component surveys to validate chassis concepts and topology for sand mobility.
- **Detailed Design & Sizing:** Selected driveline, actuator, and powertrain components using physics-based sizing and margining (powers, torques, gear ratios, battery capacity).
- **Prototype & Iteration:** Built modular subassemblies for quick swap testing (wheel modules, gripper, sweeper/conveyor) and ran controlled sandbox experiments.

![Early Planning and Ideas 1](resources/Pictures/sand-e/Plans_and_ideas1.png)
![Early Planning and Ideas 2](resources/Pictures/sand-e/plans_and_ideas2.png)
![Early Planning and Ideas 3](resources/Pictures/sand-e/plans_and_ideas3.png)
![Early Planning and Ideas 4](resources/Pictures/sand-e/plans_and_ideas4.png)

### **RC Electronics & Motor Specification**
The Phase 1 electronics were streamlined for remote operation, featuring high-torque motors, motor drivers, and battery management, but **no sensors**.

- **Drive System:** 12V DC 795-series motors with high-reduction planetary gearboxes (~263:1) for maximum torque on sand.
  - Motor type: 12 V DC hobby 795 motor (high-reduction gearing used for torque multiplication)
  - Gear reduction: 263:1 (3-stage planetary)
  - Effect of gearing: usable torque is motor torque × 263, reduced by gearbox efficiency (typically 70–90%)
  - Wheel diameter: 300 mm in the Phase 1 prototype
  - Result: high stall torque for a slow, high-traction crawl; the system is geared for torque, not speed
- **Control:** Simple 43A DC motor drivers run open-loop via remote control (PWM).
- **Power:** 12V bus powered by high-capacity Li-ion/Lead-acid packs.
  - Typical capacity: 20–30 Ah for longer field trials, smaller packs for short demos.
  - Onboard DC-DC regulators supply lower-voltage rails (5 V, 3.3 V) for microcontrollers; motor drivers draw directly from the 12 V bus.

![Motor Specification Calculations](resources/Pictures/sand-e/Plans_calculations_motor_spec.png)
*Detailed technical calculations for tractive force and torque requirements.*

### **Phase 1 Testing & Successful Debut**
The RC version was tested in sand boxes and on-site at Pasir Ris Beach before its public demonstration.

- **Bench tests:** Motor load testing, thermal profiling, current draw validation, and sweeper/conveyor cycle life tests (throughput, wear, and mesh/clogging validation).
- **Sandbox tests:** Controlled sand boxes with adjustable compaction to validate mobility, wheel slip characteristics, and motor thermal behaviour.
- **Field tests:** Staged pilot runs at Pasir Ris Park with instrumented logging and stakeholder demos.

![The Electronics and Integration Team](resources/Pictures/sand-e/v1_electronics_team.png)
*The team during the initial integration and testing of the V1 RC control system.*
![Initial Bench Testing of Electronics](resources/Pictures/sand-e/initial_testing_of_electronics.png)
*Benchtop verification of the motor drive and RC control system.*

![Simplified Electronics Block Diagram](resources/Pictures/sand-e/simplification_of_electronics.png)
*High-level overview of the initial RC electrical architecture (Phase 1).*

![Sandbox Testing at SUTD](resources/Pictures/sand-e/more_testing_SUTD.png)
*Validating mobility and debris collection efficiency in a controlled sand environment.*

![On-site Testing at Pasir Ris Beach](resources/Pictures/sand-e/testing_onsite_before_actual_event.png)
*Successful field trial at Pasir Ris Beach prior to the official debut.*

**Public debut:** In **January 2025**, the RC robot demonstrated sand traversal and debris collection at **Pasir Ris Park** during a beach clean-up event, attended by **SUTD leadership, government representatives, and local community members**. The project was featured in the **Straits Times**.

### **Demo Day Highlights (Pasir Ris Park)**
<video width="100%" controls preload="metadata" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/sand-e/Demo_day.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

---

## **Phase 2: Transition to Autonomy (Completed 2026)**

Phase 2 rebuilt the electronics and software stack on the Phase 1 chassis to enable GPS-guided autonomous operation.

![Phase 2 Electronics Stack](resources/Pictures/sand-e/phase2_electronics.png)
*The upgraded Phase 2 electronics stack featuring high-performance compute and advanced sensor arrays.*

### **High-Performance Compute & ROS 2**
*   **Onboard Processor:** A **Mini PC (Intel Core i9)** replaced the microcontrollers, providing headroom for real-time sensor processing and the ROS 2 stack.
*   **Software Stack:** Full implementation of **ROS 2**, enabling modular node-based communication for navigation, safety, and debris collection logic.

### **Navigation & Sensor Fusion**
*   **Localization:** Utilizing a combination of **Multi-constellation GNSS** and **IMU** data.
*   **Sensor Fusion:** Implementing sensor fusion algorithms to merge GPS global positioning with IMU inertial data, ensuring stable localization even in vast, featureless beach environments.
*   **Safety Sensing:** A **LiDAR** unit handles obstacle detection: the robot pauses if people or animals enter its immediate vicinity.
*   **Mission Strategy:** A **grid-based sweep pattern** from map coordinates covers the target beach area systematically.

### **UI Control & Mapless Navigation**
*   **Web Interface:** A browser-based UI for monitoring and controlling the robot from any device with an internet connection.
*   **ROS 2 Bridging:** The UI acts as a bridge to the **ROS 2** navigation stack, translating high-level commands into robot actions.
*   **Mapless Navigation:** The robot navigates unstructured beach terrain from real-time sensor data and UI inputs, with no pre-built map.
*   **Simulation Testing:** The UI-to-navigation handoff was validated in a simulated environment before real runs.

<video width="100%" controls preload="metadata" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/sand-e/UI_mapless_navigation.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

### **Power Systems & Reliability**
*   **Energy Management:** Higher-density battery packs with calculated power budgets extend run time per charge.
*   **Mechanical Hardening:** Design changes cut sand ingress into gears and linkages, reducing deep-maintenance frequency.
*   **Autonomy Goal:** A "set-and-forget" system that minimises human intervention in both operation and maintenance.

### **Autonomous Grid-based Navigation (Simulation)**
*   **Simulation Environment:** The autonomous navigation stack was validated in simulation.
*   **Autonomous Run:** It completed a full grid-based cleaning pattern with no human intervention.

<video width="100%" controls preload="metadata" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/sand-e/autonomous_simulation_run.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>
*Accelerated (x8 speed) autonomous run in simulation demonstrating grid-based navigation.*

### Project Completion

| Milestone | Status | Completed |
|-----------|--------|-------------------|
| i9 Compute & ROS 2 Setup | ✅ Completed | Feb 2026 |
| Web UI & Mapless Navigation | ✅ Completed | May 2026 |
| GPS + IMU Sensor Fusion | ✅ Completed | Q2 2026 |
| Autonomous Sweep Pattern | ✅ Completed | Q3 2026 |
| Full Autonomous Run (Simulation) | ✅ Completed | Q4 2026 |

All key objectives are met, and the project is archived.

## Technical Skills & Outcomes

### Applied Robotics Engineering
- Took one platform through its full lifecycle, from **mechanical/RC prototype** to **autonomous system**.
- **Mechanical design** (Fusion 360), **electronics integration** and **system scaling**.
- Practical **ROS 2** experience: middleware, **SLAM** and autonomous navigation.

### Cross-disciplinary Team Leadership
- Coordinated the **SOAR student club**, **SUTD Marketing & Communication teams** and the **Polymate alumni startup** through iteration and deployment.

### **Professional Impact**
- **Press Coverage**: Featured in [Straits Times](https://www.straitstimes.com/singapore/environment/meet-sand-e-the-trash-picking-robot-developed-by-sutd-students-that-can-walk-on-sand).
- **Stakeholder Presentation**: Validated utility to SUTD leadership and government representatives.
- **Team Development**: Trained multiple team members in robotics workflows, CAD, electronics, and autonomous systems.

### **Deliverables**

- ✅ Functional robot prototype capable of traversing sandy terrain.
- ✅ Field-tested at Pasir Ris Beach with successful public demonstration.
- ✅ Press coverage and institutional recognition.
- ✅ Technical roadmap for full autonomy and scaling to additional deployments.
- ✅ Working autonomous run simulation in a simulated environment.

## Key Technical Challenges to Overcome

> **Challenge 1: Robot Stability on Sandy Terrain**
> - Sand creates unstable, shifting ground that compromises standard wheel-based mobility.
> - **Solution**: Designed large-diameter, low-pressure wheels with optimized contact area and adjustable wheel pressure distribution.

> **Challenge 2: Mechanical Debris Separation**
> - Collecting small debris while filtering out shifting sand is mechanically complex in unstructured environments.
> - **Solution**: Developed a modular mesh-based conveyor system and optimized the sweeper geometry to maximize debris lift while allowing sand to pass through.

> **Challenge 3: Transitioning to High-Level Compute**
> - Moving from RC to full autonomy requires significantly more power and processing capability.
> - **Solution**: Integrated a high-performance **Intel i9 Mini PC** and transitioned to **ROS 2**, allowing for complex sensor fusion and grid-based path planning while maintaining modularity.

> **Challenge 4: Sand Ingress and Maintenance**
> - Fine sand particles pose a constant threat to mechanical linkages and gearboxes during extended autonomous runs.
> - **Solution**: Redesigning seals and adopting "low-maintenance" mechanical components to minimize the frequency of robot deep maintenance and ensure reliable autonomous operation.

## Acknowledgements
- **Special Thanks**: Audrey Dominique, Cat Viet Minh and Kwan Jun Jie for contributing to the project from start till end.
- **Polymate** — Technical mentorship and sponsorship
- **SOAR Student Club** — Robotics community support.
- **SUTD DAI Pillar & FABLAB** — Fabrication and chassis support.
- **SUTD Marketing & Communication teams** — assistance with event planning, hosting, and small project funding for public demonstrations.


---

*The Sand‑E project is complete and archived.*
