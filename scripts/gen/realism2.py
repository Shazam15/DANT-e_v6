"""Realismo v2 para los renders vectoriales del rack.
Modelo de visión: Depth Anything V2 (small, ONNX cuantizado, CPU) estima el relieve de cada equipo por ventanas.
Con ese relieve (+ micro relieve por luminancia y bisel por alfa) se calculan normales y se re-ilumina:
difuso con luz de llave, oclusión ambiental, especular anisótropo (metal cepillado) y reflejo de entorno.
Después: bloom en LED, grano y nitidez. Entrada .build/rack/*.png  ->  salida src/assets/rack/*.webp"""
import glob, os, sys, cv2, numpy as np
import onnxruntime as ort

SRC, DST = ".build/rack/", "src/assets/rack/"
os.makedirs(DST, exist_ok=True)
sess = ort.InferenceSession(".build/models/dav2s.onnx", providers=["CPUExecutionProvider"])
MEAN, STD = np.array([.485, .456, .406], np.float32), np.array([.229, .224, .225], np.float32)
rng = np.random.default_rng(11)


def depth_window(rgb):
    x = cv2.resize(rgb, (518, 518), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    x = ((x - MEAN) / STD).transpose(2, 0, 1)[None]
    d = sess.run(None, {sess.get_inputs()[0].name: x})[0][0]
    return d


def depth_map(bgr):
    """Profundidad relativa (1 = cerca) por ventanas cuadradas con solape, para formatos muy alargados."""
    h, w = bgr.shape[:2]
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    win = min(h, w) if h != w else h
    stride = max(1, int(win * .6))
    acc = np.zeros((h, w), np.float32); wgt = np.zeros((h, w), np.float32)
    xs = list(range(0, max(1, w - win + 1), stride))
    if xs[-1] != max(0, w - win): xs.append(max(0, w - win))
    ys = list(range(0, max(1, h - win + 1), stride))
    if ys[-1] != max(0, h - win): ys.append(max(0, h - win))
    ramp = np.hanning(win).astype(np.float32); ramp = np.maximum(ramp, .05)
    mask = np.outer(ramp, ramp)
    for y0 in ys:
        for x0 in xs:
            d = depth_window(rgb[y0:y0 + win, x0:x0 + win])
            d = cv2.resize(d, (win, win), interpolation=cv2.INTER_CUBIC)
            d = (d - d.min()) / (d.max() - d.min() + 1e-6)
            acc[y0:y0 + win, x0:x0 + win] += d * mask; wgt[y0:y0 + win, x0:x0 + win] += mask
    return acc / np.maximum(wgt, 1e-6)


for path in sorted(glob.glob(SRC + "*.png")):
    name = os.path.basename(path)[:-4]
    if len(sys.argv) > 1 and name not in sys.argv[1:]: continue
    im = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    if im.shape[2] == 3: im = np.dstack([im, np.full(im.shape[:2], 255, np.uint8)])
    bgr, a8 = im[..., :3], im[..., 3]
    h, w = a8.shape
    flat = bgr.astype(np.float32) / 255
    a = (a8.astype(np.float32) / 255)[..., None]
    lum = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255

    # 1) relieve = modelo de profundidad + micro relieve por luminancia (puertos y ranuras oscuros = hundidos) + bisel por alfa
    d = depth_map(cv2.bitwise_and(bgr, bgr, mask=(a8 > 8).astype(np.uint8))) if name != "frame" else np.zeros((h, w), np.float32)
    micro = cv2.GaussianBlur(lum, (0, 0), 1.2)
    edge = cv2.GaussianBlur(a[..., 0], (0, 0), 3.5)
    height = .5 * cv2.GaussianBlur(d, (0, 0), 2.0) + .8 * micro + .5 * edge

    # 2) normales
    k = 9.0
    gx = cv2.Sobel(height, cv2.CV_32F, 1, 0, ksize=3) * k
    gy = cv2.Sobel(height, cv2.CV_32F, 0, 1, ksize=3) * k
    n = np.dstack([-gx, -gy, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2, keepdims=True)

    # 3) iluminación: luz de llave arriba-izquierda, relleno frío abajo-derecha
    L = np.array([-.42, -.62, .66], np.float32); L /= np.linalg.norm(L)
    F = np.array([.5, .35, .5], np.float32); F /= np.linalg.norm(F)
    diff = np.clip(n @ L, 0, 1)[..., None]
    fill = np.clip(n @ F, 0, 1)[..., None]
    ao = 1 - np.clip(cv2.GaussianBlur(height, (0, 0), 7) - height, 0, 1) * 2.6
    ao = np.clip(ao, .35, 1)[..., None]
    metal = np.clip((1 - np.abs(bgr.astype(np.float32).max(axis=2) - bgr.astype(np.float32).min(axis=2)) / 255 * 3) * (.25 + lum), 0, 1)[..., None]
    # especular anisótropo: el brillo se estira en horizontal (cepillado)
    H_ = L + np.array([0, 0, 1], np.float32); H_ /= np.linalg.norm(H_)
    spec = np.clip(n @ H_, 0, 1) ** 38
    spec = cv2.GaussianBlur(spec.astype(np.float32), (0, 0), sigmaX=26, sigmaY=1.1)[..., None] * 1.6
    # reflejo de entorno: franja de luz suave que cambia con la inclinación vertical
    env = np.clip(.5 + n[..., 1] * 1.6, 0, 1)[..., None] ** 2
    brushed = cv2.GaussianBlur(rng.normal(0, 1, (h, w)).astype(np.float32), (0, 0), sigmaX=34, sigmaY=.8)
    brushed = (brushed / (np.abs(brushed).max() + 1e-6))[..., None]

    shade = (.42 + .62 * diff + .18 * fill) * ao
    out = flat * shade * (1 + brushed * .05 * (.4 + lum[..., None]))
    out += spec * metal * np.array([1, 1, 1.02], np.float32) * .16 + env * metal * .06
    out += rng.normal(0, .006, out.shape).astype(np.float32)

    # 4) bloom de LED y piezas emisivas
    mx, mn = flat.max(axis=2), flat.min(axis=2)
    hot = ((mx > .8) & ((mx - mn) > .45)).astype(np.float32)[..., None] * flat
    bloom = cv2.GaussianBlur(hot, (0, 0), 14) * 1.5 + cv2.GaussianBlur(hot, (0, 0), 4) * .7
    out = 1 - (1 - np.clip(out, 0, 1)) * (1 - np.clip(bloom, 0, 1))

    res = (np.clip(np.concatenate([out, a], axis=2), 0, 1) * 255).astype(np.uint8)
    blur = cv2.GaussianBlur(res[..., :3], (0, 0), 1.1)
    res[..., :3] = cv2.addWeighted(res[..., :3], 1.3, blur, -.3, 0)
    s = 1500 / w
    res = cv2.resize(res, (1500, int(h * s)), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f"{DST}{name}.webp", res, [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(name, res.shape[1], res.shape[0], os.path.getsize(f"{DST}{name}.webp") // 1024, "KB", flush=True)
