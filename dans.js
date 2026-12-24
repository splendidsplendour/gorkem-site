// Yedi karakterin dansı: Blender'daki rigden alınan kareler, müziğin vuruşuna göre oynatılır (bir tur dört vuruş).
{
const BPM=112, still=matchMedia('(prefers-reduced-motion:reduce)').matches, kucuk=innerWidth<=760;
// boy: durup beklerkenki boyun kareye oranı, ax: gövdenin yatay yeri, oran: karenin eni/boyu, faz: kaç vuruş sonra başlar
const C=/*OLCU*/{
 pofuduk:{n:24,cols:8,boy:0.8615,ax:0.4971,oran:1.8005,faz:0},
 zipir:{n:24,cols:8,boy:0.8102,ax:0.5033,oran:0.5416,faz:0},
 fistik:{n:24,cols:8,boy:0.9128,ax:0.543,oran:0.9278,faz:1},
 limon:{n:24,cols:8,boy:0.8309,ax:0.5368,oran:1.3543,faz:0},
 findik:{n:24,cols:8,boy:0.905,ax:0.3825,oran:1.2533,faz:2},
 boncuk:{n:24,cols:8,boy:0.9125,ax:0.4916,oran:1.102,faz:1},
 bulut:{n:24,cols:8,boy:0.905,ax:0.5381,oran:1.0732,faz:3}
}/*OLCU*/;
const TEPE=.3,img={};
const load=k=>img[k]||(img[k]=(async()=>{const i=new Image,c=C[k];i.src=`karakter/${k}${kucuk?'-k':''}.webp?v=4`;await i.decode();c.cw=i.naturalWidth/c.cols;c.ch=i.naturalHeight/Math.ceil(c.n/c.cols);c.im=i;return c})());

// Müzik: kısa, özgün bir döngü. Ses kapalı başlar.
let ac=null,out,t0=0,next=0,step=0,timer=0;
const hz=n=>440*2**((n-69)/12);
const tone=(t,n,d,g,type='sine')=>{const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.value=hz(n);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.006);a.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(a).connect(out);o.start(t);o.stop(t+d+.02)};
const bell=(t,n,g=.17)=>{tone(t,n,.34,g);tone(t,n+24,.09,g*.35);tone(t,n+12,.2,g*.2,'triangle')};
let nb;const hiss=(t,d,g,f)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain();s.buffer=nb;b.type='bandpass';b.frequency.value=f;b.Q.value=.9;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(a).connect(out);s.start(t,Math.random()*.4,d+.02)};
const kick=t=>{const o=ac.createOscillator(),a=ac.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(48,t+.11);a.gain.setValueAtTime(.42,t);a.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(a).connect(out);o.start(t);o.stop(t+.22)};
const akor=[[48,64,67,72],[55,62,67,71],[57,64,69,72],[53,65,69,72]];
const ez=[76,0,79,0,81,79,76,0, 74,0,76,79,0,74,0,0, 72,0,76,0,79,76,72,0, 77,76,74,72,0,74,0,0,
          76,0,79,0,84,81,79,0, 83,0,79,74,0,79,0,0, 81,0,84,0,81,79,76,0, 77,79,81,83,84,0,0,0];
const note=(s,t)=>{const bar=s>>3,q=s&7,a=akor[bar&3];
 if(ez[s])bell(t,ez[s]); if(q%4===0)kick(t); if(q%4===2)hiss(t,.12,.3,1700); hiss(t,.04,q&1?.1:.05,7200);
 if(q===0||q===3||q===6)tone(t,a[0]-(q===6?-7:0),.3,.2,'triangle'); if(q&1)for(const n of a.slice(1))tone(t,n,.13,.035,'triangle')};
