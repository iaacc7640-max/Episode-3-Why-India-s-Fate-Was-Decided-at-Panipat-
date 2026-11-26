"""ClearCut History series kit: every sound made in code (no downloaded audio).
SFX synth library + score instruments + mix helpers. 48 kHz float32.
"""
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
rng = np.random.default_rng(1234)


def t_(d):
    return np.arange(int(d * SR)) / SR


def lp(x, f, o=2):
    return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)


def hp(x, f, o=2):
    return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)


def bp(x, f1, f2, o=2):
    return sosfilt(butter(o, [f1, f2], 'band', fs=SR, output='sos'), x)


def env(n, a=0.005, r=0.2, shape=4.0):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) * shape / max(r, 1e-3))
    return e


def noise(d):
    return rng.standard_normal(int(d * SR)).astype(np.float32)


def norm(x, p=0.9):
    m = np.max(np.abs(x)) + 1e-9
    return x / m * p


# ------------------------------------------------------------------ SFX
def whoosh(d=0.45):
    n = noise(d); t = t_(d)
    out = np.zeros_like(n)
    for k, f in enumerate(np.linspace(400, 2400, 8)):
        seg = slice(int(k * len(n) / 8), int((k + 1) * len(n) / 8))
        out[seg] = bp(n, f * 0.7, f * 1.3)[seg]
    e = np.sin(np.pi * t / d) ** 2
    return norm(out * e, 0.5)


def paper(d=0.3):
    n = hp(noise(d), 1800)
    e = np.zeros(len(n))
    for k in range(6):
        i = int(rng.uniform(0, 0.8) * len(n)); L = int(0.03 * SR)
        e[i:i + L] += np.exp(-np.arange(min(L, len(n) - i)) / (0.008 * SR))
    return norm(n * (0.15 + e), 0.35)


def thud(d=0.5):
    t = t_(d); f = 55 + 50 * np.exp(-t * 30)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    c = lp(noise(d), 900) * np.exp(-t * 40)
    return norm(s + 0.4 * c, 0.8)


def tick(d=0.06):
    t = t_(d)
    return norm(bp(noise(d), 2500, 6000) * np.exp(-t * 120), 0.25)


def clop(soft=1.0):
    d = 0.09; t = t_(d)
    s = np.sin(2 * np.pi * 180 * t) * np.exp(-t * 60) + 0.6 * bp(noise(d), 600, 2400) * np.exp(-t * 80)
    return s * 0.5 * soft


def hooves(d, gait='walk', density=1.0):
    out = np.zeros(int(d * SR) + SR)
    rate = 7.5 * density
    tt = 0.0
    while tt < d:
        i = int(tt * SR); c = clop(rng.uniform(0.5, 1.0))
        out[i:i + len(c)] += c
        tt += rng.exponential(1 / rate) * 0.6 + 0.4 / rate
    out = lp(out[:int(d * SR)], 2200)
    e = np.minimum(1, t_(d) / 0.3) * np.minimum(1, (d - t_(d)) / 0.4)
    return norm(out * e, 0.55)


def cannon(d=1.8):
    t = t_(d)
    x = lp(noise(d), 160, 4) * np.exp(-t * 2.6) + 0.8 * np.sin(2 * np.pi * 42 * t) * np.exp(-t * 4)
    return norm(x, 0.7)


def sword(d=0.9):
    t = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(2210, 1), (3170, 0.6), (4420, 0.4), (5530, 0.25)]) * np.exp(-t * 6)
    return norm(x, 0.22)


def arrow(d=0.35):
    t = t_(d); f = 1800 - 900 * t / d
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.3 + 0.2 * bp(noise(d), 2000, 5000) * np.sin(np.pi * t / d), 0.3)


def musket(d=0.8):
    t = t_(d)
    return norm(lp(noise(d), 700) * np.exp(-t * 10), 0.45)


def hush(d=1.2):
    t = t_(d)
    return norm(lp(noise(d), 1200) * np.exp(-t * 2.5) * np.minimum(1, t / 0.15), 0.18)


def murmur(d):
    t = t_(d); out = np.zeros(len(t))
    for k in range(10):
        f0 = rng.uniform(140, 260)
        am = 0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(1.5, 4.5) * t + rng.uniform(0, 6))
        out += bp(noise(d), f0, f0 * 3.5) * am
    e = np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.5)
    return norm(out * e, 0.25)


