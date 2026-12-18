"""Lays out the whole reel ("The party experiment") from the narrator line lengths.

  python3 tools/build_timeline.py        -> timeline.json and out/vo_timing.json

Slots come from the vidIQ (Liam) file lengths in audio/vo/manifest.json: the
estimated padding is taken off and the lines are tightened by TEMPO. The mixer
fits whatever source it uses (vidIQ mp3 or the local Kokoro fallback) into these
slots, so the picture does not depend on which voice is in the final mix.
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAN = json.load(open(os.path.join(ROOT, 'audio', 'vo', 'manifest.json')))['lines']
TEMPO, PAD = 1.07, 0.20
BPM = 128; BT = 60 / BPM
FPS = 30

# line 3 is the Liam take with the word "science" cut out ("any student"), ~0.4 s shorter
SAY = {'l3': "[excited] So I did what any student would do."}
EST = {'l3': MAN['l3']['dur'] - 0.40}
def slot(i): return round((EST.get(i, MAN[i]['dur']) - PAD) / TEMPO, 3)

CAP = {
    'l1': ("in this town, everybody goes out partying\u2026", ["town,", "partying\u2026"]),
    'l2': ("\u2026except me.", ["me."]),
    'l3': ("so i did what any student would do.", ["student"]),
    'e1': ("experiment #1: a party in my room!", ["#1:"]),
    'r1': ("result\u2026 the warden.", ["warden."]),
    'e2': ("experiment #2: the roof!", ["#2:"]),
    'r2': ("result\u2026 the monkeys.", ["monkeys."]),
    'e3': ("experiment #3: wait for snow.", ["#3:", "snow."]),
    'r3': ("result\u2026 it never snows here.", ["never"]),
    'm1': ("experiments #4 to #22\u2026", ["#4", "#22\u2026"]),
    'm2': ("don't ask.", ["ask."]),
    'f1': ("experiment #23. final attempt.", ["#23."]),
    'c1': ("conclusion: in this town, everybody goes out partying\u2026 even me!", ["even", "me!"]),
}

lines, at = [], {}
def put(i, start, y=430, **kw):
    d = slot(i)
    cap, hl = CAP[i]
    lines.append(dict(id=i, start=round(start, 3), dur=d, end=round(start + d + 0.25, 3), say=SAY.get(i, MAN[i]['say']), cap=cap, hl=hl, y=y, **kw))
    at[i] = (start, start + d)
    return start + d

b = {}
t = put('l1', 0.08)
t = put('l2', t + 0.14)                 # cut to the watcher; the music stops
t = put('l3', t + 0.12)
b['title'] = round(t + 0.06, 3)         # THE PARTY EXPERIMENT stamp, theme starts
b['grid'] = b['title']                  # beat grid for the room and roof parties
t = put('e1', b['title'] + 0.42)
b['room'] = at['e1'][0]
t = put('r1', t + 0.10)
b['scratch1'] = at['r1'][0]; b['door'] = round(at['r1'][0] + 0.95, 3); b['fail1'] = round(t + 0.02, 3)
t = put('e2', t + 0.34)
b['roof'] = at['e2'][0]
t = put('r2', t + 0.10)
b['scratch2'] = at['r2'][0]; b['monkeys'] = round(at['r2'][0] + 0.55, 3); b['fail2'] = round(t + 0.02, 3)
t = put('e3', t + 0.34)
b['road'] = at['e3'][0]
t = put('r3', t + 0.10)
b['leaf'] = round(at['r3'][0] + 0.35, 3); b['fail3'] = round(t + 0.02, 3)
t = put('m1', t + 0.35)

# the montage: experiments #4..#22, fast enough that you have to pause to read them
LAB = [
    (4, "party in the library", "shhh."), (5, "silent disco", "too silent."), (6, "9 pm party", "curfew."),
    (7, "karaoke night", "warden again."), (8, "mess party", "dal ran out."), (9, "the roof, again", "monkeys, again."),
    (10, "bonfire", "the wind won."), (11, "huss huss huss", "no."), (12, "invited everyone", "1 came. it was me."),
    (13, "party on the bus", "missed the bus."), (14, "zoom party", "you're on mute."), (15, "asked santa", "left on read."),
    (16, "party before exams", "exams won."), (17, "dance-off with the warden", "warden won."), (18, "maggi party", "the monkeys ate it."),
    (19, "fake snow", "it was flour."), (20, "party playlist", "aux got stolen."), (21, "said \u201ci don't party\u201d", "they believed me."),
    (22, "chemistry party", "BOOM"),
]
cards, c = [], at['m1'][0] + 0.88
for n, lab, res in LAB:
    d = 5 / FPS if n <= 10 else (0.80 if n == 11 else (3 / FPS if n < 22 else 0.30))
    cards.append(dict(n=n, label=lab, result=res, t0=round(c, 3), t1=round(c + d, 3)))
    c += d
b['montage0'] = cards[0]['t0']; b['huss'] = cards[7]['t0']; b['boom'] = round(c, 3)
t = put('m2', b['boom'] + 0.30)
b['soot'] = b['boom']
t = put('f1', t + 0.20)
b['final'] = at['f1'][0]
b['cut0'] = round(t + 0.08, 3)          # the power cut runs down the hill
b['cut1'] = round(b['cut0'] + 1.0, 3)
b['count'] = [round(b['cut1'] + 0.10 + k * BT, 3) for k in range(3)]
b['silence'] = round(b['count'][2] + BT, 3)
R = round(b['silence'] + 0.24, 3)
b['reveal'] = R
b['success'] = round(R + 0.42, 3)
b['club'] = round(R + 1.20, 3)
t = put('c1', R + 0.62, y=450, size=80)
b['cta'] = round(t - 0.30, 3)
b['loop'] = round(b['cta'] + 2.95, 3)
DUR = round(b['loop'] + 0.50, 3)

# 3-2-1 over the blackout cuts
for k, n in enumerate(['3', '2', '1']):
    t0 = b['count'][k]
    lines.append(dict(id='c' + n + 'n', start=t0, end=round(t0 + BT - 0.02, 3), cap=n, hl=['1'] if n == '1' else [], y=560, size=280))

b = {k: (round(v, 3) if isinstance(v, float) else v) for k, v in b.items()}
TL = dict(fps=FPS, bpm=BPM, duration=DUR, tempo=TEMPO, beats=b, montage=cards, lines=lines,
          revealTime=R, ctaTime=b['cta'], dropTime=R)
json.dump(TL, open(os.path.join(ROOT, 'timeline.json'), 'w'), indent=1, ensure_ascii=False)
os.makedirs(os.path.join(ROOT, 'out'), exist_ok=True)
VO = {l['id']: {'start': l['start'], 'dur': l['dur']} for l in lines if 'say' in l}
json.dump(VO, open(os.path.join(ROOT, 'out', 'vo_timing.json'), 'w'), indent=1)
for l in lines:
    if 'say' in l: print(f"{l['id']:3s} {l['start']:6.2f} +{l['dur']:.2f}  {l['cap']}")
print({k: v for k, v in b.items()})
print('duration', DUR)
