/* =============================================================================
   MYMODELKIT — ZERO-DEPENDENCY PURE JS ZIP ARCHIVER & READER (zip.js)
   100% offline, senza librerie esterne.
   Supporta scrittura STORE (compatibile con tutti i sistemi) e lettura STORE + DEFLATE.
   ============================================================================= */

'use strict';

(function (global) {
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
    crcTable[n] = c >>> 0;
  }

  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      c = crcTable[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    }
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function getDosDateTime(date = new Date()) {
    const yr = Math.max(1980, date.getFullYear()) - 1980;
    const dosDate = (yr << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
    const dosTime = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
    return { dosDate, dosTime };
  }

  /**
   * Crea un Blob ZIP valido da un array di { name: string, data: Uint8Array | string }
   */
  function createZipBlob(entries) {
    const encoder = new TextEncoder();
    const { dosDate, dosTime } = getDosDateTime();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const entry of entries) {
      const nameBytes = encoder.encode(entry.name);
      const dataBytes = (entry.data instanceof Uint8Array)
        ? entry.data
        : encoder.encode(String(entry.data || ''));
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      // Local File Header (30 bytes + name)
      const localHdr = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHdr.buffer);
      lv.setUint32(0,  0x04034B50, true); // signature
      lv.setUint16(4,  20, true);         // version needed
      lv.setUint16(6,  0x0800, true);     // UTF-8 flag
      lv.setUint16(8,  0, true);          // method: STORE
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHdr.set(nameBytes, 30);

      localParts.push(localHdr, dataBytes);

      // Central Directory Header (46 bytes + name)
      const centralHdr = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHdr.buffer);
      cv.setUint32(0,  0x02014B50, true);
      cv.setUint16(4,  20, true);
      cv.setUint16(6,  20, true);
      cv.setUint16(8,  0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      centralHdr.set(nameBytes, 46);

      centralParts.push(centralHdr);
      offset += localHdr.length + dataBytes.length;
    }

    const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0,  0x06054B50, true);
    ev.setUint16(4,  0, true);
    ev.setUint16(6,  0, true);
    ev.setUint16(8,  entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
  }

  async function inflateRaw(compressedBytes) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('Browser non supporta decompressione deflate-raw');
    }
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    writer.write(compressedBytes);
    writer.close();
    const out = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(out);
  }

  /**
   * Legge un ArrayBuffer ZIP (supporta STORE e DEFLATE) e restituisce Map<filename, Uint8Array>
   */
  async function parseZipArrayBuffer(buffer) {
    const bytes = new Uint8Array(buffer);
    const view = new DataView(buffer);
    const decoder = new TextDecoder('utf-8');

    // Trova End of Central Directory (EOCD)
    let eocdOffset = -1;
    const minOff = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOff; i--) {
      if (view.getUint32(i, true) === 0x06054B50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) {
      throw new Error('File ZIP non valido o danneggiato');
    }

    const totalEntries = view.getUint16(eocdOffset + 10, true);
    const cdOffset     = view.getUint32(eocdOffset + 16, true);

    const files = new Map();
    let ptr = cdOffset;
    for (let i = 0; i < totalEntries; i++) {
      if (view.getUint32(ptr, true) !== 0x02014B50) break;
      const method         = view.getUint16(ptr + 10, true);
      const compSize       = view.getUint32(ptr + 20, true);
      const nameLen        = view.getUint16(ptr + 28, true);
      const extraLen       = view.getUint16(ptr + 30, true);
      const commentLen     = view.getUint16(ptr + 32, true);
      const localHdrOffset = view.getUint32(ptr + 42, true);
      const name           = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
      ptr += 46 + nameLen + extraLen + commentLen;

      if (name.endsWith('/')) continue;

      const lNameLen  = view.getUint16(localHdrOffset + 26, true);
      const lExtraLen = view.getUint16(localHdrOffset + 28, true);
      const dataStart = localHdrOffset + 30 + lNameLen + lExtraLen;
      const rawData   = bytes.subarray(dataStart, dataStart + compSize);

      if (method === 0) {
        files.set(name, new Uint8Array(rawData));
      } else if (method === 8) {
        const inflated = await inflateRaw(rawData);
        files.set(name, inflated);
      } else {
        throw new Error(`Metodo compressione ZIP non supportato (${method})`);
      }
    }
    return files;
  }

  global.ModelKitZip = {
    createZipBlob,
    parseZipArrayBuffer
  };
})(window);
