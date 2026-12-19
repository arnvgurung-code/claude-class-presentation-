"""Sound for plot v4: voice + SFX, NO music (the user adds "Numbers" by Temporex in Instagram).
  python3 audio/make_v4.py -> audio/mix_vo.wav (voice + SFX), audio/mix_novo.wav (SFX only)"""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'make_audio.py')).read()
lib = src[:src.index("# the hook's track is the club track")]
tail = src[src.index("# ---------------- narrator ----------------"):].replace("('mix_nomusic.wav', mix_nomusic)", "")
l49 = open(os.path.join(HERE, 'make_loop49.py')).read()
defs = l49[l49.index("ARR = r'''") + 10:l49.index("RS = [B['rs%d'")]
G = {'__file__': os.path.join(HERE, 'make_audio.py'), '__name__': 'v4'}
exec(lib, G); exec(defs, G)
ARR = r'''
def siren(t0, dur):
    n = int(dur * SR); t = tt(n); f = np.where((t * 2.2) % 1 < 0.5, 960, 720)
    x = filt(sq(1, t) * 0 + np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 'low', 2500) * np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / 0.2)
    add(sfx, x, t0, 0.07)
def paper(t0):
    n = int(0.9 * SR); x = filt(noise(n), 'band', [1500, 8000]) * np.exp(-tt(n) * 3) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * tt(n)))
    add(sfx, x, t0, 0.35)
def tear(t0):
    n = int(0.45 * SR); x = filt(noise(n), 'band', [900, 6000]) * (np.abs(np.sin(2 * np.pi * 31 * tt(n))) ** 3) * np.exp(-tt(n) * 4)
    add(sfx, x, t0, 0.6)
def hit(t0, g=1.0): add(sfx, crash(), t0, 0.8 * g); add(sfx, thud(), t0, 0.9 * g); add(sfx, boom(1.2), t0, 0.5 * g)
add(amb, murmur(B['l8']) * np.clip((B['l7'] - tt(int(B['l8'] * SR))) / 0.05, 0, 1), 0, 0.5)
add(sfx, whoosh(0.35, up=False), B['manCrash'] - 0.3, 0.35); hit(B['manCrash']); paper(B['manCrash'] + 0.05)
add(sfx, bomb_whistle(0.45), B['bunCrash'] - 0.45, 0.35); hit(B['bunCrash'], 1.1)
add(sfx, scratch(), B['stare'], 0.5)
add(sfx, shimmer(), B['l3'] + 0.2, 0.35); add(sfx, lubdub(), B['l3'] + 1.6, 0.7)
for k in ('l4', 'l5', 'l6', 'l7', 'l8'): add(sfx, stamp(), B[k] + 0.05, 0.45)
add(sfx, whoosh(0.4, up=False), B['hairCrash'] - 0.35, 0.3); hit(B['hairCrash'], 0.9); add(sfx, pop(), B['hairCrash'] + 0.1, 0.5)
add(sfx, whoosh(0.2), B['stuff'], 0.25); add(sfx, levelup(), B['back'], 0.35)
siren(B['l5'] + 0.1, B['ambStop'] - B['l5'] + 0.6); add(sfx, thud(), B['ambStop'], 0.8)
add(sfx, pop(), B['granHand'], 0.5)
toll(B['l6'] + 0.25, 0.9); toll(B['l6'] + 1.5, 0.6)
add(sfx, whoosh(0.5), B['l7'] - 0.1, 0.4); add(sfx, shimmer(), B['l7'] + 0.3, 0.3); add(amb, drone(B['l8'] - B['l7']), B['l7'], 0.6)
add(amb, crickets(B['burst'] - B['l8']), B['l8'], 0.5)
amb += 0.08 * wind(N) * np.clip((tt(N) - B['l8']) / 0.3, 0, 1) * np.clip((B['burst'] - tt(N)) / 0.2, 0, 1)
tear(B['read'] - 0.45); add(sfx, shimmer(), B['read'], 0.5)
for tb in heartbeat(B['read'], B['burst'] - 0.5, 80, 130): add(sfx, lubdub(), tb, 0.6)
for buf in (sfx, amb): buf[secs(B['burst'] - 0.45, B['burst'])] = 0
R = B['burst']
add(sfx, boom(), R, 0.9); add(sfx, crash(), R, 1.0); add(sfx, air_horn(), R + 0.05, 0.35); add(sfx, cheer(B['jake3'] - R), R + 0.03, 0.8)
add(sfx, jingle(1.4), B['card'], 0.45)
for k in range(3): add(sfx, pop(), B['card'] + 0.4 + k * 0.24, 0.4)
add(amb, murmur(DUR - B['jake3']) * 0.5, B['jake3'], 0.5)
# "I'm... busy." -> the crash rings over the cut into frame one: a seamless loop
add(sfx, whoosh(0.3, up=False), B['busy'] - 0.3, 0.35)
tl = crash() * 0.8; bm = boom(1.4) * 0.5; L = max(len(tl), len(bm)); x = np.zeros(L); x[:len(tl)] += tl; x[:len(bm)] += bm
cut = int((DUR - B['busy']) * SR); add(sfx, x[:cut], B['busy']); add(sfx, x[cut:], 0.0)
'''
exec(ARR, G); exec(tail, G)
