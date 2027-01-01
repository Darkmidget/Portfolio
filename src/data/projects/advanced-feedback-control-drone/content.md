<video id="all-12-hits" width="100%" controls preload="metadata" poster="resources/Pictures/advanced-feedback-control-drone/all_12_hits_poster.jpg" style="border-radius: 8px; margin: 0 0 1rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/advanced-feedback-control-drone/all_12_hits.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

**All 12 hits, start to end, in real time (1:51).** Each run plays from aiming to impact, with the throttle and
steering plots underneath. The boxes and taps are reconstructed from the video (see the disclaimer under
[Sample flights](#sample-flights)).

## In a nutshell

> A camera on a robot dog watches a paper plane right after launch, and a PD controller taps the plane's
> steering stick so it flies straight into a 2 m balloon about 15 m away. I flew the **default white plane,
> unmarked, in a white hall**, a case computer vision usually writes off as unobservable and so uncontrollable.
> It isn't: the error can be driven to zero in the first second, while the plane is still close enough to see.
> The system doesn't depend on how the plane looks: it works for any plane, of any colour, that flies straight
> and can be detected.
> **Result: 12 balloon hits, by day and by night, with at most four 30 ms taps per flight.**

## The problem

EPD 30.114 *Advanced Feedback & Control*, SUTD. The course provides an RC paper-plane kit. The task:

1. Mount a camera on the robot dog (Deep Robotics Lite3).
2. Launch the paper plane from the dog.
3. Guide the plane, with feedback control, into a balloon target at a distance.

I guide it with a **PD controller** on the plane's heading error, measured by the camera.

## The design goal: any plane, any colour

The course brief asks *"How to make it visible during flight?"*. The easy answer is to paint the plane,
add markers or pick a bright colour. I set a harder goal: **the system must not depend on how
the plane is built or what colour it is.** The only things it needs from a plane are:

1. it flies **roughly straight** after launch, without a big nose dive;
2. it turns by a **repeatable amount** for a short stick pulse (measured once: about 10° per 30 ms tap);
3. it is **detectable as something moving** for the first few metres.

### Why a white plane, and why that makes it a control problem

The usual view in computer vision is that a white plane against a white background **can't be observed, so it
can't be controlled**. That isn't quite true. The plane can be observed; there are just fewer pixels to work
with the further away it gets:

- **Close up it is easy.** For the first few metres the plane is about 50–400 px wide and its direction is measured
  well, white or not.
- **Further away it gets hard.** Without colour, a plane of 20–40 px against white walls and lights fades out.
  On the 12 hits the last measurement came at 4.3–8.7 m.
- **But there is no point steering that far out anyway.** A heading change made late barely moves the impact point:
  the same 10° turn shifts it about 2.2 m at 0.55 s after launch, but only about 0.7 m at 2.5 s. A light paper
  plane far from the camera is also hard to steer at all, aerodynamically.

So the question became: **can the heading error be driven to zero inside a short, fixed window, and the plane
then left to fly straight?** That turns a vision problem into a **control** problem, and a hard one:

- the error must **converge before a deadline** (about 1 s), not just eventually;
- the controller gets only a **few noisy measurements**;
- every correction shows up only after a **delay** (about 0.25 s from tap to turn);
- the actuator is **quantised**, in whole 10° taps.

Because control here is all about timing, **how fast the error reaches zero** decides whether the plane ends up
flying straight at the ball. That is the advanced feedback-control challenge, and it is why I steer in a short
window instead of all the way. The evidence that the error does converge is in
[Closed-loop performance](#closed-loop-performance-does-the-error-converge).

### What follows from that choice

In practice:

- **The plane is found by its motion, not its looks.** A frame-difference tracker finds whatever is new and moving
  after the launch, so colour and markings don't matter. YOLO is only a second opinion. See
  [How the plane is traced](#how-the-plane-is-traced-not-by-yolo).
- **The ball detector doesn't depend on colour.** It was trained only on **white** balloons. At the final venue the
  balloon was **blue**, which it had never seen, and it still found it (confidence about 0.9) and scored 3 hits.
- **The plane can be measured out to about 7 m** (4.3–8.7 m across the 12 hits, from the video). That is enough,
  because the steering only needs the first 5 m.
- **Control with minimal effort.** At most four 30 ms taps per flight, all in the first 1.2 s. After that the plane
  flies straight on its own.

![The same detector on the white practice balloon and on the blue final balloon, which it was never trained on](resources/Pictures/advanced-feedback-control-drone/balloon_colours.jpg)

## My role

What I worked on:

- **Control design:** I started with a 4-state LQR and **dropped it** once real launches showed it couldn't
  work here ([why](#the-first-attempt-an-lqr-and-why-it-couldnt-work-here)). The flown design is mine: steering
  by taps, and the key idea of steering only in a short window while the plane is still visible, then flying
  straight. I also set the main values: a 1 s window, 30 ms taps, the cruise throttle and the 5 s flight limit.

## Key engineering decisions & adaptations

> [!PIVOT]
> **4-state LQR → 1 s window PD tap controller:** Real launches showed the 4-state LQR could not converge with quantised 10° stick taps, ~0.25 s delay, and noisy far-field measurements. Pivoting to a 1 s window PD controller drove heading error to zero while the plane was still within 5 m, then let it glide straight.

> [!ADAPTATION]
> **Motion tracking & unseen balloon colour:** Instead of painting markers on the plane, a frame-difference tracker detects any moving plane regardless of colour. The YOLOv8n ball detector—trained only on white balloons—generalized to the blue competition balloon (~0.9 confidence) and scored 3 final hits.
  I built the code with Claude Code, which also suggested parts of the tuning, such as the median and drift terms
  and the 10° per tap.
- **Mechanical:** the camera mount, the Raspberry Pi mount and the launcher mount, the launcher's design and the
  mechanism that launches the plane into flight (all CAD in Fusion 360), and the plane's design.
- **Electronics:** wiring the Raspberry Pi to the RC remote through a DAC, the launcher trigger, and power.
- **Vision:** training the YOLO model that finds the plane and the ball, plus a motion tracker for the plane.
- **Testing:** 12 hits, all recorded and turned into annotated videos.

## How it works

```mermaid
graph LR
  A["AIM<br/>lock the ball"] -->|Enter| B["LAUNCH<br/>full throttle"]
  B -->|kick| C["STEER 1 s<br/>PD taps L / R"]
  C --> D["STRAIGHT<br/>cruise"]
  D -->|5 s| E["STOP<br/>zero throttle"]
```

1. **Aim.** YOLO looks for the ball for 90 frames. A box counts only if the same box comes back in at least
   10 of them, so a stray detection can't become the target. The ball's pixel defines the **target line**.
2. **Launch.** A person presses Enter (the rules require a manual trigger). The Pi sets full throttle and
   releases the launcher.
3. **Steer for 1 s.** The camera measures the plane's angle from the ball, and the PD controller taps the
   steering stick left or right.
4. **Straight, then stop.** The stick stays centred at cruise throttle. Five seconds after launch the throttle
   goes to zero, so the plane comes down in the scoring zone.

## Launcher and camera mount

The launcher and the camera sit together on the robot dog's back, with the plane launched from **just above
the camera**. That placement is what makes the control simple: the camera sits at the start of the plane's
path, so if the plane flies along the camera-to-ball line, it hits the ball.

Everything below was designed in Fusion 360. The images are renders of the CAD assembly, which includes the
Lite3 model.

<p align="center"><img src="resources/Pictures/advanced-feedback-control-drone/launcher_hero_robot.png" alt="Fusion 360 render: the launcher, camera and electronics mounted on the back of the DeepRobotics Lite3" style="max-width: 460px; width: 100%;"></p>

- **Launcher:** a rubber-band catapult on a 300 mm MGN12 linear rail, tilted up 10°. The Pi releases it on
  GPIO 26, only after the plane's motor has spun up to full throttle.
- **Camera:** Pi Camera Module 3, standard lens, 1280×720 at 30–60 fps, focal length ≈ 940 px. The guidance
  maths uses only the camera's roll, so the exact mounting pitch and yaw don't need calibrating.

### How the launcher works

![Launch sequence: the cam lifts the latch, the bands pull the sled up the rail, the end stop catches the sled and the plane flies on](resources/Pictures/advanced-feedback-control-drone/launcher_launch_sequence.gif)

1. **Cocked.** The sled, with the plane on it, is pulled back to the rear of the rail. Four rubber bands
   are stretched from pegs at the front of the guide to spools on the sled. A latch hook holds a catch pin on
   the back of the sled, so the bands can't pull it forward.
2. **Release.** On the launch command the Pi drives a small JGY370 worm-gear motor. A cam on its shaft turns
   up under the hook and lifts it off the catch pin.
3. **Stroke.** The bands pull the sled along the MGN12 rail on an MGN12H carriage, a full **182 mm** stroke at
   10° up. The ball-bearing carriage keeps the plane on one straight, repeatable line, which is what the
   camera-based aiming relies on.
4. **Stop and fly.** A sleeve on the rail tip stops the carriage. The sled stops with it, and the plane carries
   on off the front at the rail's 10° angle. A return-spring finger, printed into the hook, drops the hook
   back so it is ready for the next shot.

The two GIFs are slowed down to show the motion. The real stroke is over in a fraction of a second.

![Latch close-up with the blue mount and motor hidden: the cam lifts the hook, the sled's catch pin is freed, then the spring finger drops the hook](resources/Pictures/advanced-feedback-control-drone/launcher_latch_release.gif)

![Latch parts in the cocked position: hook pivot pin, return-spring finger, cam on the motor shaft, catch pin and hook tip](resources/Pictures/advanced-feedback-control-drone/launcher_latch_detail.png)

### What it is made of

![Launcher assembly, with each part labelled](resources/Pictures/advanced-feedback-control-drone/launcher_overview.png)

| Part | What it does | Design notes |
|---|---|---|
| **Tilt bracket** | Holds the guide at the 10° launch angle | Two printed halves, cut back to triangular windows to save material. The windows have 55° sides, so they print without supports. |
| **Guide** | Carries the rail, the band pegs, the latch and the motor | No longer than 200 mm, so it fits the printer. 20 spare M3 pilot holes for last-minute add-ons. |
| **MGN12 rail + MGN12H carriage** | The straight, low-friction track for the sled | 300 mm rail. The sled uses the full length and slides past the front of the guide. |
| **Sled** | Carries the plane and the band spools | Mounted on the carriage. Its nose clears the end stopper, so only the carriage is stopped. |
| **Rubber bands + pegs** | Store the launch energy | 2 bands per side. The pegs are held by printed pins, so the number of bands and their stretch can be changed in minutes. |
| **Latch** | Holds the sled until launch | Hook, cam and catch pin, with a printed spring finger instead of a metal spring. |
| **Rail end stopper** | Stops the carriage at the end of the stroke | A sleeve over the rail tip, fixed with one M3 screw into a captive nut. |

### How it mounts on the robot

![Exploded view of the stack, from the Lite3 NUC up: spacers, tilt bracket, guide and rail, sled, plane](resources/Pictures/advanced-feedback-control-drone/launcher_exploded_stack.png)

The course staff fitted every Lite3 with a printed NUC mount that has **four M3 standoffs** on top, 105 mm
apart across the robot and 128 mm along it. The launcher uses those standoffs and nothing else, so it bolts on
and off without touching the robot:

1. **5 mm spacers** go on the four standoffs. Their 4 mm bore lets the M3 screw pass straight through.
2. The **tilt bracket's** four tabs sit on the spacers. The tab holes are **slots, ±2 mm across the robot**,
   because the standoffs on each robot are not in exactly the same place.
3. The **guide** drops onto the bracket and is held by **three quick-release pins per side**, so the whole
   launcher top (guide, rail, latch, motor, bands) lifts off in seconds.
4. The **sled** rides on the carriage, and the **plane** sits on the sled.

The same four screws also hold the electronics. The Pi/camera plate's ears sit on top of the two front tabs,
and the transmitter tray's ear clips sit on the two rear tabs. Each of those screws is just longer, and the
robot needs no new holes.

![Side view: the 10° launch line, the camera just below the rail tip, and how the parts stack on the NUC](resources/Pictures/advanced-feedback-control-drone/launcher_side_elevation.png)

### Band system

![Close-up of the band system: printed peg pins and band hooks at the front, spools on the sled at the back](resources/Pictures/advanced-feedback-control-drone/launcher_bands_detail.png)

The bands run from hook pins on two pegs at the front of the guide to spools on the sled. The bands only touch
the guide and the sled, so the band system is one module that can be swapped without touching anything else.
Three settings can be changed for each plane: how many bands, how far they stretch, and how long the stroke
is. A heavier plane gets more bands, a lighter one fewer.

### Electronics on the launcher

![Electronics on the launcher: the Pi 5 with the AI HAT+, the camera on its bracket, the USB-PD power module, the GP8413 DAC under the guide and the transmitter tray](resources/Pictures/advanced-feedback-control-drone/launcher_electronics_iso.png)

All the electronics fit in the space around the launcher, and none of it gets in the way of the sled, the bands
or the plane anywhere along the stroke. Fusion clash checks over the full 182 mm travel confirmed this.

| Board | Where it sits | How it is held | Connects to |
|---|---|---|---|
| **Camera Module 3** (Arducam case) | Centred under the rail tip, facing forward | ¼"-20 screw in a slot on a separate bracket. Brackets for 0, 5, 10, 15 and 20° swap without reprinting the plate. | Pi 5 CSI port (about 100 mm ribbon) |
| **Raspberry Pi 5 + AI HAT+** | On the robot's right side of the Pi/camera plate | M2.5 screws from below into the HAT standoffs | Camera, DAC (I²C), launcher (GPIO 26) |
| **USB-PD power module** | In a 40 mm-deep pocket tray hung under the plate | Double-sided tape on a flat floor. Both ends stay open for the ports and the fan. | Its USB-C and USB-A outputs face the Pi |
| **GP8413 I²C DAC** | On a tongue of the plate, under the guide | Two M3 screws | Pi I²C, and the remote's stick inputs |
| **RC transmitter** | Tray behind the NUC, on the rear standoffs | Zip ties through slots, plus ear clips | Its stick inputs come from the DAC, and it sends radio to the plane |

<p align="center"><img src="resources/Pictures/advanced-feedback-control-drone/launcher_electronics_top.png" alt="Top view of the electronics layout with the launcher hidden: camera at the front, Pi to the right, GP8413 DAC under the guide, transmitter at the back" style="max-width: 560px; width: 100%;"></p>

> [!NOTE]
> **Design rules for every printed part.** Each part prints **without supports**, nothing is longer than the
> 200 mm guide, and parts join with **pins wherever possible**, so any single part can be reprinted and
> swapped overnight. The camera angle, the band set-up and the electronics trays are all separate parts for
> the same reason.

### As built

The printed parts, the rail and the electronics, as they came off the bench and went onto the robot.

![The launcher, Pi 5 and camera bolted to the back of the Lite3](resources/Pictures/advanced-feedback-control-drone/photo_lite3_mounted_front.jpg)

<p align="center"><img src="resources/Pictures/advanced-feedback-control-drone/photo_launcher_top.jpg" alt="The built launcher from above: latch motor at the back, rubber bands on both sides of the rail, the Pi 5 under the rail tip and the RC remote's board wired alongside" style="max-width: 460px; width: 100%;"></p>

![The plane sitting on the sled, with the launcher on the bench](resources/Pictures/advanced-feedback-control-drone/photo_launcher_plane_loaded.jpg)

![Front view: the camera in its case just below the rail tip, with the Pi 5 and AI HAT+ behind it](resources/Pictures/advanced-feedback-control-drone/photo_launcher_front_camera.jpg)

<p align="center"><img src="resources/Pictures/advanced-feedback-control-drone/photo_electronics_bench.jpg" alt="Electronics on the bench before the launcher went on: the Pi 5 with the AI HAT+ and camera on the printed plate, the DAC board, and the RC remote's board on flying leads" style="max-width: 460px; width: 100%;"></p>

![Loading the plane onto the launcher on the Lite3](resources/Pictures/advanced-feedback-control-drone/photo_loading_plane.jpg)

### Launch tests

Phone clips of the launcher, in order: early tests from the robot and a walk around the course with the launcher on, then a launch from the robot, then launches from a chair on the bench set-up.

**Early launch from the Lite3, from the side.** An early launcher test, fired from the robot while it is lying down.

<video width="100%" controls preload="metadata" poster="resources/Pictures/advanced-feedback-control-drone/lite3_early_launch_side_poster.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/advanced-feedback-control-drone/lite3_early_launch_side.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

**Early launch from the Lite3, from above.** The same set-up seen from above: the plane is loaded and then launched.

<video width="100%" controls preload="metadata" poster="resources/Pictures/advanced-feedback-control-drone/lite3_early_launch_top_poster.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/advanced-feedback-control-drone/lite3_early_launch_top.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

**Walking with the launcher on.** The Lite3 carries the launcher and a plane around the course: across the floor, through the wooden pen and onto the ramp.

<video width="100%" controls preload="metadata" poster="resources/Pictures/advanced-feedback-control-drone/lite3_course_walk_poster.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/advanced-feedback-control-drone/lite3_course_walk.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

**From the Lite3, 22 Nov.** A launch from the robot's back, filmed on a phone before any guidance existed. There is no balloon and no steering yet; footage from this session trained the first detector (v1).

<video width="100%" controls preload="metadata" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/advanced-feedback-control-drone/lite3_launch_phone.mp4#t=0.1" type="video/mp4">
  Your browser does not support the video tag.
</video>

**From a chair, close up.** The launcher fires and the phone follows the plane down the hall towards the balloon.

<video width="100%" controls preload="metadata" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/advanced-feedback-control-drone/bench_launch_closeup.mp4#t=0.1" type="video/mp4">
  Your browser does not support the video tag.
</video>

**From a chair, wide.** The same set-up seen from the side, with the laptop used to run the launch.

<video width="100%" controls preload="metadata" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/advanced-feedback-control-drone/bench_launch_wide.mp4#t=0.1" type="video/mp4">
  Your browser does not support the video tag.
</video>

## Electronics and wiring

The Pi "presses" the remote's two sticks with a **GP8413 DAC wired in place of the stick potentiometers**.
Only each pot's wiper pad goes to the DAC, so the remote reads a DAC voltage exactly as it would read a
thumb on the stick.

```mermaid
graph LR
  CAM["Pi Camera<br/>Module 3"] -->|CSI| PI["Raspberry Pi 5"]
  PI <-->|PCIe| H["Hailo-8<br/>AI HAT+"]
  PI -->|"I²C 0x58<br/>pin 3 SDA, pin 5 SCL"| DAC["GP8413<br/>DAC"]
  DAC -->|"VOUT0 steer"| RC["RC remote<br/>(pot wiper pads)"]
  DAC -->|"VOUT1 throttle"| RC
  PI -->|"5 V / GND"| RC
  RC -.->|radio| P["Paper plane"]
  PI -->|"GPIO 26, pin 37"| L["Launcher"]
```

| Signal | Pi pin | Goes to | Values |
|---|---|---|---|
| I²C SDA / SCL | 3 / 5 (GPIO 2 / 3) | GP8413 DAC, address 0x58 | 15-bit code, capped at 3.3 V |
| DAC VOUT0 | | Remote steer pot wiper | 0.5 V full left, **1.65 V centre (rest)**, 2.8 V full right |
| DAC VOUT1 | | Remote throttle pot wiper | **3.3 V zero (safe)**, 1.2 V cruise, 0 V full |
| 5 V / GND | 5 V and GND pins | Remote B+ / B− | the remote's board regulates to 3.3 V |
| GPIO 26 | 37 | Launcher release | high = launch |

**Safety by default:** the DAC never writes above 3.3 V, steering rests at centre, and every way the program
can end (normal end, Ctrl-C, error, SSH drop) writes zero throttle. Bench work is done with the propeller off.

## The real challenges

Picking a white plane in a white hall made the hard part of this project **seeing**, not steering. Each of these
came up in testing, and each changed the design:

| Challenge | What I found | What I did |
|---|---|---|
| **White on white** | A generic detector (YOLO-World) found the plane in **1 of 16** frames. My first YOLO, trained on phone video, found the ball but **never** the plane in flight on the Pi camera. | Track the plane by **motion**, and use YOLO only as a second opinion. |
| **The plane is only visible briefly** | From the dog, the plane is sharp for only **~0.1–0.3 s**, 0.7–1.4 m away, and then it leaves the bottom of the picture. | Steer only in a short window right after launch. |
| **The launch shakes and nudges the camera** | The kick shakes the picture for 0.1–0.3 s and can leave the camera pointing slightly differently. | Time everything from the detected kick, and only accept pixels that are new **and** moving. |
| **Motor vibration in daylight** | At full throttle, 3–10 % of the picture "changes", which opened the window early and sent taps at clutter. | The kick must be 2 strong frames (≥ 12 % of the picture, ≥ 14 of 16 cells) within 0.12 s. |
| **Clutter that moves** | People, the ceiling fan, lights flickering at 100 Hz, the plane's reflection on the shiny floor. | Boxes must be plane-sized, near the ball's height, close to the last box, and **shrinking** (the plane flies away). Exposure is locked to whole 10 ms mains periods. |
| **Daylight vs night** | In daylight the white ball against the bright cream wall scored only **0.1–0.5**, and aiming failed on 4 of 5 runs. | Aim on weak detections only if the same box returns in 10 of 90 frames. Then retrain on Pi-camera footage with lighting copies of every frame (v2, then v4: aims on 5 of 5). |
| **No gyro in the plane** | After a tap the plane banks, turns and **levels out by itself**. The throttle drop at the end of the window also yaws it left. | Short taps, not a held stick, and no steering on what happens after the window. |
| **Distance** | One camera can't tell how far away the plane is (next section). | Steer on the **angle** only, which needs no distance. |

## Why steer only in the first second

> [!IMPORTANT]
> **You can't control what you can't observe.** The whole controller is designed around that rule.

![Arena layout, top and side view: launch kick, the 1 s steering window from 0.7 to 5.2 m, still seen but not used to about 7 m, then blind straight flight to the balloon 15 m away](resources/Pictures/advanced-feedback-control-drone/arena_layout.png)

The dog stands at one end of the hall with the camera and launcher on its back. The balloon is about **15–17 m**
away, centred about 2 m up. At about 4.5 m/s the plane needs 3.5–4 s to get there, but the camera can only follow
it for the first part of that:

- **0–0.7 m: the launch kick.** The camera shakes, and the plane appears big and blurred at the top of the picture.
- **0.7–5.2 m: the steering window** (kick + 0.2 s to kick + 1.2 s). The plane is large and close, and its
  direction is measured well. This is where all the taps happen.
- **5.2 m to about 7 m: still seen, not used.** The plane shrinks to about 40 px. Measurements still come in,
  but a correction made now would barely move the impact point (see *An early tap is worth more* below).
- **Beyond about 7 m: blind.** A plain white plane, 20–30 px wide against white walls and lights, can't be
  measured. The plane flies straight on its own.

**Why not keep steering further out?** Mainly because **one camera can't gauge distance**. The plane's direction
comes from where it is in the image, and it stays accurate. Its distance can only come from how big it looks, and
that gets worse quickly as it shrinks, and whenever it banks and its wings look shorter:

![Left: the plane's wingspan in the image against distance, with where the tracker and YOLO stop and where the last measurement was on each hit. Right: the 1σ uncertainty in distance (from the size) vs sideways position (from the angle)](resources/Pictures/advanced-feedback-control-drone/range_limits.png)

- At 5 m the distance is uncertain by about **±0.8 m**, but the sideways position only by about **±0.13 m**.
- At the balloon the distance error would be about **±2.8 m**, wider than the balloon itself.

(Model: focal length 940 px, 0.30 m wingspan, ±2 px box error plus 15 % for banking, angle error 1.5°.)

The geometry also shows what the controller has to achieve. The camera sits at the launch point, so the
plane's angle from the ball, as the camera sees it, **is** its heading error. A heading error at 1 m is the
same angle at 15 m, and the balloon's radius of 1 m at 15 m allows only:

$$
|e_\psi| < \arctan\frac{1\ \text{m}}{15\ \text{m}} \approx 3.8^\circ
$$

So the guidance **must converge within a short, fixed window**: measure while the plane is observable, point it
straight at the balloon, then stop steering and let it fly straight. After that window nothing the camera sees
is trusted.

### The first attempt: an LQR, and why it couldn't work here

My first controller was a textbook state-space design: a **4-state LQR with a Kalman filter**. The state was the
plane's sideways and vertical offset from the camera-to-ball line, **in metres**, and their rates. The Riccati
equation was solved in continuous time, so the gains didn't depend on the frame rate, and a modulator turned the
continuous steering command into taps. On paper it was fully controllable and observable, and in simulation it hit
the ball **97–100 %** of the time at 30 fps or more.

It would not work on the real plane, for four reasons:

1. **It needs distance, and one camera can't measure distance well.** An offset in metres is the angle times the
   distance, and the only source of distance is how big the plane looks. That is uncertain by about ±0.8 m at 5 m
   and ±2.8 m at the balloon (figure above). The filter's state would rest on its worst measurement.
2. **It needs to see the plane for the whole flight.** The simulation assumed the plane is tracked all the way to
   the balloon. In reality it is sharp for only 0.1–0.3 s and can't be measured past about 7 m. For most of the
   flight the Kalman filter would only be predicting, with no measurements: an open-loop guess dressed up as
   feedback. The simulation itself shows how much it depends on measurements: 100 % hits at 30 fps, 53 % at
   5 fps, 7 % with no steering.
3. **Its plant model could not be measured in time.** The gains depend on how the plane's sideways motion
   responds to the stick. Those parameters needed in-flight step tests and stayed placeholders. The real plane
   also has no gyro, varies from launch to launch, and yaws left when the throttle drops.
4. **It steers late, where steering is worth least.** A continuous loop keeps correcting throughout the flight.
   But a late correction barely moves the impact point (see *An early tap is worth more*), while late
   measurements are the noisiest. In PC replays it sent 5–7 taps per flight, against at most four for the window
   design.

**What replaced it: the PD window controller on the angle alone.** The camera sits at the launch point, so the
angle *is* the heading error. That needs no distance and no plant model beyond "one tap ≈ 10°", and all the
steering happens while the plane is big and close. The LQR code is still in the project (`steer_mode: tap`) but
was **not used for any of the 12 hits**. It only ran in PC replays of the 22 Nov phone video, and in one early Pi run (24 Nov 21:17)
that recorded no video and sent no taps.
Designing for what is observable is what made the system hit.

## The PD controller

During the 1 s window, each camera frame gives the plane's angle $\theta$ from the ball. The controller is a PD
law on that angle:

$$
\hat e_\psi = \underbrace{\operatorname{median}(\theta_1,\dots,\theta_n)}_{P} + \underbrace{k_d\,\dot\theta}_{D}, \qquad
n_\text{taps} = \min\!\left(4,\ \operatorname{round}\frac{|\hat e_\psi|}{10^\circ}\right) \ \text{ if } |\hat e_\psi| > 3^\circ
$$

- **P on a median.** At least 3 measurements before acting, and the median outvotes one bad box.
- **D on drift.** $k_d = 0.1$ s, from a line fitted through the last 0.2 s. It can change *how much* to steer,
  never *which way*.
- **Taps, not a held stick.** One 30 ms tap turns the plane about **10°**, so the P gain is "one tap per 10°".
  [How a tap is made](#how-a-tap-is-made-and-why-timing-matters) explains the pulse itself and why its timing
  matters.
- **±3° deadband** and at most 4 taps. The code also blocks a tap in the opposite direction within the same
  window, so it can't chase noise. The videos show the plane turning back the other way in 5 of the 12 hits
  (twice in F051 and F054), and those turns are counted as taps the other way (see [Results](#results)).

### The PD gains in the code

The flown controller is `steer_mode: window` in `guidance/config.yaml`, implemented in `guidance/window_steer.py`.
These are its PD settings:

| Setting | Value | Role |
|---|---|---|
| `deg_per_tap` | **10°** | **P gain.** One tap per 10° of heading error: $K_p = 1/10$ tap per degree |
| `kd_s` | **0.1 s** | **D gain.** Adds 0.1 s × the drift rate (°/s) to the error |
| `deadband_deg` | 3° | No tap inside ±3°. The 2 m ball spans about ±3.8° at 15 m |
| `d_span_s` | 0.2 s | The drift rate is a straight-line fit through the last 0.2 s of measurements |
| `rate_max_dps` | 60°/s | Cap on the drift rate the D term may use |
| `max_taps` | 4 | Most taps in one steering window |
| `min_meas` | 3 | Clean frames needed before the first tap |

**What each term does:**

- **P: where the plane is pointing.** The error is the **median** of the plane's angles from the ball, because a
  single frame can be off by about ±4° (blur, a clipped box). $K_p$ sets how hard the plane is turned for a given
  error.
- **D: where it is heading next.** $\hat e = e + 0.1\,\text{s} \times \text{rate}$ is the error extrapolated
  0.1 s ahead, so a plane drifting further off is corrected earlier. Both 24 Nov night flights drifted left at
  about 10°/s while they could be seen.
- **The safety clamp.** If the D term would flip the sign of the error, $\hat e$ is set to 0. D can change how
  much the plane is steered, never which way.

**How the two gains were tuned, from the comments in `config.yaml`:**

- **P: 4.5° → 10° per tap**, after the 23:28 flight (F017). The controller assumed a tap turned the plane 4.5°, so
  it sent two taps for 9° left, and the plane ended up well right of the ball. A tap really turns it about 10°.
  So $K_p$ went from 1/4.5 to 1/10 tap per degree. The next flight, F018, was the first hit.
- **D: 0.2 s → 0.1 s**, also from the 23:28 flight. At 0.2 s, the early drift while the plane was still dropping
  close to the camera inflated the error, which added a tap and caused an overshoot.

**An example where D changes the decision:** the plane is 4° **right** of the ball and drifting further right at
15°/s.

- **P only:** 4° is outside the deadband but less than half a tap (5°), so there is **no tap**.
- **With D:** $\hat e = 4 + 0.1 \times 15 = 5.5°$, at least half a tap, so the controller sends **one left tap**.

(The first-attempt LQR also had PD structure: its gain matrix reads as steer = −2.0·$s_x$ − 1.03·$v_x$ on the
sideways offset in metres and its rate. It runs only in `steer_mode: tap`, which was not flown.)

### How P and D set the number and timing of the taps

**P and D never change how long a tap is.** Every tap is the same 30 ms pulse. What P and D decide is **how many**
taps are sent and **when**. This is the rule in `window_steer.py`, run on every camera frame inside the window:

1. **P: where the plane is pointing.** $e$ is the median of *all* the plane angles accepted since the window
   opened. Nothing happens until there are at least 3.
2. **D: where it is drifting.** The drift rate is the slope of a straight line fitted through the angles of the
   last 0.2 s (at least 3 of them, spanning at least 30 ms), capped at ±60°/s. The corrected error is
   $\hat e = e + 0.1\,\text{s} \times \text{rate}$, so D adds at most ±6°. If D would flip the sign of $e$,
   $\hat e$ is set to 0.
3. **Subtract what was already sent.** Each tap already sent counts as 10° of correction:
   $\text{owed} = -\hat e - 10^\circ \times \text{taps sent}$.
4. **Tap only if all of these hold:**
   - what is left, $|\hat e + 10^\circ \times \text{taps}|$, is outside the ±3° deadband;
   - what is owed is at least half a tap, 5°;
   - fewer than 4 taps have gone out;
   - it isn't the opposite direction to earlier taps;
   - the previous tap is finished: 30 ms pulse plus 70 ms at centre.
5. **Send** one 30 ms pulse towards the ball on its own timer, then the stick returns to 1.65 V.

What that means for the taps:

- **Duration and hold are fixed settings, not PD outputs.** In the code the pulse length (`tap_s`, 30 ms) and
  the centred hold after it (`gap_s`, 70 ms) are constants in `config.yaml`. Neither the P term nor the D term
  changes them. I tuned both by hand from flights: the tap was 50 ms before, the hold 150 ms. The gain lives in
  the *count*, not the length: the 10° per tap was measured for 30 ms pulses only. A pulse whose length changed
  with the error would turn the plane by amounts that were never measured.
- **Count:** about $|\hat e| / 10^\circ$, rounded. 5–15° gives one tap, 15–25° two, up to four.
- **When the first tap comes:** on the first frame with 3 clean measurements, about 0.1–0.2 s into the window,
  if $\hat e$ is already past the thresholds. If not, the check repeats on every frame until the window closes.
  A tap can come later, when more measurements move the median or the drift builds up.
- **Spacing:** the taps of one correction go out back to back, one per cycle. The earliest is 100 ms apart, in
  practice the next frame after that (about 117 ms at 60 fps). A two-tap correction is done in about 0.12 s, four
  taps in about 0.35 s.
- **What D does to timing and count:**
  - drifting **further off** makes $\hat e$ bigger, so a tap comes **earlier**, before the median alone gets
    there, or one **extra** tap is added;
  - drifting **back** towards the ball makes $\hat e$ smaller, so there are **fewer or later** taps, or none,
    but never a wrong-way tap;
  - because D is capped at ±6°, it changes the count by one tap at most.
- **Why the two terms work together:** P, on a median of the whole window, reacts slowly but outvotes bad boxes.
  D, on only the last 0.2 s, reacts fast. P decides the bulk of the correction; D is the early warning.

Worked examples (− = plane left of the ball, so the taps are to the right):

| Median $e$ (P) | Drift | D term | $\hat e$ | Taps |
|---|---|---|---|---|
| −4° | none | 0° | −4° | **none**: owes less than half a tap |
| −4° | −20°/s (drifting further left) | −2° | −6° | **1 R**: D makes it tap |
| −8° | none | 0° | −8° | **1 R** |
| −8° | +40°/s (drifting back) | +4° | −4° | **none**: D holds it off |
| −12° | none | 0° | −12° | **1 R** |
| −12° | −40°/s (drifting further left) | −4° | −16° | **2 R**: D adds a tap |
| −2° | +60°/s | would flip the sign | 0° | **none**: D may not reverse P |

The 10° per tap is booked the moment a tap is sent, not when the turn shows. The turn appears in the video only
about 0.25 s later, so the next few measurements still show the old heading. Counting taps as delivered stops the
controller from sending the same correction twice.

The angle $\theta$ comes from the plane's box, found as explained in the next section.

## How the plane is traced (not by YOLO)

A neural network can't be relied on to find a small, plain white paper plane in every frame. My own YOLO is
excellent on the ball, but the plane is its weak class far away, and an early version never saw it in flight at
all. So the plane is traced by **motion**, using what the system already knows: **when** the plane is launched
(the Pi fires the launcher) and **where** it enters the picture (from just above the camera).

![Tracing the plane on a real flight (F018): the reference frame from before launch, the current frame, the pixels that are new, the pixels that are moving, and only the plane left where both are true](resources/Pictures/advanced-feedback-control-drone/tracker_steps.jpg)

1. **Reference.** Keep a frame from just before launch.
2. **New and moving.** A pixel counts as plane only if it differs from **both** the reference (something new is
   there) and the previous frame (it is moving). In the example the launch kick has nudged the camera, so almost
   the whole hall differs from the reference (3a). Only the plane is also moving (3b), and the AND leaves just the
   plane (4). It also removes the "ghost" at the plane's old position.
3. **Start where the plane enters.** The track starts with a plane-sized blob (30–300 px) at the top of the picture
   after the launch. After that, only blobs inside a gate around the predicted position count, so people walking
   elsewhere are ignored.
4. **Clean up.** Pieces of the close plane that split at the fuselage are merged. Lights that flicker by themselves
   are learned while waiting and masked out.
5. **Check every box.** It must be plane-sized, near the ball's height, close to the last box and **shrinking**
   (the plane flies away; walls and people don't).

It runs on the Pi's CPU in a few milliseconds per frame. YOLO runs on the Hailo in its own thread (~10–13 ms) and
never makes the loop wait. In the window, a YOLO plane box is used only when it scores at least 0.5. Tested on
recorded flights, the default tracker hit **98 %** of 239 hand-checked plane positions with 4 wrong boxes. Variants
that sounded better did worse: colour difference 69 %, a lower threshold 86 % with 20 wrong boxes, because they
locked onto the floor reflection or a flickering red tablecloth.

## How a tap is made, and why timing matters

The controller's only output is a **tap**: a short, full-deflection pulse on the steering stick. Why taps,
and not a held stick or a continuous command?

- **The plane steadies itself.** It has no gyro or stabiliser, but after a short pulse it banks, turns and **levels
  out by itself** with the stick centred. A tap therefore gives a fixed heading change, and no counter-command is
  needed to stop the turn.
- **A tap has one measured effect.** A fixed 30 ms pulse gave a turn of about **10°** in flight, and that one
  number is the controller's whole plant model. A held stick, or pulses of varying length, would have needed
  their effect measured at every length; that was never done.
- **Few, large corrections suit a short window.** With only about 1 s of good measurements, a handful of discrete
  corrections, each with a known effect, can be finished and checked inside the window. On the 12 hits that took
  **27 taps in total, never more than four in a flight**.

![Tap timing: a whole flight, one tap up close, and why a late tap corrects less](resources/Pictures/advanced-feedback-control-drone/tap_timing.png)

### How one tap is formed

1. **Decide.** The PD law decides whether a tap is due and which way, as described in
   [How P and D set the number and timing of the taps](#how-p-and-d-set-the-number-and-timing-of-the-taps).
   Plane left of the ball means a right tap.
2. **Deflect the stick.** The Pi writes VOUT0 of the GP8413 DAC over I²C: **2.8 V for right, 0.5 V for left**.
   VOUT0 is wired where the remote's steering potentiometer used to be, so the remote sees the stick pushed fully
   to one side.
3. **Release after exactly 30 ms.** A separate timer thread, not the camera loop, sets VOUT0 back to the
   **1.65 V centre** after 30 ms. A lock stops the flight loop from overwriting the stick during a pulse, so a
   tap is never cut short or stretched.
4. **Hold centre.** The stick stays centred for at least **70 ms** so the plane can level out. The earliest next
   tap is **117 ms** after the first (30 ms pulse + 70 ms gap + one loop).
5. **The plane responds.** The remote transmits the pulse, and the plane rolls, changes heading by about 10°, and
   levels out by itself.

### Why timing matters

- **Every tap must be the same length.** The 10° per tap was measured for 30 ms pulses only; how the turn
  changes with a longer or shorter pulse was never measured. In early tests the tap was timed by camera frames,
  so its length depended on the frame rate: a "30 ms" tap really lasted **67 ms** at 60 fps. Giving the pulse its
  own timer fixed the length: measured pulses are 30–32 ms.
- **The window is only 1 s, and every delay uses it up.** The window runs from launch kick + 0.2 s to
  kick + 1.2 s. Collecting 3 measurements takes about 0.1–0.2 s. From the frame that triggers a tap to the turn
  showing in the video takes **0.25 s** (0.13–0.30 s). An estimated **35 ms** of that is inside the Pi, before
  the DAC write (camera readout and ISP, plus a ~6 ms loop); the rest, about 0.215 s, is the radio, the roll and
  the heading change. YOLO runs in its own thread on the newest frame only, so the
  flight loop never waits for it, and every decision uses camera timestamps rather than frame counts. This is
  also why the Pi draws no boxes and keeps logging light during a flight (see the disclaimer under
  [Sample flights](#sample-flights)).
- **An early tap is worth more.** A heading change $\Delta\psi$ made when $d$ metres are left to the balloon
  shifts the plane sideways at the balloon by about

  $$\Delta y \approx d\,\sin\Delta\psi$$

  At about 4.5 m/s, a 10° tap at kick + 0.55 s moves the impact point **~2.2 m**. The same tap at kick + 2.5 s
  moves it only **~0.7 m**, which is less than the balloon's 1 m half-width. By then the plane can't be observed
  anyway. So all the correction is packed into the first second.
- **The clock must start at the right moment.** The window is timed from the **launch kick**, detected as a
  burst of camera shake: at least 12 % of the picture changing in 14 of 16 image cells, in two frames within
  0.12 s. With a looser threshold, motor vibration in daylight opened the window early, and taps were sent at
  clutter instead of the plane.

## Closed-loop performance: does the error converge?

Two kinds of evidence: what the camera measured on the 12 real hits, and a model of the exact control law.

![Measured error convergence on the 12 hits, and a closed-loop model of the PD tap law](resources/Pictures/advanced-feedback-control-drone/control_convergence.png)

### Measured on the 12 hits (top row)

The plane's angle from the ball line was measured from each hit video with the v4 detector. No flight log was
used.

- **Most flights start well off target.** 10 of the 12 start more than 3° off, and 9 start outside the
  balloon's ±4.3°. The worst start 13–16° left. Without steering, those would miss.
- **The error converges.** The median error across flights is **8–11°** in the first half of the window. It
  briefly gets *worse* around kick + 0.8 s: the plane keeps drifting until the taps take effect about 0.25 s
  later. After that it falls to about **4.5°** by kick + 1.2 s, the end of the window.
- **The impact is the final measurement.** After about 2 s the plane is too small and white to measure. The
  hit itself shows where the error ended: inside the balloon on all 12 flights.
- **Limits of the measurement.** These are angles seen from the dog at a few metres, not the final miss. Two
  flights still read 5–9° at 1.6 s and hit anyway. A white plane's box is noisy, so a single trace isn't exact.
  The trend across 12 flights is the evidence.

### Model of the control law (bottom row)

A kinematic simulation runs the **same window law** as the Pi:
- median P term, $k_d = 0.1$ s, ±3° deadband;
- 10° per tap, at most 4 taps, never a reverse tap;
- measurements at 60 fps with 1.5° noise.

The plane model is simple and uses the measured numbers. It flies at 4.5 m/s, and a tap turns it 10° with
about **0.25 s** of lag before the turn shows. The plotted quantity is the **predicted miss**, $y + d\tan\psi$, where $y$ is
the plane's sideways offset, $d$ the distance left and $\psi$ its heading. It says where the plane would cross
the balloon if it flew straight from now. That is the standard guidance error
(zero-effort miss).

- **Settling.** The predicted miss converges within about **0.5 s** of the first measurement. Then it stays
  constant, because the plane flies straight. With no control, a 10° start misses by 2.6 m.
- **Hit rate.** Across initial errors of ±20°, the model hits the balloon **79 %** of the time with the PD taps,
  against **17 %** without control (only starts within ±3° hit).

  <p align="center"><img src="resources/Pictures/advanced-feedback-control-drone/hit_rate.png" alt="Bar chart of the model's hit rate across initial errors of ±20°: 79 % with the PD taps, 17 % with no control" style="max-width: 460px; width: 100%;"></p>

- **The cost of whole taps.** The saw-tooth in the bottom-right panel of the convergence figure is quantisation. The actuator only gives whole
  10° steps, so an error just past half a tap (around 4–5° or 13–15°) can leave up to 5° uncorrected. Beyond
  ±20°, four taps aren't enough.
- **The D term on the first frames.** Near 0°, the average result stays inside the balloon. But a drift rate
  fitted through the first 3 noisy frames sometimes adds an unneeded tap (the shaded spread). Requiring a longer
  fit span before using D would remove it. It's the next change I would make.

## Training the plane and ball detector

One **YOLOv8n** network (640×640, two classes: `plane` and `ball`), compiled to **INT8 for the Hailo-8**,
runs in ~10–13 ms per frame. Off-the-shelf models couldn't do this job: YOLO-World found the white plane in 1 of
16 frames.

### Three rounds, each fixing the last field test's failure

| Version | Data | Training | What it fixed |
|---|---|---|---|
| **v1** | Phone video of test throws (239 plane boxes) + 1,672 white-ball lab frames → 4,082 images | From COCO weights, **60 epochs** | First working model |
| **v2** | + Pi-camera flights, day and night → 3,757 train / 767 val | Fine-tuned from v1, **40 epochs** | v1 scored the ball only 0.1–0.5 on the Pi camera in daylight |
| **v4** (flown) | + Pi launch clips, morning light, hard negatives → **12,895 train / 843 val** | Fine-tuned from v2, early stop after **26 epochs** (~1 h on an RTX 2050) | False "planes" on lights and clothing |

**The v4 training set** came from 5,088 frames:

| Source | Frames | Plane boxes | Ball boxes |
|---|---|---|---|
| Pi-camera launch clips, night (incl. hard negatives) | 1,112 | 39 | 1,107 |
| Pi-camera flight videos, night | 733 | 60 | 730 |
| Pi-camera flight videos, day | 618 | 4 | 617 |
| Pi-camera ball videos, day and morning | 1,099 | 0 | 1,099 |
| Phone video of test throws | 206 | 206 | 0 |
| White-ball lab dataset | 1,320 | 0 | 1,137 |
| **Total** | **5,088** | **309** | **4,690** |

How it was trained:

- **Labels made by the system, checked by eye.** Plane boxes come from the motion tracker at a known launch time
  and place. Ball boxes come from the previous model, kept only where the *same* box (IoU ≥ 0.5) returns in many
  neighbouring frames, which a static ball does and a false detection doesn't. Every plane frame was checked by eye.
- **When in doubt, leave it out.** A frame that might show an unlabelled plane would teach "this is background",
  so doubtful frames near a launch were dropped.
- **Hard negatives.** Frames where an earlier model saw a "plane" that wasn't one (ceiling lights, white shorts,
  a T-shirt print) were added with only the ball labelled.
- **Lighting copies to inflate the data.** The hall goes from warm night light to bright skylight, and there was
  little real footage of the plane. So each frame was **duplicated and re-lit** (`augment_lighting.py`), with a
  random mix of exposure (gamma 0.5–2.0), contrast, warm or cool colour temperature, saturation, a window-light
  gradient, sensor noise, motion or defocus blur and JPEG compression. Plane frames got 6 copies in v1, and every
  new frame got 5 in v4. Only pixels change, so the boxes stay exact. On top of that, Ultralytics' online mosaic,
  scale, rotation and HSV augmentation changes every image again each epoch.

![Each frame gets five lighting copies](resources/Pictures/advanced-feedback-control-drone/augment_copies.jpg)

**How much training, on what.** Starting from YOLOv8n weights pretrained by Ultralytics on COCO (about 59 million
images seen), I fine-tuned the detector on my 5,088 frames. All of my training ran on this laptop's **RTX 2050**
(4 GB):

| Run | Training images | Epochs | Images seen | GPU time |
|---|---|---|---|---|
| v1 | 4,082 | 60 | ~245,000 | 0.75 h |
| v2 | 3,757 | 40 | ~150,000 | 0.47 h |
| v4 | 12,895 | 26 (early stop) | ~335,000 | 1.03 h |
| **Total** | | | **~730,000** | **~2.25 h** |

Each "image seen" is a different random variant (mosaic, scale and colour), so the network never sees the same
picture twice. Every one of them goes back to **5,088 real frames**.

### From PyTorch to the Hailo-8 (.hef)

The Pi's CPU would need 100+ ms per YOLO frame, far too slow for a 60 fps loop. The **Hailo-8 AI HAT+** (26 TOPS)
runs it in ~10–13 ms, but only as a compiled `.hef` file. Like the rest of the code, the conversion scripts were
written and run with Claude Code:

1. **Export** the trained YOLOv8n from PyTorch to **ONNX** (Ultralytics, 640×640).
2. **Parse** it with the Hailo Dataflow Compiler 3.33 and Model Zoo 2.17 (`hailomz compile yolov8n --hw-arch
   hailo8 --classes 2`). The ONNX comes from a newer Ultralytics release than the Model Zoo expects, so the six
   detection-head convolutions are named explicitly as end nodes.
3. **Quantise to INT8** using about **520 letterboxed calibration frames**: training frames by day and night,
   morning-ball frames and Pi plane frames. Letterboxing
   matters: squashing the 16:9 frame into 640×640 had dropped the ball's score from ~0.8 to ~0.5.
4. **Compile** to a single-context `.hef` (4.5 MB) with non-maximum suppression on the chip.
5. **Check and deploy.** Compare the quantised model with the PC model on the same frames, copy it to the Pi and
   verify the md5. The Hailo and PC scores match.

### How I checked it was right

- **Held-out flights, not held-out frames.** Validation uses whole clips and flights the model never saw.
  Neighbouring frames of a training video are near-duplicates and would flatter the score.
- **Metrics on the held-out set** (precision / recall / mAP50): ball **1.00 / 1.00 / 0.99**,
  plane **1.00 / 0.92 / 0.98**.
- **On real Pi videos:** v4 finds the ball in **100 %** of daylight frames (v1: 20–44 %), and aims correctly on
  **5 of 5** daylight runs where v1 had failed. False "planes" on the daylight stream dropped from 37 to 0.
- **By eye:** label sheets across day and night, and the annotated flight videos below.

![Ground-truth labels across day and night footage](resources/Pictures/advanced-feedback-control-drone/labels_sheet.jpg)

![YOLOv8n v4 training curves](resources/Pictures/advanced-feedback-control-drone/v4_training_curves.png)

**How to read the v4 training curves:**

- **Top row: the training pictures.** The mistakes on the pictures the model learns from keep falling, so it keeps
  getting better at the practice material.
- **Bottom row and right-hand panels: footage held back for testing.** Here the scores were already high at the
  first round (about 95 % precision and mAP50) and stayed level, without improving.
- **Why:** v4 continued from v2, which was already good, so there was little left to gain. Training stopped
  automatically after 25 rounds without beating round 1, and kept the round-1 version. That is the model that
  flew.
- **The wobble:** the test footage is a single night clip, so a few hard frames move the scores a lot.
- **Combined scores:** these curves count plane and ball together. The per-object figures above (ball 0.99,
  plane 0.98) come from a separate evaluation run.

## Sample flights

Each video is the Pi's own camera, annotated afterwards on a PC. It shows the YOLO boxes, the tracked plane, the
target line, and the throttle and steering voltages. The steering window and impact play at 0.25× speed.

> [!IMPORTANT]
> **Disclaimer: the overlays and taps are reconstructed, not recorded.** During a flight the Pi only did what the
> control loop needed: detect, track and steer. I did not draw bounding boxes or log the exact taps on the Pi,
> because the extra work would saturate its compute and risk a late or missed tap, which is a failure of the
> control itself. So the boxes, tracks and overlays in every video were drawn afterwards.
>
> **The video is the source of truth for the taps.** Each tap shown is read from a heading change seen in the
> video: one 30 ms tap per 10° of turn (the code's tap length and gain), sent 0.215 s before the turn starts (the
> measured delay to the turn). The flight logs are not used. So the count and direction come from what the plane
> visibly did, and the timing is accurate to a few tens of milliseconds, but these are not the exact commands the
> Pi sent.

**Night, one tap.** The plane starts left of the ball. The video shows one right tap at +0.32 s: the plane turns
about 8° right between +0.53 and +0.77 s, then flies straight and hits at +3.95 s.

<video width="100%" controls preload="metadata" poster="resources/Pictures/advanced-feedback-control-drone/night_F018_strip.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/advanced-feedback-control-drone/night_F018_hit.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

**Day, the largest correction.** The plane starts well left of the ball. The video shows four right taps, the
maximum, from +0.42 to +0.72 s. The plane swings right between +0.63 and +1.17 s, then flies straight and hits at
+3.8 s.

<video width="100%" controls preload="metadata" poster="resources/Pictures/advanced-feedback-control-drone/day_F050_strip.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/advanced-feedback-control-drone/day_F050_hit.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

**Night, steering the other way.** The plane starts right of the ball. The video shows two **left** taps at
+0.45 and +0.55 s, turning it about 19° left. Then the plane turns about 10° back to the right, read as one right
tap at +1.12 s, near the end of the window. It hits at +4.0 s.

<video width="100%" controls preload="metadata" poster="resources/Pictures/advanced-feedback-control-drone/night_F077_strip.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/advanced-feedback-control-drone/night_F077_hit.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

## Engineering highlights

Every setting was tuned from a specific flight, not guessed:

| Setting | Value | Learned from |
|---|---|---|
| Degrees per tap | 10° | Two taps sized at 4.5° each turned the plane from 9° left to well right |
| D gain $k_d$ | 0.1 s | At 0.2, early drift added a tap and caused an overshoot |
| Min. measurements | 3 | With 2, the median of a good and a bad box gave a wrong-way tap |
| Launch detection | 2 strongly changed frames | In daylight, motor vibration alone opened the window too early |
| Boxes must shrink | ≥ 4 % per 0.1 s | Static edges and people by the doors caused false taps |
| Cruise throttle | 1.2 V | At 1.5 V the plane sank under the ball |

- **Logging kept off the control path.** The Pi saves the raw video and nothing heavy during flight. Boxes,
  overlays and taps are rebuilt afterwards on a PC, so recording never competes with the control loop for compute.
- **Replayable.** A recorded flight can be replayed through the same flight code on a PC with a simulated DAC.

## The journey: how it got to 12 hits

| Date (Nov 2026) | What happened |
|---|---|
| **22** | Launches from the dog, filmed on a phone. A 7-minute phone video of hand throws gives 5 plane flights to train **YOLO v1**. I design the **LQR + Kalman** guidance and the frame-difference tracker, and test both in simulation and on PC replays. |
| **23–24** | The remote won't respond to the DAC: the throttle input turns out to be **floating**, and it is rewired. The model is compiled to `.hef` and runs on the Hailo. On the Pi camera, v1 finds the ball (98 % of frames) but **never the plane in flight**, so the tracker leads. |
| **24, evening** | The first Pi-camera launches show the plane is visible for only **0.1–0.3 s**. The LQR needs the plane tracked all the way, so I drop it and rewrite the guidance as **window steering** (see [why the LQR couldn't work](#the-first-attempt-an-lqr-and-why-it-couldnt-work-here)). |
| **24, night** | First guided flights. Three misses in 15 minutes each fix one setting (below). **First hit at 23:36 (F018)**, then 4 more that night. |
| **25, day** | Daylight breaks things: the ball scores only 0.1–0.5, and motor vibration opens the window early. Same-day fixes: a robust aim (weak ball detections count only if the same box returns in 10 of 90 frames), a stricter kick detector, and the "boxes must shrink" rule. **4 daylight hits**, still on v1. That afternoon the day's footage trains **YOLO v2**. |
| **26** | **YOLO v4**: more Pi launches, morning light, hard negatives. The final venue has a **blue** balloon that the model was never trained on, and it still aims on it. |
| **26–27, night** | 3 more hits at the final venue (F077, F093, F105). |
| **29** | Every recorded flight judged by eye, and the taps reconstructed from the video. |

The hits came from a lot of flights that didn't hit. **66 launches** were recorded between 24 and 27 Nov:

- **12 hit the balloon.**
- **17 are seen missing it.**
- **37 can't be judged** from the video: the recording stopped too early, or the plane flew straight at the
  balloon and was too small to see.

That is 18 % of all launches, or 41 % of the launches that could be judged. Most of the settings in the table above
came from a specific miss. The clips below show four of them, in order.

> [!NOTE]
> These past flights are shown **video only**: the Pi's camera with YOLO boxes drawn afterwards. They have no taps
> reconstructed from the video, so no taps or throttle are drawn. The fix after each flight is the change recorded in
> the controller's config.

**24 Nov 23:15, F014: passes right of the balloon.** The controller acted on only 2 measurements. When one of them
was a bad box, their median (the average of a good and a bad box) pointed the wrong way. **Fix:** at least 3
measurements before any tap, and a box only counts if it is close to the previous one.

<video width="100%" controls preload="metadata" poster="resources/Pictures/advanced-feedback-control-drone/miss_F014_poster.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/advanced-feedback-control-drone/miss_F014.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

**24 Nov 23:23, F016: passes left.** In the video the plane climbs high and far to the left of the ball, about 19°
off. The tracker's search area was too narrow and too low, so it rejected every box, and 2 taps of 4.5° could never
correct 19°. **Fix:** a wider search band (300 → 500 px) and height limit (12° → 35°), and up to 4 taps.

<video width="100%" controls preload="metadata" poster="resources/Pictures/advanced-feedback-control-drone/miss_F016_poster.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/advanced-feedback-control-drone/miss_F016.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

**24 Nov 23:28, F017: over-turns and passes right.** The plane starts left. After the correction it ends up well
right of the ball. A 30 ms tap turns the plane much more than the 4.5° the controller assumed. **Fix:** 10° per tap,
and a smaller D gain (0.2 → 0.1 s). **The first hit, F018, came 8 minutes later.**

<video width="100%" controls preload="metadata" poster="resources/Pictures/advanced-feedback-control-drone/miss_F017_poster.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/advanced-feedback-control-drone/miss_F017.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

**27 Nov 00:21, F090: flies under the balloon.** The heading is right, but the plane sinks and passes low, between
the stand's legs. **Fix:** more cruise throttle after the window (VOUT1 1.5 V → 1.2 V).

<video width="100%" controls preload="metadata" poster="resources/Pictures/advanced-feedback-control-drone/miss_F090_poster.jpg" style="border-radius: 8px; margin: 1.5rem 0; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
  <source src="resources/Videos/advanced-feedback-control-drone/miss_F090.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

## Results

| | |
|---|---|
| **Balloon hits** | **12** (8 at night, 4 in daylight) |
| Launches recorded | 66: 12 hits, 17 seen missing, 37 can't be judged (see [The journey](#the-journey-how-it-got-to-12-hits)) |
| Time from launch to impact | 3.5–4 s |
| Ball detection, held-out data | precision 1.00, recall 1.00, mAP50 0.99 |
| Plane detection, held-out data | precision 1.00, recall 0.92, mAP50 0.98 |

**Taps on each hit, read from the video.** R = right tap, L = left tap, in order. The times are seconds after the
launch kick.

| Hit | Light | Taps | Tap times (s) | Impact (s) |
|---|---|---|---|---|
| F018 | night | R | 0.32 | 3.95 |
| F020 | night | L | 0.92 | 3.5 |
| F022 | night | R R | 0.28, 0.38 | 3.9 |
| F023 | night | R R | 0.38, 0.48 | 3.5 |
| F026 | night | R, L L | 0.32; 0.85, 0.95 | 3.75 |
| F047 | day | none (no turn seen) | | 3.7 |
| F050 | day | R R R R | 0.42 to 0.72 | 3.8 |
| F051 | day | R, L, R R | 0.59; 0.92; 1.02, 1.12 | 4.0 |
| F054 | day | R R, L, R | 0.42, 0.52; 1.09; 1.19 | 3.8 |
| F077 | night | L L, R | 0.45, 0.55; 1.12 | 4.0 |
| F093 | night | L | 0.95 | 3.8 |
| F105 | night | R, L | 0.63; 1.05 | 3.8 |

- **27 taps in total**, all between kick + 0.28 s and kick + 1.19 s, inside the 1 s steering window. None come
  after it.
- Never more than four taps in one flight, and one flight needed none.
- In 5 flights the video shows the plane turning back the other way after its first correction (in F051 and F054
  it then turns back again). The current code has a no-reverse rule, so each of these is either a tap the other
  way or the plane's own correction. The video
  can't tell the two apart, and it is shown here as a tap.

The video of all 12 hits, start to end, is at the [top of the page](#all-12-hits).

## Tech stack

- **Hardware:** Raspberry Pi 5, Hailo-8 AI HAT+, Pi Camera Module 3, GP8413 I²C DAC, Deep Robotics Lite3, RC paper-plane kit
- **Software:** Python, OpenCV, Picamera2, Ultralytics YOLOv8, Hailo Dataflow Compiler, NumPy, gpiozero, smbus2
- **Design:** Fusion 360 (launcher and mount), PD tap controller (flown), state-space LQR/Kalman design and simulation (first attempt, not flown)

## What I learned

- **Make the design independent of what you can't control.** The plane could have been painted to make detection
  easy. Building around motion, angle and a measured tap gain instead means any plane that flies straight works,
  and so does a balloon of a colour the model has never seen.
- **Design the controller around the sensor, not the textbook.** The LQR worked in simulation, but the measurement
  it needed didn't exist in the real world. Measuring the one quantity that *was* observable, and acting on it
  early, beat a continuous loop on bad data.
- **Choosing the hard version teaches the most.** Keeping the plane white forced a real answer to observability
  instead of hiding it with paint.
- **Robust statistics are cheap insurance.** Acting on the median of three measurements stopped a single bad
  detection from causing a wrong-way tap.
