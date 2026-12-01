"""Render past (non-hit) flights for the development-story section: VIDEO ONLY.
Uses the project's no-log renderer, so nothing comes from the flight log: YOLO boxes, ball target, balloon close-up,
no control panel. No taps or throttle are drawn (the video is the source of truth and these runs have no video-tap reconstruction).
Usage: render_past.py OUT_DIR F014 F016 ...   (looks the flight up in guidance/logs/MISS, UNKNOWN, ...)"""
import glob, os, subprocess, sys
ROOT = "/home/darkmidget/grp15rpi_folder"
sys.path.insert(0, os.path.join(ROOT, "tools"))
import render_flight as rf
import render_nolog as rn

def _init(self, path, w, h, fps=30):
    import imageio_ffmpeg
    self.p = subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-f", "rawvideo",
                               "-pix_fmt", "bgr24", "-s", f"{w}x{h}", "-r", str(fps), "-i", "-", "-c:v", "libx264",
                               "-preset", "slow", "-crf", "20", "-tune", "film", "-pix_fmt", "yuv420p",
                               "-movflags", "+faststart", path], stdin=subprocess.PIPE)
rf.H264Writer.__init__ = _init
rn.H264Writer.__init__ = _init

_text = rn.text
def text(im, s, *a, **k):
    if s.startswith("no flight log for this run"):
        s = "video only: camera footage + YOLO boxes; steering taps and throttle not shown"
    return _text(im, s, *a, **k)
rn.text = text

# no control panel: its throttle schedule is assumed from another session, so it is dropped
import numpy as np
rn.PANEL_NOLOG = 0
rn.control_panel = lambda t, tk, ta0, ta1, recon=None: np.zeros((0, rn.W, 3), np.uint8)

OUT = sys.argv[1]
model = rf.yolo_model()
for key in sys.argv[2:]:
    mp4 = sorted(glob.glob(os.path.join(ROOT, "guidance/logs/*", key + "_*.mp4")))
    mp4 = [m for m in mp4 if not m.endswith("_annotated.mp4")][0]
    base = mp4[:-4]
    rn.LABEL = base.rsplit("_", 1)[1] + "  " + key           # e.g. "MISS  F017"
    rn.VT = None
    rn.render(base, OUT, model, 99.0)                        # impact far beyond the clip: no HIT banner
print("DONE")
