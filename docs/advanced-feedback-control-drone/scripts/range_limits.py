"""Why the camera can steer only early: one camera measures DIRECTION well but DISTANCE badly, and the white plane
fades out at ~7 m. Numbers: fx 940 px, wingspan 0.30 m, span_rel_std 0.15 (config.yaml); tracker blob >= 30 px,
YOLO plane box >= 40 px (HOW_IT_WORKS.md); last measured distance on the 12 hits from the video (conv.json)."""
import json, sys, numpy as np, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT, CONV = sys.argv[1], sys.argv[2]
plt.rcParams.update({"font.size": 11, "axes.spines.top": False, "axes.spines.right": False})
BG, FG, MUTE = "#0f1115", "#e6e6e6", "#8a8f98"
ACC, WIN, BAD, OK, BLUE = "#7c5cff", "#ffcc33", "#ff5c5c", "#3ddc84", "#3aa0ff"
FX, SPAN, REL, PX_ERR, ANG_ERR = 940.0, 0.30, 0.15, 2.0, 1.5
V, R0 = 4.5, 0.7
d = json.load(open(CONV))
last = sorted(R0 + V * (max(p[0] for p in v["series"]) - 0.2) for v in d.values())

fig, (a1, a2) = plt.subplots(1, 2, figsize=(14, 5.4), dpi=150, facecolor=BG)
fig.subplots_adjust(wspace=0.25)
for a in (a1, a2):
    a.set_facecolor(BG); a.tick_params(colors=FG); [a.spines[s].set_color(MUTE) for s in ("left", "bottom")]
    a.xaxis.label.set_color(FG); a.yaxis.label.set_color(FG); a.grid(alpha=0.15)

r = np.linspace(0.6, 16, 400)
w = FX * SPAN / r
a1.plot(r, w, color=ACC, lw=3)
a1.axhline(40, color=WIN, lw=1.3, ls=":"); a1.text(15.8, 44, "YOLO trusted from 40 px", color=WIN, ha="right", fontsize=9)
a1.axhline(30, color=BAD, lw=1.3, ls=":"); a1.text(2.2, 23, "tracker needs ≥ 30 px", color=BAD, ha="left", fontsize=9)
a1.plot(last, [8] * len(last), "|", color=FG, ms=14, mew=2)
a1.annotate("last measurement on each of the 12 hits\n(4.3–8.7 m, median ~7 m)", xy=(np.median(last), 12), xytext=(8.5, 110),
            color=FG, fontsize=9, ha="left", arrowprops=dict(arrowstyle="->", color=FG, lw=1))
a1.axvline(15, color=BLUE, lw=1.5, ls="--"); a1.text(14.8, 232, "balloon", color=BLUE, ha="right", fontsize=10)
a1.annotate(f"{FX * SPAN / 15:.0f} px at the balloon:\nwhite on white", xy=(15, FX * SPAN / 15), xytext=(11.2, 70),
            color=MUTE, fontsize=9, arrowprops=dict(arrowstyle="->", color=MUTE, lw=1))
a1.set_xlim(0, 16); a1.set_ylim(0, 250)
a1.set_xlabel("distance from the camera (m)"); a1.set_ylabel("plane's wingspan in the image (px)")
a1.set_title("The plane shrinks out of reach", loc="left", fontsize=13, fontweight="bold", color=FG, pad=10)

# 1-sigma uncertainty of where the plane is: along the line of sight (range from size) vs across it (angle)
rng = r * np.sqrt((PX_ERR / w) ** 2 + REL ** 2)
lat = r * np.radians(ANG_ERR)
a2.fill_between(r, 0, rng, color=BAD, alpha=0.25, lw=0)
a2.plot(r, rng, color=BAD, lw=3, label="distance, from the wingspan's size")
a2.plot(r, lat, color=OK, lw=3, label="sideways position, from the angle")
a2.axhline(1.0, color=BLUE, lw=1.3, ls="--"); a2.text(0.3, 1.08, "balloon half-width (1 m)", color=BLUE, fontsize=9)
a2.axvspan(0.7, 5.2, color=WIN, alpha=0.14, lw=0); a2.text(2.95, 2.2, "steering\nwindow", color=WIN, ha="center", va="top", fontsize=10, fontweight="bold")
for x in (5, 10, 15):
    i = np.argmin(abs(r - x))
    a2.text(x - 0.25, rng[i] + 0.05, f"±{rng[i]:.1f} m", color=BAD, ha="right", fontsize=9)
    a2.text(x, lat[i] + 0.1, f"±{lat[i]:.2f} m", color=OK, ha="center", fontsize=9)
a2.set_xlim(0, 16); a2.set_ylim(0, 3.2)
a2.set_xlabel("distance from the camera (m)"); a2.set_ylabel("1σ uncertainty of where the plane is (m)")
leg = a2.legend(loc="upper left", bbox_to_anchor=(0.02, 1.0), frameon=False, fontsize=9); [t.set_color(FG) for t in leg.get_texts()]
a2.set_title("One camera: good at direction, bad at distance", loc="left", fontsize=13, fontweight="bold", color=FG, pad=10)

fig.savefig(OUT, facecolor=BG, bbox_inches="tight", pad_inches=0.25)
print("ok", OUT, "last", [round(x, 1) for x in last])
