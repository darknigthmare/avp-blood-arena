"""Allège les fichiers .nex : garde 0,12 mm de précision et un quart de texel, le reste ne se voit pas."""
import gzip, json, struct, sys, os, glob
import numpy as np
def squeeze(raw):
    n0 = struct.unpack('<I', raw[:4])[0]; H = json.loads(raw[4:4 + n0]); D = np.frombuffer(raw[4 + n0:], np.uint8); out = []; off = 0
    if H.get('s'): return None
    H['s'] = 1; pl = lambda a: np.ascontiguousarray(a).view(np.uint8).reshape(-1, a.itemsize).T.tobytes()
    for l in H['lods']:
        n, ni, o = l['nv'], l['ni'], l['off']
        def col(k, t):
            nonlocal o; w = np.dtype(t).itemsize; a = D[o:o + k * w].reshape(w, k).T.copy().view(t).ravel(); o += k * w; return a
        q = np.cumsum(col(n * 3, np.uint16).reshape(3, n).astype(np.int64), 1) & 65535; N = col(n * 2, np.int8); U = col(n * 2, np.uint16).astype(int); rest = [col(n, np.uint8), col(n, np.uint8)]; ao = col(n, np.uint8).astype(int); si = col(n * 4, np.uint8).reshape(4, n).copy(); sw = col(n * 4, np.uint8).reshape(4, n).astype(int); ix = col(ni, np.int32)
        q = np.round(q / 4).astype(np.int64); l['sc'] = [s * 65535 / 16384 * 1. for s in l['sc']]; q = np.diff(q, axis=1, prepend=0).astype(np.uint16)
        U = np.minimum((U + 2) // 4 * 4, 65532).reshape(2, n); U = np.diff(U, axis=1, prepend=0).astype(np.uint16); v = np.cumsum(ix); ix = np.maximum.accumulate(np.concatenate([[-1], v[:-1]])) + 1 - v; ix = ix.astype(np.int32); ao = np.round(ao / 255 * 42).astype(int) * 6; ao[ao > 251] = 255; sw = np.round(sw / 15).astype(int) * 15; sw[0] += 255 - sw.sum(0); si[sw == 0] = 0
        b = b''.join([pl(q), pl((np.round(N / 2) * 2).clip(-126, 126).astype(np.int8)), pl(U), *map(pl, rest), pl(ao.astype(np.uint8)), pl(si), pl(sw.astype(np.uint8)), pl(ix)]); l['off'] = off; off += len(b); out.append(b)
    h = json.dumps(H, separators=(',', ':'), ensure_ascii=False).encode(); return gzip.compress(struct.pack('<I', len(h)) + h + b''.join(out), 9, mtime=0)
if __name__ == '__main__':
    for p in sys.argv[1:]:
        r = squeeze(gzip.decompress(open(p, 'rb').read()))
        if r: print(os.path.basename(p), os.path.getsize(p) // 1024, '→', len(r) // 1024, 'ko'); open(p, 'wb').write(r)
