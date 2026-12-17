# Reliê · Resultados 2026

Experiencias web 3D (Three.js) + video vertical para presentar a cada cliente de **Reliê** (agencia de marketing inmobiliario) los resultados de su año. Un recorrido de dron donde el edificio del cliente se construye nivel por nivel con el scroll y las cifras cruzan la escena.

Publicado en **https://reliemx.github.io/<slug>** (organización GitHub **RelieMX**, repo `RelieMX/reliemx.github.io`, cuenta admin FelipeVesgaRelie — **nunca** felipevesga2003-blip). Pages por GitHub Actions: el workflow ejecuta `python3 tools/build.py` y publica `site/`. Antes de hacer push: `gh auth status` → la cuenta activa debe ser FelipeVesgaRelie (`gh auth switch` si no). El repo viejo `FelipeVesgaRelie/relie-resultados-2026` solo redirige a /chapultepec427.

| slug | proyecto | modelo |
|---|---|---|
| chapultepec427 | Chapultepec 427 | torre de 36 niveles (podio de celosía, bloque de concreto, fuste, voladizos de vidrio) |
| torremedica | Torre Médica Acueducto | 15 niveles: podio oscuro sobre pilotes, muro cortina azul con antepechos negros, jardineras, helipuerto |
| xelozia | Xelozía | dos torres de azulejo gris (16 y 19 niveles) con ranura de balcones, planta baja comercial |
| lazaro | Lázaro (Vianza) | dos torres terracota sobre podio de estacionamiento, balcones con jardineras y panel a dos aguas |
| medicacountry | Médica Country | torre de 17 niveles: franjas vidrio/piedra, esquinas con aletas, corona con logo |
| tanhiamezquitan | Tanhia Mezquitan 635 | fachada histórica de ladrillo con arcos + bloque escalonado gris + torre de ladrillo oscuro |
| palmares | Residencial Palmares | **sin ciudad**: privada de 20 lotes en campo; las casas (3 modelos reales) salen del suelo; lotes vacíos al azar |

Renders de referencia: `Downloads\Renders\<proyecto>`. Branding: Drive `G:\.shortcut-targets-by-id\1smrczmkj7oAy68IJemLYyPZRDKooGSda\Reliê\<carpeta del proyecto>` (logos copiados a `site/<slug>/`).

## Estructura
- `site/<slug>/datos.json` — **los datos editables** (nombre, nombre para la voz, logo, cifras, textos de tarjetas). Se leen al cargar la página: para cambiar cifras basta editar este archivo y hacer push (no hace falta build). En las frases `{v}` = cifra formateada, `{proyecto}` = nombre. Formatos: n, x (veces), M (millones), $ (pesos), % . `genero: "f"` hace que la voz diga "seiscientas doce" (sustantivo femenino). Si una cifra no existe en el Excel, **se borra su bloque** (nunca inventar); las demás se reparten solas. Fuente de las cifras: el documento '<Proyecto> · Datos para el reporte anual 2026' de la carpeta **Reporte anual** de cada proyecto en Drive (`_fuente` lo indica). Cargadas el 14 dic 2026 en 6 proyectos; **Tanhia no tiene documento** y sigue con cifras de ejemplo (`_estado`). Formatos extra: `$M` (millones de pesos, $13.1M) y `%` con decimal (3.7%). Campos opcionales por cifra: `nota` (frase corta bajo la principal), `detalle` (texto de la tarjeta fija de abajo: amplía o explica la cifra con datos que ya existen, sin repetir la frase 3D ni inventar; si falta, repite la frase) y `pieza` `{img, video}` (miniatura de la pieza del año, archivo en `site/<slug>/`: pieza-arte3, pieza-ad5 = video `2 (2).mov` de TM (AD-5 de la campaña de agosto; en pantalla se dice "el video de agosto", no "AD-5"), pieza-carrusel = PAUTA 2_1 de Lázaro, pieza-dron = VIDEO 1 - 12 OCT de Palmares). Textos cercanos con ¡!, **sin nombrar marcas** (nada de "Meta"; decir pauta digital). Los % llevan barra que crece; números ≥100,000 se abrevian en la cifra 3D (518K) y la tarjeta lleva el exacto. Frases repartidas en renglones parejos (sin palabras sueltas). En celular (web vertical, no el video) las tarjetas 3D salen 30% más grandes; nota en Poppins 37px; frase de la tarjeta HTML de abajo 15.5px en celular.
- `site/<slug>/index.html` — generado por `python tools/build.py [slug…]` (también copia `src/comun/` → lib, fuentes, logos Reliê; esas copias están en .gitignore).
- `src/template.html` — plantilla común (interfaz, renderer, utilidades de escena, `marcaCalle()` para valla + tótem, grúa, avioneta, cámara, cifras, tarjetas). `src/_intro.js` intro, `src/_loop.js` recorrido + modo video, `src/_tex.js` texturas, `src/_ciudad.js` entorno urbano común.
- `src/proyectos/<slug>/escena.js` — modelo del proyecto. Contrato: define `NL`, `FH`, `baseY`, `lv` (grupos que aparecen en orden con el scroll) y `ESC` = `{ C, grua: {x,z,color,h} | null, avion: {y,yV}, cam: {R,minY,finalR,finalY,finalLook,calle…}, revelar?(g,i,k,t), etiqueta?(b) }`. Prefijar los nombres propios (tmG, xzT…) para no chocar con la plantilla. `config.json {"ciudad": false}` quita la ciudad (Palmares).

