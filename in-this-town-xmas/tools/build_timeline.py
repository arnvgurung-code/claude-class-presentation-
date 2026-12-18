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
TEMPO, PAD, KOKORO_TO_LIAM = 1.07, 0.20, 1.12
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
t = put('hk1', 0.08)                    # binocular POV: the crowd heading out (the answer, in plain sight)
b['hookEnd'] = round(t + 0.12, 3)
t = put('hk2', b['hookEnd'])            # cut to his window; the far-off party cuts out
b['disappear'] = round(at['hk2'][0] + 0.55 * (at['hk2'][1] - at['hk2'][0]), 3)
t = put('gone1', t + 0.22)              # the roommate's empty bed, glitter on the pillow
b['bed'] = at['gone1'][0]; b['missing1'] = round(t - 0.30, 3)
t = put('gone2', t + 0.18)              # the empty corridor, one party hat
b['corridor'] = at['gone2'][0]
t = put('gone3', t + 0.12)              # the warden's empty chair: his cap and whistle
b['chair'] = at['gone3'][0]; b['missing2'] = round(t - 0.25, 3)
t = put('inv', t + 0.20)                # goggles down, CASE FILE, the groove starts
b['case'] = at['inv'][0]; b['grid'] = round(t + 0.04, 3); b['casefile'] = b['grid']
t = put('clue1', b['grid'] + 0.30)      # the roof: a glowing 23 DEC wristband
b['roof'] = at['clue1'][0]; b['band'] = round(at['clue1'][0] + 1.05, 3)
t = put('clue2', t + 0.16)              # monkeys in party hats on the water tank
b['monkeys'] = at['clue2'][0]
t = put('clue3', t + 0.16)              # the road: bass from the valley; pull back past the sign
b['road'] = at['clue3'][0]; b['bass'] = round(at['clue3'][0] + 0.75, 3)
t = put('follow', t + 0.14)             # he follows it
b['follow'] = at['follow'][0]
b['cut0'] = round(t + 0.30, 3)          # the power cut runs down the hill and across the town
b['cut1'] = round(b['cut0'] + 1.0, 3)
b['count'] = [round(b['cut1'] + 0.10 + k * BT, 3) for k in range(3)]
b['silence'] = round(b['count'][2] + BT, 3)
R = round(b['silence'] + 0.24, 3)
b['reveal'] = R
b['success'] = round(R + 0.42, 3)       # FOUND
b['club'] = round(R + 1.20, 3)
t = put('found', b['club'] + 0.10)
t = put('cta', t + 0.18, y=450, size=84)
# the caption is only the last sentence: its words come in over the second half of the line
c = lines[-1]; nw = len(c['cap'].split()); c['words'] = [round(c['start'] + c['dur'] * (0.5 + 0.42 * k / nw), 3) for k in range(nw)]
b['cta'] = at['cta'][0]
b['loop'] = round(t + 0.70, 3)
DUR = round(b['loop'] + 0.50, 3)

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
