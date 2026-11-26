"""Episode 3 score + SFX + final mix. Usage: python3 -I mix.py <out.wav>
Narration from /tmp/claude-0/ep03/narration.wav (Kokoro, 24 kHz) -> 48 kHz.
"""
import sys, json, os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import audio as A
import pyloudnorm as pyln

SR = A.SR
END = 466.0
N = int(END * SR)
tm = json.load(open(os.path.join(HERE, 'timing.json')))
sfx = json.load(open(os.path.join(HERE, '..', '..', 'episodes', 'ep03-panipat', 'sfx.json')))

# ---------------- narration
v, vsr = sf.read('/tmp/claude-0/ep03/narration.wav')
v = resample_poly(v.astype(np.float64), SR, vsr)
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]

# ---------------- score: beats -> (chords, character)
Hz = lambda n: 440 * 2 ** ((n - 69) / 12)
D2, A2, F2, G2, C3, Bb2, E2 = 38, 45, 41, 43, 48, 46, 40
chords = {  # midi notes
    'Dm': [50, 53, 57], 'Bb': [46, 50, 53], 'F': [53, 57, 60], 'C': [48, 52, 55], 'Gm': [43, 50, 55], 'A': [45, 49, 52], 'Am': [45, 48, 52], 'Eb': [51, 55, 58],
}
plan = [  # start, end, progression, drone root, bright, perc (density/s), mood gain
    (0.0, 19.3, ['Dm', 'Dm', 'Bb', 'A'], D2, 1200, 'build', 1.0),
    (19.3, 78.45, ['Dm', 'Bb', 'F', 'C', 'Dm', 'Gm', 'A', 'Dm'], D2, 1600, None, 0.9),
    (78.45, 135.4, ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Gm', 'A'], F2, 2000, 'pulse', 0.85),
    (135.4, 194.9, ['Dm', 'Eb', 'Dm', 'Gm', 'Dm', 'Eb', 'A', 'A'], D2, 1300, None, 0.9),
    (194.9, 236.1, ['Gm', 'Eb', 'Dm', 'A', 'Gm', 'A'], G2, 1500, 'pulse', 0.95),
    (236.1, 284.0, ['Dm', 'C', 'Bb', 'C', 'Dm', 'F', 'C', 'A'], D2, 2000, 'march', 0.95),
    (284.0, 337.7, ['Gm', 'Dm', 'Eb', 'Bb', 'Gm', 'A', 'Dm', 'A'], G2, 1500, 'drums', 0.95),
    (337.7, 349.9, ['Dm', 'Bb', 'A'], D2, 1500, 'battle', 1.0),
    (349.9, 374.55, ['Dm', 'Gm', 'Bb', 'A', 'Dm'], D2, 900, None, 0.8),
    (374.55, 416.75, ['F', 'C', 'Dm', 'Bb', 'F', 'C'], F2, 1900, None, 0.85),
    (416.75, END, ['Dm', 'Bb', 'F', 'C', 'Gm', 'A', 'Dm'], D2, 1500, None, 0.85),
]
music = np.zeros(N)
for (a, b, prog, root, bright, perc, g) in plan:
    d = b - a; seg = d / len(prog)
    for k, ch in enumerate(prog):
        t0 = a + k * seg - (0.6 if k else 0)
        x = A.string_pad([Hz(n) for n in chords[ch]], seg + (1.2 if k else 0.6), bright=bright)
        A.place(music, x * 0.05 * g, max(0, t0))
    A.place(music, A.drone(Hz(root), d + 1) * 0.06 * g, a)
    if perc:
        rate = {'build': None, 'pulse': 0.9, 'march': 1.6, 'drums': 1.2, 'battle': 2.4}[perc]
        if perc == 'build':  # cold open: drums building 2.5 -> 15 s then stop for the sting
            tt = 2.5
            while tt < 15.5:
                A.place(music, A.taiko(0.9, 62) * (0.10 + 0.12 * (tt - 2.5) / 13), tt)
                tt += max(0.28, 1.1 - 0.06 * (tt - 2.5))
        else:
            tt = a + 0.3; k = 0
            while tt < b - 0.4:
                A.place(music, A.taiko(0.8, 66 if k % 2 == 0 else 78) * (0.11 if perc == 'battle' else 0.07), tt)
                tt += 1 / rate; k += 1
    # B6: Maratha nagara and Afghan drum alternate (sound brief)
    if perc == 'drums':
        for i, tt in enumerate(np.arange(a + 1.0, b - 2, 2.2)):
            A.place(music, (A.nagara() if i % 2 == 0 else A.dhol()) * 0.10, tt)

# ---------------- SFX bus
fx = np.zeros(N)
for e in sfx:
    k, t, d, gg = e['k'], e['t'], e.get('d'), e.get('g') or 0.5
    if k == 'sting':
        continue
    if k in A.LONG and A.LONG[k] and d:
        x = A.LONG[k](d) if k != 'hooves' else A.hooves(d)
    elif k in A.SFX:
        x = A.SFX[k]() if k != 'drumAfghan' else A.drumAfghan(d or 2.0)
    elif k == 'tick' and d:
        x = np.zeros(int(d * SR) + 3000)
        for tt in np.arange(0, d, 0.4):
            A.place(x, A.tick(), tt)
    else:
        print('unknown sfx', k); continue
    A.place(fx, x * gg * 0.55, t)

# stings under every star line (and the cold-open question)
stings = [l['start'] + l['dur'] - 0.35 for l in tm['lines'] if l['star']] + [tm['lines'][2]['start'] + tm['lines'][2]['dur'] - 0.3]
stingbus = np.zeros(N)
for t in stings:
    A.place(stingbus, A.sting(), t, 0.5)

# ---------------- ducking: music -12 dB under the voice, SFX -6 dB
von = A.envelope_follow(voice)
mus_g = 1.0 - (1 - 10 ** (-12 / 20)) * von
fx_g = 1.0 - (1 - 10 ** (-6 / 20)) * von
mix = voice * 1.0 + music * mus_g * 1.0 + fx * fx_g + stingbus * (1 - 0.5 * von)
stereo = np.stack([mix, mix], 1)
# subtle width for music/fx only
stereo[:, 0] += (music * mus_g * 0.08)
stereo[:, 1] -= (music * mus_g * 0.08)

meter = pyln.Meter(SR)
L0 = meter.integrated_loudness(stereo)
stereo = stereo * 10 ** ((-14.0 - L0) / 20)
stereo = A.limiter(stereo, ceiling_db=-1.6)
L1 = meter.integrated_loudness(stereo)
stereo = stereo * 10 ** ((-14.0 - L1) / 20)
stereo = A.limiter(stereo, ceiling_db=-1.5)
sf.write(sys.argv[1], stereo.astype(np.float32), SR, subtype='PCM_24')
# report: music vs voice level during narration
vm = von > 0.9
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print(json.dumps({'lufs_pre': round(L0, 2), 'lufs_final': round(meter.integrated_loudness(stereo), 2),
                  'voice_rms_db_when_talking': round(rms_db(voice[vm]), 1), 'music_rms_db_when_talking': round(rms_db((music * mus_g)[vm]), 1),
                  'music_rms_db_in_gaps': round(rms_db(music[~vm]), 1), 'stings': len(stings)}))
