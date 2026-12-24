// ---------- 友だちとつなぐ ----------
// 相手さがしだけ PeerJS の無料サーバーに頼み、つながったあとは端末どうしが直接やりとりする (WebRTC)。
// この部分も自分で書いていて、よそのプログラムは読みこまない。サーバーとの話し方は PeerJS に合わせてある。
const NETV='552e1f03',ROOM='gifu-onigokko-',SIG='wss://0.peerjs.com/peerjs?key=peerjs';
const ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}]};
const rid=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>(b%36).toString(36)).join('');
class Ear{constructor(){this.h={}}on(t,f){(this.h[t]=this.h[t]||[]).push(f)}emit(t,...a){for(const f of this.h[t]||[])f(...a)}}
// 相手1人とのつながり
class Wire extends Ear{
 constructor(peer,to,cid,offer){super();this.peer=peer;this.to=to;this.cid=cid;this.open=false;this.over=false;this.set=false;this.q=[];this.dataChannel=null;const pc=this.pc=new RTCPeerConnection(ICE);
  pc.onicecandidate=e=>{if(e.candidate&&e.candidate.candidate)peer.tell('CANDIDATE',to,{candidate:e.candidate,type:'data',connectionId:cid})};
  pc.oniceconnectionstatechange=()=>{const s=pc.iceConnectionState;if(s=='failed'||s=='closed')this.close()};
  const bad=()=>{if(!this.over){peer.emit('error',{type:'webrtc'});this.close()}};
  if(offer){pc.ondatachannel=e=>this.line(e.channel);(async()=>{await pc.setRemoteDescription(offer);this.ready();await pc.setLocalDescription(await pc.createAnswer());peer.tell('ANSWER',to,{sdp:pc.localDescription,type:'data',connectionId:cid})})().catch(bad)}
  else{this.line(pc.createDataChannel(cid,{ordered:false}));(async()=>{await pc.setLocalDescription(await pc.createOffer());peer.tell('OFFER',to,{sdp:pc.localDescription,type:'data',connectionId:cid,label:cid,reliable:false,serialization:'json'})})().catch(bad)}}
 line(d){this.dataChannel=d;d.binaryType='arraybuffer';d.onopen=()=>{if(!this.over&&!this.open){this.open=true;this.emit('open')}};d.onclose=()=>this.close();d.onmessage=e=>{let m;try{m=JSON.parse(typeof e.data=='string'?e.data:new TextDecoder().decode(e.data))}catch(_){return}this.emit('data',m)};if(d.readyState=='open')d.onopen()}
 answer(s){if(!this.set)this.pc.setRemoteDescription(s).then(()=>this.ready()).catch(()=>{})}
 ready(){this.set=true;for(const c of this.q)this.cand(c);this.q=[]}
 cand(c){if(this.set)this.pc.addIceCandidate(c).catch(()=>{});else if(this.q.length<60)this.q.push(c)}
 send(m){this.dataChannel.send(new TextEncoder().encode(JSON.stringify(m)))}
 close(){if(this.over)return;this.over=true;this.open=false;this.peer.cs.delete(this.cid);try{if(this.dataChannel)this.dataChannel.close()}catch(e){}try{this.pc.close()}catch(e){}this.emit('close')}}
