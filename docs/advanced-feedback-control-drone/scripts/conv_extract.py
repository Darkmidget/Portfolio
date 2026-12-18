"""Measure the plane's angle from the ball line in all 12 HIT videos (video only, YOLO v4), save JSON."""
import csv, glob, json, os, sys
import cv2, numpy as np
ROOT = "/home/darkmidget/grp15rpi_folder"
sys.path.insert(0, os.path.join(ROOT, "tools"))
from trail_sheet import kick_time            # noqa: E402
from turn import plane_angle_series          # noqa: E402
from ultralytics import YOLO                 # noqa: E402

W, H = 1280, 720
IMPACT = {"F018": 3.95, "F020": 3.5, "F022": 3.9, "F023": 3.5, "F026": 3.75, "F047": 3.7, "F050": 3.8,
          "F051": 4.0, "F054": 3.8, "F077": 4.0, "F093": 3.8, "F105": 3.8}
model = YOLO(os.path.join(ROOT, "training/runs/plane_ball_v4/weights/best.pt"))
out = {}
for mp4 in sorted(glob.glob(os.path.join(ROOT, "guidance/logs/HIT/F*_HIT.mp4"))):
    base = mp4[:-4]; key = os.path.basename(base)[:4]
    cap = cv2.VideoCapture(mp4); fps = cap.get(5) or 30
    frames = []
    while True:
        ok, f = cap.read()
        if not ok: break
        frames.append(cv2.resize(f, (W, H)))
    ts = [i / fps for i in range(len(frames))]
    grey = [cv2.cvtColor(cv2.resize(f, (320, 180)), cv2.COLOR_BGR2GRAY) for f in frames]
    tk = kick_time([], ts, grey)
    keep = [k for k in range(len(frames)) if tk - 0.5 <= ts[k] <= tk + IMPACT[key] + 0.1]
    dets = []
    for j in range(0, len(keep), 32):
        for r in model.predict([frames[k] for k in keep[j:j + 32]], imgsz=640, conf=0.25, verbose=False):
            b = r.boxes
            dets.append([(int(c), float(p), *map(float, xy)) for c, p, xy in
                         zip(b.cls.cpu().numpy(), b.conf.cpu().numpy(), b.xyxy.cpu().numpy())])
    balls = [d[2:] for k, dd in zip(keep, dets) if ts[k] >= tk + 1.2 for d in dd if d[0] == 1 and d[1] > 0.4]
    bx = np.median(np.array(balls), axis=0); cx = (bx[0] + bx[2]) / 2
    series = plane_angle_series([ts[k] for k in keep], dets, cx, tk, t_to=IMPACT[key])
    taps = [(float(r["t_after_kick_s"]), r["direction"]) for r in csv.DictReader(open(base + "_video_taps.csv"))] \
        if os.path.exists(base + "_video_taps.csv") else []
    out[key] = {"kick_s": tk, "fps": fps, "impact": IMPACT[key], "ball_u": float(cx), "series": series, "taps": taps,
                "ball_r_px": float((bx[2] - bx[0]) / 2)}
    print(key, f"kick {tk:.2f}s fps {fps:.0f} pts {len(series)} taps {''.join(d for _, d in taps)}",
          "first", [round(a, 1) for _, a in series[:4]], "last", [round(a, 1) for _, a in series[-4:]],
          "t_last", round(series[-1][0], 2) if series else None)
json.dump(out, open(sys.argv[1], "w"), indent=1)
