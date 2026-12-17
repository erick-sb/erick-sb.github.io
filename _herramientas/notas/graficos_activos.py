# Gráficos de la nota técnica de activos financieros. Uso: python3 graficos_activos.py carpeta_salida
import sys, matplotlib, numpy as np
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
for f in ['/root/.fonts/Karla[wght].ttf', '/root/.fonts/PlayfairDisplay[wght].ttf']: fm.fontManager.addfont(f)
plt.rcParams.update({'font.family': ['Karla', 'DejaVu Sans'], 'font.size': 10, 'axes.edgecolor': '#bbbbbb', 'axes.labelcolor': '#444', 'xtick.color': '#555', 'ytick.color': '#555', 'axes.spines.top': False, 'axes.spines.right': False})
OUT = sys.argv[1]
NAVY, MED, GRIS, CLARO, MUYCLARO, TXT = '#1F345C', '#5E7395', '#8A96AA', '#C8D2E2', '#E8EBF0', '#3D4650'

# ---------- Gráfico 1: la cadena de la hipoteca ----------
fig, ax = plt.subplots(figsize=(6.6, 2.35), dpi=400)
ax.set_xlim(0, 100); ax.set_ylim(0, 36); ax.axis('off')
cajas = [(1, 'Familia', 'pide una hipoteca\nque quizá no\npueda pagar', MUYCLARO, NAVY),
         (21, 'Prestamista', 'la otorga y la vende:\nya no le importa\nsi se paga', MUYCLARO, NAVY),
         (41, 'Banco de inversión', 'junta miles de\nhipotecas y las corta\nen títulos', CLARO, NAVY),
         (61, 'Calificadora', 'les pone AAA a los\ntramos que\nconsidera seguros', CLARO, NAVY),
         (81, 'Inversionistas', 'bancos, fondos de\npensiones y\naseguradoras del\nmundo los compran', MED, 'white')]
w, h, y0 = 18, 15.5, 15
for x, tit, sub, c, tc in cajas:
    ax.add_patch(FancyBboxPatch((x, y0), w, h, boxstyle='round,pad=0.4,rounding_size=1.6', fc=c, ec='none'))
    ax.text(x + w / 2, y0 + h - 3.2, tit, ha='center', va='center', fontsize=7.8, weight='bold', color=tc)
    ax.text(x + w / 2, y0 + h - 6.4, sub, ha='center', va='top', fontsize=6.4, color=tc if tc == 'white' else TXT, linespacing=1.2)
for x in [19.6, 39.6, 59.6, 79.6]:
    ax.add_patch(FancyArrowPatch((x, y0 + h / 2), (x + 1.9, y0 + h / 2), arrowstyle='-|>', mutation_scale=9, color=GRIS, lw=1))
# el dinero va en sentido contrario y los pagos de la familia van hasta el final
ax.add_patch(FancyArrowPatch((90, 13.4), (10, 13.4), arrowstyle='-|>', mutation_scale=9, color=NAVY, lw=1, connectionstyle='arc3,rad=0.0'))
ax.text(50, 11.6, 'el dinero de los inversionistas viaja hasta la familia; las cuotas de la familia viajan de vuelta hasta los inversionistas', ha='center', va='top', fontsize=6.3, color=NAVY)
ax.add_patch(FancyBboxPatch((63, 1.2), 34, 6.2, boxstyle='round,pad=0.3,rounding_size=1.2', fc='white', ec=GRIS, lw=0.8, ls='--'))
ax.text(80, 4.3, 'AIG les vende seguros contra el impago\n(credit default swaps) sin reservas para pagarlos', ha='center', va='center', fontsize=6.2, color=TXT, linespacing=1.15)
ax.text(1, 34.6, 'Si la familia deja de pagar, la pérdida aparece al final de la cadena, en otro país y en manos de quien nunca la conoció.', fontsize=6.6, color='#555', style='italic')
plt.tight_layout(pad=0.1); plt.savefig(OUT + '/g1.png'); plt.close()

# ---------- Gráfico 2: precio de un bono según la tasa de mercado ----------
fig, ax = plt.subplots(figsize=(6.4, 3.0), dpi=400)
i = np.linspace(0.02, 0.16, 300); c = 8.0
p1 = (100 + c) / (1 + i)
p10 = sum(c / (1 + i) ** t for t in range(1, 11)) + 100 / (1 + i) ** 10
pinf = c / i
for p, lab, col, lw in [(p1, 'Bono a 1 año', GRIS, 1.6), (p10, 'Bono a 10 años', MED, 1.8), (pinf, 'Bono perpetuo', NAVY, 2.2)]:
    ax.plot(i * 100, p, color=col, lw=lw)
ax.text(15.9, p1[-1] + 3, 'A 1 año', color=GRIS, fontsize=8, ha='right', va='bottom')
ax.text(15.9, p10[-1] + 2.5, 'A 10 años', color=MED, fontsize=8, ha='right', va='bottom')
ax.text(5.1, 200, 'Perpetuo', color=NAVY, fontsize=8, ha='left', va='center', weight='bold')
ax.scatter([8], [100], s=22, color=NAVY, zorder=5)
ax.annotate('Si la tasa de mercado es igual\nal cupón (8%), los tres valen ₡100', xy=(8, 100), xytext=(9.3, 165), fontsize=7.4, color='#444',
            arrowprops=dict(arrowstyle='-', color='#999', lw=0.7))
ax.set_xlim(2, 16); ax.set_ylim(40, 260)
ax.set_xlabel('Tasa de interés de mercado (%)', fontsize=8.5); ax.set_ylabel('Precio del bono (₡)', fontsize=8.5)
ax.tick_params(labelsize=8); ax.grid(axis='y', color='#eee', lw=0.6)
plt.tight_layout(pad=0.3); plt.savefig(OUT + '/g2.png'); plt.close()

# ---------- Gráfico 3: ¿quién le presta al Gobierno Central? ----------
tot = 31.3
datos = [('Fondos de pensiones', 13.97), ('Resto del sector público', 6.58), ('Sistema financiero, no residentes\ny otros', tot - 13.97 - 6.58 - 4.25), ('Organismos y gobiernos\nextranjeros', 4.25)]
fig, ax = plt.subplots(figsize=(6.4, 2.1), dpi=400)
y = np.arange(len(datos))[::-1]
cols = [NAVY, MED, GRIS, CLARO]
for k, (n, v) in enumerate(datos):
    ax.barh(y[k], v / tot * 100, color=cols[k], height=0.62)
    ax.text(v / tot * 100 + 0.8, y[k], f'{v / tot * 100:.0f}%  (₡{v:.1f} billones)', va='center', fontsize=7.6, color='#444')
ax.set_yticks(y); ax.set_yticklabels([d[0] for d in datos], fontsize=7.8)
ax.set_xlim(0, 62); ax.set_xticks([]); ax.spines['bottom'].set_visible(False); ax.spines['left'].set_color('#ddd')
ax.tick_params(axis='y', length=0)
plt.tight_layout(pad=0.3); plt.savefig(OUT + '/g3.png'); plt.close()
print('ok')
