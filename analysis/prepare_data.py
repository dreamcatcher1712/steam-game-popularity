import pandas as pd,numpy as np,json
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
U=str(ROOT/'data'/'raw')+'/'
s=pd.read_csv(U+'steam.csv');s=s.fillna({'genres':'','categories':'','steamspy_tags':'','developer':'','publisher':''})
s['yr']=pd.to_datetime(s.release_date).dt.year+(pd.to_datetime(s.release_date).dt.dayofyear/366)
lo=s.owners.str.split('-').str[0].astype(int);hi=s.owners.str.split('-').str[1].astype(int)
s['mid']=(lo+hi)/2;s['lo']=lo
T=[30000,75000,150000,300000,750000,1500000]
snap=s.yr.max();s['age']=(snap-s.yr).clip(lower=.5);TY=[10000,25000,50000,100000,250000,500000]
V={'mid':s.mid,'lo':s.lo,'yr':s.mid/s.age};TT={'mid':T,'lo':T,'yr':TY}
sp=lambda c:s[c].str.split(';')
G,C,TG=sp('genres'),sp('categories'),sp('steamspy_tags')
has=lambda L,v:L.apply(lambda x:v in x)
chars={}
for g in ['Action','Adventure','Casual','Indie','RPG','Simulation','Strategy','Sports','Racing','Early Access','Massively Multiplayer']:chars[g]=('Genre',has(G,g))
for c,l in [('Single-player','Single-player'),('Multi-player','Multi-player'),('Co-op','Co-op'),('Online Multi-Player','Online multiplayer'),('Steam Achievements','Achievements'),('Steam Trading Cards','Trading cards'),('Full controller support','Full controller support'),('Steam Workshop','Workshop mods'),('VR Support','VR support')]:chars[l]=('Gameplay features',has(C,c))
chars['Free']=('Pricing',s.price==0);chars['Under $5']=('Pricing',(s.price>0)&(s.price<5));chars['$5 to $15']=('Pricing',(s.price>=5)&(s.price<=15));chars['Over $15']=('Pricing',s.price>15)
for p,m in [('windows','Windows'),('mac','Mac'),('linux','Linux')]:chars[m+' support']=('Software',s.platforms.str.contains(p))
chars['Free'][0]
gen=set(['Action','Adventure','Casual','Indie','RPG','Simulation','Strategy','Sports','Racing','Early Access','Massively Multiplayer','Free to Play'])
vc=TG.explode().value_counts()
top=[t for t in vc.index if t not in gen and t not in('Singleplayer','Multiplayer')][:22]
top=['Multiplayer']+top
for t in top:chars[t]=('Style and theme',has(TG,t))
cohort=s.yr.astype(int).clip(2012,2019)-2012
pops=lambda m:[(s.mid>=t) for t in T]
def cnt(mask,mode):return [int((mask&(V[mode]>=t)).sum()) for t in TT[mode]]
out={'T':T,'N':len(s),'overall':{m:cnt(pd.Series(True,index=s.index),m) for m in['mid','lo','yr']},'TY':TY,'snap':round(float(snap),3),'chars':[]}
pl=lambda x:x
for n,(g,m) in chars.items():
    d=s[m];tags=d.steamspy_tags.str.split(';').explode().value_counts()
    part=[[k,int(v)] for k,v in tags.items() if k!=n and k not in('Singleplayer',)][:5]
    pos=d.positive_ratings.sum()/max(1,(d.positive_ratings+d.negative_ratings).sum())
    out['chars'].append(dict(n=n,g=g,N=int(m.sum()),p={k:cnt(m,k) for k in['mid','lo','yr']},price=round(float(d.price.median()),2),pos=round(float(pos*100),1),play=int(d.median_playtime.median()),part=part,
      coh={k:[[int((m&(cohort==i)).sum())]+[int((m&(cohort==i)&(V[k]>=t)).sum()) for t in TT[k]] for i in range(8)] for k in V}))
out['cohall']={k:[[int((cohort==i).sum())]+[int(((cohort==i)&(V[k]>=t)).sum()) for t in TT[k]] for i in range(8)] for k in V}
# sensitivity
def adv(mode,k):
    ov=out['overall'][mode][k]/len(s);return pd.Series({c['n']:c['p'][mode][k]/c['N']-ov for c in out['chars']})
base=adv('mid',1)
print('overall%',[round(100*x/len(s),1) for x in out['overall']['mid']],[round(100*x/len(s),1) for x in out['overall']['lo']])
for k in range(6):print('T',T[k],'spearman mid',round(base.corr(adv('mid',k),method='spearman'),2),'lo',round(base.corr(adv('lo',k),method='spearman'),2))
print('wrote docs/data/data.json')
# landscape
bins=sorted(lo.unique());gl=['Action','Adventure','Casual','Indie','RPG','Simulation','Strategy','Sports']
mask=sum(has(G,g).astype(int)*(1<<i) for i,g in enumerate(gl))
rows=[[round(a,4),bins.index(b),round(p,2),int(q),int(r),int(m_)] for a,b,p,q,r,m_ in zip(s.yr,lo,s.price,s.positive_ratings,s.negative_ratings,mask)]
out['land']=dict(rows=rows,names=s.name.tolist(),bins=bins,gl=gl)
# network
nt=top[:0]+list(vc.index[:34]);nt=[t for t in nt if t!='Singleplayer'][:30]
ms={t:has(TG,t) for t in nt};ed=[]
for i,a in enumerate(nt):
  for b in nt[i+1:]:
    c=int((ms[a]&ms[b]).sum())
    if c>0:ed.append([a,b,c,round(c/int((ms[a]|ms[b]).sum()),3)])
ex={}
for t in nt:
    d=s[ms[t]].nlargest(3,'positive_ratings');ex[t]=d.name.tolist()
out['net']=dict(nodes=[[t,int(ms[t].sum())] for t in nt],edges=ed,ex=ex)
Mat=np.column_stack([m.values for g,m in chars.values()]);gcl=[np.nonzero(r)[0].tolist() for r in Mat]
gt=sum(ms[t].values.astype(np.int64)<<i for i,t in enumerate(nt))
for r,x,y in zip(out['land']['rows'],gt,gcl):r+=[int(x),y]
for r,v in zip(out['land']['rows'],pd.to_datetime(s.release_date).dt.year):r.append(int(v))  # exact release year
bi={b:i for i,b in enumerate(bins)};bidx=lo.map(bi)
out['hy']=[[int(((bidx==j)&(V['yr']>=t)).sum()) for j in range(len(bins))] for t in TY]
json.dump(out,open(ROOT/'docs'/'data'/'data.json','w'),separators=(",",":"),default=int)
print(len(json.dumps(out,default=int))//1000,'KB')
