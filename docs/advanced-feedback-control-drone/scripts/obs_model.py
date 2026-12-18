"""Observability model: why steering stops after the first second."""
import sys, numpy as np, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

FX, SPAN, V, R_BALL, D_BALL = 940.0, 0.30, 4.5, 1.0, 15.0     # config.yaml: fx, wingspan, speed; ball 2 m at ~15 m
R0 = 0.7                                                       # plane first seen ~0.7 m away (kick + 0.2 s)
plt.rcParams.update({"font.size": 12, "axes.spines.top": False, "axes.spines.right": False})
BG, FG, MUTE = "#0f1115", "#e6e6e6", "#8a8f98"
ACC, WIN, BAD, OK = "#7c5cff", "#ffcc33", "#ff5c5c", "#3ddc84"
fig, (a1, a2) = plt.subplots(1, 2, figsize=(14, 5.2), dpi=150, facecolor=BG)
for a in (a1, a2):
    a.set_facecolor(BG); a.tick_params(colors=FG); [a.spines[s].set_color(MUTE) for s in ("left", "bottom")]
    a.xaxis.label.set_color(FG); a.yaxis.label.set_color(FG); a.title.set_color(FG); a.grid(alpha=0.15)

# 1. how big the plane looks vs time after it appears
t = np.linspace(0.0, 3.6, 400)
r = R0 + V * t
px = FX * SPAN / r
a1.axvspan(0, 1.0, color=WIN, alpha=0.18, lw=0)
a1.text(0.5, 330, "steering\nwindow (1 s)", ha="center", va="top", color=WIN, fontsize=11, fontweight="bold")
a1.plot(t, px, color=ACC, lw=3, label="wingspan in the image")
a1.axhline(30, color=BAD, lw=1.5, ls=":")
a1.text(3.55, 33, "tracker needs a ≥30 px blob", color=BAD, ha="right", fontsize=10)
a1.set_ylim(0, 340); a1.set_xlim(0, 3.6)
a1.set_xlabel("time since the plane appears (s)"); a1.set_ylabel("size in the image (px)")
a1.set_title("Observe: the white plane shrinks into a white hall", fontsize=13, loc="left", fontweight="bold", color=FG, pad=48)
sec = a1.secondary_xaxis("top", functions=(lambda x: R0 + V * x, lambda d: (d - R0) / V))
sec.set_xlabel("distance from the camera (m)", color=MUTE); sec.tick_params(colors=MUTE)
leg = a1.legend(loc="center right", frameon=False); [tx.set_color(FG) for tx in leg.get_texts()]

# 2. what heading error still hits
e = np.linspace(-20, 20, 400)
miss = D_BALL * np.tan(np.radians(e))
lim = np.degrees(np.arctan(R_BALL / D_BALL))
a2.axhspan(-R_BALL, R_BALL, color=OK, alpha=0.18, lw=0)
a2.text(-19.5, 0, "balloon (±1 m)", va="center", color=OK, fontsize=11, fontweight="bold")
a2.axvspan(-3, 3, color=WIN, alpha=0.12, lw=0)
a2.text(0, 4.6, "deadband\n±3°", ha="center", color=WIN, fontsize=10)
a2.plot(e, miss, color=ACC, lw=3)
for d in (-10, 10):
    a2.axvline(d, color=MUTE, lw=1, ls="--")
a2.text(10.4, -4.6, "1 tap ≈ 10°", color=MUTE, fontsize=10)
a2.set_ylim(-5.5, 5.5); a2.set_xlim(-20, 20)
a2.set_xlabel("heading error after the window (°)"); a2.set_ylabel("miss distance at 15 m (m)")
a2.set_title(f"Control: must point within ±{lim:.1f}° before it's lost", fontsize=13, loc="left", fontweight="bold", color=FG, pad=14)
fig.tight_layout()
fig.savefig(sys.argv[1], facecolor=BG)
print("ok", lim)
