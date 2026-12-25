// Noms de jeu, propres à chaque espèce : état civil, épithète de chasse, matricule de spécimen ou de série.
import { UNITS } from './data.js';
const w = s => s.split(' '), HUM = [w('Aro Bess Cade Dorin Elka Fenn Gaël Hova Iris Jorn Kesh Luz Mako Nour Oslo Pell Quill Rune Sefa Tarn Ulric Vesna Wren Yara Zéphir'), w('Abara Brandt Castell Dietz Ekwall Faulk Garza Hoyt Ibarra Janssen Kowal Lindqvist Moreau Novak Okafor Petrov Quist Reyes Sorel Tanaka')];
const YAU = [w('Brise Fend Garde Porte Romp Tranche Veille Traque Marque Compte'), w('-Crâne -Lance -Nuit -Pierre -Brume -Os -Fer -Lune -Sang -Silence -Racine -Orage')], SYN = w('Ada Brome Cobalt Delta Édison Faraday Galène Hertz Iode Joule Kelvin Lumen Mica Néon Ohm Platine');
/** Nom stable pour un profil et un tirage n ≥ 0. */
export function nameFor(key, n) {
  const d = UNITS[key]; switch (d.species) {
    case 'xenomorph': return `${d.name.split(' ')[0]} ${d.fac === 'black_lab' ? 'R' : 'X'}-${String(n * 37 % 900 + 100)}`;
    case 'yautja': { const b = YAU[1][(n / 10 | 0) % 12]; return YAU[0][n % 10].replace(/p$/, 'pt') + b; }
    case 'synthetic': return `${SYN[n % 16]} ${n * 13 % 90 + 10}`;
    default: return `${HUM[0][n % 25]} ${HUM[1][(n / 25 | 0) % 20]}`;
  }
}
