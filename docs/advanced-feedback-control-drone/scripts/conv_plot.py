"""Closed-loop evidence: measured error convergence on the 12 hits + simulated closed loop of the window PD law."""
import json, sys, math
import numpy as np, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

DATA, OUT, STATS = sys.argv[1], sys.argv[2], sys.argv[3]
d = json.load(open(DATA))
plt.rcParams.update({"font.size": 11, "axes.spines.top": False, "axes.spines.right": False})
BG, FG, MUTE = "#0f1115", "#e6e6e6", "#8a8f98"
ACC, WIN, BAD, OK = "#7c5cff", "#ffcc33", "#ff5c5c", "#3ddc84"
BALL = float(np.mean([math.degrees(math.atan(v["ball_r_px"] / 940)) for v in d.values()]))   # ~4.3 deg
W0, W1 = 0.2, 1.2

fig, axs = plt.subplots(2, 2, figsize=(14, 10.4), dpi=150, facecolor=BG)
(a1, a2), (a3, a4) = axs
fig.subplots_adjust(hspace=0.42, wspace=0.22)
for a in axs.flat:
    a.set_facecolor(BG); a.tick_params(colors=FG); [a.spines[s].set_color(MUTE) for s in ("left", "bottom")]
    a.xaxis.label.set_color(FG); a.yaxis.label.set_color(FG); a.grid(alpha=0.15)
def title(a, s): a.set_title(s, loc="left", fontsize=13, fontweight="bold", color=FG, pad=10)

