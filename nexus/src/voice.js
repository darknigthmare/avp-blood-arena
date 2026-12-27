// Commentaire : répliques courtes et espacées, toujours doublées de sous-titres.
// La voix n'utilise que des synthèses de la langue choisie installées sur l'appareil : aucun texte n'est envoyé à un service.
import { vol, duck } from './audio.js';
import { tr, english } from './i18n.js';
const L = {
  start: ['{a} contre {b}. Le Nexus n’attend plus.', '{l}. {a} face à {b}.', '{l}, soir de Circuit. {a} défie {b}.'],
  take: ['{u} s’empare du Nexus.', 'Le Nexus est pour {u}.', '{u} ramasse, la défense se referme.', 'Possession pour {f}.'], inter: ['Interception de {u} !', '{u} a lu la passe !', 'Le Nexus change de mains : {u} !'],
  drop: ['Le Nexus roule au sol.', 'Nexus libre !', 'Personne ne le tient.'], pass: ['Belle passe vers {t}.', '{t} capte le Nexus.', 'La transmission est nette.'],
  ko: ['{u} ne se relèvera pas.', '{u} quitte le match.', 'Hors combat, {u}.', 'Les médecins entrent pour {u}.'], ko2: ['Encore un hors combat. {f} s’effrite.', '{f} perd une autre recrue.'],
  goal: ['Dépôt de {u} ! Trois points pour {f} !', '{u} plante le Nexus ! {s}.', 'C’est dedans ! {u} fait exploser la tribune !', 'But pour {f}. {s}.'], close: ['{u} est à portée du but.', 'Un dernier effort pour {u}.', 'La tribune se lève : {u} approche.'],
  crit: ['Raté, de très peu.', 'Ça passe à côté.', '{t} l’a vu venir.'], big: ['Quel choc !', '{t} encaisse lourdement.', 'Le coup porte.'], fall: ['{u} mord la poussière.', '{u} est au sol.'],
  half: ['Mi-temps. {s}.', 'On change de côté. {s}.'], over: ['Prolongation ! Tout se rejoue.', 'Rien ne les sépare. Prolongation.'], last: ['Dernier round. {s}.', 'C’est maintenant ou jamais.'], win: ['Victoire de {f}. {s}.', 'C’est terminé ! {f} s’impose.'], draw: ['Match nul. {s}.', 'Personne ne cède ce soir. {s}.'], beast: ['La Reine entre dans l’arène !', 'Regardez sa proie. Elle frappe au prochain round.'], hazard: ['Le terrain se retourne contre eux !'] };
export const LINES = L;
let last = -99, used = {}, el, voice, ready;
/** Délai minimal entre deux répliques, selon l'importance (2 coupe la parole, 0 attend le calme). */
const GAP = [11, 6, 0];
const find = () => { const v = globalThis.speechSynthesis?.getVoices() || []; voice = v.find(x => x.localService && (english() ? /^en/i : /^fr/i).test(x.lang)) || null; ready = v.length > 0; };
export const hasVoice = () => { if (!ready) find(); return !!voice; };
export const mount = e => { el = e; try { find(); globalThis.speechSynthesis?.addEventListener?.('voiceschanged', find); } catch { voice = null; } };
export function say(kind, o = {}, pri = 1, opt = {}) {
  const now = performance.now() / 1000; if (now - last < GAP[pri] || !L[kind] || !opt.sub && !opt.voice) return null; const l = L[kind], i = used[kind] = ((used[kind] ?? Math.random() * l.length | 0) + 1) % l.length, txt = tr(l[i]).replace(/\{(\w)\}/g, (_, k) => tr(o[k] ?? '')); last = now;
  const d = 1.4 + txt.length * .055; if (el && opt.sub) { el.textContent = txt; el.className = 'on'; clearTimeout(el.t); el.t = setTimeout(() => { el.className = ''; }, d * 1000 + 700); }
  if (opt.voice && vol.voice && vol.master && hasVoice()) try { if (pri > 1) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.voice = voice; u.lang = voice.lang; u.volume = vol.voice * vol.master; u.rate = 1.12; u.pitch = pri > 1 ? 1.1 : .95; u.onstart = () => duck(d); speechSynthesis.speak(u); } catch { /* sans synthèse, le sous-titre suffit */ }
  return txt;
}
export const hush = () => { last = -99; if (el) el.className = ''; try { globalThis.speechSynthesis?.cancel(); } catch { /* rien à couper */ } };
