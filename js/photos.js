// photos.js — the notebook: photos of what the child wrote on paper.
// They stay in this browser (IndexedDB). Nothing is ever sent anywhere.
const DB = 'dragoshi', STORE = 'photos', MAX = 1280;

function open() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' }).createIndex('player', 'player');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function run(mode, fn) {
  const db = await open();
  try {
    return await new Promise((res, rej) => {
      const tx = db.transaction(STORE, mode), rq = fn(tx.objectStore(STORE));
      tx.oncomplete = () => res(rq && rq.result); tx.onerror = tx.onabort = () => rej(tx.error);
    });
  } finally { db.close(); }
}

/** Shrink a camera picture to a light JPEG (this also drops its location and other metadata). */
export async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.8);
  } finally { URL.revokeObjectURL(url); }
}
/** The picture as a JPEG file, with the gold ring drawn on it, ready to save or share. */
export async function photoFile(p, name) {
  const img = new Image(); img.src = p.src; await img.decode();
  const c = document.createElement('canvas'), w = c.width = img.naturalWidth, h = c.height = img.naturalHeight, g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  if (p.star) for (const [color, k] of [['#0b1730', 0.022], ['#ffd23f', 0.013]]) {
    g.strokeStyle = color; g.lineWidth = w * k; g.beginPath(); g.arc(p.star.x * w, p.star.y * h, w * 0.08, 0, Math.PI * 2); g.stroke();
  }
  const blob = await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('no image'))), 'image/jpeg', 0.9));
  return new File([blob], name, { type: 'image/jpeg' });
}
/** photo: { id, player, t, w, d, label, src, star: {x, y} | null } (star in 0..1 of the picture) */
export const savePhoto = (photo) => run('readwrite', (s) => s.put(photo));
export const deletePhoto = (id) => run('readwrite', (s) => s.delete(id));
export const listPhotos = async (player) => (await run('readonly', (s) => s.index('player').getAll(player))).sort((a, b) => b.t - a.t);
export async function deletePlayerPhotos(player) { for (const p of await listPhotos(player)) await deletePhoto(p.id); }
