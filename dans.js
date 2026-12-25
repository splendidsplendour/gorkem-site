// Karakterlerin dansı: Blender’daki rigden alınan kareler, müziğin vuruşuna göre oynatılır (bir tur dört vuruş).
{
const BPM=112, sakin=matchMedia('(prefers-reduced-motion:reduce)').matches, kucuk=innerWidth<=760;
// boy: durup beklerkenki boyun kareye oranı, ax: gövdenin yatay yeri, oran: karenin eni/boyu, faz: kaç vuruş sonra başlar
const C=/*OLCU*/{
 'hamur-ayi':{n:12,cols:8,boy:0.8973,ax:0.5247,oran:1.0569,bl:[["-m",208],["-k",322],["",520]],faz:0},
 'golge-horoz':{n:24,cols:8,boy:0.9211,ax:0.5751,oran:1.011,bl:[["-k",205],["",330]],agir:1,faz:0},
 'film-cocuk':{n:24,cols:8,boy:0.9336,ax:0.5165,oran:0.8073,bl:[["-k",205],["",330]],faz:1},
 'ahsap-timsah':{n:24,cols:8,boy:0.9282,ax:0.799,oran:1.5905,bl:[["-k",205],["",330]],faz:0},
 'zebra-retro':{n:24,cols:8,boy:0.8934,ax:0.4692,oran:1.027,bl:[["-k",205],["",330]],faz:0},
 'isik-denizanasi':{n:24,cols:8,boy:0.8982,ax:0.4937,oran:0.8384,bl:[["-k",205],["",330]],agir:1,faz:2},
 'balon-kopek':{n:24,cols:8,boy:0.9688,ax:0.5953,oran:1.1053,bl:[["-k",205],["",330]],faz:0},
 'kirpi-suluboya':{n:24,cols:8,boy:0.9339,ax:0.4209,oran:0.8694,bl:[["-k",205],["",330]],faz:0},
 'dino-piksel':{n:12,cols:8,boy:0.8025,ax:0.5015,oran:0.8642,bl:[["",81],["-k",81]],faz:0,px:1},
 'aslan-vektor':{n:24,cols:8,boy:0.9957,ax:0.5255,oran:0.9436,bl:[["-k",205],["",330]],faz:2},
 'orgu-fil':{n:24,cols:8,boy:0.9927,ax:0.5281,oran:1.1364,bl:[["-m",208],["-k",322],["",520]],agir:1,faz:0},
 'zurafa-pastel':{n:12,cols:8,boy:0.94,ax:0.3579,oran:0.9063,bl:[["-k",205],["",330]],faz:0},
 'kagit-tilki':{n:12,cols:8,boy:0.9547,ax:0.3856,oran:1.006,bl:[["-k",205],["",330]],faz:0},
 'anime-kahraman':{n:12,cols:8,boy:0.9057,ax:0.371,oran:0.6482,bl:[["-k",205],["",330]],faz:3},
 'flamingo-lowpoly':{n:24,cols:8,boy:0.9393,ax:0.7182,oran:0.8626,bl:[["-k",205],["",330]],faz:0},
 'fare-pilot':{n:24,cols:8,boy:0.8951,ax:0.5373,oran:0.8951,bl:[["-k",205],["",330]],faz:2},
 'cay-bardagi':{n:24,cols:8,boy:0.8811,ax:0.5358,oran:0.9912,bl:[["-k",205],["",330]],faz:0},
 'kukla-ejderha':{n:24,cols:8,boy:0.9763,ax:0.4376,oran:0.9067,bl:[["-k",205],["",330]],faz:0}
}/*OLCU*/;
// zıplama: boyun en çok bu kadarı; elle oynatılan kukla ve tahta gölgesi olan timsah az yükselir
const TEPE=.276,AZ={'kukla-ejderha':.3,'ahsap-timsah':.4},img={};
// bl: dosyalardaki kare boyları (-m mini, -k küçük). Ekrandaki boya yeten en küçük dosya iner; telefonda ağır dosyanın büyüğü hiç inmez.
const boySec=(c,h)=>{const n=h/c.boy*dpr,L=kucuk&&c.agir?c.bl.slice(0,-1):c.bl;return(L.find(q=>n<=q[1]*1.18)||L[L.length-1])[0]};
const load=(k,ek,once)=>img[k+ek]||(img[k+ek]=(async()=>{const i=new Image,c=C[k];if(once)i.fetchPriority='high';i.src=`karakter/${k}${ek}.webp?v=7`;await i.decode();return{i,cw:i.naturalWidth/c.cols,ch:i.naturalHeight/Math.ceil(c.n/c.cols)}})().catch(e=>{delete img[k+ek];throw e}));

// Müzik: kısa, özgün bir döngü. Ses kapalı başlar.
let ac=null,out,t0=0,next=0,step=0,timer=0,still=sakin; // sakin: ziyaretçi hareketi azaltmışsa kareler durur, müziği açınca dans başlar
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
const stopM=()=>{if(!timer)return;clearInterval(timer);timer=0;out.gain.setTargetAtTime(0,ac.currentTime,.05);show(false);offset=performance.now()/1000*BPM/60-lastBeat;if(sakin){still=true;all.forEach(o=>{o.jump=0;o.cv.style.transform='';o.f=-1;draw(o,0,0)})}};
let offset=0,lastBeat=0;
let busy=false;
const sus=()=>document.querySelectorAll('video').forEach(v=>v.pause());
const startM=async()=>{if(busy)return;busy=true;sus();if(!ac){ac=new (window.AudioContext||webkitAudioContext)();nb=ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 try{await ac.resume()}catch(e){busy=false;return}
 out=ac.createGain();out.gain.value=.7;{const k=ac.createDynamicsCompressor();out.connect(k).connect(ac.destination)}t0=next=ac.currentTime+.08;step=0;timer=setInterval(tick,40);tick();show(true);busy=false;still=false;basla()};
mus.forEach(b=>b.addEventListener('click',()=>timer?stopM():startM()));
document.addEventListener('play',e=>{if(e.target.tagName==='VIDEO')stopM()},true);
document.querySelectorAll('[data-asistan]').forEach(b=>b.addEventListener('click',()=>{stopM();sus()}));
document.addEventListener('visibilitychange',()=>document.hidden&&stopM());

// Kare tuvale, zıplama tuvalin kendisine: kulak ve kuyruk tuvalin kenarında kesilmez.
function draw(o,beat,now){
 const c=C[o.k],g=o.g,W=o.cv.width,H=o.cv.height;if(!g||!W)return;
 const f=still?0:Math.floor((((beat+(c.faz||0))%4+4)%4)/4*c.n)%c.n;
 if(o.jump||o.hava){const q=(now-o.jump)/.8;let ty=0,sy=1;
  if(!o.jump||q>=1)o.jump=0;else{const u=(q-.16)/.68;ty=u>0&&u<1?4*u*(1-u)*TEPE*(AZ[o.k]||1)*o.h:0;sy=1+(q<.16?-.13*Math.sin(Math.PI*q/.16):u>1?-.13*Math.sin(Math.PI*(u-1)/.235):.05)}
  o.hava=o.jump>0;o.cv.style.transform=o.hava?`translateY(${-ty}px) scale(${2-sy},${sy})`:''}
 if(f===o.f)return;o.f=f;
 const x=o.cx;x.imageSmoothingEnabled=!c.px;x.clearRect(0,0,W,H);x.drawImage(g.i,f%c.cols*g.cw,Math.floor(f/c.cols)*g.ch,g.cw,g.ch,0,0,W,H);
}
const all=[...document.querySelectorAll('[data-k]')].map(el=>{const cv=el.appendChild(document.createElement('canvas'));cv.style.display='none';return{el,k:el.dataset.k,cv,cx:cv.getContext('2d'),on:false,jump:0,f:-1}});
const dpr=Math.min(devicePixelRatio||1,1.5);
// .k öğesinin boyu karakterin duruş boyudur; tuval dansın payı kadar daha büyüktür. Ekranda olmayan tuval gizlenir.
const fit=o=>{const c=C[o.k],g=o.g,h=o.el.clientHeight;if(!h||!g)return;const H=h/c.boy,w=H*c.oran;o.h=h;
 [o.cv.width,o.cv.height]=c.px?[g.cw*3,g.ch*3]:[Math.round(w*dpr),Math.round(H*dpr)];
 o.cv.style.cssText=`${c.px?'image-rendering:pixelated;':''}display:${o.on?'block':'none'};width:${w}px;height:${H}px;left:calc(50% - ${w*c.ax}px);transform-origin:${c.ax*100}% 100%`;o.f=-1;draw(o,still?0:lastBeat,performance.now()/1000)};
const enBoy=k=>Math.max(...all.map(o=>o.k===k?o.el.clientHeight:0)); // aynı karakter iki yerdeyse büyüğüne yeten dosya bir kez iner
const ro=new ResizeObserver(es=>es.forEach(e=>fit(e.target._o)));
const yukle=new IntersectionObserver(es=>es.forEach(e=>{const o=e.target._o,c=C[o.k];if(e.isIntersecting&&!o.g)load(o.k,c.px?'-k':boySec(c,enBoy(o.k)),!!o.el.closest('.sahne')).then(g=>{o.g=g;fit(o)}).catch(()=>setTimeout(()=>{yukle.unobserve(o.el);yukle.observe(o.el)},3000))}),{rootMargin:'900px'});
const goster=new IntersectionObserver(es=>{es.forEach(e=>{const o=e.target._o;o.on=e.isIntersecting;o.cv.style.display=o.on&&o.g?'block':'none'});basla()},{rootMargin:'80px'});
all.forEach(o=>{o.el._o=o;ro.observe(o.el);yukle.observe(o.el);goster.observe(o.el);
 (o.el.closest('[data-zipla]')||o.el).addEventListener('click',()=>{if(still)return;if(!o.jump)o.jump=performance.now()/1000;if(timer)bell(ac.currentTime,76+all.indexOf(o)%5*2,.2)})});
// Son karo: sırada bekleyen karakterin gölgesi. Her turda başkası gelir, karnında bir soru işaretiyle.
const SORU=/*SORU*/[[[49,32,19],[51,32,19],[51,32,19],[51,33,19],[51,33,19],[48,33,19],[48,32,19],[50,32,19],[51,32,19],[51,33,19],[51,32,19],[49,32,19]],[[49,53,12],[50,47,12],[50,47,12],[51,53,12],[52,59,12],[52,59,12],[51,53,12],[50,47,12],[49,47,12],[49,53,12],[48,59,12],[49,59,12]],[[47,40,23],[54,39,23],[57,39,23],[52,40,23],[45,38,23],[42,39,23],[47,40,23],[55,39,23],[57,39,23],[52,40,23],[45,39,23],[43,39,23]],[[50,53,16],[57,54,16],[57,54,16],[50,53,16],[43,54,16],[43,54,16],[50,53,16],[57,54,16],[57,54,16],[50,53,16],[43,54,16],[43,54,16]],[[48,24,21],[50,23,21],[51,24,21],[50,24,21],[48,24,21],[47,24,21],[49,24,21],[51,23,21],[51,24,21],[50,24,21],[48,23,21],[47,24,21]],[[53,65,26],[55,66,26],[57,67,26],[58,67,26],[58,67,26],[56,67,26],[53,66,26],[50,65,26],[48,63,26],[47,62,26],[48,63,26],[50,65,26]]]/*SORU*/;
const sc=document.querySelector('[data-siluet]');let sg=null,sOn=false,sf=-1;
const siluet=b=>{if(!sg||!SORU.length)return;const M=SORU.length*4,t=((b%M)+M)%M,j=Math.floor(t/4),p=t%4,f=Math.floor(p*3)%12,u=still?1:Math.min(p/.45,1),s=u<1?.55+.45*u+.16*Math.sin(Math.PI*u):1;if(u===1&&sf===j*12+f)return;sf=u<1?-1:j*12+f;
 const x=sc.getContext('2d'),W=sc.width,h=sg.naturalHeight/SORU.length,[qx,qy,qr]=SORU[j][f];x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,W);x.setTransform(s,0,0,s,W*(1-s)/2,W*(1-s));x.drawImage(sg,f*h,j*h,h,h,0,0,W,W);x.fillStyle='#1b1f6b';x.textAlign='center';x.textBaseline='middle';x.font=`800 ${qr/100*W*1.7}px "Baloo 2",sans-serif`;x.fillText('?',qx/100*W,qy/100*W+qr/100*W*.12)};
if(sc)new IntersectionObserver(e=>{sOn=e[0].isIntersecting;basla();if(sOn&&!sg){const i=new Image;i.src='karakter/siluet.webp?v=7';i.decode().then(()=>{sg=i;if(still)siluet(0)}).catch(()=>{})}},{rootMargin:'120px'}).observe(sc);
// Ekranda dans eden yokken döngü durur. Yavaş cihazda karakterlerin yarısı bir karede, yarısı sonrakinde çizilir.
let son=0,ort=16,sira=0,yari=false,acik=false;
function loop(ms){if(still){acik=false;return}const now=ms/1000;if(son){const g=ms-son;if(g<200)ort+=(g-ort)*.04}son=ms;if(++sira>90&&ort>21)yari=true;lastBeat=timer?Math.max(0,(ac.currentTime-t0)*BPM/60):now*BPM/60-offset;let n=0,var1=sOn;for(const o of all)if(o.on){var1=true;if(!yari||(n+++sira)%2)draw(o,lastBeat,now)}if(sOn)siluet(lastBeat);if(var1)requestAnimationFrame(loop);else acik=false}
function basla(){if(still||acik||!(sOn||all.some(o=>o.on)))return;acik=true;son=0;requestAnimationFrame(loop)}
// Açılış sahnesi ekrandan çıkınca bulutlar, balonlar ve pervaneler de durur.
{const s=document.querySelector('.sahne');new IntersectionObserver(e=>s.classList.toggle('dur',!e[0].isIntersecting)).observe(s)}
}