def wind(d):
    t = t_(d)
    m = 0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t) * np.sin(2 * np.pi * 0.07 * t + 1)
    e = np.minimum(1, t / 1.0) * np.minimum(1, (d - t) / 1.0)
    return norm(lp(noise(d), 600) * m * e, 0.3)


def nagara(d=0.7):
    t = t_(d); f = 95 + 70 * np.exp(-t * 25)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6)
    s += 0.5 * bp(noise(d), 300, 1800) * np.exp(-t * 40)
    return norm(s, 0.8)


def dhol(d=0.6):
    t = t_(d); f = 140 + 60 * np.exp(-t * 30)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + 0.4 * bp(noise(d), 1500, 5000) * np.exp(-t * 60)
    return norm(s, 0.6)


def drumAfghan(d=2.0):
    out = np.zeros(int(d * SR) + SR)
    for k, tt in enumerate(np.arange(0, d, 0.36)):
        h = dhol() * (1.0 if k % 2 == 0 else 0.6); i = int(tt * SR); out[i:i + len(h)] += h
    return norm(out[:int(d * SR)], 0.6)


def coins(d=1.5):
    out = np.zeros(int(d * SR) + SR)
    for k in range(int(d * 9)):
        tt = rng.uniform(0, d * 0.9); f = rng.uniform(3200, 6200); L = 0.18; t = t_(L)
        c = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.51 * t)) * np.exp(-t * 28)
        i = int(tt * SR); out[i:i + len(c)] += c * rng.uniform(0.3, 1)
    return norm(out[:int(d * SR)], 0.25)


def seal(d=0.5):
    return norm(thud(d) * 0.6 + np.pad(tick(), (0, int(d * SR) - len(tick()))) * 0.6, 0.5)


def quill(d=1.5):
    t = t_(d); n = bp(noise(d), 3000, 8000)
    m = (np.sin(2 * np.pi * 5.5 * t) > 0.2).astype(float) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.9 * t))
    return norm(n * lp(m, 40), 0.18)


def fire(d):
    out = lp(noise(d), 400) * 0.3
    for k in range(int(d * 14)):
        i = int(rng.uniform(0, d) * SR); c = hp(noise(0.02), 2000) * np.exp(-t_(0.02) * 200)
        out[i:i + len(c)] += c[:len(out) - i] * rng.uniform(0.3, 1)
    return norm(out, 0.25)


def anvil(d=1.2):
    t = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(1180, 1), (2950, 0.5), (4170, 0.3)]) * np.exp(-t * 5)
    return norm(x + 0.5 * bp(noise(d), 1000, 4000) * np.exp(-t * 80), 0.35)


def rain(d):
    t = t_(d); e = np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.3)
    return norm(hp(noise(d), 2500) * e, 0.18)


def water(d):
    t = t_(d); m = 0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * t)
    e = np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.5)
    return norm(bp(noise(d), 200, 1400) * m * e, 0.25)


def trumpet_ele(d=1.2):
    t = t_(d); f = 480 + 60 * np.sin(2 * np.pi * 6 * t) + 120 * t / d
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR))
    return norm(lp(s, 1800) * np.sin(np.pi * t / d) ** 0.5, 0.12)


def cart(d):
    t = t_(d); out = lp(noise(d), 200) * 0.4
    for tt in np.arange(0, d, 0.42):
        i = int(tt * SR); c = clop(0.6)
        out[i:i + len(c)] += c[:len(out) - i]
    return norm(out * np.minimum(1, (d - t) / 0.4), 0.3)


def footsteps(d):
    out = np.zeros(int(d * SR) + SR)
    for tt in np.arange(0, d, 0.5):
        i = int(tt * SR); c = lp(clop(0.6), 900); out[i:i + len(c)] += c
    return norm(out[:int(d * SR)], 0.25)


def chime(d=1.6):
    t = t_(d)
    return norm(sum(a * np.sin(2 * np.pi * f * t) for f, a in [(880, 1), (1320, 0.4), (2210, 0.2)]) * np.exp(-t * 3), 0.12)


def sting(d=2.4):
    """Short unresolved sting: low cluster swell + high minor second."""
    t = t_(d)
    sw = np.minimum(1, t / 0.15) * np.exp(-np.maximum(0, t - 0.15) * 1.6)
    x = 0
    for f in [73.42, 77.78, 110.0, 155.56, 587.33, 622.25]:
        x = x + np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * (1.0 if f < 200 else 0.35)
    x = x + 0.4 * lp(noise(d), 300) * np.exp(-t * 6)
    return norm(x * sw, 0.55)


