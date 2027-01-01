// The date of writing goes into the picture, and nothing else.
import assert from 'node:assert'; import { dated, stampOf, whenOf } from '../js/keep.js'; import { samples, stateOf } from '../js/follow.js';
const d = new Date(2026, 11, 22, 8, 5, 9), jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 2, 0xff, 0xd9]), out = dated(jpg.buffer, d), text = Buffer.from(out).toString('latin1');
assert.equal(stampOf(d), '2026:12:22 08:05:09'); assert.equal(text.split('2026:12:22 08:05:09').length - 1, 3); assert.deepEqual([...out.slice(-8)], [...jpg.slice(2)]); const n = out[4] * 256 + out[5]; assert.equal(out[2 + 2 + n], 0xff); assert.equal(out[2 + 2 + n + 1], 0xe0);
assert.equal(+whenOf('2026-12-22', [{ t: +d + 9e5 }, { t: +d }]), +d); assert.equal(whenOf('2026-12-22').getHours(), 12); assert.equal(whenOf('2026-12-22', [{ t: +new Date(2027, 0, 1) }]).getDate(), 22);
const S = samples([{ d: 'a', lines: [{ letters: [{ c: 'a', s: [[1, 2]], h: 'guide' }, { c: ' ', s: [[1, 2]] }] }] }, { d: 'b', lines: [{ letters: [{ c: 'a', s: [[3, 4]], h: 'memo' }] }] }]); assert.deepEqual([S.a.n, S.a.first.d, S.a.last.d, S.a.days.length, Object.keys(S).length], [2, 'a', 'b', 2, 1]);
assert.equal(stateOf({ n: 6, h: 0 }), 'help'); assert.equal(stateOf({ n: 2, h: 0 }), 'new'); assert.equal(stateOf({ n: 9, h: 2 }, true), 'known'); console.log('keep OK');
