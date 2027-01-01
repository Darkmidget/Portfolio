## In a nutshell

> I programmed a four-legged robot dog to find its own way through an unknown maze of rough terrain, stairs and curtains. It builds a map as it walks, decides one tile at a time where to go next, and reports what it finds, all without a human driving it.

The robot is a **DEEP Robotics Lite3** entered in the **SUTD Legged Robot Challenge 2026**. The manufacturer's firmware keeps the dog balanced and walking. Our team built everything that makes it *autonomous* on top of that, in ROS 2, and I led that software:

- **Seeing:** lidar and camera processing, with object detectors we trained ourselves.
- **Mapping:** SLAM, which builds a map while working out where the robot is in it.
- **Moving:** path planning and motion control with Nav2.
- **Deciding:** a behaviour tree of about 580 nodes that runs the whole mission.

The hardest part was not any single algorithm. It was making all of it run **at the same time on a small onboard computer with no graphics card**, on a walking robot that falls over if it is pushed the wrong way.

<video width="100%" controls preload="metadata" poster="resources/Pictures/lite3-robot-dog-ros2/cover.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/lite3-robot-dog-ros2/real_arena_run.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

*The real Lite3 running the mission tree in the lab's plywood practice arena (17 Nov): ramps and hurdle slats between 0.45 m walls.*

![The Lite3 crossing the practice arena](resources/Pictures/lite3-robot-dog-ros2/real_arena_sequence.jpg)
*Six moments from the same run: the robot working its way over the ramps and hurdle slats of the plywood arena. (On this run the BT switched to the high-step gait on the slats, and the run ended without leaving the maze.)*

> [!TIP]
> **Reading guide.** Each technical section opens with a short **"In plain English"** note for readers without a robotics background. The detail underneath is for engineers. Results are labelled **real robot**, **Gazebo**, **MuJoCo** or **turtle sim**, because they are not the same kind of evidence.

---

## The challenge

The arena is a 3 × 5 grid of ~1.02 m cells plus a final cell, with walls, hidden from the robot until it starts. Pre-mapping is not allowed. A session is 12 minutes, and exploration must be autonomous.

| Task | What the robot has to do | How the stack handles it |
|---|---|---|
| Exploration | Map the maze and visit every reachable cell | slam_toolbox + a custom **tile explorer** + Nav2 |
| Uneven terrain | Cross ramps, canted ramps, block fields | `rug_general` gait everywhere, turning limited while tilted |
| Stairs | Detect and climb a staircase | Depth-camera stair detector, then the manufacturer's **AI mode** gait: square up, climb straight |
| Curtains | Push through a hanging curtain the lidar sees as a wall | **YOLOv8n curtain detector we trained**; the curtain is made passable in the map, then a straight walk through |
| Scene understanding | Identify rooms (kitchen, workshop…) and hazards or survivors | Camera images sent to the organisers' vision-language model (VLM) server; reported as tasks M01–M05 |
| Survivors | Read the QR code on the wall beside the conscious survivor (task M04) | A QR reader (quirc). It never decoded a code in the maze: the code was at too steep an angle. On competition morning (27 Nov) it was switched off on the robot and the VLM prompt only flagged that a code was there (PR #21, never merged) |
| Finish | Stop in the final cell | Goal-tile check in the BT |

---

## My role

Team project. I led the software: 209 of the robot repository's 211 commits (30 Oct – 29 Nov 2026), including 16 merged pull requests. My teammates built the scene-recognition prototype (YOLO11n) and the VLM scene node, worked on the curtain dataset, and ran sessions with me on the shared robot.

My parts:

- **Architecture and integration.** One launch per run: the behaviour tree starts and supervises everything else.
- **Navigation and SLAM.** slam_toolbox and Nav2 tuning for a legged robot, a custom tile explorer, the odometry bridge and the lidar scan pipeline. Four local planners were tried, in real-robot and simulated runs.
- **Perception.** Stair, curtain, white-ball, person and QR detectors, and the dataset and training pipelines for the YOLO models.
- **CPU budgeting.** Measuring and cutting CPU and data-link load until the stack fit on the robot's computer.
- **Logic control.** The BehaviorTree.CPP v4 mission tree (40 C++ plugins registering 47 node types at the code freeze), safety checks and failure handling.
- **Simulation and tooling.** MuJoCo and Gazebo closed-loop simulations, a 2D "turtle" sim, a web-based live viewer for the behaviour tree, and rosbag analysis tools.
- **AI-assisted development.** I directed Claude (an AI coding assistant) through most of the implementation: 166 commits are co-authored with it. [More below](#ai-assisted-development).

---

## Key engineering decisions & adaptations

> [!DECISION]
> **CPU-first architecture over GPU offloading:** The onboard computer has 10 CPU cores, 6 GB RAM, and no GPU. We capped YOLO detector threads, relayed depth at 5 Hz, and moved heavy planning to lightweight C++ plugins.

> [!ADAPTATION]
> **Real-hardware pivots:** Tried 4 Nav2 local planners before settling on DWB + Smac lattice; fixed a vendor-bridge bottleneck that throttled standing IMU updates from 3–6 Hz up to 87–186 Hz; and switched off QR decoding on competition morning when steep wall angles prevented reliable reads.

| Challenge | Options Considered | Choice & Adaptation |
|---|---|---|
| Local path planning | MPPI, Rotation Shim, RPP, DWB | **DWB + Smac lattice** after real-robot and Gazebo tests showed better stability on ramps |
| Onboard compute | Full-rate detectors vs. budgeted | **Capped detector CPU** (from ~6 of 10 cores) + 5 Hz depth relay |
| Vendor bridge IMU lag | Default topic rate vs. bridge fix | **Fixed odom_tf_bridge** to lift standing IMU rate from 3–6 Hz to 87–186 Hz |
| Steep-angle QR codes | `quirc` decoder vs. VLM flag | **Disabled `quirc` on competition morning**; used VLM prompt to flag code presence |
| Validation | Real robot only vs. multi-sim | **MuJoCo + Gazebo + 2D BT turtle sim** to test 580-node logic safely |

---

## What the dog sees

> [!NOTE]
> **In plain English:** the robot has two "eyes". A normal colour camera recognises objects (a curtain, a QR code, a room). A depth camera measures how far away everything is, which is how it spots a staircase. A laser scanner (lidar) on top measures the walls for the map.

<video width="100%" controls muted loop preload="metadata" poster="resources/Pictures/lite3-robot-dog-ros2/onboard_camera_poster.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/lite3-robot-dog-ros2/onboard_camera_run002.webm" type="video/webm">
  Your browser does not support the video tag.
</video>

*The Orbbec RGB-D camera on the Lite3 during real run 002 (5 Nov, teleoperated; time-lapse): hurdles, ramps, a scene room, the block field and the staircase. Depth on the right: red is near, blue is far.*

![Onboard camera views](resources/Pictures/lite3-robot-dog-ros2/onboard_camera_grid.jpg)
*Six frames from the same run, one per obstacle type the perception stack has to handle.*

---

## System architecture

> [!NOTE]
> **In plain English:** data flows top to bottom. Every sensor reading leaves the robot through one vendor bridge, the bottleneck behind the IMU problems below. The lidar and leg sensors feed the map. The cameras feed the detectors. The map and detections feed the decision-maker (the behaviour tree). It asks the tile explorer where to go next, gives the path planner that goal, and takes over the legs directly for special moves (stairs, curtain, turns Nav2 refuses). Both send speed commands to the robot's own walking controller.

```mermaid
graph TD
  subgraph Sensors["Lite3 sensors"]
    O[Leg odometry + IMU]
    L[Livox Mid-360 lidar]
    C[Orbbec RGB-D camera]
  end
  O --> BR
  L --> BR
  C --> BR
  BR[[Vendor bridge: one message per topic per cycle]]

  subgraph Computer["Onboard computer: 10 cores, no GPU"]
    OB[odom_tf_bridge<br/>clock fix, AI-mode jump filter]
    SS[Scan slice 0.42-1.45 m<br/>levelled, body filtered]
    AL[AlignMapToWalls<br/>at start-up]
    SLAM[slam_toolbox]
    CME[curtain_map_editor<br/>opens confirmed curtains]
    DR[depth_relay 5 Hz]
    PER[Detectors: curtain,<br/>stairs, QR, VLM scene]
    TE[Tile explorer<br/>lidar-only tile verdict]
    BT{{Mission behaviour tree}}
    NAV[Nav2<br/>Smac lattice + DWB]
  end
  SRV[(Organisers' VLM<br/>and scoring servers)]

  BR -- odometry, IMU --> OB
  BR -- lidar --> SS
  OB --> SS
  SS -- /scan --> AL --> SLAM
  SS -- /scan --> SLAM
  SLAM -- /map --> CME
  SS --> CME
  SS -- /scan --> TE
  CME --> TE
  CME --> NAV
  BR -- depth --> DR --> PER
  BR -- compressed colour --> PER
  PER <--> SRV
  PER -- curtains --> CME
  PER -- curtain, stairs, QR --> BT
  PER -- curtain, stairs --> TE
  BR -- IMU for tilt checks --> BT
  BT -- QR report --> SRV
  BT -- next tile? --> TE
  TE -- tile goal --> BT
  BT -- goal --> NAV

  subgraph Walk["Lite3 walking"]
    TR[transfer node] --> MH[Motion host<br/>DEEP gait, AI mode]
  end
  NAV -- /cmd_vel --> TR
  BT -- "/cmd_vel: stairs, curtain, refused turns, Nav2-off mode" --> TR
  BT -- "/simple_cmd: modes, gaits" --> TR
```

| Layer | Key choices |
|---|---|
| **Odometry** | The robot never broadcast `odom → base_link`, so `odom_tf_bridge` builds it from leg odometry and IMU. It converts the robot's boot-time timestamps to ROS time and stamps each pose on arrival (they came in 2–160 ms late). It re-sends the pose at 50 Hz, and a jump filter removes the odometry reset that happens when the robot enters or leaves AI mode. |
| **Laser scan** | The 3D lidar cloud is sliced to a 2D scan at 0.42–1.45 m height in a levelled frame. It sees the 0.45 m walls, but not the terrain or stairs, which would otherwise show up as walls. |
| **Wall alignment** | `AlignMapToWalls` finds the maze wall angle at start-up and rotates the map frame, so the planner's four headings run along the corridors however the robot was placed. |
| **SLAM** | slam_toolbox. The loop-closure search was shrunk from 8 m to 0.9 m after identical-looking tiles 3.6 m apart folded the map onto itself (Gazebo, 17 Nov). |
| **Nav2** | Smac State Lattice planner with a custom 4-heading lattice, and the DWB controller ([why](#local-planners-compared)). |
| **Commands** | Mode, gait and AI-mode switches are hex codes on `/simple_cmd` (e.g. navigation `0x21010C03`). Mode and gait codes are sent 3× (AI-mode codes and toggles once), and only once a `/simple_cmd` subscriber (DEEP's `transfer` node) exists. |

---

## Making it fit: CPU and data-link budget

> [!NOTE]
> **In plain English:** the robot's computer is about as powerful as a mid-range laptop with no graphics card. Mapping, path planning, several AI camera models and the mission logic all had to share it. When they asked for more than it had, everything ran late: the map lagged, the planner gave up, and safety checks read stale data. A large part of the project was making the whole system fit, and keep working, on a computer that was always nearly full.

**The budget:** 10 CPU cores, 6 GB RAM, no GPU. Even the build had to be limited to 2 parallel jobs, or compiling BehaviorTree.CPP ran the robot out of memory.

**What saturation looked like on the robot:**
- System load of 3–11.
- Nav2's 20 Hz controller missed its deadline on most cycles; the planner managed about 1.4 Hz.
- 20–60 "TF extrapolation" errors per run (the map → robot transform arriving too late to use).
- Across 22 Nov, **4,378 TF errors and 40 Nav2 aborts**.

### Where the CPU went, and what I did about it

**1. The camera models.** Measured on 22 Nov, four camera detectors used about **6 of the 10 cores**: white ball 233%, person 187%, curtain 140%, QR 60%. I:
- Capped rates and threads: white ball 3 Hz on 1 inference thread, person and QR 2 Hz.
- Started the white-ball model only for the final ball search (the ball task is off by default since 26 Nov), and stopped starting the person detector after 23 Nov.
- Ran the curtain and QR detectors at Linux's lowest scheduling priority (`SCHED_IDLE`), with a requested 50% CPU quota. That way the TF bridges, SLAM and Nav2 always run first. Neither was verified on the robot; in Gazebo the priority change cut the rotation shim's TF failures from 14 to 0.

**2. Raw camera streams and the robot's data link.** This was the subtlest issue to find:
- Every robot topic passes through one vendor bridge node that forwards one message per topic per cycle.
- Five perception nodes held six raw-image subscriptions (3 colour, 3 depth): four of my detectors and the scene node.
- The bridge spent its time copying images. The **IMU, leg odometry and lidar all dropped to about 3.5 Hz**, even though the CPU was 70–93% idle.

I found it with subscribe-only test readers on the standing robot, then:
- Switched to compressed colour.
- Added a **`depth_relay` node** as the *only* raw-depth reader. It subscribes for one frame, re-publishes it, then unsubscribes.

| Raw-depth reading (robot standing) | IMU rate through the bridge |
|---|---|
| No depth reader | 200 Hz |
| One reader taking every frame (30/s), plus the compressed-colour and lidar readers | **30 Hz** |
| Relay at 10 frames/s | 178 Hz |
| Relay at 5 frames/s (shipped) | **190 Hz** |
| Relay at 5/s + the full mission set of readers | 186 / 87 Hz (two measurements) |

**It helped, but did not fully fix whole missions.** The best 26 Nov run still had the IMU at 37–130 Hz, and a 25 Nov mission ran into a wall at 1.7–2.9 Hz. That is why the final tile decisions use **only the lidar**: as I put it then, "using camera will saturate the entire dds".

**3. Everything else that was trimmed:**
- Removed the path-step detector and the camera-coverage node from the robot launch.
- Turned off slam_toolbox's interactive mode, whose RViz markers cost robot CPU.
- Raised the SLAM transform timeout from 1 s to 2 s, so Nav2 still finds a usable map pose under load.
- Made the BT watch only the lidar for "sensors alive", so a camera outage pauses nothing.

**Storage.** Recording everything except the raw camera streams (colour kept as JPEG) runs about 6 MB/s (4.8 MB/s of it lidar), so a 6-minute mission is about 2 GB on a disk with about 11 GB free. Rosbags for analysis came to 18 GB on the laptop; one 127 s real run alone was 8.5 GB.

**Testing under saturation on purpose.** In simulation I pinned the stack to 2–3 cores with `taskset` and ran it at `nice 19`, so the sim would fail the way the robot fails. On 2 cores it reproduced the robot's symptoms: 177 missed control deadlines and 74 TF errors in one run.

---

## Navigation: finding a local planner the dog can follow

> [!NOTE]
> **In plain English:** Nav2 has two parts. A *global planner* draws the route through the map. A *local planner* (controller) turns that route into "walk this fast, turn this much" twenty times a second. Most controllers are designed for wheeled robots. A legged robot is different: in simulation its walking controller couldn't walk backwards, ignored very slow turns and stumbled if it started too suddenly. On the real robot, turns that the planner commanded too slowly or too late, a tight 1 m grid and a heavily loaded computer kept driving it into trouble.

**The walker's limits.** These shaped every choice:
- **Turning: a dead zone in simulation, not on the real gait.** In MuJoCo, DEEP's policy did not turn below ~0.25 rad/s. On flat floor the real robot tracked 0.2–0.5 rad/s turns 1:1 (17 Nov calibration bag), yet in real runs most commanded turns sat below 0.25 rad/s and the robot barely turned. The causes were on the command side: the shim's failed TF lookups, late odometry, the starved IMU and refused turns.
- It reverses **0%** of a backwards command and barely steps below **~0.2 m/s** (MuJoCo measurements; reverse walking was never measured on the real robot).
- It spun out at 0.3–0.35 m/s from a standstill (MuJoCo).
- Its rear corners are 0.36 m from the centre, so in a 1.02 m cell it can only turn on the spot close to the cell's centre line.

### How Nav2 runs on this robot

A goal from the behaviour tree (always the centre of a neighbouring tile) passes through five stages:

1. **bt_navigator** runs Nav2's own small behaviour tree for that goal: replan once a second, follow the path in between, and try one recovery before giving up.
2. **Planner** (Smac State Lattice) draws a route on the *global costmap*, a 20 × 20 m grid built from the SLAM map plus the latest lidar scan.
3. **Controller** (DWB) turns the route into speed commands 20 times a second, checked against a *local costmap*: a 3 × 3 m window of recent lidar around the robot.
4. **Velocity smoother** limits acceleration, because the walking controller stumbles on abrupt starts and stops.
5. **Goal and progress checkers** decide when the robot has arrived, or when it is stuck and the goal should be dropped.

There is no AMCL and no map server: slam_toolbox provides both the map and the robot's position in it. Both costmaps read `/map_nav` and `/scan_nav`, copies of the SLAM map and scan in which a confirmed curtain is made passable (`curtain_map_editor`).

**Key parameters and why they have these values:**

| Setting | Value | Why |
|---|---|---|
| Global planner | Smac State Lattice, custom 4-heading lattice (0/90/180/270°), 5 cm grid, 90° corners only | Paths follow the rows and columns of tiles, like the maze itself |
| `cost_penalty` | 6.0 | Keeps lattice paths on the corridor centre line |
| `non_straight_penalty` | 1.05 | 4.0 made paths cut corners 0.25 m from wall ends |
| Path smoothing, analytic expansion | off | Both would cut corners diagonally |
| `allow_unknown` | true | Otherwise unmapped cells touching the footprint stop every plan with "start in lethal space" |
| Global footprint | circle, radius 0.18 m | The lattice snaps the start heading to an axis and checks the footprint there. With a rectangle one run had 17 refused starts; with the circle, none. 0.16 m ran too close to walls, 0.21 m refused starts at wall ends |
| Global inflation | radius 0.7 m, cost scaling 6.0 (was 2.5) | With 6.0 a cell next to a wall costs 198 against 50 on the centre line, so the planner prefers the centre |
| Global costmap | rolling 20 × 20 m, 5 cm cells | Sized to the SLAM map, it lost walls along one edge; 20 m covers the whole arena |
| Local footprint | 6-point polygon with the front corners cut, 1 cm padding | The knees point backwards, so the front corners are empty; with a plain rectangle, turns in a 0.90 m corridor were refused |
| Local costmap | 3 × 3 m, 2.5 cm cells (was 5 cm), inflation 0.4 m | Finer cells mark a thin wall at most 2.5 cm closer than it really is |
| `min_obstacle_height` | −0.3 m | The scan is a flat ring at ground level; points a millimetre below zero were dropped, which erased one side of every wall |
| Controller | DWB: 8 forward × 5 sideways × 20 turn samples, each simulated 1.2 s, at 20 Hz | Pure turns and small side steps are both in its sample set (see the comparison below) |
| Speed limits | forward 0–0.25 m/s, sideways ±0.1 m/s, turn 0.5 rad/s | No reverse (the walker doesn't walk backwards in sim), small side steps back to the tile centre line, and the walker spun out above 0.3 m/s from a standstill (MuJoCo) |
| DWB critics | PathAlign 32, PathDist 32, RotateToGoal 32, GoalAlign 24, GoalDist 24, BaseObstacle 0.02, Oscillation | Staying on the planned path and reaching the goal heading carry most of the weight; obstacles are scored from the inflated costmap |
| Goal tolerance | 0.10 m, 0.20 rad | At 0.25 m the robot stopped off the tile centre, where its corners hit walls on the next turn |
| Progress checker | 0.3 m or 0.3 rad within 5 s (was 15 s) | A turn on the spot counts as progress; 5 s lets Nav2 give up before the mission's own stuck check |
| Velocity smoother | max accel 0.25 m/s², 0.5 rad/s²; no deadband | Commands ramp up from zero instead of jumping to 0.2 m/s |
| Recoveries | one round of costmap clearing, then abort; spin, back-up and wait removed | Spinning was refused in 0.9 m corridors and tipped the robot on stairs, and the walker can't back up. The local costmap is never wiped completely: the lidar can't see a wall beside the hind legs, so a wiped wall would not come back |
| Timeouts | server 1,000 ms (Nav2 default 20 ms), service 2,000 ms, transforms 1.0 s | On a loaded computer a late reply is not a failure; the defaults aborted good goals |

### The timeline

| Date | Controller | Where | What happened | Decision |
|---|---|---|---|---|
| 6 Nov | **MPPI** (+ 4-heading lattice planner) | Real robot | Missed its 20 Hz loop; every plan "start in lethal space" near walls; after a refused recovery spin the robot stumbled (roll 31°, pitch 43°) | Keep MPPI, fix the costmaps |
| 16 Nov | **Rotation shim + MPPI** | Gazebo | MPPI walked, strafed and turned at once from a standstill; the walker fell or ended up diagonal | Add the shim to turn first |
| 17 Nov | **MPPI** critics 9 → 5, sideways 0.3 → 0.1 m/s | Gazebo | Sideways share of motion 79% → 29% | Keep |
| 17 Nov | **Regulated Pure Pursuit (RPP)** | Gazebo, 10 runs | Faster (curtain at 46 s vs 77 s), but 0.15 m off the centre of a 0.9 m corridor it could not turn, and it wedged in a doorway | Drop |
| 22 Nov | **DWB behind the shim** | Gazebo, CPU-starved | 1 frontier per run, 15 "No valid trajectories" (single runs) | Back to MPPI |
| 22 Nov | **Shim + MPPI** (sideways 0.1 m/s) | Real robot (venue) | 8–12 stalls per run; detectors on ~6 cores and 116 missed control deadlines; still 362 in the last run after capping them | Cap detectors; that evening, no sideways |
| 23 Nov | **MPPI alone** (shim removed) | Real robot | The shim's TF lookup had failed on 34 of 35 paths; MPPI alone turned 0.11 rad in 6 s | Turn faster (0.35 → 0.6 rad/s) |
| 24 Nov | **Shim + MPPI**, shim turn 0.6 → 1.2 → 0.9 → 0.75 rad/s | Real robot | "The robot barely turned": most turn commands were below 0.25 rad/s, because the shim's turn was skipped when its TF lookup failed | Keep looking |
| 25 Nov | **Plain MPPI** (15 Nov config) | Real robot | Turn-only goals "succeeded" without turning; 62 goals re-sent | Revert |
| 25 Nov | **Shim + MPPI** (20 Nov config) | Real robot | Shim's map → odom lookup failed 820 times (~0.13 s late) | Replace |
| 25–26 Nov | **RPP** | Real robot | Turns on the spot without the shim. "Cleared 3 tiles", but 184 "collision ahead" refusals in 12 h | Keep for now |
| 26 Nov | **DWB**, no shim | Turtle sim → real robot | RPP stuck in tile C4 in the sim (132 refusals); DWB passed and reached the final cell. Tested on the real robot that evening and it worked (not recorded) | Final config |

### Local planners compared

| | **MPPI** | **Rotation shim** | **RPP** | **DWB** |
|---|---|---|---|---|
| **How it works** | Each cycle: samples **1,000** random velocity sequences, rolls each forward 30–56 steps (1.5–2.8 s), scores them with critics, and averages the best | A wrapper: turns on the spot to face the path, then hands control to another controller | Geometric: steers towards a look-ahead point on the path | Samples a grid of velocities (8 forward × 5 sideways × 20 turn = **800**), simulates each 1.2 s, and picks the best-scoring one |
| **Compute** | **Heaviest on paper:** 30–56 k state predictions per cycle at 20 Hz, plus critic scoring. Missed its 20 Hz deadline on the real robot (6 Nov) and on 22 Nov, but measured at only ~8% of a core: it missed because it waited its turn behind the TF bridges, SLAM and the camera detectors. On the starved cores (robot and sim) it was cut to 10 Hz × 15 steps, keeping a 1.5 s horizon; an earlier 2.8 s horizon had made it creep at 0.05 m/s before corners | Light | Very light: no sampling | Moderate: a similar number of candidates to MPPI but no iterative optimisation. Its CPU use on the robot was **never measured** |
| **Strengths** | Smooth, handles forward + sideways + turn, good around obstacles | Makes MPPI turn first | Turns on the spot itself; waits up to 1 s for late transforms | Pure turns and small sideways steps are both in its sample set; tolerates late transforms; no shim needed |
| **Weaknesses here** | Blends walking with small turns (mostly below 0.25 rad/s on the robot); strafed until sideways speed was capped | Looks up TF at "now" with a fixed 0.1 s timeout: failed 34 of 35 paths, and 820 times in one run, on the loaded robot | No sideways command: off-centre in a 1.02 m cell its rear corners hit walls when turning, so its collision check refused | Arced and brushed walls when 0.2–0.3 m off-centre (sim). It worked on the real robot, but that run was not recorded |

**Critics: how each controller scores its options.** A *critic* is a cost function that rates each candidate motion. The controller picks the cheapest.
- **MPPI** (final: 5 critics, cut from 9 on 17 Nov): `ConstraintCritic` (stay within speed limits), `CostCritic` (avoid costly cells near walls), `GoalCritic` (get closer to the goal), `PathAlignCritic` (stay on the path), `PathFollowCritic` (move along it).
- **DWB** (final: 7 critics): `BaseObstacle` (stay clear of obstacles), `PathAlign` and `PathDist` (stay on the path), `GoalAlign` and `GoalDist` (head for the goal), `RotateToGoal` (turn to the goal heading at the end), `Oscillation` (don't wobble back and forth).

**Final DWB settings:**
- Forward 0–0.25 m/s (0 minimum: the walker can't reverse).
- Sideways ±0.1 m/s, turning 0.5 rad/s.
- 1.2 s look-ahead, 7 critics, 20 Hz.
- Goal tolerance 0.10 m / 0.2 rad.

**Global planners compared:**
- **Smac State Lattice, 4 headings.** Keeps paths on corridor centre lines with 90° corners. But it snaps the start heading: near a wall, or with the map 29° off the walls, every plan failed with "start in lethal space" (8 of 8 on 25 Nov).
- **Smac 2D** (22–25 Nov). Plans in any direction. Adopted because the lattice's paths ran along the SLAM map's axes, 8.4° off the real walls, and zigzagged; dropped when the 20 Nov config (lattice + `AlignMapToWalls`) was restored.
- **Final.** The lattice, made safe by `AlignMapToWalls`, which lines the map up with the walls at start-up, and by the tile explorer, which only asks for tile-centre goals.

> [!IMPORTANT]
> **Lessons:**
> - **Measure how the robot responds before tuning the controller.** A 17 Nov calibration bag already showed 1:1 turn tracking on flat floor, so the slow turns came from the command path, not the gait. Several controllers were tuned for days before that was clear.
> - **On a loaded computer, prefer components that tolerate late data.** On starved cores (robot and CPU-pinned sim) MPPI missed its 20 Hz deadline 100–180 times a run while using only ~8% of a core, because it waited behind the TF bridges, SLAM and the detectors. The rotation shim failed because it waited only 0.1 s for transforms. RPP and DWB wait up to 1 s.
> - **The robot's geometry decides the controller in tight cells.** A controller that can't step sideways fails as soon as the robot stops off-centre.
> - **Change one thing per run.** Between 24 Nov 14:54 and 25 Nov 16:44 the controller setup changed five times, often with other changes in the same push, so several runs can't be attributed to one cause.

---

## SLAM and the maps it built

> [!NOTE]
> **In plain English:** SLAM (Simultaneous Localisation and Mapping) is how the robot draws a map of a place it has never seen while keeping track of where it is on that map. Get it wrong and the map smears, walls double up, and the robot "thinks" it is somewhere else.

### How the map is built

slam_toolbox (asynchronous mapping mode) matches each new 2D lidar scan against the scans before it to work out how the robot moved, and adds it to a pose graph. When the robot comes back near a place it has seen, a *loop closure* pulls the whole graph into line. Four steps prepare its input:

1. **Odometry bridge.** The robot publishes no `odom → base_link` transform, so `odom_tf_bridge` builds one: position from the leg odometry, rotation from the IMU. It stamps each sample on arrival (the robot's own stamps use its boot clock) and re-sends the newest pose at 50 Hz, so the transform is never more than ~20 ms old. A jump filter removes position steps over 0.2 m that would need more than 3 m/s, which is what entering or leaving AI mode produces.
2. **Level frame.** `base_stabilized` is the robot's position and heading with roll and pitch removed, at ground height. Slicing in this frame keeps a 12° ramp from cutting the floor into the scan as a wall.
3. **Scan slice.** `pointcloud_to_laserscan` turns the 3D Livox cloud into a 360° scan from points 0.42–1.45 m above the ground, out to 4 m. A box filter then removes the robot's own body and lidar guard ("else the robot maps itself").
4. **Wall alignment.** Before SLAM starts, the BT's `AlignMapToWalls` reads 20 scans with the robot standing still. It cuts each scan into short straight pieces (≥ 15 cm, ≥ 5 points, line fit within 2 cm), and each piece votes for its direction with angles multiplied by four, so walls at 0° and 90° vote for the same answer. The winning angle becomes a fixed `odom_aligned → odom` rotation, and slam_toolbox maps in `odom_aligned`, so the map's axes run along the maze walls whatever way the robot started. The vote's strength is a 0–1 confidence; the mission accepts 0.3, because the real arena start scored 0.35–0.43.

**Key slam_toolbox and scan parameters:**

| Setting | Value | Why |
|---|---|---|
| Slice height | 0.42–1.45 m (was 0.38) | Arena walls are 0.45 m tall, so they keep a 3 cm band, while terrain, stair steps and low props stay below it. An older slice at ~0.22 m mapped the floor (77 floor beams per scan, map rotated 5.8°) |
| Scan range | 0.15–4.0 m (was 2 m, 12 m before that) | At 2 m each scan saw only about two tiles and cleared little; 4 m covers three tiles. The slice alone doesn't hide the hall beyond the 0.45 m walls, so this range limit is what keeps the hall out of the map |
| No-return beams | published as 15 m, `max_laser_range` 10 m | Above the SLAM range limit, so a beam that hit nothing neither marks nor clears anything |
| Resolution | 0.05 m | 5 cm cells; a tile is about 20 cells wide |
| `map_update_interval` | 2.0 s | Fresh enough for tile-by-tile exploration |
| `minimum_travel_distance` / heading | 0.05 m / 0.05 rad (was 0) | At 0 a robot standing still added a node every 0.5 s and filled the scan buffer with copies of one view |
| `loop_search_space_dimension` | 0.9 m (default 8) | Tiles look identical. With ±4 m a false loop 3.5 tiles away folded the map (a 3.57 m jump, Gazebo); ±0.45 m is under half a tile |
| `distance_variance_penalty` | 0.15 (default 0.5) | After a curtain crossing the match jumped 0.3 m sideways; with 0.15 it was 3 cm off |
| `angle_variance_penalty` | 0.2 (default 1.0) | The first match after a curtain turned the pose 14° and rotated the map beyond it by ~20° |
| `transform_timeout` | 2.0 s (was 0.3, then 1.0) | On the loaded robot the map → odom transform arrived 0.09–0.25 s later than Nav2 asked for, and controllers failed every step |
| `occupancy_threshold` | 0.1 (was 0.05) | At 0.05 a single stray hit became a permanent wall |
| `min_laser_range` | 0.1 m | Drops reflections off the robot's own body |
| Interactive mode | off | Only needed for editing the map live in RViz, and it costs CPU |

![Real SLAM map of the arena](resources/Pictures/lite3-robot-dog-ros2/real_slam_map_arena.png)
*SLAM map built by the real robot in the competition hall (26 Nov): the maze walls in the centre, the open hall around it.*

![Real run 002: map, track and tile grid](resources/Pictures/lite3-robot-dog-ros2/real_run002_map_tiles.png)
*Real run 002 replayed through the stack: SLAM map, the robot's track (blue), the fitted tile grid (orange) and each tile's verdict (V visited, S scene / outside).*

**Fixing the map with a better scan slice.** Early maps were full of streaks from terrain and the floor. Re-slicing the lidar cloud gave clean, closed walls:

![SLAM before and after the scan-slice change](resources/Pictures/lite3-robot-dog-ros2/slam_slice_before_after.png)
*Same real bag, two scan settings: before (left) the map is spikes and streaks; after (right) the tile walls close up.*

**Other SLAM problems I fixed:**
- **A map that folded on itself (Gazebo, 17 Nov).** Identical tiles 3.6 m apart triggered a false "I've been here before". Shrinking the loop-closure search from 8 m to 0.9 m and trusting odometry more fixed it.
- **Leg odometry drift.** On run 002 the legs reported 10.55 m for an 11.83 m walk, with up to ~8° of heading drift. SLAM corrects this, as long as it gets lidar scans on time.
- **Odometry that resets.** Entering the manufacturer's AI mode zeroes the leg odometry (12.4 m in a standing test; a 17 m jump on the map on 24 Nov), and leaving restores it. A jump filter in the odometry bridge removes the jumps. In AI mode the odometry also drifted ~3 m / 83° in 40 s while standing still. That drift is avoided by using AI mode only on the stairs.
- **A wall side missing from both costmaps.** Scan points 1 mm below ground level were being dropped, so one whole side of every wall vanished (Gazebo, 17 Nov). Setting `min_obstacle_height` to −0.3 m fixed it.

| Live SLAM in RViz | Nav2 costmap |
|---|---|
| ![Live SLAM](resources/Pictures/lite3-robot-dog-ros2/rviz_live_slam.png) | ![Nav2 costmap](resources/Pictures/lite3-robot-dog-ros2/nav2_costmap.png) |
| Map (black), current scan (red) and robot frame during a real walk. | Inflated costmap the planner sees: corridors stay narrow, so the lattice planner keeps to the centre line. |

---

## Perception: training our own detectors

> [!NOTE]
> **In plain English:** off-the-shelf AI models didn't recognise the competition's curtain, and the ones that came close were far too slow for the robot's computer. So we collected our own photos, labelled them, and trained small, fast object detectors (YOLO models) that run on the robot's processor alone.

**Curtain detector (YOLOv8n):**
- **Data:** about 275 images: phone photos plus Lite3 camera frames from two lab walks. Labels came from a red box drawn on a copy of each photo, converted by a script; a pre-labelling script handled the camera walks.
- **Training:** 640 px, up to 100 epochs, exported to ONNX at 416 px and run on CPU with onnxruntime.
- **Result:** found **22 of 22 and 8 of 8** curtains on held-out walks, with 1 false box in 76 frames, at **~40 ms per frame**.
- **The alternative:** an open-vocabulary model (YOLO-World) took ~310 ms and found only 5 of 22, so it was dropped.
- **Confirming a curtain:** two sightings within 60 s whose centres agree within 0.3 m. An earlier "3 within 20 s" rule missed curtains the robot only glanced at twice. The crossing is offered only once at least 0.45 m of cloth has been measured with the depth camera. A curtain seen on a border the lidar can see through is rejected.

**White-ball detector (YOLOv8n)** for the final task:
- **Data:** 1,680 frames from one recorded session.
- **Labelling:** 80 seed frames were hand-labelled. A first model pre-labelled the rest (about 1,600, for 1,672 labelled frames in all), and flagged frames were reviewed on contact sheets.
- **Result:** mAP50 0.995. On held-out frames it found **228 of 230** balls with **0 of 122** false detections.
- The ball task itself is off by default since 26 Nov.

**Person detector:** the stock YOLOv8n person class, capped at 2 Hz, and not started since 23 Nov to save CPU.

**Detectors without machine learning:**
- **Stairs:** height profiles of strips of the depth image, then levels, edges and risers. About 3–5 ms per frame. On real run 002 it fired only on the real staircase.
- **QR codes:** the vendored `quirc` library (~5 ms per frame), which read 40 of 42 synthetic codes where OpenCV 4.5.4's reader read 0. In the maze it never decoded a code, because the code was at too steep an angle; on the morning of 27 Nov it was switched off on the robot (PR #21, never merged).

The dataset tools, pre-labelling, training and evaluation scripts were written with Claude.

---

## The robot dog itself: walking and hardware realities

> [!NOTE]
> **In plain English:** the Lite3 walks with the manufacturer's own control software, which we could not see inside or change. We could only pick its gaits and send it speed commands. Our software had to work around what that walker could and could not do.

**Gaits on the real robot:**
- **`rug_general`** (rough-ground walking) everywhere.
- **The manufacturer's AI mode** only on the stairs.
- **`hstep`** (a high-stepping gait) was dropped after it rolled the simulated walker on canted ramps and, as a stall fallback, tilted the real robot 33° on the terrain row.

The real gaits are DEEP firmware. The team had no access to it, and the simulators never ran it.

**Walking policies in simulation.** These were *stand-ins*, not models of the real gait:
- **MuJoCo** ran DEEP's published RL policy (`sdk_deploy`). It crossed none of the four terrain corridors, and on about 1 in 10 starts it spun and rolled on its first move.
- **A third-party high-stepping policy (HIM)**, an ONNX network with 270 inputs and 12 joint outputs at 50 Hz, crossed 14 cm stairs 5 of 5 times, but canted ramps 0 of 5.
- **Gazebo** used a team-written trot controller from 21 Nov, matched to the real gait on flat floor.

**What the hardware taught me:**
- **Falls are expensive.** On 22 Nov the high-step fallback tilted the robot 33°. A "sit and stand" recovery then stood it up, and 1 s later it rolled over (64°). In a later run the same recovery stood it up wedged at 13°. I **removed** the recovery as more dangerous than useful. Now the only fatal check is a >60° tilt, and turning is slowed whenever the body tilts more than 5°.
- **The IMU is the robot's sense of balance.** A legged robot depends on it, and so did my tilt checks and the odometry bridge. When the camera readers starved the data link, the ROS IMU stream fell to about 3.5 Hz and my safety checks read stale data. That's why the depth relay and the 0.5 s IMU freshness limit exist.
- **The firmware's odometry has quirks you only find standing still.** With the whole mission in AI mode (24 Nov), the robot suddenly appeared 17 m from where the map was anchored. A five-minute standing test on 25 Nov found why: entering AI mode resets the leg odometry to zero, and leaving it restores the old value. AI mode went back to the stairs only, the modes are now set before SLAM starts, and the odometry bridge filters the jumps.
- **A tilt check can't tell a wobble from a slope.** On rough ground the body rocked 16–25° while Nav2 kept walking. The "pause and resend the goal when tilted" rule helped on wobbles but kept cancelling goals on genuine slopes.

- **Robot time is scarce.** Sessions ended when the battery ran out, the robot was shared, and the motors heat up over long sessions. So much of the testing went through simulators and recorded rosbags.

---

## Logic control: the behaviour tree

> [!NOTE]
> **In plain English:** a behaviour tree is a flowchart the robot re-reads ten times a second to decide what to do *right now*: "is start-up done? → is the robot tipping? → is the operator driving? → has exploration run out of tiles, so cross the marked stairs or curtain? → otherwise keep exploring". It's easier to extend than a hand-written state machine, but it reacts to every new reading, so one wrong detection can make it change its mind.

The whole mission is one **BehaviorTree.CPP v4** tree, `MainAutonomyRoot`: about 580 nodes defined in the root and 21 subtrees (not counting the 35 calls between them), 1,894 once subtrees are expanded at load time, as the live viewer shows. You launch one thing. The tree cleans up leftovers, sets the robot's modes, launches SLAM, perception and Nav2, then explores. By design it never ends on its own: when no tile is left it parks on the exit tile and waits for the operator to move the robot, then explores again. Only the 15-minute limit, a tip-over or the operator's Ctrl+C end the run (or STAIRS_HELD, when stair climbing is switched off), and the map is saved when the tree itself ends the run.

```mermaid
graph TD
  ROOT[MissionSequence] --> SU{StartUp<br/>else STARTUP_FAILED}
  ROOT --> RUN{RunMission<br/>else record end reason}
  ROOT --> SAVE[SaveMap + resume point]
  ROOT --> OK[MissionSucceeded?]

  SU --> B1[SystemBringup<br/>clean start, robot modes, scan,<br/>wall alignment, SLAM, perception, Nav2]
  SU --> B5[Record start pose = arena origin]
  SU --> B6[360 deg look-around spin]
  SU --> B7[Launch tile explorer]

  RUN --> TL[Timeout 15 min<br/>else TIME_LIMIT]
  TL --> WD[MotionWatchdog<br/>TIPPED if tilt over 60 deg]
  WD --> PAR[[Parallel: run all tasks]]
  PAR --> EX[Explore, then wait for a teleop<br/>and explore again]
  EX --> MN[MazeNavigationWhileSensorsFresh<br/>tiles, then stairs / curtain, exit tile]
  EX --> ME[MazeExit ball search<br/>off by default]
  EX --> AT[AfterEachTeleopExploreAgain]
  PAR --> TP[TeleopPause]
  PAR --> SC[StairClimbing]
  PAR --> CC[CurtainCrossing]
  PAR --> LT[LimitTurningWhileTilted]
  PAR --> QR[QrCodeScanning]
```

### How the tree runs

- **One node, one tick loop.** `bt_orchestrator_node` ticks the tree 10 times a second on one thread. ROS callbacks (sensor messages, Nav2 results, service replies) run on separate threads and only store the latest data, so a tick never waits on the network.
- **The blackboard is the shared memory.** The root holds the mission state: which branch owns the legs (`stair_active`), what has been seen and is waiting to be crossed (`stairs_pending`, `curtain_pending`), what has been crossed (`stairs_crossed`), the current gait, the start pose (`arena_origin`) and the end reason. Each subtree has its own blackboard: it sees the keys passed to it, plus mission-wide keys it reads or writes on the root with an `@` prefix (`@stairs_pending`, `@curtain_pending`, `@current_gait`, …).
- **Tasks run side by side.** Below the time limit and the tip-over watchdog, a `Parallel` node runs six tasks at once: exploring (with the exit and the after-teleop restart), TeleopPause, StairClimbing, CurtainCrossing, LimitTurningWhileTilted and QrCodeScanning. The five side tasks each check a condition, act if needed, sleep 200–500 ms and repeat; `ForceSuccess` makes sure perception or reporting can never end the mission.
- **One branch moves the legs at a time.** A branch that wants to move the robot (stairs, curtain, teleop) checks that `stair_active` is false, sets it, and waits 500 ms so any Nav2 goal still running is cancelled first. The exploring branch races every Nav2 goal against "has another branch taken the robot?" and gives way at once. This rule exists because, in an early Gazebo run, two branches drove the robot at once and it fell.
- **Common patterns.** `Timeout` on every walk or turn the tree drives itself on `/cmd_vel` (Nav2 goals end through Nav2's own progress checks); `RetryUntilSuccessful` where a retry is safe (Nav2 start-up, the stair approach); "do X until Y" as a `Parallel` race; and two custom decorators: `MotionWatchdog` (end the mission as TIPPED above 60°) and `PauseNavMotion` (hold Nav2's output at zero while the gait or mode changes).
- **Start-up refuses to move.** Every sensor check after a launch (scan, map, perception, after-Nav2 topics) must see a real *message*, not just a publisher, within 30 s. One failure ends the run as STARTUP_FAILED before the robot takes a step. Waiting for messages came from a run where a publisher left over from the previous run passed the check in 0.0 s.
- **Every run the tree ends gets a named reason** (STARTUP_FAILED, TIPPED, TIME_LIMIT, or STAIRS_HELD when climbing is switched off), printed in the log, so each test can be filed by outcome. A Ctrl+C stop is logged as OK.
- **Every launched process belongs to the tree.** SLAM, Nav2, perception and the explorer are started by the tree in their own process groups. If the tree stops or crashes, they are stopped too, so nothing from an old run is left driving the robot.

### Every subtree, in plain words

The tree has 21 subtrees. Grouped by job, each with a picture drawn straight from its XML on `main` (click one to open it full size). Colours: dark = the subtree's name, blue = control flow (Sequence, Fallback, Parallel), purple = decorators (Timeout, Retry, Inverter, watchdogs), amber = conditions, green = actions, grey = scripts, sleeps and fixed results, brown ⇒ = a call into another subtree, which has its own picture.

**Start-up**
- **SystemBringup.** Stops anything left from an earlier run and checks the robot's own topics, sets the robot's modes, then starts and checks each layer in order: the lidar scan, wall alignment, SLAM (map and map → robot transform), perception, then Nav2 (up to 3 tries, because Nav2's start-up sometimes timed out on a loaded computer). Perception starts before Nav2 because loading the camera models made Nav2's start-up calls time out. Every wait is 30 s.

  [![SystemBringup subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_SystemBringup.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_SystemBringup.svg)
- **RobotModeInit.** Sends navigation mode, move mode and the `rug_general` gait, 500 ms apart, and records the gait. It runs before SLAM, because entering AI mode once reset the leg odometry (the robot jumped 17 m on the map), so all modes are set before anything relies on odometry. It runs again after every teleop.

  [![RobotModeInit subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_RobotModeInit.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_RobotModeInit.svg)

**Exploring**
- **MazeNavigationWhileSensorsFresh.** Runs MazeNavigation only while `/scan` is less than 2 s old. If the lidar goes quiet, navigation stops at once (the Nav2 goal is cancelled), waits for the scan to come back, then starts again. Added after a real run where `/scan` stopped mid-run.

  [![MazeNavigationWhileSensorsFresh subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_MazeNavigationWhileSensorsFresh.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_MazeNavigationWhileSensorsFresh.svg)
- **MazeNavigation.** The mission plan: explore until no new tile is reachable; then, if the marked stairs are reachable, cross them, or else the marked curtain; explore again; repeat. When nothing is left it goes to the exit tile and faces out. (An optional "drive to a goal tile" branch is used only in simulation tests.)

  [![MazeNavigation subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_MazeNavigation.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_MazeNavigation.svg)
- **ExploreFrontiers.** One step at a time: wait while another branch holds the robot, ask the tile explorer for the next tile, move there, and report "reached", "failed" or "cancelled". The move is normally one Nav2 goal, raced against "another branch took the robot" and "tilted more than 15° for 0.3 s" (then stand 1 s and resend the same goal, up to 10 times). With the Nav2 bypass on, it turns and walks on `/cmd_vel` instead. If Nav2 refuses a turn on the robot's own tile, it turns directly on `/cmd_vel`.

  [![ExploreFrontiers subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_ExploreFrontiers.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_ExploreFrontiers.svg)

**Stairs**
- **StairClimbing.** On first sight it only *marks* the stairs and pauses the robot for 1 s, so a tile move doesn't walk onto them (Nav2's 2D map sees each step as a wall anyway). When MazeNavigation says "cross now", it takes the robot, goes to the tile before the stairs, squares up, pauses SLAM, enters AI mode on flat ground, and climbs. Whatever happens it then resumes SLAM, leaves AI mode only once the body is level (waiting up to 3 s; leaving it on the steps tipped the robot every time in testing, so otherwise it stays in AI mode), returns to `rug_general` and releases the robot. With stair climbing switched off (`stair_climb:=false`), it squares up at the foot and ends the run as STAIRS_HELD instead.

  [![StairClimbing subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_StairClimbing.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_StairClimbing.svg)
- **AlignToStairs.** Gets within 0.2 m of the approach point 0.45 m before the first step (Nav2, up to 6 tries in 90 s; 0.5 m at worst), turns to face the stairs, waits 1 s and re-reads the approach point now that the stairs are seen straight on, walks to within 0.10 m (0.15 m after 12 s), then squares up to within 3°.

  [![AlignToStairs subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_AlignToStairs.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_AlignToStairs.svg)
- **ClimbStaircase.** One continuous 2.0 m walk at 0.30 m/s along the stair axis in AI mode. A watchdog halts the walk whenever the body tilts past 33° and lets it go on below that; on a stall (under 5 cm in 12 s) it steps back 0.1 m and walks on. The whole crossing is capped at 120 s. It counts as crossed only if the body was nose-up on the way (proof it actually climbed). One walk replaced two shorter ones, which had stalled at the top.

  [![ClimbStaircase subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_ClimbStaircase.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_ClimbStaircase.svg)
- **ConfirmAiState.** Checks within 3 s that the robot reports AI state (or has left it). With no state feedback from the robot, it trusts the command.

  [![ConfirmAiState subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_ConfirmAiState.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_ConfirmAiState.svg)
- **RobotOnFlatGround.** A gate: body level within 4° for the last 0.5 s. Mode changes require it (the stair branch waits up to 3 s for it).

  [![RobotOnFlatGround subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_RobotOnFlatGround.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_RobotOnFlatGround.svg)
- **SwitchGait.** Changes gait safely: skip if already in it, require flat ground, hold Nav2's output at zero, send the gait, then confirm it within 3 s. In the live tree it is used once, for the return to `rug_general` after the stairs; the gait never changes during exploration.

  [![SwitchGait subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_SwitchGait.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_SwitchGait.svg)

**Curtain**
- **CurtainCrossing.** On a confirmed curtain it only marks it. When MazeNavigation says "cross now" and the body is level within 4°, it takes the robot, tells the map editor to make the curtain passable, lines up, pauses SLAM (cloth over the lidar made the map slip 0.1–0.3 m), and walks straight through: 1.6 m at 0.4 m/s, up to 3 tries, stepping back 0.4 m for a run-up after each stall. Then it resumes SLAM and releases the robot. The walk is 0.4 m/s because at 0.25 m/s it stalled on the terrain behind the curtain in simulation and rolled.

  [![CurtainCrossing subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_CurtainCrossing.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_CurtainCrossing.svg)
- **AlignToCurtain.** Goes to the centre of the tile before the curtain (within 0.3 m, or 0.5 m at worst), turns to face it within 3°, then re-reads the curtain's position.

  [![AlignToCurtain subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_AlignToCurtain.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_AlignToCurtain.svg)

**Operator and safety**
- **TeleopPause.** When the operator switches to manual (`/mission/teleop`), and no stair or curtain crossing holds the robot, it takes the robot and pauses Nav2 through its lifecycle manager, while SLAM, odometry and perception keep running. On release it resumes Nav2, re-sends the robot's modes, and exploration continues from wherever the operator left the robot. If exploration had already run out of tiles, this starts a new pass.

  [![TeleopPause subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_TeleopPause.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_TeleopPause.svg)
- **LimitTurningWhileTilted.** While the body is tilted more than 5° (held 0.3 s), it lowers Nav2's turn speed from 0.5 to 0.3 rad/s, and restores it once the body has been level for 2 s, because turning on a ramp or block edge is when the robot rolls.

  [![LimitTurningWhileTilted subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_LimitTurningWhileTilted.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_LimitTurningWhileTilted.svg)

**Reporting and records**
- **QrCodeScanning / QrCodeResponse.** Every 500 ms: for each new QR code, save it to a CSV file and report it to the scoring server as task M04 (3 tries).

  [![QrCodeScanning subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_QrCodeScanning.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_QrCodeScanning.svg)

  [![QrCodeResponse subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_QrCodeResponse.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_QrCodeResponse.svg)
- **SaveMap.** Saves the SLAM map and pose graph at the end, capped at 60 s so a lost reply can't hang the shutdown.

  [![SaveMap subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_SaveMap.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_SaveMap.svg)

**Ball search (off by default)**
- **MazeExit / FindWhiteBall / FaceWhiteBall.** An optional final task: start the white-ball detector, turn slowly (0.25 rad/s) until the ball is in view, then centre it in the camera image. It has been off since 26 Nov; the ball search is not one of the rulebook tasks.

  [![MazeExit subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_MazeExit.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_MazeExit.svg)

  [![FindWhiteBall subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_FindWhiteBall.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_FindWhiteBall.svg)

  [![FaceWhiteBall subtree](resources/Pictures/lite3-robot-dog-ros2/bt/bt_FaceWhiteBall.svg)](resources/Pictures/lite3-robot-dog-ros2/bt/bt_FaceWhiteBall.svg)

**A camera outage pauses nothing:** exploration only requires the lidar to be alive.

**Behaviour trees and false detections.** At a 10 Hz tick the tree reacts to every message. With raw detector output that is a problem: a staircase seen in one frame, a curtain flickering on and off, or a stale IMU reading makes the tree switch branches, cancel a Nav2 goal half-way, then switch back. On 22 Nov a weak, probably false curtain 2.5 m ahead was planned straight through, after which curtains were only queued, never acted on immediately.

How I made the tree more robust:
- **Debounce in perception, not in the tree.** Stairs need 3 of 5 frames, held 2 s. Curtains need 2 matching sightings. Tile verdicts need 2 s of standing still facing the tile.
- **Freshness limits.** The tilt check ignores IMU data older than 0.5 s (stale data never counts as tilted), and the other conditions (scan, goal, ball) carry age limits, so old data can't trigger an action.
- **Detections are marked, not acted on.** Seeing stairs or a curtain only marks them (stairs also stop the robot for 1 s so a move doesn't walk onto them). Exploration goes on, and the robot comes back to cross them only once no new tile is left.
- **Tilt must persist.** The pause triggers only after >15° for 0.3 s. On a steady slope it still cancels and re-sends the same goal; a planned next step is to skip the pause on a steady slope.

> [!IMPORTANT]
> **Lesson:** a behaviour tree is only as stable as its inputs. A classic state machine forces you to write the "am I sure?" checks into every transition. A behaviour tree lets you skip them, and then it flips between branches on every false detection. Behaviour trees became worth it only once inputs were debounced and time-limited.

**Safety features, each added after a test:**
- **Teleop pause.** If the operator takes over, Nav2 is paused through its lifecycle manager while SLAM and perception keep running; on release it resumes.
- **Nav2 bypass.** `/mission/nav2_off` makes every following move a turn plus a straight walk on `/cmd_vel`, with no costmap check, for when Nav2 itself is the problem.
- **End reasons.** Every run the tree ends is logged with a named reason (see above).

To watch the tree live I wrote **bt_live_viewer**, a free live monitor for BehaviorTree.CPP trees with no node or subtree limit. It speaks the same ZMQ protocol and serves the tree to a browser over a websocket, using 0.6% of one core and 10 MB of RAM. The Python server it replaced used 1.35% and 40 MB.

![bt_live_viewer following the live mission tree in the turtle sim](resources/Pictures/lite3-robot-dog-ros2/bt_live_viewer_turtle.gif)
*bt_live_viewer during a full turtle-sim mission on the `main` code (recorded 1 Dec), following the running node at 2× speed. First the curtain crossing, then the switch into AI mode and the stair walk into the final cell. Amber = running, green = success, red = failure. The right panel lists every branch running in parallel (the stair, curtain, teleop, tilt and QR tasks wait in `Sleep` while navigation owns the legs), and the left panel shows that subtree's live blackboard.*

![bt_live_viewer showing the whole tree](resources/Pictures/lite3-robot-dog-ros2/bt_live_viewer_overview.gif)
*The same run zoomed out: the whole tree, with each subtree opening as it starts to run (12× speed).*

### The full tree

The complete tree as of the code freeze (26 Nov), extracted from `main_autonomy_root.xml` and its subtree files. `⇒` marks a call into a subtree, which is listed after the root. Unnamed `Sleep` and `Script` leaves are left out.

<details>
<summary><strong>Show the full behaviour tree (~580 nodes, root + 21 subtrees)</strong></summary>

```text
MainAutonomyRoot
└── Sequence: MissionSequence
    ├── Fallback: StartUpElseEndStartupFailed
    │   ├── Sequence: StartUp
    │   │   ├── ⇒ SystemBringup
    │   │   ├── ForceSuccess
    │   │   │   └── Timeout 10s
    │   │   │       └── RetryUntilSuccessful x∞
    │   │   │           └── Sequence
    │   │   │               └── GetRobotPose: RecordStartPoseAsArenaOrigin
    │   │   ├── ForceSuccess
    │   │   │   └── PublishPose: PublishArenaOriginForTileExplorer
    │   │   ├── ForceSuccess
    │   │   │   └── Nav2Spin: LookAroundOnceNav2Spin
    │   │   └── LaunchProcessActionNode: LaunchTileExplorer
    │   └── ForceFailure
    │       └── Script: RecordStartupFailed
    ├── Fallback: RunMissionElseMarkFailed
    │   └── Sequence
    │       ├── Fallback: RunWithinTimeLimitElseEndTimeLimit
    │       │   ├── Timeout 900s: MissionTimeLimit
    │       │   │   └── MotionWatchdog: FailIfTiltedOver60deg
    │       │   │       └── Sequence: RunTasks
    │       │   │           ├── Fallback: RunTasksElseEndTaskFailed
    │       │   │           │   ├── Parallel: RunAllTasksInParallel
    │       │   │           │   │   ├── Sequence: ExploreMazeThenExitTask
    │       │   │           │   │   │   ├── ForceSuccess
    │       │   │           │   │   │   │   └── ⇒ MazeNavigationWhileSensorsFresh
    │       │   │           │   │   │   ├── ForceSuccess
    │       │   │           │   │   │   │   └── Fallback: ExitTaskOffElseFaceWhiteBall
    │       │   │           │   │   │   │       ├── ScriptCondition: ExitTaskOff
    │       │   │           │   │   │   │       └── ⇒ MazeExit
    │       │   │           │   │   │   └── KeepRunningUntilFailure: AfterEachTeleopExploreAgain
    │       │   │           │   │   │       └── Sequence
    │       │   │           │   │   │           ├── Script: NoTileLeftWaitForTeleop
    │       │   │           │   │   │           ├── Inverter: WaitUntilATeleopIsDone
    │       │   │           │   │   │           │   └── KeepRunningUntilFailure
    │       │   │           │   │   │           │       └── Sequence
    │       │   │           │   │   │           │           └── ScriptCondition: NoTeleopDoneYet
    │       │   │           │   │   │           └── ForceSuccess
    │       │   │           │   │   │               └── ⇒ MazeNavigationWhileSensorsFresh  (ExploreAgainAfterTeleop)
    │       │   │           │   │   ├── ⇒ TeleopPause
    │       │   │           │   │   ├── ⇒ StairClimbing
    │       │   │           │   │   ├── ⇒ CurtainCrossing
    │       │   │           │   │   ├── ⇒ LimitTurningWhileTilted
    │       │   │           │   │   └── ⇒ QrCodeScanning
    │       │   │           │   └── Sequence: TasksFailedEndMission
    │       │   │           │       └── ForceSuccess
    │       │   │           │           └── Sequence
    │       │   │           │               ├── ScriptCondition: NoReasonRecordedYet
    │       │   │           │               └── Script: RecordTaskFailed
    │       │   │           └── ScriptCondition: TasksDidNotFail
    │       │   └── Sequence: TimeLimitHitEndMission
    │       │       ├── ScriptCondition: NoReasonRecordedYet
    │       │       └── Script: RecordTimeLimit
    │       └── Fallback: EndedInGoalOrNoGoalSet
    │           ├── ScriptCondition: NoGoalDefined
    │           ├── GoalReached: RobotInGoalTile
    │           └── ForceFailure
    ├── ⇒ SaveMap
    ├── ForceSuccess
    │   └── SaveResumePoint: SaveResumePointAtEnd
    └── ScriptCondition: MissionSucceeded

CurtainCrossing  (subtree)
└── KeepRunningUntilFailure: CurtainLoop
    └── Sequence
        └── ForceSuccess
            └── Sequence: CrossCurtainAhead
                ├── StaircaseDetected: CurtainConfirmedAhead
                ├── Script: MarkCurtainPending
                ├── ScriptCondition: RobotNotOwnedByStairClimbing
                ├── Inverter: RobotLevelWithin4deg
                │   └── RobotTilted: TiltedOver4deg
                ├── ScriptCondition: NoFrontiersLeftRevisitCurtain
                ├── Script: HoldExploreSupervisor
                ├── Script: PauseStuckCheck
                ├── Sleep: LetFrontierGoalCancel
                ├── PublishBool: OpenCurtainInMap
                ├── Fallback: AlignAndWalkThroughElseReportFailed
                │   ├── Sequence: AlignThenWalkThrough
                │   │   ├── Timeout 120s
                │   │   │   └── ⇒ AlignToCurtain
                │   │   ├── ForceSuccess
                │   │   │   └── SetSlamPaused: PauseSlamForTheWalk
                │   │   ├── Sleep: LetNav2Stop
                │   │   ├── RetryUntilSuccessful x3
                │   │   │   └── Fallback: WalkThroughElseStepBackForRunUp
                │   │   │       ├── Timeout 8s
                │   │   │       │   └── FollowLine: WalkThroughCurtain1.6mAt0.4mps
                │   │   │       └── ForceFailure
                │   │   │           └── Timeout 5s
                │   │   │               └── FollowLine: StepBack0.4mForRunUp
                │   │   └── PublishString: ReportCurtainCrossed
                │   └── ForceSuccess
                │       └── PublishString: ReportCurtainFailed
                ├── ForceSuccess
                │   └── SetSlamPaused: ResumeSlamAfterTheWalk
                ├── Script: ReleaseExploreSupervisor
                ├── Script: ResumeStuckCheck
                └── Inverter: WaitUntilCurtainNoLongerOffered
                    └── KeepRunningUntilFailure
                        └── StaircaseDetected: CrossedCurtainStillOffered

AlignToCurtain  (subtree)
└── Sequence
    ├── ToArenaCell: CentreOfTileBeforeCurtain
    ├── Fallback: Nav2ToTileCentreElseCrossFromNearby
    │   ├── Sequence: Nav2ToTileCentreAndThere
    │   │   ├── Script: TileLoopNotHeld
    │   │   ├── Timeout 120s
    │   │   │   └── ⇒ ExploreFrontiers  (TileByTileToTileBeforeCurtain)
    │   │   └── RobotNearPose: Within0.3mOfTileCentre
    │   └── RobotNearPose: Within0.5mOfTileCentreSoCrossFromHere
    ├── ForceSuccess
    │   └── Fallback: TurnToFaceCurtainNav2ElseCmdVelIfNav2Off
    │       ├── Sequence: TurnToFaceCurtainNav2UnlessNav2Off
    │       │   ├── Inverter
    │       │   │   └── TopicIsTrue: Nav2SwitchedOff
    │       │   └── Timeout 30s
    │       │       └── Nav2Spin: TurnToFaceCurtain
    │       └── Sequence: Nav2OffTurnToFaceCurtainOnCmdVel
    │           ├── TopicIsTrue: Nav2SwitchedOff
    │           └── Timeout 30s
    │               └── RotateToYaw: TurnToFaceCurtainOnCmdVel
    ├── Sleep: LetDetectorSeeCurtainFromHere
    └── ForceSuccess
        └── StaircaseDetected: RefreshCurtainApproachPose

ExploreFrontiers  (subtree)
└── Sequence: ExploreUntilNoFrontierLeft
    ├── Script: NoFrontierGoalYet
    ├── Inverter: RepeatUntilNoFrontierLeft
    │   └── KeepRunningUntilFailure
    │       └── Sequence: FindNextFrontierThenNav2UntilDone
    │           ├── Inverter: WaitWhileAnotherBranchOwnsRobot
    │           │   └── KeepRunningUntilFailure
    │           │       └── Inverter
    │           │           └── ScriptCondition: RobotNotHeldByAnotherBranch
    │           ├── GetNextFrontierGoal: FindNextTileGoal
    │           └── Fallback: Nav2ToFrontierUntilDone
    │               ├── Sequence: TerrainTile
    │               │   ├── ScriptCondition: IsTerrainMove
    │               │   └── Fallback: WalkAcrossElseCancelledElseFailed
    │               │       ├── Sequence: WalkAcrossTerrainTile
    │               │       │   ├── ScriptCondition: RobotNotHeldForTheWalk
    │               │       │   ├── Parallel: WalkUnlessAnotherBranchTakesRobot
    │               │       │   │   ├── RetryUntilSuccessful x3
    │               │       │   │   │   └── Fallback: WalkAcrossElseStepBackForRunUp
    │               │       │   │   │       ├── Timeout 10s
    │               │       │   │   │       │   └── FollowLine: WalkAcrossTerrainTile1.02mAt0.4mps
    │               │       │   │   │       └── ForceFailure
    │               │       │   │   │           └── Timeout 5s
    │               │       │   │   │               └── FollowLine: StepBack0.4mForRunUp
    │               │       │   │   └── KeepRunningUntilFailure: FailIfAnotherBranchTakesRobotMidWalk
    │               │       │   │       └── ScriptCondition: RobotNotHeldByAnotherBranch
    │               │       │   └── Script: RecordTerrainWalkReached
    │               │       ├── Sequence: AnotherBranchTookRobotFromTheWalk
    │               │       │   ├── ScriptCondition: RobotHeldByAnotherBranch
    │               │       │   └── Script: RecordTerrainWalkCancelled
    │               │       └── Script: RecordTerrainWalkFailed
    │               ├── Sequence: Nav2OffTile
    │               │   ├── TopicIsTrue: Nav2SwitchedOff
    │               │   └── Fallback: WalkToTileElseCancelledElseFailed
    │               │       ├── Sequence: TurnThenWalkToNextTileCentre
    │               │       │   ├── ScriptCondition: RobotNotHeldForTheNav2OffWalk
    │               │       │   ├── Parallel: Nav2OffWalkUnlessAnotherBranchTakesRobot
    │               │       │   │   ├── Sequence
    │               │       │   │   │   ├── Timeout 30s
    │               │       │   │   │   │   └── RotateToYaw: TurnToMoveHeadingOnCmdVel
    │               │       │   │   │   └── Timeout 15s
    │               │       │   │   │       └── FollowLine: WalkToNextTileCentreAt0.3mps
    │               │       │   │   └── KeepRunningUntilFailure: FailIfAnotherBranchTakesRobotMidNav2OffWalk
    │               │       │   │       └── ScriptCondition: RobotNotHeldByAnotherBranch
    │               │       │   └── Script: RecordNav2OffWalkReached
    │               │       ├── Sequence: AnotherBranchTookRobotFromTheNav2OffWalk
    │               │       │   ├── ScriptCondition: RobotHeldByAnotherBranch
    │               │       │   └── Script: RecordNav2OffWalkCancelled
    │               │       └── Script: RecordNav2OffWalkFailed
    │               ├── Sequence: Nav2ReachedFrontierGoal
    │               │   ├── ScriptCondition: RobotStillNotHeldByAnotherBranch
    │               │   ├── RetryUntilSuccessful x11: ResendSameGoalAfterTiltPauseAtMost10Times
    │               │   │   └── Sequence: Nav2OnceElsePauseOnTilt
    │               │   │       ├── Script: NotPausedForTiltYet
    │               │   │       └── Fallback: Nav2DoneElsePauseAndResend
    │               │   │           ├── Sequence: Nav2GoalReached
    │               │   │           │   ├── Parallel: Nav2UnlessAnotherBranchTakesRobotOrTilted
    │               │   │           │   │   ├── NavigateToPoseActionClient: Nav2ToNextTileCentre
    │               │   │           │   │   ├── KeepRunningUntilFailure: FailIfAnotherBranchTakesRobot
    │               │   │           │   │   │   └── ScriptCondition: RobotNotHeldByAnotherBranch
    │               │   │           │   │   └── KeepRunningUntilFailure: FailIfTiltedOver15degFor0.3s
    │               │   │           │   │       └── Fallback
    │               │   │           │   │           ├── Inverter
    │               │   │           │   │           │   └── RobotTilted: TiltedOver15degFor0.3s
    │               │   │           │   │           └── ForceFailure
    │               │   │           │   │               └── Script: MarkPausedForTilt
    │               │   │           │   └── Script: MarkNav2Reached
    │               │   │           ├── Sequence: Nav2FailedWithoutTilt
    │               │   │           │   ├── ScriptCondition: NotPausedForTilt
    │               │   │           │   └── Script: MarkNav2NotReached
    │               │   │           └── Sequence: TiltedPause1sThenResend
    │               │   │               └── Sleep: StandStill1s
    │               │   ├── ScriptCondition: Nav2ReachedTheGoal
    │               │   └── Script: RecordFrontierGoalReached
    │               ├── Sequence: AnotherBranchTookRobot
    │               │   ├── ScriptCondition: RobotHeldByAnotherBranch
    │               │   └── Script: RecordFrontierGoalCancelled
    │               ├── Sequence: Nav2RefusedTurnOnTheSpotTurnOnCmdVel
    │               │   ├── ScriptCondition: RobotNotHeldForTheTurn
    │               │   ├── RobotNearPose: GoalIsOnRobotsTile
    │               │   ├── Timeout 20s
    │               │   │   └── RotateToYaw: TurnToFaceTileOnCmdVel
    │               │   └── Script: RecordTurnReached
    │               └── Script: RecordFrontierGoalFailed
    └── ScriptCondition: NoFrontierLeft

LimitTurningWhileTilted  (subtree)
└── Sequence
    ├── Script: TurnsNotSlowedYet
    └── KeepRunningUntilFailure: TiltTurnLoop
        └── Sequence
            └── IfThenElse
                ├── RobotTilted: TiltedOver5degFor0.3s
                ├── ForceSuccess
                │   └── Sequence: SlowTurnsWhileTilted
                │       ├── ScriptCondition: TurnsNotSlowedYet
                │       ├── ForceSuccess
                │       │   └── SetRemoteParameter: TurnOnTheSpotAt0.3radpsWhileTilted
                │       └── Script: TurnsSlowed
                └── ForceSuccess
                    └── Sequence: NormalTurnsWhenLevelFor2s
                        ├── ScriptCondition: TurnsAreSlowed
                        ├── ForceSuccess
                        │   └── SetRemoteParameter: TurnOnTheSpotAt0.5radpsWhenLevel
                        └── Script: TurnsNormal

SaveMap  (subtree)
└── ForceSuccess
    └── Timeout 60s
        └── LaunchProcessActionNode: RunMapSaver

MazeExit  (subtree)
└── Sequence: StartBallDetectorThenTurnToFindAndFaceBall
    ├── LaunchProcessActionNode: StartWhiteBallDetector
    ├── ForceSuccess
    │   └── Sequence
    │       ├── WaitForTopics: WaitForWhiteBallDetector
    │       └── Sleep: LetDetectorWarmUp
    ├── Script: TakeTheRobotForTheBallTask
    └── Fallback: FindAndFaceBallElseReleaseRobotAndFail
        ├── Sequence: FindAndFaceBallThenReleaseRobot
        │   ├── ⇒ FindWhiteBall
        │   ├── ⇒ FaceWhiteBall
        │   └── Script: ReleaseRobotAfterBallTask
        └── Sequence: ReleaseRobotThenFailBallTask
            ├── Script: ReleaseRobotAfterFailedBallTask
            └── AlwaysFailure: BallTaskFailed

FindWhiteBall  (subtree)
└── Fallback: BallInViewElseTurnSlowlyUntilSeen
    ├── WhiteBallVisible: WhiteBallInView
    └── Timeout 32s: GiveUpAfterOneSlowTurn
        └── Parallel: TurnSlowlyUntilBallSeen
            ├── RotateInPlace: TurnOnTheSpotAt0.25radps
            └── Inverter: WaitUntilWhiteBallInView
                └── KeepRunningUntilFailure
                    └── Inverter
                        └── WhiteBallVisible: WhiteBallInView

FaceWhiteBall  (subtree)
└── Timeout 20s: GiveUpAfter20s
    └── TurnToCenterWhiteBall: TurnUntilBallCentredWithin3Pct

MazeNavigation  (subtree)
└── Sequence: ExploreThenReachGoal
    ├── Inverter: RepeatUntilNoReachableStairsOrCurtainLeftToCross
    │   └── KeepRunningUntilFailure
    │       └── Sequence: ExploreThenCrossReachableStairsElseReachableCurtain
    │           ├── ForceSuccess
    │           │   └── ⇒ ExploreFrontiers  (ExploreTileByTileUntilNoTileLeft)
    │           ├── Sleep: LetTileExplorerReportWhatIsReachable
    │           └── Fallback: CrossReachableStairsElseReachableCurtainElseExplorationDone
    │               ├── Sequence: StairsMarkedAndReachableCrossThemNow
    │               │   ├── ScriptCondition: StairsMarked
    │               │   ├── TopicIsTrue: TileBeforeStairsReachable
    │               │   ├── Script: RevisitStairs
    │               │   ├── Inverter: WaitUntilStairsCrossedOrFailed
    │               │   │   └── KeepRunningUntilFailure
    │               │   │       └── ScriptCondition: StairsStillPending
    │               │   └── Script: StairsRevisitDone
    │               └── Sequence: CurtainMarkedAndReachableCrossItNow
    │                   ├── ScriptCondition: CurtainMarked
    │                   ├── StaircaseDetected: TileAtCurtainReachable
    │                   ├── ForceSuccess
    │                   │   └── Timeout 120s
    │                   │       └── ⇒ ExploreFrontiers  (TileByTileToReachableSideOfCurtain)
    │                   ├── Script: RevisitCurtain
    │                   ├── Inverter: WaitUntilCurtainCrossedOrFailed
    │                   │   └── KeepRunningUntilFailure
    │                   │       └── ScriptCondition: CurtainStillPending
    │                   └── Script: CurtainRevisitDone
    ├── ForceSuccess
    │   └── Sequence: GoToExitTileAndFaceOut
    │       ├── StaircaseDetected: ExitTileKnownAndReachable
    │       ├── ForceSuccess
    │       │   └── Timeout 180s
    │       │       └── ⇒ ExploreFrontiers  (TileByTileToExitTile)
    │       ├── RobotNearPose: RobotOnExitTile
    │       └── Timeout 30s
    │           └── RotateToYaw: TurnToFaceOutOfExit
    └── Fallback: MakeSureInGoalTile
        ├── ScriptCondition: NoGoalDefined
        ├── GoalReached: RobotInGoalTile
        ├── RetryUntilSuccessful x3
        │   └── Sequence: DriveToGoal
        │       ├── Inverter: WaitWhileStairsOrCurtainOwnRobot
        │       │   └── KeepRunningUntilFailure
        │       │       └── Inverter
        │       │           └── ScriptCondition: RobotNotHeldForStairsOrCurtain
        │       ├── Fallback: NoLateCurtainElseCrossItAndExploreAgain
        │       │   ├── ScriptCondition: NoCurtainPending
        │       │   └── Sequence: RevisitLateCurtainThenExploreAgain
        │       │       ├── Script: RevisitCurtain
        │       │       ├── Inverter: WaitUntilCurtainCrossedOrFailed
        │       │       │   └── KeepRunningUntilFailure
        │       │       │       └── ScriptCondition: CurtainStillPending
        │       │       ├── Script: RevisitDone
        │       │       └── ⇒ ExploreFrontiers  (ExploreAgainBeyondLateCurtain)
        │       ├── Parallel: DriveUntilInGoal
        │       │   ├── ⇒ ExploreFrontiers  (TileByTileToGoalTile)
        │       │   ├── Inverter: WaitUntilInGoal
        │       │   │   └── KeepRunningUntilFailure
        │       │   │       └── Inverter
        │       │   │           └── GoalReached: RobotInGoalTile
        │       │   └── KeepRunningUntilFailure: FailIfStairsOrCurtainTakeOver
        │       │       └── ScriptCondition: RobotNotHeldForStairsOrCurtain
        │       └── GoalReached: RobotInGoalTile
        ├── Sequence: InAiModeTryTheGoalAgain
        │   ├── Script: KeepTerrainGaitControlOffInAiMode
        │   ├── Timeout 3s: WaitUpTo3sForFlatGroundBeforeAiMode
        │   │   └── RetryUntilSuccessful x∞
        │   │       └── Sequence
        │   │           └── ⇒ RobotOnFlatGround  (RobotOnFlatGroundBeforeAiMode)
        │   ├── PauseNavMotion: StopForAiModeToTheGoal
        │   │   └── Sequence: EnterAiBasicGaitForTheGoal
        │   │       ├── Lite3SetModeNode: EnterAiStateForTheGoal
        │   │       ├── Script: MarkInAiStateForTheGoal
        │   │       ├── Lite3SetModeNode: AiBasicGaitForTheGoal
        │   │       └── ⇒ ConfirmAiState  (ConfirmInAiStateForTheGoal)
        │   ├── Parallel: DriveInAiModeUntilInGoal
        │   │   ├── ⇒ ExploreFrontiers  (TileByTileToGoalTileInAiMode)
        │   │   ├── Inverter: WaitUntilInGoal
        │   │   │   └── KeepRunningUntilFailure
        │   │   │       └── Inverter
        │   │   │           └── GoalReached: RobotInGoalTile
        │   │   └── KeepRunningUntilFailure: FailIfStairsOrCurtainTakeOver
        │   │       └── ScriptCondition: RobotNotHeldForStairsOrCurtain
        │   └── GoalReached: RobotInGoalTile
        └── ForceFailure
            └── Script: RecordGoalUnreachable

MazeNavigationWhileSensorsFresh  (subtree)
└── RetryUntilSuccessful x∞: ExploreAgainOnceSensorsDeliver
    └── Sequence
        ├── Script: NoSensorLostYet
        ├── ForceSuccess
        │   └── Fallback: ExploreElseWaitForLostSensors
        │       ├── ReactiveSequence: ExploreOnlyWhileScanFresh
        │       │   ├── TopicsFresh: ScanDeliveredInLast2s
        │       │   └── ⇒ MazeNavigation
        │       └── Sequence: SensorLostStopAndWait
        │           ├── ScriptCondition: ASensorWentSilent
        │           └── WaitForTopics: WaitUntilLostSensorsDeliverAgain
        └── ScriptCondition: ExplorationEndedWithSensorsFresh

QrCodeScanning  (subtree)
└── KeepRunningUntilFailure: QrLoop
    └── Sequence
        └── ForceSuccess
            └── ⇒ QrCodeResponse

QrCodeResponse  (subtree)
└── Sequence: RecordAndReportNewQrCode
    ├── QrCodeDetected: NewQrCode
    ├── RecordQrCode
    └── RetryUntilSuccessful x3: ReportUpTo3Times
        └── Timeout 5s: GiveUpAttemptAfter5s
            └── ReportTask: ReportQrMessageAsM04

RobotModeInit  (subtree)
└── Sequence: ModeInitSequence
    ├── Lite3SetModeNode: SetNavigationMode
    ├── Lite3SetModeNode: SetMoveMode
    ├── Lite3SetModeNode: SetRugGeneralGait
    └── Script: MarkRugGeneral

StairClimbing  (subtree)
└── KeepRunningUntilFailure: StairLoop
    └── Sequence
        ├── ForceSuccess
        │   └── Sequence: HandleStairsOnNextTile
        │       ├── Fallback: StairsAheadNowElseMarkedEarlier
        │       │   ├── Sequence: StairsAheadMarkThemOnFirstSight
        │       │   │   ├── StaircaseDetected: NextTileIsStairs
        │       │   │   └── ForceSuccess
        │       │   │       └── Sequence: MarkStairsOnFirstSight
        │       │   │           ├── ScriptCondition: StairsNotMarkedYet
        │       │   │           ├── ScriptCondition: StairsNotCrossedYet
        │       │   │           ├── ScriptCondition: RobotNotOwnedByAnotherBranch
        │       │   │           ├── Script: MarkStairsPendingAndStopTileGoal
        │       │   │           ├── Sleep: LetTileGoalOntoStairsCancel
        │       │   │           └── Script: LetExplorationGoOn
        │       │   └── Sequence: StairsMarkedEarlierApproachPoseFromTheMap
        │       │       ├── ScriptCondition: StairsMarkedEarlier
        │       │       └── ForceSuccess
        │       │           └── StaircaseDetected: StairApproachPoseFromTheMapNow
        │       ├── ScriptCondition: StairsStillToCross
        │       ├── ScriptCondition: ThisSideExploredCrossStairsNow
        │       ├── ScriptCondition: RobotNotOwnedByCurtainCrossing
        │       ├── Script: HoldExploreSupervisor
        │       ├── Script: NotInAiStateYet
        │       ├── Script: PauseStuckCheck
        │       ├── Sleep: LetExploreGoalCancel
        │       ├── ForceSuccess
        │       │   └── Sequence: TileByTileToTileBeforeStairs
        │       │       ├── ToArenaCell: CentreOfTileBeforeStairs
        │       │       ├── Script: TileLoopNotHeld
        │       │       └── Timeout 120s
        │       │           └── ⇒ ExploreFrontiers  (TileByTileToTileBeforeStairs)
        │       ├── Fallback: AlignAndClimbOrHoldElseReportFailed
        │       │   ├── Sequence: AlignThenClimbOrHold
        │       │   │   ├── Timeout 120s
        │       │   │   │   └── ⇒ AlignToStairs
        │       │   │   ├── Script: TakeOverTheGait
        │       │   │   └── Fallback: HoldAtTheFootElseClimb
        │       │   │       ├── Sequence: HoldAtTheFoot
        │       │   │       │   ├── ScriptCondition: StairClimbingOff
        │       │   │       │   ├── PublishString: ReportStairsHeld
        │       │   │       │   └── Script: RecordStairsHeld
        │       │   │       └── Sequence: PauseSlamThenClimbInAiMode
        │       │   │           ├── ForceSuccess
        │       │   │           │   └── SetSlamPaused: PauseSlamForTheClimb
        │       │   │           ├── Timeout 3s: WaitUpTo3sForFlatGroundBeforeAiMode
        │       │   │           │   └── RetryUntilSuccessful x∞
        │       │   │           │       └── Sequence
        │       │   │           │           └── ⇒ RobotOnFlatGround  (RobotOnFlatGroundBeforeAiMode)
        │       │   │           ├── PauseNavMotion: StopForAiMode
        │       │   │           │   └── Sequence: EnterAiBasicGait
        │       │   │           │       ├── Lite3SetModeNode: EnterAiState
        │       │   │           │       ├── Script: MarkInAiState
        │       │   │           │       ├── Lite3SetModeNode: AiBasicGait
        │       │   │           │       └── ⇒ ConfirmAiState  (ConfirmInAiState)
        │       │   │           ├── Timeout 120s
        │       │   │           │   └── ⇒ ClimbStaircase
        │       │   │           └── Script: MarkStairsCrossed
        │       │   └── ForceSuccess
        │       │       └── PublishString: ReportStairsFailed
        │       ├── ForceSuccess
        │       │   └── SetSlamPaused: ResumeSlamAfterTheClimb
        │       ├── ForceSuccess
        │       │   └── Sequence: ExitAiStateIfEntered
        │       │       ├── ScriptCondition: InAiState
        │       │       ├── Timeout 3s: WaitUpTo3sForFlatGroundOffTheSteps
        │       │       │   └── RetryUntilSuccessful x∞
        │       │       │       └── Sequence
        │       │       │           └── ⇒ RobotOnFlatGround  (RobotOnFlatGroundOffTheSteps)
        │       │       ├── PauseNavMotion: StopForAiExit
        │       │       │   └── Sequence: ExitAiStateAndConfirm
        │       │       │       ├── Lite3SetModeNode: ExitAiState
        │       │       │       └── ⇒ ConfirmAiState  (ConfirmOutOfAiState)
        │       │       └── Script: MarkOutOfAiState
        │       ├── ForceSuccess
        │       │   └── Fallback: GaitNotTakenOverElseBackToRugGeneral
        │       │       ├── ScriptCondition: GaitWasNotTakenOver
        │       │       ├── ScriptCondition: StillInAiState
        │       │       └── ⇒ SwitchGait  (SwitchToRugGeneral)
        │       ├── Script: GiveBackTheGait
        │       ├── Script: ReleaseExploreSupervisor
        │       └── Script: ResumeStuckCheck
        └── ScriptCondition: StairsNotHeldYet

AlignToStairs  (subtree)
└── Sequence
    ├── Fallback: GetNearTheStairs
    │   ├── RobotNearPose: Within0.2mOfApproach
    │   ├── Sequence: Nav2ToTheStairsUnlessNav2Off
    │   │   ├── Inverter
    │   │   │   └── TopicIsTrue: Nav2SwitchedOff
    │   │   └── Timeout 90s
    │   │       └── Parallel
    │   │           ├── RetryUntilSuccessful x6
    │   │           │   └── NavigateToPoseActionClient: Nav2ToTheStairs
    │   │           └── Inverter
    │   │               └── KeepRunningUntilFailure
    │   │                   └── Inverter
    │   │                       └── RobotNearPose: Within0.2mOfApproach
    │   ├── Sequence: Nav2OffWalkToTheStairsOnCmdVel
    │   │   ├── TopicIsTrue: Nav2SwitchedOff
    │   │   └── Timeout 30s
    │   │       └── DriveToPose: WalkToTheStairsOnCmdVel
    │   └── RobotNearPose: Within0.5mOfApproach
    ├── Fallback: FaceTheStairsNav2ElseCmdVel
    │   ├── Sequence: FaceTheStairsNav2UnlessNav2Off
    │   │   ├── Inverter
    │   │   │   └── TopicIsTrue: Nav2SwitchedOff
    │   │   └── Timeout 30s
    │   │       └── Nav2Spin: FaceTheStairs
    │   └── Timeout 30s
    │       └── RotateToYaw: FaceTheStairsOnCmdVel
    ├── ForceSuccess
    │   └── StaircaseDetected: RefreshStairApproachPose
    ├── Fallback: GetToFootOfStairs
    │   ├── Timeout 12s
    │   │   └── DriveToPose: WalkToFootOfStairs
    │   └── RobotNearPose: Within0.15mOfFoot
    └── Fallback: SquareUpNav2ElseCmdVel
        ├── Sequence: SquareUpNav2UnlessNav2Off
        │   ├── Inverter
        │   │   └── TopicIsTrue: Nav2SwitchedOff
        │   └── Timeout 30s
        │       └── Nav2Spin: SquareUp
        └── Timeout 30s
            └── RotateToYaw: SquareUpOnCmdVel

ClimbStaircase  (subtree)
└── Sequence
    ├── RetryUntilSuccessful x∞: KeepWalkingInAiModeUntilOnTheNextTile
    │   └── Fallback: WalkOnElseStepBackToFreeAHookedLeg
    │       ├── MotionWatchdog: FailIfCrossingStalledOrTipped
    │       │   └── Parallel: WalkOverTheStairsToTheNextTile
    │       │       ├── FollowLine: WalkStairAxis2.0mAt0.3mps
    │       │       └── Sequence: NoteNoseUpOnTheSteps
    │       │           ├── Inverter
    │       │           │   └── KeepRunningUntilFailure
    │       │           │       └── Inverter
    │       │           │           └── BodyPitchInRange: NoseUpOver8degFor0.5s
    │       │           └── KeepRunningUntilFailure
    │       └── ForceFailure
    │           └── Sequence: StepBackOnlyAfterAStall
    │               ├── ScriptCondition: CrossingStalled
    │               └── Timeout 4s
    │                   └── FollowLine: StepBack0.1mToFreeAHookedLeg
    ├── ScriptCondition: WentUpTheSteps
    └── PublishString: ReportStairsCrossed

ConfirmAiState  (subtree)
└── Fallback: ConfirmAiStateOrTrust
    ├── Inverter: NoStateFeedback
    │   └── RobotStateReported: StateFeedbackReceived
    └── Timeout 3s
        └── RetryUntilSuccessful x∞
            └── Sequence
                └── Fallback: AiStateAsWanted
                    ├── Sequence
                    │   └── RobotInAiState: RobotReportsAiState
                    └── Sequence
                        └── Inverter
                            └── RobotInAiState: RobotReportsAiState

SwitchGait  (subtree)
└── Fallback: AlreadyInGaitElseSwitch
    ├── Sequence: AlreadyInGait
    │   └── Fallback: NoGaitFeedbackOrRobotInGait
    │       ├── Inverter: NoGaitFeedback
    │       │   └── RobotStateReported: GaitFeedbackReceived
    │       └── GaitIs: RobotInGait
    └── Sequence: SwitchOnlyOnFlatGround
        ├── ⇒ RobotOnFlatGround  (RobotOnFlatGroundForTheSwitch)
        └── PauseNavMotion: StopNav2ForGaitSwitch
            └── Sequence: SendGaitAndConfirm
                ├── Lite3SetModeNode: SendGait
                └── Fallback: ConfirmGaitOrTrust
                    ├── Inverter: NoGaitFeedback
                    │   └── RobotStateReported: GaitFeedbackReceived
                    └── Timeout 3s
                        └── RetryUntilSuccessful x∞
                            └── Sequence
                                └── GaitIs: RobotReportsGait

RobotOnFlatGround  (subtree)
└── Inverter: BodyLevelWithin4degForTheLast0.5s
    └── RobotTilted: BodyTiltedOver4degInTheLast0.5s

SystemBringup  (subtree)
└── Sequence: BringupSequence
    ├── LaunchProcessActionNode: StopLeftoversAndCheckRobotTopics
    ├── ⇒ RobotModeInit
    ├── LaunchProcessActionNode: LaunchScan
    ├── WaitForTopics: WaitForScanMessages
    ├── AlignMapToWalls
    ├── LaunchProcessActionNode: LaunchSlam
    ├── WaitForTopics: WaitForSlamMap
    ├── WaitForTransform: WaitForMapToBaseLinkTf
    ├── Script: PerceptionCommandWithArenaReportUrl
    ├── LaunchProcessActionNode: LaunchPerception
    ├── WaitForTopics: WaitForPerceptionMessages
    ├── RetryUntilSuccessful x3: StartNav2UpTo3Times
    │   └── Sequence: LaunchNav2AndWaitActive
    │       ├── LaunchProcessActionNode: LaunchNav2
    │       └── WaitForNav2Active: WaitNav2Active
    └── WaitForTopics: WaitForAfterNav2Messages

TeleopPause  (subtree)
└── KeepRunningUntilFailure: TeleopLoop
    └── Sequence
        └── ForceSuccess
            └── Sequence: PauseForTeleop
                ├── TopicIsTrue: TeleopRequested
                ├── ScriptCondition: RobotNotHeldByAnotherBranch
                ├── Script: HoldRobotForTeleop
                ├── Sleep: LetTileGoalCancel
                ├── ForceSuccess
                │   └── LaunchProcessActionNode: PauseNav2ForTeleop
                ├── Inverter: WaitUntilTeleopOff
                │   └── KeepRunningUntilFailure
                │       └── Sequence
                │           └── TopicIsTrue: StillTeleop
                ├── ForceSuccess
                │   └── Sequence: ResumeNav2AndWaitActive
                │       ├── LaunchProcessActionNode: ResumeNav2AfterTeleop
                │       └── WaitForNav2Active: WaitNav2ActiveAfterTeleop
                ├── ForceSuccess
                │   └── ⇒ RobotModeInit  (ModesAgainAfterTeleop)
                └── Script: ReleaseRobotAfterTeleop
```

</details>

---

## Decision making: tile by tile

> [!NOTE]
> **In plain English:** instead of wandering towards "unexplored space" like a robot vacuum, the dog treats the maze like a chessboard. It always walks to the centre of a neighbouring square, and only after looking at that square and deciding it's safe.

Frontier exploration (explore_lite) is built for open spaces: in a tiled maze it chose goals close to walls and inside scene rooms, and seven rounds of tuning did not change that. I found no existing tile-based explorer, so on 24 Nov I wrote my own **tile explorer** (1.9k lines of C++). It fits a 1.02 m grid to the walls and only ever sends the robot to the **centre of a neighbouring tile**. Before each move the robot stands still, faces the next tile for 2 s, reads the lidar, and decides:

```mermaid
flowchart TD
  B{Standing on a tile centre:<br/>any unvisited tile reachable<br/>through an OPEN border?}
  B -- yes --> C[Pick the nearest by BFS<br/>and turn to face it]
  C --> D{Judge the tile ahead: lidar rays<br/>within +-30 deg, plus curtain<br/>and stair detections}
  D -- CLEAR --> E[Nav2 goal: its centre]
  D -- SCENE: returns in its middle --> F[Never enter]
  D -- DEAD END: walls on 3 sides --> G[Never enter]
  D -- CURTAIN or STAIRS from the cameras --> H[Mark it for later]
  B -- no --> J{Marked stairs or curtain<br/>reachable from here?}
  J -- stairs --> K[Go to the tile before the stairs,<br/>square up within 3 deg, AI mode, climb]
  J -- curtain --> L[Go to the centre of the tile before it,<br/>square up, pause SLAM, walk 1.6 m through]
  J -- none --> M[Go to the exit tile,<br/>then wait for a teleop]
```

*After every box the robot asks the top question again, so it keeps exploring beyond each curtain or staircase it crosses. A tile it could not see yet is re-checked later.*

### How the tile explorer works

The explorer is a ROS 2 service, not a driver. The behaviour tree asks `/explore/next_goal` for the next step and reports how the last one ended; the explorer answers with one goal, `wait` (stand still, I'm still looking) or `complete`. The tree then sends that single goal to Nav2. Keeping the decision in one service and the motion in the tree meant the explorer could replace explore_lite without changing the tree.

1. **Grid origin.** At start-up the tree publishes the robot's start pose once on `/arena_origin`. That is the centre of the start tile, and tile (i, j) has its centre at (1.02·i, 1.02·j) metres from it.
2. **Fit the grid to the walls.** On the first request the explorer collects the wall cells within 3 m and tries every heading within ±10° of the start heading, in 0.25° steps. For each one it builds 5 cm histograms of the wall cells along both grid axes; the heading whose histograms are most sharply peaked is the one the walls line up with. On every later request it re-centres the grid on the walls of the robot's own tile, by up to 0.25 m, because a SLAM map is a few percent off the true 1.02 m spacing.
3. **Classify each border of a tile** from the map, using only its middle 0.5 m:
   - **WALL** if at least half of that strip has an occupied cell within 8 cm of the border line;
   - **OPEN** if it isn't a wall and at least 70% of the line is mapped free;
   - **UNSEEN** otherwise. The robot never crosses an UNSEEN border; it waits or looks again.
4. **Pick the next tile.** Breadth-first search from the robot's tile through tiles it has visited, to the nearest unvisited tile, moving only up, down, left or right. Ties go straight on, then left, right, back. Before leaving a tile, every neighbour not yet judged is faced and checked.
5. **Judge the tile ahead, standing still.** The robot stands on its tile centre, faces the tile, and reads the lidar rays within ±30° of its heading:
   - A scan counts when at least 20 rays pass through the tile's middle 0.5 × 0.5 m. A counted scan with 3 or more returns inside that square has something in the middle.
   - **SCENE** if at least half the counted scans have something in the middle (a scene prop). Never entered.
   - **DEAD END** if the tile's other three borders are all walls. Never entered (see below).
   - **CLEAR** otherwise, after facing it for at least 2 s, so the stair detector has time to confirm. CLEAR tiles become Nav2 goals.
   - **NOT SEEN** if the view was blocked or the far borders aren't mapped yet: checked again later, and left out after two tries.
6. **Curtains and stairs** come from the camera detectors, not the lidar. A detected curtain marks that border; it is never crossed until the tree opens it. A staircase marks its tile (0.95 m beyond the stair approach pose: 0.45 m to the first step plus half a tile), which is never a Nav2 goal. The explorer tells the tree when the tile before the stairs, or either side of a curtain, is reachable, and the tree crosses them with its own sequences, stairs first.
7. **Exit.** A border that opens onto a 1.5 m-deep, 3.2 m-wide box with nothing in it leads outside the arena. That tile becomes the exit tile; the robot goes there, turns to face out and stops.
8. **Failed moves.** A Nav2 move to a tile is tried twice, then that border is blocked for the run. "Failed" with the robot already on the target tile counts as arrived.

**Key parameters and why they have these values:**

| Setting | Value | Why |
|---|---|---|
| `tile_size` | 1.02 m | The rulebook puts neighbouring cell centres 1.02 m apart (1.00 m walls plus 2 cm posts) |
| `border_check_length` | 0.5 m (was 0.8) | 0.8 m reached the side walls of a 1 m corridor and closed the start tile on every side (real bags, 24 Nov) |
| `border_wall_band` | 0.08 m (was 0.15) | SLAM draws the 2 cm walls 10–25 cm thick; a wider band caught neighbouring walls |
| `border_wall_fraction` | 0.5 (was "any one cell") | Wall ends poke 5–15 cm into the strip at tile corners; with "any one cell" the start tile stayed closed for 60 s |
| `border_seen_fraction` | 0.7 | OPEN needs most of the line actually seen free, not just "no wall seen" |
| `fit_yaw_range_deg` | 10° | The start heading can be a few degrees off the walls (6° in a Gazebo run, enough to put a tile centre inside a wall two tiles away) |
| `fit_min_wall_cells` | 120 (code default 40) | One real start had only 48 wall cells and read the forward border as the exit; good starts had 111–167 |
| `grid_recentre_max` | 0.25 m | Corrects SLAM's few-percent scale error while keeping tile numbers stable |
| `scan_half_angle_deg` | 30° | Only the rays that look into the tile ahead; the lidar was chosen over the camera so the check adds no load on the data link |
| `scan_min_rays` / `scan_scene_min_points` | 20 / 3 | A scan must really see the tile's middle before it counts; 3 returns separates a prop from noise |
| `interior_size` | 0.5 m (was 0.7) | 0.7 m reached the corridor's end wall, so plain tiles read as scenes (Gazebo) |
| `check_min_sec` | 2.0 s | The stair detector needs at least 0.6 s of frames to confirm |
| `scene_face_sec` | 6.0 s | A scene is faced long enough for the organisers' AI server to answer (4–6 s) and for the QR reader, which is switched on only while facing a scene |
| `move_attempts` | 2 (was 1) | One refused turn ("collision ahead") had closed a real opening |
| `startup_grace_sec` / `fit_wait_sec` | 15 s / 15 s | Answer `wait`, not `complete`, while the first map fills in |
| `start_recheck_rounds` | 3 | One real run declared `complete` after 40 s on the start tile while the sensors lagged |
| `outside_depth` / `outside_half_width` | 1.5 m / 1.6 m | An empty box that size beyond a border can only be outside the arena |
| `stair_tile_ahead` | 0.95 m | 0.45 m from the approach pose to the first step, plus half a tile |

**How it went.** In the turtle sim the explorer took the full mission to the final cell in 252–282 s (runs 24, 25, 29) with zero collisions, crossing the curtain and stairs. On the real robot the lidar-only version "cleared 3 tiles" on 26 Nov, and the final setup no longer walked into scene rooms. Two limits are known: the lidar slice starts at 0.42 m, so low terrain is invisible to it, and an empty dead end is never visited.

Fitting the grid to the walls, instead of trusting the start heading, was the change that made this work on real data:

![Tile grid fitted to the walls](resources/Pictures/lite3-robot-dog-ros2/tile_grid_borders_fixed.png)
*Real bag: the grid taken from the start pose (left, 83.5°) misreads borders; fitted to the walls (right, 90°) it finds the true open and wall borders and leaves only 2 unseen.*

![Tile verdict in RViz](resources/Pictures/lite3-robot-dog-ros2/tile_verdict_rviz.png)
*Tile markers in RViz: green = visited (the robot's own tile), red = never entered (scene or refused).*

**Why dead ends are never entered.** Scene props stand against a room's back wall, below or flush with the lidar slice, so a scene room looks exactly like an empty dead end. In the turtle sim the robot entered all four scene rooms (run 22). Never entering dead ends (run 24) cut the time to the final cell from 419–435 s to **282 s**. The cost: a genuinely empty dead end is never visited.

---

## How far it got

> [!NOTE]
> **In plain English:** the complete mission worked end to end in simulation. On the real robot, the pieces were proven one at a time. The final DWB controller worked in a short test the evening before the competition. At the competition the robot got as far as the curtain: it saw it, but never turned to cross it.

- **Turtle sim (full design):** reached the final cell in 252–282 s across runs 24, 25 and 29, crossing the curtain and stairs, including run 29 with CPU cores 2–5 saturated. Run 24 still walked into one scene room (B5); after that fix, runs 25 and 29 entered none. A re-run of the frozen `main` code on 1 Dec, recorded for this page, reached it in 257 s.
- **Real robot:**
  - Clean start-up, SLAM, maps of the real arenas, mode switching, and detection of stairs and curtains on recorded runs all worked.
  - With RPP and the lidar-only tile check, a 26 Nov run "cleared 3 tiles".
  - **Stairs:** on 20 Nov the behaviour tree drove the robot through the practice arena and over the staircase on its own (first video below). The later stair sequence in DEEP's AI mode, which the competition rules require, never completed autonomously: it ran once (25 Nov) and failed at its first turn, because Nav2 refused a −153° turn. A direct `/cmd_vel` turn was added that day, with no recorded stair run after it. The AI-mode climb itself was shown under teleoperation (second video).
  - The final DWB setup worked on the robot on 26 Nov, and with the final explorer the robot no longer walked into scene rooms. That run was not recorded, so there are no measurements of it.
- **Competition (27 Nov):** the run ended at the curtain. The robot detected the curtain but never turned to face it and cross it. The QR task (M04) was not done either: the code in the maze was at too steep an angle to decode.

### On the real robot

<video width="100%" controls muted preload="metadata" poster="resources/Pictures/lite3-robot-dog-ros2/real_arena_to_stairs_2026-11-20_poster.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/lite3-robot-dog-ros2/real_arena_to_stairs_2026-11-20.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

*The Lite3 driving itself with the mission behaviour tree (20 Nov): over the slats of the plywood practice arena, past a survivor card, across the block field, then up and down the staircase and out of the arena. Real time.*

<video width="100%" controls muted preload="metadata" poster="resources/Pictures/lite3-robot-dog-ros2/real_stairs_climb_ai_mode_2026-11-20_poster.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/lite3-robot-dog-ros2/real_stairs_climb_ai_mode_2026-11-20.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

*Climbing the staircase in DEEP's AI mode, driven by an operator (20 Nov). AI mode is the gait the competition rules require on the stairs.*

<video width="100%" controls muted preload="metadata" poster="resources/Pictures/lite3-robot-dog-ros2/real_canted_ramps_2026-11-26_poster.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/lite3-robot-dog-ros2/real_canted_ramps_2026-11-26.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

*The Lite3 on the canted ramps (26 Nov). Near the end it catches a foot on a ramp edge and stays up.*

---

## Simulation: three levels

> [!NOTE]
> **In plain English:** real robot time is limited (batteries, a shared robot, and a fall can break something), so I tested in three simulators first. Each one is good at a different thing, and none of them models the real walker exactly.

<video width="100%" controls muted loop preload="metadata" poster="resources/Pictures/lite3-robot-dog-ros2/sim_montage_poster.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/lite3-robot-dog-ros2/sim_montage.webm" type="video/webm">
  Your browser does not support the video tag.
</video>

*One minute of all three simulators running the same autonomy stack: Gazebo and MuJoCo at about 8× speed, the turtle sim's full 15-minute mission at about 64×. Simulator view on the left, the live SLAM map and Nav2 costmap on the right.*

| Simulator | Good at | Used for |
|---|---|---|
| **MuJoCo** | Physics of a legged robot, with a published RL walking policy | Gait and terrain tests, random 6×8 mazes, with a "tile oracle" standing in for the terrain and stair detectors |
| **Gazebo Classic** | Cameras and the full competition scene (curtain, props, QR survivor cards) | Perception in the loop; a team-written trot controller |
| **Turtle sim** (my own) | Speed: a kinematic 2D robot, no physics | The whole mission in minutes, with an HTML report per run |

### MuJoCo: walking policies and random mazes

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

| Stairs in the mission arena | QR survivor card |
|---|---|
| ![Gazebo stairs](resources/Pictures/lite3-robot-dog-ros2/gazebo_stairs.png) | ![Gazebo QR survivor](resources/Pictures/lite3-robot-dog-ros2/gazebo_qr_survivor.png) |

![Gazebo run 4 path on the map](resources/Pictures/lite3-robot-dog-ros2/gazebo_run4_path_map.png)
*Gazebo run 4: saved map, fitted tile grid (cyan) and the robot's true path. The annotation marks where it tipped during the final goal-tile drive, one of the failures behind the tilt limits.*

Recorded Gazebo results:
- **Random flat maze:** SUCCESS, robot in the goal tile 4 min 40 s after exploration started.
- **Booklet sample arena:** after re-tuning, the sideways share of commanded motion fell from 79% to 29%. The run went from falling at 62 s to crossing ramps → curtain → hurdles → foot of the stairs (14 m) in 3.5 min.

### Turtle sim: the whole mission in 2D, in minutes

Physics sims are slow, and they compete with the stack for the same CPU. So I wrote **lite3_turtle_sim**:
- A kinematic 2D robot with stand-in detectors, a fake VLM server and a fake scoring server, laid out exactly like the real arena B.
- It runs the *real* BT, SLAM, Nav2 and tile explorer.
- It writes an HTML report of every run.
- It also models the robot's weaknesses: a 4 Hz IMU, the stack pinned to 2 cores, and a lidar matched to the real bags.

<video width="100%" controls muted loop preload="metadata" poster="resources/Pictures/lite3-robot-dog-ros2/turtle_rviz_main_poster.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/lite3-robot-dog-ros2/turtle_rviz_main.webm" type="video/webm">
  Your browser does not support the video tag.
</video>

*RViz during a full turtle-sim mission on the `main` code (recorded 1 Dec, 16× speed). The SLAM map grows as the robot explores tile by tile. Pink and purple show the Nav2 costmaps, and the speckle outside the walls is the hall beyond the arena, which the lidar sees just as it does on the real robot. This run crossed the curtain at 195 s, climbed the stairs in AI mode, and had all four feet in the final cell at 257 s. The same run is shown in the behaviour-tree viewer above.*

![Turtle sim run 24 report](resources/Pictures/lite3-robot-dog-ros2/turtle_sim_run24.png)
*Turtle sim run 24 (arena B layout of 26 Nov): track coloured by gait (blue walking, orange AI mode on the stairs), numbered events, curtain crossed at 204 s, stairs climbed in AI mode, all four feet in final cell A6, zero collisions. The checklist also caught a real bug: task reports carried the viewing cell's position instead of the scene cell's.*

---

## From the project record: decisions, dead ends, lessons

> [!NOTE]
> **In plain English:** after the competition I wrote up the whole project in the robot's repository: what was tried, what failed, what worked and why, with a source for every claim. This section condenses that record. Much of it is about approaches that were tried and replaced, because that is where the engineering decisions were made.

**How the four weeks went:**

| Dates | Phase |
|---|---|
| 30 Oct – 3 Nov | Command tools and the first BT package |
| 3 – 24 Nov | Simulation era: Gazebo, then MuJoCo with DEEP's policy, then Gazebo Classic with the competition scene. On its own branch from 20 Nov; retired 25 Nov |
| 6 – 22 Nov | The mission stack takes shape: slam_toolbox + Nav2 + explore_lite + BT. First real runs 6 Nov |
| 14 – 26 Nov | Perception: stairs, QR, people, curtain, white ball, VLM scenes |
| 16 – 26 Nov | Controller selection: shim + MPPI, RPP and MPPI alone were each tested on the robot, ending with DWB |
| 24 – 26 Nov | Tile-by-tile exploration replaces explore_lite |
| 25 – 26 Nov | Bridge starvation of the IMU diagnosed (it was already visible in bags from 5 Nov); all work moves onto the robot, then code freeze |

**Design decisions that held:**
- **All mission control lives in the BT, in small single-purpose nodes.** Timeouts and watchdogs are decorators, and launch files only start processes. One "stairs" node with phases was split into `RotateToYaw`, `DriveToPose`, `FollowLine` and a stair-climbing subtree. Every late change (teleop pause, Nav2 kill switch, mission order) was then an XML edit with no rebuild.
- **Names say what SUCCESS and FAILURE mean**, e.g. `FailIfTiltedOver60deg`, `TileBeforeStairsReachable`.
- **Never modify the vendor's walking policy.** Fixes go on the command side: speed limits, smoothing, gait choice, the BT.
- **Tune config before touching the tree**, and use one parameter set for every platform (real, Gazebo, MuJoCo, turtle). Platform files hold only topic names and flags.
- **AI mode only on the stairs**, following the competition booklet, and **lidar-only tile decisions**.

**Dead ends (built or tried, then dropped):**
- FAST-LIO and KISS-ICP odometry, and the CHAMP walking controller.
- A terrain map with gait switching per tile.
- Sit-and-stand tilt recovery; the high-step stall fallback; running the whole mission in AI mode (20 minutes).
- A sideways "centre when stalled" move and a 20 s STUCK watchdog.
- Resume points from a saved SLAM pose graph (still saved at the end; nothing loads them).
- explore_lite and a camera-coverage frontier grid, replaced by the tile explorer.
- The rotation shim, MPPI and RPP as controllers; Smac 2D as the global planner.
- Survivor detection and semantic mapping in the BT (the organisers' VLM server does it instead).
- A white-ball search at the exit, built over 12 days, then switched off on 26 Nov.

**Lessons from the record that are not elsewhere on this page:**
- **"The computer is overloaded" is a hypothesis, not a finding.** On 25 Nov the robot's CPU was 70–93% idle while the IMU ran at 3.5 Hz. Treating it as CPU load led to capped detectors, idle scheduling and a simulator tuned to reproduce the wrong cause. Measure CPU idle and input rates together.
- **Test the transport with subscribe-only readers.** Adding one reader at a time to a standing robot settled in five minutes what weeks of mission logs had not.
- **Throttle at the subscription, not after receipt.** A 2 Hz limit inside a callback saves decode time, but the bridge still sends 25–30 frames a second.
- **Check that a resource limit is actually enforced.** A `systemd-run` CPU quota returned success and did nothing; `chrt --idle` worked (checked in Gazebo, not on the robot).
- **Pretrained and zero-shot models were not enough.** COCO's "sports ball" found the white ball in 0 of 107 frames, and YOLO-World found 5 of 22 real curtains. Labelled frames of the real object fixed both: about 275 photos for the curtain, about 1,700 frames for the ball.
- **A sim is worth what it models.** Neither physics simulator modelled the vendor bridge, which caused the final failures.
- **Record a bag for every real run, and commit what runs.** Six real sessions left no recording on the laptop, and a few quick edits made directly on the robot were never committed. Since then I record from before launch and commit every change, however small.
- **Restoring "the config from the good run" needs the old evidence re-checked.** The 15 Nov controller config was restored on the strength of "hundreds of goals reached", but the same day's log shows those 362 "successes" came from a goal re-send loop. The restored config failed within about 12 minutes.
- **Give an AI assistant written standing rules, each with its reason**, ask it to list what it did *not* verify, and never let one ambiguous word act on a live robot.

---

## AI-assisted development

> [!NOTE]
> **In plain English:** I used Claude, an AI coding assistant, as a pair-programmer for most of this project. I decided what to build, set the rules, ran the robot and judged the results; the assistant wrote and changed most of the code under that direction. That is how one person covered SLAM, navigation, perception, simulation and mission logic in four weeks.

- **Scale:** 166 of the robot repository's 211 commits are co-authored with Claude. Many commit messages quote my instruction for that change, which keeps the "why" in the history.
- **Tools built for AI-driven debugging.** A "rosbag slicer" lets the assistant query multi-gigabyte robot recordings without loading them. On a 3.7 GB test bag it indexed the run by reading 31 MB and pinpointed a 2 s IMU drop-out.
- **Model training.** The curtain and ball dataset scripts, pre-labelling, training and evaluation pipelines were written with Claude. The labelling decisions and accept/reject calls on each model were ours.
- **A written record.** On 29 Nov I had the full history (what was tried, what failed, what worked and why) written up as a project record in the repository, with sources for each claim. This page is cross-checked against it.

---

## By the numbers

| Metric | Value |
|---|---|
| Robot computer | 10 CPU cores, 6 GB RAM, no GPU |
| Camera detectors' CPU before capping | ~6 of 10 cores (white ball 233%, person 187%, curtain 140%, QR 60%) |
| IMU rate through the vendor bridge, standing | 2.9–5.6 Hz with raw camera readers → 87–186 Hz with the depth relay |
| Local planners tried | 4 (MPPI, rotation shim + MPPI, RPP, DWB), in 12 configurations from 6 to 26 Nov |
| Curtain detector | 22/22 and 8/8 held-out curtain frames, ~40 ms per frame (laptop CPU) |
| White-ball detector | 228/230 found, 0/122 false |
| Behaviour tree | ~580 nodes in the root + 21 subtrees; 1,894 once expanded |
| Full mission in the turtle sim | Final cell reached in 252–282 s |
| Recorded robot data | 18 GB of rosbags; ~6 MB/s while recording |
| Commits | 211 (209 mine, 166 with Claude), 30 Oct – 29 Nov |

---

## How the code was organised

| Branch | What it held |
|---|---|
| `main` | The code that runs on the dog: BT, Nav2 and SLAM config, perception, tile explorer, turtle sim, tools. Frozen on 26 Nov. |
| `sim` | `main` plus the MuJoCo and Gazebo packages and their closed-loop launches (+62 files, ~8.8k lines). |

Keeping the simulators on their own branch kept heavy sim code and models off the robot. A CI check blocked sim files from reaching `main`, and changes were promoted to `main` by pull request (PRs #1, #2, #4). Real BT runs began on 6 Nov, with maze runs on arena terrain from 15 Nov, the lab's plywood arena on 17 Nov and the venue arena on 22 Nov; on 25 Nov simulation was retired and all work moved onto the robot, with the 2D turtle sim as the quick laptop check.

---

## What I learned

- **CPU and data plumbing are the real constraints on a robot.** Every component worked on its own; together they competed for the same link. Raw-image readers saturated the vendor bridge and dropped the IMU to 3.5 Hz even with the CPU mostly idle.
- **Nav2 needs CPU headroom, not just CPU.** MPPI is the heaviest controller on paper, but on starved cores (the robot and a CPU-pinned sim) it used only ~8% of a core and still missed its 20 Hz deadline 100–180 times a run, waiting behind the TF bridges, SLAM and the camera models. Components that tolerate late data beat clever ones that need fresh data.
- **Measure the actuator before tuning the controller.** A flat-floor calibration showed the real gait turned 1:1, which moved the hunt for "the robot barely turns" from the gait to the command path: failed TF lookups, late odometry and refused turns.
- **Behaviour trees need clean inputs.** False and flickering detections make a tree thrash between branches. Debounce and time-limit every input first, or a state machine with explicit checks may be the safer choice.
- **Design for the robot you have.** The biggest wins (never reversing, tile-centre goals, a turn-speed floor, no auto-stand-up, lidar-only decisions) came from accepting the hardware's limits.
- **Keep sim and real evidence apart.** The simulators never ran the real gait. Labelling every result by where it came from kept us from trusting a sim success on the robot.
- **AI lets one engineer cover a full stack,** if the engineer owns the decisions, the safety rules and the testing, and reverts the AI when it oversteps.

**Next:** find out why the robot detected the curtain at the competition but never turned to cross it, record DWB on the real robot so its behaviour can be measured, fix the task-report positions the turtle sim flagged, and remove the tilt cancel-and-resend that misbehaves on slopes.
