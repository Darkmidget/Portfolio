"""Arena layout (top + side view) with the flight split into what the camera can and can't measure.
Numbers: ball 2 m diameter, centre ~2 m up, 15-17 m from the camera (docs/HOW_IT_WORKS.md); plane ~4.5 m/s,
first seen ~0.7 m away at kick + 0.2 s; steering window kick + 0.2..1.2 s; the plane was measured from the video
out to 4.3-8.7 m (median ~7 m) on the 12 hits (conv.json)."""
import sys, numpy as np, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Rectangle, Polygon, FancyBboxPatch

OUT = sys.argv[1]
plt.rcParams.update({"font.size": 11, "axes.spines.top": False, "axes.spines.right": False})
BG, FG, MUTE = "#0f1115", "#e6e6e6", "#8a8f98"
ACC, WIN, BAD, OK, BLUE, GREY = "#7c5cff", "#ffcc33", "#ff5c5c", "#3ddc84", "#3aa0ff", "#5a5f68"
D, R_BALL, H_BALL = 15.0, 1.0, 2.0
V, R0, T_TOP, W_S = 4.5, 0.7, 0.2, 1.0
WIN0, WIN1 = R0, R0 + V * W_S            # 0.7 .. 5.2 m
SEEN = 7.0                               # median last measurement on the 12 hits (4.3-8.7 m)

fig = plt.figure(figsize=(14, 8.4), dpi=150, facecolor=BG)
gs = fig.add_gridspec(2, 1, height_ratios=[7.1, 4.3], hspace=0.28)
a1, a2 = fig.add_subplot(gs[0]), fig.add_subplot(gs[1])
for a in (a1, a2):
    a.set_facecolor(BG); a.tick_params(colors=FG); [a.spines[s].set_color(MUTE) for s in ("left", "bottom")]
    a.xaxis.label.set_color(FG); a.yaxis.label.set_color(FG)

def bands(a, y0, y1):
    a.axvspan(0, WIN0, ymin=0, ymax=1, color=BAD, alpha=0.10, lw=0)
    a.axvspan(WIN0, WIN1, color=WIN, alpha=0.16, lw=0)
    a.axvspan(WIN1, SEEN, color=ACC, alpha=0.10, lw=0)
    a.axvspan(SEEN, D + 2, color=GREY, alpha=0.12, lw=0)

# ---------------- top view
bands(a1, -4, 4)
a1.add_patch(Rectangle((-2.2, -3.2), 1.9, 6.4, fc="#22304a", ec=BLUE, lw=1.2))
a1.text(-1.25, 2.6, "ground robot\narena", color=BLUE, ha="center", va="top", fontsize=9)
a1.add_patch(FancyBboxPatch((-0.75, -0.25), 0.6, 0.5, boxstyle="round,pad=0.02", fc=FG, ec=FG))
a1.text(-0.45, -0.55, "dog: camera\n+ launcher", color=FG, ha="center", va="top", fontsize=9)
ang = np.radians(np.degrees(np.arctan(R_BALL / D)))
a1.add_patch(Polygon([(0, 0), (D, D * np.tan(ang)), (D, -D * np.tan(ang))], closed=True, fc=OK, alpha=0.18, lw=0))
a1.plot([0, D], [0, 0], color=OK, lw=1.2, ls="--")
a1.add_patch(Circle((D, 0), R_BALL, fc=BLUE, ec=FG, lw=1.2, alpha=0.9))
a1.text(D, -1.35, "balloon\n2 m, ~15–17 m away", color=FG, ha="center", va="top", fontsize=9)
a1.text(9.5, 0.95, "±3.8°: the whole hit cone", color=OK, fontsize=9, rotation=3.5)
# a plane path: starts ~10 deg left (down in this view = left), one correction inside the window
x = np.linspace(R0, D, 400)
psi0 = np.radians(-10)
y = np.where(x < 2.3, np.tan(psi0) * (x - R0) - 0.05, np.tan(psi0) * (2.3 - R0) - 0.05 + np.tan(np.radians(-0.3)) * (x - 2.3))
y = y + np.where(x >= 2.3, (x - 2.3) * np.tan(np.radians(1.15)), 0)
a1.plot(x, y, color=FG, lw=2, alpha=0.9)
a1.annotate("", xy=(x[-1], y[-1]), xytext=(x[-12], y[-12]), arrowprops=dict(arrowstyle="->", color=FG, lw=2))
a1.text(2.4, -0.95, "tap", color=WIN, fontsize=9, fontweight="bold")
for x0, x1, lab, c in ((0, WIN0, "launch\nkick", BAD), (WIN0, WIN1, "STEER\n1 s window", WIN),
                       (WIN1, SEEN, "still seen,\nnot used", ACC), (SEEN, D, "blind: flies straight", MUTE)):
    a1.text((x0 + x1) / 2, 3.55, lab, color=c, ha="center", va="top", fontsize=10, fontweight="bold")
a1.set_xlim(-2.4, D + 1.6); a1.set_ylim(-3.4, 3.7); a1.set_aspect("equal")
a1.set_yticks([]); a1.set_xlabel("distance from the camera (m)")
a1.set_title("Top view: where the plane can be measured, and where it can't", loc="left", fontsize=13,
             fontweight="bold", color=FG, pad=10)

# ---------------- side view
bands(a2, 0, 4)
a2.axhline(0, color=MUTE, lw=1)
a2.add_patch(Rectangle((-0.75, 0), 0.6, 0.35, fc=FG))
a2.plot([-0.45, -0.45], [0.35, 0.5], color=FG, lw=2); a2.plot([-0.6, -0.2], [0.5, 0.62], color=WIN, lw=3)
a2.text(-0.45, -0.15, "camera, launcher just above", color=FG, ha="center", va="top", fontsize=9)
a2.add_patch(Circle((D, H_BALL), R_BALL, fc=BLUE, ec=FG, lw=1.2, alpha=0.9))
a2.plot([D, D], [0, H_BALL - R_BALL], color=MUTE, lw=2)
a2.annotate("", xy=(D + 1.3, H_BALL), xytext=(D + 1.3, 0), arrowprops=dict(arrowstyle="<->", color=MUTE))
a2.text(D + 1.4, H_BALL / 2, "~2 m", color=MUTE, fontsize=9, va="center")
xs = np.linspace(0, D, 200)
a2.plot(xs, 0.55 + (H_BALL - 0.55) * (xs / D) ** 1.2, color=FG, lw=2, alpha=0.9)
a2.plot([0, D], [0.4, H_BALL], color=OK, lw=1, ls="--")
for d_, lab in ((WIN0, "0.7 m"), (WIN1, "5.2 m"), (SEEN, "~7 m")):
    a2.axvline(d_, color=MUTE, lw=0.8, ls=":")
    a2.text(d_ + 0.08, 3.55, lab, color=MUTE, fontsize=9, va="top")
a2.text(11, 3.3, "the plane is seen at +1…+8° elevation;\nthe ball sets the target line", color=MUTE, fontsize=9, ha="center", va="top")
a2.set_xlim(-2.4, D + 1.6); a2.set_ylim(-0.6, 3.7); a2.set_aspect("equal")
a2.set_xlabel("distance from the camera (m)"); a2.set_ylabel("height (m)")
a2.set_title("Side view", loc="left", fontsize=13, fontweight="bold", color=FG, pad=10)

fig.savefig(OUT, facecolor=BG, bbox_inches="tight", pad_inches=0.25)
print("ok", OUT)
