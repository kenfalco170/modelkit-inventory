/* =============================================================================
   MYMODELKIT — ISOLATED LOCAL STORAGE MODULE (storage.js)
   Backend: IndexedDB (models + binary photo Blobs)
   Interfaccia chiara e sostituibile:
     init, listModels, getModel, saveModel, saveModelsBatch, deleteModel,
     clearAll, listPhotos, listAllPhotos, getPhoto, savePhoto, deletePhoto,
     deletePhotosByModel, processImageFile, requestPersistence, getStorageEstimate
   ============================================================================= */

'use strict';

(function (global) {
  const DB_NAME      = 'MyModelKitLocalDB';
  const DB_VERSION   = 1;
  const STORE_MODELS = 'models';
  const STORE_PHOTOS = 'photos';

  let dbInstance = null;

  function openDb() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = e => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_MODELS)) {
          const mStore = db.createObjectStore(STORE_MODELS, { keyPath: 'id', autoIncrement: true });
          mStore.createIndex('status',   'status',   { unique: false });
          mStore.createIndex('scale',    'scale',    { unique: false });
          mStore.createIndex('brand',    'brand',    { unique: false });
          mStore.createIndex('category', 'category', { unique: false });
          mStore.createIndex('kitCode',  'kitCode',  { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
          const pStore = db.createObjectStore(STORE_PHOTOS, { keyPath: 'id' });
          pStore.createIndex('modelId', 'modelId', { unique: false });
        }
      };
      req.onsuccess = e => {
        dbInstance = e.target.result;
        resolve(dbInstance);
      };
      req.onerror = e => reject(e.target.error);
    });
  }

  async function init() {
    await openDb();
    return requestPersistence();
  }

  async function listModels() {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MODELS, 'readonly');
      const req = tx.objectStore(STORE_MODELS).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function getModel(id) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MODELS, 'readonly');
      const req = tx.objectStore(STORE_MODELS).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveModel(model) {
    const db = await openDb();
    const copy = { ...model };
    if (copy.id === undefined || copy.id === null || copy.id === '') {
      delete copy.id;
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MODELS, 'readwrite');
      const store = tx.objectStore(STORE_MODELS);
      const req = copy.id !== undefined ? store.put(copy) : store.add(copy);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveModelsBatch(models) {
    const db = await openDb();
    const CHUNK = 250;
    for (let i = 0; i < models.length; i += CHUNK) {
      const slice = models.slice(i, i + CHUNK);
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_MODELS, 'readwrite');
        const store = tx.objectStore(STORE_MODELS);
        for (const m of slice) {
          const copy = { ...m };
          if (copy.id === undefined || copy.id === null || copy.id === '') delete copy.id;
          if (copy.id !== undefined) store.put(copy);
          else store.add(copy);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }
  }

  async function deletePhotosByModel(modelId) {
    const photos = await listPhotos(modelId);
    if (!photos.length) return;
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PHOTOS, 'readwrite');
      const store = tx.objectStore(STORE_PHOTOS);
      for (const p of photos) store.delete(p.id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function deleteModel(id) {
    await deletePhotosByModel(id);
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MODELS, 'readwrite');
      const req = tx.objectStore(STORE_MODELS).delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async function clearAll() {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_MODELS, STORE_PHOTOS], 'readwrite');
      tx.objectStore(STORE_MODELS).clear();
      tx.objectStore(STORE_PHOTOS).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function listPhotos(modelId) {
    const db = await openDb();
    const numericId = Number(modelId);
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PHOTOS, 'readonly');
      const idx = tx.objectStore(STORE_PHOTOS).index('modelId');
      const req = idx.getAll(IDBKeyRange.only(numericId));
      req.onsuccess = () => {
        const arr = req.result || [];
        arr.sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
        resolve(arr);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function listAllPhotos() {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PHOTOS, 'readonly');
      const req = tx.objectStore(STORE_PHOTOS).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function getPhoto(photoId) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PHOTOS, 'readonly');
      const req = tx.objectStore(STORE_PHOTOS).get(photoId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  function isQuotaError(err) {
    if (!err) return false;
    const name = String(err.name || '');
    const msg = String(err.message || '');
    return name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || /quota/i.test(msg);
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      if (!blob) return resolve('');
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(reader.error || new Error('Errore lettura immagine'));
      reader.readAsDataURL(blob);
    });
  }

  function dataUrlToBlob(dataUrl) {
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return null;
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx === -1) return null;
    const header = dataUrl.slice(5, commaIdx);
    const mimeMatch = header.match(/^([^;]+)/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const b64 = dataUrl.slice(commaIdx + 1);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mimeType });
  }

  async function savePhoto(photoRecord) {
    const db = await openDb();
    let blob = photoRecord.blob || null;
    let dataUrl = (typeof photoRecord.dataUrl === 'string' && photoRecord.dataUrl.startsWith('data:image/'))
      ? photoRecord.dataUrl
      : '';

    if (!blob && dataUrl) {
      blob = dataUrlToBlob(dataUrl);
    }
    if (blob && !dataUrl) {
      try { dataUrl = await blobToDataUrl(blob); } catch {}
    }

    let thumbBlob = photoRecord.thumbBlob || blob;
    let thumbDataUrl = (typeof photoRecord.thumbDataUrl === 'string' && photoRecord.thumbDataUrl.startsWith('data:image/'))
      ? photoRecord.thumbDataUrl
      : '';
    if (!thumbBlob && thumbDataUrl) {
      thumbBlob = dataUrlToBlob(thumbDataUrl);
    }
    if (thumbBlob && !thumbDataUrl) {
      try { thumbDataUrl = await blobToDataUrl(thumbBlob); } catch {}
    }

    const record = {
      id: photoRecord.id || ('ph_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9)),
      modelId: Number(photoRecord.modelId),
      blob,
      thumbBlob: thumbBlob || blob,
      dataUrl,
      thumbDataUrl: thumbDataUrl || dataUrl,
      mimeType: photoRecord.mimeType || (blob && blob.type) || 'image/jpeg',
      isPrimary: Boolean(photoRecord.isPrimary),
      createdAt: photoRecord.createdAt || new Date().toISOString()
    };
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PHOTOS, 'readwrite');
      const req = tx.objectStore(STORE_PHOTOS).put(record);
      req.onsuccess = () => resolve(record);
      req.onerror = () => reject(req.error);
      tx.onabort = () => reject(tx.error || new Error('Transazione IndexedDB interrotta'));
    });
  }

  async function deletePhoto(photoId) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PHOTOS, 'readwrite');
      const req = tx.objectStore(STORE_PHOTOS).delete(photoId);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  // ─── IMAGE PROCESSING: MAX 1200PX + THUMB 300PX + JPEG ~80% + STRIP EXIF/GPS + DATA URL ──
  function canvasToBlob(canvas, quality = 0.80) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(jpgBlob => {
        if (jpgBlob) {
          resolve({ blob: jpgBlob, mimeType: 'image/jpeg', ext: 'jpg' });
        } else {
          try {
            const dataUrl = canvas.toDataURL('image/jpeg', quality);
            const fallbackBlob = dataUrlToBlob(dataUrl);
            resolve({ blob: fallbackBlob, mimeType: 'image/jpeg', ext: 'jpg' });
          } catch (e) {
            reject(e);
          }
        }
      }, 'image/jpeg', quality);
    });
  }

  function loadImageFromFileOrBlob(fileOrBlob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(fileOrBlob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('File immagine non valido'));
      };
      img.src = url;
    });
  }

  function resizeToCanvas(img, maxSide) {
    let w = img.naturalWidth || img.width;
    let h = img.naturalHeight || img.height;
    if (w > maxSide || h > maxSide) {
      if (w >= h) {
        h = Math.max(1, Math.round((h * maxSide) / w));
        w = maxSide;
      } else {
        w = Math.max(1, Math.round((w * maxSide) / h));
        h = maxSide;
      }
    }
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    return { canvas, width: w, height: h };
  }

  /**
   * Ridimensiona a max 1200px (lato lungo), comprime JPEG ~80%,
   * rimuove EXIF/GPS (ridisegno su canvas), genera miniatura ~300px
   * e restituisce sia Blob che Data URL Base64 portabile tra dispositivi.
   */
  async function processImageFile(fileOrBlob, maxLongSide = 1200, thumbSide = 300, quality = 0.80) {
    const img = await loadImageFromFileOrBlob(fileOrBlob);
    const main = resizeToCanvas(img, maxLongSide);
    const mainRes = await canvasToBlob(main.canvas, quality);
    const mainDataUrl = main.canvas.toDataURL('image/jpeg', quality);
    const thumb = resizeToCanvas(img, thumbSide);
    const thumbRes = await canvasToBlob(thumb.canvas, 0.78);
    const thumbDataUrl = thumb.canvas.toDataURL('image/jpeg', 0.78);
    return {
      blob: mainRes.blob,
      thumbBlob: thumbRes.blob,
      dataUrl: mainDataUrl,
      thumbDataUrl,
      mimeType: mainRes.mimeType,
      ext: mainRes.ext,
      width: main.width,
      height: main.height,
      size: mainRes.blob ? mainRes.blob.size : 0
    };
  }

  async function createThumbnailBlob(fileOrBlob, thumbSide = 300, quality = 0.78) {
    try {
      const img = await loadImageFromFileOrBlob(fileOrBlob);
      const thumb = resizeToCanvas(img, thumbSide);
      const thumbRes = await canvasToBlob(thumb.canvas, quality);
      return thumbRes.blob || fileOrBlob;
    } catch {
      return fileOrBlob;
    }
  }

  /**
   * Ruota un'immagine di `degrees` (multipli di 90° in senso orario),
   * mantiene lato lungo max 1200px, rigenera Blob, Data URL Base64 e miniatura ~300px.
   */
  async function rotateImageBlob(fileOrBlob, degrees = 90, maxLongSide = 1200, thumbSide = 300, quality = 0.80) {
    const img = await loadImageFromFileOrBlob(fileOrBlob);
    const normDeg = ((degrees % 360) + 360) % 360;
    const swap = (normDeg === 90 || normDeg === 270);
    let srcW = img.naturalWidth || img.width;
    let srcH = img.naturalHeight || img.height;
    let outW = swap ? srcH : srcW;
    let outH = swap ? srcW : srcH;

    if (outW > maxLongSide || outH > maxLongSide) {
      if (outW >= outH) {
        outH = Math.max(1, Math.round((outH * maxLongSide) / outW));
        outW = maxLongSide;
      } else {
        outW = Math.max(1, Math.round((outW * maxLongSide) / outH));
        outH = maxLongSide;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    ctx.translate(outW / 2, outH / 2);
    ctx.rotate((normDeg * Math.PI) / 180);
    const drawW = swap ? outH : outW;
    const drawH = swap ? outW : outH;
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);

    const mainRes = await canvasToBlob(canvas, quality);
    const mainDataUrl = canvas.toDataURL('image/jpeg', quality);
    const thumb = resizeToCanvas(canvas, thumbSide);
    const thumbRes = await canvasToBlob(thumb.canvas, 0.78);
    const thumbDataUrl = thumb.canvas.toDataURL('image/jpeg', 0.78);

    return {
      blob: mainRes.blob,
      thumbBlob: thumbRes.blob,
      dataUrl: mainDataUrl,
      thumbDataUrl,
      mimeType: mainRes.mimeType,
      ext: mainRes.ext,
      width: outW,
      height: outH,
      size: mainRes.blob ? mainRes.blob.size : 0
    };
  }

  async function requestPersistence() {
    let persisted = false;
    try {
      if (navigator.storage && typeof navigator.storage.persisted === 'function') {
        persisted = await navigator.storage.persisted();
        if (!persisted && typeof navigator.storage.persist === 'function') {
          persisted = await navigator.storage.persist();
        }
      }
    } catch {}
    return getStorageEstimate(persisted);
  }

  async function getStorageEstimate(knownPersisted = null) {
    let persisted = knownPersisted;
    let usage = 0;
    let quota = 0;
    try {
      if (persisted === null && navigator.storage && typeof navigator.storage.persisted === 'function') {
        persisted = await navigator.storage.persisted();
      }
      if (navigator.storage && typeof navigator.storage.estimate === 'function') {
        const est = await navigator.storage.estimate();
        usage = est.usage || 0;
        quota = est.quota || 0;
      }
    } catch {}
    const supported = Boolean(navigator.storage && typeof navigator.storage.estimate === 'function');
    return { supported, persisted: Boolean(persisted), usage, quota };
  }

  global.ModelKitStorage = {
    init,
    listModels,
    getModel,
    saveModel,
    saveModelsBatch,
    deleteModel,
    clearAll,
    listPhotos,
    listAllPhotos,
    getPhoto,
    savePhoto,
    deletePhoto,
    deletePhotosByModel,
    processImageFile,
    createThumbnailBlob,
    rotateImageBlob,
    blobToDataUrl,
    dataUrlToBlob,
    isQuotaError,
    requestPersistence,
    getStorageEstimate
  };
})(window);
