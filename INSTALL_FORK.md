# Instalar esta versión (fork jadepedro) en otro equipo

Esta versión está en la rama `original-aspect-resize-session` del fork
https://github.com/jadepedro/minimax-h3-studio

Incluye:
- Aspecto "Original" en image-to-video (mantiene las proporciones de la imagen inicial).
- Botón **Redimensionar** en las acciones del vídeo (pad / crop / stretch con ffmpeg).
- Restauración de la sesión: prompt, cola, imágenes de referencia, fotogramas inicial y final, modo i2v y vídeo abierto.
- Arreglo de `comfy_boot.py` para que `server.py` no se cargue desde la carpeta equivocada.

## 1. Instalar el launcher con Pinokio

Instala MiniMax H3 Studio desde Pinokio como de costumbre. Así se descargan
el repositorio original, ComfyUI, los modelos y el entorno Python.

## 2. Cambiar el código a esta versión

Abre una terminal en la carpeta del proyecto dentro de Pinokio
(la que contiene `comfy_boot.py` y `studio/`) y ejecuta:

```
git remote add fork https://github.com/jadepedro/minimax-h3-studio.git
git fetch fork
git checkout -b original-aspect-resize-session fork/original-aspect-resize-session
```

Si el comando `git remote add` dice que `fork` ya existe, omítelo y sigue con `git fetch fork`.

## 3. Reiniciar Studio

Desde Pinokio, pulsa **Stop** y luego **Start** en MiniMax H3 Studio.
Los cambios de Python (`server.py`, `comfy_boot.py`, `lib/video_resize.py`) solo
se cargan al arrancar. Después, recarga la página del navegador con **Ctrl+F5**.

## Avisos

- **No uses Update desde Pinokio** mientras estés en esta rama. Update vuelve al
  repositorio original y puede cambiar de rama o perder estos cambios.
  Para actualizar esta versión, ejecuta `git pull fork original-aspect-resize-session`.
- **Los datos no viajan con git.** Vídeos, prompts guardados, referencias y la sesión
  están en `DATA/` y `studio/DATA/`. Si los quieres en el otro equipo, cópialos a mano.
- **Modelos y entorno de ComfyUI** se instalan con Pinokio en cada equipo; no están en el repositorio.

## Para volver a la versión original

```
git checkout main
```
