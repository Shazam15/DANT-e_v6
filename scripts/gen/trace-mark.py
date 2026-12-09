"""Vectoriza el símbolo de marca 801 (blanco sobre negro) a SVG: contornos + evenodd. Salida: src/assets/brand-mark.svg y favicon.svg."""
import cv2, numpy as np, os
root = os.path.join(os.path.dirname(__file__), "..", "..")
import glob
img = cv2.imread(glob.glob(os.path.join(root, "assets-gpt/out/08-marca/801*.png"))[0], 0)
img = cv2.resize(img, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)  # más resolución = trazo más fino al vectorizar
_, bw = cv2.threshold(cv2.GaussianBlur(img, (0, 0), 1.2), 110, 255, cv2.THRESH_BINARY)
ys, xs = np.where(bw > 0); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
pad = int(.08 * max(x1 - x0, y1 - y0)); x0 -= pad; y0 -= pad; x1 += pad; y1 += pad
side = max(x1 - x0, y1 - y0); cx, cy = (x0 + x1) // 2, (y0 + y1) // 2; x0, y0 = cx - side // 2, cy - side // 2
cnts, _ = cv2.findContours(bw, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
d = ""
for c in cnts:
    if cv2.contourArea(c) < 30: continue
    a = cv2.approxPolyDP(c, 0.9, True)[:, 0, :]
    d += "M" + "L".join(f"{(p[0]-x0)*100/side:.2f} {(p[1]-y0)*100/side:.2f}" for p in a) + "Z"
mark = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="#fff" fill-rule="evenodd" d="{d}"/></svg>'
open(os.path.join(root, "src/assets/brand-mark.svg"), "w").write(mark)
fav = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="18" fill="#000"/><g transform="translate(14 14) scale(.72)"><path fill="#fff" fill-rule="evenodd" d="{d}"/></g></svg>'
open(os.path.join(root, "src/assets/favicon.svg"), "w").write(fav)
print(len(d), "bytes de trazo,", len(cnts), "contornos")
