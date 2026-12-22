// ---------- 友だちとつなぐ (PeerJS) ----------
// 部屋を作った人がまとめ役。ほかの人は部屋番号でまとめ役につなぐ。on:{ready(番号),join(id),leave(id),msg(id,m),fail(わけ)}
const NETV='ffe99111',ROOM='gifu-onigokko-',PLIB=['https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js','https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js'];
let plib=null;
function loadPeer(){if(window.Peer)return Promise.resolve(window.Peer);if(!plib){plib=(async()=>{for(const u of PLIB){try{await new Promise((ok,ng)=>{const s=document.createElement('script');s.src=u;s.async=true;s.onload=ok;s.onerror=ng;setTimeout(ng,12000);document.head.append(s)});if(window.Peer)return window.Peer}catch(e){}}throw new Error('lib')})();plib.catch(()=>{plib=null})}return plib}
class Link{
 constructor(on){this.on=on;this.cs=new Map();this.next=1;this.dead=false;this.p=null;this.up=false}
 fail(w){if(this.dead)return;this.close();this.on.fail(w)}
 host(){loadPeer().then(P=>{if(!this.dead)this.room(P,8)},()=>this.fail('lib'))}
 room(P,n){const code=String(1000+Math.random()*9000|0);let p;try{p=this.p=new P(ROOM+code,{debug:0})}catch(e){this.fail('rtc');return}
  const cur=()=>!this.dead&&this.p==p;setTimeout(()=>{if(cur()&&!this.up)this.fail('server')},15000);
  p.on('open',()=>{if(cur()&&!this.up){this.up=true;this.on.ready(code)}});p.on('connection',c=>{if(cur())this.wire(c,this.next++)});
  p.on('error',e=>{if(!cur()||this.up)return;const t=e&&e.type;if(t=='unavailable-id'&&n>0){this.p=null;try{p.destroy()}catch(_){}this.room(P,n-1)}else this.fail(t=='browser-incompatible'?'rtc':'server')});this.keep(p)}
 join(code){loadPeer().then(P=>{if(this.dead)return;let p,c=null;try{p=this.p=new P({debug:0})}catch(e){this.fail('rtc');return}
  setTimeout(()=>{if(!this.dead&&!this.cs.size&&!this.up)this.fail(c?'p2p':'server')},20000);
  p.on('open',()=>{if(this.dead||c)return;c=p.connect(ROOM+code,{reliable:false,serialization:'json'});this.wire(c,0)});
  p.on('error',e=>{if(this.dead||this.up)return;const t=e&&e.type;this.fail(t=='peer-unavailable'?'none':t=='browser-incompatible'?'rtc':t=='webrtc'?'p2p':'server')});this.keep(p)},()=>this.fail('lib'))}
 // 番号の案内役から切れても、友だちとのつながりは残る。案内役にはつなぎ直す
 keep(p){p.on('disconnected',()=>{setTimeout(()=>{if(!this.dead&&this.p==p&&this.up&&p.disconnected&&!p.destroyed)try{p.reconnect()}catch(e){}},2500)})}
 wire(c,id){c.on('open',()=>{if(this.dead){c.close();return}this.up=true;this.cs.set(id,c);this.on.join(id)});c.on('data',m=>{if(!this.dead&&this.cs.get(id)==c&&m&&typeof m=='object')try{this.on.msg(id,m)}catch(e){}});c.on('error',()=>{});
  c.on('close',()=>{if(!this.dead&&this.cs.get(id)==c){this.cs.delete(id);this.on.leave(id)}})}
 // lossy: たまっていたら今回は送らない (次の便がすぐ来る)
 send(id,m,lossy){const c=this.cs.get(id);if(!c||!c.open)return;const d=c.dataChannel;if(lossy&&d&&d.bufferedAmount>24000)return;try{c.send(m)}catch(e){}}
 all(m,lossy){for(const id of this.cs.keys())this.send(id,m,lossy)}
 cut(id){const c=this.cs.get(id);if(c){this.cs.delete(id);setTimeout(()=>{try{c.close()}catch(e){}},400)}}
 close(){if(this.dead)return;this.dead=true;const p=this.p;setTimeout(()=>{try{if(p)p.destroy()}catch(e){}},400)}}
