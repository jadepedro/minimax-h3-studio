(() => {
  const $ = (id) => document.getElementById(id);
  const STRINGS = {
    es: {
      open: 'Redimensionar',
      hint: 'Crea una copia del vídeo con otro tamaño',
      needClip: 'Abre antes un vídeo',
      title: 'Redimensionar vídeo',
      intro: 'El vídeo original se conserva. Se crea una copia nueva con el tamaño elegido.',
      width: 'Ancho (px)',
      height: 'Alto (px)',
      fromImage: 'Tomar tamaño de una imagen…',
      imageSize: (w, h) => `Tamaño de la imagen: ${w}×${h}`,
      fit: 'Ajuste',
      fitPad: 'Completo con bordes negros',
      fitPadNote: 'Se ve todo el encuadre. Sin deformar.',
      fitCrop: 'Llenar y recortar',
      fitCropNote: 'Sin bordes. Se recorta lo que sobra. Sin deformar.',
      fitStretch: 'Estirar',
      fitStretchNote: 'Fuerza el tamaño exacto. Deforma la imagen.',
      run: 'Redimensionar',
      cancel: 'Cancelar',
      queued: 'Redimensionado añadido a la cola.',
      failed: 'No se pudo redimensionar.',
      invalid: 'Introduce un ancho y alto válidos (16–4096 px).',
    },
    en: {
      open: 'Resize',
      hint: 'Creates a copy of the video at another size',
      needClip: 'Open a video first',
      title: 'Resize video',
      intro: 'The original video is kept. A new copy is made at the chosen size.',
      width: 'Width (px)',
      height: 'Height (px)',
      fromImage: 'Take size from an image…',
      imageSize: (w, h) => `Image size: ${w}×${h}`,
      fit: 'Fit',
      fitPad: 'Whole frame with black bars',
      fitPadNote: 'The full frame is kept. No distortion.',
      fitCrop: 'Fill and crop',
      fitCropNote: 'No bars. The overflow is cropped. No distortion.',
      fitStretch: 'Stretch',
      fitStretchNote: 'Forces the exact size. Distorts the picture.',
      run: 'Resize',
      cancel: 'Cancel',
      queued: 'Resize added to the queue.',
      failed: 'Could not resize.',
      invalid: 'Enter a valid width and height (16–4096 px).',
    },
  };

  let clip = null;

  function lang() {
    return window.h3Lang?.() === 'en' ? 'en' : 'es';
  }

  function s() {
    return STRINGS[lang()];
  }

  function syncButton() {
    const button = $('btn-video-resize');
    if (!button) return;
    button.disabled = !clip?.id;
    button.title = clip?.id ? s().hint : s().needClip;
    button.textContent = s().open;
  }

  async function postJson(url, body) {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw Error(window.h3ErrDetail?.(data) || data.detail?.detail || data.detail || String(response.status));
    }
    return data;
  }

  function readImageSize(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const size = { w: img.naturalWidth, h: img.naturalHeight };
        URL.revokeObjectURL(url);
        resolve(size);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(s().failed));
      };
      img.src = url;
    });
  }

  function openModal() {
    if (!clip?.id) return;
    const id = clip.id;
    const L = s();
    const modal = document.createElement('dialog');
    modal.className = 'video-upscale-dialog';
    modal.innerHTML = `<form method="dialog">
      <h3>${L.title}</h3>
      <p class="muted">${L.intro}</p>
      <div class="vr-size" style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">
        <label>${L.width}<input type="number" class="vr-w" min="16" max="4096" step="2" style="width:110px"></label>
        <label>${L.height}<input type="number" class="vr-h" min="16" max="4096" step="2" style="width:110px"></label>
        <button type="button" class="btn-ghost vr-from-image">${L.fromImage}</button>
        <input type="file" class="vr-file" accept="image/*" hidden>
      </div>
      <p class="muted vr-image-note"></p>
      <fieldset style="border:0;padding:0;margin:12px 0">
        <legend>${L.fit}</legend>
        <label style="display:block"><input type="radio" name="vr-fit" value="pad" checked> <strong>${L.fitPad}</strong> <span class="muted">${L.fitPadNote}</span></label>
        <label style="display:block"><input type="radio" name="vr-fit" value="crop"> <strong>${L.fitCrop}</strong> <span class="muted">${L.fitCropNote}</span></label>
        <label style="display:block"><input type="radio" name="vr-fit" value="stretch"> <strong>${L.fitStretch}</strong> <span class="muted">${L.fitStretchNote}</span></label>
      </fieldset>
      <p role="status" class="vr-status"></p>
      <div class="row-btns">
        <button type="button" class="btn-primary vr-run">${L.run}</button>
        <button type="button" class="btn-secondary vr-cancel">${L.cancel}</button>
      </div>
    </form>`;
    document.body.appendChild(modal);

    const wInput = modal.querySelector('.vr-w');
    const hInput = modal.querySelector('.vr-h');
    const fileInput = modal.querySelector('.vr-file');
    const imageNote = modal.querySelector('.vr-image-note');
    const status = modal.querySelector('.vr-status');
    const runButton = modal.querySelector('.vr-run');

    wInput.value = clip.width || 1280;
    hInput.value = clip.height || 720;

    modal.querySelector('.vr-from-image').onclick = () => fileInput.click();
    fileInput.onchange = async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      try {
        const { w, h } = await readImageSize(file);
        wInput.value = w;
        hInput.value = h;
        imageNote.textContent = L.imageSize(w, h);
        status.textContent = '';
      } catch (error) {
        status.textContent = error.message;
      }
    };

    runButton.onclick = async () => {
      const width = Number(wInput.value);
      const height = Number(hInput.value);
      const fit = modal.querySelector('input[name="vr-fit"]:checked')?.value || 'pad';
      if (!(width >= 16 && width <= 4096 && height >= 16 && height <= 4096)) {
        status.textContent = L.invalid;
        return;
      }
      runButton.disabled = true;
      try {
        await postJson(`/api/clips/${encodeURIComponent(id)}/resize`, { width, height, fit });
        status.textContent = L.queued;
        await window.h3RefreshJobs?.();
        modal.close();
      } catch (error) {
        status.textContent = error.message || L.failed;
        runButton.disabled = false;
      }
    };

    modal.querySelector('.vr-cancel').onclick = () => modal.close();
    modal.onclose = () => modal.remove();
    modal.showModal();
  }

  document.addEventListener('h3-player-clip', (e) => { clip = e.detail; syncButton(); });
  document.addEventListener('h3-lang', syncButton);
  function bind() {
    const button = $('btn-video-resize');
    if (button) button.onclick = openModal;
    syncButton();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
