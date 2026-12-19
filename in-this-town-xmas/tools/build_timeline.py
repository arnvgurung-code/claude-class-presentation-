"""Lays out the whole reel ("Loop 49: next time") from the narrator line lengths.

  python3 tools/build_timeline.py        -> timeline.json and out/vo_timing.json

The lines are in script.json. A line's slot comes from its Liam take
(audio/vo/<id>.mp3, padding taken off, tightened by TEMPO) when there is one;
until then it is estimated from the local Kokoro take (audio/vo_kokoro/<id>.wav),
which reads faster than Liam. The mixer fits whatever voice it uses into these slots.
"""
import json, os, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = {l['id']: l for l in json.load(open(os.path.join(ROOT, 'script.json')))}
TEMPO, PAD, KOKORO_TO_LIAM = 1.0, 0.05, 1.0
BPM = 128; BT = 60 / BPM
FPS = 30


def length(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                                capture_output=True, text=True, check=True).stdout)


def slot(i):
    liam = os.path.join(ROOT, 'audio', 'vo', i + '.mp3')
    if os.path.exists(liam): return round((length(liam) - PAD) / TEMPO, 3)
    return round(length(os.path.join(ROOT, 'audio', 'vo_kokoro', i + '.wav')) * KOKORO_TO_LIAM, 3)


lines, at = [], {}
def put(i, start, y=430, **kw):
    d = slot(i); s = SCRIPT[i]
    lines.append(dict(id=i, start=round(start, 3), dur=d, end=round(start + d + 0.25, 3), say=s['say'], cap=s['cap'], hl=s['hl'], y=y, **kw))
    at[i] = (start, start + d)
    return start + d

b = {}
def go(i, gap=0.12, lead=0.08, **kw):
    """a shot cut `gap` after the last line, then line i starting `lead` into the shot"""
    global t
    b[i] = round(t + gap, 3); t = put(i, b[i] + lead, **kw); return b[i]
t = 0.0
b['h1a'] = 0.0; t = put('h1a', 0.25)                   # day, the whole town, a crowd
b['yes'] = round(0.25 + 0.8 * (t - 0.25), 3)            # the whole town jumps: YES!
go('h1b', 0.05, 0.05)                                    # hard cut: him, alone, deadpan
go('h2a', 0.15)                                          # the town frozen mid-air
go('h2b', 0.05, 0.05)                                    # the reset montage
go('h2c', 0.05, 0.05)                                    # 46
for k, f in enumerate(['f1', 'f2', 'f3', 'f4', 'f5'], 1):
    go(f, 0.2)
    b['rs%d' % k] = round(t + 0.2, 3); t = put('rs%d' % k, b['rs%d' % k] + 0.12, y=-999) + 0.1   # RESET: he jolts up in bed
go('sys_warn', 0.15, 0.25, y=-999)
go('gone', 0.25)
for r in ('rj', 'rw', 'rd'): go(r, 0.12, 0.05)            # each one blinks out
go('knock', 0.3)
for c in ('c1', 'c2', 'c3', 'c4'): go(c, 0.25)
go('last', 0.3)
go('open', 0.2)
b['silence'] = round(t + 0.1, 3); t = b['silence'] + 0.9   # no RESET. nothing.
b['burst'] = round(t, 3); t += 0.7                       # the door: elves, light, noise
go('jake', 0.0, 0.05)
go('crowd', 0.08, 0.05, size=120)
go('found', 0.2)
go('head', 0.15)
b['card'] = round(t + 0.25, 3); t = b['card'] + 2.8   # end card over the party
go('morn', 0.4)
go('end', 0.2)
b['rs6'] = round(t + 0.15, 3); t = put('rs6', b['rs6'] + 0.1, y=-999)
DUR = round(t + 0.12, 3)                                 # cut on RESET straight into frame one: it loops
b['loop'] = DUR; b['cta'] = b['card']
R = b['burst']
b.update(grid=1e3, hookEnd=b['h1b'])   # names the old mixer library still reads
b = {k: (round(v, 3) if isinstance(v, float) else v) for k, v in b.items()}
TL = dict(fps=FPS, bpm=BPM, duration=DUR, tempo=TEMPO, beats=b, montage=[], lines=lines,
          revealTime=R, ctaTime=b['cta'], dropTime=R)
json.dump(TL, open(os.path.join(ROOT, 'timeline.json'), 'w'), indent=1, ensure_ascii=False)
os.makedirs(os.path.join(ROOT, 'out'), exist_ok=True)
VO = {l['id']: {'start': l['start'], 'dur': l['dur']} for l in lines if 'say' in l}
json.dump(VO, open(os.path.join(ROOT, 'out', 'vo_timing.json'), 'w'), indent=1)
for l in lines:
    if 'say' in l: print(f"{l['id']:6s} {l['start']:6.2f} +{l['dur']:.2f}  {l['cap']}")
print({k: v for k, v in b.items()})
print('duration', DUR)
