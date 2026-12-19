"""Fallback narrator: voices every timeline line locally with Kokoro (sherpa-onnx).

Usage: python3 audio/tts_kokoro.py <kokoro-multi-lang-v1_0 dir> [line ids...]
Writes audio/vo_kokoro/<id>.wav. The mixer uses these only when audio/vo/<id>.mp3 is missing.
"""
import json, os, re, sys
import numpy as np
import sherpa_onnx, subprocess
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = sys.argv[1]
SID = 18  # am_puck (default narrator)
cfg = sherpa_onnx.OfflineTtsConfig(
    model=sherpa_onnx.OfflineTtsModelConfig(
        kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
            model=f"{M}/model.onnx", voices=f"{M}/voices.bin", tokens=f"{M}/tokens.txt",
            data_dir=f"{M}/espeak-ng-data", dict_dir=f"{M}/dict",
            lexicon=",".join([os.path.join(ROOT, "audio", "lexicon_extra.txt"), f"{M}/lexicon-us-en.txt", f"{M}/lexicon-zh.txt"])),
        num_threads=2),
    max_num_sentences=1)
tts = sherpa_onnx.OfflineTts(cfg)
LINES = json.load(open(os.path.join(ROOT, 'script.json')))
out = os.path.join(ROOT, 'audio', 'vo_kokoro'); os.makedirs(out, exist_ok=True)
ONLY = set(sys.argv[2:])   # optional: voice only these line ids
for line in LINES:
    if ONLY and line['id'] not in ONLY: continue
    text = re.sub(r'\[[^\]]*\]\s*', '', line['say']).replace('Santa', 'san ta')
    a = tts.generate(text, sid=line.get("sid", SID), speed=1.0)
    x = np.asarray(a.samples, dtype=np.float32)
    wavfile.write(os.path.join(out, line['id'] + '.wav'), a.sample_rate, x)
    if line.get('sid', SID) == 14:
        # the sped-up, high-pitched narrator (sample "B fenrir high1"): pitch up x1.32, then x1.08 faster
        w = os.path.join(out, line['id'] + '.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-af', f'asetrate={a.sample_rate}*1.25,aresample={a.sample_rate},atempo=0.92', w + '.tmp.wav'], check=True)
        os.replace(w + '.tmp.wav', w)
        x = x[:int(len(x) / 1.15)]
    print(line['id'], round(len(x) / a.sample_rate, 2), 's', text)
