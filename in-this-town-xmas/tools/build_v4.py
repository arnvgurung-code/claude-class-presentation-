"""Timeline for plot v4 ("every excuse you say comes true"). Writes timeline.json."""
import json, subprocess, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def dur(p): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',os.path.join(R,p)],capture_output=True,text=True).stdout)
K, V = 'audio/vo_kokoro/', 'audio/vo/'
# id, file, gap before, caption, highlight words, caption y
SEQ = [('l1',V+'l1.mp3',0.2,'in this town, every excuse you say comes true.',['excuse','true.'],430),
 ('l2',V+'l2.mp3',0.1,'everyone watches what they say. except me.',['me.'],430),
 ('l3',V+'l3.mp3',0.1,"because tonight, I'm going to need a lot of excuses.",['tonight,','excuses.'],430),
 ('jake1',K+'jake1.wav',0.25,'"tonight. you in?"',['in?"'],1500),
 ('l4',V+'l4.mp3',0.15,'"I\'m washing my hair."',['hair."'],430),
 ('l5',V+'l5.mp3',1.6,'"my grandma\'s sick."',['sick."'],430),
 ('l6',V+'l6.mp3',2.0,'"I\'m dead."',['dead."'],430),
 ('l7',V+'l7.mp3',2.0,'"I\'m on the moon."',['moon."'],430),
 ('l8',V+'l8.mp3',2.0,"okay. I'm out of excuses.",['out'],430),
 ('l9',V+'l9.mp3',0.5,'"fine. I have plans."',['plans."'],430),
 ('jake2',K+'jake2.wav',1.2,'"you can\'t dodge your own plans."',['own','plans."'],1500),
 ('crowd2',K+'crowd2.wav',0.3,"HE'S COMING!!",["COMING!!"],430),
 ('jake3',K+'jake3.wav',3.0,'"free next week?"',['week?"'],1500),
 ('l10',V+'l10.mp3',0.2,'"I\'m… busy."',['busy."'],430)]
t, lines, b = 0.0, [], {}
for i, f, g, cap, hl, y in SEQ:
    t += g; d = dur(f); lines.append(dict(id=i, say=cap, file=f, start=round(t,3), dur=round(d,3), end=round(t+d+0.25,3), cap=cap, hl=hl, y=y)); b[i] = round(t,3); t += d
b['loop'] = DUR = round(t + 0.35, 3); b['grid'] = 1e3; b['hookEnd'] = b['l2']
b['manCrash'] = 0.12; b['bunCrash'] = b['l2'] + 0.35; b['stare'] = b['l2'] + 1.35
b['hairCrash'] = b['l4'] + 0.75; b['stuff'] = b['l4'] + 1.4; b['back'] = b['l4'] + 2.1
b['ambStop'] = b['l5'] + 1.1; b['granHand'] = b['l5'] + 2.3
b['read'] = b['l9'] + 1.4; b['burst'] = b['crowd2'] - 0.1; b['card'] = b['crowd2'] + 1.0; b['busy'] = b['l10'] + 0.55
for a_, b_ in zip(lines, lines[1:]): a_['end'] = round(min(a_['end'], b_['start'] - 0.03), 3)
for l in lines:
    if l['id'] in ('l9',): l['end'] = round(b['read'] - 0.05, 3)
json.dump(dict(fps=30, bpm=128, duration=DUR, tempo=1.0, beats=b, lines=lines, ctaTime=b['card'], revealTime=b['burst'], dropTime=b['burst'], montage=[]), open(os.path.join(R,'timeline.json'),'w'), indent=1)
print(DUR, {k: v for k, v in b.items()})
