"""Soundtrack for "The disappearances": an original 128 BPM track built on the
public-domain "Shchedryk" (Carol of the Bells) ostinato, sound design, and the narrator.

  python3 audio/make_audio.py      -> audio/mix_vo.wav, audio/mix_novo.wav, out/vo_timing.json

Every hit is placed from timeline.json:
  hook         the party heard far off behind the walls (the answer, playing all along)
  disappear    tape stop, a low boom, then a drone
  gone 1-3     heartbeat, creeping pizzicato, a hit on each MISSING, the counter ticking up
  investigate  riser, CASE FILE stamp, the groove; a chime on every clue; monkeys
  bass         the groove heard only as bass from the valley, opening up as he follows it
  power cut    the town powers down light by light, 3-2-1, half a beat of silence
  reveal       neon buzz, the drop, crowd, horns, level-up on FOUND
  loop         the music sinks back behind the walls, into the first frame

Narrator lines: audio/vo/<id>.mp3 (vidIQ, Liam) when present, else the local
Kokoro placeholder in audio/vo_kokoro/<id>.wav.
"""
import json, os, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
TL = json.load(open(os.path.join(ROOT, 'timeline.json')))
B = TL['beats']; R = TL['revealTime']; DUR = TL['duration']; N = int(DUR * SR) + 1
BT = 60 / TL['bpm']; G = B['grid']
LINES = {l['id']: l for l in TL['lines']}
rng = np.random.default_rng(7)


def tt(n): return np.arange(n) / SR
def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def saw(f, t): return 2 * ((f * t) % 1.0) - 1
def sq(f, t): return np.sign(np.sin(2 * np.pi * f * t))
def filt(x, kind, fc, order=2):
    return sosfilt(butter(order, fc, kind, fs=SR, output='sos'), x)
def add(buf, x, t0, g=1.0):
    i = int(round(t0 * SR))
    if i < 0: x = x[-i:]; i = 0
    if i >= len(buf) or len(x) == 0: return
    n = min(len(x), len(buf) - i); buf[i:i + n] += g * x[:n]
def noise(n): return rng.normal(0, 1, n)
def ramp_in(n, s): return np.minimum(1, tt(n) / s)
def fades(x, a=0.004, r=0.02):
    n = len(x); e = np.ones(n)
    na, nr = min(n, max(1, int(a * SR))), min(n, max(1, int(r * SR)))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr)
    return x * e
def glide(f0, f1, dur, curve=1.0):
    n = int(dur * SR); u = np.linspace(0, 1, n)
    return np.cumsum(f0 * (f1 / f0) ** (u ** curve)) / SR
def secs(a, b): return slice(int(max(0, a) * SR), int(min(DUR, b) * SR))


# ---------------- instruments ----------------
def kick(dec=7.5, sub=0.0):
    n = int(0.45 * SR); t = tt(n)
    f = 45 + 80 * np.exp(-t * 32)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * dec)
    x[:200] += noise(200) * 0.25 * np.linspace(1, 0, 200)
    if sub: x += sub * np.sin(2 * np.pi * 38 * t) * np.exp(-t * 2.2) * ramp_in(n, 0.01)
    return x

def clap():
    n = int(0.28 * SR); x = filt(noise(n), 'band', [900, 3600]); env = np.zeros(n)
    for k, o in enumerate([0, 0.011, 0.023]):
        i = int(o * SR); env[i:] += np.exp(-tt(n - i) * (70 if k < 2 else 15))
    return x * env * 0.45

def hat(open_=False):
    n = int((0.3 if open_ else 0.07) * SR)
    return filt(noise(n), 'high', 7200) * np.exp(-tt(n) * (12 if open_ else 65)) * 0.3

def snare(v=1.0):
    n = int(0.22 * SR); t = tt(n)
    return v * (filt(noise(n), 'band', [1300, 7000]) * np.exp(-t * 20) * 0.55 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 28) * 0.45)

def bell(m, dur, bright=2.0):
    n = int((dur + 0.6) * SR); t = tt(n); f = mtof(m)
    x = np.sin(2 * np.pi * f * t + bright * np.exp(-t * 6) * np.sin(2 * np.pi * f * 3.5 * t))
    return x * np.exp(-t * 3.4) * ramp_in(n, 0.002) * 0.3

