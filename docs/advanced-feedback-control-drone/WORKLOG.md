# Advanced Feedback Control (Drone): portfolio work log

| | |
|---|---|
| Page | `project.html?id=advanced-feedback-control-drone` |
| Branch | `add/advanced-feedback-control-drone`, nothing committed yet |
| Source project | `/home/darkmidget/grp15rpi_folder` (EPD 30.114 Advanced Feedback & Control, SUTD, Group 15) |
| Last updated | 2026-11-29 |

## Rules for this page

1. **The video is the source of truth.** Taps come only from each hit's
   `grp15rpi_folder/guidance/logs/HIT/<flight>_video_taps.csv`. That reconstruction:
   - reads a heading change seen in the video;
   - places the tap 0.215 s before the turn starts;
   - counts one 30 ms tap per 10° of turn.

   **Flight logs are never used for taps, start angles or throttle.** Where the video is silent, use the code:
   `guidance/window_steer.py`, `guidance/config.yaml` and their comments.
2. **Past (non-hit) flights are shown video only.** They have no video-tap reconstruction, so they show no taps and no
   throttle.
3. **Leave out** the Live Demo button, the "how it works" explainer video and the YOLO dataset video. Don't rebuild
   any of them.
4. **Commit only when asked**, and never commit `.claude/launch.json`.

---

## 1. Files changed

| File | Change |
|---|---|
| `src/data/projects/advanced-feedback-control-drone/spec.js` | New: card data and Quick Specs, no demo link |
| `src/data/projects/advanced-feedback-control-drone/content.md` | New: the write-up (section 2) |
| `src/data/projects/manifest.json` | Project added as the first entry |
| `resources/Pictures/advanced-feedback-control-drone/` | New: 19 images (section 3) |
| `resources/Videos/advanced-feedback-control-drone/` | New: 9 videos, about 28 MB in total; the largest is 10.8 MB |
| `docs/advanced-feedback-control-drone/` | This log, plus `scripts/` to rebuild every generated figure and video |
| `.claude/launch.json` | Local `python3` preview config. **Do not commit.** |

## 2. Page sections (`content.md`)

1. **In a nutshell**: summary, plus the cover image (alt text from the video). It covers the white unmarked plane in
   a white hall ("CV calls it unobservable, so uncontrollable; it isn't"), the design-agnostic goal, and at most 4
   taps. **No claims about other teams** (user, 29 Nov: dropped "only one of 16 teams").
2. **The problem**: the course task in three steps.
2a. **The design goal: any plane, any colour.** The brief asks "How to make it visible during flight?". The design
    needs only: flies roughly straight, a repeatable turn per tap, detectable motion.
    - Subsection **"Why a white plane, and why that makes it a control problem"**, in the user's framing: the plane
      is observable, just with fewer pixels far away; it gets harder past ~7 m; there's no point steering far out
      (a late tap moves the impact less, and the plane is hard to steer aerodynamically). So the error must converge
      before a ~1 s deadline, with delay, quantised taps and few noisy measurements. Timing is everything, which is
      why it's window control and not control all the way.
    - Plane found by motion; ball
    detector trained only on white but hits on the blue final balloon (`balloon_colours.jpg`); plane measured to
    ~7 m (4.3–8.7 m); minimal taps.
3. **My role**: the user did everything. The Fusion 360 CAD comes later.
4. **How it works**: state diagram (aim → launch → steer 1 s → straight → stop).
5. **Launcher and camera mount**: **placeholder comment for the CAD images.**
6. **Electronics and wiring**: GP8413 I²C DAC (0x58) wired in place of the remote's stick potentiometers, a pin
   table, and safety defaults.
6a. **The real challenges**: a table of each challenge, what I found, and what I did:
    - white on white (YOLO-World 1/16; v1 never saw the plane in flight);
    - the plane visible only 0.1–0.3 s;
    - the kick shakes and nudges the camera;
    - motor vibration in daylight;
    - moving clutter;
    - daylight ball 0.1–0.5;
    - no gyro and the throttle drop yaws left;
    - distance.
