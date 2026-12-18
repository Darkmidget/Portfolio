## In a nutshell

> I programmed a four-legged robot dog to find its own way through an unknown maze of rough terrain, stairs and curtains. It builds a map as it walks, decides one tile at a time where to go next, and reports what it finds, all without a human driving it.

The robot is a **DEEP Robotics Lite3** entered in the **SUTD Legged Robot Challenge 2026**. The manufacturer supplies the part that keeps the dog balanced and walking. I built everything that makes it *autonomous* on top of that, in ROS 2:

- **Seeing:** lidar and camera processing, including object detectors I trained myself.
- **Mapping:** SLAM, which builds a map while working out where the robot is in it.
- **Moving:** path planning and motion control with Nav2.
- **Deciding:** a behaviour tree of about 600 nodes that runs the whole mission.

The hardest part was not any single algorithm. It was making all of it run **at the same time on a small onboard computer with no graphics card**, on a walking robot that falls over if it is pushed the wrong way.

<video width="100%" controls preload="metadata" poster="resources/Pictures/lite3-robot-dog-ros2/cover.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/lite3-robot-dog-ros2/real_arena_run.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

*The real Lite3 in the practice arena: stairs, ramps and block terrain between 0.45 m walls.*

![The Lite3 crossing the practice arena](resources/Pictures/lite3-robot-dog-ros2/real_arena_sequence.jpg)
*Six moments from the same run: climbing the stairs, crossing the ramps and walking out over the block terrain.*

> [!TIP]
> **Reading guide.** Each technical section opens with a short **"In plain English"** note for readers without a robotics background. The detail underneath is for engineers.

---

## The challenge

The arena is a grid of ~1 m tiles with walls, hidden from the robot until it starts. One run is 15 minutes and must be fully autonomous.

| Task | What the robot has to do | How the stack handles it |
|---|---|---|
| Exploration | Map the maze and visit every reachable tile | slam_toolbox + custom **tile explorer** + Nav2 |
| Uneven terrain | Cross ramps, canted ramps, block fields | `rug_general` gait everywhere, turning limited while tilted |
| Stairs | Detect and climb a staircase | Depth-camera stair detector, then the manufacturer's **AI mode** gait, square up, climb straight |
| Curtains | Push through a hanging curtain the lidar sees as a wall | **YOLOv8n curtain detector I trained**, curtain made passable in the map, blind walk through |
| Scene understanding | Identify rooms (kitchen, workshop…) and hazards / survivors | Organisers' vision-language model (VLM) server, voted per cell, reported as tasks M01–M05 |
| Survivors | Read QR codes on survivor cards | quirc QR reader (~5 ms per frame), reported as M04 |
| Finish | Stop in the final cell | Goal-tile check in the BT |

---

## My role

Team project. I led the software: 220 of the repository's 222 commits and 16 merged pull requests, in four weeks (30 Oct – 27 Nov 2026). Teammates contributed a scene-recognition prototype and the VLM scene node.

