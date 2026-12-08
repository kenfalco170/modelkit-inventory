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
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PHOTOS, 'readonly');
      const idx = tx.objectStore(STORE_PHOTOS).index('modelId');
      const req = idx.getAll(IDBKeyRange.only(modelId));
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

  async function savePhoto(photoRecord) {
    const db = await openDb();
    const record = {
      ...photoRecord,
      id: photoRecord.id || ('ph_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9)),
      modelId: Number(photoRecord.modelId),
      isPrimary: Boolean(photoRecord.isPrimary),
      createdAt: photoRecord.createdAt || new Date().toISOString()
    };
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PHOTOS, 'readwrite');
      const req = tx.objectStore(STORE_PHOTOS).put(record);
      req.onsuccess = () => resolve(record);
      req.onerror = () => reject(req.error);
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

  // ─── IMAGE PROCESSING: MAX 1200PX + THUMB 300PX + WEBP/JPG ~80% + STRIP EXIF/GPS ──
  function canvasToBlob(canvas, quality = 0.80) {
    return new Promise(resolve => {
      canvas.toBlob(webpBlob => {
        if (webpBlob && webpBlob.type === 'image/webp') {
          resolve({ blob: webpBlob, mimeType: 'image/webp', ext: 'webp' });
        } else {
          canvas.toBlob(jpgBlob => {
            resolve({ blob: jpgBlob, mimeType: 'image/jpeg', ext: 'jpg' });
          }, 'image/jpeg', quality);
        }
      }, 'image/webp', quality);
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
   * Ridimensiona a max 1200px (lato lungo), comprime WebP/JPG ~80%,
   * rimuove EXIF/GPS (ridisegno su canvas) e genera miniatura ~300px.
   */
  async function processImageFile(fileOrBlob, maxLongSide = 1200, thumbSide = 300, quality = 0.80) {
    const img = await loadImageFromFileOrBlob(fileOrBlob);
    const main = resizeToCanvas(img, maxLongSide);
    const mainRes = await canvasToBlob(main.canvas, quality);
    const thumb = resizeToCanvas(img, thumbSide);
    const thumbRes = await canvasToBlob(thumb.canvas, 0.78);
    return {
      blob: mainRes.blob,
      thumbBlob: thumbRes.blob,
      mimeType: mainRes.mimeType,
      ext: mainRes.ext,
      width: main.width,
      height: main.height,
      size: mainRes.blob.size
    };
  }

  async function createThumbnailBlob(fileOrBlob, thumbSide = 300, quality = 0.78) {
    const img = await loadImageFromFileOrBlob(fileOrBlob);
    const thumb = resizeToCanvas(img, thumbSide);
    const thumbRes = await canvasToBlob(thumb.canvas, quality);
    return thumbRes.blob;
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
    requestPersistence,
    getStorageEstimate
  };
})(window);
