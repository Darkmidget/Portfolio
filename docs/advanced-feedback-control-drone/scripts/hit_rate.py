"""Hit rate with vs without the PD taps, from the same closed-loop model as conv_plot.py (the window law in
guidance/window_steer.py: median P, kd 0.1 s over 0.2 s, 3 deg deadband, 10 deg per tap, max 4, no reverse).
Bar chart: overall hit rate across initial errors of +-20 deg (12 noise seeds per error, 1 deg steps).
Usage: hit_rate.py OUT.png"""
import math, os, sys
import numpy as np, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = sys.argv[1]
# reuse the exact simulator from conv_plot.py (the block between these two markers)
src = open(os.path.join(os.path.dirname(__file__), "conv_plot.py")).read()
start = src.index("V, D_BALL, FPS = ")
end = src.index("# C: zero-effort miss vs time")
W0, W1 = 0.2, 1.2
exec(src[start:end])                      # defines sim(e0, control=True, seed=0) -> (T, E, y, taps)

BG, FG, MUTE, GRID = "#0f1115", "#e6e6e6", "#8a8f98", "#2a2e36"
PD, NONE = "#7c5cff", "#ff5c5c"
plt.rcParams.update({"font.size": 11, "axes.spines.top": False, "axes.spines.right": False})

e0s = np.arange(-20, 20.1, 1.0)
SEEDS = 12
cl_hit = np.array([[abs(sim(e, seed=s)[2]) <= 1.0 for s in range(SEEDS)] for e in e0s])
ol_hit = np.array([abs(sim(e, control=False)[2]) <= 1.0 for e in e0s])
pd_rate, none_rate = 100 * cl_hit.mean(), 100 * ol_hit.mean()
print(f"PD {pd_rate:.1f} %  no control {none_rate:.1f} %")

fig, a1 = plt.subplots(figsize=(6.4, 5.2), dpi=150, facecolor=BG)
a1.set_facecolor(BG); a1.tick_params(colors=MUTE); [a1.spines[x].set_color(MUTE) for x in ("left", "bottom")]
a1.xaxis.label.set_color(FG); a1.yaxis.label.set_color(FG)
a1.yaxis.grid(True, color=GRID, lw=0.8); a1.set_axisbelow(True)
a1.bar([0, 1], [pd_rate, none_rate], width=0.56, color=[PD, NONE], edgecolor=BG, linewidth=2)
for x, v in ((0, pd_rate), (1, none_rate)):
    a1.text(x, v + 2.5, f"{v:.0f} %", ha="center", va="bottom", color=FG, fontsize=20, fontweight="bold")
a1.set_xticks([0, 1], ["with PD taps", "no control"], color=FG, fontsize=11)
a1.set_ylim(0, 100); a1.set_yticks(range(0, 101, 25)); a1.set_ylabel("balloon hits (%)")
a1.set_title("Hit rate, initial errors of ±20°", loc="left", fontsize=13, fontweight="bold", color=FG, pad=10)

fig.savefig(OUT, facecolor=BG, bbox_inches="tight", pad_inches=0.25)
print("ok", OUT)