def pad(ms, dur):
    n = int(dur * SR); t = tt(n)
    x = sum(saw(mtof(m) * d, t) for m in ms for d in (0.996, 1.004))
    x = filt(x, 'low', 1500)
    return x * np.minimum(1, t / 0.04) * np.minimum(1, (dur - t) / 0.06).clip(0) * 0.05

def bassnote(m, dur):
    n = int(dur * SR); t = tt(n); f = mtof(m)
    x = 0.8 * np.sin(2 * np.pi * f / 2 * t) + 0.3 * filt(saw(f, t), 'low', 700)
    return x * ramp_in(n, 0.004) * np.exp(-t * 2.5) * np.minimum(1, (dur - t) / 0.012).clip(0) * 0.5

def pluck(m, dur=0.35, bright=0.5):
    """Karplus-Strong pizzicato."""
    f = mtof(m); L = max(2, int(SR / f)); n = int(dur * SR)
    buf = rng.uniform(-1, 1, L) * bright + (1 - bright) * np.sin(np.linspace(0, 2 * np.pi, L, endpoint=False))
    out = np.zeros(n)
    reps = int(np.ceil(n / L))
    for r in range(reps):
        a = r * L; b = min(n, a + L)
        out[a:b] = buf[:b - a]
        buf = 0.498 * (buf + np.roll(buf, -1))
    return fades(out, 0.001, 0.03) * 0.5

def chirp_noise(dur, f0, f1, bw=350, curve=2.0):
    """Narrowband noise whose centre glides f0 -> f1 (ring-modulated lowpassed noise)."""
    n = int(dur * SR); u = np.linspace(0, 1, n)
    f = f0 * (f1 / f0) ** (u ** curve)
    car = np.cos(2 * np.pi * np.cumsum(f) / SR)
    return filt(noise(n), 'low', bw) * car

def crash():
    n = int(2.2 * SR); x = filt(noise(n), 'high', 3500)
    return x * np.exp(-tt(n) * 2.2) * 0.35

def boom(dec=3.2):
    n = int(1.6 * SR); t = tt(n)
    x = kick(dec=dec, sub=0.9)
    x = np.pad(x, (0, max(0, n - len(x))))[:n]
    x += 0.5 * filt(noise(n), 'low', 160) * np.exp(-t * 4)
    return x

def thud(g=1.0):
    n = int(0.16 * SR); t = tt(n)
    f = 55 + 60 * np.exp(-t * 40)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26)
    x += 0.18 * filt(noise(n), 'band', [300, 1800]) * np.exp(-t * 60)
    return g * x

def cheer(dur=3.2):
    n = int(dur * SR); t = tt(n)
    x = filt(noise(n), 'band', [450, 3200]) * (1 + 0.35 * np.sin(2 * np.pi * 5.3 * t) * np.sin(2 * np.pi * 0.7 * t))
    return x * np.minimum(1, t / 0.12) * np.exp(-t * 0.9) * 0.3


# ---------------- sound effects ----------------
def stamp():
    """Rubber stamp slam: a low thump and the paper slap."""
    n = int(0.3 * SR); t = tt(n)
    x = np.sin(2 * np.pi * np.cumsum(70 + 90 * np.exp(-t * 45)) / SR) * np.exp(-t * 14)
    x += 0.55 * filt(noise(n), 'band', [700, 3800]) * np.exp(-t * 55)
    x += 0.25 * filt(noise(n), 'low', 400) * np.exp(-t * 20)
    return x

def buzzer(f=104, dur=0.55):
    """Game-show wrong answer."""
    n = int(dur * SR); t = tt(n)
    x = sq(f, t) + sq(f * 1.06, t) + 0.6 * saw(f * 2.01, t)
    x = filt(x, 'low', 2600) * 0.22
    return fades(x * (1 - 0.25 * t / dur), 0.005, 0.05)

