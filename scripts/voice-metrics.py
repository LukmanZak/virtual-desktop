"""Ukur ekspresi suara secara objektif (BUKAN pengganti telinga): rentang nada (F0, semiton), variasi volume, kecepatan.
Usage: python scripts/voice-metrics.py <wav> [<wav> ...]
Keluaran per berkas: F0 median (Hz), rentang P10-P90 (semiton), simpangan baku nada (semiton), simpangan baku RMS (dB) pada frame bersuara,
jumlah jeda >= 250 ms, dan durasi. Pelacak nada = autokorelasi sederhana, cukup untuk membandingkan gaya, bukan untuk analisis fonetik.
"""
import sys
import wave

import numpy as np

SR = 24000


def load(path):
    with wave.open(path) as w:
        assert w.getframerate() == SR and w.getnchannels() == 1
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768


def f0_track(x, hop=0.01, win=0.04, fmin=70, fmax=400):
    n, h = int(win * SR), int(hop * SR)
    lo, hi = int(SR / fmax), int(SR / fmin)
    out, rms = [], []
    for i in range(0, len(x) - n, h):
        fr = x[i:i + n] * np.hanning(n)
        e = np.sqrt(np.mean(fr ** 2))
        rms.append(e)
        if e < 0.01:
            out.append(np.nan)
            continue
        ac = np.correlate(fr, fr, 'full')[n - 1:]
        ac /= ac[0] + 1e-12
        seg = ac[lo:hi]
        k = int(np.argmax(seg))
        out.append(SR / (lo + k) if seg[k] > 0.45 else np.nan)
    return np.array(out), np.array(rms)


def report(path):
    x = load(path)
    f0, rms = f0_track(x)
    v = f0[~np.isnan(f0)]
    st = 12 * np.log2(v / np.median(v))
    voiced = rms > 0.02
    db = 20 * np.log10(rms[voiced] + 1e-9)
    quiet = rms < 0.01
    pauses, run = 0, 0
    for q in quiet:
        run = run + 1 if q else 0
        if run == 25:
            pauses += 1
    return dict(file=path.split('/')[-1], dur=len(x) / SR, f0_med=float(np.median(v)), p10_p90=float(np.percentile(st, 90) - np.percentile(st, 10)),
                f0_sd=float(np.std(st)), db_sd=float(np.std(db)), pauses=pauses)


if __name__ == '__main__':
    print(f"{'berkas':38} {'dtk':>5} {'F0 med':>7} {'P10-P90 st':>10} {'sd st':>6} {'sd dB':>6} {'jeda':>4}")
    for p in sys.argv[1:]:
        r = report(p)
        print(f"{r['file'][:38]:38} {r['dur']:5.1f} {r['f0_med']:7.0f} {r['p10_p90']:10.1f} {r['f0_sd']:6.1f} {r['db_sd']:6.1f} {r['pauses']:4d}")