- **Architecture and integration.** One launch per run: the behaviour tree starts and supervises everything else.
- **Navigation and SLAM.** slam_toolbox and Nav2 tuning for a legged robot. Six local-planner configurations were tried on the real robot. I wrote a custom tile explorer, two Nav2 plugins, the odometry bridge and the lidar scan pipeline.
- **Perception.** Stair, curtain, white-ball, person and QR detectors, including training the YOLO models.
- **CPU budgeting.** Measuring and cutting CPU use until the whole stack fit on the robot's computer.
- **Logic control.** The BehaviorTree.CPP v4 mission tree, 40 C++ plugin nodes, safety checks and failure handling.
- **Simulation and tooling.** MuJoCo and Gazebo closed-loop simulations, a 2D "turtle" sim, a web-based live viewer for the behaviour tree, and rosbag analysis tools.
- **AI-assisted development.** I directed Claude (an AI coding assistant) through most of the implementation; 159 commits are co-authored with it. [More below](#ai-assisted-development).

---

## What the dog sees

> [!NOTE]
> **In plain English:** the robot has two "eyes". A normal colour camera recognises objects (a curtain, a QR code, a room). A depth camera measures how far away everything is, which is how it spots a step or a staircase. A spinning laser scanner (lidar) on top measures the walls for the map.

<video width="100%" controls muted loop preload="metadata" poster="resources/Pictures/lite3-robot-dog-ros2/onboard_camera_poster.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/lite3-robot-dog-ros2/onboard_camera_run002.webm" type="video/webm">
  Your browser does not support the video tag.
</video>

*The Lite3's own cameras on real run 002 (time-lapse): hurdles, ramps, a scene room, the block field and the staircase. Depth on the right: red is near, blue is far.*

![Onboard camera views](resources/Pictures/lite3-robot-dog-ros2/onboard_camera_grid.jpg)
*Six frames from the same run, one per obstacle type the perception stack has to handle.*

---

## System architecture

> [!NOTE]
> **In plain English:** sensor data flows left to right. The lidar and leg sensors feed the map. The cameras feed the detectors. The map and detections feed the decision-maker (the behaviour tree). The decision-maker tells the path planner where to go, and the planner sends speed commands to the robot's own walking controller.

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
  C --> DR[depth_relay<br/>5 Hz]
  DR --> PER[Perception<br/>stairs, curtain, QR, VLM scene]
  PER --> CME
  CME --> TE[Tile explorer]
  CME --> NAV[Nav2<br/>Smac lattice + DWB]
  TE --> BT{{Mission behaviour tree}}
  PER --> BT
  BT --> NAV
  NAV --> CMD[/cmd_vel/]
  BT --> SC[/simple_cmd: modes, gaits/]
  CMD --> TR[transfer bridge] --> MH[Lite3 motion host<br/>RL walking policy]
  SC --> TR
```

| Layer | Key choices |
|---|---|
| **Odometry** | The robot never broadcast `odom → base_link`, so `odom_tf_bridge` builds it from leg odometry and IMU. It converts the robot's boot-time timestamps to ROS time, re-sends the pose at 50 Hz (it arrived 2–160 ms late), and filters out a ~12 m jump that appears whenever the robot enters or leaves AI mode. |
| **Laser scan** | The 3D lidar cloud is sliced to a 2D scan at 0.42–1.45 m height in a levelled frame. It sees the 0.45 m walls but not the terrain or stairs, which would otherwise show up as walls. |
| **Wall alignment** | `AlignMapToWalls` finds the maze wall angle at start-up and rotates the map frame, so the planner's four headings run along the corridors however the robot was placed. |
| **SLAM** | slam_toolbox. The loop-closure search was shrunk from 8 m to 0.9 m after identical-looking tiles 3.5 m apart folded the map onto itself. |
| **Nav2** | Smac State Lattice planner with a custom 4-heading lattice, DWB controller, and a voxel-layer local costmap with `min_obstacle_height` −0.3 m so walls don't vanish when the body pitches. |
| **Commands** | Mode, gait and AI-mode switches are hex codes on `/simple_cmd` (e.g. navigation `0x21010C03`). Each is sent 3× and only once the bridge is subscribed. |

---

## The real enemy: CPU saturation

> [!NOTE]
> **In plain English:** the robot's computer is about as powerful as a mid-range laptop with no graphics card. Mapping, path planning, four AI camera models and the mission logic all had to share it. When they asked for more than it had, everything ran late: the map lagged, the planner gave up, and safety checks read stale data, so the robot walked into walls or stopped dead. A large part of the project was making the whole system fit, and keep working, on a computer that was always nearly full.

**The budget:** 10 CPU cores, 6 GB RAM, no GPU. Even the build had to be limited to 2 parallel jobs, or compiling BehaviorTree.CPP ran the robot out of memory.

**What saturation looked like on the robot:**
- System load of 3–11.
- Nav2's 20 Hz controller missed its deadline on most cycles; the planner managed about 1.4 Hz.
- 20–60 "TF extrapolation" errors per run (the map → robot transform arriving too late to use).
- On 22 Nov one run logged **4,378 TF errors and 40 Nav2 aborts**.

### Where the CPU went, and what I did about it

**1. The camera models.** Measured on 22 Nov, four camera detectors used about **6 of the 10 cores**: white ball 233%, person 187%, curtain 140%, QR 60%. I:
- Capped each detector's rate and threads: white ball 3 Hz on 1 inference thread, person 2 Hz, QR 2 Hz.
- Started the white-ball model only for the final ball search, instead of all mission long.
- Ran the curtain and QR detectors inside a `systemd-run` scope capped at **50% of one core** and at Linux's lowest priority (`SCHED_IDLE`). That way the TF bridges, SLAM and Nav2 always run first, and perception only gets spare cycles.

**2. Raw camera streams choking the robot's data link.** This was the subtlest failure:
- Every robot topic passes through one vendor bridge node that forwards one message per topic per cycle.
- Several perception nodes read the raw colour and depth streams continuously, including a teammate's nodes and some of my own.
- With 3 raw-colour and 3 raw-depth readers, the bridge spent its time copying images. The **IMU, leg odometry and lidar all dropped to about 3.5 Hz**, even though the CPU was 70–93% idle.

I found it from the rosbag timing, then fixed it:
- Switched to compressed colour.
- Added a **`depth_relay` node** as the *only* raw-depth reader. It subscribes for one frame, re-publishes it, then unsubscribes.

| Raw-depth reading | IMU rate through the bridge |
|---|---|
| No depth reader | 200 Hz |
| One reader taking every frame (30/s) | **30 Hz** |
| Relay at 10 frames/s | 178 Hz |
| Relay at 5 frames/s (shipped) | **190 Hz** |

After the fix the IMU and lidar went from 2.9–5.6 Hz back to 10–24 Hz, and the lidar back to its full 10 Hz.

**3. Everything else that was trimmed:**
- Removed the path-step detector, the camera-coverage node and Nav2's keep-out servers from the robot launch.
- Turned off slam_toolbox's interactive mode, whose RViz markers cost robot CPU.
- Raised the SLAM transform timeout from 1 s to 2 s, so Nav2 still finds a usable map pose under load.
- Made the BT watch only the lidar for "sensors alive", so a camera outage pauses nothing.

**Storage.** Recording all sensors runs about 6 MB/s (4.8 MB/s of it lidar), so a 6-minute mission is about 2 GB on a disk with about 11 GB free. Rosbags for analysis came to 18 GB on the laptop; one 127 s real run alone was 8.5 GB.

**Testing under saturation on purpose.** In simulation I pinned the stack to 2–3 cores with `taskset` and ran it at `nice 19`, so the sim would fail the way the robot fails. On 2 cores it reproduced the robot's symptoms: 177 missed control deadlines and 74 TF errors in one run.

---

## Navigation: finding a local planner the dog can actually follow

> [!NOTE]
> **In plain English:** Nav2 has two parts. A *global planner* draws the route through the map. A *local planner* (controller) turns that route into "walk this fast, turn this much" twenty times a second. Most controllers are designed for wheeled robots. A legged robot's AI walking controller can't walk backwards, can't creep slowly, and falls if it starts too suddenly, so the usual controllers kept driving it into trouble. Finding one that worked took six attempts over three weeks.

**The walking policy's limits** (measured in simulation and confirmed on the robot):
- It reverses **0%** of a backwards command.
- It barely steps below **~0.2 m/s**.
- It doesn't turn below **~0.25 rad/s**.
- It spun out at 0.3–0.35 m/s from a standstill.

| Date | Controller tried | What happened on the robot | Decision |
|---|---|---|---|
| 6 Nov | **MPPI** (sampling-based optimiser) | Missed its 20 Hz loop on the robot's CPU, "optimizer failed to compute path". One run ended tipped (roll 31°, pitch 43°) | Keep, tune down the CPU cost |
| 16 Nov | **Rotation shim + MPPI** | Without the shim, MPPI drove forward, sideways and turned all at once from standstill, and the robot fell | Add the shim |
| 17 Nov | **Regulated Pure Pursuit** | Faster (curtain reached at 46 s vs 77 s), but no sideways step: it wedged diagonally in a 0.9 m doorway | Dropped after 10 runs |
| 22–23 Nov | **MPPI (no sideways), shim removed** | The shim failed its transform lookup on 34 of 35 paths under CPU load and caused 43 of 45 missed-deadline warnings | Remove the shim; turn faster (the walker won't turn slowly) |
| 25 Nov | **Plain MPPI, then RPP again** | 820 shim failures traced to map → odom arriving 0.13 s late. The RPP run timed out in 6 s | Roll back, keep looking |
| 26 Nov | **DWB** (final) | Cheap on CPU, respects "never backwards", allows a small sideways step | Shipped |

Final DWB settings:
- Forward 0–0.25 m/s (0 minimum, because the policy can't reverse).
- Sideways ±0.1 m/s, turning 0.5 rad/s.
- 1.2 s look-ahead, 7 critics, 20 Hz.
- Goal tolerance 0.10 m / 0.2 rad.

The global planner went the same way. A 4-heading **Smac State Lattice** keeps paths on corridor centre lines, but it failed with "start in lethal space" when the robot stood 29° off the map axes. That failure is why `AlignMapToWalls` and the tile explorer now line the map and the robot up with the walls first.

> [!IMPORTANT]
> **Lesson:** Nav2 needs a lot of compute. On a saturated CPU, the most capable controller (MPPI) was the *worst* choice, because it could not keep its own 20 Hz deadline. A simpler controller that always runs on time beat a clever one that runs late.

---

## SLAM and the maps it built

> [!NOTE]
> **In plain English:** SLAM (Simultaneous Localisation and Mapping) is how the robot draws a map of a place it has never seen while keeping track of where it is on that map. Get it wrong and the map smears, walls double up, and the robot "thinks" it is somewhere else.

![Real SLAM map of the arena](resources/Pictures/lite3-robot-dog-ros2/real_slam_map_arena.png)
*SLAM map built by the real robot in the competition hall (26 Nov): the maze walls in the centre, the open hall around it.*

![Real run 002: map, track and tile grid](resources/Pictures/lite3-robot-dog-ros2/real_run002_map_tiles.png)
*Real run 002 replayed through the stack: SLAM map, the robot's track (blue), the fitted tile grid (orange) and each tile's verdict (V visited, S scene / outside).*

**Fixing the map with a better scan slice.** Early maps were full of streaks from terrain and the floor. Re-slicing the lidar cloud gave clean, closed walls:

![SLAM before and after the scan-slice change](resources/Pictures/lite3-robot-dog-ros2/slam_slice_before_after.png)
*Same real bag, two scan settings: before (left) the map is spikes and streaks; after (right) the tile walls close up.*

**Other SLAM problems I fixed:**
- **A map that folded on itself.** Identical tiles 3.5 m apart triggered a false "I've been here before". Shrinking the loop-closure search from 8 m to 0.9 m and trusting odometry more fixed it.
- **Leg odometry drift.** On run 002 the legs reported 10.55 m for an 11.83 m walk, with up to ~8° of heading drift. SLAM corrects this, as long as it gets lidar scans on time (see CPU saturation).
- **Odometry that teleports.** Entering the manufacturer's AI mode reset leg odometry by ~12 m, and in AI mode it drifted ~3 m / 83° in 40 s while standing still. A jump filter in the odometry bridge removes these.
- **Walls that vanished when the dog pitched.** The local costmap dropped walls on ramps until `min_obstacle_height` went to −0.3 m.

| Live SLAM in RViz | Nav2 costmap |
|---|---|
| ![Live SLAM](resources/Pictures/lite3-robot-dog-ros2/rviz_live_slam.png) | ![Nav2 costmap](resources/Pictures/lite3-robot-dog-ros2/nav2_costmap.png) |
| Map (black), current scan (red) and robot frame during a real walk. | Inflated costmap the planner sees: corridors stay narrow, so the lattice planner keeps to the centre line. |

---

## Perception: training our own detectors

> [!NOTE]
> **In plain English:** off-the-shelf AI models didn't recognise the competition's curtain, and the ones that came close were far too slow for the robot's computer. So I collected our own photos, labelled them, and trained small, fast object detectors (YOLO models) that run on the robot's processor alone.

**Curtain detector (YOLOv8n):**
- **Data:** about 275 phone photos plus Lite3 camera frames from two lab walks. Labels were made by drawing a red box on a copy of each photo, then converting it with a script; a pre-labelling script handled the camera walks.
- **Training:** 640 px, up to 100 epochs, exported to ONNX at 416 px and run on CPU with onnxruntime.
- **Result:** found **22 of 22 and 8 of 8** curtains on held-out walks, with 1 false box in 76 frames, at **~40 ms per frame**.
- **The alternative:** an open-vocabulary model (YOLO-World) took ~310 ms and found only 5 of 22, so I dropped it.
- **Avoiding false curtains:** a curtain counts only after **3 sightings within 20 s and 0.3 m**, with at least 0.6 m of cloth measured by the depth camera. Curtains seen over a wall, or on a border the lidar can see through, are rejected.

**White-ball detector (YOLOv8n)** for the final task:
- **Data:** 1,680 frames from one recorded session.
- **Labelling:** I hand-labelled 80 seed frames. A first model pre-labelled the other ~1,550, and I corrected them on printed contact sheets.
- **Result:** mAP50 0.995. On held-out frames it found **228 of 230** balls with **0 of 122** false detections.

**Detectors without machine learning:**
- **Stairs:** height profiles of strips of the depth image, levels, edges and risers. About 3–5 ms per frame. On real run 002 it fired only on the real staircase.
- **QR codes:** the vendored `quirc` library (~5 ms per frame). Read 40 of 42 synthetic codes, where OpenCV 4.5.4's reader read 0.
- **People:** the stock YOLOv8n person class at 3 Hz.

The training pipelines, dataset tools and evaluation scripts were all written with Claude. I made the decisions: what to collect, what to label, which model to keep and which to drop.

---

## The robot dog itself: walking policies and hardware realities

> [!NOTE]
> **In plain English:** the Lite3 doesn't walk by following programmed steps. It runs an AI "walking policy" trained by reinforcement learning, which balances the body from its joint and IMU (balance sensor) readings hundreds of times a second. That makes it robust, but it also means you can't simply tell it to do things it was never trained for, like walking backwards.

**Gaits:**
- **`rug_general`** (rough-ground walking) everywhere.
- **The manufacturer's AI mode** only on the stairs.
- **`hstep`** (a high-stepping gait) was removed after it rolled the robot.

**Policies in simulation.** In MuJoCo I tested DEEP's policy and a third-party high-stepping policy (HIM, an ONNX network with 270 inputs and 12 joint outputs at 50 Hz). The HIM policy crossed 14 cm stairs 5 of 5 times, but ramps 0 of 5. DEEP's policy crossed none of the four terrain corridors, and on about 1 in 10 starts it spun and rolled on its first move.

**What the hardware taught me:**
- **Falls are expensive.** On 22 Nov the high-step gait tilted the robot 33° and it rolled over (64°). An automatic "lie down and stand up" recovery then stood it up wedged at 13°. I **removed** that recovery as more dangerous than useful. Now the only fatal check is a >60° tilt, and turning is slowed whenever the body tilts more than 5°.
- **The IMU is the robot's sense of balance.** The walking policy depends on it, and so do my tilt checks and odometry. When the camera readers starved the data link, the ROS IMU stream fell to about 3.5 Hz and my safety checks were reading stale data. That's why the depth relay and the 0.5 s IMU freshness limit exist.
- **Motors run hot.** Twelve motors holding the body up all session heat quickly, so real-robot test time was rationed. That is a big reason so much testing went through simulators and recorded rosbags.

---

## Logic control: the behaviour tree

> [!NOTE]
> **In plain English:** a behaviour tree is a flowchart the robot re-reads ten times a second to decide what to do *right now*: "is the start-up done? → is something tipping? → is there a staircase ahead? → otherwise keep exploring". It's easier to extend than a hand-written state machine, but it reacts to every new reading, so one wrong detection can make it change its mind.

The whole mission is one **BehaviorTree.CPP v4** tree, `MainAutonomyRoot`: 581 nodes defined in the root and 21 subtrees, over 1,700 once subtrees are expanded at load time. You launch one thing. The tree cleans up leftovers, launches SLAM, Nav2 and perception, sets the robot's modes, explores, and saves the map at the end even if the run fails.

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

**How the tasks share the robot.** All task branches tick in parallel. Most only *mark* things (a curtain or staircase ahead) and return. Only one branch owns the legs at a time, enforced by a shared `stair_active` blackboard flag. A camera outage pauses nothing: exploration only requires the lidar to be alive.

**Behaviour trees and false detections.** At a 10 Hz tick the tree reacts to every message. With raw detector output that is a problem: a staircase seen in one frame, a curtain flickering on and off, or a stale IMU reading makes the tree switch branches, cancel a Nav2 goal half-way, then switch back. Things that went wrong on real runs:
- A weak, probably false curtain 2.5 m ahead was planned straight through.
- A curtain was "confirmed" on the far side of a wall.
- A staircase could be judged "rugged floor" from one glance.

How I made the tree robust:
- **Debounce in perception, not in the tree.** Stairs need 3 of 5 frames, held 2 s. Curtains need 3 sightings in 20 s. Tile verdicts need 2 s of standing still facing the tile.
- **Every condition has a freshness limit** (`max_age_sec`: 0.5 s for the IMU, 1–2 s for others), so stale data reads as "unknown", never "true".
- **Detections are marked, not acted on.** The robot finishes its current tile move, then revisits the curtain or stairs deliberately.
- **Tilt must persist.** The pause triggers only after >15° for 0.3 s, so one bumpy sample doesn't stop the robot.

> [!IMPORTANT]
> **Lesson:** a behaviour tree is only as stable as its inputs. A classic state machine forces you to write the "am I sure?" checks into every transition. A behaviour tree lets you skip them, and then it flips between branches on every false detection. Behaviour trees became worth it only once every input was debounced and time-limited.

**Safety, designed from real failures:**
- **Teleop pause.** If the operator takes over, Nav2 is paused through its lifecycle manager while SLAM and perception keep running; on release it resumes.
- **Nav2 kill switch.** `/mission/nav2_off` turns every following move into a straight `/cmd_vel` walk.
- **End reasons.** Every run ends with a named reason (STARTUP_FAILED, TIPPED, TIME_LIMIT, NOT_AT_GOAL…).

To watch the tree live I wrote **bt_live_viewer**, a free stand-in for Groot2's paid live view. It speaks the same ZMQ protocol and serves the tree to a browser over a websocket, using 0.6% of one core and 10 MB of RAM. The Python server it replaced used 1.35% and 40 MB.

### The full tree

The complete tree, extracted from `main_autonomy_root.xml` and its subtree files. `⇒` marks a call into a subtree, which is listed after the root.

<details>
<summary><strong>Show the full behaviour tree (581 nodes, root + 21 subtrees)</strong></summary>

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

Each tile border is classified **WALL / OPEN / UNSEEN** from the map. Fitting the grid to the walls, instead of trusting the start heading, was the fix that made this work on real data:

![Tile grid fitted to the walls](resources/Pictures/lite3-robot-dog-ros2/tile_grid_borders_fixed.png)
*Real bag: the grid taken from the start pose (left, 83.5°) misreads borders; fitted to the walls (right, 90°) it finds the true open and wall borders and leaves only 2 unseen.*

![Tile verdict in RViz](resources/Pictures/lite3-robot-dog-ros2/tile_verdict_rviz.png)
*Live verdict in RViz: green = tile ahead is clear, red = do not enter (scene or dead end).*

In the turtle sim this rule ("dead ends are never entered", run 24) cut the time to reach the final cell from 419–435 s to **282 s**.

---

## Simulation: three levels

> [!NOTE]
> **In plain English:** real robot time is limited (the batteries drain, the motors heat up, a fall can break something), so I tested in three simulators first. Each one is good at a different thing.

<video width="100%" controls muted loop preload="metadata" poster="resources/Pictures/lite3-robot-dog-ros2/sim_montage_poster.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/lite3-robot-dog-ros2/sim_montage.webm" type="video/webm">
  Your browser does not support the video tag.
</video>

*One minute of all three simulators running the same autonomy stack: Gazebo and MuJoCo at about 8× speed, the turtle sim's full 15-minute mission at about 64×. Simulator view on the left, the live SLAM map and Nav2 costmap on the right.*

| Simulator | Good at | Used for |
|---|---|---|
| **MuJoCo** | Accurate physics; runs DEEP's real RL walking policy | Gait and terrain tests, random 6×8 mazes scored by a ground-truth "tile oracle" |
| **Gazebo Classic** | Cameras and the full competition scene (curtain, props, QR survivor cards) | Perception in the loop |
| **Turtle sim** (my own) | Speed: a kinematic 2D robot, no physics | The whole mission in minutes, with an HTML report per run |

### MuJoCo: real walking policy, random mazes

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
- It also models the robot's weaknesses, such as a 4 Hz IMU and the stack pinned to 2 cores.

![Turtle sim run 24 report](resources/Pictures/lite3-robot-dog-ros2/turtle_sim_run24.png)
*Turtle sim run 24 (arena B layout of 26 Nov): track coloured by gait (blue walking, orange AI mode on the stairs), numbered events, curtain crossed at 204 s, stairs climbed in AI mode, all four feet in final cell A6, zero collisions. The checklist also caught a real bug: task reports carried the viewing cell's position instead of the scene cell's.*

---

## AI-assisted development

> [!NOTE]
> **In plain English:** I used Claude, an AI coding assistant, as a pair-programmer for most of this project. I decided what to build, set the rules, tested on the real robot and judged the results; the assistant wrote and changed most of the code under that direction. That is how one person covered SLAM, navigation, perception, simulation and mission logic in four weeks.

- **Scale:** 159 of the repository's 222 commits are co-authored with Claude. Many commit messages quote my instruction for that change, which keeps the "why" in the history.
- **Ground rules for the agent.** An `AGENTS.md` file sets the project rules: work on the robot only, never touch the retired simulation branch, and ask before anything that can make the robot move. A pre-approval hook lets the agent launch simulations without asking, but refuses anything on the robot's network domain.
- **Tools built for AI-driven debugging.** A "rosbag slicer" lets the assistant query multi-gigabyte robot recordings without loading them, for example indexing a run by reading 31 MB instead of 8.5 GB and pinpointing a 2 s IMU drop-out. Most of the timing analysis in this write-up (the IMU rates, TF errors and controller misses) came from that loop.
- **Model training.** The curtain and ball dataset scripts, pre-labelling, training and evaluation pipelines were written with Claude. The labelling decisions and the accept/reject calls on each model were mine.
- **What it doesn't replace.** Every change was tested on the real robot or a recorded run. Several AI-proposed changes were reverted when the robot disagreed: RPP came back once and was reverted the same day.

---

## By the numbers

| Metric | Value |
|---|---|
| Robot computer | 10 CPU cores, 6 GB RAM, no GPU |
| Camera detectors' CPU before / after capping | ~6 of 10 cores → curtain + QR capped to 50% of one core, at idle priority |
| IMU rate through the vendor bridge, before / after the depth relay | ~3.5 Hz → 190 Hz |
| Local planner configurations tried on the real robot | 6, from 6 Nov to 26 Nov |
| Curtain detector | 22/22 and 8/8 held-out curtains, ~40 ms per frame on CPU |
| White-ball detector | 228/230 found, 0/122 false |
| Behaviour tree | 581 nodes in the root + 21 subtrees; 1,700+ once expanded |
| Recorded robot data | 18 GB of rosbags; ~6 MB/s while recording |
| Commits / merged PRs | 222 / 16, in four weeks |

---

## Two branches: `main` and `sim`

| Branch | What it holds |
|---|---|
| `main` | The code that runs on the dog: BT, Nav2 and SLAM config, perception, tile explorer, turtle sim, tools. |
| `sim` | `main` plus the MuJoCo and Gazebo packages and their closed-loop launches (+62 files, ~8.8k lines). |

Keeping the simulators on their own branch kept heavy sim code and models off the robot. A CI check blocks sim files from reaching `main`, and simulation-proven changes were promoted to `main` by pull request. Once the arena was built (25 Nov), all work moved onto the real robot, with the 2D turtle sim on `main` as the quick laptop check.

---

## What I learned

- **CPU is the real constraint on a robot.** Every component worked on its own; together they starved each other. Measuring where the CPU went, and protecting the critical path (TF, SLAM, Nav2) with priorities and caps, mattered more than any single algorithm.
- **Nav2 needs a lot of compute.** The most capable controller was the worst choice on a saturated CPU, because it couldn't keep its own 20 Hz deadline.
- **Data plumbing can starve a robot even when the CPU is idle.** Too many raw-image readers choked the vendor's bridge and dropped the IMU to 3.5 Hz. One relay node fixed it.
- **Behaviour trees need clean inputs.** False and flickering detections make a tree thrash between branches. Debounce and time-limit every input first, or a state machine with explicit checks may be the safer choice.
- **Design for the robot you have.** The biggest wins (never reversing, tile-centre goals, a turn-speed floor, no auto-stand-up) came from accepting the walking policy's limits.
- **Simulators lie in different ways.** MuJoCo got the walking right, Gazebo the sensors, the 2D sim the mission logic and speed. Using each for its strength found bugs sooner.
- **AI makes one engineer cover a full stack,** if the engineer owns the decisions, the safety rules and the testing.

**Next:** fix the task-report positions the turtle sim flagged, and finish running the mission without Nav2 for the final approach to the stairs.
