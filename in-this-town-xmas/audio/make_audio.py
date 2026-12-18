"""Soundtrack for the reel: original 124 BPM track built on the public-domain
"Shchedryk" (Carol of the Bells) ostinato, sound effects, and the narrator.

  python3 audio/make_audio.py           -> audio/mix_vo.wav and audio/mix_novo.wav

Structure (all times from timeline.json):
  0 .. drop        the party is heard through the walls (muffled), wind, dribbles
  drop .. build    doors open: full track
  build .. reveal  the buildup: tape stop, lights-out clunk, 3-2-1 booms over a
                   snare roll and riser, then half a beat of silence
  reveal .. end    the drop: full track + crash, confetti cannons, crowd, neon buzz

Narrator lines come from audio/vo/<id>.mp3 (vidIQ voiceover) when present,
else from audio/vo_kokoro/<id>.wav (local fallback).
"""
import json, os, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
TL = json.load(open(os.path.join(ROOT, 'timeline.json')))
VOT = json.load(open(os.path.join(ROOT, 'out', 'vo_timing.json')))
DUR = TL['duration']; N = int(DUR * SR) + 1
BT = 60 / TL['bpm']; D = TL['dropTime']; B = TL['buildTime']; R = TL['revealTime']
rng = np.random.default_rng(7)


def tt(n): return np.arange(n) / SR
def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def saw(f, t): return 2 * ((f * t) % 1.0) - 1
def filt(x, kind, fc, order=2):
    return sosfilt(butter(order, fc, kind, fs=SR, output='sos'), x)
def add(buf, x, t0, g=1.0):
    i = int(round(t0 * SR))
    if i < 0: x = x[-i:]; i = 0
    if i >= len(buf) or len(x) == 0: return
    n = min(len(x), len(buf) - i); buf[i:i + n] += g * x[:n]
def noise(n): return rng.normal(0, 1, n)
def ramp_in(n, s): return np.minimum(1, tt(n) / s)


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

def bell(m, dur):
    n = int((dur + 0.6) * SR); t = tt(n); f = mtof(m)
    x = np.sin(2 * np.pi * f * t + 2.0 * np.exp(-t * 6) * np.sin(2 * np.pi * f * 3.5 * t))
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

def chirp_noise(dur, f0, f1, bw=350, curve=2.0):
    """Narrowband noise whose centre glides f0 -> f1 (ring-modulated lowpassed noise)."""
    n = int(dur * SR); u = np.linspace(0, 1, n)
    f = f0 * (f1 / f0) ** (u ** curve)
    car = np.cos(2 * np.pi * np.cumsum(f) / SR)
    return filt(noise(n), 'low', bw) * car

def crash():
    n = int(2.2 * SR); x = filt(noise(n), 'high', 3500)
    return x * np.exp(-tt(n) * 2.2) * 0.35

def boom():
    n = int(1.6 * SR); t = tt(n)
    x = kick(dec=3.2, sub=0.9)
    x = np.pad(x, (0, max(0, n - len(x))))[:n]
    x += 0.5 * filt(noise(n), 'low', 160) * np.exp(-t * 4)
    return x

def thud(g=1.0):
    n = int(0.16 * SR); t = tt(n)
    f = 55 + 60 * np.exp(-t * 40)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26)
    x += 0.18 * filt(noise(n), 'band', [300, 1800]) * np.exp(-t * 60)
    return g * x

def sparkle():
    out = np.zeros(int(0.9 * SR))
    for k, m in enumerate([88, 91, 95, 100]):
        add(out, bell(m, 0.3) * 0.6, k * 0.045)
    return out

def cheer(dur=3.2):
    n = int(dur * SR); t = tt(n)
    x = filt(noise(n), 'band', [450, 3200]) * (1 + 0.35 * np.sin(2 * np.pi * 5.3 * t) * np.sin(2 * np.pi * 0.7 * t))
    return x * np.minimum(1, t / 0.12) * np.exp(-t * 0.9) * 0.3


# ---------------- the track ----------------
ROOTS = [43, 41, 39, 38]                                   # G F Eb D, one bar each
CHORDS = [(55, 58, 62), (53, 58, 62), (51, 55, 58), (50, 54, 57)]
OSTI = [(0.0, 82, 0.5), (0.5, 81, 0.25), (0.75, 82, 0.25), (1.0, 79, 1.0)]  # Bb A Bb G

