"""Re-render hit videos with the project's own renderers, at high quality (crf 16, preset slow).
Taps come from <flight>_video_taps.csv (derived from the video; the flight log's taps are ignored).
Usage: render_hq.py OUT_DIR [F018 F050 ...]   (no flight ids = all 12)"""
import os, subprocess, sys
ROOT = "/home/darkmidget/grp15rpi_folder"
sys.path.insert(0, os.path.join(ROOT, "tools"))
import render_flight as rf
import render_nolog as rn

def _init(self, path, w, h, fps=30):
    import imageio_ffmpeg
    self.p = subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-f", "rawvideo",
                               "-pix_fmt", "bgr24", "-s", f"{w}x{h}", "-r", str(fps), "-i", "-", "-c:v", "libx264",
                               "-preset", "slow", "-crf", "16", "-tune", "film", "-pix_fmt", "yuv420p",
                               "-movflags", "+faststart", path], stdin=subprocess.PIPE)
rf.H264Writer.__init__ = _init

OUT = sys.argv[1]
ONLY = set(sys.argv[2:])
IMPACT = {"F018": 3.95, "F020": 3.5, "F022": 3.9, "F023": 3.5, "F026": 3.75, "F047": 3.7, "F050": 3.8,
          "F051": 4.0, "F054": 3.8, "F077": 4.0, "F093": 3.8, "F105": 3.8}
model = rf.yolo_model()
hit = os.path.join(ROOT, "guidance/logs/HIT")
for f in sorted(os.listdir(hit)):
    if not f.endswith("_HIT.mp4"):
        continue
    base = os.path.join(hit, f[:-4]); key = f[:4]
    if ONLY and key not in ONLY:
        continue
    if os.path.exists(base + ".csv") and os.path.exists(base + "_frames.csv"):
        rf.render(base, OUT, model, 0.25, IMPACT[key], video_taps=True)
    else:
        rn.render(base, OUT, model, IMPACT[key], video_taps=True)
print("DONE")
