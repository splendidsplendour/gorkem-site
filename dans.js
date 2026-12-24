// Karakter kuklaları: tek WebGL tuvali her karakteri esnek bir ağ üzerinde oynatır, sonuç kendi küçük tuvaline kopyalanır.
{
const BPM=112, still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Ölçüler karakterin boyuna göre: x ortadan, y ayaktan yukarı. kol: [omuz x,y, el x,y, kalınlık]
const C={
 zero:{w:326,h:340,cols:6,n:36,boyun:.5,bas:.05,sal:.05,hop:.05,kol:[],kalca:.2},
 boy:{w:464,h:628,boyun:.6,bas:.12,sal:.06,hop:.05,kol:[[-.12,.55,-.36,.56,.07,1],[.12,.58,.36,.65,.07,-1]],kalca:.3},
 girl:{w:461,h:628,boyun:.62,bas:.12,sal:.06,hop:.05,kol:[[-.09,.6,-.25,.82,.06,1],[.12,.54,.35,.49,.06,-1]],kalca:.3,faz:.5},
 gado:{w:545,h:568,boyun:.45,bas:.11,sal:.07,hop:.06,kol:[[-.17,.4,-.4,.32,.09,1],[.08,.4,.29,.31,.09,-1]],kalca:.13,faz:.25},
 praseo:{kesik:1,w:421,h:568,boyun:.27,bas:.09,sal:.05,hop:.05,kol:[[-.13,.21,-.36,.19,.07,1],[.13,.21,.36,.19,.07,-1]],kalca:0,faz:.5},
 neodim:{kesik:1,w:352,h:608,boyun:.56,bas:.1,sal:.05,hop:.045,kol:[[-.08,.5,-.24,.55,.13,1],[.17,.48,.25,.27,.07,-1]],kalca:0,faz:.75},
 ayi:{kesik:1,w:625,h:568,boyun:.6,bas:.03,sal:.05,hop:.03,kol:[],kalca:0,yavas:1},
 abla:{w:229,h:648,boyun:.79,bas:.13,sal:.045,hop:.04,kol:[[-.1,.7,-.15,.42,.05,.35],[.1,.7,.15,.42,.05,-.35]],kalca:.3,faz:.25},
 oguz:{kesik:1,w:348,h:628,boyun:.6,bas:.11,sal:.045,hop:.045,kol:[],kalca:.18,faz:.6},
 ruzgar:{kesik:1,w:374,h:428,boyun:.2,bas:.12,sal:.03,hop:.05,kol:[],kalca:0,yavas:1}
};
const PADX=.17,PADT=.32,NX=14,NY=18,smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const gc=document.createElement('canvas');let gl=null,pr,ub,ib,vb,img={};
try{gl=gc.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:true})}catch(e){}
if(gl){
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
 pr=gl.createProgram();
 gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p,u;varying vec2 v;void main(){v=u;gl_Position=vec4(p,0.,1.);}'));
 gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}'));
 gl.linkProgram(pr);gl.useProgram(pr);
 const ix=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;ix.push(a,b,a+1,a+1,b,b+1)}
 ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
 vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);
 for(const [n,o] of [['p',0],['u',8]]){const l=gl.getAttribLocation(pr,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,16,o)}
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
}
const load=k=>img[k]||(img[k]=new Promise(ok=>{const i=new Image;i.onload=()=>{
  const c=C[k];c.im=i;
  if(gl){c.tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,c.tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);
   for(const [p,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,p,v)}
  ok(c)};i.src=`karakter/${k}.webp`}));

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

const buf=new Float32Array((NX+1)*(NY+1)*4);
function draw(o,beat,now){
 const c=C[o.k],W=o.cv.width,H=o.cv.height;if(!c.im||!W)return;
 const ar=c.w/c.h,x=o.cx;x.clearRect(0,0,W,H);
 // tuval: karakter boyu = H/(1+PADT)
 const ph=H/(1+PADT);
 if(!gl){const pw=ph*ar;x.drawImage(c.im,0,0,c.w,c.h,(W-pw)/2,H-ph,pw,ph);return}
 const m=still?0:1,b=beat*(c.yavas?.5:1)+(c.faz||0),pi=Math.PI,bounce=Math.cos(2*pi*b),s=Math.sin(pi*b),s2=Math.sin(pi*b-.7);
 let ty=0,sq=0,rot=0,yan=0;
 if(o.jump){const q=(now-o.jump)/.75;if(q>=1)o.jump=0;else if(c.kesik){sq=Math.sin(pi*q)*.17;yan=Math.sin(3*pi*q)*.09}else{ty=Math.sin(pi*q)*.24;sq=(q<.12?-q/.12:q>.86?-(1-q)/.14:.6)*.12;rot=Math.sin(2*pi*q)*.16}}
 const sy=1+m*(c.hop*bounce*.5)+sq,sx=1-(sy-1)*.7,hr=-m*c.bas*s2,cr=Math.cos(hr),sr=Math.sin(hr);
 let p=0;
 const f=c.n?(still?20:(()=>{const q=Math.floor(now*12)%(2*c.n-2);return q<c.n?q:2*c.n-2-q})()):0,iw=c.im.width,ih=c.im.height,fx=c.n?(f%c.cols)*c.w:0,fy=c.n?Math.floor(f/c.cols)*c.h:0;
 for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){
  const u=i/NX,v=j/NY;let X=(u-.5)*ar,Y=1-v;const x0=X,y0=Y;
  const hw=smooth(c.boyun-.05,c.boyun+.09,y0);
  let aw=0;
  for(const [ax,ay,ex,ey,r,yon] of c.kol){const dx=ex-ax,dy=ey-ay,L=dx*dx+dy*dy,t=((x0-ax)*dx+(y0-ay)*dy)/L,tc=Math.min(1.25,Math.max(0,t)),dist=Math.hypot(x0-ax-dx*tc,y0-ay-dy*tc);
   const w=smooth(r*1.5,r*.7,dist)*smooth(0,.28,t);if(w>0){const th=m*yon*.42*Math.sin(pi*b+(yon>0?0:.9))*w,co=Math.cos(th),si=Math.sin(th),qx=x0-ax,qy=y0-ay;X+=(qx*co-qy*si)-qx;Y+=(qx*si+qy*co)-qy;aw=Math.max(aw,w)}}
  if(hw>0&&aw<1){const qx=x0,qy=y0-c.boyun,k=hw*(1-aw);X+=(qx*cr-qy*sr-qx)*k;Y+=(qx*sr+qy*cr-qy)*k}
  if(c.kalca&&y0<c.kalca){const side=smooth(-.04,.04,x0)*2-1,lift=Math.max(0,s*side)*.06*m*smooth(c.kalca,0,y0);Y+=lift}
  X+=(m*c.sal*s+yan)*Math.pow(y0,1.25);
  X*=sx;Y*=sy;
  if(rot){const qy=Y-.5,co=Math.cos(rot),si=Math.sin(rot),nx=X*co-qy*si;Y=.5+X*si+qy*co;X=nx}
  Y+=ty;
  buf[p++]=X*ph*2/W;buf[p++]=Y*ph*2/H-1;buf[p++]=(fx+.5+u*(c.w-1))/iw;buf[p++]=(fy+.5+v*(c.h-1))/ih;
 }
 if(gc.width<W||gc.height<H){gc.width=Math.max(gc.width,W);gc.height=Math.max(gc.height,H)}
 gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindTexture(gl.TEXTURE_2D,c.tx);
 gl.bufferData(gl.ARRAY_BUFFER,buf,gl.DYNAMIC_DRAW);gl.drawElements(gl.TRIANGLES,NX*NY*6,gl.UNSIGNED_SHORT,0);
 x.drawImage(gc,0,gc.height-H,W,H,0,0,W,H);
}
const all=[...document.querySelectorAll('[data-k]')].map(el=>{const cv=el.appendChild(document.createElement('canvas'));return{el,k:el.dataset.k,cv,cx:cv.getContext('2d'),on:false,jump:0}});
const dpr=Math.min(devicePixelRatio||1,1.5);
const fit=o=>{const c=C[o.k],h=o.el.clientHeight;if(!h)return;const w=h*(c.w/c.h);o.el.style.width=w+'px';
 const H=h*(1+PADT),W=w+h*PADX*2;o.cv.width=Math.round(W*dpr);o.cv.height=Math.round(H*dpr);o.cv.style.cssText=`width:${W}px;height:${H}px;left:${-h*PADX}px`;if(still)draw(o,0,0)};
const ro=new ResizeObserver(es=>es.forEach(e=>fit(e.target._o)));
const io=new IntersectionObserver(es=>es.forEach(e=>{const o=e.target._o;o.on=e.isIntersecting;if(o.on)load(o.k).then(()=>fit(o))}),{rootMargin:'120px'});
all.forEach(o=>{o.el._o=o;ro.observe(o.el);io.observe(o.el);
 (o.el.closest('[data-zipla]')||o.el).addEventListener('click',()=>{if(still)return;o.jump=performance.now()/1000;if(timer)bell(ac.currentTime,76+all.indexOf(o)%5*2,.2)})});
// Yavaş cihazda karakterlerin yarısı bir karede, yarısı sonrakinde çizilir.
let son=0,ort=16,sira=0,yari=false;
const loop=ms=>{const now=ms/1000;if(son){const g=ms-son;if(g<200)ort+=(g-ort)*.04}son=ms;if(++sira>90&&ort>21)yari=true;lastBeat=timer?Math.max(0,(ac.currentTime-t0)*BPM/60):now*BPM/60-offset;let n=0;for(const o of all)if(o.on&&(!yari||(n+++sira)%2))draw(o,lastBeat,now);requestAnimationFrame(loop)};
if(!still)requestAnimationFrame(loop);
}
