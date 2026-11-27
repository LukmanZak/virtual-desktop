"""Lacak wajah di rekaman talking head dan buat klip wajah persegi per adegan (sinkron dengan potongan audio).

    python -I scripts/face-track.py <video> <episode> [--keys hook,tanya,rehook,cta] [--size 720] [--zoom 2.1] [--contact out.jpg]

Masukan : src/episodes/<episode>/cuts.json  {key: [[mulai, selesai], ...]} (detik sumber, sama dengan audio vo/<key>.wav)
Keluaran: src/episodes/<episode>/face-track.json  {fps, w, h, side, frames: [[cx, cy], ...]} (pusat crop per frame, piksel sumber)
          public/video/<episode>/face-<key>.mp4    persegi <size>, tanpa audio, h264 yuv420p
Deteksi : OpenCV FaceDetectorYN (YuNet, scripts/models/face_detection_yunet_2023mar.onnx); cadangan Haar cascade bawaan cv2.
Pusat crop dihaluskan (median 9 frame lalu rata-rata bergerak 21 frame) dan ukurannya TETAP (= zoom x tinggi wajah median),
supaya wajah tidak berdenyut atau bergetar. Frame dibaca sekali berurutan (tanpa seek) dan dialirkan ke ffmpeg per adegan.
"""
import argparse
import json
import os
import shutil
import subprocess
import sys

import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('video')
ap.add_argument('episode')
ap.add_argument('--keys', default='hook,tanya,rehook,cta')
ap.add_argument('--size', type=int, default=720)
ap.add_argument('--zoom', type=float, default=2.1, help='sisi crop = zoom x tinggi wajah median')
ap.add_argument('--lift', type=float, default=0.06, help='wajah digeser ke atas crop sebesar lift x sisi (ruang untuk dagu/bahu)')
ap.add_argument('--contact', default=None)
a = ap.parse_args()

FF = os.environ.get('FFMPEG') or shutil.which('ffmpeg') or 'ffmpeg'
ep_dir = os.path.join(ROOT, 'src', 'episodes', a.episode)
cuts = json.load(open(os.path.join(ep_dir, 'cuts.json'), encoding='utf8'))
keys = [k for k in a.keys.split(',') if k]
for k in keys:
    if k not in cuts:
        sys.exit(f'adegan {k} tidak ada di cuts.json')

cap = cv2.VideoCapture(a.video)
fps = cap.get(cv2.CAP_PROP_FPS)
W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
N = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
print(f'{W}x{H} @ {fps:.3f} fps, {N} frame')

# ---------------------------------------------------------------- lintasan 1: deteksi
model = os.path.join(ROOT, 'scripts', 'models', 'face_detection_yunet_2023mar.onnx')
yunet = cv2.FaceDetectorYN.create(model, '', (W, H), 0.7, 0.3, 50) if os.path.exists(model) else None
haar = None if yunet else cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
print('detektor:', 'YuNet' if yunet else 'Haar (cadangan)')

boxes = []  # (cx, cy, h) atau None
i = 0
while True:
    ok, fr = cap.read()
    if not ok:
        break
    best = None
    if yunet:
        _, faces = yunet.detect(fr)
        if faces is not None and len(faces):
            f = max(faces, key=lambda r: r[2] * r[3] * r[14])
            best = (f[0] + f[2] / 2, f[1] + f[3] / 2, f[3])
    else:
        g = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)
        fs = haar.detectMultiScale(g, 1.1, 5, minSize=(80, 80))
        if len(fs):
            x, y, w, h = max(fs, key=lambda r: r[2] * r[3])
            best = (x + w / 2, y + h / 2, h)
    boxes.append(best)
    i += 1
cap.release()
N = len(boxes)
hit = sum(b is not None for b in boxes)
print(f'wajah terdeteksi di {hit}/{N} frame ({100 * hit / max(1, N):.1f}%)')
if hit < N * 0.5:
    sys.exit('deteksi terlalu sedikit, periksa video')