def track(t0, t1, energy=1.0):
    """Render the club track between t0 and t1 (absolute times) into a full-length buffer."""
    drums = np.zeros(N); tonal = np.zeros(N); side = np.ones(N)
    k0 = int(np.floor((t0 - D) / BT)) - 1; k1 = int(np.ceil((t1 - D) / BT)) + 1
    for k in range(k0, k1):
        tb = D + k * BT
        if tb < t0 - 1e-6 or tb >= t1: continue
        add(drums, kick(), tb, 0.95)
        i = int(tb * SR); m = min(N - i, int(BT * SR))
        if m > 0: side[i:i + m] = np.minimum(side[i:i + m], 1 - 0.6 * np.exp(-tt(m) * 11))
        if k % 4 in (1, 3): add(drums, clap(), tb, 0.8)
        add(drums, hat(open_=energy > 1), tb + BT / 2, 0.9)
        if energy > 1: add(drums, hat(), tb + BT / 4, 0.5); add(drums, hat(), tb + 3 * BT / 4, 0.5)
        bar = k // 4 % 4
        for h in (0, 0.5): add(tonal, bassnote(ROOTS[bar], BT / 2), tb + h * BT, 1.0)
        if k % 4 == 0: add(tonal, pad(CHORDS[bar], 4 * BT), tb, 1.0)
        if k % 2 == 0:
            for off, note, dur in OSTI:
                add(tonal, bell(note, dur * BT), tb + off * BT, 1.0)
                if energy > 1: add(tonal, bell(note - 12, dur * BT), tb + off * BT, 0.55)
    out = drums + tonal * side
    a, b = int(t0 * SR), int(min(t1, DUR) * SR)
    out[:a] = 0; out[b:] = 0
    return out


music = np.zeros(N)
# 1) through the walls: muffled until the hero reaches the doors, opening up as he pushes in
wall = track(0, D + 0.02)
OPEN0 = 18.2
pre = filt(wall[:int(OPEN0 * SR)], 'low', 320, 4) * 0.5
music[:len(pre)] += pre
blk = int(0.02 * SR)
for i in range(int(OPEN0 * SR), int(D * SR), blk):
    u = (i / SR - OPEN0) / (D - OPEN0)
    fc = 320 * (2400 / 320) ** (u ** 1.6)
    seg_ = wall[max(0, i - 4 * blk):i + blk]
    y = filt(seg_, 'low', fc, 4)[-blk:]
    music[i:i + len(y)] += y * (0.5 + 0.4 * u)
# 2) doors open: the full track
full = track(D, B + 1.0)
music[int(D * SR):int(B * SR)] += full[int(D * SR):int(B * SR)]
# 3) tape-stop at the blackout
TS = 0.32; n = int(TS * SR); tau = tt(n)
pos = (B + tau - tau ** 2 / (2 * TS)) * SR
music[int(B * SR):int(B * SR) + n] += np.interp(pos, np.arange(N), full) * np.linspace(1, 0.2, n)
# 4) the drop after the reveal
music += track(R, DUR, energy=1.4)

sfx = np.zeros(N)
# wind outside, fading as the doors open
w = filt(noise(N), 'low', 480) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.13 * tt(N)) ** 2)
w *= np.clip((19.2 - tt(N)) / 0.6, 0, 1)
sfx += 0.09 * w
# dribbles (the "huss" beats land on these), then the ball slipping away
c = 4.45 - 0.6 * 2
while c <= 14.95 + 1e-6:
    add(sfx, thud(), c, 0.55); c += 0.6
for t_, g in [(15.38, 0.42), (15.74, 0.3), (16.02, 0.2), (16.24, 0.12)]:
    add(sfx, thud(), t_, g)
# shades on (snowman, Santa, hero) and the Santa hat landing
for t_ in (10.8, 13.62, 17.72): add(sfx, sparkle(), t_, 0.3)
add(sfx, thud() * 0.5, 17.05, 0.5)
# riser into the doors, then the doors burst
add(sfx, chirp_noise(D - 18.15, 300, 4200) * np.linspace(0, 1, int((D - 18.15) * SR)) ** 2, 18.15, 0.35)
add(sfx, boom(), D, 0.6); add(sfx, crash(), D, 0.7)
add(sfx, chirp_noise(0.5, 3000, 300, curve=0.7) * np.hanning(int(0.5 * SR)), 19.36, 0.25)
# ---- the buildup ----
add(sfx, thud(1.0), B + 0.03, 0.9)                      # lights-out clunk
add(sfx, filt(noise(int(0.05 * SR)), 'band', [1500, 5000]) * np.exp(-tt(int(0.05 * SR)) * 90), B + 0.03, 0.3)
for k in (1, 2, 3): add(sfx, boom(), B + k * BT, 0.42 + 0.06 * k)  # 3, 2, 1
rolls = []
t_ = B + 0.38
while t_ < B + 3.5 * BT - 1e-6:
    step = BT / 2 if t_ < B + 2 * BT else BT / 4 if t_ < B + 3 * BT else BT / 8
    rolls.append(t_); t_ += step
