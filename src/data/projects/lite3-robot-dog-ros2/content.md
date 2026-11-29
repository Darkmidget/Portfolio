## In a nutshell

> I programmed a four-legged robot dog to find its own way through an unknown maze of rough terrain, stairs and curtains. It builds a map as it walks, decides one tile at a time where to go next, and reports what it finds, all without a human driving it.

The robot is a **DEEP Robotics Lite3** entered in the **SUTD Legged Robot Challenge 2026**. I built the ROS 2 autonomy stack on top of the vendor's walking controller: lidar SLAM, Nav2 path planning, a 600-node behaviour tree that runs the mission, a custom tile-by-tile explorer and the camera perception. Everything was first tested in three simulators (MuJoCo, Gazebo and a lightweight 2D "turtle" sim), then tuned on the real dog.

<video width="100%" controls preload="metadata" poster="resources/Pictures/lite3-robot-dog-ros2/cover.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/lite3-robot-dog-ros2/real_arena_run.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

*The real Lite3 in the practice arena: stairs, ramps and block terrain between 0.45 m walls.*

---

## The challenge

The arena is a grid of ~1 m tiles with walls, hidden from the robot until it starts. One run is 15 minutes and must be fully autonomous.

| Task | What the robot has to do | How the stack handles it |
|---|---|---|
| Exploration | Map the maze and visit every reachable tile | slam_toolbox + custom **tile explorer** + Nav2 |
| Uneven terrain | Cross ramps, canted ramps, block fields | `rug_general` gait everywhere, turning limited while tilted |
| Stairs | Detect and climb a staircase | Depth stair detector, then **AI mode** gait, square up, climb straight |
| Curtains | Push through a hanging curtain the lidar sees as a wall | YOLOv8n curtain detector, curtain made passable in the map, blind walk through |
| Scene understanding | Identify rooms (kitchen, workshop…) and hazards / survivors | Vision-language model (VLM) server, voted per cell, reported as tasks M01–M05 |
| Survivors | Read QR codes on survivor cards | quirc QR reader (~5 ms per frame), reported as M04 |
| Finish | Stop in the final cell | Goal-tile check in the BT |

![The practice arena terrain](resources/Pictures/lite3-robot-dog-ros2/real_arena_terrain.jpg)
*Practice-arena terrain: a ramp section and a block field ("stepfield").*

---

## My role

Team project for the SUTD Legged Robot Challenge. I led the software: I wrote and integrated nearly all of the autonomy code (≈99% of the commits across ~220 commits and 16 merged pull requests in four weeks). Teammates contributed the AI scene-detection node and perception experiments.

- **Architecture and integration:** one launch per run; the behaviour tree starts and supervises everything else.
- **Mission logic:** the BehaviorTree.CPP v4 tree, 40 C++ plugin nodes, safety and failure handling.
- **Navigation:** Nav2 tuning for a legged robot, a custom tile explorer, two Nav2 plugins, the odometry bridge and the lidar scan pipeline.
- **Perception:** stair, path-step, curtain, QR and person detectors, plus the camera-coverage tracker.
- **Simulation and tooling:** the MuJoCo/Gazebo closed-loop launches, the 2D turtle sim, a web-based live BT viewer, and plotting tools for analysing rosbags.

---

## System architecture

The Lite3's onboard controller handles walking. My stack sits on top: it reads the sensors, builds a map, plans, and sends velocity and gait commands back through the vendor's `transfer` bridge.

```mermaid
graph LR
  subgraph Sensors
    L[Livox Mid-360 lidar]
    C[RGB-D camera]
    O[Leg odometry + IMU]
  end
  O --> OB[odom_tf_bridge<br/>clock fix, AI-mode jump fix]
  L --> SS[Scan slice 0.42-1.45 m<br/>pointcloud_to_laserscan]
  OB --> AL[AlignMapToWalls]
  SS --> AL --> SLAM[slam_toolbox]
  SLAM --> CME[curtain_map_editor<br/>/map_nav]
  C --> PER[Perception<br/>stairs, curtain, QR, VLM scene]
  PER --> CME
  CME --> TE[Tile explorer]
  CME --> NAV[Nav2<br/>Smac lattice + DWB]
  TE --> BT{{Mission behaviour tree}}
  PER --> BT
  BT --> NAV
  NAV --> CMD[/cmd_vel/]
  BT --> SC[/simple_cmd: modes, gaits/]
  CMD --> TR[transfer bridge] --> MH[Lite3 motion host]
  SC --> TR
```