SFX = {'whoosh': whoosh, 'paper': paper, 'page': paper, 'thud': thud, 'tick': tick, 'cannon': cannon, 'sword': sword, 'arrow': arrow,
       'musket': musket, 'hush': hush, 'nagara': nagara, 'drumAfghan': drumAfghan, 'coins': coins, 'seal': seal, 'quill': quill,
       'anvil': anvil, 'trumpetEleph': trumpet_ele, 'bell': chime, 'sting': sting}
LONG = {'hooves': hooves, 'murmur': murmur, 'wind': wind, 'fire': fire, 'rain': rain, 'water': water, 'waves': water,
        'cart': cart, 'footsteps': footsteps, 'tick': None}


# ------------------------------------------------------------------ instruments
def string_pad(freqs, d, bright=1800, vib=0.004):
    t = t_(d); x = np.zeros(len(t))
    for f in freqs:
        for det in (-0.003, 0.0, 0.0035):
            ff = f * (1 + det) * (1 + vib * np.sin(2 * np.pi * 5.1 * t + rng.uniform(0, 6)))
            ph = 2 * np.pi * np.cumsum(ff) / SR
            for h in range(1, 7):
                x += np.sin(h * ph) / h * (0.8 ** h)
    x = lp(x, bright)
    a = min(1.2, d / 3); e = np.minimum(1, t / a) * np.minimum(1, (d - t) / a)
    return x * e


def drone(f, d):
    t = t_(d)
    x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2 * t + 1) + 0.3 * lp(noise(d), f * 3)
    e = np.minimum(1, t / 2) * np.minimum(1, (d - t) / 2)
    return x * e


def taiko(d=0.9, f0=70):
    t = t_(d); f = f0 + 40 * np.exp(-t * 20)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5) + 0.3 * lp(noise(d), 500) * np.exp(-t * 30)


# ------------------------------------------------------------------ mix helpers
def place(buf, x, t, g=1.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(x) <= 0:
        return
    j = min(len(buf), i + len(x))
    buf[max(0, i):j] += x[max(0, -i):j - i] * g


def envelope_follow(x, att=0.08, rel=0.35, thr=0.01):
    """1 where voice is active (smoothed), 0 elsewhere."""
    a = np.abs(x)
    blk = int(0.02 * SR)
    n = len(a) // blk
    rms = np.sqrt(np.mean(a[:n * blk].reshape(n, blk) ** 2, axis=1))
    on = (rms > thr).astype(float)
    # hold gaps shorter than 0.35 s
    hold = int(0.35 / 0.02)
    idx = np.where(on > 0)[0]
    for i0, i1 in zip(idx[:-1], idx[1:]):
        if 1 < i1 - i0 <= hold:
            on[i0:i1] = 1
    sm = np.zeros_like(on); v = 0
    for i, o in enumerate(on):
        k = 0.02 / att if o > v else 0.02 / rel
        v += (o - v) * min(1, k); sm[i] = v
    return np.repeat(sm, blk)[:len(x)] if len(x) <= n * blk else np.concatenate([np.repeat(sm, blk), np.full(len(x) - n * blk, sm[-1])])


def limiter(x, ceiling_db=-1.6, look=0.005, release=0.08, blk=32):
    """Look-ahead peak limiter; detection on a 4x-oversampled signal (true-peak safe), gain at block rate."""
    from scipy.signal import resample_poly
    from scipy.ndimage import minimum_filter1d
    c = 10 ** (ceiling_db / 20)
    up = np.max(np.abs(np.stack([resample_poly(ch, 4, 1) for ch in x.T])), axis=0)
    n = len(x) // blk + 1
    pk = np.zeros(n * blk); m = min(len(pk), len(up) // 4)
    pk[:m] = up[:m * 4].reshape(-1, 4).max(1)
    pkb = pk.reshape(n, blk).max(1)
    need = np.minimum(1, c / np.maximum(pkb, 1e-9))
    L = max(1, int(look * SR / blk))
    g = minimum_filter1d(need, size=2 * L + 1)
    out = np.empty_like(g); v = 1.0; rc = np.exp(-blk / (release * SR))
    for i in range(len(g)):
        v = g[i] if g[i] < v else g[i] + (v - g[i]) * rc
        out[i] = v
    gs = np.interp(np.arange(len(x)), np.arange(n) * blk + blk / 2, out)
    gs = np.minimum(gs, np.repeat(out, blk)[:len(x)])
    return x * gs[:, None]
