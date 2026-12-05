import csv, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
for f in ['/root/.fonts/Karla[wght].ttf','/root/.fonts/PlayfairDisplay[wght].ttf']: fm.fontManager.addfont(f)
plt.rcParams.update({'font.family':'Karla','font.size':10,'axes.edgecolor':'#bbbbbb','axes.labelcolor':'#444','xtick.color':'#555','ytick.color':'#555','axes.spines.top':False,'axes.spines.right':False})
NAVY,VINO,MOR,TURQ,GRIS='#1f345c','#7A1828','#6E5C88','#004350','#c9cdd3'
import openpyxl
wb=openpyxl.load_workbook('/home/claude/erick-sb.github.io/datos/7B-datos.xlsx',data_only=True)
bm=[(r[0],r[1]) for r in wb['BigMac'].iter_rows(min_row=2,values_only=True) if r[0] and isinstance(r[1],(int,float))]
us=[v for n,v in bm if n=='Estados Unidos'][0]
fig,ax=plt.subplots(figsize=(6.3,3.9),dpi=400)
cols=['#A8606F' if n=='Costa Rica' else ('#5E7395' if n=='Estados Unidos' else '#E2E5E9') for n,v in bm]
ax.barh([n for n,v in bm],[v for n,v in bm],color=cols,height=0.62)
for i,(n,v) in enumerate(bm): ax.text(v+0.08,i,f'{v:.2f}',va='center',fontsize=9,color='#8A4A57' if n=='Costa Rica' else '#444')
ax.axvline(us,color='#5E7395',ls=(0,(4,3)),lw=1)
ax.text(us+0.05,len(bm)-0.4,'Estados Unidos',color='#5E7395',fontsize=8)
ax.set_xlabel('Dólares'); ax.set_xlim(0,10.2); ax.tick_params(axis='y',length=0)
ax.spines['left'].set_visible(False)
plt.tight_layout(); plt.savefig('/tmp/bm/out/g1.png'); plt.close()
r=[x for x in csv.DictReader(open('/tmp/bm/raw.csv')) if x['iso_a3']=='CRI']
a={x['date']:x for x in csv.DictReader(open('/tmp/bm/adj.csv')) if x['iso_a3']=='CRI'}
import datetime as dt
d=[dt.date.fromisoformat(x['date']) for x in r]; v=[float(x['USD'])*100 for x in r]
da=[dt.date.fromisoformat(k) for k in sorted(a)]; va=[float(a[k]['USD'])*100 for k in sorted(a)]
fig,ax=plt.subplots(figsize=(6.3,3.4),dpi=400)
ax.bar(d,v,width=120,color=[TURQ if x>=0 else MOR for x in v],alpha=0.85,label='Índice Big Mac')
ax.plot(da,va,color=VINO,lw=1.8,marker='o',ms=3,label='Índice ajustado por PIB per cápita')
ax.axhline(0,color='#555',lw=0.8)
ax.set_ylabel('% frente al dólar'); ax.legend(frameon=False,fontsize=8.5,loc='lower center',bbox_to_anchor=(0.5,1.0),ncol=2)
ax.text(d[-1],v[-1]+2,'+12.5%',ha='center',fontsize=8,color=TURQ); ax.text(da[-1],va[-1]+3,'+38%',ha='center',fontsize=8,color=VINO)
ax.text(dt.date(2004,1,1),-35,'Por debajo de 0: colón subvaluado',fontsize=8,color=MOR)
ax.text(dt.date(2004,1,1),36,'Por encima de 0: colón sobrevaluado',fontsize=8,color=TURQ)
ax.set_ylim(-38,46)
plt.tight_layout(); plt.savefig('/tmp/bm/out/g2.png'); plt.close()
print('ok',len(bm),us)
