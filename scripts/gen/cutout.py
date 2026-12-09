"""Recorta objetos sobre fondo gris (#7b7b7b aprox.) y los separa en piezas RGBA.
Uso: python scripts/gen/cutout.py <png> <salida_dir> [--merge 25] [--min 6000] [--whole]
--whole: una sola pieza (todo el primer plano). Sin --whole: una pieza por componente conexo.
ponytail: flood fill barrerado por bordes (Canny); si un objeto gris toca el fondo sin borde nítido puede filtrarse."""
import sys, os, cv2, numpy as np

def cutout(img):
    h, w = img.shape[:2]
    b = np.concatenate([img[:8].reshape(-1, 3), img[-8:].reshape(-1, 3), img[:, :8].reshape(-1, 3), img[:, -8:].reshape(-1, 3)])
    bg = np.median(b, 0)
    # fondo candidato: gris cercano a la mediana del borde (tolera viñeta)
    blur = cv2.GaussianBlur(img, (0, 0), 1.2).astype(np.int16)
    sat = blur.max(2) - blur.min(2)
    cand = (np.abs(blur - bg).max(2) <= 22) & (sat <= 12)
    edges = cv2.dilate(cv2.Canny(cv2.GaussianBlur(img, (0, 0), 1.0), 18, 45), np.ones((3, 3), np.uint8))
    cand &= edges == 0
    n, lab = cv2.connectedComponents(cand.astype(np.uint8), connectivity=4)
    border = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bgm = np.isin(lab, border[border > 0])
    bgm = cv2.dilate(bgm.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & ~(edges == 255) | bgm  # recupera franja de borde
    fg = (~bgm).astype(np.uint8) * 255
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    # rellena huecos interiores pequeños
    inv = 255 - fg
    n2, l2, st, _ = cv2.connectedComponentsWithStats(inv, connectivity=4)
    for i in range(1, n2):
        if st[i, cv2.CC_STAT_AREA] < 900: fg[l2 == i] = 255
    return fg

def main():
    a = sys.argv
    src, out = a[1], a[2]
    merge = int(a[a.index("--merge") + 1]) if "--merge" in a else 25
    minarea = int(a[a.index("--min") + 1]) if "--min" in a else 6000
    whole = "--whole" in a
    os.makedirs(out, exist_ok=True)
    img = cv2.imread(src)
    fg = cutout(img)
    alpha = cv2.GaussianBlur(cv2.erode(fg, np.ones((2, 2), np.uint8)), (0, 0), 0.9)
    rgba = np.dstack([img, alpha])
    if whole:
        boxes = [cv2.boundingRect(cv2.findNonZero(fg))]
    else:
        grp = cv2.dilate(fg, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (merge, merge)))
        n, lab, st, _ = cv2.connectedComponentsWithStats(grp)
        boxes = []
        for i in range(1, n):
            x, y, bw, bh, ar = st[i]
            if (fg[lab == i] > 0).sum() >= minarea: boxes.append((x, y, bw, bh))
        boxes.sort(key=lambda b: (b[1] // 200, b[0]))
    for k, (x, y, bw, bh) in enumerate(boxes):
        p = 6
        x0, y0, x1, y1 = max(0, x - p), max(0, y - p), min(img.shape[1], x + bw + p), min(img.shape[0], y + bh + p)
        cv2.imwrite(os.path.join(out, f"{k + 1:02d}.png"), rgba[y0:y1, x0:x1])
    print(f"{src}: {len(boxes)} piezas")

main()
