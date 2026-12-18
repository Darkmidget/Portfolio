"""Tap timing figure: one tap up close, a 2-tap run on the flight timeline, and why a late tap corrects less."""
import sys, numpy as np, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

OUT = sys.argv[1]
plt.rcParams.update({"font.size": 11, "axes.spines.top": False, "axes.spines.right": False})
BG, FG, MUTE = "#0f1115", "#e6e6e6", "#8a8f98"
ACC, WIN, BAD, OK, GREY = "#7c5cff", "#ffcc33", "#ff5c5c", "#3ddc84", "#5a5f68"
# config.yaml / turn.py values
TAP, GAP, SPACING, PI_DELAY, TAP_TO_TURN = 0.030, 0.070, 0.117, 0.035, 0.25
TOP, WIN_S, IMPACT = 0.2, 1.0, 3.9
V, R0, D_BALL, DEG_PER_TAP = 4.5, 0.7, 15.0, 10.0

fig = plt.figure(figsize=(14, 9.6), dpi=150, facecolor=BG)
gs = fig.add_gridspec(2, 2, height_ratios=[1, 1], hspace=0.55, wspace=0.22)
a1 = fig.add_subplot(gs[0, :]); a2 = fig.add_subplot(gs[1, 0]); a3 = fig.add_subplot(gs[1, 1])
for a in (a1, a2, a3):
    a.set_facecolor(BG); a.tick_params(colors=FG); [a.spines[s].set_color(MUTE) for s in ("left", "bottom")]
    a.xaxis.label.set_color(FG); a.yaxis.label.set_color(FG); a.grid(alpha=0.15)

def stick(t, taps, length):
    v = np.full_like(t, 1.65)
    for t0, d in taps:
        v[(t >= t0) & (t < t0 + length)] = 2.8 if d > 0 else 0.5
    return v

# 1. the whole flight, a 2-tap run
t1 = TOP + 0.35                                  # first tap: 3rd clean measurement, ~0.1-0.2 s into the window
taps = [(t1, 1), (t1 + SPACING, 1)]
t = np.linspace(-0.4, 4.2, 20000)
a1.axvspan(-0.4, 0, color=GREY, alpha=0.12, lw=0)
a1.axvspan(0, TOP, color=BAD, alpha=0.15, lw=0)
a1.axvspan(TOP, TOP + WIN_S, color=WIN, alpha=0.16, lw=0)
for x, y, lab, c in ((-0.2, 1.1, "aim", MUTE), (TOP / 2, 1.1, "kick:\ncamera\nshakes", BAD),
                     (TOP + WIN_S / 2, 3.12, "steering window (1 s)", WIN), (2.55, 3.12, "fly straight: stick 1.65 V, no taps\n(plane too small and white to observe)", MUTE)):
    a1.text(x, y, lab, ha="center", va="top", color=c, fontsize=10, fontweight="bold")
a1.plot(t, stick(t, taps, TAP), color=ACC, lw=2)
a1.axvline(IMPACT, color=OK, lw=1.5, ls="--"); a1.text(IMPACT - 0.03, 0.62, "hit\n+3.9 s", color=OK, ha="right", fontsize=10, fontweight="bold")
turn = t1 + TAP_TO_TURN
a1.annotate("", xy=(turn, 1.25), xytext=(t1, 1.25), arrowprops=dict(arrowstyle="->", color=FG, lw=1.2))
a1.text(turn + 0.04, 1.25, "turn shows in the\nvideo 0.25 s later", ha="left", va="center", color=FG, fontsize=9)
a1.plot([turn], [1.25], "o", color=FG, ms=5)
a1.text(t1 + SPACING + 0.05, 2.6, "2 right taps,\n117 ms apart", color=ACC, fontsize=10, va="center")
a1.set_xlim(-0.4, 4.2); a1.set_ylim(0.3, 3.2); a1.set_yticks([0.5, 1.65, 2.8], ["0.5 V\nleft", "1.65 V\ncentre", "2.8 V\nright"])
a1.set_xlabel("time from the launch kick (s)"); a1.set_ylabel("steering stick, VOUT0")
a1.set_title("A whole flight: the only steering is a few 30 ms taps in the first second", loc="left", fontsize=13, fontweight="bold", color=FG, pad=10)

# 2. one tap up close
z = np.linspace(-0.06, 0.28, 8000)
pulse0 = PI_DELAY
a2.axvspan(0, pulse0 * 1e3, color=GREY, alpha=0.35, lw=0)
a2.text(pulse0 * 1e3 / 2, 3.02, "Pi delay\n~35 ms", ha="center", va="top", color=MUTE, fontsize=9)
a2.plot(z * 1e3, stick(z, [(pulse0, 1)], TAP), color=ACC, lw=2.5, label="tap, own 30 ms timer")
a2.plot(z * 1e3, stick(z, [(pulse0, 1)], 0.067) - 0.04, color=BAD, lw=1.5, ls="--", label="tap timed by camera frames: 67 ms")
a2.axvspan((pulse0 + TAP) * 1e3, (pulse0 + TAP + GAP) * 1e3, color=OK, alpha=0.12, lw=0)
a2.text((pulse0 + TAP + GAP / 2) * 1e3, 1.0, "stick centred\n≥ 70 ms:\nplane levels out", ha="center", color=OK, fontsize=9)
a2.plot((pulse0 + SPACING) * 1e3, 1.65, "o", color=WIN, ms=6)
a2.text((pulse0 + SPACING) * 1e3 + 4, 1.45, "earliest\nnext tap", color=WIN, fontsize=9, va="top")
a2.set_xlim(-60, 280); a2.set_ylim(0.3, 3.1); a2.set_yticks([0.5, 1.65, 2.8], ["0.5 V", "1.65 V", "2.8 V"])
a2.set_xlabel("time from the frame that triggered the tap (ms)"); a2.set_ylabel("VOUT0")
a2.set_title("One tap: a fixed 30 ms pulse on its own timer", loc="left", fontsize=13, fontweight="bold", color=FG, pad=10)
leg = a2.legend(loc="lower right", frameon=False, fontsize=9); [tx.set_color(FG) for tx in leg.get_texts()]

# 3. same 10 deg tap, sent later, moves the plane less at the balloon
ts = np.linspace(TOP, 3.4, 300)
remaining = np.clip(D_BALL - (R0 + V * (ts - TOP)), 0, None)
shift = remaining * np.sin(np.radians(DEG_PER_TAP))
a3.axvspan(TOP, TOP + WIN_S, color=WIN, alpha=0.16, lw=0)
a3.axhspan(0, 1.0, color=OK, alpha=0.12, lw=0)
a3.text(1.3, 0.4, "less than the balloon's\nhalf-width (1 m)", color=OK, ha="left", va="center", fontsize=9)
a3.plot(ts, shift, color=ACC, lw=3)
for tt in (TOP + 0.35, 2.5):
    s = np.interp(tt, ts, shift); a3.plot([tt], [s], "o", color=FG, ms=6)
    a3.text(tt + 0.06, s + 0.1, f"{s:.1f} m", color=FG, fontsize=10, fontweight="bold")
a3.set_xlim(TOP, 3.4); a3.set_ylim(0, 2.8)
a3.set_xlabel("when the 10° tap takes effect (s from the kick)"); a3.set_ylabel("sideways shift at the balloon (m)")
a3.set_title("Timing: an early tap moves the plane further", loc="left", fontsize=13, fontweight="bold", color=FG, pad=10)

fig.savefig(OUT, facecolor=BG, bbox_inches="tight", pad_inches=0.25)
print("ok", OUT)
