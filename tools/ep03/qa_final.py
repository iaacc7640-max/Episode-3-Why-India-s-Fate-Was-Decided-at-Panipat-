"""Final A12 measurements on master.mp4 -> /tmp/claude-0/ep03/qa.json"""
import json, subprocess, re, numpy as np, sys
M = sys.argv[1]
H = '/home/user/Episode-3-Why-India-s-Fate-Was-Decided-at-Panipat-/'
def sh(a): return subprocess.run(a, capture_output=True, text=True)
pr = json.loads(sh(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', M]).stdout)
v = [s for s in pr['streams'] if s['codec_type'] == 'video'][0]; a = [s for s in pr['streams'] if s['codec_type'] == 'audio'][0]
dur = round(float(pr['format']['duration']), 2)
eb = sh(['ffmpeg', '-hide_banner', '-nostats', '-i', M, '-map', '0:a', '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr
lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', eb)[-1]); tp = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', eb)[-1])
# frames every 0.5 s (gray 480x270) for motion + cuts; every 2 s full darkness
p = sh(['ffmpeg', '-v', 'error', '-i', M, '-vf', 'fps=10,scale=480:270,format=gray', '-f', 'rawvideo', '-']).stdout if False else subprocess.run(['ffmpeg', '-v', 'error', '-i', M, '-vf', 'fps=10,scale=480:270,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
g = np.frombuffer(p, np.uint8).reshape(-1, 270, 480).astype(np.int16)
d = np.array([np.abs(g[i + 1] - g[i]).mean() for i in range(len(g) - 1)])
# cuts = big single-step changes; shot lengths
cut_idx = [i + 1 for i in range(len(d)) if d[i] > 9 and d[i] > 3 * np.median(d[max(0, i - 10):i + 10])]
cuts = [0] + [c / 10 for c in cut_idx] + [dur]
gaps = np.diff(cuts)
still = [round(i / 10, 1) for i in range(0, len(d) - 20, 10) if d[i:i + 20].max() < 0.2]
p2 = subprocess.run(['ffmpeg', '-v', 'error', '-i', M, '-vf', 'fps=0.5,scale=960:540,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
f2 = np.frombuffer(p2, np.uint8).reshape(-1, 540, 960)
mean = [float(x.mean()) for x in f2]; dark = [float(np.percentile(x, 0.1)) for x in f2]
nb = [i * 2 for i, m in enumerate(mean) if m < 45]
dk = [i * 2 for i, x in enumerate(dark) if x >= 35]
trag = [(337.7, 374.55)]
dk_normal = [t for t in dk if not any(a0 <= t < a1 for a0, a1 in trag)]
# visual change every 2-3 s in the first 18 s
early = [c for c in cuts if c < 18.5]
src = open(H + 'tools/ep03/shots.mjs').read()
T = [(s, float(t), ty) for s, t, ty, b in re.findall(r"\['(s\d\d)', ([\d.]+), '(\w+)', '(\w+)'\]", src)]
built_max = max(np.diff([t for _, t, _ in T] + [466.0]))
types = [ty for _, _, ty in T]; run = mx = 1
for i in range(1, len(types)): run = run + 1 if types[i] == types[i - 1] else 1; mx = max(mx, run)
arch = sum(1 for t in types if t == 'archival')
res = {'duration': dur, 'lufs': lufs, 'tp': tp, 'v': f"{v['codec_name']} {v.get('profile')} {v['pix_fmt']} {v['width']}x{v['height']} {v['r_frame_rate']} {int(int(pr['format']['bit_rate'])/1000)} kb/s total", 'a': f"{a['codec_name']} {a.get('profile')} {a['sample_rate']} Hz {a['channels']} ch",
       'detected_cuts': len(cuts) - 2, 'longest_detected_gap': round(float(gaps.max()), 2), 'longest_detected_at': round(float(cuts[int(gaps.argmax())]), 1), 'built_longest_shot': round(float(built_max), 2),
       'still_2s_windows': still, 'near_black_frames': nb, 'darkest_ge35_all': dk, 'darkest_ge35_normal_shots': dk_normal, 'early_cuts': [round(c, 1) for c in early], 'max_type_run': mx, 'archival_shots': arch, 'shots': len(T)}
print(json.dumps(res, indent=1))
json.dump(res, open('/tmp/claude-0/ep03/qa_measure.json', 'w'), indent=1)