def scratch():
    """Record scratch: the needle dragged back and forth."""
    n = int(0.42 * SR); u = np.linspace(0, 1, n)
    speed = np.interp(u, [0, 0.18, 0.36, 0.55, 0.78, 1.0], [1.0, -1.6, 2.2, -1.2, 0.5, 0.0])
    f = 520 + 900 * np.abs(speed)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35 + filt(noise(n), 'band', [600, 5200]) * 0.6 * np.abs(speed)
    return fades(x * (0.4 + 0.6 * np.abs(speed)), 0.002, 0.04) * 0.7

def whistle(dur=0.75):
    """Referee whistle with the pea trill."""
    n = int(dur * SR); t = tt(n)
    f = 2850 + 140 * np.sin(2 * np.pi * 27 * t) * np.minimum(1, t / 0.05)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.25 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR)
    x += 0.08 * filt(noise(n), 'band', [2000, 6000])
    return fades(x * 0.32, 0.01, 0.08)

def creak_bang():
    n = int(0.7 * SR); t = tt(n)
    cr = np.sin(2 * np.pi * np.cumsum(180 + 90 * np.sin(2 * np.pi * 3.1 * t)) / SR) * (sq(31, t) * 0.5 + 0.5)
    x = filt(cr, 'band', [300, 1800]) * np.exp(-t * 4) * 0.25
    b = thud(1.0); x[:len(b)] += b * 0.9
    return x

def monkey_call(seed=0):
    """"Ooh ooh AAH AAH": formant-filtered glides."""
    r = np.random.default_rng(seed); out = []
    for k in range(4):
        aah = k >= 2
        d = 0.13 + 0.06 * r.random() + (0.06 if aah else 0)
        f0 = (700 if aah else 480) * (0.9 + 0.2 * r.random())
        ph = glide(f0, f0 * (1.7 if aah else 1.35), d, 0.6)
        x = sum(np.sin(2 * np.pi * h * ph) / h for h in range(1, 7))
        x = filt(x, 'band', [500, 2600] if aah else [300, 1300])
        out.append(fades(x, 0.01, 0.04)); out.append(np.zeros(int(0.04 * SR)))
    return np.concatenate(out) * 0.5

def jingle(dur=1.2, rate=7.0):
    """Sleigh bells being shaken."""
    n = int(dur * SR); x = np.zeros(n)
    for k in range(int(dur * rate)):
        i = int((k / rate + 0.01 * rng.random()) * SR); m = min(n - i, int(0.12 * SR))
        if m <= 0: continue
        tb = tt(m); s = sum(np.sin(2 * np.pi * f * tb) for f in rng.uniform(4800, 9500, 5)) * np.exp(-tb * 38)
        x[i:i + m] += s * (0.6 + 0.4 * rng.random())
    return filt(x, 'high', 3000) * 0.08

def shimmer():
    out = np.zeros(int(1.6 * SR))
    for k, m in enumerate([84, 88, 91, 96, 100, 103]):
        add(out, bell(m, 0.5, 1.2) * 0.5, k * 0.07)
    return out

def levelup():
    """SUCCESS: a quick bright arpeggio and a sparkle on top."""
    out = np.zeros(int(1.4 * SR))
    for k, m in enumerate([72, 76, 79, 84, 88]):
        t = tt(int(0.5 * SR))
        v = (sq(mtof(m), t) * 0.25 + np.sin(2 * np.pi * mtof(m) * t)) * np.exp(-t * 7)
        add(out, fades(filt(v, 'low', 6000), 0.002, 0.05) * 0.22, k * 0.065)
    add(out, shimmer() * 0.6, 0.3)
    return out

def pop():
    n = int(0.07 * SR); t = tt(n)
    return np.sin(2 * np.pi * np.cumsum(1100 * np.exp(-t * 30) + 260) / SR) * np.exp(-t * 55) * 0.5

def whoosh(dur=0.32, up=True):
    n = int(dur * SR); u = np.linspace(0, 1, n)
    x = chirp_noise(dur, 300 if up else 3200, 3200 if up else 300, bw=900, curve=1.0)
    return x * np.sin(np.pi * u) ** 1.5 * 0.8

def flip():
    n = int(0.06 * SR); t = tt(n)
    return filt(noise(n), 'band', [1800, 7000]) * np.exp(-t * 70) * 0.5 + thud(0.35)[:n]

