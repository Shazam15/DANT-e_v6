"""Separa la red de cableado (naranja) de las maquetas: genera <x>-mono.webp (edificio en grises)
y <x>-net.webp (solo los cables, con brillo). Uso: python network.py model brisas altamar"""
import sys, cv2, numpy as np
D = "src/assets/work/"
for name in sys.argv[1:]:
    im = cv2.imread(f"{D}{name}.webp", cv2.IMREAD_UNCHANGED)
    if im.shape[2] == 3: im = np.dstack([im, np.full(im.shape[:2], 255, np.uint8)])
    bgr, a = im[..., :3], im[..., 3]
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    m = cv2.inRange(hsv, (4, 120, 120), (24, 255, 255))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    m = cv2.dilate(m, np.ones((2, 2), np.uint8))
    # edificio: grises con algo más de contraste, cables retirados por inpainting
    clean = cv2.inpaint(bgr, cv2.dilate(m, np.ones((3, 3), np.uint8)), 3, cv2.INPAINT_TELEA)
    g = cv2.cvtColor(clean, cv2.COLOR_BGR2GRAY)
    g = cv2.convertScaleAbs(g, alpha=1.12, beta=-14)
    mono = np.dstack([g, g, g, a])
    # red: color puro + halo suave
    glow = cv2.GaussianBlur(m, (0, 0), 6).astype(np.float32) / 255
    col = np.zeros_like(bgr); col[:] = (43, 106, 255)  # BGR de #ff6a2b
    net_rgb = np.where(m[..., None] > 0, cv2.convertScaleAbs(bgr, alpha=1.25, beta=10), col)
    alpha = np.clip(np.maximum(m.astype(np.float32) / 255, glow * .55), 0, 1)
    net = np.dstack([net_rgb, (alpha * 255).astype(np.uint8)])
    for suffix, arr in (("mono", mono), ("net", net)):
        cv2.imwrite(f"{D}{name}-{suffix}.png", arr)
    print(name, "cable px:", int((m > 0).sum()), f"{(m > 0).mean():.3%}")
