# TOOLS: In This Town pipeline (cloud, code-rendered)

All commands run from `in-this-town-xmas/`. Run `npm ci` once per fresh container.

| Step | Command | Output |
|---|---|---|
| 1. Script | edit `script.json` (id, say, cap, hl, sid) | the approved lines |
| 2. Voice (free) | `python3 audio/tts_kokoro.py <kokoro-multi-lang-v1_0 dir>` | `audio/vo_kokoro/<id>.wav` |
| 3. Timeline | `python3 tools/build_timeline.py` | `timeline.json`, `out/vo_timing.json` |
| 4. Mix | `python3 audio/make_audio.py` | `audio/mix_vo.wav`, `audio/mix_novo.wav` |
| 5. Stills QA | `node render/render.cjs --stills 1.3,5.0,… --scale 0.5` | `out/stills/*.jpg` |
| 6. Full render | `node render/render.cjs --from 0 --to <dur> --out out/video_silent.mp4` (background) | silent MP4 |
| 7. Mux | `ffmpeg -i out/video_silent.mp4 -i audio/mix_vo.wav -c:v copy -c:a aac -shortest out/final.mp4` | final MP4 |

## Files
- Scenes and sets: `render/sets.js`, `town.js`, `club.js`, `env.js`. Characters: `render/characters.js`. Captions and HUD: `render/overlay.js`. Shot list: `render/main.js`.
- Event text and end card: `config.json`.
- Narrator: Kokoro sid for the chosen voice, set in `audio/tts_kokoro.py`. The current pick is **Fenrir "high 1"** (sped up and pitched up).

## Rules
- **Format:** 1080×1920, 30 fps, 9:16. Keep captions and the HUD inside the safe zone (top 250 px and bottom 400 px clear).
- **Render in the background:** start one detached render, wait for it to finish, then read the log. Never poll frame by frame.
- **QA from contact sheets:** one ~1400 px wide sheet of 8–12 frames per set, then fix everything in one pass. Don't open full-res frames one by one.
- **Audio:** the final file carries voice + SFX only. The user adds "Numbers" by TEMPOREX in Instagram at ~20–30%, with the loud part on the reveal.
- **Disk:** clear `out/frames` after the mux. `out/` is git-ignored.
