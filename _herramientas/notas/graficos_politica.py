# Gráficos de la nota técnica de política monetaria. Uso: python3 graficos_politica.py datos.json carpeta_salida
import json, sys, matplotlib, matplotlib.ticker
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
for f in ['/root/.fonts/Karla[wght].ttf', '/root/.fonts/PlayfairDisplay[wght].ttf']: fm.fontManager.addfont(f)
plt.rcParams.update({'font.family': ['Karla', 'DejaVu Sans'], 'font.size': 10, 'axes.edgecolor': '#bbbbbb', 'axes.labelcolor': '#444', 'xtick.color': '#555', 'ytick.color': '#555', 'axes.spines.top': False, 'axes.spines.right': False})
D = json.load(open(sys.argv[1])); OUT = sys.argv[2]; g = D['g']
NAVY, MED, CLARO, MUYCLARO, VINO, TXT = '#1F345C', '#5E7395', '#C8D2E2', '#E8EBF0', '#A8606F', '#3D4650'

# ---------- Gráfico 1: línea de tiempo de los regímenes ----------
fig, ax = plt.subplots(figsize=(6.6, 1.6), dpi=400)
tramos = [(1984, 2006.8, 'Minidevaluaciones', 'Tipo de cambio fijo con\najustes diarios pequeños'),
          (2006.8, 2015.1, 'Bandas cambiarias', 'El tipo de cambio flota\nentre un piso y un techo'),
          (2015.1, 2027, 'Flotación administrada', 'Lo fija el mercado; el BCCR\nmodera las fluctuaciones')]
cols = [MUYCLARO, CLARO, MED]
for (a, b, n, d), c in zip(tramos, cols):
    ax.barh(1, b - a, left=a, height=0.42, color=c, edgecolor='white', lw=1.5)
    ax.text((a + b) / 2, 1, n, ha='center', va='center', fontsize=7.6, color='white' if c == MED else NAVY, weight='bold')
    ax.text((a + b) / 2, 0.72, d, ha='center', va='top', fontsize=6.8, color='#555', linespacing=1.15)
for a, b, n, c, tc in [(1984, 2006.8, 'Ancla cambiaria y agregados monetarios', MUYCLARO, NAVY), (2006.8, 2018, 'Transición', CLARO, NAVY), (2018, 2027, 'Metas de inflación', NAVY, 'white')]:
    ax.barh(1.62, b - a, left=a, height=0.3, color=c, edgecolor='white', lw=1.5)
    ax.text((a + b) / 2, 1.62, n, ha='center', va='center', fontsize=7.2, color=tc, weight='bold')
ax.text(1983.6, 1.62, 'Régimen\nmonetario', ha='right', va='center', fontsize=7, color=NAVY, linespacing=1.1)
ax.text(1983.6, 1, 'Régimen\ncambiario', ha='right', va='center', fontsize=7, color=NAVY, linespacing=1.1)
for y in [1984, 2006.8, 2015.1]:
    ax.text(y, 1.25, {1984: '1984', 2006.8: 'oct. 2006', 2015.1: 'feb. 2015'}[y], ha='center', va='bottom', fontsize=7, color='#333')
ax.text(2018, 1.8, '2018', ha='center', va='bottom', fontsize=7, color='#333')
ax.set_xlim(1975, 2027.5); ax.set_ylim(0.1, 2.0); ax.axis('off')
plt.tight_layout(pad=0.2); plt.savefig(OUT + '/g1.png'); plt.close()

# ---------- Gráfico 2: el corredor de tasas (ilustrativo) ----------
import numpy as np
tpm, fpc, fpd = float(g['tpm_actual']), float(g['facilidad_credito']), float(g['facilidad_deposito'])
arriba, abajo = fpc - tpm, tpm - fpd
dias = np.arange(0, 61); sube = 30; nueva = tpm + 0.5
T = np.where(dias < sube, tpm, nueva)
rng = np.random.default_rng(7); e = rng.normal(0, 0.05, len(dias)); ruido = np.zeros(len(dias))
for k in range(1, len(dias)): ruido[k] = 0.6 * ruido[k - 1] + e[k]
mil = T + np.clip(ruido, -abajo * 0.8, arriba * 0.8)
fig, ax = plt.subplots(figsize=(6.4, 2.7), dpi=400)
ax.fill_between(dias, T - abajo, T + arriba, step='post', color=MUYCLARO, lw=0)
ax.step(dias, T + arriba, where='post', color=MED, lw=1.1); ax.step(dias, T - abajo, where='post', color=MED, lw=1.1)
ax.step(dias, T, where='post', color=NAVY, lw=2)
ax.plot(dias, mil, color=VINO, lw=1.1)
ax.text(1, tpm + arriba + 0.05, 'Techo: facilidad de crédito (TPM + ' + f'{arriba:.2f}'.rstrip('0').rstrip('.') + ')', fontsize=7.5, color=MED, va='bottom')
ax.text(1, tpm - abajo - 0.05, 'Piso: facilidad de depósito (TPM − ' + f'{abajo:.2f}'.rstrip('0').rstrip('.') + ')', fontsize=7.5, color=MED, va='top')
ax.text(sube + 1, nueva + 0.08, 'TPM', fontsize=8, color=NAVY, weight='bold', va='bottom')
ax.text(13, tpm - 0.42, 'Tasa a un día en el MIL', fontsize=7.5, color=VINO)
ax.annotate('El BCCR sube la TPM\ny todo el corredor\nse desplaza', xy=(sube, nueva + arriba), xytext=(40, nueva + arriba + 0.55), fontsize=7.2, color='#444', ha='left', va='center', linespacing=1.1, arrowprops=dict(arrowstyle='-|>', color='#8A96AA', lw=0.9))
ax.set_xlim(0, 60); ax.set_ylim(tpm - abajo - 0.55, nueva + arriba + 0.95)
ax.set_xticks([]); ax.set_xlabel('Días', fontsize=8.5); ax.set_ylabel('Tasa anual (%)', fontsize=8.5)
ax.yaxis.set_major_formatter(matplotlib.ticker.FuncFormatter(lambda v, p: f'{v:.2f}'))
plt.tight_layout(pad=0.4); plt.savefig(OUT + '/g2.png'); plt.close()

