// Online play with a friend: a direct peer-to-peer link (WebRTC) set up through the free PeerJS service (MIT).
const PEER_URL = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
let loading = null;
function loadPeer() {
  return loading ||= new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = PEER_URL; s.onload = () => res(window.Peer); s.onerror = () => { loading = null; rej(new Error('peerjs')); };
    document.head.append(s);
  });
}
export const newCode = () => Array.from({ length: 6 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('');

export class Link {
  // h: { onOpen, onMessage, onClose, onError }
  constructor(h) { this.h = h; this.peer = null; this.conn = null; this.isHost = false; this.code = null; }
  async host(code) {
    const Peer = await loadPeer();
    this.isHost = true; this.code = code;
    await new Promise((res, rej) => {
      const p = this.peer = new Peer('kairos-' + code);
      let opened = false;
      p.on('open', () => { opened = true; res(); });
      p.on('error', e => { if (!opened) rej(e); else this.h.onError?.(e); });
      p.on('connection', c => this.bind(c));
      p.on('disconnected', () => { try { p.reconnect(); } catch {} });
    });
  }
  async join(code) {
    const Peer = await loadPeer();
    this.code = code;
    if (!this.peer || this.peer.destroyed) {
      await new Promise((res, rej) => {
        const p = this.peer = new Peer();
        let opened = false;
        p.on('open', () => { opened = true; res(); });
        p.on('error', e => { if (!opened) rej(e); else this.h.onError?.(e); });
      });
    }
    this.bind(this.peer.connect('kairos-' + code, { reliable: true }));
  }
  bind(c) {
    c.on('open', () => { if (this.conn && this.conn !== c) try { this.conn.close(); } catch {} this.conn = c; this.h.onOpen?.(); });
    c.on('data', d => { if (this.conn === c) this.h.onMessage?.(d); });
    c.on('close', () => { if (this.conn === c) { this.conn = null; this.h.onClose?.(); } });
    c.on('error', () => {});
  }
  send(m) { if (this.conn?.open) this.conn.send(m); }
  get connected() { return !!this.conn?.open; }
  close() { try { this.peer?.destroy(); } catch {} this.peer = null; this.conn = null; }
}
