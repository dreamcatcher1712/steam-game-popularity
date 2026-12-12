// Loads the prepared data, then builds every chapter of the article.
fetch('data/data.json').then(r=>r.json()).then(D=>{

const $=s=>document.querySelector(s),tip=$('#tip'),F=n=>n.toLocaleString('en-US');
let ti=1,mode='mid',sel=null,game=-1;
const ov=()=>D.overall[mode][ti],pc=c=>c.p[mode][ti],rate=c=>pc(c)/c.N,orate=()=>ov()/D.N;
const TL=['30,000','75,000','150,000','300,000','750,000','1.5 million'];
const showTip=(e,t)=>{tip.style.display='block';tip.textContent=t;tip.style.left=Math.min(e.clientX+12,innerWidth-270)+'px';tip.style.top=e.clientY+14+'px'},hideTip=()=>tip.style.display='none';
const cs=n=>`var(${n})`,csC=n=>getComputedStyle($('#c1')).getPropertyValue(n).trim();
const NS='http://www.w3.org/2000/svg',el=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)String(a[k]).startsWith("var(")?e.style.setProperty(k,a[k]):e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
/* Ch1 */
const L=D.land,cv=$('#land'),cx=cv.getContext('2d');let W,H,gsel=-1;
const NL=L.names.map(n=>n.toLowerCase());
const nb=L.bins.length,ML=108,MB=52,MT=10,MAXZ=40;
const MR=14;let ysel=-1;
const yof=r=>r[8],inG=r=>gsel<0||(r[5]>>gsel&1);
const jit=i=>((i*2654435761>>>0)%1000)/1000,vis=r=>inG(r)&&(ysel<0||yof(r)==ysel);
/* full view = only the years that the chosen genre actually has games in */
const full=()=>{if(ysel>=0)return{x0:ysel,x1:ysel+1,y0:0,y1:nb};let m=2019;L.rows.forEach(r=>{if(vis(r)&&r[0]<m)m=r[0]});return{x0:Math.floor(m),x1:2019.5,y0:0,y1:nb}};
let V=full();
const zl=()=>{const f=full();return(f.x1-f.x0)/(V.x1-V.x0)};
const px=r=>ML+(r[0]-V.x0)/(V.x1-V.x0)*(W-ML-MR),py=(r,i)=>H-MB-(r[1]+jit(i)-V.y0)/(V.y1-V.y0)*(H-MB-MT);
const inPlot=(x,y)=>x>=ML&&x<=W-MR&&y>=MT&&y<=H-MB;
const short=new Intl.NumberFormat('en',{notation:'compact'}),MON='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const YS=[[30,122,92],[238,146,84],[196,26,104]],yc=y=>{const t=Math.min(2,Math.max(0,y<2015?(y-2007)/8:1+(y-2015)/3.5)),i=Math.min(1,Math.floor(t)),f=t-i,a=YS[i],b=YS[i+1];return `rgb(${Math.round(a[0]+(b[0]-a[0])*f)},${Math.round(a[1]+(b[1]-a[1])*f)},${Math.round(a[2]+(b[2]-a[2])*f)})`};
function draw(){const d=devicePixelRatio||1;W=cv.clientWidth;H=Math.round(Math.max(380,Math.min(640,W*.52)));cv.width=W*d;cv.height=H*d;cv.style.height=H+'px';cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,W,H);
const mut=csC('--mut'),z=zl();cx.font='13px Barlow,sans-serif';cx.lineWidth=1;cx.strokeStyle=csC('--line');cx.fillStyle=mut;
for(let b=0;b<=nb;b++){if(b<V.y0-1e-6||b>V.y1+1e-6)continue;const y=H-MB-(b-V.y0)/(V.y1-V.y0)*(H-MB-MT);cx.beginPath();cx.moveTo(ML,y);cx.lineTo(W-MR,y);cx.stroke();cx.textAlign='right';cx.fillText(short.format(b<nb?L.bins[b]:2e8),ML-8,y+4)}
const span=(V.x1-V.x0)*12,step=[1,3,6,12,24,60].find(m=>m/span*(W-ML-MR)>=58)||60;
for(let m=Math.ceil(V.x0*12/step)*step;m<=V.x1*12;m+=step){const x=ML+(m/12-V.x0)/(V.x1-V.x0)*(W-ML-MR),yr=Math.floor(m/12);cx.beginPath();cx.moveTo(x,MT);cx.lineTo(x,H-MB);cx.stroke();cx.textAlign='center';cx.fillText(step<12?MON[m%12]+' '+yr:yr,x,H-MB+16)}
cx.textAlign='center';cx.font='600 14px Barlow,sans-serif';cx.fillText('Release date',ML+(W-ML-MR)/2,H-8);cx.save();cx.translate(13,MT+(H-MB-MT)/2);cx.rotate(-Math.PI/2);cx.fillText('Estimated owners',0,0);cx.restore();
cx.save();cx.beginPath();cx.rect(ML,MT,W-ML-MR,H-MB-MT);cx.clip();
cx.globalAlpha=.9;let n=0,shown=0;const rad=Math.min(6,2.4*Math.pow(z,.3));
L.rows.forEach((r,i)=>{if(!vis(r))return;n++;const x=px(r),y=py(r,i);if(!inPlot(x,y))return;shown++;cx.fillStyle=yc(r[0]);cx.beginPath();cx.arc(x,y,rad,0,6.29);cx.fill()});cx.globalAlpha=1;
if(game>=0&&vis(L.rows[game])){const r=L.rows[game];cx.fillStyle=csC('--hi');cx.strokeStyle=csC('--ink');cx.lineWidth=2;cx.beginPath();cx.arc(px(r),py(r,game),9,0,7);cx.fill();cx.stroke()}
cx.restore();
cv.style.touchAction=z>1.01?'none':'pan-y';cv.style.cursor=z>1.01?'grab':'pointer';
const what=(gsel<0?'games':L.gl[gsel]+' games')+(ysel<0?'':' from '+ysel);
$('#landnote').textContent=(z>1.01?`Zoomed ${z.toFixed(1)}×: ${F(shown)} of ${F(n)} ${what} in view.`:ysel<0?`${F(n)} ${what}, released ${V.x0} to 2019.`:`${F(n)} ${what}.`)+(game>=0&&!vis(L.rows[game])?` ${L.names[game]} is not in this selection, so it is not marked.`:'')+' Each dot is one game; its height within an owner range is spread out only to separate dots. Colour shows release year (green = older, orange = around 2015, pink = newer).'}
function near(e){const b=cv.getBoundingClientRect(),mx=e.clientX-b.left,my=e.clientY-b.top;let best=-1,bd=64;L.rows.forEach((r,i)=>{if(!vis(r))return;const x=px(r),y=py(r,i),d=(x-mx)**2+(y-my)**2;if(d<bd&&inPlot(x,y)){bd=d;best=i}});return best}
/* zoom and pan */
function setView(x0,y0,z){const f=full();z=Math.min(MAXZ,Math.max(1,z));const w=(f.x1-f.x0)/z,h=nb/z;x0=Math.min(f.x1-w,Math.max(f.x0,x0));y0=Math.min(nb-h,Math.max(0,y0));V={x0,x1:x0+w,y0,y1:y0+h};draw();showPop()}
function zoomAt(k,mx,my){const z=zl(),nz=Math.min(MAXZ,Math.max(1,z*k)),u=Math.min(1,Math.max(0,(mx-ML)/(W-ML-MR))),v=Math.min(1,Math.max(0,(H-MB-my)/(H-MB-MT))),ax=V.x0+u*(V.x1-V.x0),ay=V.y0+v*(V.y1-V.y0),f=full();setView(ax-u*(f.x1-f.x0)/nz,ay-v*nb/nz,nz)}
const at=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
let active=false,moved=0,gz=1;const pts=new Map();
/* trackpad pinch always zooms; plain scroll zooms after a click, so the page can still scroll past */
cv.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey||active))return;if(e.deltaY>0&&zl()<=1.001&&!e.ctrlKey)return;e.preventDefault();hideTip();zoomAt(Math.exp(-e.deltaY*(e.ctrlKey?.01:.002)),...at(e))},{passive:false});
cv.addEventListener('gesturestart',e=>{e.preventDefault();gz=1});
cv.addEventListener('gesturechange',e=>{e.preventDefault();if(!pts.size){zoomAt(e.scale/gz,...at(e));gz=e.scale}});
cv.onpointerdown=e=>{active=true;cv.style.outline='2px solid var(--hi)';if(!pts.size)moved=0;pts.set(e.pointerId,at(e))};
cv.onpointermove=e=>{const p=at(e),o=pts.get(e.pointerId);if(!o){const i=near(e);i>=0?showTip(e,L.names[i]):hideTip();return}
const q=[...pts].find(([id])=>id!=e.pointerId);pts.set(e.pointerId,p);
if(q){const c=q[1];moved=9;zoomAt(Math.hypot(p[0]-c[0],p[1]-c[1])/(Math.hypot(o[0]-c[0],o[1]-c[1])||1),(p[0]+c[0])/2,(p[1]+c[1])/2);return}
const dx=p[0]-o[0],dy=p[1]-o[1];moved+=Math.abs(dx)+Math.abs(dy);if(moved>4&&zl()>1.01){cv.setPointerCapture(e.pointerId);hideTip();setView(V.x0-dx/(W-ML-MR)*(V.x1-V.x0),V.y0+dy/(H-MB-MT)*(V.y1-V.y0),zl())}};
cv.onpointerup=cv.onpointercancel=e=>pts.delete(e.pointerId);
cv.onpointerleave=e=>{pts.delete(e.pointerId);hideTip();if(e.pointerType=='mouse'){active=false;cv.style.outline=''}};
cv.onclick=e=>{if(moved>4)return;const[mx,my]=at(e);
if(my>H-MB&&my<H-MB+26&&mx>=ML&&mx<=W-MR){const t=V.x0+(mx-ML)/(W-ML-MR)*(V.x1-V.x0),y=(V.x1-V.x0)>3?Math.round(t):Math.floor(t);if(ysel<0)pickYear(Math.min(2019,y));return}const i=near(e);if(i>=0&&!document.body.dataset.game)setGame(i)};
$('#zin').onclick=()=>zoomAt(1.6,(ML+W-MR)/2,(MT+H-MB)/2);$('#zout').onclick=()=>zoomAt(1/1.6,(ML+W-MR)/2,(MT+H-MB)/2);$('#zreset').onclick=()=>pickYear(-1);
function showPop(){const p=$('#pop');if(game<0){p.hidden=true;return}const r=L.rows[game];if(!vis(r)||!inPlot(px(r),py(r,game))){p.hidden=true;return}const q=r[3]+r[4],x=Math.min(Math.max(px(r),110),W-110),y=py(r,game);
p.innerHTML=`<b>${L.names[game]}</b><br>Released ${r[8]} · ${r[2]?'$'+r[2].toFixed(2):'Free'}<br>${L.gl.filter((g,k)=>r[5]>>k&1).join(', ')||'Other genre'}<br>${q?Math.round(100*r[3]/q)+'% positive ratings':'No ratings'}<br>Owners: ${F(L.bins[r[1]])} to ${F(BH[r[1]])}`;p.style.left=x+'px';p.style.top=y+'px';p.className=y<170?'b':'';p.hidden=false}
const yr=$('#yr');let opts=[-1];
/* the slider only stops on years that have games in the chosen genre */
const syncYears=()=>{opts=[-1,...[...new Set(L.rows.filter(inG).map(yof))].sort()];yr.max=opts.length-1;yr.value=opts.indexOf(ysel);const t=ysel<0?'All years':ysel;$('#yrv').textContent=t;yr.setAttribute('aria-valuetext',t)};
yr.oninput=()=>pickYear(opts[+yr.value]);
function pickYear(y){ysel=y;syncYears();V=full();draw();showPop()}
const gb=$('#gbtn');['All',...L.gl].forEach((g,k)=>{const b=document.createElement('button');b.textContent=g;b.setAttribute('aria-pressed',k==0);b.onclick=()=>{gsel=k-1;if(ysel>=0&&!L.rows.some(r=>inG(r)&&yof(r)==ysel))ysel=-1;syncYears();V=full();[...gb.children].forEach((c,j)=>c.setAttribute('aria-pressed',j==k));draw();showPop()};gb.append(b)});
syncYears();addEventListener('resize',()=>{draw();showPop()});draw();
/* search */
const q=$('#q'),qres=$('#qres');let qm=[];
q.oninput=()=>{const v=q.value.trim().toLowerCase();qm=[];if(v.length>=2){for(let i=0;i<NL.length;i++)if(NL[i].includes(v))qm.push(i);qm.sort((a,b)=>L.rows[b][1]-L.rows[a][1]);qm=qm.slice(0,8)}
qres.innerHTML='';qm.forEach(i=>{const d=document.createElement('div');d.textContent=L.names[i]+' ('+L.rows[i][8]+')';d.onclick=()=>setGame(i);qres.append(d)});qres.style.display=qm.length?'block':'none'};
q.onkeydown=e=>{if(e.key=='Enter'&&qm.length)setGame(qm[0])};
document.addEventListener('click',e=>{if(!e.target.closest('#sbar'))qres.style.display='none'});
function setGame(i){game=i;if(i>=0){if(ysel>=0&&yof(L.rows[i])!=ysel)pickYear(-1);if(!inG(L.rows[i]))gb.children[0].click();if(!inPlot(px(L.rows[i]),py(L.rows[i],i)))V=full()}q.value='';qres.style.display='none';$('#qchip').hidden=i<0;if(i>=0)$('#qname').textContent=L.names[i];draw();showPop();upd2();drawNet();netCap()}
$('#qclear').onclick=()=>setGame(-1);
/* Ch2 */
const BC=L.bins.map(()=>0);L.rows.forEach(r=>BC[r[1]]++);
const BH=L.bins.map((b,i)=>L.bins[i+1]||2e8),BM=L.bins.map((b,i)=>(b+BH[i])/2);
const fmt=b=>b>=1e6?b/1e6+'M':b>=1e3?b/1e3+'k':''+b,TLY=['10,000','25,000','50,000','100,000','250,000','500,000'];
const line=()=>mode=='yr'?D.TY[ti]:D.T[ti],lab=()=>mode=='yr'?TLY[ti]+' owners per year':TL[ti]+' owners';
const pf=i=>mode=='yr'?D.hy[ti][i]/BC[i]:((mode=='mid'?BM[i]:L.bins[i])>=D.T[ti]?1:0);
const gval=r=>mode=='lo'?L.bins[r[1]]:mode=='yr'?BM[r[1]]/Math.max(.5,D.snap-r[0]):BM[r[1]];
function hist(){const s=$('#hist');s.innerHTML='';const w=560,bw=w/BC.length,mx=Math.sqrt(Math.max(...BC));
BC.forEach((c,i)=>{const bh=Math.max(Math.sqrt(c)/mx*220,1.5),f=pf(i),x=i*bw+4,tipf=e=>showTip(e,`${fmt(L.bins[i])} to ${fmt(BH[i])} owners: ${F(c)} games`+(mode=='yr'?` (${F(D.hy[ti][i])} popular per year)`:''));
el('rect',{x,y:250-bh,width:bw-8,height:bh,rx:3,fill:cs('--dot')},s);if(f>0)el('rect',{x,y:250-Math.max(bh*f,1.5),width:bw-8,height:Math.max(bh*f,1.5),rx:3,fill:cs('--ac')},s);
const h=el('rect',{x,y:0,width:bw-8,height:250,fill:'transparent'},s);h.onmousemove=tipf;h.onmouseleave=hideTip;
if(game>=0&&L.rows[game][1]==i){el('rect',{x:x-2,y:250-bh-2,width:bw-4,height:bh+4,rx:4,fill:'none',stroke:cs('--hi'),'stroke-width':3},s);const mc=x+(bw-8)/2,mark=(tx,ty,t)=>el('text',{x:tx,y:ty,'text-anchor':'middle','font-weight':700,fill:cs('--hi')},s).textContent=t;mark(mc,250-bh-18,'▼');mark(Math.min(510,Math.max(50,mc)),250-bh-31,L.names[game].slice(0,16))}
el('text',{x:i*bw+bw/2,y:250-bh-5,'text-anchor':'middle','font-size':10,'font-weight':700},s).textContent=F(c);
el('text',{x:i*bw+bw/2,y:268,'text-anchor':'middle',class:'m','font-size':10},s).textContent=fmt(L.bins[i])});
el('text',{x:w/2,y:292,'text-anchor':'middle',class:'m'},s).textContent='Estimated owners (start of each range)';
el('rect',{x:w-170,y:2,width:10,height:10,fill:cs('--ac')},s);el('text',{x:w-156,y:11},s).textContent='Popular';el('rect',{x:w-90,y:2,width:10,height:10,fill:cs('--dot')},s);el('text',{x:w-76,y:11},s).textContent='Not popular';s.setAttribute('viewBox','0 -16 560 316')}
const MN={mid:'Midpoint: each owner range counts as its middle value, so 50,000 to 100,000 counts as 75,000. A game is popular if that value reaches the line.',lo:'Strict: a game counts only if the bottom of its owner range reaches the line, so 50,000 to 100,000 counts as 50,000. Fewer games qualify, but each one definitely does.',yr:'Per year: the middle owner value is divided by the years since release (the data ends around May 2019), so older games get no head start and the line becomes owners per year. Bars are partly filled because one range can hold both popular and not-popular games.'};
function upd2(){ti=+$('#thr').value;$('#thrv').textContent=lab();document.querySelectorAll('.mb').forEach(g=>[...g.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==mode)));
$('#mnote').textContent=MN[mode];$('#cnt').textContent=(orate()*100).toFixed(orate()<.1?1:0)+'%';$('#cnt2').textContent=`of all ${F(D.N)} games count as popular (${F(ov())} games)`;
const g=$('#gline2');if(game<0)g.hidden=true;else{const r=L.rows[game],lo=L.bins[r[1]],v=gval(r),ok=v>=line();g.hidden=false;
g.innerHTML=`<b>${L.names[game]}</b> has an estimated ${F(lo)} to ${F(BH[r[1]])} owners. `+(mode=='mid'?`Its midpoint, ${F(BM[r[1]])}, ${ok?'reaches':'is below'} the line of ${lab()}, so it ${ok?'counts':'does not count'} as popular.`:mode=='lo'?`The bottom of that range (${F(lo)}) ${ok?'reaches':'falls short of'} ${lab()}, so it ${ok?'counts':'does not count'} as popular.`:`It came out in ${r[8]}, which is about ${F(Math.round(v))} owners per year. The line is ${lab()}, so it ${ok?'counts':'does not count'} as popular.`)}
hist();draw3();draw4(false)}
$('#thr').oninput=upd2;document.querySelectorAll('.mb').forEach(g=>g.onclick=e=>{if(e.target.dataset.m){mode=e.target.dataset.m;upd2()}});
/* Ch3 */
const G3=[['Genre','The broad type of game, as listed by the store.'],['Gameplay features','Features on a game’s store page: how it can be played and what extras it has.'],['Pricing','What the game costs.'],['Software','Which computer systems the game can run on.'],['Style and theme','Tags: more specific labels chosen by players, such as the look, mood or setting. These are each game’s top tags.']];
const DEF={'Action':'Fast, reflex-based play such as fighting, shooting or platforming.','Adventure':'Story, exploration and puzzles more than fast action.','Casual':'Easy to pick up, usually played in short sessions.','Indie':'Made by small or independent studios.','RPG':'Role-playing: grow a character and make story choices.','Simulation':'Imitates a real activity or system, like farming or flying.','Strategy':'Planning and decisions matter more than reflexes.','Sports':'Based on sports or competitions.','Racing':'Driving or racing vehicles.','Early Access':'Sold while still being developed.','Massively Multiplayer':'Large numbers of players share one online world.',
'Single-player':'Can be played alone.','Multi-player':'Supports more than one player.','Co-op':'Players team up against the game.','Online multiplayer':'Play with others over the internet.','Achievements':'Has Steam achievements, small goals that unlock badges.','Trading cards':'Earn collectible Steam cards by playing.','Full controller support':'Fully playable with a gamepad.','Workshop mods':'Players can share their own custom content.','VR support':'Works with virtual-reality headsets.',
'Free':'Costs nothing to download, often free-to-play.','Under $5':'Priced above $0 and below $5.','$5 to $15':'Priced from $5 to $15.','Over $15':'Priced above $15.','Windows support':'Runs on Windows.','Mac support':'Runs on Mac.','Linux support':'Runs on Linux.',
'Multiplayer':'Made to be played with other people.','Puzzle':'Solving problems or riddles.','VR':'Built for virtual-reality headsets.','Platformer':'Running and jumping across levels.','Nudity':'Contains nudity.','Sexual Content':'Contains sexual themes.','Visual Novel':'A story told mostly through text and images.','Violent':'Contains violence.','Anime':'Japanese animation art style.','Horror':'Designed to scare.','Point & Click':'Explore and solve puzzles by clicking.','Gore':'Graphic blood and injury.','Hidden Object':'Find items hidden in a scene.','FPS':'First-person shooter: you see through the character’s eyes.','Pixel Graphics':'Retro, blocky pixel-art look.',"Shoot 'Em Up":'Fly and shoot waves of enemies.','Open World':'A large world you can roam freely.','Survival':'Gather resources and stay alive.','Space':'Set in outer space.','Arcade':'Quick, score-chasing play like an arcade machine.','Female Protagonist':'The main character is female.','RPGMaker':'Made with the RPG Maker toolkit.','RTS':'Real-time strategy: command units live, no turns.'};
let g3='Genre';const gt=$('#gtab');G3.forEach(([g])=>{const b=document.createElement('button');b.textContent=g;b.dataset.g=g;b.onclick=()=>{g3=g;draw3()};gt.append(b)});
function draw3(){[...gt.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.g==g3));const s=$('#rank');s.innerHTML='';const o=orate(),rw=26,w=620;
const all=D.chars.map(c=>rate(c)-o),mx=Math.max(.2,Math.ceil(Math.max(...all.map(Math.abs))*10)/10),xs=v=>390+v/mx*190;
let rows=D.chars.filter(c=>c.g==g3).sort((a,b)=>rate(b)-rate(a));if(rows.length>12)rows=[...rows.slice(0,8),...rows.slice(-4)];
const has=game>=0?new Set(L.rows[game][7]):null;
el('line',{x1:xs(0),x2:xs(0),y1:0,y2:rows.length*rw+4,stroke:cs('--mut'),'stroke-dasharray':'3 3'},s);let y=6;
rows.forEach(c=>{const d=rate(c)-o,mine=has&&has.has(D.chars.indexOf(c)),r=el('g',{class:'row',tabindex:0,role:'button','aria-label':c.n+' '+(d*100).toFixed(0)+' points'},s);
el('rect',{class:'bg',x:0,y:y-4,width:w,height:rw},r);el('text',{x:0,y:y+11},r).textContent=(mine?'● ':'')+c.n;
el('line',{x1:175,x2:w,y1:y+7,y2:y+7,stroke:cs('--line'),'stroke-dasharray':'1 5'},r);
if(mine)el('circle',{cx:xs(d),cy:y+7,r:12,fill:'none',stroke:cs('--hi'),'stroke-width':2.5},r);
el('circle',{cx:xs(d),cy:y+7,r:sel==c.n?10:8,fill:d>=0?cs('--ac'):cs('--neg'),stroke:sel==c.n?cs('--ink'):'none','stroke-width':2},r);
el('text',{x:xs(d)+(d>=0?11:-11),y:y+11,'text-anchor':d>=0?'start':'end',class:'m'},r).textContent=(d>0?'+':'')+(d*100).toFixed(0);
const f=()=>{sel=c.n;detail(c);draw3();if(c.g in S4){S4[c.g]=c.n;drawP(c.g,true)}};r.onclick=f;r.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();f()}};
r.onmousemove=e=>showTip(e,`${c.n}: ${DEF[c.n]||''} ${(rate(c)*100).toFixed(1)}% popular (${F(pc(c))} of ${F(c.N)} games). All games: ${(o*100).toFixed(1)}%.`);r.onmouseleave=hideTip;y+=rw});
el('text',{x:xs(0),y:y+14,'text-anchor':'middle',class:'m'},s).textContent='0 = all games ('+(o*100).toFixed(1)+'% popular). Dots show points above or below.';s.setAttribute('viewBox',`0 0 ${w} ${y+22}`);
const cur=sel&&D.chars.find(c=>c.n==sel);if(cur)detail(cur);
$('#defs').innerHTML=`<h3 style="margin:0 0 .3rem">${g3}</h3><p class="note" style="margin-bottom:.4rem">${G3.find(x=>x[0]==g3)[1]}</p><dl style="margin:0">${rows.map(c=>`<dt>${c.n}</dt><dd>${DEF[c.n]||'A tag players use for this kind of game.'}</dd>`).join('')}</dl>`;
$('#gline3').innerHTML=has?`<b>${L.names[game]}</b> has ${has.size} of the ${D.chars.length} characteristics in this section, and ${[...has].filter(i=>rate(D.chars[i])>o).length} of them go with above-average popularity. Rows marked ● with a ring are the ones it has.`:''}
function detail(c){const d=(rate(c)-orate())*100;$('#det').innerHTML=`<b>${c.n}</b>: ${F(pc(c))} of ${F(c.N)} games are popular (${(rate(c)*100).toFixed(1)}%, ${d>0?'+':''}${d.toFixed(1)} points vs all games). Median price ${c.price?'$'+c.price:'free'}, ${c.pos}% positive ratings, median playtime ${(c.play/60).toFixed(1)} hours. Often tagged with ${c.part.map(p=>p[0]).join(', ')}.`}
/* Ch4 */
const CY=['≤2012','2013','2014','2015','2016','2017','2018','2019*'],GR4=['Genre','Gameplay features','Pricing','Style and theme'],S4={'Genre':'Action','Gameplay features':'Multi-player','Pricing':'Free','Style and theme':'Open World'},PN={},last={};
GR4.forEach(g=>{const d=document.createElement('div');d.className='pn';d.innerHTML=`<div class="ui" style="display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;margin-bottom:.4rem"><b>${g}</b><select aria-label="Characteristic in ${g}"></select><button>Replay ▶</button></div><div class="note lgd" style="margin:0 0 .3rem"></div><svg></svg>`;
const se=d.querySelector('select');D.chars.filter(c=>c.g==g).forEach(c=>{const o=document.createElement('option');o.textContent=o.value=c.n;se.append(o)});se.value=S4[g];se.onchange=()=>{S4[g]=se.value;drawP(g,true)};
d.querySelector('button').onclick=()=>drawP(g,true);PN[g]={se,svg:d.querySelector('svg'),lg:d.querySelector('.lgd')};$('#sm').append(d)});
const cohI=()=>Math.min(7,Math.max(0,L.rows[game][8]-2012));
function drawP(g,anim){const s=PN[g].svg;s.innerHTML='';last[g]=Date.now();PN[g].se.value=S4[g];const cc=D.chars.find(c=>c.n==S4[g]),ch=D.cohall[mode],oR=ch.map(r=>r[ti+1]/r[0]),cR=cc.coh[mode].map(r=>r[0]?r[ti+1]/r[0]:null),
mx=Math.max(.05,...oR,...cR.filter(v=>v!=null))*1.15,w=460,h=250,X=i=>46+i*(w-62)/7,Y=v=>h-34-v/mx*(h-54);
for(let k=0;k<=4;k++){const v=mx*k/4;el('line',{x1:40,x2:w-8,y1:Y(v),y2:Y(v),stroke:cs('--line')},s);el('text',{x:0,y:Y(v)+4,class:'m'},s).textContent=(v*100).toFixed(v*100<10?1:0)+'%'}
CY.forEach((l,i)=>el('text',{x:X(i),y:h-14,'text-anchor':'middle',class:'m'},s).textContent=l);
if(game>=0){const ci=cohI();el('line',{x1:X(ci),x2:X(ci),y1:16,y2:h-34,stroke:cs('--ink'),'stroke-dasharray':'4 3','stroke-width':2},s);el('text',{x:X(ci),y:12,'text-anchor':ci>=6?'end':'middle','font-weight':700,fill:cs('--ink')},s).textContent='this game'}
const ln=(R,col,dl)=>{const p=R.map((v,i)=>v==null?null:[X(i),Y(v)]).filter(Boolean),pl=el('polyline',{points:p.join(' '),fill:'none',stroke:col,'stroke-width':3,pathLength:1,'stroke-linejoin':'round'},s),ds=p.map(q=>el('circle',{cx:q[0],cy:q[1],r:4,fill:col},s));
if(anim){pl.style.strokeDasharray=1;pl.style.strokeDashoffset=1;ds.forEach(c=>c.style.opacity=0);pl.getBoundingClientRect();pl.style.transition=`stroke-dashoffset 1.6s ease ${dl}s`;pl.style.strokeDashoffset=0;ds.forEach((c,i)=>{c.style.transition=`opacity .3s ${dl+i*.2}s`;c.style.opacity=1})}};
ln(oR,'#00806E',0);ln(cR,'#C2285A',.4);
ch.forEach((r,i)=>{const b=el('rect',{x:X(i)-16,y:0,width:32,height:h-34,fill:'transparent'},s);b.onmousemove=e=>showTip(e,`${CY[i]}: ${(oR[i]*100).toFixed(1)}% of ${F(r[0])} games are popular. ${cc.n}: `+(cc.coh[mode][i][0]?`${(cR[i]*100).toFixed(1)}% of ${F(cc.coh[mode][i][0])}`:'no games'));b.onmouseleave=hideTip});
PN[g].lg.innerHTML=`<span style="color:#00806E">●</span> all games released then &nbsp; <span style="color:#C2285A">●</span> ${cc.n}`+(game>=0?' &nbsp; ┆ dashed line = this game':'');s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.onmouseenter=()=>{if(Date.now()-last[g]>2400)drawP(g,true)}}
function draw4(anim){GR4.forEach(g=>drawP(g,!!anim));const e=$('#gline4');if(game<0){e.innerHTML='';return}const r=L.rows[game],ci=cohI(),row=D.cohall[mode][ci];
e.innerHTML=`<b>${L.names[game]}</b> came out in ${r[8]}, so it sits in the ${CY[ci]} group (dashed line): ${F(row[0])} games, ${(row[ti+1]/row[0]*100).toFixed(1)}% of them popular under the current rule.`}
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){draw4(true);o.disconnect()}},{threshold:.25}).observe($('#sm'));
/* Ch5 */
const N=D.net,idx={};N.nodes.forEach((n,i)=>idx[n[0]]=i);
const E=N.edges.sort((a,b)=>b[3]-a[3]).slice(0,80),pos=N.nodes.map((n,i)=>({x:450+380*Math.cos(i*2.4),y:230+190*Math.sin(i*2.4),vx:0,vy:0}));
for(let it=0;it<400;it++){pos.forEach((a,i)=>{pos.forEach((b,j)=>{if(i<j){let dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||1,f=5000/(d*d);dx/=d;dy/=d;a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f}})});
E.forEach(([p,q,c,j])=>{const a=pos[idx[p]],b=pos[idx[q]];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,f=(d-90)*.02*(1+j*4);dx/=d;dy/=d;a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f});
pos.forEach(a=>{a.vx+=(450-a.x)*.004;a.vy+=(230-a.y)*.004;a.x=Math.min(860,Math.max(40,a.x+a.vx*.5));a.y=Math.min(440,Math.max(30,a.y+a.vy*.5));a.vx*=.6;a.vy*=.6})}
const ns=$('#net');let nsel=null;const mxN=Math.max(...N.nodes.map(n=>n[1])),mxJ=E[0][3];
function drawNet(){ns.innerHTML='';ns.setAttribute('viewBox','0 0 900 470');const nb=new Set();if(nsel)E.forEach(([p,q])=>{if(p==nsel)nb.add(q);if(q==nsel)nb.add(p)});
E.forEach(([p,q,c,j])=>{const a=pos[idx[p]],b=pos[idx[q]],on=!nsel||p==nsel||q==nsel;el('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:on&&nsel?cs('--ac'):cs('--dot'),'stroke-width':.5+j/mxJ*5,opacity:on?.9:.12},ns)});
N.nodes.forEach(([t,c],i)=>{const on=!nsel||t==nsel||nb.has(t),g=el('g',{tabindex:0,role:'button','aria-label':t,style:'cursor:pointer',opacity:on?1:.25},ns),r=5+Math.sqrt(c/mxN)*18;
el('circle',{cx:pos[i].x,cy:pos[i].y,r,fill:t==nsel?cs('--hi'):nb.has(t)?cs('--ac'):cs('--neg'),opacity:.85},g);el('text',{x:pos[i].x,y:pos[i].y-r-3,'text-anchor':'middle'},g).textContent=t;
if(game>=0&&(L.rows[game][6]>>i&1))el('circle',{cx:pos[i].x,cy:pos[i].y,r:r+5,fill:'none',stroke:cs('--hi'),'stroke-width':3},g);const f=()=>{nsel=t;drawNet();netCap()};g.onclick=f;g.onkeydown=e=>{if(e.key=='Enter'){f()}};g.onmousemove=e=>showTip(e,`${t}: ${F(c)} games`);g.onmouseleave=hideTip})}
function netCap(){const p=$('#npanel');if(nsel){const t=nsel,own=N.nodes[idx[t]][1],ps=N.edges.filter(e=>e[0]==t||e[1]==t).map(e=>[e[0]==t?e[1]:e[0],e[2]]).sort((a,b)=>b[1]-a[1]).slice(0,4);p.innerHTML=`<b>${t}</b> is a tag on ${F(own)} games. Most associated tags (ranked by games carrying both): ${ps.map(x=>`${x[0]} (${F(x[1])})`).join(', ')}.`}
else if(game>=0){const r=L.rows[game],ts=N.nodes.filter((n,i)=>r[6]>>i&1).map(n=>n[0]);p.innerHTML=`<b>${L.names[game]}</b> carries ${ts.length?'these tags (ringed): '+ts.join(', '):'none of the tags shown here'}. Click a tag to see its associated tags.`}
else p.textContent='Click a tag to see which other tags are associated with it.'}
$('#nreset').onclick=()=>{nsel=null;drawNet();netCap()};drawNet();netCap();
upd2();
document.fonts.ready.then(()=>draw());
(()=>{const a=D.chars.filter(c=>c.N>=150).map(c=>[c.n,rate(c)-orate()]).sort((x,y)=>y[1]-x[1]);const o=D.overall.mid[1]/D.N;
($('#concl')||{}).textContent=`At the default threshold (an estimated 75,000 or more owners, counting each owner range at its midpoint), ${(o*100).toFixed(0)}% of games count as popular. The largest advantages belong to ${a.slice(0,3).map(x=>x[0]).join(', ')}; the largest shortfalls to ${a.slice(-3).map(x=>x[0]).join(', ')}. Move the slider in section 2 to see how much that depends on how popularity is defined.`})();

/* One-game pages (body data-game="..."): preselect that game and its traits */
const one=document.body.dataset.game;if(one){g3='Style and theme';sel='Pixel Graphics';Object.assign(S4,{'Genre':'RPG','Gameplay features':'Co-op','Pricing':'$5 to $15','Style and theme':'Pixel Graphics'});setGame(L.names.indexOf(one))}

}).catch(err=>{console.error(err);document.body.insertAdjacentHTML('afterbegin','<p style="padding:1rem;background:#fff;color:#900">Could not load data/data.json. Open the site through a local server (see README), not by double-clicking the file.</p>')});