# isi frame tanpa deteksi dengan interpolasi linear
idx = np.array([j for j, b in enumerate(boxes) if b is not None])
arr = np.array([boxes[j] for j in idx], dtype=float)
cx = np.interp(np.arange(N), idx, arr[:, 0])
cy = np.interp(np.arange(N), idx, arr[:, 1])
fh = float(np.median(arr[:, 2]))


def smooth(x, med=9, avg=21):
    pad = med // 2
    xp = np.pad(x, pad, mode='edge')
    m = np.array([np.median(xp[j:j + med]) for j in range(len(x))])
    pad = avg // 2
    mp = np.pad(m, pad, mode='edge')
    return np.convolve(mp, np.ones(avg) / avg, mode='valid')


side = int(round(min(a.zoom * fh, H, W)))
cx = smooth(cx)
cy = smooth(cy) + a.lift * side
cx = np.clip(cx, side / 2, W - side / 2)
cy = np.clip(cy, side / 2, H - side / 2)
print(f'tinggi wajah median {fh:.0f} px -> sisi crop {side} px -> {a.size} px (perbesaran {a.size / side:.2f}x)')

track = {'fps': fps, 'w': W, 'h': H, 'side': side, 'faceH': round(fh, 1),
         'frames': [[round(float(x), 1), round(float(y), 1)] for x, y in zip(cx, cy)]}
json.dump(track, open(os.path.join(ep_dir, 'face-track.json'), 'w', encoding='utf8'))

# ---------------------------------------------------------------- lintasan 2: klip per adegan
out_dir = os.path.join(ROOT, 'public', 'video', a.episode)
os.makedirs(out_dir, exist_ok=True)
# frame j ikut adegan k bila waktunya j/fps berada di salah satu segmen [mulai, selesai)
owner = {}
for k in keys:
    for s0, s1 in cuts[k]:
        for j in range(int(np.ceil(s0 * fps)), min(N, int(np.ceil(s1 * fps)))):
            owner[j] = k
pipes = {}
for k in keys:
    out = os.path.join(out_dir, f'face-{k}.mp4')
    pipes[k] = subprocess.Popen(
        [FF, '-hide_banner', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{a.size}x{a.size}',
         '-r', f'{fps:.6f}', '-i', '-', '-vf', 'unsharp=5:5:0.5:5:5:0', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17',
         '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
counts = {k: 0 for k in keys}
contact = []
cap = cv2.VideoCapture(a.video)
j = 0
while True:
    ok, fr = cap.read()
    if not ok or j >= N:
        break
    k = owner.get(j)
    if k or (a.contact and j % int(round(fps * 2)) == 0):
        x0 = int(round(cx[j] - side / 2))
        y0 = int(round(cy[j] - side / 2))
        crop = cv2.resize(fr[y0:y0 + side, x0:x0 + side], (a.size, a.size), interpolation=cv2.INTER_LANCZOS4)
        if k:
            pipes[k].stdin.write(crop.tobytes())
            counts[k] += 1
        if a.contact and j % int(round(fps * 2)) == 0:
            t = cv2.resize(crop, (180, 180), interpolation=cv2.INTER_AREA)
            mask = np.zeros((180, 180), np.uint8)
            cv2.circle(mask, (90, 90), 88, 255, -1)
            t[mask == 0] = (235, 235, 235)
            cv2.putText(t, f'{j / fps:.0f}s', (6, 172), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (40, 40, 200), 1)
            contact.append(t)
    j += 1
cap.release()
for k, p in pipes.items():
    p.stdin.close()
    p.wait()
    dur_audio = sum(s1 - s0 for s0, s1 in cuts[k])
    print(f'face-{k}.mp4: {counts[k]} frame = {counts[k] / fps:.2f} dtk (audio {dur_audio:.2f} dtk)')

if a.contact and contact:
    cols = 9
    rows = [contact[r:r + cols] for r in range(0, len(contact), cols)]
    rows[-1] += [np.full((180, 180, 3), 255, np.uint8)] * (cols - len(rows[-1]))
    cv2.imwrite(a.contact, np.vstack([np.hstack(r) for r in rows]))
    print('lembar kontak ->', a.contact)
