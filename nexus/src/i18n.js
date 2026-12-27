// Langue de l'interface. Le français du code fait foi : l'anglais est un dictionnaire appliqué au texte affiché,
// jamais au moteur ni aux sauvegardes. Une phrase absente du dictionnaire reste en français.
let D = null, L = null, P = []; const cache = new Map(), done = new WeakMap(), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const missing = new Set();
const YAUTJA = [{ Brise: 'Breaker', Fend: 'Cleaver', Garde: 'Keeper', Porte: 'Bearer', Rompt: 'Render', Tranche: 'Slicer', Veille: 'Watcher', Traque: 'Stalker', Marque: 'Marker', Compte: 'Counter' }, { Crâne: 'Skull', Lance: 'Spear', Nuit: 'Night', Pierre: 'Stone', Brume: 'Mist', Os: 'Bone', Fer: 'Iron', Lune: 'Moon', Sang: 'Blood', Silence: 'Silence', Racine: 'Root', Orage: 'Storm' }];
const norm = s => s.replace(/\s+/g, ' ').trim();
/** Charge un dictionnaire { français: traduction } ; {} marque une valeur, {1} la reprend, {1|es} écrit « es » si elle n'est pas vide. */
export function load(dict) {
  D = new Map(dict && Object.entries(dict)); if (!dict) D = null; L = D && new Map([...D].map(([k, v]) => [k.toLowerCase(), v])); cache.clear(); missing.clear();
  P = !D ? [] : [...D].filter(([k]) => k.includes('{}')).map(([k, v]) => { const src = '^' + k.split('{}').map(esc).join('([^]*?)').replace(/^\(\[\^\]\*\?\) /, '(?:([^]*?) )?').replace(/ \(\[\^\]\*\?\)$/, '(?: ([^]*?))?') + '$'; return { re: RegExp(src), ri: RegExp(src, 'i'), v, n: k.replaceAll('{}', '').length }; }).filter(p => p.n > 1).sort((a, b) => b.n - a.n);
}
const fill = (v, m) => v.replace(/\{(\d)(?:\|(\w*))?\}/g, (_, i, w) => w == null ? tr(m[i] ?? '') : m[i] ? w : '');
function find(t) {
  const x = D.get(t); if (x != null) return x;
  const c = /^(\d+) à (\d+)$/.exec(t); if (c) return `${c[1]} to ${c[2]}`;
  if (!/[A-Za-zÀ-ÿ]{2}|\d [VND]\b/.test(t)) return t;
  const dot = /\.$/.test(t) && !D.has(t) ? '.' : '', low = L.get((dot ? t.slice(0, -1) : t).toLowerCase()); // casse ou point final différents
  const add = low == null && !dot && L.get(t.toLowerCase() + '.'); if (add) return add.slice(0, -1);
  if (low != null) return (t === t.toLowerCase() ? low.replace(/^[A-Z](?=[a-z])/, q => q.toLowerCase()) : t === t.toUpperCase() ? low.toUpperCase() : low) + dot;
  const y = /^(\S+)-(\S+)$/.exec(t); if (y && YAUTJA[0][y[1]] && YAUTJA[1][y[2]]) return `${YAUTJA[1][y[2]]}-${YAUTJA[0][y[1]]}`;
  for (const [s, e] of [[' · ', ' · '], [', puis ', ', then ']]) if (t.includes(s) && !D.has(t)) return t.split(s).map((q, i) => i && s !== ' · ' ? tr(q).replace(/^[A-Z](?=[a-z])/, w => w.toLowerCase()) : tr(q)).join(e);
  for (const k of ['re', 'ri']) for (const { [k]: re, v } of P) { const m = re.exec(t); if (m) return fill(v, m); }
  const h = /^(.+) \((.+)\)$/.exec(t); if (h) return `${tr(h[1])} (${tr(h[2])})`;
  const q = /^([:→·,+\s]*)([^]*?)([:→·,\s]*)$/.exec(t); if (q[2] !== t && q[2]) return q[1] + tr(q[2]) + q[3].replace(/^ :/, ':');
  for (const s of [', ', ' : ', '. ', ' ']) if (t.includes(s)) { const l = t.split(s), r = l.map(q => D.has(norm(q)) || !/[A-Za-zÀ-ÿ]{2}/.test(q) ? tr(q) : null); if (r.some(q => q != null) && (s !== ' ' || r.every(q => q != null))) return l.map((q, i) => r[i] ?? tr(q)).join(s === ' : ' ? ': ' : s); }
  missing.add(t); return t;
}
/** Traduit un texte affiché ; les espaces de bord sont gardés. */
export function tr(t) {
  if (!D || typeof t !== 'string' || !t.trim()) return t; let r = cache.get(t);
  if (r == null) { const a = /^\s*/.exec(t)[0], b = /\s*$/.exec(t)[0]; r = find(norm(t)); r = (a === ' ' && r[0] === ':' ? '' : a) + r + b; if (cache.size > 4000) cache.clear(); cache.set(t, r); } return r;
}
export const english = () => !!D;
const ATTR = ['aria-label', 'title', 'placeholder'];
const text = n => { if (done.get(n) === n.nodeValue || ['SCRIPT', 'STYLE', 'TEXTAREA'].includes(n.parentNode?.nodeName)) return; const r = tr(n.nodeValue); done.set(n, r); if (r !== n.nodeValue) n.nodeValue = r; };
const attrs = e => { for (const a of ATTR) if (e.hasAttribute(a)) { const k = e['tr_' + a], v = e.getAttribute(a); if (k === v) continue; const r = tr(v); e['tr_' + a] = r; if (r !== v) e.setAttribute(a, r); } };
function walk(n) { if (n.nodeType === 3) return text(n); if (n.nodeType !== 1) return; attrs(n); for (const c of n.childNodes) walk(c); }
/** Active l'anglais : la page et tout ce qui s'y ajoute sont traduits avant l'affichage. */
export async function speak(lang) {
  if (lang !== 'en') return; load((await import('./en.js')).default); document.documentElement.lang = 'en'; document.title = tr(document.title); walk(document.body);
  new MutationObserver(l => { for (const m of l) if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') text(m.target); else attrs(m.target); }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
}