def bomb_whistle(dur):
    n = int(dur * SR)
    x = np.sin(2 * np.pi * glide(2300, 700, dur, 1.2))
    return fades(x * np.linspace(0.3, 1.0, n), 0.01, 0.005) * 0.22

def explosion():
    n = int(2.6 * SR); t = tt(n)
    x = np.zeros(n); b = boom(dec=2.0); x[:len(b)] += b * 1.2
    x += filt(noise(n), 'low', 1200) * np.exp(-t * 2.6) * 0.7          # the blast and debris
    for _ in range(14):                                                   # glass and bits
        m = int(0.25 * SR); tb = tt(m)
        add(x, np.sin(2 * np.pi * rng.uniform(2500, 6500) * tb) * np.exp(-tb * 30) * 0.12, rng.uniform(0.15, 1.6))
    return x

def tinnitus(dur=1.8):
    n = int(dur * SR); t = tt(n)
    return np.sin(2 * np.pi * 3950 * t) * np.minimum(1, t / 0.05) * np.exp(-t * 1.6) * 0.06

def heartbeat(t0, t1, bpm0=74, bpm1=118):
    out = []; t = t0
    while t < t1:
        out.append(t); u = (t - t0) / (t1 - t0)
        t += 60 / (bpm0 + (bpm1 - bpm0) * u)
    return out

def lubdub():
    x = np.zeros(int(0.4 * SR))
    for o, g in ((0, 1.0), (0.16, 0.7)):
        m = int(0.12 * SR); tb = tt(m)
        add(x, np.sin(2 * np.pi * np.cumsum(48 + 30 * np.exp(-tb * 40)) / SR) * np.exp(-tb * 22) * g, o)
    return x

def drone(dur):
    n = int(dur * SR); t = tt(n)
    x = sum(saw(mtof(m) * d, t) for m in (31, 38, 43) for d in (0.997, 1.003))
    return filt(x, 'low', 260) * np.minimum(1, t / 0.8) * (0.4 + 0.6 * t / dur) * 0.05

def power_down():
    """Mains hum winding down and a big switch clunk."""
    n = int(1.1 * SR); t = tt(n)
    f = 120 * (0.15 + 0.85 * np.exp(-t * 2.8))
    ph = np.cumsum(f) / SR
    x = (np.sin(2 * np.pi * ph) + 0.4 * np.sin(2 * np.pi * 3 * ph) + 0.2 * np.sign(np.sin(2 * np.pi * ph))) * np.exp(-t * 1.6) * 0.22
    c = thud(1.0) * 1.1; x[:len(c)] += c
    x[:int(0.03 * SR)] += filt(noise(int(0.03 * SR)), 'band', [1500, 6000]) * 0.4
    return x

def click():
    n = int(0.012 * SR)
    return filt(noise(n), 'band', [1200, 5000]) * np.exp(-tt(n) * 400) * 0.5

def neon_buzz():
    n = int(0.26 * SR); t = tt(n)
    x = filt(sq(120, t) * 0.5 + saw(240, t) * 0.2, 'low', 2600)
    gate = np.select([t < 0.06, t < 0.12, t < 0.18, t < 0.23], [1, 0, 1, 0.25], 1.0)
    return x * gate

def air_horn(dur=0.42):
    n = int(dur * SR); t = tt(n)
    x = sum(saw(mtof(70) * d, t) for d in (0.99, 1.0, 1.012)) + 0.5 * saw(mtof(77), t)
    x = filt(x, 'band', [500, 3500]) * 0.12
    return fades(x, 0.008, 0.06)

def crickets(dur, seed=3):
    r = np.random.default_rng(seed); n = int(dur * SR); x = np.zeros(n); t = 0.05
    m = int(0.045 * SR); tb = tt(m)
    s = np.sin(2 * np.pi * 4700 * tb) * (0.5 + 0.5 * np.sin(2 * np.pi * 38 * tb)) * np.sin(np.pi * tb / tb[-1])
    while t < dur - 0.3:
        for k in range(3): add(x, s, t + k * 0.07)
        t += 0.55 + 0.5 * r.random()
    return x * 0.05

def murmur(dur):
    n = int(dur * SR); t = tt(n)
    return filt(noise(n), 'band', [250, 1400]) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.9 * t)) * 0.06

