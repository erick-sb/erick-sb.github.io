# Gráficos de la nota técnica de balanza de pagos. Uso: python3 graficos_balanza.py ../../datos/7B-datos.xlsx carpeta_salida
import sys, matplotlib, numpy as np, openpyxl
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import FancyBboxPatch
for f in ['/root/.fonts/Karla[wght].ttf', '/root/.fonts/PlayfairDisplay[wght].ttf']: fm.fontManager.addfont(f)
plt.rcParams.update({'font.family': ['Karla', 'DejaVu Sans'], 'font.size': 10, 'axes.edgecolor': '#bbbbbb', 'axes.labelcolor': '#444', 'xtick.color': '#555', 'ytick.color': '#555', 'axes.spines.top': False, 'axes.spines.right': False})
XL, OUT = sys.argv[1], sys.argv[2]
NAVY, MED, GRIS, CLARO, MUYCLARO, VINO, TXT = '#1F345C', '#5E7395', '#8A96AA', '#C8D2E2', '#E8EBF0', '#A8606F', '#3D4650'
wb = openpyxl.load_workbook(XL, data_only=True)
bp = {r[0]: r[1] for r in wb['BalanzaPagos'].iter_rows(min_row=2, values_only=True) if r[0] and isinstance(r[1], (int, float))}
gen = {r[0]: r[1] for r in wb['General'].iter_rows(min_row=2, values_only=True) if r[0]}
tc = [(r[0], r[1]) for r in wb['TipoCambio'].iter_rows(min_row=2, values_only=True) if isinstance(r[0], int) and r[0] >= 2010]
miles = lambda v: f'{v:,.0f}'.replace(',', ' ').replace('-', '−')

# ---------- Gráfico 1: la balanza de Costa Rica en 2025 (entran + / salen −) ----------
fin_neta = -bp['cuenta_financiera']  # positivo = entran capitales netos
ied = bp['ied_pasivos'] - bp['ied_activos']
otros_fin = fin_neta - ied
filas = [('Bienes', bp['bienes'], 'cc'), ('Servicios', bp['servicios'], 'cc'), ('Ingreso primario', bp['ingreso_primario'], 'cc'), ('Ingreso secundario', bp['ingreso_secundario'], 'cc'),
         ('Cuenta corriente (total)', bp['cuenta_corriente'], 'tot'),
         ('Inversión extranjera directa (neta)', ied, 'cf'), ('Otros flujos financieros (netos)', otros_fin, 'cf'), ('Errores, omisiones y cuenta de capital', bp['errores_omisiones'] + bp['cuenta_capital'], 'cf'),
         ('Dólares guardados en las reservas', -bp['activos_reserva'], 'res')]
fig, ax = plt.subplots(figsize=(6.6, 3.5), dpi=400)
y = np.arange(len(filas))[::-1]
for k, (n, v, t) in enumerate(filas):
    c = {'cc': MED, 'tot': NAVY, 'cf': GRIS, 'res': VINO}[t]
    ax.barh(y[k], v, color=c, height=0.62)
    ax.text(v + (180 if v >= 0 else -180), y[k], miles(v), va='center', ha='left' if v >= 0 else 'right', fontsize=7.4, color='#444')
ax.axvline(0, color='#999', lw=0.8)
ax.set_yticks(y); ax.set_yticklabels([f[0] for f in filas], fontsize=7.8)
for lab, (n, v, t) in zip(ax.get_yticklabels(), filas):
    if t == 'tot': lab.set_fontweight('bold')
ax.axhline(y[4] - 0.5, color='#ddd', lw=0.8, ls='--'); ax.axhline(y[7] - 0.5, color='#ddd', lw=0.8, ls='--')
ax.set_xlim(-12500, 12500); ax.tick_params(axis='y', length=0); ax.tick_params(axis='x', labelsize=7.5)
ax.xaxis.set_major_formatter(matplotlib.ticker.FuncFormatter(lambda v, p: miles(v)))
ax.text(-12300, len(filas) - 0.35, '← salen dólares', fontsize=7.4, color='#777'); ax.text(12300, len(filas) - 0.35, 'entran dólares →', fontsize=7.4, color='#777', ha='right')
ax.spines['left'].set_visible(False)
plt.tight_layout(pad=0.3); plt.savefig(OUT + '/g1.png'); plt.close()

