## Executive Summary
I led my team to 1st Place in the autonomous and pilot categories at the 2024 National Robotics Competition. Most teams used sensor-laden navigation; we ran the Smorphi — a Tetris-like robot that reconfigures into different polyomino shapes to cover area — on open-loop commands alone, with no encoders or sensors on the robot.

## Technical Innovations

- **Zero-Sensor Autonomous Logic:** We bypassed wheel encoders and sensors and relied on calibrated open-loop command execution. This traded closed-loop accuracy for setup speed, and it was enough to win because the arena layout was known only on competition day and runs were short.

- **1:1 Path-Mapping Application:** I built an app to draw the arena layout at 1:1 scale (the map was revealed on competition day). It converted drawn paths into movement command sequences for the Smorphi, cutting setup from hours to minutes.

- **Shape-Shifting:** We sequenced the robot's transformations to navigate tight corners and maximise cleaned area within the time limit.

- **Pilot-Operator Communication Bridge:** I designed the driver comms for the piloted segment: a filtered feed carrying only mission-critical information, to keep the driver's cognitive load low.

## Key Results

- **Rank:** 1st Place in the autonomous and pilot categories.
- **Setup time:** From hours to minutes, using the custom mapping interface.
- **Result:** A sensor-free, software-only approach won the event under time pressure.

## Tech

Open-Loop Motion Control, Custom Mapping Interface, Shape-Shifting Kinematics, Real-time Command Sequencing
