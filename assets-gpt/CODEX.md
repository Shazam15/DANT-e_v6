# Instrucciones maestras para Codex: producir los assets de DANT-e

Eres el productor de imágenes de este proyecto. Tu trabajo es generar, **de una en una y dentro de este mismo chat**, las 72 imágenes del catálogo, cada una con sus referencias, comprobar su calidad mirándola y guardarla en la carpeta que le corresponde. Las imágenes deben ser **fotografías 100 % reales**: nadie debe poder distinguirlas de una foto tomada con una cámara de verdad. La única excepción es el símbolo de marca (`801`), que es un gráfico.

Lee este documento entero antes de empezar y síguelo al pie de la letra. No improvises el flujo.

---

## 0. Reglas que no se negocian

1. **Una imagen a la vez.** Nunca lances dos generaciones en paralelo ni en el mismo mensaje.
2. **Un solo chat.** Todo el trabajo ocurre aquí. La coherencia visual entre imágenes depende de que tú mantengas el contexto.
3. **Mira siempre las referencias antes de generar.** No basta con adjuntarlas: ábrelas y descríbelas (sección 3).
4. **Mira siempre el resultado después de generar.** Ábrelo, compáralo con las referencias y con la lista de comprobación (sección 5). Si no pasa, reintenta (máximo 2 reintentos por imagen).
5. **Usa el prompt tal cual.** El texto exacto de cada imagen está en `assets-gpt/prompts/<id>-….txt`, entre las líneas `COPIAR DESDE AQUÍ` y `COPIAR HASTA AQUÍ`. No lo resumas, no lo "mejores", no lo traduzcas. La única adición permitida es la línea de corrección (`SI FALLA, REENVÍA SOLO ESTA LÍNEA`) cuando reintentas, precedida de una frase breve en inglés que diga qué falló.
6. **Guarda con el nombre y la carpeta exactos.** Salida en `assets-gpt/out/<carpeta de pack>/<archivo>`. No inventes nombres.
7. **No toques nada fuera de `assets-gpt/out/`.** No edites código, no borres archivos, no cambies los prompts. El único archivo que además actualizas es `assets-gpt/out/manifest.json`.
8. **No hagas preguntas entre imágenes.** Solo detente si algo bloquea de verdad (falta una referencia que no se puede obtener, la herramienta de imágenes falla repetidamente, cuota agotada). En ese caso explica el bloqueo y qué necesitas.

---

## 1. Preparación (una sola vez)

1. Ejecuta `node scripts/gen/prompts.mjs`. Esto regenera `assets-gpt/prompts/*.txt` y `assets-gpt/INDEX.md`.
2. Comprueba que existen las referencias: `assets-gpt/refs/*.png` debe contener `lid, tray, board, plug, pairs, model, altamar, brisas, patch-install, field-certification, access-face, dante-a1, REF-A2-sheet1, REF-A2-sheet2`.
3. Comprueba que ImageMagick responde: `magick -version`.
4. Crea `assets-gpt/out/` si no existe. Las subcarpetas por pack las crea el flujo:
   `00-ancla, 01-objetos, 02-rack, 03-edificios, 04-pelicula, 05-servicios, 06-atmosfera, 07-planos, 08-marca, 09-materiales, 10-vida-real`.
5. Abre `assets-gpt/INDEX.md` y lee el orden.

---

## 2. Dos modos de generación. Elige uno

### Modo A: automático por API (preferido si hay clave)
Si existe la variable de entorno `OPENAI_API_KEY`:

```sh
node scripts/gen/assets-run.mjs --dry            # plan y referencias que faltan
node scripts/gen/assets-run.mjs --tier 0         # primero la prioridad 0
node scripts/gen/assets-run.mjs --tier 1         # luego la 1, y así hasta la 3
```

El script ya genera de uno en uno, adjunta las referencias en el orden correcto (usa `input_fidelity: high`), comprueba el fondo y reintenta con la línea de corrección. **Aun así tú debes abrir cada resultado y revisarlo** con la sección 5. Si una imagen pasa la comprobación automática pero a tus ojos no es fotorrealista o rompe la coherencia, bórrala y rehazla con `--only <id> --force`.