| Layer | Key choices |
|---|---|
| **Odometry** | The robot never broadcast `odom → base_link`, so `odom_tf_bridge` builds it from leg odometry and IMU, converts the robot's boot-time timestamps to ROS time, and hides a ~12 m jump that appears whenever the robot enters or leaves AI mode. |
| **Laser scan** | A 3D cloud is sliced to a 2D scan at 0.42–1.45 m height in a levelled frame: it sees the 0.45 m walls but not the terrain or stairs, which would otherwise show up as walls. |
| **Wall alignment** | `AlignMapToWalls` finds the maze wall angle at start-up and rotates the map frame, so the planner's four headings run along the corridors however the robot was placed. |
| **SLAM** | slam_toolbox. The loop-closure search was shrunk from 8 m to 0.9 m after identical-looking tiles 3.5 m apart folded the map onto itself. |
| **Nav2** | Smac State Lattice planner with a custom 4-heading orthogonal lattice; DWB controller; local costmap on a voxel layer with `min_obstacle_height` −0.3 m so walls don't vanish when the body pitches. |
| **Commands** | Mode, gait and AI-mode switches are hex command codes on `/simple_cmd` (e.g. navigation `0x21010C03`), each sent 3× and only once the bridge is subscribed. |

---

## The behaviour tree

The whole mission is one **BehaviorTree.CPP v4** tree (`MainAutonomyRoot`, ~635 nodes at runtime). You launch one thing; the tree cleans up leftovers, launches SLAM, Nav2 and perception, sets the robot's modes, explores, and saves the map at the end even if the run fails.

```mermaid
graph TD
  ROOT[MissionSequence] --> SU{StartUp<br/>else STARTUP_FAILED}
  ROOT --> RUN{RunMission<br/>else record end reason}
  ROOT --> SAVE[SaveMap + resume point]
  ROOT --> OK[MissionSucceeded?]

  SU --> B1[SystemBringup<br/>clean start, check topics]
  B1 --> B2[Scan, AlignMapToWalls, SLAM]
  B2 --> B3[Perception, then Nav2]
  B3 --> B4[RobotModeInit<br/>nav + move mode + rug gait]
  SU --> B5[Record start pose = arena origin]
  SU --> B6[360 deg look-around spin]
  SU --> B7[Launch tile explorer]

  RUN --> TL[Timeout 15 min]
  TL --> WD[MotionWatchdog<br/>TIPPED if tilt over 60 deg]
  WD --> PAR[[Parallel: run all tasks]]
  PAR --> MN[MazeNavigation<br/>tile by tile, then cross curtain / stairs]
  PAR --> SC[StairClimbing]
  PAR --> CC[CurtainCrossing]
  PAR --> TP[TeleopPause]
  PAR --> LT[LimitTurningWhileTilted]
  PAR --> QR[QrCodeScanning to M04]
  RUN --> GOAL[Ended in goal tile?]
```

**How the tasks share the robot.** All task branches tick in parallel. Most only *mark* things (a curtain or a staircase ahead) and return; only one branch owns the legs at a time, which a shared `stair_active` blackboard flag enforces. Perception branches never fail, so a missed detection can never stop navigation.

**Safety and recovery, designed from real failures:**

- **Teleop pause.** If the operator takes over (`/mission/teleop`), Nav2 is paused through its lifecycle manager while odometry, SLAM and perception keep running. On release, Nav2 resumes and the robot's modes are re-sent.
- **Nav2 kill switch.** `/mission/nav2_off` makes every following move a straight `/cmd_vel` walk, a fallback if the planner misbehaves mid-run.
- **Tilt limits.** Above 5° body tilt, turning is capped at 0.1–0.3 rad/s. The only fatal check is a >60° tilt from the IMU.
- **No auto-stand-up.** An early "lie down and stand up" tilt recovery was *removed* after the real robot rolled over on 22 Nov: standing up again in the same wedged spot made it worse.
- **End reasons.** Every run ends with a named reason (STARTUP_FAILED, TIPPED, TIME_LIMIT, NOT_AT_GOAL…), so a failed run is quick to diagnose.

To watch the tree live I wrote **bt_live_viewer**, a free stand-in for Groot2's paid live view. It speaks the same ZMQ protocol and serves the tree to a browser over a websocket, using 0.6% of one core and 10 MB on the 635-node tree.

---

## Decision making: tile by tile

Frontier exploration (explore_lite) kept sending the robot to awkward half-tile goals near walls, where a legged robot stumbles. On 24 Nov I replaced it with my own **tile explorer** (1.9k lines of C++). It fits a 1.02 m grid to the walls and only ever sends the robot to the **centre of a neighbouring tile**. Before each move the robot stands still, faces the next tile, and decides:

