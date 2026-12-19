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

toll(0.02, 1.2)                                          # he jolts awake
add(amb, drone(B['reveal'] - 0.3), 0.3, 1.3)             # dark bed until the door
add(amb, crickets(B['m2'] - 0.4), 0.4, 0.5)
for k in ('m1', 'm2', 'm3'): add(sfx, whoosh(0.3), B[k] - 0.2, 0.3)
for k in ('m2', 'm3', 'warn'): glitch(B[k]); toll(B[k] + 0.02, 0.5)
glitch(B['m1'], 0.7)
add(sfx, tinnitus(2.4), B['warn'], 1.2); add(sfx, buzzer() if 'buzzer' in globals() else stamp(), B['warn'] + 0.1, 0.4)
add(sfx, creak_bang(), B['corridor'] + 0.1, 0.5)
add(sfx, whistle(0.5), B['chair'] + 0.4, 0.12)           # the whistle, faint, on the empty chair
add(sfx, whoosh(0.6, up=False), B['c1'], 0.35); hum(B['c1'], 0.9)
for k in ('c2', 'c3'): add(sfx, whoosh(0.3), B[k] - 0.1, 0.25)
amb += 0.10 * wind(N) * np.clip((tt(N) - B['m3']) / 0.3, 0, 1) * np.clip((B['warn'] - tt(N)) / 0.2, 0, 1)
amb += 0.10 * wind(N) * np.clip((tt(N) - B['c2']) / 0.3, 0, 1) * np.clip((B['c4'] - tt(N)) / 0.2, 0, 1)
hum(B['c4'], B['cut0'] - B['c4'] + 0.2)                  # the hum, in no language
amb += 0.10 * wind(N) * np.clip((tt(N) - B['follow']) / 0.3, 0, 1) * np.clip((B['cut0'] - tt(N)) / 0.2, 0, 1)
glitch(B['follow'], 0.8)
for tb in heartbeat(B['c1'], B['silence'], 70, 124): add(sfx, lubdub(), tb, 0.6)
add(sfx, power_down(), B['cut0'], 0.7)
for k in range(3): add(sfx, thud(), B['count'][k], 0.7)
for buf in (sfx, amb): buf[secs(B['silence'], B['reveal'])] = 0
R = B['reveal']
# the door bursts open
add(sfx, boom(), R, 0.9); add(sfx, crash(), R, 1.0); add(sfx, creak_bang(), R - 0.05, 0.4)
for o in (0.0, 0.05, 0.11):
    nb = int(0.35 * SR); add(sfx, filt(noise(nb), 'band', [500, 6000]) * np.exp(-tt(nb) * 12), R + 0.2 + o, 0.5)
add(sfx, cheer(B['loop'] - R), R + 0.03, 1.0)
add(sfx, whistle(), R + 0.35, 0.55)                       # the warden blows it
add(sfx, levelup(), B['success'] + 0.05, 0.9)
add(sfx, whoosh(0.28), B['club'] - 0.16, 0.25)
add(sfx, stamp(), B['stamp'], 0.9); add(sfx, boom(2.0), B['stamp'], 0.4)
cz = secs(B['poster'] - 0.2, B['loop']); sfx[cz] *= np.linspace(1, 0.25, len(sfx[cz]))
toll(B['loop'], 1.2)                                      # the bell again: loop 50
for k in range(3): add(sfx, pop(), TL['ctaTime'] + 0.4 + k * 0.24, 0.4)
'''
exec(ARR, G)
exec(tail, G)