# ---------- Gráfico 2: tipo de cambio ----------
fig, ax = plt.subplots(figsize=(6.4, 2.7), dpi=400)
xs = [a for a, _ in tc]; ys = [v for _, v in tc]
ax.plot(xs, ys, color=NAVY, lw=2, marker='o', ms=3.5, label='Promedio anual')
ax.scatter([2022.55], [gen['tc_max_2022']], color=VINO, s=22, zorder=5, label='Valor de un día')
ax.annotate(f'Máximo de 2022: ₡{gen["tc_max_2022"]:.0f}', xy=(2022.55, gen['tc_max_2022']), xytext=(2017.2, 690), fontsize=7.6, color=VINO, arrowprops=dict(arrowstyle='-', color=VINO, lw=0.7))
ax.scatter([2026.87], [gen['tc_reciente']], color=VINO, s=22, zorder=5)
ax.annotate(f'{gen["tc_reciente_fecha"]}: ₡{gen["tc_reciente"]:.0f}', xy=(2026.87, gen['tc_reciente']), xytext=(2020.3, 452), fontsize=7.6, color=VINO, arrowprops=dict(arrowstyle='-', color=VINO, lw=0.7))
ax.set_xlim(2009.5, 2027.4); ax.set_ylim(420, 720)
ax.set_ylabel('Colones por dólar', fontsize=8.3); ax.tick_params(labelsize=7.8); ax.grid(axis='y', color='#eee', lw=0.6)
ax.set_xticks(range(2010, 2027, 2))
ax.legend(loc='upper left', fontsize=7.4, frameon=False)
plt.tight_layout(pad=0.3); plt.savefig(OUT + '/g2.png'); plt.close()

# ---------- Gráfico 3: el mercado de dólares ----------
fig, ax = plt.subplots(figsize=(6.6, 1.62), dpi=400)
ax.set_xlim(0, 100); ax.set_ylim(0, 25); ax.axis('off')
def caja(x, w, tit, items, c, tc):
    ax.add_patch(FancyBboxPatch((x, 0.8), w, 23.4, boxstyle='round,pad=0.4,rounding_size=1.6', fc=c, ec='none'))
    ax.text(x + w / 2, 21.4, tit, ha='center', va='center', fontsize=8.6, weight='bold', color=tc)
    for k, it in enumerate(items):
        ax.text(x + 2.2, 17.2 - k * 3.6, '•  ' + it, ha='left', va='center', fontsize=7.4, color=TXT)
caja(1, 35, 'Traen dólares (oferta)', ['Exportaciones de bienes', 'Turismo y servicios que se venden afuera', 'Remesas que llegan', 'Inversión extranjera directa', 'Préstamos y bonos colocados afuera'], MUYCLARO, NAVY)
caja(64, 35, 'Se llevan dólares (demanda)', ['Importaciones de bienes', 'Servicios que se compran afuera', 'Utilidades e intereses que salen', 'Inversiones de residentes en el exterior', 'Pagos de deuda externa'], MUYCLARO, NAVY)
ax.add_patch(FancyBboxPatch((41.5, 8.6), 17, 9.6, boxstyle='round,pad=0.4,rounding_size=1.6', fc=NAVY, ec='none'))
ax.text(50, 14.6, 'Mercado de dólares', ha='center', fontsize=8, color='white')
ax.text(50, 10.6, 'tipo de cambio', ha='center', fontsize=7.2, color=CLARO)
ax.annotate('', xy=(41.3, 13.4), xytext=(36.8, 13.4), arrowprops=dict(arrowstyle='-|>', color=GRIS, lw=1.2))
ax.annotate('', xy=(63.2, 13.4), xytext=(58.9, 13.4), arrowprops=dict(arrowstyle='<|-', color=GRIS, lw=1.2))
for k, l in enumerate(['El Banco Central compra', 'o vende para moderar', 'los vaivenes (reservas)']): ax.text(50, 5.6 - k * 2.5, l, ha='center', va='center', fontsize=6.3, color='#666')
plt.tight_layout(pad=0.1); plt.savefig(OUT + '/g3.png'); plt.close()
print('ok', round(ied), round(otros_fin))