def smooth(s, k=3):
    s = np.array(s)
    return s[:, 0], np.array([np.median(s[max(0, i - k // 2): i + k // 2 + 1, 1]) for i in range(len(s))])

# ---------------------------------------------------------------- A: measured, every flight
cmap = plt.get_cmap("cool")
a1.axvspan(W0, W1, color=WIN, alpha=0.13, lw=0)
a1.axhspan(-BALL, BALL, color=OK, alpha=0.12, lw=0)
a1.text(2.6, BALL + 0.6, f"balloon ±{BALL:.1f}°", color=OK, ha="center", fontsize=10, fontweight="bold")
a1.text((W0 + W1) / 2, 19.5, "steering window", color=WIN, ha="center", va="top", fontsize=10, fontweight="bold")
init = {}
for i, (k, v) in enumerate(sorted(d.items())):
    t, e = smooth(v["series"])
    c = cmap(i / 11)
    a1.plot(t, e, color=c, lw=1.6, alpha=0.9)
    s = np.array(v["series"]); s = s[(s[:, 0] >= W0) & (s[:, 0] <= W1)]
    init[k] = float(np.median(s[:3, 1])) if len(s) else float("nan")
imp = [v["impact"] for v in d.values()]
a1.axvspan(min(imp), max(imp), ymin=(20 - BALL) / 40, ymax=(20 + BALL) / 40, color=OK, alpha=0.55, lw=0)
a1.text((min(imp) + max(imp)) / 2, -BALL - 0.8, "all 12 impacts:\ninside the balloon", color=OK, ha="center", va="top", fontsize=9)
a1.text(2.6, -16.5, "no measurements here: plane too far\nand too white, flying straight", color=MUTE, ha="center", fontsize=9)
a1.set_xlim(0, 4.1); a1.set_ylim(-20, 20)
a1.set_xlabel("time from the launch kick (s)"); a1.set_ylabel("plane angle from the ball line (°)")
title(a1, "Measured: heading error on all 12 hits")

# ---------------------------------------------------------------- B: measured, median |error| per 0.2 s
bins = np.arange(0.1, 1.71, 0.2)
mid, med, q1, q3, ns = [], [], [], [], []
for lo, hi in zip(bins[:-1], bins[1:]):
    vals = []
    for v in d.values():
        s = np.array(v["series"]); m = s[(s[:, 0] >= lo) & (s[:, 0] < hi), 1]
        if len(m): vals.append(abs(float(np.median(m))))
    if len(vals) >= 5:
        mid.append((lo + hi) / 2); med.append(np.median(vals)); q1.append(np.percentile(vals, 25)); q3.append(np.percentile(vals, 75)); ns.append(len(vals))
a2.axvspan(W0, W1, color=WIN, alpha=0.13, lw=0)
a2.axhspan(0, BALL, color=OK, alpha=0.12, lw=0)
a2.fill_between(mid, q1, q3, color=ACC, alpha=0.25, lw=0, label="middle half of the flights")
a2.plot(mid, med, "o-", color=ACC, lw=2.5, ms=6, label="median over the flights")
a2.text(1.75, 9.0, f"{min(ns)}–{max(ns)} flights measured per point", color=MUTE, fontsize=9)
a2.annotate("taps take effect\n(~0.25 s lag)", xy=(1.0, med[mid.index(min(mid, key=lambda m: abs(m - 1.0)))]), xytext=(1.6, 12.5),
            color=FG, fontsize=9, arrowprops=dict(arrowstyle="->", color=FG, lw=1))
a2.errorbar([3.75], [BALL / 2], yerr=[[BALL / 2], [BALL / 2]], fmt="none", ecolor=OK, elinewidth=3, capsize=6)
a2.text(3.75, BALL + 0.5, "at impact:\ninside the\nballoon (12/12)", color=OK, ha="center", fontsize=9)
a2.text((W0 + W1) / 2, 15.6, "steering window", color=WIN, ha="center", va="top", fontsize=10, fontweight="bold")
a2.set_xlim(0, 4.1); a2.set_ylim(0, 16)
a2.set_xlabel("time from the launch kick (s)"); a2.set_ylabel("|error| (°)")
leg = a2.legend(loc="upper right", frameon=False, fontsize=9); [tx.set_color(FG) for tx in leg.get_texts()]
title(a2, "Measured: the error converges")

# ---------------------------------------------------------------- closed-loop simulation of the window PD law
V, D_BALL, FPS = 4.5, 15.0, 60
PER, DB, MAXT, KD, SPAN, MINM, CYCLE = 10.0, 3.0, 4, 0.1, 0.2, 3, 0.10
DELAY, TAU, NOISE = 0.10, 0.12, 1.5          # plant: tap -> heading change, ~0.25 s until the turn shows

def sim(e0, control=True, seed=0):
    rng = np.random.default_rng(seed)
    dt = 0.001; x = y = 0.0; psi = e0; target = e0
    pending, az, taps, t_ready, t_next_frame = [], [], 0, 0.0, 0.0
    T, E = [], []
    t = 0.0
    while x < D_BALL:
        for p in [p for p in pending if p[0] <= t]:
            target += p[1]; pending.remove(p)
        psi += (target - psi) * dt / TAU
        x += V * math.cos(math.radians(psi)) * dt; y += V * math.sin(math.radians(psi)) * dt
        if control and t >= t_next_frame:
            t_next_frame += 1 / FPS
            if W0 <= t <= W1 and x > 0.2:
                az.append((t, math.degrees(math.atan2(y, x)) + rng.normal(0, NOISE)))
                if len(az) >= MINM and t >= t_ready:
                    err = float(np.median([a for _, a in az]))
                    rec = np.array([(ti, a) for ti, a in az if t - ti <= SPAN])
                    rate = float(np.clip(np.polyfit(rec[:, 0], rec[:, 1], 1)[0], -60, 60)) if len(rec) >= MINM else 0.0
                    pd = err + KD * rate
                    if pd * err < 0: pd = 0.0
                    owed = -pd - taps * PER
                    if abs(pd + taps * PER) > DB and abs(owed) >= 0.5 * PER and abs(taps) < MAXT:
                        dd = 1 if owed > 0 else -1
                        if not (taps != 0 and dd != (1 if taps > 0 else -1)):
                            taps += dd; pending.append((t + DELAY, dd * PER)); t_ready = t + CYCLE
        T.append(t); E.append(y + (D_BALL - x) * math.tan(math.radians(psi)))   # zero-effort miss: miss if flown straight from now
        t += dt
    return np.array(T), np.array(E), y, taps

# C: zero-effort miss vs time
a3.axvspan(W0, W1, color=WIN, alpha=0.13, lw=0)
a3.axhspan(-1, 1, color=OK, alpha=0.12, lw=0)
a3.text(1.4, -5.0, "settles within ~0.5 s of the first\nmeasurement, then flies straight", color=OK, fontsize=10, fontweight="bold")
for e0 in (-20, -15, -10, -6, 6, 10, 15, 20):
    T, E, _, n = sim(e0)
    a3.plot(T, E, color=cmap((e0 + 20) / 40), lw=2)
    if e0 > 0: a3.text(0.03, E[0] + 0.15, f"{e0:+d}°", color=cmap((e0 + 20) / 40), fontsize=8, va="bottom")
    else: a3.text(0.03, E[0] - 0.15, f"{e0:+d}°", color=cmap((e0 + 20) / 40), fontsize=8, va="top")
for e0 in (-10, 10):
    T, E, _, _ = sim(e0, control=False)
    a3.plot(T, E, color=BAD, lw=1.3, ls="--")
a3.text(2.2, 2.9, "no control, ±10°: 2.6 m miss", color=BAD, fontsize=9)
a3.text((W0 + W1) / 2, 6.8, "steering window", color=WIN, ha="center", va="top", fontsize=10, fontweight="bold")
a3.set_xlim(0, 3.6); a3.set_ylim(-7, 7)
a3.set_xlabel("time from the launch kick (s)"); a3.set_ylabel("predicted miss if flown straight from now (m)")
title(a3, "Model: closed-loop response (initial error → taps)")

# D: miss at the balloon vs initial error: open loop vs closed loop
e0s = np.arange(-25, 25.1, 1.0)
open_miss = [sim(e, control=False)[2] for e in e0s]
cl = np.array([[sim(e, seed=s)[2] for s in range(12)] for e in e0s])
a4.axhspan(-1, 1, color=OK, alpha=0.15, lw=0)
a4.text(-24.5, 1.15, "balloon (±1 m)", color=OK, fontsize=10, fontweight="bold")
a4.plot(e0s, open_miss, color=BAD, lw=2, ls="--", label="no control")
a4.fill_between(e0s, cl.min(1), cl.max(1), color=ACC, alpha=0.25, lw=0)
a4.plot(e0s, cl.mean(1), color=ACC, lw=2.5, label="PD taps (12 noise seeds each)")
real = [v for v in init.values() if not math.isnan(v)]
a4.plot(real, [-6.3] * len(real), "|", color=FG, ms=14, mew=2)
a4.text(0, -5.6, "the 12 real hits: error measured in the window", color=FG, ha="center", fontsize=9)
a4.set_xlim(-25, 25); a4.set_ylim(-7, 7)
a4.set_xlabel("initial heading error (°)"); a4.set_ylabel("sideways miss at the balloon (m)")
leg = a4.legend(loc="upper left", bbox_to_anchor=(0, 0.93), frameon=False, fontsize=9); [tx.set_color(FG) for tx in leg.get_texts()]
title(a4, "Model: control turns misses into hits")

fig.savefig(OUT, facecolor=BG, bbox_inches="tight", pad_inches=0.25)
ok_cl = (np.abs(cl) <= 1).all(1); ok_ol = np.abs(open_miss) <= 1
outside = sum(abs(v) > BALL for v in real)
m20 = np.abs(e0s) <= 20
json.dump({"cl_hit_frac_20": float((np.abs(cl[m20]) <= 1).mean()), "ol_hit_frac_20": float(np.mean(np.abs(np.array(open_miss)[m20]) <= 1)),
           "cl_mean_abs_miss_20": float(np.abs(cl[m20]).mean()), "n_init_over_3": int(sum(abs(v) > 3 for v in real)), "ball_deg": BALL, "bins": list(zip(mid, med, ns)), "init": init, "init_outside_ball": outside,
           "cl_hit_range": [float(e0s[ok_cl].min()), float(e0s[ok_cl].max())] if ok_cl.any() else None,
           "cl_all_hit_e0": [float(e) for e in e0s[ok_cl]],
           "ol_hit_range": [float(e0s[ok_ol].min()), float(e0s[ok_ol].max())]}, open(STATS, "w"), indent=1)
print("ok")
