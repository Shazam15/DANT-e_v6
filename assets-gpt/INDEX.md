# Assets para GPT · índice

Generado por `node scripts/gen/prompts.mjs`. Hay dos formas de producirlos:

1. **Automática (recomendada)**: Codex (o tú) ejecuta `assets-gpt/CODEX.md`; genera de a uno, con sus referencias, controla la calidad y guarda en `assets-gpt/out/`.
2. **Manual**: abre el `.txt` de `assets-gpt/prompts/`, adjunta lo que indica y pega el bloque.

**Total: 72 imágenes.** Todo es fotografía real salvo el símbolo de marca (`801`).

## Orden recomendado

1. `000` (ancla de estilo).
2. Prioridad 0: `101`, `201`, `202`, `301`, `302`.
3. Prioridad 1, luego 2, luego 3.

## Prioridad 0 · imprescindible (6)

| ID | Asset | Carpeta y archivo | Referencias |
| --- | --- | --- | --- |
| 000 | Tablero de ancla de estilo | `out/00-ancla/000-style-anchor.png` | lid, board, plug, pairs |
| 101 | Piezas del switch (ventiladores, disipadores, fuente, SFP) | `out/01-objetos/101-switch-parts.png` | 000, tray, board, lid |
| 201 | Equipos del rack, hoja 1 (7 equipos de 1U) | `out/02-rack/201-rack-sheet1.png` | REF-A2-sheet1 |
| 202 | Equipos del rack, hoja 2 (panel ciego, servidor 2U, UPS 2U) | `out/02-rack/202-rack-sheet2.png` | REF-A2-sheet2 |
| 301 | Versalles en despiece, iluminado | `out/03-edificios/301-versalles-exploded-lit.png` | model |
| 302 | Versalles en despiece, apagado (misma imagen sin luces) | `out/03-edificios/302-versalles-exploded-unlit.png` | 301 |

## Prioridad 1 · gran impacto (26)

| ID | Asset | Carpeta y archivo | Referencias |
| --- | --- | --- | --- |
| 102-1 | Switch en órbita (5 vistas encadenadas) (1) | `out/01-objetos/102-switch-orbit-1.png` | tray, lid |
| 102-2 | Switch en órbita (5 vistas encadenadas) (2) | `out/01-objetos/102-switch-orbit-2.png` | 102-1 |
| 102-3 | Switch en órbita (5 vistas encadenadas) (3) | `out/01-objetos/102-switch-orbit-3.png` | 102-2 |
| 102-4 | Switch en órbita (5 vistas encadenadas) (4) | `out/01-objetos/102-switch-orbit-4.png` | 102-3 |
| 102-5 | Switch en órbita (5 vistas encadenadas) (5) | `out/01-objetos/102-switch-orbit-5.png` | 102-4 |
| 103-1 | Secuencia de conexión del plug (8 fotogramas) (1) | `out/01-objetos/103-plugin-1.png` | plug |
| 103-2 | Secuencia de conexión del plug (8 fotogramas) (2) | `out/01-objetos/103-plugin-2.png` | 103-1 |
| 103-3 | Secuencia de conexión del plug (8 fotogramas) (3) | `out/01-objetos/103-plugin-3.png` | 103-2 |
| 103-4 | Secuencia de conexión del plug (8 fotogramas) (4) | `out/01-objetos/103-plugin-4.png` | 103-3 |
| 103-5 | Secuencia de conexión del plug (8 fotogramas) (5) | `out/01-objetos/103-plugin-5.png` | 103-4 |
| 103-6 | Secuencia de conexión del plug (8 fotogramas) (6) | `out/01-objetos/103-plugin-6.png` | 103-5 |
| 103-7 | Secuencia de conexión del plug (8 fotogramas) (7) | `out/01-objetos/103-plugin-7.png` | 103-6 |
| 103-8 | Secuencia de conexión del plug (8 fotogramas) (8) | `out/01-objetos/103-plugin-8.png` | 103-7 |
| 104 | Pack de cables y conectores (6 ensamblajes) | `out/01-objetos/104-cable-pack.png` | 000, plug, pairs |
| 105 | Anatomía exploded del cable Cat6A | `out/01-objetos/105-cat6a-anatomy.png` | pairs |
| 106 | Anatomía exploded de la fibra óptica | `out/01-objetos/106-fiber-anatomy.png` | 000 |
| 203 | Rack real con cableado peinado (foto) | `out/02-rack/203-rack-dressed-photo.png` | field-certification, patch-install |
| 303 | Residencias Altamar en despiece | `out/03-edificios/303-altamar-exploded.png` | altamar |
| 304 | Brisas del Golf en despiece | `out/03-edificios/304-brisas-exploded.png` | brisas |
| 305 | Skyline de 6 edificios (mismo ángulo y escala) | `out/03-edificios/305-skyline-sheet.png` | model, altamar, brisas |
| 401 | K01 · Vista aérea de Versalles al atardecer | `out/04-pelicula/401-K01-aerial.png` | model |
| 411 | K11 · Vista aérea final con la red encendida | `out/04-pelicula/411-K11-aerial-network.png` | 401 |
| 501 | Productos instalados, hoja 1 (cámara, Wi-Fi, toma, fibra, bandeja) | `out/05-servicios/501-products-sheet-1.png` | 000, plug |
| 503-design | Escenas del proceso (diseño, instalación, entrega) (design) | `out/05-servicios/503-process-design.png` | field-certification, patch-install |
| 503-install | Escenas del proceso (diseño, instalación, entrega) (install) | `out/05-servicios/503-process-install.png` | field-certification, patch-install |
| 503-handover | Escenas del proceso (diseño, instalación, entrega) (handover) | `out/05-servicios/503-process-handover.png` | field-certification, patch-install |

