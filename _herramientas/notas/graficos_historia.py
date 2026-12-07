# Gráfico del ensayo de historia del capitalismo. Uso: python3 graficos_historia.py maddison.csv salida.png
import sys, pandas as pd, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
for f in ['/root/.fonts/Karla[wght].ttf', '/root/.fonts/PlayfairDisplay[wght].ttf']: fm.fontManager.addfont(f)
plt.rcParams.update({'font.family': ['Karla', 'DejaVu Sans'], 'font.size': 9, 'axes.edgecolor': '#bbbbbb', 'xtick.color': '#555', 'ytick.color': '#555', 'axes.spines.top': False, 'axes.spines.right': False})
m = pd.read_csv(sys.argv[1]); m = m[m['GDP per capita'].notna()]
S = [('United Kingdom', 'Reino Unido', '#1F345C', 1500), ('United States', 'Estados Unidos', '#5E7395', 1700), ('China', 'China', '#C08A2E', 1500), ('India', 'India', '#B9A27A', 1600),
     ('Latin America', 'América Latina', '#7FA7A1', 1820), ('South Korea', 'Corea del Sur', '#6E5C88', 1911), ('Costa Rica', 'Costa Rica', '#A8606F', 1920)]
fig, ax = plt.subplots(figsize=(6.6, 3.4), dpi=400)
eras = [(1820, 1914), (1945, 1973)]
for a, b in eras: ax.axvspan(a, b, color='#F1F3F6', lw=0, zorder=0)
for e, n, c, desde in S:
    d = m[(m.Entity == e) & (m.Year >= desde)].sort_values('Year')
    lw = 2.2 if e == 'Costa Rica' else 1.5
    ax.plot(d.Year, d['GDP per capita'], color=c, lw=lw, zorder=3)
    yl = {'Costa Rica': 14686 * 1.0, 'Latin America': 17500, 'China': 11300, 'South Korea': 31000, 'United Kingdom': 41500}.get(e, d['GDP per capita'].iloc[-1])
    ax.text(2021, yl, n, fontsize=7.2, color=c, va='center')
ax.set_yscale('log'); ax.set_ylim(500, 80000); ax.set_xlim(1500, 2045)
ax.set_yticks([500, 1000, 2000, 5000, 10000, 20000, 50000]); ax.set_yticklabels(['500', '1 000', '2 000', '5 000', '10 000', '20 000', '50 000'])
ax.set_xticks([1500, 1600, 1700, 1800, 1900, 2000]); ax.spines['bottom'].set_bounds(1500, 2018)
ax.set_ylabel('PIB per cápita (dólares internacionales de 2011, escala log.)', fontsize=7.5, color='#444')
plt.tight_layout(); plt.savefig(sys.argv[2]); plt.close(); print('ok')
