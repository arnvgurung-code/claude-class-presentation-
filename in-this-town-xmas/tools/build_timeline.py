"""Lays out the whole reel ("The disappearances") from the narrator line lengths.

  python3 tools/build_timeline.py        -> timeline.json and out/vo_timing.json

The lines are in script.json. A line's slot comes from its Liam take
(audio/vo/<id>.mp3, padding taken off, tightened by TEMPO) when there is one;
until then it is estimated from the local Kokoro take (audio/vo_kokoro/<id>.wav),
which reads faster than Liam. The mixer fits whatever voice it uses into these slots.
"""
import json, os, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = {l['id']: l for l in json.load(open(os.path.join(ROOT, 'script.json')))}
TEMPO, PAD, KOKORO_TO_LIAM = 1.07, 0.20, 1.0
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
b['wake'] = 0.0                          # black, a bell, he jolts awake
t = put('hk1', 0.45)
b['hookEnd'] = round(t + 0.1, 3)
t = put('hk2', b['hookEnd'])            # at the window, hollow-eyed
b['m1'] = round(t + 0.25, 3); t = put('m1', b['m1'] + 0.1)     # LOOP 3: stayed in
b['m2'] = round(t + 0.35, 3); t = put('m2', b['m2'] + 0.1)     # LOOP 9: slept
b['m3'] = round(t + 0.35, 3); t = put('m3', b['m3'] + 0.1)     # LOOP 17: ran into the fog
b['warn'] = round(t + 0.35, 3); t = put('sys_warn', b['warn'] + 0.15, y=-999)
b['corridor'] = round(t + 0.3, 3); t = put('gone', b['corridor'] + 0.1)
b['chair'] = round(t + 0.2, 3); t = put('alone', b['chair'] + 0.1)
b['c1'] = round(t + 0.3, 3); t = put('c1', b['c1'] + 0.15)     # a green beam over the hostel
b['c2'] = round(t + 0.3, 3); t = put('c2', b['c2'] + 0.15)     # pointed ears in the fog
b['c3'] = round(t + 0.3, 3); t = put('c3', b['c3'] + 0.15)     # tracks round the road sign
b['c4'] = round(t + 0.3, 3); t = put('c4', b['c4'] + 0.15)     # the hum
b['follow'] = round(t + 0.35, 3); t = put('follow', b['follow'] + 0.1)
b['cut0'] = round(t + 0.2, 3)
b['count'] = [round(b['cut0'] + 0.5 + k * BT * 1.2, 3) for k in range(3)]
put('count', b['count'][0] - 0.05, y=-999)
b['silence'] = round(b['count'][2] + BT * 1.2, 3)
R = round(b['silence'] + 0.3, 3)
b['reveal'] = R
b['success'] = round(R + 0.35, 3)
put('sys_win', b['success'], y=-999)
b['club'] = round(R + 1.4, 3)
t = put('found', b['club'] + 0.05)
b['poster'] = round(t + 0.3, 3); t = put('twist', b['poster'] + 0.1)
b['stamp'] = round(t - 0.6, 3)
b['loop'] = round(t + 0.6, 3)            # bell: he jolts awake, the first frame again
t = put('cta', b['loop'] + 0.2, y=450, size=84)
b['cta'] = round(b['loop'] + 0.1, 3)
DUR = round(t + 1.4, 3)
# beats the sets still read, mapped onto this plot (1e3 = never)
b.update(disappear=b['hookEnd'], bed=b['m1'], case=1e3, missing1=b['corridor'], missing2=b['chair'], grid=b['c1'],
         casefile=b['c1'], roof=1e3, band=1e3, monkeys=1e3, road=b['c2'], bass=b['c1'], cut1=round(b['cut0'] + 0.5, 3))

# 3-2-1 over the blackout cuts
for k, n in enumerate(['3', '2', '1']):
    t0 = b['count'][k]
    lines.append(dict(id='c' + n + 'n', start=t0, end=round(t0 + BT - 0.02, 3), cap=n, hl=['1'] if n == '1' else [], y=560, size=280))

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
