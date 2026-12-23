/**
 * Reads a ZIM file, the format the Kiwix library keeps whole websites in (Wikipedia,
 * iFixit). Written here, about a hundred lines against the published format
 * (wiki.openzim.org/wiki/ZIM_file_format), because the usual reader is an unsigned
 * program, and Smart App Control on this computer does not run those.
 *
 *   const z = openZim(file)
 *   for (const e of z.entries()) ...   { i, ns, url, title, mime, cluster, blob } or { redirect }
 *   z.read(e)                          the entry's bytes
 *   z.find("A/Tourniquet")             one entry by its address, redirects followed
 *   z.at("A/Heart_attack")             the same, not followed: { redirect } when it forwards
 * Tests: node --test glaze/scripts/lib/zim.test.mjs
 */
import fs from "node:fs";
import zlib from "node:zlib";

export function openZim(file) {
  const fd = fs.openSync(file, "r");
  const at = (pos, len) => {
    const b = Buffer.alloc(len);
    const n = fs.readSync(fd, b, 0, len, pos);
    return n === len ? b : b.subarray(0, n);
  };
  const h = at(0, 80);
  if (h.length < 80 || h.readUInt32LE(0) !== 72173914) throw new Error(`${file} is not a ZIM file`);
  const big = (b, o) => Number(b.readBigUInt64LE(o));
  const count = h.readUInt32LE(24), clusters = h.readUInt32LE(28);
  const urlAt = big(h, 32), clusterAt = big(h, 48), end = big(h, 72);
  // The two address lists are read a block at a time, as they are wanted. Whole, the full
  // Wikipedia's is 150 MB and the map's 230 MB, and they sat in memory to be read a few
  // lines at a time (2026-12-22).
  const BLOCK = 8192, blocks = new Map();
  const ptr = (list, i) => {
    const n = Math.floor(i / BLOCK), k = list + n * BLOCK * 8;
    let b = blocks.get(k);
    if (!b) {
      b = at(k, BLOCK * 8);
      blocks.set(k, b);
      if (blocks.size > 48) blocks.delete(blocks.keys().next().value);
    }
    return big(b, (i % BLOCK) * 8);
  };

  const mimes = [];
  for (let b = at(big(h, 56), 4096), o = 0; b[o]; ) {
    const z = b.indexOf(0, o);
    mimes.push(b.toString("utf8", o, z));
    o = z + 1;
  }

  function entry(i) {
    const pos = ptr(urlAt, i);
    let b = at(pos, 512);
    const kind = b.readUInt16LE(0), redirect = kind === 0xffff;
    const start = redirect ? 12 : 16;
    let a = b.indexOf(0, start), t = a < 0 ? -1 : b.indexOf(0, a + 1);
    if (t < 0) {
      b = at(pos, 16384);
      a = b.indexOf(0, start);
      t = b.indexOf(0, a + 1);
    }
    const url = b.toString("utf8", start, a), title = b.toString("utf8", a + 1, t) || url;
    const e = { i, ns: String.fromCharCode(b[3]), url, title };
    return redirect ? { ...e, redirect: b.readUInt32LE(8) } : { ...e, mime: mimes[kind] || "", cluster: b.readUInt32LE(8), blob: b.readUInt32LE(12) };
  }

  // The last few clusters opened. Neighbors are read together when a book is indexed.
  const open = new Map();
  function cluster(n) {
    if (open.has(n)) return open.get(n);
    const from = ptr(clusterAt, n), to = n + 1 < clusters ? ptr(clusterAt, n + 1) : end;
    const raw = at(from, to - from), how = raw[0] & 15, wide = raw[0] & 16 ? 8 : 4;
    let data;
    if (how <= 1) data = raw.subarray(1);
    // In 4 MB pieces: the default 16 KB meant 150 pieces to join for every cluster.
    else if (how === 5) data = zlib.zstdDecompressSync(raw.subarray(1), { finishFlush: zlib.constants.ZSTD_e_flush, chunkSize: 4 << 20 });
    else throw new Error(`cluster ${n} is packed a way this reader does not know (${how})`);
    const off = (i) => (wide === 8 ? big(data, i * 8) : data.readUInt32LE(i * 4));
    const c = { count: off(0) / wide - 1, blob: (i) => data.subarray(off(i), off(i + 1)) };
    open.set(n, c);
    if (open.size > 6) open.delete(open.keys().next().value);
    return c;
  }

  const follow = (e) => {
    for (let n = 0; e && e.redirect !== undefined && n < 8; n++) e = entry(e.redirect);
    return e && e.redirect === undefined ? e : null;
  };
  /** Entries are in order of namespace and address, as bytes. */
  function find(path, asIs = false) {
    const want = Buffer.from(path, "utf8");
    let lo = 0, hi = count - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1, e = entry(mid);
      const c = Buffer.compare(Buffer.from(`${e.ns}/${e.url}`, "utf8"), want);
      if (!c) return asIs ? e : follow(e);
      if (c < 0) lo = mid + 1;
      else hi = mid - 1;
    }
    return null;
  }
  return {
    count, entry, find, follow, at: (path) => find(path, true),
    main: h.readUInt32LE(64) < count ? follow(entry(h.readUInt32LE(64))) : null,
    *entries() { for (let i = 0; i < count; i++) yield entry(i); },
    read: (e) => cluster(e.cluster).blob(e.blob),
    close: () => fs.closeSync(fd),
  };
}
