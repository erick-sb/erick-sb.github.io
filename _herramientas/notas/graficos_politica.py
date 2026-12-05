# Gráficos de la nota técnica de política monetaria. Uso: python3 graficos_politica.py datos.json carpeta_salida
import json, sys, matplotlib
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
ax.barh(1.62, 2027 - 2018, left=2018, height=0.3, color=NAVY)
ax.text(2022.5, 1.62, 'Metas de inflación', ha='center', va='center', fontsize=7.6, color='white', weight='bold')
ax.text(2017.6, 1.62, 'Régimen monetario', ha='right', va='center', fontsize=7, color=NAVY)
ax.text(1983.6, 1, 'Régimen\ncambiario', ha='right', va='center', fontsize=7, color=NAVY, linespacing=1.1)
for y in [1984, 2006.8, 2015.1, 2018]:
    ax.text(y, 1.27 if y != 2018 else 1.83, {1984: '1984', 2006.8: 'oct. 2006', 2015.1: 'feb. 2015', 2018: '2018'}[y], ha='center', va='bottom', fontsize=7, color='#333')
ax.set_xlim(1975, 2027.5); ax.set_ylim(0.1, 2.0); ax.axis('off')
plt.tight_layout(pad=0.2); plt.savefig(OUT + '/g1.png'); plt.close()

# ---------- Gráfico 2: el corredor de tasas ----------
tpm, fpc, fpd = float(g['tpm_actual']), float(g['facilidad_credito']), float(g['facilidad_deposito'])
fig, ax = plt.subplots(figsize=(6.4, 2.0), dpi=400)
ax.axhspan(fpd, fpc, color=MUYCLARO)
ax.axhline(fpc, color=MED, lw=1.4); ax.axhline(fpd, color=MED, lw=1.4); ax.axhline(tpm, color=NAVY, lw=2.2)
fmt = lambda v: f'{v:.2f}%'
ax.text(0.01, fpc + 0.06, 'Facilidad permanente de crédito (techo): ' + fmt(fpc), transform=ax.get_yaxis_transform(), fontsize=8, color=MED, va='bottom')
ax.text(0.01, tpm + 0.06, 'Tasa de política monetaria: ' + fmt(tpm), transform=ax.get_yaxis_transform(), fontsize=8.5, color=NAVY, va='bottom', weight='bold')
ax.text(0.01, fpd - 0.06, 'Facilidad permanente de depósito (piso): ' + fmt(fpd), transform=ax.get_yaxis_transform(), fontsize=8, color=MED, va='top')
ax.text(0.99, (tpm + fpc) / 2, 'Si a un banco le falta liquidez,\nla pide aquí al BCCR', transform=ax.get_yaxis_transform(), ha='right', va='center', fontsize=7, color='#555', linespacing=1.1)
ax.text(0.99, (tpm + fpd) / 2, 'Si le sobra, la deposita aquí\nen el BCCR', transform=ax.get_yaxis_transform(), ha='right', va='center', fontsize=7, color='#555', linespacing=1.1)
ax.set_ylim(fpd - 0.55, fpc + 0.45); ax.set_xlim(0, 1); ax.axis('off')
plt.tight_layout(pad=0.2); plt.savefig(OUT + '/g2.png'); plt.close()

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
