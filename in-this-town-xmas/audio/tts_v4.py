"""Kokoro voices for plot v4. Usage: python3 audio/tts_v4.py <kokoro dir>"""
import os, sys, subprocess, numpy as np, sherpa_onnx
from scipy.io import wavfile
M = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vo_kokoro')
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
    kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=f"{M}/model.onnx", voices=f"{M}/voices.bin",
    tokens=f"{M}/tokens.txt", data_dir=f"{M}/espeak-ng-data", dict_dir=f"{M}/dict",
    lexicon=f"{M}/lexicon-us-en.txt"), num_threads=2), max_num_sentences=1))
def gen(text, sid, speed=1.0):
    a = tts.generate(text, sid=sid, speed=speed); return np.asarray(a.samples, np.float32), a.sample_rate
def up(path, rate=1.15, tempo=1.08):
    subprocess.run(['ffmpeg','-v','error','-y','-i',path,'-af',f'asetrate=24000*{rate},aresample=24000,atempo={tempo}',path+'.t.wav'],check=True); os.replace(path+'.t.wav',path)
LINES = {'jake1': ("Tonight. You in?", 11), 'jake2': ("You can't dodge your own plans.", 11),
         'jake3': ("Free next week?", 11), 'man': ("I'm drowning in work!", 16), 'woman': ("I'm starving!", 3)}
for k, (t, sid) in LINES.items():
    x, sr = gen(t, sid); p = os.path.join(OUT, k + '.wav'); wavfile.write(p, sr, x); up(p); print(k, round(len(x)/sr, 2))
mix = None
for i, sid in enumerate([3,4,7,10,11,13,16,19,24,27]):
    x, sr = gen("HE'S COMING!!", sid, 1.2); x = np.pad(x, (int(i*0.012*sr), 0))
    mix = x if mix is None else (np.pad(mix, (0, max(0, len(x)-len(mix)))) + np.pad(x, (0, max(0, len(mix)-len(x)))))
mix = mix / np.abs(mix).max() * 0.9; p = os.path.join(OUT, 'crowd2.wav'); wavfile.write(p, sr, mix.astype(np.float32)); up(p, 1.1*1.15, 1.08); print('crowd2', round(len(mix)/sr, 2))
