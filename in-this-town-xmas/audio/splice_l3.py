"""Line 3 fix, free: the paid take says "So I did what any science student would do."
Cut "science" out so it says "...any student would do."

The take has three hissy (sibilant) stretches: "S|o", "sc|ience" and the joined
"-ce st-" of "science student". We cut from the start of the second to 100 ms before
the end of the third, keeping the "s" of "student".

  python3 audio/splice_l3.py   -> audio/vo/l3_student.wav
"""
import os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(ROOT, 'audio', 'vo', 'l3.mp3'), '-f', 'f32le',
                      '-ac', '1', '-ar', str(SR), '-'], check=True, capture_output=True).stdout
x = np.frombuffer(raw, np.float32).astype(np.float64)
hi = sosfilt(butter(4, 4000, 'high', fs=SR, output='sos'), x)
hop = int(0.01 * SR); nf = len(x) // hop
eh = np.array([np.sqrt((hi[i * hop:(i + 1) * hop] ** 2).mean()) for i in range(nf)])
ea = np.array([np.sqrt((x[i * hop:(i + 1) * hop] ** 2).mean()) for i in range(nf)])
sib = (eh / (ea + 1e-9) > 0.45) & (ea > ea.max() * 0.02)
regs, i = [], 0                                   # runs of sibilant frames
while i < nf:
    if sib[i]:
        j = i
        while j < nf and sib[j]: j += 1
        regs.append([i, j]); i = j
    else: i += 1
merged = []                                       # join runs split by < 25 ms
for r in regs:
    if merged and (r[0] - merged[-1][1]) * 10 < 25: merged[-1][1] = r[1]
    else: merged.append(r)
S = [(a * hop / SR, b * hop / SR) for a, b in merged if (b - a) * 10 >= 45]
dur = len(x) / SR
print('take', round(dur, 3), 's; sibilant stretches:', [(round(a, 3), round(b, 3)) for a, b in S])
if len(S) != 3 or not (0.35 * dur <= S[1][0] <= 0.75 * dur):
    sys.exit('splice check failed: expected 3 sibilant stretches with the 2nd mid-line; not writing')
c0, c1 = S[1][0], S[2][1] - 0.10
i0, i1 = int(c0 * SR), int(c1 * SR); xf = int(0.01 * SR)
fade = np.linspace(0, 1, xf)
y = np.concatenate([x[:i0 - xf], x[i0 - xf:i0] * (1 - fade) + x[i1:i1 + xf] * fade, x[i1 + xf:]])
wavfile.write(os.path.join(ROOT, 'audio', 'vo', 'l3_student.wav'), SR, (y * 32767).astype(np.int16))
print(f'cut {c0:.3f}-{c1:.3f} s ({c1 - c0:.3f} s); new take {len(y) / SR:.3f} s -> audio/vo/l3_student.wav')
