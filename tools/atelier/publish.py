"""Réalise des silhouettes et les range dans le jeu : python publish.py module silhouette … (ou `index` seul pour refaire stock.js)."""
import sys, os, json, gzip, struct, glob, importlib
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../nexus/models'); J = os.path.join(M, '../src/stock.js')
def index():
    S = {}
    for f in sorted(glob.glob(M + '/*.nex')): b = gzip.open(f).read(); n = struct.unpack('<I', b[:4])[0]; S[os.path.basename(f)[:-4]] = json.loads(b[4:4 + n])['bones']
    open(J, 'w').write("// Écrit par tools/atelier/publish.py : modèles réalisés à l'atelier, et leurs squelettes.\nexport const STOCK = {\n" + ''.join(f"  {k}: {json.dumps(v, separators=(',', ':'))},\n" for k, v in S.items()) + '};\n'); print(len(S), 'modèles')
if __name__ == '__main__':
    if sys.argv[1] != 'index':
        m = importlib.import_module(sys.argv[1])
        for k in sys.argv[2:] if sys.argv[2:] != ['tout'] else m.LOOKS: s = m.LOOKS[k]().build(); s.save(M)
    index()