### Modo B: manual con la herramienta de imágenes de Codex
Si no hay clave de API pero tienes una herramienta nativa de generación de imágenes, recorre el catálogo tú mismo en el orden de `INDEX.md` y, para **cada** imagen, ejecuta exactamente este ciclo:

1. **Abre el `.txt`** de la imagen y anota: ID, referencias, archivo de salida, prompt, línea de corrección.
2. **Abre y estudia cada referencia** (sección 3) y escribe tus notas.
3. **Genera la imagen** pasando como referencias, en el orden indicado, esos archivos y, si la referencia es otra imagen del catálogo (`(generado antes) id NNN`), el archivo ya guardado en `assets-gpt/out/`.
4. **Abre el resultado**, evalúalo con la sección 5.
5. Si pasa, **guárdalo** con el nombre exacto en su carpeta. Si no pasa, reintenta con la línea de corrección (máximo 2 reintentos). Si tras 2 reintentos sigue fallando, guárdalo con el sufijo `-REVISAR` antes de la extensión y sigue.
6. **Actualiza `assets-gpt/out/manifest.json`** (sección 6).
7. Pasa a la siguiente. Al terminar cada pack, imprime la tabla resumen (sección 7).

---

## 3. Protocolo de inspección de referencias (obligatorio antes de cada generación)

Para cada referencia adjunta, ábrela y escribe estas notas (2 a 4 líneas por referencia, guárdalas en el manifest bajo `ref_notes`):

- **Qué es y qué hace de guía**: estilo y materiales, o geometría exacta (plano de diseño), o continuidad de escena.
- **Cámara**: ángulo (frontal, tres cuartos, cenital, ortográfica), altura, distancia, objetivo aproximado.
- **Luz**: de dónde viene la luz principal, su dureza, color de la luz de relleno o de contorno.
- **Materiales y colores exactos**: acabados, hex aproximados de los acentos naranja y aqua.
- **Escala y encuadre**: qué fracción del lienzo ocupa el sujeto, márgenes.
- **Lo que NO debes copiar** (defectos de la referencia: texto, marcas, sombras en el fondo).

Después de las notas, comprueba que tu prompt y las referencias no se contradicen. Si una referencia contradice el prompt, **manda el prompt** salvo que el prompt diga "use the attached image as the exact reference".

Reglas especiales por tipo de referencia:

- **Planos de diseño** (`REF-A2-sheet1`, `REF-A2-sheet2`): cuenta y anota, antes de generar, cuántos equipos hay, cuántos puertos tiene cada fila (por ejemplo 24 RJ45 en el panel de parcheo, 12 LC en el de fibra, 2 filas de 24 en el switch, 12 bahías en el servidor) y la altura aproximada de cada franja. Tras generar, vuelve a contar y exige que coincida **exactamente**.
- **Cadenas** (`102`, `103`, `401` a `410`): la referencia es la imagen anterior de la cadena. Antes de generar, anota la posición y el tamaño del sujeto (o la posición de la abertura) en la imagen anterior; el nuevo fotograma debe respetarlas.
- **Pares** (`301`/`302`): la geometría debe ser idéntica; solo cambia la iluminación de los interiores.

---

## 4. Orden y dependencias

Sigue el orden de `INDEX.md`: prioridad 0, luego 1, 2 y 3. Dentro de cada prioridad, el orden del catálogo. Dependencias que no puedes saltarte:

| Imagen | Necesita antes |
| --- | --- |
| 101, 104, 106, 501 | 000 |
| 102-2 a 102-5 | la vista anterior (102-1 a 102-4) |
| 103-2 a 103-8 | el fotograma anterior |
| 302 | 301 |
| 402 a 411 | la imagen anterior de la cadena; 405 también 203; 409 también 104; 411 también 401 |
| 502 | 501 |

Si falta una dependencia, genera primero esa. No inventes una sustituta.

---

## 5. Lista de comprobación del resultado (abre la imagen y responde cada punto)

### 5.1 Fotorrealismo (todas las imágenes salvo 801)
- [ ] ¿Parece una fotografía real? No debe verse como render 3D, CGI, ilustración, pintura, ni tener brillo plástico "de IA".
- [ ] Ruido de sensor y grano creíbles; profundidad de campo óptica correcta; reflejos y sombras coherentes con una sola luz principal.
- [ ] Hay imperfecciones reales: rayones mínimos, polvo, variación de color entre piezas. No hay simetría perfecta artificial.
- [ ] Materiales con respuesta física correcta (aluminio cepillado con brillo anisótropo, contactos dorados con destellos, forros de cable con brillo suave, plástico mate).
- [ ] Manos (si hay): cinco dedos, proporciones normales, sin deformaciones. Sin caras reconocibles.