## Prioridad 2 · efecto wow (30)

| ID | Asset | Carpeta y archivo | Referencias |
| --- | --- | --- | --- |
| 306-school | Maquetas Educativo e Industrial (en grande) (school) | `out/03-edificios/306-school.png` | model, altamar, brisas |
| 306-warehouse | Maquetas Educativo e Industrial (en grande) (warehouse) | `out/03-edificios/306-warehouse.png` | model, altamar, brisas |
| 402 | K02 · Atrio visto desde arriba | `out/04-pelicula/402-K02-atrium.png` | 401 |
| 403 | K03 · Pasillo de servicio con bandeja de cables | `out/04-pelicula/403-K03-corridor.png` | 402 |
| 404 | K04 · Cuarto de telecomunicaciones | `out/04-pelicula/404-K04-telecom-room.png` | 403 |
| 405 | K05 · Frente del rack, cableado peinado | `out/04-pelicula/405-K05-rack-front.png` | 404, 203 |
| 406 | K06 · Macro del puerto RJ45 | `out/04-pelicula/406-K06-port-macro.png` | 405, plug |
| 407 | K07 · Túnel de pares trenzados | `out/04-pelicula/407-K07-copper-tunnel.png` | 406, pairs |
| 408 | K08 · Túnel de fibra óptica | `out/04-pelicula/408-K08-fiber-tunnel.png` | 407 |
| 409 | K09 · Emerge en la toma de la tienda | `out/04-pelicula/409-K09-wall-outlet.png` | 408, 104 |
| 410 | K10 · Tienda conectada | `out/04-pelicula/410-K10-store.png` | 409 |
| 502 | Productos instalados, hoja 2 (PoE, UPS, cassette, tester, rack mural) | `out/05-servicios/502-products-sheet-2.png` | 000, 501 |
| 504 | Macro de manos terminando un conector | `out/05-servicios/504-hands-ports-macro.png` | patch-install |
| 601 | Destello anamórfico horizontal | `out/06-atmosfera/601-flare.png` | - |
| 602 | Haces de luz volumétricos con polvo | `out/06-atmosfera/602-shafts.png` | - |
| 603 | Partículas flotantes (bokeh) | `out/06-atmosfera/603-motes.png` | - |
| 604 | Resplandor de fibra | `out/06-atmosfera/604-fiber-glow.png` | - |
| 605 | Estelas de datos verticales | `out/06-atmosfera/605-data-streaks.png` | - |
| 607 | Fondo: bandeja de cables en el techo | `out/06-atmosfera/607-bg-tray.png` | field-certification |
| 608 | Fondo: pasillo de racks | `out/06-atmosfera/608-bg-aisle.png` | field-certification |
| 609 | Fondo: fibra óptica en macro | `out/06-atmosfera/609-bg-fiber-macro.png` | field-certification |
| 610 | Fondo: fachada del centro comercial de noche | `out/06-atmosfera/610-bg-mall-night.png` | field-certification |
| 611 | Fondo: cableado naranja difuminado | `out/06-atmosfera/611-bg-datacenter-orange.png` | field-certification |
| 701 | Rack en isométrico (despiece lineal) | `out/07-planos/701-line-rack-iso.png` | - |
| 702 | Diagrama del montante del edificio | `out/07-planos/702-line-riser.png` | - |
| 703 | Planta de un nivel en isométrico | `out/07-planos/703-line-floorplan.png` | - |
| 704 | Sección del cable en línea | `out/07-planos/704-line-cable-section.png` | - |
| 801 | Símbolo de marca (única excepción: gráfico, no foto) | `out/08-marca/801-brand-mark.png` | dante-a1 |
| 802 | Tarjeta para compartir (Open Graph) | `out/08-marca/802-og-card.png` | pairs |
| 803 | Ilustración de la página 404 (cable desconectado) | `out/08-marca/803-404-unplugged.png` | plug |

## Prioridad 3 · pulido (10)

| ID | Asset | Carpeta y archivo | Referencias |
| --- | --- | --- | --- |
| 606 | Grano de película (tileable) | `out/06-atmosfera/606-grain.png` | - |
| 804 | Fondo de cables trenzados (foto; lo hago continuo yo) | `out/08-marca/804-braid-pattern.png` | - |
| 901 | Textura (foto macro): alu-light | `out/09-materiales/901-tex-alu-light.png` | - |
| 902 | Textura (foto macro): alu-dark | `out/09-materiales/902-tex-alu-dark.png` | - |
| 903 | Textura (foto macro): rubber | `out/09-materiales/903-tex-rubber.png` | - |
| 904 | Textura (foto macro): orange-jacket | `out/09-materiales/904-tex-orange-jacket.png` | - |
| 905 | Panorama de iluminación de estudio | `out/09-materiales/905-studio-env.png` | - |
| 1001 | Atrio del centro comercial con gente (borrosa) | `out/10-vida-real/1001-life-mall-lifestyle.png` | field-certification |
| 1002 | Oficina abierta con Wi-Fi | `out/10-vida-real/1002-life-open-office.png` | field-certification |
| 1003 | Apartamento con internet en cada cuarto | `out/10-vida-real/1003-life-apartment.png` | field-certification |