def wind(n):
    return filt(noise(n), 'low', 480) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.13 * tt(n)) ** 2)

def leaf_skitter(dur=1.6):
    n = int(dur * SR); x = np.zeros(n)
    for _ in range(26):
        i = int(rng.uniform(0, dur - 0.05) * SR); m = int(rng.uniform(0.008, 0.03) * SR)
        x[i:i + m] += filt(noise(m), 'high', 2200) * rng.uniform(0.3, 1.0)
    return x * np.hanning(n) * 0.35


# ---------------- the track ----------------
ROOTS = [43, 41, 39, 38]                                   # G F Eb D, one bar each
CHORDS = [(55, 58, 62), (53, 58, 62), (51, 55, 58), (50, 54, 57)]
OSTI = [(0.0, 82, 0.5), (0.5, 81, 0.25), (0.75, 82, 0.25), (1.0, 79, 1.0)]  # Bb A Bb G

def track(t0, t1, anchor, energy=1.0, double=False):
    """The club track between t0 and t1 (absolute), beat grid anchored at `anchor`."""
    drums = np.zeros(N); tonal = np.zeros(N); side = np.ones(N)
    k0 = int(np.floor((t0 - anchor) / BT)) - 1; k1 = int(np.ceil((t1 - anchor) / BT)) + 1
    for k in range(k0, k1):
        tb = anchor + k * BT
        if tb < t0 - 1e-6 or tb >= t1: continue
        add(drums, kick(), tb, 0.95)
        i = int(round(tb * SR)); m = min(N - i, int(BT * SR))
        if 0 <= i and m > 0: side[i:i + m] = np.minimum(side[i:i + m], 1 - 0.6 * np.exp(-tt(m) * 11))
        if double: add(drums, clap(), tb + BT / 2, 0.55)
        elif k % 4 in (1, 3): add(drums, clap(), tb, 0.8)
        add(drums, hat(open_=energy > 1), tb + BT / 2, 0.9)
        if energy > 1 or double: add(drums, hat(), tb + BT / 4, 0.5); add(drums, hat(), tb + 3 * BT / 4, 0.5)
        bar = k // 4 % 4
        for h in (0, 0.5): add(tonal, bassnote(ROOTS[bar], BT / 2), tb + h * BT, 1.0)
        if k % 4 == 0: add(tonal, pad(CHORDS[bar], 4 * BT), tb, 1.0)
        if k % 2 == 0:
            for off, note, dur in OSTI:
                add(tonal, bell(note, dur * BT), tb + off * BT, 1.0)
                if energy > 1: add(tonal, bell(note - 12, dur * BT), tb + off * BT, 0.55)
    out = drums + tonal * side
    out[:int(max(0, t0) * SR)] = 0; out[int(min(t1, DUR) * SR):] = 0
    return out

def lowpass_sweep(x, a, b, f0, f1):
    """Block-wise lowpass whose cutoff glides f0 -> f1 between a and b, then stays at f1."""
    blk = int(0.02 * SR); y = x.copy()
    for i in range(int(a * SR), len(x), blk):
        u = min(1.0, (i / SR - a) / max(1e-6, b - a))
        fc = f0 * (f1 / f0) ** u
        lo = max(0, i - 6 * blk); hi = min(len(x), i + blk)
        y[i:hi] = filt(x[lo:hi], 'low', min(fc, 20000), 4)[-(hi - i):]
    return y


music = np.zeros(N)
sfx = np.zeros(N)
amb = np.zeros(N)
L2 = B['hookEnd']
S = LINES

