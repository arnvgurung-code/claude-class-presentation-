"""Fallback narrator: voices every timeline line locally with Kokoro (sherpa-onnx).

Usage: python3 audio/tts_kokoro.py <kokoro-multi-lang-v1_0 dir>
Writes audio/vo_kokoro/<id>.wav. The mixer uses these only when audio/vo/<id>.mp3 is missing.
"""
import json, os, re, sys
import numpy as np
import sherpa_onnx
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = sys.argv[1]
SID = 16  # am_michael
cfg = sherpa_onnx.OfflineTtsConfig(
    model=sherpa_onnx.OfflineTtsModelConfig(
        kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
            model=f"{M}/model.onnx", voices=f"{M}/voices.bin", tokens=f"{M}/tokens.txt",
            data_dir=f"{M}/espeak-ng-data", dict_dir=f"{M}/dict",
            lexicon=",".join([os.path.join(ROOT, "audio", "lexicon_extra.txt"), f"{M}/lexicon-us-en.txt", f"{M}/lexicon-zh.txt"])),
        num_threads=2),
    max_num_sentences=1)
tts = sherpa_onnx.OfflineTts(cfg)
TL = json.load(open(os.path.join(ROOT, 'timeline.json')))
out = os.path.join(ROOT, 'audio', 'vo_kokoro'); os.makedirs(out, exist_ok=True)
for line in TL['lines']:
    if 'say' not in line:
        continue
    text = re.sub(r'\[[^\]]*\]\s*', '', line['say']).replace('Santa', 'san ta')
    a = tts.generate(text, sid=SID, speed=1.0)
    x = np.asarray(a.samples, dtype=np.float32)
    wavfile.write(os.path.join(out, line['id'] + '.wav'), a.sample_rate, x)
    print(line['id'], round(len(x) / a.sample_rate, 2), 's', text)
