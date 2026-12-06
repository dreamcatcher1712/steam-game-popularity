// Loads the prepared data, then builds every chapter of the article.
fetch('data/data.json').then(r=>r.json()).then(D=>{

const $=s=>document.querySelector(s),tip=$('#tip'),F=n=>n.toLocaleString('en-US');
let ti=1,mode='mid',sel=null;
const ov=()=>D.overall[mode][ti],pc=c=>c.p[mode][ti],rate=c=>pc(c)/c.N,orate=()=>ov()/D.N;
const TL=['30,000','75,000','150,000','300,000','750,000','1.5 million'];
const showTip=(e,t)=>{tip.style.display='block';tip.textContent=t;tip.style.left=Math.min(e.clientX+12,innerWidth-270)+'px';tip.style.top=e.clientY+14+'px'},hideTip=()=>tip.style.display='none';
const cs=n=>`var(${n})`,csC=n=>getComputedStyle($('#c1')).getPropertyValue(n).trim();
const NS='http://www.w3.org/2000/svg',el=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)String(a[k]).startsWith("var(")?e.style.setProperty(k,a[k]):e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
/* Ch1 */
const L=D.land,cv=$('#land'),cx=cv.getContext('2d');let W,H,gsel=-1,pick=-1;
const x0=Math.min(...L.rows.map(r=>r[0])),x1=2019.5,nb=L.bins.length;
const jit=i=>((i*2654435761>>>0)%1000)/1000;
const px=r=>34+(r[0]-x0)/(x1-x0)*(W-44),py=(r,i)=>H-24-((r[1]+jit(i))/nb)*(H-34);
function draw(){const d=devicePixelRatio||1;W=cv.clientWidth;H=460;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,W,H);
cx.font='11px sans-serif';cx.fillStyle=csC('--mut');[0,3,5,7,9,11].forEach(b=>{if(b<nb){const y=H-24-(b/nb)*(H-34);cx.fillText(L.bins[b]>=1e6?L.bins[b]/1e6+'M':L.bins[b]/1e3+'k',0,y)}});
for(let y=2000;y<=2019;y+=3)cx.fillText(y,34+(y-x0)/(x1-x0)*(W-44),H-6);
const on=[],off=[];L.rows.forEach((r,i)=>(gsel<0||r[5]>>gsel&1?on:off).push(i));
cx.globalAlpha=gsel<0?.45:.15;cx.fillStyle=csC('--dot');off.forEach(i=>{const r=L.rows[i];cx.fillRect(px(r),py(r,i),2,2)});
cx.globalAlpha=gsel<0?.45:.8;cx.fillStyle=gsel<0?csC('--dot'):csC('--ac');on.forEach(i=>{const r=L.rows[i];cx.fillRect(px(r),py(r,i),2,2)});cx.globalAlpha=1;
if(pick>=0){const r=L.rows[pick];cx.fillStyle=csC('--hi');cx.beginPath();cx.arc(px(r)+1,py(r,pick)+1,6,0,7);cx.fill()}
$('#landnote').textContent=(gsel<0?F(L.rows.length)+' games':F(on.length)+' '+L.gl[gsel]+' games of '+F(L.rows.length))+'. Axis: estimated owners (range lower bound).'}
function near(e){const b=cv.getBoundingClientRect(),mx=e.clientX-b.left,my=e.clientY-b.top;let best=-1,bd=64;L.rows.forEach((r,i)=>{const dx=px(r)-mx,dy=py(r,i)-my,d=dx*dx+dy*dy;if(d<bd&&(gsel<0||r[5]>>gsel&1)){bd=d;best=i}});return best}
cv.onmousemove=e=>{const i=near(e);i>=0?showTip(e,L.names[i]):hideTip()};cv.onmouseleave=hideTip;
cv.onclick=e=>{const i=near(e);if(i<0)return;pick=i;draw();showPop()};
function showPop(){const p=$('#pop');if(pick<0){p.hidden=true;return}const r=L.rows[pick],q=r[3]+r[4],x=Math.min(Math.max(px(r),110),W-110),y=py(r,pick);
p.innerHTML=`<b>${L.names[pick]}</b><br>Released ${Math.floor(r[0])} · ${r[2]?'$'+r[2].toFixed(2):'Free'}<br>${L.gl.filter((g,k)=>r[5]>>k&1).join(', ')||'Other genre'}<br>${q?Math.round(100*r[3]/q)+'% positive ratings':'No ratings'}<br>Owners: ${F(L.bins[r[1]])}+`;p.style.left=x+'px';p.style.top=y+'px';p.className=y<170?'b':'';p.hidden=false}
const gb=$('#gbtn');['All',...L.gl].forEach((g,k)=>{const b=document.createElement('button');b.textContent=g;b.setAttribute('aria-pressed',k==0);b.onclick=()=>{gsel=k-1;pick=-1;showPop();[...gb.children].forEach((c,j)=>c.setAttribute('aria-pressed',j==k));draw()};gb.append(b)});
addEventListener('resize',()=>{draw();showPop()});draw();
/* Ch2 */
const BC=L.bins.map(()=>0);L.rows.forEach(r=>BC[r[1]]++);
const BH=L.bins.map((b,i)=>L.bins[i+1]||2e8),BM=L.bins.map((b,i)=>(b+BH[i])/2);
const fmt=b=>b>=1e6?b/1e6+'M':b>=1e3?b/1e3+'k':''+b,isPop=i=>(mode=='mid'?BM[i]:L.bins[i])>=D.T[ti];
function hist(){const s=$('#hist');s.innerHTML='';const w=560,bw=w/BC.length,mx=Math.sqrt(Math.max(...BC));
BC.forEach((c,i)=>{const bh=Math.sqrt(c)/mx*220,r=el('rect',{x:i*bw+4,y:250-bh,width:bw-8,height:Math.max(bh,1.5),rx:3,fill:isPop(i)?cs('--ac'):cs('--dot')},s);
r.onmousemove=e=>showTip(e,`${fmt(L.bins[i])} to ${fmt(BH[i])} owners: ${F(c)} games`);r.onmouseleave=hideTip;
el('text',{x:i*bw+bw/2,y:268,'text-anchor':'middle',class:'m','font-size':10},s).textContent=fmt(L.bins[i])});
el('text',{x:w/2,y:292,'text-anchor':'middle',class:'m'},s).textContent='Estimated owners (start of range). Taller bar = more games.';
el('rect',{x:w-210,y:2,width:10,height:10,fill:cs('--ac')},s);el('text',{x:w-196,y:11},s).textContent='Popular';el('rect',{x:w-120,y:2,width:10,height:10,fill:cs('--dot')},s);el('text',{x:w-106,y:11},s).textContent='Not popular';s.setAttribute('viewBox','0 0 560 300')}
function upd2(){ti=+$('#thr').value;$('#thrv').textContent=TL[ti];[...$('#mbtn').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==mode));
$('#mnote').textContent=mode=='mid'?'Midpoint: each owner range counts as its middle value.':'Strict: a game counts only if its whole range clears the line.';
$('#cnt').textContent=(orate()*100).toFixed(orate()<.1?1:0)+'%';$('#cnt2').textContent=`of games count as popular (${F(ov())} of ${F(D.N)})`;hist();draw3();draw4()}
$('#thr').oninput=upd2;$('#mbtn').onclick=e=>{if(e.target.dataset.m){mode=e.target.dataset.m;upd2()}};
/* Ch3 */
let g3='Genre';const gt=$('#gtab');['Genre','Gameplay features','Pricing','Style and theme'].forEach(g=>{const b=document.createElement('button');b.textContent=g;b.dataset.g=g;b.onclick=()=>{g3=g;draw3()};gt.append(b)});
function draw3(){[...gt.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.g==g3));const s=$('#rank');s.innerHTML='';const o=orate(),rw=26,w=620;
const all=D.chars.map(c=>rate(c)-o),mx=Math.max(.2,Math.ceil(Math.max(...all.map(Math.abs))*10)/10),xs=v=>w/2+v/mx*(w/2-170)+85;
let rows=D.chars.filter(c=>c.g==g3).sort((a,b)=>rate(b)-rate(a));if(rows.length>12)rows=[...rows.slice(0,8),...rows.slice(-4)];
el('line',{x1:xs(0),x2:xs(0),y1:0,y2:rows.length*rw+4,stroke:cs('--mut'),'stroke-dasharray':'3 3'},s);let y=6;
rows.forEach(c=>{const d=rate(c)-o,r=el('g',{class:'row',tabindex:0,role:'button','aria-label':c.n+' '+(d*100).toFixed(0)+' points'},s);
el('rect',{class:'bg',x:0,y:y-4,width:w,height:rw},r);el('text',{x:0,y:y+11},r).textContent=c.n;
el('line',{x1:xs(0),x2:xs(d),y1:y+7,y2:y+7,stroke:cs('--line'),'stroke-width':2},r);
el('circle',{cx:xs(d),cy:y+7,r:sel==c.n?8:6,fill:d>=0?cs('--ac'):cs('--hi'),stroke:sel==c.n?cs('--ink'):'none','stroke-width':2},r);
el('text',{x:xs(d)+(d>=0?11:-11),y:y+11,'text-anchor':d>=0?'start':'end',class:'m'},r).textContent=(d>0?'+':'')+(d*100).toFixed(0);
const f=()=>{sel=c.n;detail(c);draw3();draw4()};r.onclick=f;r.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();f()}};
r.onmousemove=e=>showTip(e,`${c.n}: ${(rate(c)*100).toFixed(1)}% popular (${F(pc(c))} of ${F(c.N)} games). All games: ${(o*100).toFixed(1)}%.`);r.onmouseleave=hideTip;y+=rw});
el('text',{x:xs(0),y:y+14,'text-anchor':'middle',class:'m'},s).textContent='0 = all games ('+(o*100).toFixed(1)+'% popular). Dots show points above or below.';s.setAttribute('viewBox',`0 0 ${w} ${y+22}`);const cur=sel&&D.chars.find(c=>c.n==sel);if(cur)detail(cur)}
function detail(c){const d=(rate(c)-orate())*100;$('#det').innerHTML=`<b>${c.n}</b>: ${F(pc(c))} of ${F(c.N)} games are popular (${(rate(c)*100).toFixed(1)}%, ${d>0?'+':''}${d.toFixed(1)} points vs all games). Median price ${c.price?'$'+c.price:'free'}, ${c.pos}% positive ratings, median playtime ${(c.play/60).toFixed(1)} hours. Often tagged with ${c.part.map(p=>p[0]).join(', ')}.`}
/* Ch4 */
const CY=['≤2012','2013','2014','2015','2016','2017','2018','2019*'];let hl=null;
const cs4=$('#csel');['Overall',...D.chars.map(c=>c.n)].forEach(n=>{const o=document.createElement('option');o.textContent=o.value=n;cs4.append(o)});cs4.value='Multiplayer';sel=sel||null;cs4.onchange=()=>{sel=cs4.value=='Overall'?null:cs4.value;draw4()};
function draw4(){const s=$('#coh');s.innerHTML='';const c=D.chars.find(c=>c.n==(sel||cs4.value)),n=cs4.value=='Overall'?null:cs4.value;if(sel&&cs4.value!=sel)cs4.value=sel;
const cc=D.chars.find(c=>c.n==cs4.value),oR=D.cohall.map(r=>r[ti+1]/r[0]),cR=cc?cc.coh.map(r=>r[0]?r[ti+1]/r[0]:null):null,mx=Math.max(.1,...oR,...(cR||[]).filter(v=>v!=null))*1.15,w=560,h=300,X=i=>50+i*(w-70)/7,Y=v=>h-30-v/mx*(h-50);
if(hl)el('rect',{x:X(hl[0])-18,y:0,width:X(hl[1])-X(hl[0])+36,height:h-30,fill:cs('--line'),opacity:.6},s);
for(let k=0;k<=4;k++){const v=mx*k/4;el('text',{x:0,y:Y(v)+4,class:'m'},s).textContent=(v*100).toFixed(0)+'%'}
CY.forEach((l,i)=>el('text',{x:X(i),y:h-10,'text-anchor':'middle'},s).textContent=l);
const line=(R,col)=>{const p=R.map((v,i)=>v==null?null:[X(i),Y(v)]).filter(Boolean);el('polyline',{points:p.join(' '),fill:'none',stroke:col,'stroke-width':3},s);p.forEach(q=>el('circle',{cx:q[0],cy:q[1],r:4,fill:col},s))};
line(oR,cs('--mut'));if(cR)line(cR,cs('--hi'));
D.cohall.forEach((r,i)=>{const b=el('rect',{x:X(i)-18,y:0,width:36,height:h-30,fill:'transparent'},s);b.onmouseenter=()=>{hl=[i,i];draw4()}});
el('text',{x:w-4,y:14,'text-anchor':'end'},s).textContent='gray: all games in cohort'+(cR?'; pink: '+cc.n:'');s.setAttribute('viewBox',`0 0 ${w} ${h}`);
$('#cread').innerHTML=!hl?'Hover a year on the chart to see its numbers.':[...Array(hl[1]-hl[0]+1)].map((_,k)=>{const i=hl[0]+k,r=D.cohall[i];return `<b>${CY[i]}</b>: ${F(r[0])} games, ${(oR[i]*100).toFixed(1)}% popular`+(cc&&cc.coh[i][0]?`. ${cc.n}: ${(cR[i]*100).toFixed(1)}% (${F(cc.coh[i][ti+1])} of ${F(cc.coh[i][0])})`:'')}).join('<br>')}