# ---- the hook: a party far away (the answer, already playing) ----
# the hook's track is the club track one reel length earlier, so the loop point
# (the club track, sinking behind the walls) runs straight back into the first frame
far = filt(track(0, L2 + 0.3, R - DUR, energy=1.4), 'low', 360, 4) * 0.55
music[secs(0, L2 - 0.02)] += far[secs(0, L2 - 0.02)]
# tape stop into "...people disappear."
TS = 0.28; n = int(TS * SR); tau = tt(n); i0 = int((L2 - 0.02) * SR)
pos = i0 + (tau - tau ** 2 / (2 * TS)) * SR
music[i0:i0 + n] += np.interp(pos, np.arange(N), far) * np.linspace(1, 0.1, n)
add(amb, murmur(L2 + 0.2) * np.linspace(1, 0, int((L2 + 0.2) * SR)) ** 0.3, 0, 1.0)
add(amb, crickets(DUR, 3), 0, 1.0)
add(sfx, whoosh(0.3, False), L2 - 0.16, 0.25)
add(sfx, boom(dec=2.4), B['disappear'], 0.6)
add(sfx, chirp_noise(0.5, 300, 2400, bw=500, curve=1.0) * np.linspace(0, 1, int(0.5 * SR)) ** 2, B['disappear'] - 0.5, 0.18)

# ---- the disappearances: drone, heartbeat, creeping pizzicato ----
add(music, drone(B['grid'] - L2), L2 + 0.05, 1.3)
for tb in heartbeat(B['bed'], B['case'], 66, 92): add(sfx, lubdub(), tb, 0.75)
creep = [50, 53, 50, 54, 50, 53, 49, 50]
k = 0; tk = B['bed']
while tk < B['case'] - 0.1:
    add(music, pluck(creep[k % len(creep)], 0.35, 0.4), tk, 0.55); k += 1; tk += BT
for tm in (B['missing1'], B['missing2']):
    add(sfx, stamp(), tm + 0.1, 1.0); add(sfx, boom(dec=4.0), tm + 0.1, 0.5); add(music, bassnote(31, 0.9), tm + 0.1, 1.4)
add(sfx, creak_bang(), B['corridor'] - 0.05, 0.5)
for j in range(22): add(sfx, click(), B['corridor'] + 0.35 + 0.8 * (j / 22) ** 0.7, 0.7)   # the counter running up
add(sfx, whistle(0.35), B['chair'] + 0.5, 0.25)                                             # a ghost of his whistle

# ---- "so I investigated": riser, CASE FILE, the groove ----
rz = B['grid'] - B['case']
add(sfx, chirp_noise(rz, 300, 4500, bw=500, curve=1.4) * np.linspace(0, 1, int(rz * SR)) ** 2, B['case'], 0.22)
add(sfx, stamp(), B['casefile'] + 0.1, 1.0); add(sfx, crash(), B['casefile'] + 0.1, 0.5)
music += track(B['grid'], B['road'], G, energy=1.0)
# every clue lands with a chime
for c in ('clue1', 'clue2', 'clue3'):
    tc = S[c]['start'] + 0.45
    add(sfx, pop(), tc, 0.6); add(sfx, bell(91, 0.4, 1.2) * 0.8, tc, 1.0); add(sfx, bell(96, 0.4, 1.2) * 0.6, tc + 0.07, 1.0)
add(sfx, whoosh(0.28), B['roof'] - 0.16, 0.25)
add(sfx, shimmer(), B['band'], 0.6)
for k, o in enumerate((0.25, 0.5, 0.75)): add(sfx, monkey_call(k + 3), B['monkeys'] + o, 0.55 - 0.1 * k)

# ---- clue #3: the bass from the hills, then he follows it ----
add(sfx, whoosh(0.3, False), B['road'] - 0.18, 0.25)
amb += 0.10 * wind(N) * np.clip((tt(N) - B['road']) / 0.4, 0, 1) * np.clip((B['cut0'] - tt(N)) / 0.3, 0, 1)
dist = track(B['road'], B['cut0'], G, energy=1.2)
music += lowpass_sweep(filt(dist, 'low', 240, 4) * 1.5, B['follow'], B['cut0'], 240, 900) * np.clip((tt(N) - B['bass'] + 0.4) / 0.5, 0.15, 1)
for tb in np.arange(B['follow'], B['cut0'] - 0.1, BT / 2): add(sfx, thud(0.3), tb, 0.6)     # footsteps

# ---- the power cut, 3-2-1, silence ----
add(sfx, power_down(), B['cut0'], 1.0)
rc = np.random.default_rng(11)
for k in range(46):
    add(sfx, click(), B['cut0'] + 0.05 + 0.92 * (k / 46) ** 0.8 + 0.01 * rc.random(), 0.5 + 0.5 * rc.random())
