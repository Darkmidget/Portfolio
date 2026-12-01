"""How the plane is traced: launch-seeded frame difference (guidance/launch_tracker.py), shown on real F018 frames.
A pixel is 'plane' only if it differs from BOTH the pre-launch reference and the previous frame (new AND moving).
Usage: tracker_steps.py OUT.png CONV.json [t_after_kick]"""
import json, sys, cv2, numpy as np
ROOT = "/home/darkmidget/grp15rpi_folder"
OUT, CONV = sys.argv[1], sys.argv[2]
T = float(sys.argv[3]) if len(sys.argv) > 3 else 0.45
mp4 = ROOT + "/guidance/logs/HIT/F018_20261124_233630_HIT.mp4"
tk = json.load(open(CONV))["F018"]["kick_s"]
cap = cv2.VideoCapture(mp4); fps = cap.get(5) or 30
def frame(t):
    cap.set(1, int(round(t * fps))); ok, f = cap.read(); return cv2.resize(f, (1280, 720))
ref, prev, cur = frame(tk - 0.6), frame(tk + T - 1 / fps), frame(tk + T)
g = lambda f: cv2.GaussianBlur(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (3, 3), 0).astype(np.int16)
TH = 14
d_ref = (np.abs(g(cur) - g(ref)) > TH).astype(np.uint8)
d_prev = (np.abs(g(cur) - g(prev)) > TH).astype(np.uint8)
both = cv2.morphologyEx(d_ref & d_prev, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(both)
k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])) if n > 1 else None
out = cur.copy()
if k:
    # merge the plane's pieces (it splits at the fuselage): every blob of >= 15 px within 180 px across and 70 px up or down of the largest
    cx, cy = st[k, 0] + st[k, 2] / 2, st[k, 1] + st[k, 3] / 2
    keep = [j for j in range(1, n) if st[j, cv2.CC_STAT_AREA] >= 15 and
            abs(st[j, 0] + st[j, 2] / 2 - cx) < 180 and abs(st[j, 1] + st[j, 3] / 2 - cy) < 70]
    x = min(st[j, 0] for j in keep); y = min(st[j, 1] for j in keep)
    x2 = max(st[j, 0] + st[j, 2] for j in keep); y2 = max(st[j, 1] + st[j, 3] for j in keep)
    w, h = x2 - x, y2 - y
    cv2.rectangle(out, (x, y), (x + w, y + h), (40, 40, 255), 3)
    cv2.putText(out, f"PLANE  {w} px wide", (x, max(30, y - 12)), cv2.FONT_HERSHEY_SIMPLEX, 1.3, (40, 40, 255), 3, cv2.LINE_AA)
def tile(img, title, mask=False):
    im = cv2.cvtColor(img * 255, cv2.COLOR_GRAY2BGR) if mask else img.copy()
    im = cv2.resize(im, (640, 360))
    cv2.rectangle(im, (0, 0), (640, 40), (15, 17, 21), -1)
    cv2.putText(im, title, (12, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.72, (230, 230, 230), 2, cv2.LINE_AA)
    return im
row1 = np.hstack([tile(ref, "1. reference: just before launch"), tile(cur, f"2. now: kick +{T:.2f} s")])
row2 = np.hstack([tile(d_ref, "3a. NEW: differs from before launch", True), tile(d_prev, "3b. MOVING: differs from the last frame", True)])
row3 = np.hstack([tile(both, "4. NEW and MOVING: only the plane is left", True), tile(out, "5. the box the controller measures")])
sheet = np.vstack([row1, np.full((6, 1280, 3), 15, np.uint8), row2, np.full((6, 1280, 3), 15, np.uint8), row3])
cv2.imwrite(OUT, sheet, [cv2.IMWRITE_JPEG_QUALITY, 88])
print("ok", OUT, "kick", tk, "box", (x, y, w, h) if k else None)