/* Ch5 */
const N=D.net,idx={};N.nodes.forEach((n,i)=>idx[n[0]]=i);
const E=N.edges.sort((a,b)=>b[3]-a[3]).slice(0,80),pos=N.nodes.map((n,i)=>({x:450+380*Math.cos(i*2.4),y:230+190*Math.sin(i*2.4),vx:0,vy:0}));
for(let it=0;it<400;it++){pos.forEach((a,i)=>{pos.forEach((b,j)=>{if(i<j){let dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||1,f=5000/(d*d);dx/=d;dy/=d;a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f}})});
E.forEach(([p,q,c,j])=>{const a=pos[idx[p]],b=pos[idx[q]];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,f=(d-90)*.02*(1+j*4);dx/=d;dy/=d;a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f});
pos.forEach(a=>{a.vx+=(450-a.x)*.004;a.vy+=(230-a.y)*.004;a.x=Math.min(860,Math.max(40,a.x+a.vx*.5));a.y=Math.min(440,Math.max(30,a.y+a.vy*.5));a.vx*=.6;a.vy*=.6})}
const ns=$('#net');let nsel=null;const mxN=Math.max(...N.nodes.map(n=>n[1])),mxJ=E[0][3];
function drawNet(){ns.innerHTML='';ns.setAttribute('viewBox','0 0 900 470');const nb=new Set();if(nsel)E.forEach(([p,q])=>{if(p==nsel)nb.add(q);if(q==nsel)nb.add(p)});
E.forEach(([p,q,c,j])=>{const a=pos[idx[p]],b=pos[idx[q]],on=!nsel||p==nsel||q==nsel;el('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:on&&nsel?cs('--ac'):cs('--line'),'stroke-width':.5+j/mxJ*5,opacity:on?.9:.12},ns)});
N.nodes.forEach(([t,c],i)=>{const on=!nsel||t==nsel||nb.has(t),g=el('g',{tabindex:0,role:'button','aria-label':t,style:'cursor:pointer',opacity:on?1:.25},ns),r=5+Math.sqrt(c/mxN)*18;
el('circle',{cx:pos[i].x,cy:pos[i].y,r,fill:t==nsel?cs('--hi'):nb.has(t)?cs('--ac'):cs('--dot'),opacity:.85},g);el('text',{x:pos[i].x,y:pos[i].y-r-3,'text-anchor':'middle'},g).textContent=t;
const f=()=>{nsel=t;drawNet();netPanel(t)};g.onclick=f;g.onkeydown=e=>{if(e.key=='Enter'){f()}};g.onmousemove=e=>showTip(e,`${t}: ${F(c)} games`);g.onmouseleave=hideTip})}
function netPanel(t){const own=N.nodes[idx[t]][1],ps=N.edges.filter(e=>e[0]==t||e[1]==t).map(e=>[e[0]==t?e[1]:e[0],e[2]]).sort((a,b)=>b[1]-a[1]).slice(0,4);
$('#npanel').innerHTML=`<b>${t}</b> (${F(own)} games) appears most with ${ps.map(p=>`${p[0]} (${F(p[1])})`).join(', ')}.`}
$('#nreset').onclick=()=>{nsel=null;drawNet();$('#npanel').textContent='Click a tag to see what it appears with.'};drawNet();$('#npanel').textContent='Click a tag to see what it appears with.';
upd2();
(()=>{const a=D.chars.filter(c=>c.N>=150).map(c=>[c.n,rate(c)-orate()]).sort((x,y)=>y[1]-x[1]);const o=D.overall.mid[1]/D.N;
$('#concl').textContent=`At the default threshold, ${(o*100).toFixed(0)}% of games count as popular. The largest advantages belong to ${a.slice(0,3).map(x=>x[0]).join(', ')}; the largest shortfalls to ${a.slice(-3).map(x=>x[0]).join(', ')}. Move the slider in chapter 2 to see how much that depends on how popularity is defined.`})();

}).catch(err=>{console.error(err);document.body.insertAdjacentHTML('afterbegin','<p style="padding:1rem;background:#fff;color:#900">Could not load data/data.json. Open the site through a local server (see README), not by double-clicking the file.</p>')});