for t_ in rolls:
    v = 0.25 + 0.75 * ((t_ - B) / (3.5 * BT)) ** 1.5
    add(sfx, snare(v), t_, 0.36)
rz = B + 3.5 * BT - (B + 0.3)
riser = chirp_noise(rz, 380, 6500, bw=500, curve=1.4) + 0.6 * chirp_noise(rz, 570, 9000, bw=400, curve=1.4)
tone = filt(saw(1, 0) * 0 + np.sign(np.sin(2 * np.pi * np.cumsum(220 * 4 ** np.linspace(0, 1, int(rz * SR)) ** 1.0) / SR)), 'low', 1800) * 0.25
r_env = np.linspace(0, 1, int(rz * SR)) ** 2.2
r_env[-int(0.006 * SR):] *= np.linspace(1, 0, int(0.006 * SR))
add(sfx, (riser + tone) * r_env, B + 0.3, 0.22)
# hard silence for the last half beat: clear everything there
s0, s1 = int((B + 3.5 * BT) * SR), int(R * SR)
music[s0:s1] = 0; sfx[s0:s1] = 0
# ---- the reveal ----
add(sfx, boom(), R, 0.7); add(sfx, crash(), R, 0.9)
for o in (0.0, 0.05):
    add(sfx, filt(noise(int(0.3 * SR)), 'band', [500, 6000]) * np.exp(-tt(int(0.3 * SR)) * 14), R + o, 0.45)   # confetti cannons
add(sfx, cheer(DUR - R + 0.2), R + 0.03, 0.9)
bz_n = int(0.24 * SR); bz_t = tt(bz_n)
buzz = filt(np.sign(np.sin(2 * np.pi * 120 * bz_t)) * 0.5, 'low', 2500)
gate = np.select([bz_t < 0.06, bz_t < 0.12, bz_t < 0.18, bz_t < 0.23], [1, 0, 1, 0.25], 1.0)
add(sfx, buzz * gate, R, 0.2)


# ---------------- narrator ----------------
def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)

def stretch(x, factor):
    if abs(factor - 1) < 0.04: return x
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

vo = np.zeros(N); used = {}
for line in TL['lines']:
    lid = line['id']
    if 'say' not in line: continue
    src = os.path.join(ROOT, 'audio', 'vo', lid + '.mp3')
    if not os.path.exists(src): src = os.path.join(ROOT, 'audio', 'vo_kokoro', lid + '.wav')
    if not os.path.exists(src): continue
    used[lid] = os.path.relpath(src, ROOT)
    x = filt(load(src), 'high', 90)
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    segs = islands(x)
    if not segs: continue
    timing = VOT.get(lid, {'start': line['start'], 'dur': line.get('slot', 1.0)})
    if lid == 'l3' and len(segs) >= 3:
        words = sorted(segs, key=lambda s: -(s[1] - s[0]))[:3]
        words.sort()
        for (a, b), at in zip(words, timing.get('words', [4.45, 5.05, 5.65])):
            add(vo, x[a:b] * np.hanning(b - a) ** 0.05, at)
        continue
    speech = x[segs[0][0]:segs[-1][1]]
    planned = timing['dur']
    f = len(speech) / SR / planned
    if f > 1.04: speech = stretch(speech, min(f, 1.25))
    add(vo, speech, timing['start'])

# duck the music under the narrator
env = np.abs(vo); a_ = np.exp(-1 / (0.03 * SR)); r_ = np.exp(-1 / (0.25 * SR))
fol = np.zeros(N); acc = 0.0
step = 64
for i in range(0, N, step):
    v = env[i:i + step].max()
    acc = v + (acc - v) * (a_ ** step if v > acc else r_ ** step)
    fol[i:i + step] = acc
duck = 1 - 0.38 * np.clip(fol / 0.25, 0, 1)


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
    fade = int(0.12 * SR); x[-fade:] *= np.linspace(1, 0, fade)
    return (np.clip(x, -1, 1) * 32767).astype(np.int16)

bus = music * 0.75
mix_vo = bus * duck + sfx + vo * 1.15
mix_novo = bus + sfx
for name, x in (('mix_vo.wav', mix_vo), ('mix_novo.wav', mix_novo)):
    wavfile.write(os.path.join(ROOT, 'audio', name), SR, np.stack([master(x)] * 2, 1))
print('narrator sources:', used)
print('wrote audio/mix_vo.wav, audio/mix_novo.wav', round(DUR, 3), 's')