## Decisiones de diseño (aprobadas por el usuario)
- **Marca Reliê:** logo sello; #BE285D (antes #AD2455; aclarado levemente para contraste con oscuros), #1E1E1E, blanco; Playfair Display (Bold 700) + Poppins; interfaz limpia, sin bordes negros, sombras suaves.
- **Intro:** Comenzar (activa sonido) → sello → "Rêlie" → "Rêsultados" → "<Proyecto> · 2026" → cortina. Nada se solapa. El scroll se bloquea durante la intro (en celular descartaba el letrero).
- **Letrero** "Desliza hacia abajo para comenzar" tras la intro; se va al primer scroll; no sale en video.
- **Fidelidad a los renders** en colores, volúmenes y detalles; mismo efecto de construcción por niveles en todos; solo cambian el modelo y la velocidad (menos niveles = sube más lento por nivel).
- **Dron:** espiral suave, sin temblor. **Cifras** planas en Playfair + tarjeta, cruzando el cuadro; alternan tarjeta blanca y tarjeta roja con texto blanco; texto de la tarjeta roja en negrita; la cifra siempre en rojo de marca (sobre el cielo, en blanco no se leía). Sin sombras en los números (no le gustan). `ESC.rojaCerca` (Lázaro, Tanhia): la cifra cercana cae sobre ladrillo, va en tarjeta roja y la cifra en blanco (el vino oscuro no le gustó). Cifras, tarjetas, barras y miniaturas con depthTest false (siempre encima: ni el edificio las tapa ni parpadean). Fuente 3D `playfair-700.typeface.json` es un subconjunto: si hace falta otro carácter, agregarlo (se agregó 'K' desde el woff2 con fontTools). Carteles de calle en HD (lienzos 4096/2800 px, suavizado alto, anisotropía 16); logos Xelozía (brand guideline .ai) y Torre Médica (logo torre medica.pdf) re-extraídos en vectorial a 1600/2400 px; Chapultepec, lobby Médica Country y placa de la grúa también al doble.
- **Calle:** valla de obra + tótem con la marca de cada proyecto; grúa en un color de su paleta. Palmares: sin calles extra ni edificios, solo la calle principal; barda de piedra, acceso con portón de madera y marquesina, palmeras.
- **Cierre:** "Gracias por construir resultados con nosotros" + "Ver de nuevo"; avioneta con banderola.
- **Sonido:** Web Audio sintetizado, elegante. Música de fondo muy tenue (ganancia .07 en el master, entra suave tras «Comenzar», en bucle, se pausa con la pestaña oculta): «Romantic 01» de Mixkit (jazz lounge con saxofón, licencia Mixkit libre, sin atribución), `src/comun/musica.mp3` (96 kbps). Solo web, no en el video. Versionado automático: build.py pone `?v=<huella>` a los recursos y `version.txt`; la página se recarga sola si la versión en caché es vieja (no hace falta Ctrl+F5).

## Video vertical (`?video=1`)
- Más ágil que la web: intro de ~7.5 s en web y ×1.15 en video, recorrido de 30 s, cierre de 5.4 s → ~41.5 s. Tarjetas con motion graphics (cortina, línea que crece, palabras que suben, cifra que cuenta, índice "03 / 10"). Sin "desliza" en ningún texto.
- `python tools/render.py <slug>` → `frames/<slug>/` (cuadros, track.wav, tiempos.json) + `videos/<slug>_sin_voz.mp4`. `--muestra 2,9,20` para revisar segundos sueltos.
- Voz: `python tools/voz_gemini.py --proyecto <slug> --guion` (ver guion armado desde datos.json) y `--toma-unica` (una sola petición a Gemini TTS, voz **Charon**, modelo `gemini-3.8-flash-tts`; clave en `.env`). Plan gratuito: 10 peticiones/día. Para rehacer, borrar `voz/<slug>/toma_unica_Charon.wav`. Unir: `ffmpeg -i videos/<slug>_sin_voz.mp4 -i frames/<slug>/track_con_voz.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart videos/<slug>.mp4` (sin `-shortest`).
- Revisar cada video completo (cortes, cifras, tarjetas) antes de entregar.

## Pendiente
1. **Tanhia Mezquitan**: falta su documento de reporte anual en Drive (solo hay informes de pauta ago–oct). Cuando exista, cargarlo igual que los demás. Luego regenerar voz y videos de los 7.
2. Videos finales con voz de los 7 proyectos (después del Excel). El de Chapultepec entregado antes (66 s, versión vieja) queda obsoleto.
3. WhatsApp: si un MP4 pesa mucho, comprimir (`-crf 26`).