7. **Why steer only in the first second**:
   - `arena_layout.png`: top and side view. Kick 0–0.7 m, window 0.7–5.2 m, still seen but not used to ~7 m, blind
     to 15 m.
   - `range_limits.png`: wingspan px vs distance, and 1σ distance vs sideways error.
   - One camera can't gauge distance: ±0.8 m vs ±0.13 m at 5 m, and ±2.8 m at the balloon.
   - ±3.8° to hit.
   - The LQR needed distance in metres; window steering needs only the angle.
   - `observability_model.png` was removed as redundant (`scripts/obs_model.py` can rebuild it).
8. **The PD controller**:
   - P is the median of the window azimuths.
   - D: `kd_s` 0.1 over 0.2 s; it can't flip the sign.
   - One tap per 10°, ±3° deadband, at most 4 taps.
   - The code blocks reverse taps, but the video shows a turn back in 5 hits, and those turns are counted as taps.
8a. **How the plane is traced (not by YOLO)** (`tracker_steps.jpg`, real F018 frames at kick + 0.45 s):
    - reference → new AND moving → entry region and gate → merge pieces, mask flicker → box checks;
    - tracker eval: 98 % of 239 positions, 4 wrong boxes; colour difference 69 %, low threshold 86 %;
    - YOLO used only at conf ≥ 0.5.
9. **How a tap is made, and why timing matters** (`tap_timing.png`). It opens with why taps: the plane levels out by
   itself (no gyro), a tap is repeatable and a held stick isn't, and 27 taps over 12 hits.
   - How a tap is formed: decide → VOUT0 2.8 V (R) or 0.5 V (L) → back to the 1.65 V centre after 30 ms on its own
     timer → hold centre at least 70 ms → the turn shows about 0.25 s later.
   - The pulse length is the gain: a frame-timed tap lasted 67 ms, the timer tap 30 ms.
   - The window's delays.
   - An early tap is worth more: Δy ≈ d·sinΔψ.
   - The kick-detection clock.
10. **Closed-loop performance: does the error converge?** (`control_convergence.png`):
    - **Measured from video on the 12 hits:**
      - 10 of 12 start more than 3° off.
      - Median error 8–11° in the window, about 4.5° by kick + 1.2 s.
      - 12/12 impacts inside the balloon.
    - **Model of the code's law:**
      - The predicted miss settles in about 0.5 s.
      - Hit rate 79 % with PD vs 17 % without, across ±20°.
    - **Limits stated:**
      - Whole-tap quantisation.
      - D-term noise on the first 3 frames.
      - Noisy traces.
11. **Training the plane and ball detector**:
    - the YOLOv8n v1 → v2 → v4 tables;
    - lighting duplicates (gamma 0.5–2.0, contrast, colour temperature, saturation, window gradient, noise, blur,
      JPEG; ×6 in v1, ×5 in v4);
    - the compute table: about 730,000 images seen over 2.25 h on the RTX 2050, all from 5,088 real frames. The
      user remembered "19 million"; the logs don't support it.
    - The PyTorch → `.hef` conversion section and the Dataflow Compiler mention were removed on the user's
      instruction (1 Dec): not the user's work.
    - how it was checked.
12. **Sample flights**:
    - An IMPORTANT disclaimer: the overlays are drawn afterwards, the video is the source of truth for taps, how a
      tap is read from the video, and why the Pi neither drew boxes nor logged taps in flight (compute).
    - Three videos at 0.25×, captioned from the video:
      - **F018:** R at +0.32 s, about 8° turn, hit at +3.95 s.
      - **F050:** R R R R at +0.42 to +0.72 s, hit at +3.8 s.
      - **F077:** L L at +0.45 and +0.55 s (about 19°), then R at +1.12 s, hit at +4.0 s.
13. **Engineering highlights**: the tuning table (each setting traced to a flight), logging kept off the control path,
    and replayable runs.
