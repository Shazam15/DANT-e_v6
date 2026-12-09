"""Corta el despiece 301 en 5 bandas (techo, N2, N1, PB, base) y fabrica la versión 'apagada' enmascarando el ámbar.
Salida: src/assets/cut/vz-b{1..5}.webp y vz-b{1..5}-off.webp, src/js/vz-bands.json (bbox en el lienzo 996x1229)."""
import cv2, numpy as np, json, os
root = os.path.join(os.path.dirname(__file__), "..", "..")
a = cv2.imread(os.path.join(root, ".build/cut/301-versalles-exploded-lit/01.png"), cv2.IMREAD_UNCHANGED)
cuts = [0, 207, 408, 705, 980, a.shape[0]]
hsv = cv2.cvtColor(a[:, :, :3], cv2.COLOR_BGR2HSV).astype(np.float32)
amber = ((hsv[..., 0] > 8) & (hsv[..., 0] < 36) & (hsv[..., 1] > 80) & (hsv[..., 2] > 100)).astype(np.float32)
amber = cv2.GaussianBlur(cv2.dilate(amber, np.ones((3, 3), np.uint8)), (0, 0), 2.2)[..., None]
off = hsv.copy()
off[..., 1] *= 1 - .7 * amber[..., 0]
off[..., 2] *= 1 - .72 * amber[..., 0]
off[..., 2] *= .86
off_bgr = cv2.cvtColor(off.clip(0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR)
meta = []
for i in range(5):
    y0, y1 = cuts[i], cuts[i + 1]
    al = a[y0:y1, :, 3]
    ys, xs = np.where(al > 8)
    x0, x1, by0, by1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    box = (slice(y0 + by0, y0 + by1), slice(x0, x1))
    lit = np.dstack([a[:, :, :3], np.where((np.arange(a.shape[0]) >= y0)[:, None] & (np.arange(a.shape[0]) < y1)[:, None], a[:, :, 3], 0)])
    offi = np.dstack([off_bgr, lit[:, :, 3]])
    for name, img in ((f"vz-b{i+1}", lit), (f"vz-b{i+1}-off", offi)):
        cv2.imwrite(os.path.join(root, "src/assets/cut", name + ".webp"), img[box], [cv2.IMWRITE_WEBP_QUALITY, 90])
    meta.append({"x": int(x0), "y": int(y0 + by0), "w": int(x1 - x0), "h": int(by1 - by0)})
json.dump({"w": a.shape[1], "h": a.shape[0], "bands": meta}, open(os.path.join(root, "src/js/vz-bands.json"), "w"))
print(meta)
