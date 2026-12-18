/** Writes a tiny ZIM file for the tests: [ns, url, title, mime or "->", body or target]. */
import fs from "node:fs";
import zlib from "node:zlib";

export function makeZim(file, rows, { packed = false } = {}) {
  const list = [...rows].sort((a, b) => (a[0] + a[1] < b[0] + b[1] ? -1 : 1));
  const mimes = [...new Set(list.map((r) => r[3]).filter((m) => m !== "->"))];
  const real = list.filter((r) => r[3] !== "->");
  const where = (key) => list.findIndex((r) => `${r[0]}/${r[1]}` === key);
  const u32 = (...n) => Buffer.from(new Uint32Array(n).buffer), u64 = (...n) => Buffer.from(new BigUint64Array(n.map(BigInt)).buffer);
  const entries = list.map((r) => {
    const red = r[3] === "->", b = Buffer.alloc(red ? 12 : 16);
    b.writeUInt16LE(red ? 0xffff : mimes.indexOf(r[3]), 0);
    b[3] = r[0].charCodeAt(0);
    b.writeUInt32LE(red ? where(r[4]) : 0, 8);
    if (!red) b.writeUInt32LE(real.indexOf(r), 12);
    return Buffer.concat([b, Buffer.from(`${r[1]}\0${r[2]}\0`)]);
  });
  const blobs = real.map((r) => Buffer.from(r[4]));
  let o = (blobs.length + 1) * 4;
  const body = Buffer.concat([u32(o, ...blobs.map((b) => (o += b.length))), ...blobs]);
  const cluster = Buffer.concat([Buffer.from([packed ? 5 : 1]), packed ? zlib.zstdCompressSync(body) : body]);
  const mimeList = Buffer.from(mimes.join("\0") + "\0\0");
  const mimeAt = 80, urlAt = mimeAt + mimeList.length, titleAt = urlAt + 8 * list.length, entryAt = titleAt + 4 * list.length;
  let p = entryAt;
  const spots = entries.map((e) => ((p += e.length), p - e.length));
  const clusterPtrAt = p, clusterAt = p + 8, end = clusterAt + cluster.length;
  const main = list.findIndex((r) => r[3] === "text/html");
  const head = Buffer.concat([u32(72173914), Buffer.from([6, 0, 1, 0]), Buffer.alloc(16), u32(list.length, 1), u64(urlAt, titleAt, clusterPtrAt, mimeAt), u32(main < 0 ? 0xffffffff : main, 0xffffffff), u64(end)]);
  fs.writeFileSync(file, Buffer.concat([head, mimeList, u64(...spots), u32(...list.keys()), ...entries, u64(clusterAt), cluster, Buffer.alloc(16)]));
}