```mermaid
flowchart TD
  B{Standing on a tile centre:<br/>any unvisited tile reachable<br/>through an OPEN border?}
  B -- yes --> C[Pick the nearest by BFS<br/>and turn to face it]
  C --> D{Judge the tile ahead<br/>scan rays +-30 deg + camera}
  D -- CLEAR: flat, ramp, blocks --> E[Nav2 goal: its centre]
  D -- SCENE room --> F[Pause facing it up to 30 s<br/>VLM labels the scene<br/>never enter]
  D -- DEAD END --> G[Never enter]
  D -- CURTAIN or STAIRS --> H[Mark it for later]
  B -- no --> J{Marked stairs or curtain<br/>reachable from here?}
  J -- stairs --> K[Walk to the foot, AI mode,<br/>square up within 3 deg, climb]
  J -- curtain --> L[Goal 0.7 m in front, square up,<br/>pause SLAM, walk 1.6 m through]
  J -- none --> M[Optional white-ball task,<br/>then wait for a teleop]
```

*After every box the robot asks the top question again, so it keeps exploring beyond each curtain or staircase it crosses. A tile it could not see yet is re-checked before it moves.*

Each tile border is classified **WALL / OPEN / UNSEEN** from the map. Fitting the grid to the walls (instead of trusting the start heading) was the fix that made this work on real data:

![Tile grid fitted to the walls](resources/Pictures/lite3-robot-dog-ros2/tile_grid_borders_fixed.png)
*Real bag: the grid taken from the start pose (left, 83.5°) misreads borders; fitted to the walls (right, 90°) it finds the true open and wall borders and leaves only 2 unseen.*

![Tile verdict in RViz](resources/Pictures/lite3-robot-dog-ros2/tile_verdict_rviz.png)
*Live verdict in RViz: green = tile ahead is clear, red = do not enter (scene or dead end).*

In the turtle sim this rule ("dead ends are never entered", run 24) cut the time to reach the final cell from 419–435 s to **282 s**.

---

## The maps it built

![Real SLAM map of the arena](resources/Pictures/lite3-robot-dog-ros2/real_slam_map_arena.png)
*SLAM map built by the real robot in the competition hall (26 Nov): the maze walls in the centre, the open hall around it.*

![Real run 002: map, track and tile grid](resources/Pictures/lite3-robot-dog-ros2/real_run002_map_tiles.png)
*Real run 002 replayed through the stack: SLAM map, the robot's track (blue), the fitted tile grid (orange) and each tile's verdict (V visited, S scene / outside).*

**Fixing the map with a better scan slice.** Early maps were full of streaks from terrain and the floor. Re-slicing the lidar cloud gave clean, closed walls:

![SLAM before and after the scan-slice change](resources/Pictures/lite3-robot-dog-ros2/slam_slice_before_after.png)
*Same real bag, two scan settings: before (left) the map is spikes and streaks; after (right) the tile walls close up.*

| Live SLAM in RViz | Nav2 costmap |
|---|---|
| ![Live SLAM](resources/Pictures/lite3-robot-dog-ros2/rviz_live_slam.png) | ![Nav2 costmap](resources/Pictures/lite3-robot-dog-ros2/nav2_costmap.png) |
| Map (black), current scan (red) and robot frame during a real walk. | Inflated costmap the planner sees: corridors stay narrow, so the lattice planner keeps to the centre line. |

---

## Simulation: three levels

I used three simulators, each for what it does best, before trusting anything on the real dog.

<video width="100%" controls muted loop preload="metadata" poster="resources/Pictures/lite3-robot-dog-ros2/sim_montage_poster.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/lite3-robot-dog-ros2/sim_montage.webm" type="video/webm">
  Your browser does not support the video tag.
</video>

*One minute of all three simulators running the same autonomy stack: Gazebo and MuJoCo at about 8× speed, the turtle sim's full 15-minute mission at about 64×. Simulator view on the left, the live SLAM map and Nav2 costmap on the right.*

### MuJoCo: real walking policy, random mazes

MuJoCo runs **DEEP's own reinforcement-learning walking policy**, plus emulators of the motion host and leg odometry, so the exact same BT and Nav2 stack drives it. A generator builds random 6×8 mazes from a library of terrain tiles, and a ground-truth "tile oracle" scores each run.

<video width="100%" controls preload="metadata" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/lite3-robot-dog-ros2/mujoco_maze_nav2.webm" type="video/webm">
  Your browser does not support the video tag.
</video>

*MuJoCo maze run (left) with the live Nav2 costmap and plan (right).*

<video width="60%" controls preload="metadata" style="border-radius: 8px; margin: 1.5rem auto; display: block; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/lite3-robot-dog-ros2/mujoco_hurdles.webm" type="video/webm">
  Your browser does not support the video tag.
</video>

*Testing the walking policy on a block-field corridor.*

