"""Mapas de profundidad (Depth Anything V2 small, ONNX CPU) de los 11 fotogramas -> src/assets/photo/<id>-depth.webp (gris, 480 px).
Mas claro = mas cerca. Uso: python scripts/gen/depth.py"""
import cv2, glob, os, numpy as np, onnxruntime as ort
sess = ort.InferenceSession(".build/models/dav2s.onnx", providers=["CPUExecutionProvider"])
MEAN, STD = np.array([.485, .456, .406], np.float32), np.array([.229, .224, .225], np.float32)
for f in sorted(glob.glob("assets-gpt/out/04-pelicula/*.png")):
    bgr = cv2.imread(f)
    rgb = cv2.cvtColor(cv2.resize(bgr, (644, 434), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(np.float32) / 255  # 644=14*46, 434=14*31
    x = ((rgb - MEAN) / STD).transpose(2, 0, 1)[None]
    d = sess.run(None, {sess.get_inputs()[0].name: x})[0][0]
    d = (d - d.min()) / (d.max() - d.min() + 1e-6)
    d = cv2.GaussianBlur(cv2.resize(d, (480, 320)), (0, 0), 1.5)
    name = os.path.basename(f).replace("-REVISAR", "").replace(".png", "").lower()
    cv2.imwrite(f"src/assets/photo/{name}-depth.webp", (d * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 85])
    print(name, d.shape)