add(sfx, thud(1.0), B['cut1'], 0.7)
for k, tb in enumerate(B['count']):
    add(sfx, boom(), tb, 0.45 + 0.1 * k); add(sfx, whoosh(0.18, False), tb - 0.1, 0.2)
rolls = []; t_ = B['count'][0] + 0.06
while t_ < B['silence'] - 1e-6:
    rolls.append(t_); t_ += BT / 4 if t_ < B['count'][1] else BT / 8 if t_ < B['count'][2] else BT / 16
for t_ in rolls:
    add(sfx, snare(0.25 + 0.75 * ((t_ - B['count'][0]) / (B['silence'] - B['count'][0])) ** 1.5), t_, 0.34)
rz = B['silence'] - B['count'][0]
riser = chirp_noise(rz, 380, 6500, bw=500, curve=1.4) + 0.6 * chirp_noise(rz, 570, 9000, bw=400, curve=1.4)
add(sfx, riser * np.linspace(0, 1, int(rz * SR)) ** 2.2, B['count'][0], 0.26)
for buf in (music, sfx, amb): buf[secs(B['silence'], R)] = 0

# ---- THE REVEAL ----
add(sfx, neon_buzz(), R, 0.3)
music += track(R, DUR, R, energy=1.4)
add(sfx, boom(), R, 0.75); add(sfx, crash(), R, 0.95)
add(sfx, air_horn(0.4), R + 0.06, 0.55); add(sfx, air_horn(0.22), R + 0.56, 0.4)
for o in (0.0, 0.05):
    nb = int(0.3 * SR); add(sfx, filt(noise(nb), 'band', [500, 6000]) * np.exp(-tt(nb) * 14), R + 0.22 + o, 0.45)
add(sfx, cheer(B['loop'] - R + 0.3), R + 0.03, 0.9)
add(sfx, stamp(), B['success'] + 0.1, 0.8); add(sfx, levelup(), B['success'] + 0.1, 0.9)
add(sfx, whoosh(0.28), B['club'] - 0.16, 0.25)
for o in (0.0, 0.06):
    nb = int(0.35 * SR); add(sfx, filt(noise(nb), 'band', [500, 6000]) * np.exp(-tt(nb) * 12), B['club'] + o, 0.5)
for k in range(3): add(sfx, pop(), TL['ctaTime'] + k * 0.24, 0.55)
# the warden's whistle comes back: he blows it on the drop
add(sfx, whistle(), R + 0.35, 0.5)
# the sad piano (like the reference reel): the hook and the reframe
def piano_phrase(t0, t1, notes, step=0.36, gain=0.32):
    k = 0; t = t0
    while t < t1 - 0.2:
        m = notes[k % len(notes)]; add(music, bell(m, 1.6, bright=0.55), t, gain * (0.85 if k % 4 else 1.0)); k += 1; t += step
piano_phrase(0.1, B['bed'], [57, 64, 69, 72, 71, 64, 67, 64], gain=0.16)
rf, ec = B['reframe'], B['echo']
pz = secs(rf - 0.2, TL['ctaTime'])
music[pz] = filt(music[pz], 'low', 420, 2) * 0.35   # the party fades behind the walls
piano_phrase(rf - 0.1, TL['ctaTime'], [57, 64, 69, 72, 65, 72, 69, 64, 60, 67, 72, 76], gain=0.34)
add(music, pad([57, 64, 69, 72], TL['ctaTime'] - rf + 0.5) , rf - 0.1, 0.12)
# the loop: everything sinks back behind the walls, into the first frame
music = lowpass_sweep(music, B['loop'], B['loop'] + 0.36, 16000, 360)
lp = secs(B['loop'], DUR); music[lp] *= np.linspace(1, 0.55, len(music[lp]))
sfx[lp] *= np.linspace(1, 0.1, len(sfx[lp]))


# ---------------- narrator ----------------
def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)

def stretch(x, factor):
    if abs(factor - 1) < 0.02: return x
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                        '-af', f'atempo={factor:.4f}', '-f', 'f32le', '-'], input=x.astype(np.float32).tobytes(),
                       check=True, capture_output=True).stdout
    return np.frombuffer(p, np.float32).astype(np.float64)

