"""Realismo por visión por computador para los renders vectoriales del rack (OpenCV).
Metal cepillado (ruido anisótropo), oclusión de bordes, destello especular en diagonal,
bloom en los LED y nitidez final. Entrada: .build/rack/*.png  Salida: src/assets/rack/*.webp"""
import glob, os, cv2, numpy as np

SRC, DST = ".build/rack/", "src/assets/rack/"
os.makedirs(DST, exist_ok=True)
rng = np.random.default_rng(7)

for path in sorted(glob.glob(SRC + "*.png")):
    name = os.path.basename(path)[:-4]
    im = cv2.imread(path, cv2.IMREAD_UNCHANGED).astype(np.float32) / 255
    bgr, a = im[..., :3], im[..., 3:4]
    h, w = a.shape[:2]

    # 1) metal cepillado: ruido estirado en horizontal, más fuerte en superficies claras
    n = rng.normal(0, 1, (h, w)).astype(np.float32)
    n = cv2.GaussianBlur(n, (0, 0), sigmaX=22, sigmaY=.7)
    n /= (np.abs(n).max() + 1e-6)
    lum = bgr.mean(axis=2, keepdims=True)
    bgr = bgr * (1 + (n[..., None]) * (.035 + .07 * lum))

    # 2) grano fino de sensor
    bgr += rng.normal(0, .008, bgr.shape).astype(np.float32)

    # 3) oclusión: oscurece cerca de los bordes superior e inferior del panel
    y = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    edge = np.clip(1 - np.minimum(y, 1 - y) * 6, 0, 1)
    if name != "frame":
        bgr *= 1 - .22 * edge ** 2

    # 4) destello especular diagonal suave (luz arriba-izquierda)
    x = np.linspace(0, 1, w, dtype=np.float32)[None, :, None]
    band = np.exp(-(((x - .28 - .35 * y) / .09) ** 2))
    bgr += band * .08 * (.4 + lum)

    # 5) bloom en LED y piezas muy saturadas/brillantes
    mx, mn = bgr.max(axis=2), bgr.min(axis=2)
    hot = ((mx > .8) & ((mx - mn) > .45)).astype(np.float32)[..., None] * bgr
    bloom = cv2.GaussianBlur(hot, (0, 0), 14) * 1.6 + cv2.GaussianBlur(hot, (0, 0), 4) * .8
    bgr = 1 - (1 - np.clip(bgr, 0, 1)) * (1 - np.clip(bloom, 0, 1))

    out = np.clip(np.concatenate([bgr, a], axis=2), 0, 1)
    out = (out * 255).astype(np.uint8)
    # 6) nitidez suave
    blur = cv2.GaussianBlur(out[..., :3], (0, 0), 1.2)
    out[..., :3] = cv2.addWeighted(out[..., :3], 1.35, blur, -.35, 0)
    scale = 1500 / w
    out = cv2.resize(out, (1500, int(h * scale)), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f"{DST}{name}.webp", out, [cv2.IMWRITE_WEBP_QUALITY, 88])
    print(name, out.shape[1], out.shape[0], os.path.getsize(f"{DST}{name}.webp") // 1024, "KB")