const tick=()=>{while(next<ac.currentTime+.18){note(step,next);next+=30/BPM;step=(step+1)%64}};
const mus=document.querySelectorAll('[data-muzik]');
const show=on=>mus.forEach(b=>{b.setAttribute('aria-pressed',on);b.textContent=on?'Müziği kapat':'Müziği aç'});
const stopM=()=>{if(!timer)return;clearInterval(timer);timer=0;out.gain.setTargetAtTime(0,ac.currentTime,.05);show(false);offset=performance.now()/1000*BPM/60-lastBeat};
let offset=0,lastBeat=0;
let busy=false;
const startM=async()=>{if(busy)return;busy=true;if(!ac){ac=new (window.AudioContext||webkitAudioContext)();nb=ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 await ac.resume();out=ac.createGain();out.gain.value=.7;{const k=ac.createDynamicsCompressor();out.connect(k).connect(ac.destination)}t0=next=ac.currentTime+.08;step=0;timer=setInterval(tick,40);tick();show(true);busy=false};
mus.forEach(b=>b.addEventListener('click',()=>timer?stopM():startM()));
document.addEventListener('play',e=>{if(e.target.tagName==='VIDEO')stopM()},true);
document.querySelectorAll('[data-asistan]').forEach(b=>b.addEventListener('click',stopM));
document.addEventListener('visibilitychange',()=>document.hidden&&stopM());

function draw(o,beat,now){
 const c=C[o.k],W=o.cv.width,H=o.cv.height;if(!c.im||!W)return;
 const x=o.cx,f=still?0:Math.floor((((beat+(c.faz||0))%4+4)%4)/4*c.n)%c.n;
 let ty=0,sy=1;
 if(o.jump){const q=(now-o.jump)/.8;if(q>=1)o.jump=0;else{const u=(q-.16)/.68;ty=u>0&&u<1?4*u*(1-u):0;sy=1+(q<.16?-.13*Math.sin(Math.PI*q/.16):u>1?-.13*Math.sin(Math.PI*(u-1)/.235):.05)}}
 if(f===o.f&&!ty&&sy===1&&!o.kirli)return;o.f=f;o.kirli=ty||sy!==1;
 const dh=H/(1+TEPE*c.boy),dw=W,w=dw*(2-sy),h=dh*sy;
 x.clearRect(0,0,W,H);x.drawImage(c.im,f%c.cols*c.cw,Math.floor(f/c.cols)*c.ch,c.cw,c.ch,(W-w)*c.ax,H-h-ty*TEPE*c.boy*dh*.92,w,h);
}
const all=[...document.querySelectorAll('[data-k]')].map(el=>{const cv=el.appendChild(document.createElement('canvas'));return{el,k:el.dataset.k,cv,cx:cv.getContext('2d'),on:false,jump:0,f:-1}});
const dpr=Math.min(devicePixelRatio||1,1.5);
// .k öğesinin boyu karakterin duruş boyudur; tuval dans payı kadar daha büyüktür
const fit=o=>{const c=C[o.k],h=o.el.clientHeight;if(!h)return;const kh=h/c.boy,w=kh*c.oran,H=kh*(1+TEPE*c.boy);o.el.style.width=h*.72+'px';
 o.cv.width=Math.round(w*dpr);o.cv.height=Math.round(H*dpr);o.cv.style.cssText=`width:${w}px;height:${H}px;left:${h*.36-w*c.ax}px`;o.f=-1;if(still)draw(o,0,0)};
const ro=new ResizeObserver(es=>es.forEach(e=>fit(e.target._o)));
const io=new IntersectionObserver(es=>es.forEach(e=>{const o=e.target._o;o.on=e.isIntersecting;if(o.on)load(o.k).then(()=>fit(o)).catch(()=>{})}),{rootMargin:'120px'});
all.forEach(o=>{o.el._o=o;ro.observe(o.el);io.observe(o.el);
 (o.el.closest('[data-zipla]')||o.el).addEventListener('click',()=>{if(still)return;o.jump=performance.now()/1000;if(timer)bell(ac.currentTime,76+all.indexOf(o)%5*2,.2)})});
// Yavaş cihazda karakterlerin yarısı bir karede, yarısı sonrakinde çizilir.
let son=0,ort=16,sira=0,yari=false;
const loop=ms=>{const now=ms/1000;if(son){const g=ms-son;if(g<200)ort+=(g-ort)*.04}son=ms;if(++sira>90&&ort>21)yari=true;lastBeat=timer?Math.max(0,(ac.currentTime-t0)*BPM/60):now*BPM/60-offset;let n=0;for(const o of all)if(o.on&&(!yari||(n+++sira)%2))draw(o,lastBeat,now);requestAnimationFrame(loop)};
if(!still)requestAnimationFrame(loop);
}
