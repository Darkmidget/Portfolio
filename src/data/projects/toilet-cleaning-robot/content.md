## Overview

I was an R&D intern at **Griffin Labs**, joining a project where the robot was still on the drawing board. I developed the autonomy stack for a specialized (and currently confidential) application before the physical robot existed, which meant building and validating it in simulation first.

## 1. Building the Digital Twin: Simulation-Driven Hardware Optimization
**Summary:** With no hardware to start from, I co-developed a Gazebo digital twin and toilet simulation to settle LiDAR sensor placement. Working in 3D let the director approve the physical mounting configuration before the robot was built.

- **CAD-to-Simulation Pipeline:** Using initial CAD drawings from the full-time engineering team, I worked with a fellow intern to build a working **Gazebo digital twin**. They converted the robot's CAD into a Gazebo model; I created the **virtual toilet simulation**, modeling the tight workspace constraints.
- **3D Sensor Optimization:** Together we tested LiDAR mounting positions. Iterating in simulation showed which placements captured all critical toilet features without blind spots.
- **Informing the Final Build:** The director approved the mounting points based on our simulation results, so the team could proceed with the physical build while I moved on to the autonomy stack.

## 2. Perception & Frontier Autonomy
Once the virtual environment was stable, the goal was to let the robot clean a toilet from a generic prompt like *"clean a toilet at this specific location."*

- **Autonomous Feature Discovery**: The robot first identifies the layout of the environment: how many **toilet bowls, urinals, and sinks** need cleaning.
- **Frontier Exploration**: I implemented **greedy frontier exploration** within defined toilet boundaries. The robot maps unknown space by heading to "frontiers" (the boundary between known and unknown areas) until every target is located.
- **Semantic Mapping**: I integrated a perception pipeline over **cloud-based semantic data**. Instead of just seeing obstacles, the robot identifies specific work zones and decides how to orient itself for manipulation tasks.

![Simulation Run for Exploring toilet](resources/Pictures/toilet-cleaning-robot/simulation_run_for_exploring_toilet.jpg)
*Initial frontier exploration run to map the toilet environment and identify floor boundaries.*

![Simulation run for Exploring toilet 2](resources/Pictures/toilet-cleaning-robot/simulation_run_for_exploring_toilet_2.jpg)
*Mapping run where the robot identifies fixtures like toilet bowls and urinals for task prioritisation.*


## 3. Mission-Oriented Navigation
Once the fixtures are identified, the robot has to position itself so the arms have the reach to clean them. Finding a basin is one thing; standing at the right pose in front of it is the hard part.

- **POI Detection**: The robot uses **cloud-based AI (Claude)** to process camera images and pick out the "mission points" that need attention. 
- **Stance Calculation**: I developed a positioning algorithm that finds a usable pose in front of each fixture. The robot moves to a pose that aligns its body and arms with the target, keeping clear of self-collision and staying inside arm workspace.
- **Multi-Mission Workflow**: I created a workflow that sequences the robot between mission points, from one basin to the next, without human input.

<div class="video-item">
  <video controls loop muted>
    <source src="resources/Videos/toilet-cleaning-robot/simulated_navigation_from_basin_to_basin.mp4" type="video/mp4">
    Your browser does not support the video tag.
  </video>
  <div class="video-caption">Simulated navigation from basin to basin: the robot moving between mission points it has identified.</div>
</div>


## 4. Arm Manipulation & Toolpath Generation
**Summary:** Once positioned, the robot cleans the inner surfaces of toilet bowls, urinals, and basins regardless of their shape, size or orientation.

- **Surface Identification**: The robot locates the inner surface of the target fixture using its 3D perception stack, across different geometries and positions in the workspace.
- **End-Effector-Aware Tracing**: The system accounts for which tool is fitted and generates a toolpath that traces the surface, covering corners and edges as far as the arm reaches.
- **Coverage Target**: The pipeline targets at least **95% surface coverage** wherever the fixture is within arm reach.

![Toolpath for Urinal Cleaning](resources/Pictures/toilet-cleaning-robot/toolpath_2_clean_for_urinal.jpg)
*Generated toolpath for cleaning the inner surface of a urinal.*

<div class="video-item">
  <video controls loop muted>
    <source src="resources/Videos/toilet-cleaning-robot/simulated_arm_cleaning_basin_FFx8.mp4" type="video/mp4">
    Your browser does not support the video tag.
  </video>
  <div class="video-caption">Simulated arm cleaning a basin (8× fast forward): the arm traces the inner surface, adapting to the fitted end-effector and fixture shape.</div>
</div>


## 5. From Simulation to Hardware: Reliability

> [!ADAPTATION]
> **Closing the sim-to-real reliability gap:** Code that worked 100% in Gazebo initially worked ~50% on physical hardware. I shifted from feature-complete demos to edge-case stress testing and software-hardware bridge debugging in tight test-toilet environments.
The most valuable part of the internship was moving my simulation code onto the physical robot. Code that works 100% of the time in simulation often produced a robot that worked about half the time in reality.
- **The Mentor's Challenge**: My senior developers, **Charan** and **Roy**, pushed me past "functional" code to **"reliable" code**: predictable and repeatable behaviour first.
- **Stress-Testing on Hardware**: The second half of the internship went into reproducing edge cases and debugging the software-hardware bridge, so the robot could navigate tight test-toilet environments reliably.

<div class="video-item">
  <video controls loop muted>
    <source src="resources/Videos/toilet-cleaning-robot/reality_localisation_Navigation_FFx8.mp4" type="video/mp4">
    Your browser does not support the video tag.
  </video>
  <div class="video-caption">Localisation and navigation on physical hardware (8× fast forward) in a tight test-toilet environment.</div>
</div>

## Current State & Key Learnings
- **Simulation-driven design:** Building and approving the hardware layout in a digital twin first removed most of the risk from the physical build.
- **Reliability over demos:** "Working once" is the starting point. The goal is behaviour you can repeat.
- **Confidential reality:** Media and technical details are under NDA until **April 2026**. The algorithms I developed are now part of Griffin Labs' autonomy stack.

## Tech Stack
**ROS2 Humble, Gazebo, Python, MPPI / MPC, 3D point cloud processing, semantic mapping, behaviour trees (Groot2/PyTrees), Claude AI integration**