def islands(x, gap=0.08, rel=0.04):
    hop = int(0.01 * SR)
    e = np.sqrt(np.convolve(x ** 2, np.ones(hop) / hop, 'same'))[::hop]
    on = e > e.max() * rel
    segs, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and (on[j] or (j + int(gap / 0.01) < len(on) and on[j:j + int(gap / 0.01)].any())): j += 1
            segs.append((max(0, i * hop - int(0.012 * SR)), min(len(x), j * hop + int(0.05 * SR)))); i = j
        else: i += 1
    return segs

def source(lid):
    for p in (os.path.join(ROOT, 'audio', 'vo', lid + '.mp3'), os.path.join(ROOT, 'audio', 'vo_kokoro', lid + '.wav')):
        if os.path.exists(p): return p
    return None

vo = np.zeros(N); used = {}; timing = {}; fit = {}
for line in TL['lines']:
    lid = line['id']
    if 'say' not in line: continue
    src = source(lid)
    if not src: continue
    used[lid] = os.path.relpath(src, ROOT)
    x = filt(load(src), 'high', 90)
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    segs = islands(x)
    if not segs: continue
    speech = x[segs[0][0]:segs[-1][1]]
    f = len(speech) / SR / line['dur']
    if f > 1.0: speech = stretch(speech, min(f, 1.25))
    fit[lid] = round(f, 3)
    speech = fades(speech, 0.004, 0.03)
    add(vo, speech, line['start'])
    timing[lid] = {'start': line['start'], 'dur': round(len(speech) / SR, 3)}

json.dump(timing, open(os.path.join(ROOT, 'out', 'vo_timing.json'), 'w'), indent=1)

# duck the music under the narrator
env = np.abs(vo); a_ = np.exp(-1 / (0.02 * SR)); r_ = np.exp(-1 / (0.22 * SR))
fol = np.zeros(N); acc = 0.0; step = 64
for i in range(0, N, step):
    v = env[i:i + step].max()
    acc = v + (acc - v) * (a_ ** step if v > acc else r_ ** step)
    fol[i:i + step] = acc
duck = 1 - 0.55 * np.clip(fol / 0.22, 0, 1)
duck_sfx = 1 - 0.25 * np.clip(fol / 0.22, 0, 1)


def master(x):
    # glue compression (decimated gain computer), then a soft limiter; loudness is set at mux time
    hop = 32
    e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, 'same'))[::hop] + 1e-9
    lvl = 20 * np.log10(e / (np.sqrt((x ** 2).mean()) + 1e-9))
    gr = -np.maximum(0, lvl - 4.0) * (1 - 1 / 3.0)
    g = np.empty_like(gr); acc = 0.0
    att, rel = np.exp(-hop / (0.004 * SR)), np.exp(-hop / (0.15 * SR))
    for i, v in enumerate(gr):
        acc = v + (acc - v) * (att if v < acc else rel); g[i] = acc
    x = x * 10 ** (np.interp(np.arange(len(x)) / hop, np.arange(len(g)), g) / 20)
    x = x / (np.abs(x).max() + 1e-9) * 1.25
    x = np.tanh(x) / np.tanh(1.25) * 0.97
    return (np.clip(x, -1, 1) * 32767).astype(np.int16)

bus = music * 0.7
mix_vo = bus * duck + sfx * 0.9 * duck_sfx + amb + vo * 1.2
mix_novo = bus + sfx * 0.9 + amb
# for the trending sound added in Instagram: voice and sound effects, no music
mix_nomusic = sfx * 0.7 * duck_sfx + amb + vo * 1.2
for name, x in (('mix_vo.wav', mix_vo), ('mix_novo.wav', mix_novo), ('mix_nomusic.wav', mix_nomusic)):
    wavfile.write(os.path.join(ROOT, 'audio', name), SR, np.stack([master(x)] * 2, 1))
print('narrator sources:', used)
print('speech / slot (stretched above 1.0, capped at 1.25):', fit)
print('wrote audio/mix_vo.wav, audio/mix_novo.wav, out/vo_timing.json', round(DUR, 3), 's')