| Stairs and ramps | Rough corridor |
|---|---|
| ![MuJoCo stairs](resources/Pictures/lite3-robot-dog-ros2/mujoco_stairs_ramps.png) | ![MuJoCo corridor](resources/Pictures/lite3-robot-dog-ros2/mujoco_rough_corridor.png) |

### Gazebo: the full competition scene with a camera

Gazebo Classic adds what MuJoCo lacked: a camera, the curtain, scene props and QR-coded survivor cards, so perception could run in the loop.

| Stairs in the mission arena | QR survivor card |
|---|---|
| ![Gazebo stairs](resources/Pictures/lite3-robot-dog-ros2/gazebo_stairs.png) | ![Gazebo QR survivor](resources/Pictures/lite3-robot-dog-ros2/gazebo_qr_survivor.png) |

![Gazebo run 4 path on the map](resources/Pictures/lite3-robot-dog-ros2/gazebo_run4_path_map.png)
*Gazebo run 4: saved map, fitted tile grid (cyan) and the robot's true path. The annotation marks where it tipped during the final goal-tile drive, one of the failures that drove the tilt-limit changes.*

Recorded Gazebo results:

- **Random flat maze:** SUCCESS, robot in the goal tile 4 min 40 s after exploration started.
- **Booklet sample arena:** after re-tuning, the sideways share of commanded motion fell from 79% to 29%. The run went from falling at 62 s to crossing ramps → curtain → hurdles → foot of the stairs (14 m) in 3.5 min.

### Turtle sim: the whole mission in 2D, in minutes

Physics sims are slow and use the CPU the stack needs. So I wrote **lite3_turtle_sim**: a kinematic 2D robot with stand-in detectors, a fake VLM server and a fake scoring server, laid out exactly like the real arena B. It runs the *real* BT, SLAM, Nav2 and tile explorer, and writes an HTML report of every run.

![Turtle sim run 24 report](resources/Pictures/lite3-robot-dog-ros2/turtle_sim_run24.png)
*Turtle sim run 24 (arena B layout of 26 Nov): track coloured by gait (blue walking, orange AI mode on the stairs), numbered events, curtain crossed at 204 s, stairs climbed in AI mode, all four feet in final cell A6, zero collisions. The checklist also caught a real bug: task reports carried the viewing cell's position instead of the scene cell's.*

---

## Engineering highlights

- **Tuning a planner for a robot that can't reverse.** The RL walking policy can't walk backwards, barely steps below 0.2 m/s and falls on abrupt starts. The controller went from rotation-shim + MPPI → MPPI → Regulated Pure Pursuit → **DWB** (forward 0–0.25 m/s, sideways ±0.1 m/s, turn 0.5 rad/s), with a custom 4-heading lattice planner so paths follow corridors.
- **A map that folded on itself.** Identical tiles 3.5 m apart caused a false loop closure. Shrinking the loop search space from 8 m to 0.9 m and trusting odometry more fixed it.
- **Walls that disappeared when the dog pitched.** The local costmap dropped walls whenever the body tilted on ramps; setting `min_obstacle_height` to −0.3 m kept them.
- **8× faster curtain detection.** I swapped an open-vocabulary YOLO-World (~310 ms, found 5/22) for a YOLOv8n trained on our own curtain photos (~40 ms, 22/22), running on CPU through onnxruntime.
- **Fitting a 6 GB, no-GPU computer.** Every node is CPU-only with bounded threads. The turtle sim was used to test the BT with the stack pinned to 2 cores.

---

## Two branches: `main` and `sim`

| Branch | What it holds |
|---|---|
| `main` | The code that runs on the dog: BT, Nav2 and SLAM config, perception, tile explorer, turtle sim, tools. |
| `sim` | `main` plus the MuJoCo and Gazebo packages and their closed-loop launches (+62 files, ~8.8k lines). |

Keeping the simulators on their own branch kept heavy sim code and models off the robot. A CI check blocks sim files from reaching `main`, and simulation-proven changes were promoted to `main` by pull request. Once the arena was built (25 Nov), all work moved onto the real robot, using the 2D turtle sim on `main` as the quick laptop check.

---

## What I learned / what I'd do next

- **Simulators lie in different ways.** MuJoCo got the walking right, Gazebo got the sensors right, the 2D sim got the mission logic right and fast. Using all three, each for its strength, found bugs much sooner than any one would.
- **Design for the robot you have.** Many of the biggest wins (DWB limits, tile-centre goals, no backing up, no auto-stand-up) came from accepting the walking policy's limits rather than fighting them.
- **Next:** close the loop on the task-report positions the turtle sim flagged, and finish running the mission without Nav2 for the final approach to the stairs.
