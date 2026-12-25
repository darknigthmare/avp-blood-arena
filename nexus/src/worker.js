import { think } from './ai.js'; import { createMatch, apply } from './engine.js';
onmessage = ({ data: d }) => {
  if (d.sim) { const s = createMatch(d.sim); let n = 0; while (s.phase !== 'end' && n++ < 9000) apply(s, think(s, 0)); postMessage({ id: d.id, r: [...s.teams.map(t => t.score), s.winner] }); }
  else postMessage({ id: d.id, r: think(d.s, d.level) });
};
