// keep.js — pages of the book as picture files, dated on the day they were written. Nothing else is put in them.
const two = (n) => String(n).padStart(2, '0');
/** '2027:01-05 08:12:00', the way cameras write it. */
export const stampOf = (d) => `${d.getFullYear()}:${two(d.getMonth() + 1)}:${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`;
/** When a day's page was begun: the first line's own time if it is from that day, noon otherwise. */
export const whenOf = (day, lines = []) => { const [y, m, d] = day.split('-').map(Number), noon = new Date(y, m - 1, d, 12), t = lines.length ? new Date(Math.min(...lines.map((l) => l.t))) : noon; return Math.abs(t - noon) < 36 * 3600e3 && t.getDate() === d ? t : noon; };
/** The same JPEG with the date in it (Exif: DateTime, DateTimeOriginal, DateTimeDigitized). */
export function dated(jpeg, date) {
  const src = new Uint8Array(jpeg); if (src[0] !== 0xff || src[1] !== 0xd8) throw new Error('not a JPEG');
  const text = [...stampOf(date)].map((c) => c.charCodeAt(0)).concat(0), b = [], u16 = (n) => b.push(n >> 8, n & 255), u32 = (n) => b.push(n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255), tag = (id, type, n, v) => { u16(id); u16(type); u32(n); u32(v); };
  // offsets are counted from « MM »: header 8, first list 2 + 2 × 12 + 4 = 30, second list 2 + 3 × 12 + 4 = 42
  const exif = 38, data = 80; b.push(77, 77); u16(42); u32(8);
  u16(2); tag(0x132, 2, 20, data); tag(0x8769, 4, 1, exif); u32(0);
  u16(3); tag(0x9000, 7, 4, 0x30323332); tag(0x9003, 2, 20, data + 20); tag(0x9004, 2, 20, data + 40); u32(0); b.push(...text, ...text, ...text);
  const head = [0xff, 0xe1, (b.length + 8) >> 8, (b.length + 8) & 255, 69, 120, 105, 102, 0, 0, ...b], out = new Uint8Array(src.length + head.length);
  out.set(src.subarray(0, 2)); out.set(head, 2); out.set(src.subarray(2), 2 + head.length); return out;
}
export async function file(blob, date, name) { return new File([dated(await blob.arrayBuffer(), date)], name, { type: 'image/jpeg', lastModified: +date }); }
export const jpegOf = (cv) => new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('no image'))), 'image/jpeg', .93));
export function download(f) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }
