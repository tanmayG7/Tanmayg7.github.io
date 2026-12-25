{
const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const seen=(el,on)=>new IntersectionObserver(e=>on(e[0].isIntersecting)).observe(el);

// Moving gradients: a tiny canvas stretched large, so it stays cheap on phones
const ptr={x:.7,y:.3};
addEventListener('pointermove',e=>{ptr.x=e.clientX/innerWidth;ptr.y=e.clientY/innerHeight},{passive:true});
function mesh(cv,base,blobs){
  const c=cv.getContext('2d'),W=cv.width,H=cv.height;let live=true,px=.7,py=.3;seen(cv,v=>live=v);
  const draw=t=>{
    px+=(ptr.x-px)*.05;py+=(ptr.y-py)*.05;c.fillStyle=base;c.fillRect(0,0,W,H);
    blobs.forEach(([col,x,y,r,s],i)=>{
      const a=t/1000*s+i*2,X=i?(x+.16*Math.sin(a))*W:px*W,Y=i?(y+.18*Math.cos(a*.8))*H:py*H,g=c.createRadialGradient(X,Y,0,X,Y,r*W);
      g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(0,0,W,H)})};
  const loop=t=>{if(live)draw(t);requestAnimationFrame(loop)};still?draw(0):requestAnimationFrame(loop)}
mesh($('#mesh'),'#ff6a1f',[['#ffe07a',.7,.3,.34,0],['#ffb52e',.12,.15,.55,.5],['#ff2e6e',.9,.85,.6,.4],['#ff4f9a',.35,1,.45,.6],['#ffc23c',.6,.05,.35,.7]]);
mesh($('#mesh2'),'#ffb52e',[['#fff0a8',.7,.3,.3,0],['#ff6a1f',.1,.9,.55,.5],['#ff6f9f',.95,.6,.5,.4],['#ffd25a',.5,.1,.45,.6]]);

// Swinging event badge
{const b=$('#badge'),card=b.querySelector('.card'),paths=b.querySelectorAll('path');let x=innerWidth<800?-60:130,y=60,vx=0,vy=0,grab=null,L=0,on=true;
 const size=()=>L=innerWidth<800?74+innerWidth*.35:Math.min(innerHeight*.12,100);size();addEventListener('resize',size);seen($('.hero'),v=>on=v||grab);
 const put=()=>{const a=Math.atan2(-x,y+40);card.style.transform=`translate(${x}px,${y}px) rotate(${a}rad)`;const d=`M-9 -20Q${x*.35-6} ${y*.55} ${x} ${y+14}Q${x*.35+6} ${y*.55} 9 -20`;paths.forEach(p=>p.setAttribute('d',d))};
 card.addEventListener('pointerdown',e=>{grab={dx:x-e.clientX,dy:y-e.clientY,id:e.pointerId};card.setPointerCapture(e.pointerId)});
 card.addEventListener('pointermove',e=>{if(!grab)return;const nx=e.clientX+grab.dx,ny=e.clientY+grab.dy;vx=(nx-x)*.6;vy=(ny-y)*.6;x=nx;y=ny;if(still)put()});
 const drop=()=>{grab=null;on=true;if(still){x=0;y=L;put()}};card.addEventListener('pointerup',drop);card.addEventListener('pointercancel',drop);
 let last=0;const step=t=>{requestAnimationFrame(step);if(t-last<14)return;last=t;if(!on)return;
  if(!grab){vy+=.9;const d=Math.hypot(x,y)||1;if(d>L){const k=(d-L)*.09;vx-=x/d*k;vy-=y/d*k}vx*=.985;vy*=.965;vx+=Math.sin(t/900)*.02;x+=vx;y+=vy}put()};
 if(still){x=0;y=L;put()}else requestAnimationFrame(step)}

// Count up the two money figures once
{const m=$('.money');const o=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;o.disconnect();m.classList.add('go');if(still)return;
 m.querySelectorAll('[data-n]').forEach(el=>{const n=+el.dataset.n,end=el.textContent,t0=performance.now(),f=t=>{const k=Math.min(1,(t-t0)/1500);el.textContent=k<1?'$'+Math.round(n*(1-(1-k)**4))+'M'+(el.dataset.s||''):end;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})},{threshold:.35});o.observe(m)}

// Billboard: the real screens, in order
{const im=[...document.querySelectorAll('.screen img')],bt=[...$('#slides').children];let k=0,on=false,hold=false;
 const show=n=>{k=n;im.forEach((x,i)=>x.classList.toggle('on',i===n));bt.forEach((x,i)=>x.setAttribute('aria-pressed',i===n))};
 bt.forEach((b,i)=>b.onclick=()=>{hold=true;show(i)});show(0);seen($('.screen'),v=>on=v);if(!still)setInterval(()=>on&&!hold&&show((k+1)%4),3200)}

// Photo wall
{const W=[['singapore','First Fold Singapore, February 2024'],['istanbul','First Fold Istanbul, October 2023'],['booth','AiPply booth at BECon 2025, IIT Delhi'],['kl','First Fold Kuala Lumpur, March 2023'],['spain','First Fold Barcelona, February 2023'],['thailunch','Lunch at First Fold Thailand, December 2022'],['thaiteam','First Fold Thailand, December 2022'],['jakartateam','First Fold Jakarta, October 2023'],['tote','First Fold tote bag, Kuala Lumpur'],['barcelona','In session, First Fold Barcelona'],['bangalore','AdPushup Publisher Meet-up, Bangalore, August 2022'],['talk','Speaking, 2019'],['usgtm','My section of "What\'s up with your US GTM?"'],['chicago','First Fold at Google, Chicago, 2022'],['mic','On stage, 2019'],['meetup','AdPushup Publisher Meetup, Delhi'],['measurecamp','MeasureCamp Delhi, 2026'],['allevents','At the AllEvents office'],['microsoft','GitTogether at Microsoft, Gurgaon'],['stage17','On stage, 2017'],['iilm','AiPply joins the IILM incubator']],w=$('#wall');
 w.innerHTML=W.map(p=>`<figure><img src="img/${p[0]}.jpg" alt="${p[1]}"><figcaption>${p[1]}</figcaption></figure>`).join('');
 const go=d=>w.scrollBy({left:d*w.clientWidth*.7,behavior:still?'auto':'smooth'});$('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1)}

// Globe
{const cv=$('#globe'),c=cv.getContext('2d'),R=Math.PI/180,home=[28.6,77.2];
 const P=[['United States',40,-95,'New York, Chicago and San Francisco'],['Germany',51,10],['Spain',40,-4],['Turkey',39,33],['Singapore',1.3,103.8],['Japan',36,138],['Malaysia',4,102],['Indonesia',-6,107],['Vietnam',16,107.5],['Thailand',13.7,100.5]];
 const PH={'United States':['chicago','First Fold at Google\'s Chicago office. We also ran events in New York and San Francisco.'],Spain:['spain','First Fold Barcelona, February 2023.'],Turkey:['istanbul','First Fold Istanbul, October 2023.'],Singapore:['singapore','First Fold Singapore, February 2024.'],Malaysia:['kl','First Fold Kuala Lumpur, March 2023. The evening moved to the roof.'],Indonesia:['jakartateam','First Fold Jakarta, October 2023.'],Thailand:['thailunch','Lunch at First Fold Thailand, December 2022.']};
 const usa=[[40.7,-74],[41.9,-87.6],[37.8,-122.4]];
 let lon=45,lat=20,goal=null,on=false,drag=null,pick=-1,S=0;
 const box=$('#places'),say=$('#where');
 P.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.textContent=p[0];b.setAttribute('aria-pressed',false);b.onclick=()=>{pick=i;goal=[p[1]*.7,p[2]];[...box.children].forEach((q,j)=>q.setAttribute('aria-pressed',j===i));{const im=say.querySelector('img'),h=PH[p[0]];say.classList.toggle('pic',!!h);if(h)im.src='img/'+h[0]+'.jpg';say.querySelector('figcaption').textContent=h?h[1]:'AdPushup events in '+p[0]+'.'};if(still){[lat,lon]=goal;goal=null;draw(0)}};box.append(b)});
 box.children[9].click();pick=-1;goal=null;lon=45;lat=20;
 const fit=()=>{S=cv.clientWidth;const d=Math.min(2,devicePixelRatio||1);cv.width=cv.height=S*d;c.setTransform(d,0,0,d,0,0);draw(0)};
 const pr=(a,o)=>{const p=a*R,l=(o-lon)*R,f=lat*R,cp=Math.cos(p),r=S*.4;return[S/2+r*cp*Math.sin(l),S/2-r*(Math.cos(f)*Math.sin(p)-Math.sin(f)*cp*Math.cos(l)),Math.sin(f)*Math.sin(p)+Math.cos(f)*cp*Math.cos(l)]};
 const vec=(a,o)=>[Math.cos(a*R)*Math.cos(o*R),Math.cos(a*R)*Math.sin(o*R),Math.sin(a*R)];
 function arc(a,b,t){const u=vec(...a),v=vec(...b),w=Math.acos(u[0]*v[0]+u[1]*v[1]+u[2]*v[2]);c.lineWidth=2.5;c.strokeStyle='#ffe07a';
  c.beginPath();let pen=false;for(let i=0;i<=40;i++){const k=i/40,s=Math.sin((1-k)*w)/Math.sin(w),q=Math.sin(k*w)/Math.sin(w),x=u.map((n,j)=>n*s+v[j]*q),la=Math.asin(x[2])/R,lo=Math.atan2(x[1],x[0])/R,h=1+.22*Math.sin(k*Math.PI)*Math.min(1,w),[X,Y,z]=pr(la,lo);if(z<-.05){pen=false;continue}const XX=S/2+(X-S/2)*h,YY=S/2+(Y-S/2)*h;pen?c.lineTo(XX,YY):c.moveTo(XX,YY);pen=true}c.stroke()}
 const dot=(a,o,r,col)=>{const[x,y,z]=pr(a,o);if(z<0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();return[x,y]};
 function draw(t){c.clearRect(0,0,S,S);const g=c.createRadialGradient(S*.36,S*.32,0,S/2,S/2,S*.4);g.addColorStop(0,'#2f6bff');g.addColorStop(1,'#0a2a9c');c.fillStyle=g;c.beginPath();c.arc(S/2,S/2,S*.4,0,7);c.fill();
  c.fillStyle='#cfeaff';for(let i=0;i<LAND.length;i+=2){const[x,y,z]=pr(LAND[i],LAND[i+1]);if(z>0){const r=S*.0062*(.35+.65*z);c.fillRect(x-r,y-r,r*2,r*2)}}
  P.forEach((p,i)=>{(i?[[p[1],p[2]]]:usa).forEach(q=>{arc(home,q);const s=i===pick;if(s)dot(...q,9+5*Math.abs(Math.sin(t/400)),'#ffb52e88');dot(...q,s?8:6,s?'#fff':'#ffb52e')})});
  const h=dot(...home,7,'#ff2e6e');if(h){c.fillStyle='#fff';c.font='600 14px Onest,sans-serif';const r=h[0]>S*.72;c.textAlign=r?'right':'left';const X=h[0]+(r?-14:14),Y=h[1]-26;c.fillStyle='#1c0b1f';c.beginPath();c.roundRect(r?X-104:X,Y-10,104,28,14);c.fill();c.fillStyle='#fff';c.fillText('Home, Delhi',X+(r?-12:12),Y+9)}}
 cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,lon,lat];goal=null;cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!drag)return;lon=drag[2]-(e.clientX-drag[0])*.35;lat=Math.max(-50,Math.min(60,drag[3]+(e.clientY-drag[1])*.25));if(still)draw(0)});
 for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>drag=null);
 seen(cv,v=>on=v);const ro=new ResizeObserver(fit);ro.observe(cv);
 const loop=t=>{requestAnimationFrame(loop);if(!on)return;if(goal){const d=((goal[1]-lon+540)%360+360)%360-180;lon+=d*.07;lat+=(goal[0]-lat)*.07}else if(!drag&&pick<0)lon+=.12;draw(t)};if(!still)requestAnimationFrame(loop)}

// Travel postcards: throw the top one and it goes to the back of the pile
{const T=[['arctic','Arctic Ocean, Russia','Arms out, coat zipped.'],['aurora','Northern lights, Russia','Worth staying up for.'],['scuba','Scuba, Andamans','Where the fish outnumber the people.'],['windfarm','Teriberka, Arctic tundra','The road closed for a snowstorm moments later.'],['varkala','Varkala, Kerala','Lanterns, a terrace and the sea.'],['dome','Igloo Aurora Village, Murmansk','A bedroom with the sky for a ceiling.'],['malaysia','Kuala Lumpur, Malaysia','Look up. Keep looking up.'],['spiti','Gue Village, Spiti','Mountains, a river and not much else.'],['udaipur','Udaipur, Rajasthan','Sun all over the lake.'],['lotus','A lake full of lily pads','A good place to do nothing.'],['hawamahal','Hawa Mahal, Jaipur','A life less ordinary.']],pile=$('#pile');let q=[];
 pile.innerHTML=T.map(t=>`<figure><img src="img/${t[0]}.jpg" alt="${t[1]}" draggable="false"><figcaption><b>${t[1]}</b>${t[2]}</figcaption></figure>`).join('');q=[...pile.children];
 const lay=()=>q.forEach((f,i)=>{f.style.zIndex=q.length-i;f.style.opacity=i>6?0:1;i=Math.min(i,6);f.setAttribute('aria-hidden',i>0);f.style.transform=i?`translate(${(i%2?1:-1)*(8+i*3)}px,${i*5}px) rotate(${(i%2?1:-1)*(2+i*1.6)}deg)`:'rotate(-1.5deg)'});lay();
 const toss=(d=1,y=0)=>{const f=q[0];if(!f||q.length<2)return;f.classList.remove('held');f.style.transform=`translate(${d*115}%,${y}px) rotate(${d*18}deg)`;q.push(q.shift());setTimeout(lay,still?0:240)};
 $('#nextcard').onclick=()=>toss(1);
 let g=null;pile.addEventListener('pointerdown',e=>{const f=e.target.closest('figure');if(!f||f!==q[0])return;g={x:e.clientX,y:e.clientY,f};f.classList.add('held');f.setPointerCapture(e.pointerId)});
 pile.addEventListener('pointermove',e=>{if(!g)return;const x=e.clientX-g.x,y=e.clientY-g.y;g.dx=x;g.dy=y;g.f.style.transform=`translate(${x}px,${y}px) rotate(${x*.05}deg)`});
 const end=()=>{if(!g)return;const{f,dx=0,dy=0}=g;g=null;f.classList.remove('held');Math.abs(dx)>70?toss(Math.sign(dx),dy):lay()};pile.addEventListener('pointerup',end);pile.addEventListener('pointercancel',end)}

// Beat maker, all sounds synthesised
{const rows=['Kick','Snare','Hat','Bass'],on=['10010010','00100010','11111101','10010100'].map(r=>[...r].map(Number)),box=$('#pads'),btn=$('#play');let ac,timer,s=0,noise;
 rows.forEach((n,r)=>on[r].forEach((v,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',n+', beat '+(i+1));b.setAttribute('aria-pressed',!!v);b.onclick=()=>{on[r][i]^=1;b.setAttribute('aria-pressed',!!on[r][i])};box.append(b)}));
 const env=(t,g,d)=>{const n=ac.createGain();n.gain.setValueAtTime(g,t);n.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(ac.destination);return n};
 const osc=(f,f2,g,d,type='sine')=>{const t=ac.currentTime,o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);o.connect(env(t,g,d));o.start(t);o.stop(t+d)};
 const hiss=(hz,g,d)=>{const t=ac.currentTime,n=ac.createBufferSource(),f=ac.createBiquadFilter();n.buffer=noise;f.type='highpass';f.frequency.value=hz;n.connect(f).connect(env(t,g,d));n.start(t);n.stop(t+d)};
 const hit=[()=>osc(150,42,.7,.28),()=>hiss(1400,.35,.16),()=>hiss(7500,.14,.05),i=>osc([55,55,65,65,49,73,49,49][i],[55,55,65,65,49,73,49,49][i],.28,.3,'triangle')];
 const tick=()=>{[...box.children].forEach((b,k)=>b.classList.toggle('now',k%8===s));hit.forEach((h,r)=>on[r][s]&&h(s));s=(s+1)%8};
 const stop=()=>{clearInterval(timer);timer=null;btn.textContent='Play the loop';[...box.children].forEach(b=>b.classList.remove('now'))};
 btn.onclick=()=>{if(timer)return stop();if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();noise=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}ac.resume();s=0;btn.textContent='Stop';tick();timer=setInterval(tick,165)};
 document.addEventListener('visibilitychange',()=>document.hidden&&timer&&stop())}
}