# ---------- Gráfico 3: el mecanismo de transmisión ----------
fig, ax = plt.subplots(figsize=(6.6, 2.7), dpi=400); ax.set_xlim(0, 10); ax.set_ylim(0, 4.3); ax.axis('off')
def caja(x, y, w, h, t, fc=MUYCLARO, tc=NAVY, b=False):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0,rounding_size=0.12', fc=fc, ec='none'))
    ax.text(x + w / 2, y + h / 2, t, ha='center', va='center', fontsize=7.6, color=tc, weight='bold' if b else 'normal', linespacing=1.15)
def flecha(x1, y1, x2, y2):
    ax.add_patch(FancyArrowPatch((x1, y1), (x2, y2), arrowstyle='-|>', mutation_scale=9, color='#8A96AA', lw=1, shrinkA=0, shrinkB=0))
caja(0.05, 1.7, 1.45, 0.9, 'Sube la\nTPM', NAVY, 'white', True)
caja(2.0, 1.7, 1.75, 0.9, 'Suben las tasas\nde interés del\nsistema financiero')
canales = ['Consumo: ahorrar rinde\nmás y el crédito\nes más caro', 'Inversión: los proyectos\nfinanciados con\ncrédito se encarecen', 'Tipo de cambio: entran\ncapitales y el colón\ntiende a apreciarse', 'Expectativas: el público\nespera menos\ninflación']
ys = [3.32, 2.27, 1.22, 0.17]
for t_, y in zip(canales, ys):
    caja(4.3, y, 2.25, 0.8, t_, '#F2F4F8', TXT); flecha(3.75, 2.15, 4.3, y + 0.4)
caja(7.1, 1.7, 1.25, 0.9, 'Baja la\ndemanda\nagregada')
caja(8.75, 1.7, 1.2, 0.9, 'Baja la\ninflación', NAVY, 'white', True)
for y in ys[:3]: flecha(6.55, y + 0.4, 7.1, 2.15)
flecha(6.55, ys[3] + 0.4, 8.75, 1.85)
flecha(1.5, 2.15, 2.0, 2.15); flecha(8.35, 2.15, 8.75, 2.15)
plt.tight_layout(pad=0.2); plt.savefig(OUT + '/g3.png'); plt.close()

# ---------- Gráfico 4: TPM e inflación ----------
S = D['serie']; et = [s[0].replace('*', '') + ('*' if '*' in s[0] else '') for s in S]
x = range(len(S))
fig, ax = plt.subplots(figsize=(6.4, 3.0), dpi=400)
ax.axhspan(2, 4, color=MUYCLARO, zorder=0, label='Rango meta (2% a 4%)')
ax.bar([i - 0.18 for i in x], [s[2] for s in S], width=0.36, color=CLARO, label='Inflación (%)', zorder=2)
ax.bar([i + 0.18 for i in x], [s[1] for s in S], width=0.36, color=NAVY, label='TPM al cierre (%)', zorder=2)
for i, s in enumerate(S):
    ax.text(i - 0.18, s[2] + (0.25 if s[2] >= 0 else -0.25), f'{s[2]:.1f}', ha='center', va='bottom' if s[2] >= 0 else 'top', fontsize=6.6, color='#555')
    ax.text(i + 0.18, s[1] + 0.25, f'{s[1]:.2f}'.rstrip('0').rstrip('.'), ha='center', va='bottom', fontsize=6.6, color=NAVY)
ax.axhline(0, color='#999', lw=0.8)
ax.set_xticks(list(x)); ax.set_xticklabels(et); ax.set_ylabel('%')
ax.legend(frameon=False, fontsize=8, loc='upper left', ncol=3); ax.set_ylim(-3, 10.5)
plt.tight_layout(); plt.savefig(OUT + '/g4.png'); plt.close()
print('ok')