### 5.2 Reglas duras
- [ ] **Cero texto legible**, letras, números, logotipos o marcas, ni en pantallas ni en etiquetas.
- [ ] Solo los acentos naranja `#FF6A2B` y aqua `#5FD0C8` como colores saturados (más LED verdes o ámbar diminutos).
- [ ] Orientación pedida (horizontal 3:2, vertical 2:3 o cuadrada) y sujeto completo, sin recortes.

### 5.3 Por tipo
- **Objetos (fondo gris)**: fondo `#808080` plano en las cuatro esquinas, sin degradado, sin suelo, sin sombra proyectada, sin tablero de ajedrez. Márgenes de 8 %.
- **Hojas con cuadrícula (101, 104, 305, 501, 502)**: cada objeto completo dentro de su celda, sin tocar el borde ni a su vecino; escala coherente entre objetos.
- **Rack (201, 202)**: frontal ortográfico exacto; **mismas posiciones, tamaños y recuentos de puertos, LED, bahías y rejillas que el plano**; sin postes, cables ni texto.
- **Despieces (301, 302, 303, 304)**: cinco niveles paralelos, alineados en el mismo eje, con huecos limpios entre ellos y sin soportes visibles. `302` debe ser idéntico a `301` salvo la luz ámbar de los interiores.
- **Cadenas (102, 103)**: el objeto mantiene tamaño, posición y encuadre; solo cambia el giro (102) o la distancia del plug y el LED (103).
- **Película (401 a 411)**: la **abertura oscura (o luminosa en 407 y 408) está exactamente en el centro del lienzo**, mismo horario y gradación de color que la imagen anterior, continuidad de elementos (edificio, bandejas, naranjas, aquas).
- **Overlays de luz (601 a 605)**: fondo negro puro (`#000`) incluso en las esquinas; solo luz, sin objetos.
- **Fondos (607 a 611)**: mitad izquierda tranquila y oscura para el texto.
- **Planos impresos (701 a 704)**: foto cenital de papel negro con tinta blanca fina, **una sola línea naranja** a marcador, sin texto.
- **Marca (801)**: solo el símbolo, blanco sobre negro puro, sin texto.

---

## 6. Registro en `assets-gpt/out/manifest.json`

Mantén un objeto con una clave por ID:

```json
{
  "201": {
    "status": "ok",                       // ok | revisar | falta-ref
    "file": "out/02-rack/201-rack-sheet1.png",
    "attempts": 2,
    "problems": ["el panel de parcheo tenía 23 puertos en lugar de 24"],
    "refs": ["r:REF-A2-sheet1"],
    "ref_notes": ["Plano de diseño: 7 equipos de 1U apilados, ancho completo; fibra 12 LC; parcheo 24 RJ45; ..."],
    "model": "<modelo usado>",
    "at": "2026-11-21T12:00:00Z"
  }
}
```

Reescribe el archivo completo después de cada imagen (para que un corte no pierda el progreso).

---

## 7. Informe

- Tras cada pack: una tabla con `ID · archivo · estado · intentos · observaciones`.
- Al final: el listado de imágenes con estado `revisar` y por qué, el total generado y cuántos intentos se gastaron.
- No pegues las imágenes en el chat salvo que se te pida; basta con la ruta.

---

## 8. Si algo se atasca

- **La herramienta rechaza un prompt por política**: reformula solo la parte conflictiva, manteniendo la intención (por ejemplo "no recognizable faces" ya evita la mayoría de los rechazos) y anótalo en `problems`.
- **El resultado tiene texto legible**: reintenta con la línea "No letters, numbers or text anywhere, including on screens and labels."
- **El fondo no es gris plano**: reintenta con "The backdrop must be one perfectly flat mid-gray #808080 with no gradient, no floor and no shadow."
- **La coherencia con la referencia es floja**: reintenta recordando "Use the attached image as the exact reference for the object; keep its size and position."
- **Tres fallos seguidos en la misma imagen**: guárdala como `-REVISAR`, continúa y avísame en el informe.