14. **The journey: how it got to 12 hits**. A timeline table for 22–29 Nov:
    - the 25 Nov daylight hits flew on v1 with the robust aim; v2 was trained at 14:10 that day;
    - v4 on 26 Nov;
    - blue balloon at the final venue.

    It also has:
    - **The tally:** 66 launches, 12 hits, 17 seen missing, 37 can't be judged. That is 18 % of launches, 41 % of
      the ones that could be judged.
    - A NOTE that past flights are video only.
    - **Five videos**, each fix taken from the `config.yaml` comment for that flight:
      - 22 Nov first phone launch.
      - F014 (23:15) → at least 3 measurements before a tap, plus the box-continuity gate.
      - F016 (23:23) → wider search band and height limit, 4 taps.
      - F017 (23:28) → 10° per tap, kd 0.1. The first hit, F018, came 8 minutes later.
      - F090 (27 Nov) → cruise throttle 1.5 V → 1.2 V.
15. **Results**:
    - A summary table, including the launch tally.
    - **"Taps on each hit, read from the video"** for all 12: 27 taps, all at kick + 0.28 to 1.19 s, at most 4 per
      flight, F047 none, and 5 flights with a turn back.
    - The full 12-hit compilation video.
16. **Tech stack**
17. **What I learned**: a new first point, make the design independent of what you can't control. It credits the
    median of three, not a "never reverse" rule.

## 3. Assets and where they came from

| Asset | Source |
|---|---|
| `cover.jpg` | `grp15rpi_folder/docs/media/images/hero_233630.jpg` |
| `augment_copies.jpg`, `labels_sheet.jpg` | `grp15rpi_folder/docs/media/images/` |
| `v4_training_curves.png` | `grp15rpi_folder/training/runs/plane_ball_v4/results.png` |
| `observability_model.png` | `scripts/obs_model.py` |
| `tap_timing.png` | `scripts/tap_timing.py` |
| `control_convergence.png` | `scripts/conv_extract.py` → `conv.json` → `scripts/conv_plot.py` (numbers in `scripts/conv_stats.json`) |
| `night_F018_hit.mp4`, `day_F050_hit.mp4`, `night_F077_hit.mp4` and their `_strip.jpg` posters | `scripts/render_hq.py OUT F018 F050 F077`: the project's renderers with **taps from `_video_taps.csv`**, crf 16, 0.25× |
| `all_12_hits.mp4` | The user's `grp15rpi_folder/docs/media/hits/ALL_12_HITS.mp4`, copied unchanged (video taps) |
| `all_12_hits_poster.jpg` | A frame from `all_12_hits.mp4` |
| `miss_F014.mp4`, `miss_F016.mp4`, `miss_F017.mp4`, `miss_F090.mp4` and their `miss_*_poster.jpg` | `scripts/render_past.py OUT F014 F016 F017 F090`: the project's no-log renderer, video only, no control panel, crf 20 |
| `arena_layout.png` | `scripts/arena_layout.py OUT` |
| `range_limits.png` | `scripts/range_limits.py OUT conv.json` |
| `tracker_steps.jpg` | `scripts/tracker_steps.py OUT conv.json 0.45`: real F018 frames, the tracker's new AND moving rule (threshold 14) |
| `balloon_colours.jpg` | Frames from F018 (white balloon) and F077 (blue balloon) raw videos, side by side |
| `first_launch_phone.mp4`, `first_launch_phone_poster.jpg` | `grp15rpi_folder/training/data/raw/plane/2026-11-22_phone_campus/plane_test.mp4`, re-encoded to H.264 with audio dropped; the poster is the frame at 1 s |

### Rebuilding
Run everything with `~/venvs/ball_train/bin/python`, from `grp15rpi_folder`. The scripts need the GPU, the YOLO v4
weights and `grp15rpi_folder/tools`. `D` is the scripts folder.

```bash
D=/home/darkmidget/Documents/Portfolio/docs/advanced-feedback-control-drone/scripts
P=/home/darkmidget/Documents/Portfolio/resources/Pictures/advanced-feedback-control-drone
PY=~/venvs/ball_train/bin/python
$PY $D/obs_model.py  $P/observability_model.png
$PY $D/tap_timing.py $P/tap_timing.png
$PY $D/conv_extract.py /tmp/conv.json
$PY $D/conv_plot.py /tmp/conv.json $P/control_convergence.png /tmp/conv_stats.json
$PY $D/render_hq.py   /tmp/hq   F018 F050 F077          # then copy to resources/Videos as *_hit.mp4
$PY $D/render_past.py /tmp/past F014 F016 F017 F090     # then copy to resources/Videos as miss_*.mp4
```

