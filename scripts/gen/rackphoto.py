"""Corta las hojas fotográficas 201/202 en equipos de rack y los escribe en src/assets/rack/*.webp (1500 px de ancho).
Filas medidas sobre las hojas: hoja 1 = 7 equipos de 1U cada 143.5 px; hoja 2 = 1U + 2U + 2U."""
import cv2, glob, os
root = os.path.join(os.path.dirname(__file__), "..", "..")
def load(p): return cv2.imread(glob.glob(os.path.join(root, "assets-gpt/out/02-rack", p + "*.png"))[0])
s1, s2 = load("201-rack-sheet1"), load("202-rack-sheet2")
H1 = 143.5
jobs = [("fiber", s1, 0 * H1, 1 * H1), ("patch", s1, 1 * H1, 2 * H1), ("manager", s1, 2 * H1, 3 * H1), ("switch", s1, 3 * H1, 4 * H1),
        ("blank", s2, 0, 137), ("server", s2, 140, 424), ("ups", s2, 424, 710)]
for name, img, y0, y1 in jobs:
    h = round(y1 - y0)
    crop = img[round(y0):round(y1)]
    # alto objetivo exacto: 1U = 138, 2U = 276 (proporción 1000x92 / 1000x184)
    u = 2 if name in ("server", "ups") else 1
    out = cv2.resize(crop, (1500, 138 * u), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(root, "src/assets/rack", name + ".webp"), out, [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(name, crop.shape[:2], "->", out.shape[:2])
