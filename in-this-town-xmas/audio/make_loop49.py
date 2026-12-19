"""Sound for "Loop 49": voice + System voice + sound effects, NO music
(the user adds "Numbers" by Temporex in Instagram).

  python3 audio/make_loop49.py   -> audio/mix_vo.wav (voice + SFX), audio/mix_novo.wav (SFX only)

Reuses the sound library and the narrator/master code of make_audio.py.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'make_audio.py')).read()
lib = src[:src.index("# the hook's track is the club track")]
tail = src[src.index("# ---------------- narrator ----------------"):]
tail = tail.replace("('mix_nomusic.wav', mix_nomusic)", "")
G = {'__file__': os.path.join(HERE, 'make_audio.py'), '__name__': 'loop49'}
exec(lib, G)

ARR = r'''
def toll(t0, g=1.0, m=40):
    # a deep church bell: low partials, long ring
    add(sfx, bell(m, 3.2, bright=0.8), t0, 0.55 * g); add(sfx, bell(m + 12, 2.4, bright=0.5), t0, 0.18 * g)
    add(sfx, boom(4.0), t0, 0.35 * g)
def glitch(t0, g=1.0):
    n = int(0.22 * SR); x = filt(noise(n), 'band', [300, 7000]) * (np.sin(2 * np.pi * 37 * tt(n)) > 0)
    add(sfx, x * np.exp(-tt(n) * 9), t0 - 0.05, 0.45 * g); add(sfx, stamp(), t0, 0.5 * g)
def hum(t0, dur):
    n = int(dur * SR); t = tt(n)
    x = sum(np.sin(2 * np.pi * f * t) * a for f, a in ((92, 1), (138, 0.5), (184, 0.35), (277, 0.2)))
    x *= (0.6 + 0.4 * np.sin(2 * np.pi * 1.7 * t)) * np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 0.4)
    add(amb, x, t0, 0.05)
    # inside the hum: a far-off carol (Jingle Bells, public domain), muffled by the hills. Pays off on a rewatch.
    mel = [(76, 1), (76, 1), (76, 2), (76, 1), (76, 1), (76, 2), (76, 1), (79, 1), (72, 1.5), (74, 0.5), (76, 4)]
    c = np.zeros(int((dur + 2) * SR)); u = 0.0; q = 0.2
    while u < dur:
        for m, d in mel:
            if u >= dur: break
            add(c, bell(m - 12, 0.9, bright=0.7), u, 1.0); u += d * q
    c = filt(filt(c, 'low', 650, 4), 'high', 160)
    add(amb, c[:n] * np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 0.4), t0, 0.22)

def knock(t0, g=1.0):
    n = int(0.12 * SR); x = filt(noise(n), 'band', [120, 900]) * np.exp(-tt(n) * 45) + 0.8 * np.sin(2 * np.pi * 95 * tt(n)) * np.exp(-tt(n) * 30)
    add(sfx, x, t0, 0.9 * g)
def meow(t0):
    n = int(0.55 * SR); t = tt(n); f = 620 + 260 * np.sin(np.pi * t / 0.55) - 200 * t
    x = filt(saw(1, np.cumsum(f) / SR), 'band', [500, 2600]) * np.sin(np.pi * t / 0.55) ** 1.5
    add(sfx, x, t0, 0.35)
def sigh(t0):
    n = int(0.9 * SR); t = tt(n); add(sfx, filt(noise(n), 'band', [250, 1800]) * np.sin(np.pi * t / 0.9) ** 2, t0, 0.22)
def reset(t0, g=1.0):
    glitch(t0, g); add(sfx, boom(1.6), t0, 0.45 * g)
    add(sfx, bell(52, 1.6, bright=0.9), t0 + 0.02, 0.45 * g); add(sfx, whoosh(0.25, up=False), t0 - 0.2, 0.3 * g)
RS = [B['rs%d' % k] for k in range(1, 6)]
# day: the town out and about
add(amb, murmur(B['h2']), 0, 0.5)
add(sfx, scratch(), B['h1b'] - 0.02, 0.45)                  # ...except me.
for x in RS[:4]: reset(x)
add(sfx, whoosh(0.3), B['f1'] - 0.15, 0.25)
for k in range(28): add(sfx, click(), B['f2'] + 0.2 + 0.11 * k * (1 - k / 60), 0.35)   # the clock races 14 hours
meow(B['f3'] + 0.62 * (B['rs3'] - B['f3']))
sigh(B['f4'] + 0.55 * (B['rs4'] - B['f4']))
# night
add(sfx, tinnitus(2.6), B['sys_warn'], 1.1); add(sfx, buzzer(), B['sys_warn'] + 0.1, 0.4)
add(amb, drone(B['silence'] - B['sys_warn']), B['sys_warn'], 1.2)
add(amb, crickets(B['silence'] - B['gone']), B['gone'], 0.5)
for k, d in (('rj', 0.55), ('rw', 0.45), ('rd', 0.6)): add(sfx, pop(), B[k] + d, 0.6); add(sfx, shimmer(), B[k] + d, 0.25)
for d in (0.75, 0.98, 1.21): knock(B['knock'] + d)
add(sfx, whoosh(0.6, up=False), B['c1'], 0.35); hum(B['c1'], 1.2)
for k in ('c2', 'c3'): add(sfx, whoosh(0.3), B[k] - 0.1, 0.25)
amb += 0.10 * wind(N) * np.clip((tt(N) - B['c2']) / 0.3, 0, 1) * np.clip((B['c4'] - tt(N)) / 0.2, 0, 1)
hum(B['c4'], B['last'] - B['c4'] + 0.3)
for tb in heartbeat(B['c1'], B['silence'], 72, 128): add(sfx, lubdub(), tb, 0.6)
for d in (0.9, 1.2): knock(B['last'] + d, 1.2)
add(sfx, creak_bang(), B['open'] + 0.1, 0.35)
for buf in (sfx, amb): buf[secs(B['silence'], B['burst'])] = 0      # no reset. nothing.
R = B['burst']
add(sfx, boom(), R, 0.9); add(sfx, crash(), R, 1.0); add(sfx, air_horn(), R + 0.05, 0.35)
add(sfx, cheer(B['morn'] - R), R + 0.03, 0.8); add(sfx, cheer(1.6), B['crowd'], 0.9)
add(sfx, levelup(), B['found'] + 0.05, 0.6); add(sfx, stamp(), B['head'] + 0.7, 0.6)
add(sfx, jingle(1.4), B['card'], 0.45)
for k in range(3): add(sfx, pop(), B['card'] + 0.4 + k * 0.24, 0.4)
add(amb, murmur(B['morn'] - B['card']) * 0.4, B['card'], 0.5)
add(sfx, shimmer(), B['morn'], 0.35)
# the last RESET rings over the cut into frame one, so the loop is seamless
glitch(RS[4]); add(sfx, whoosh(0.25, up=False), RS[4] - 0.2, 0.3)
tail = np.concatenate([np.zeros(int(0.02 * SR)), bell(52, 1.6, bright=0.9) * 0.45]) + 0
bm = boom(1.6) * 0.45; L = max(len(tail), len(bm)); tl = np.zeros(L); tl[:len(tail)] += tail; tl[:len(bm)] += bm
cut = int((DUR - RS[4]) * SR); add(sfx, tl[:cut], RS[4]); add(sfx, tl[cut:], 0.0)
'''
exec(ARR, G)
exec(tail, G)
