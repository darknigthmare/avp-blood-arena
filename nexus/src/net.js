// Duel amical pair à pair : WebRTC, codes échangés à la main, aucun serveur de jeu ni classement.
// Chaque navigateur rejoue et valide toutes les commandes ; l'empreinte de l'état détecte une divergence.
const pack = async o => { const b = await new Response(new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer(); return btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unpack = async t => { try { const b = Uint8Array.from(atob(t.trim().replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); return JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()); } catch { throw Error('Code incomplet ou altéré.'); } };

class Link {
  constructor(stun) { this.pc = new RTCPeerConnection({ iceServers: stun ? [{ urls: 'stun:stun.l.google.com:19302' }] : [] }); this.q = []; this.w = null; this.open = new Promise((ok, no) => { this.ok = ok; this.no = no; }); this.open.catch(() => {}); this.pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(this.pc.connectionState)) this.end('Connexion perdue.'); }; }
  bind(ch) { this.ch = ch; ch.onopen = () => this.ok(this); ch.onclose = () => this.end('L’adversaire a quitté le duel.'); ch.onmessage = e => { if (typeof e.data !== 'string' || e.data.length > 1e5) return; let m; try { m = JSON.parse(e.data); } catch { return; } if (this.w) { this.w[0](m); this.w = null; } else if (this.q.length < 99) this.q.push(m); }; }
  send(m) { if (this.ch?.readyState === 'open') this.ch.send(JSON.stringify(m)); }
  next() { if (this.q.length) return Promise.resolve(this.q.shift()); if (this.dead) return Promise.reject(Error(this.dead)); return new Promise((a, b) => { this.w = [a, b]; }); }
  end(why) { if (this.dead) return; this.dead = why; this.onend?.(why); this.no(Error(why)); this.w?.[1](Error(why)); this.w = null; try { this.ch?.close(); this.pc.close(); } catch { /* déjà fermé */ } }
  async code() { if (this.pc.iceGatheringState !== 'complete') await Promise.race([new Promise(r => { this.pc.onicegatheringstatechange = () => this.pc.iceGatheringState === 'complete' && r(); }), new Promise(r => setTimeout(r, 4000))]); const { type, sdp } = this.pc.localDescription; return pack({ type, sdp }); }
}
const read = async (text, type) => { const d = await unpack(text); if (d.type !== type || typeof d.sdp !== 'string') throw Error(type === 'offer' ? 'Ce n’est pas un code d’invitation.' : 'Ce n’est pas un code de réponse.'); return { type, sdp: d.sdp }; };
/** Hôte : renvoie { link, code } ; appeler accept(link, réponse) ensuite. */
export async function invite(stun) { const l = new Link(stun); l.bind(l.pc.createDataChannel('nexus', { ordered: true })); await l.pc.setLocalDescription(await l.pc.createOffer()); return { link: l, code: await l.code() }; }
export const accept = async (l, text) => l.pc.setRemoteDescription(await read(text, 'answer'));
/** Invité : lit l'invitation, renvoie { link, code } à transmettre à l'hôte. */
export async function join(text, stun) { const d = await read(text, 'offer'), l = new Link(stun); l.pc.ondatachannel = e => l.bind(e.channel); await l.pc.setRemoteDescription(d); await l.pc.setLocalDescription(await l.pc.createAnswer()); return { link: l, code: await l.code() }; }
