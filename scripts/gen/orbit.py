"""Orbita del switch: alinea las 5 vistas (102) y crea cuadros intermedios con flujo optico denso (OpenCV DIS).
Salida: src/assets/orbit/o00..oNN.webp (RGBA, 1000 px de ancho). Uso: python scripts/gen/orbit.py [--pairs 12,23,34,45] [--n 5]"""
import cv2, numpy as np, os, sys
root = os.path.join(os.path.dirname(__file__), "..", "..")
N = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 5
W, H = 1500, 900
views = []
for i in range(1, 6):
    a = cv2.imread(os.path.join(root, f".build/cut/102-switch-orbit-{i}/01.png"), cv2.IMREAD_UNCHANGED)
    ys, xs = np.where(a[:, :, 3] > 20)
    # escala para que todas las vistas tengan un ancho de caja parecido y se centren por el centroide
    s = 1250 / (xs.max() - xs.min())
    a = cv2.resize(a, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    ys, xs = np.where(a[:, :, 3] > 20)
    cx, cy = int(xs.mean()), int(ys.mean())
    can = np.zeros((H, W, 4), np.uint8)
    ox, oy = W // 2 - cx, H // 2 - cy
    y0, x0 = max(0, oy), max(0, ox)
    y1, x1 = min(H, oy + a.shape[0]), min(W, ox + a.shape[1])
    can[y0:y1, x0:x1] = a[y0 - oy:y1 - oy, x0 - ox:x1 - ox]
    views.append(can)
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def prem(v): return (v[:, :, :3].astype(np.float32) * (v[:, :, 3:4] / 255.0))
def gray(v): return cv2.cvtColor(prem(v).astype(np.uint8), cv2.COLOR_BGR2GRAY)
def warp(img, flow, t):
    h, w = img.shape[:2]
    gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    return cv2.remap(img, gx + flow[..., 0] * t, gy + flow[..., 1] * t, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
out = os.path.join(root, "src/assets/orbit"); os.makedirs(out, exist_ok=True)
for f in os.listdir(out): os.remove(os.path.join(out, f))
frames = []
for k in range(4):
    A, B = views[k], views[k + 1]
    fab = dis.calc(gray(A), gray(B), None); fba = dis.calc(gray(B), gray(A), None)
    Ap, Bp = np.dstack([prem(A), A[:, :, 3]]), np.dstack([prem(B), B[:, :, 3]])  # premultiplicado + alfa
    frames.append(A)
    jump = k == 2  # cambio de vista demasiado grande para el flujo: fundido simple y corto
    for j in range(1, (3 if jump else N) + 1):
        t = j / ((3 if jump else N) + 1)
        wa = Ap if jump else warp(Ap, fba, t); wb = Bp if jump else warp(Bp, fab, 1 - t)
        m = (1 - t) * wa + t * wb
        a = np.clip(m[:, :, 3:4], 1, 255)
        rgb = np.clip(m[:, :, :3] / a * 255, 0, 255)
        frames.append(np.dstack([rgb, m[:, :, 3]]).astype(np.uint8))
frames.append(views[4])
for i, f in enumerate(frames):
    f = cv2.resize(f, (1000, 600), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(out, f"o{i:02d}.webp"), f, [cv2.IMWRITE_WEBP_QUALITY, 82])
print(len(frames), "cuadros")