## 4. Key numbers

- **Taps (code):**
  - 30 ms (`tap_s`), then `gap_s` 0.07 s, so the earliest next tap is 117 ms later.
  - Deadband 3°, at most 4 taps, 10° per tap.
  - Pi delay about 35 ms; tap to turn about 0.25 s (0.13–0.30 s).
- **Taps (video, 12 hits):**

  | F018 | F020 | F022 | F023 | F026 | F047 | F050 | F051 | F054 | F077 | F093 | F105 |
  |---|---|---|---|---|---|---|---|---|---|---|---|
  | R | L | RR | RR | R,LL | none | RRRR | R,L,RR | RR,L,R | LL,R | L | R,L |

- **Window:** kick + 0.2 s to kick + 1.2 s, with at least 3 measurements before the first decision.
- **Kick detection:** 12 % of the picture changing in 14 of 16 cells, two frames within 0.12 s.
- **Impact (s after kick):**

  | F018 | F020 | F022 | F023 | F026 | F047 | F050 | F051 | F054 | F077 | F093 | F105 |
  |---|---|---|---|---|---|---|---|---|---|---|---|
  | 3.95 | 3.5 | 3.9 | 3.5 | 3.75 | 3.7 | 3.8 | 4.0 | 3.8 | 4.0 | 3.8 | 3.8 |

- **Start error (°), measured from video in `conv_extract.py`** (− = left):

  | F018 | F020 | F022 | F023 | F026 | F047 | F050 | F051 | F054 | F077 | F093 | F105 |
  |---|---|---|---|---|---|---|---|---|---|---|---|
  | 2.5 | −12.9 | −7.1 | −12.9 | −3.1 | −6.7 | −15.0 | −15.5 | −8.2 | 6.7 | −11.2 | −0.4 |

  These come from the median of the first 3 plane boxes, which is noisy. The page uses them only in aggregate. They
  differ from the log values in `grp15rpi_folder/docs/FLIGHT_INDEX.md`, which the page doesn't use.

## 5. Known inconsistencies, on the page and in the source project

- **Reverse taps:** the code blocks them, but the video shows a turn back in F026, F051, F054, F077 and F105. The page
  counts those turns as taps and says the video can't tell an opposite tap from the plane's own correction.
- **The model still simulates the code's no-reverse rule**, and `tap_timing.png` shows the code's timing. Both are
  labelled as the code or a model.
- **The source project's docs now use video taps too** (changed on request, 29 Nov). Backups are in
  `grp15rpi_folder/archive/*.pre_video_taps.*`.
  - `tools/index_flights.py` has a new `video_taps()` helper. `FLIGHT_INDEX.md` (regenerate with
    `python3 tools/index_flights.py --md-only`) shows "Taps (video)" first. Log taps and the log's first error
    moved to the last two columns, marked "not used".
  - `INDEX.csv` evidence text: F018 no longer quotes the log angle. F017, F039 and F041 say "(log: …)" where the
    claim comes from the log.
  - `VIDEOS.md`: one table for the 12 hits with taps and turns from the video, linking `docs/media/video_taps/`.
    The how-to-read rows and the regenerate commands now use `--video-taps`.
  - Example of the gap: the log has F020 as RR from 17.6° left, but the video shows a single L at +0.92 s.
  - **Not changed:** `HOW_IT_WORKS.md` and `TRAINING.md`. HOW_IT_WORKS still says "never reversing direction"; that
    is the code's rule.

## 6. Open items

1. **Fusion 360 CAD images** for "Launcher and camera mount". The user will add them; the placeholder comment is in
   `content.md`.
2. **Commit** when asked. Leave out `.claude/launch.json`. Decide whether to commit `docs/`: GitHub Pages would serve
   it, but it holds only notes and scripts.

## 7. Local preview

- `python3 -m http.server 8011`, run from the repo root, then open
  `http://localhost:8011/project.html?id=advanced-feedback-control-drone`.
- Port 8000 is another worktree's server and shows old content. Leave it alone.
- If the page shows a stale `content.md`, add `?v=N` or hard-reload.