// 相手さがしのサーバーとの話
class Peer extends Ear{
 constructor(id){super();if(typeof RTCPeerConnection=='undefined'||typeof WebSocket=='undefined')throw new Error('rtc');this.id=id||'o-'+rid();this.tok=rid();this.cs=new Map();this.early=new Map();this.disconnected=this.destroyed=false;this.hb=0;this.dial();this.tm=setInterval(()=>this.beat(),5000)}
 dial(){const w=this.ws=new WebSocket(`${SIG}&id=${encodeURIComponent(this.id)}&token=${this.tok}`),cur=()=>this.ws==w&&!this.destroyed;w.onmessage=e=>{if(!cur())return;let m;try{m=JSON.parse(e.data)}catch(_){return}if(m&&typeof m=='object')this.hear(m)};
  w.onclose=()=>{if(!cur()||this.disconnected)return;this.disconnected=true;this.emit('error',{type:'network'});this.emit('disconnected')}}
 put(m){if(this.ws.readyState==1)try{this.ws.send(JSON.stringify(m))}catch(e){}}
 tell(type,dst,payload){this.put({type,payload,dst})}
 beat(){const t=performance.now();if(t-this.hb>4400){this.hb=t;this.put({type:'HEARTBEAT'})}}
 hear(m){const p=m.payload&&typeof m.payload=='object'?m.payload:{},k=m.type;
  if(k=='OPEN')this.emit('open',this.id);else if(k=='ID-TAKEN')this.emit('error',{type:'unavailable-id'});else if(k=='ERROR'||k=='INVALID-KEY')this.emit('error',{type:'server-error'});else if(k=='EXPIRE')this.emit('error',{type:'peer-unavailable'});
  else if(k=='OFFER'){const c=p.connectionId;if(typeof c!='string'||!p.sdp||p.type!='data'||this.cs.has(c)||this.cs.size>11)return;let w;try{w=new Wire(this,m.src,c,p.sdp)}catch(e){return}this.cs.set(c,w);setTimeout(()=>{if(!w.open)w.close()},20000);const q=this.early.get(c);this.early.delete(c);if(q)for(const[s,x]of q)if(s===m.src)w.cand(x);this.emit('connection',w)}
  else{const c=p.connectionId,w=this.cs.get(c);
   if(!w&&k=='CANDIDATE'&&p.candidate&&typeof c=='string'){const q=this.early.get(c)||[];if(!q.length&&this.early.size>11)this.early.delete(this.early.keys().next().value);if(q.length<30)q.push([m.src,p.candidate]);this.early.set(c,q);return} // 呼びかけより先に候補が届いた
   if(!w||w.to!==m.src)return;if(k=='ANSWER'&&p.sdp)w.answer(p.sdp);else if(k=='CANDIDATE'&&p.candidate)w.cand(p.candidate)}}
 connect(to){const c='dc_'+rid(),w=new Wire(this,to,c);this.cs.set(c,w);return w}
 reconnect(){if(this.destroyed||!this.disconnected)return;this.disconnected=false;this.dial()}
 destroy(){if(this.destroyed)return;this.destroyed=true;clearInterval(this.tm);for(const c of[...this.cs.values()])c.close();try{this.ws.close()}catch(e){}}}
// 部屋。部屋を作った端末がまとめ役で、ほかの人は部屋番号でまとめ役につなぐ。on:{ready(番号),join(id),leave(id),msg(id,m),fail(わけ)}
class Link{
 constructor(on){this.on=on;this.cs=new Map();this.next=1;this.dead=false;this.p=null;this.up=false}
 fail(w){if(this.dead)return;this.close();this.on.fail(w)}
 host(n=8){const code=String(1000+Math.random()*9000|0);let p;try{p=this.p=new Peer(ROOM+code)}catch(e){setTimeout(()=>this.fail('rtc'),0);return}
  const cur=()=>!this.dead&&this.p==p;setTimeout(()=>{if(cur()&&!this.up)this.fail('server')},15000);
  p.on('open',()=>{if(cur()&&!this.up){this.up=true;this.on.ready(code)}});p.on('connection',c=>{if(cur())this.wire(c,this.next++)});
  p.on('error',e=>{if(!cur()||this.up)return;if(e.type=='unavailable-id'&&n>0){this.p=null;p.destroy();this.host(n-1)}else this.fail('server')});this.keep(p)}
 join(code){let p,c=null;try{p=this.p=new Peer()}catch(e){setTimeout(()=>this.fail('rtc'),0);return}
  setTimeout(()=>{if(!this.dead&&!this.up)this.fail(c?'p2p':'server')},20000);
  p.on('open',()=>{if(this.dead||c)return;try{c=p.connect(ROOM+code)}catch(e){this.fail('rtc');return}this.wire(c,0)});
  p.on('error',e=>{if(this.dead||this.up)return;this.fail(e.type=='peer-unavailable'?'none':e.type=='webrtc'?'p2p':'server')});this.keep(p)}
 // 相手さがしのサーバーから切れても、友だちとのつながりは残る。サーバーにはつなぎ直す
 keep(p){p.on('disconnected',()=>{setTimeout(()=>{if(!this.dead&&this.p==p&&this.up)p.reconnect()},2500)})}
 beat(){if(this.p&&!this.dead)this.p.beat()}
 wire(c,id){c.on('open',()=>{if(this.dead){c.close();return}this.up=true;this.cs.set(id,c);this.on.join(id)});c.on('data',m=>{if(!this.dead&&this.cs.get(id)==c&&m&&typeof m=='object')try{this.on.msg(id,m)}catch(e){}});
  c.on('close',()=>{if(this.dead)return;if(this.cs.get(id)==c){this.cs.delete(id);this.on.leave(id)}else if(!id&&!this.up)this.fail('p2p')})}
 // lossy: たまっていたら今回は送らない (次の便がすぐ来る)
 send(id,m,lossy){const c=this.cs.get(id);if(!c||!c.open)return;const d=c.dataChannel;if(lossy&&d.bufferedAmount>24000)return;try{c.send(m)}catch(e){}}
 all(m,lossy){for(const id of this.cs.keys())this.send(id,m,lossy)}
 cut(id){const c=this.cs.get(id);if(c){this.cs.delete(id);setTimeout(()=>c.close(),400)}}
 close(){if(this.dead)return;this.dead=true;const p=this.p;setTimeout(()=>{if(p)p.destroy()},400)}}
