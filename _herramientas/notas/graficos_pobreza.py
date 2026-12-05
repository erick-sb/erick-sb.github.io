# Gráficos de la nota técnica de pobreza. Uso: python3 graficos_pobreza.py datos.json carpeta_salida
import json, sys, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import FancyBboxPatch
for f in ['/root/.fonts/Karla[wght].ttf', '/root/.fonts/PlayfairDisplay[wght].ttf']: fm.fontManager.addfont(f)
plt.rcParams.update({'font.family': ['Karla', 'DejaVu Sans'], 'font.size': 10, 'axes.edgecolor': '#bbbbbb', 'axes.labelcolor': '#444', 'xtick.color': '#555', 'ytick.color': '#555', 'axes.spines.top': False, 'axes.spines.right': False})
D = json.load(open(sys.argv[1])); OUT = sys.argv[2]
VINO, VINO_C, MOR, NAVY, GRIS, TXT = '#A8606F', '#E7C9CF', '#6E5C88', '#5E7395', '#E2E5E9', '#3D4650'
FONDO = '#F2F6F7'  # mismo fondo del recuadro de la nota
plt.rcParams['axes.facecolor'] = FONDO
mil = lambda v: f'{v:,.0f}'.replace(',', ' ')

# ---------- Gráfico 1: la recta del ingreso per cápita ----------
fig, axs = plt.subplots(2, 1, figsize=(6.4, 3.0), dpi=200, sharex=True)
fams = {'Urbana': [('Araya Solís', 160000)], 'Rural': [('Calderón Chinchilla', 70000)]}
xmax = 190000
for ax, (zona, lpe, lp) in zip(axs, [('Urbana', D['lpe_u'], D['lp_u']), ('Rural', D['lpe_r'], D['lp_r'])]):
    ax.barh(0, lpe, color=VINO, height=0.5); ax.barh(0, lp - lpe, left=lpe, color=VINO_C, height=0.5); ax.barh(0, xmax - lp, left=lp, color=GRIS, height=0.5)
    for x, et in [(lpe, 'LPE ₡' + mil(lpe)), (lp, 'LP ₡' + mil(lp))]:
        ax.plot([x, x], [-0.32, 0.32], color='#333', lw=1); ax.text(x, -0.42, et, ha='center', va='top', fontsize=8, color='#333')
    ax.text(lpe / 2, 0, 'Pobreza\nextrema', ha='center', va='center', fontsize=7.5, color='white', linespacing=1.0)
    ax.text((lpe + lp) / 2, 0, 'Pobreza\nno extrema', ha='center', va='center', fontsize=7.5, color='#6B2E3B', linespacing=1.0)
    for nom, y in fams[zona]:
        ax.plot(y, 0.42, marker='v', color=MOR, ms=7); ax.text(y, 0.62, nom + ' (₡' + mil(y) + ')', ha='center', fontsize=8, color=MOR)
    ax.text(lp + (xmax - lp) / 2 + (8000 if zona == 'Urbana' else 0), 0, 'Fuera de la pobreza', ha='center', va='center', fontsize=7.5, color='#555') if zona == 'Rural' else None
    ax.set_ylim(-0.95, 0.95); ax.set_yticks([0]); ax.set_yticklabels([zona], fontsize=9); ax.tick_params(axis='y', length=0)
    for s in ['left', 'bottom']: ax.spines[s].set_visible(False)
    ax.set_xticks([])
axs[0].text(185000, 0, 'Fuera de la pobreza', ha='right', va='center', fontsize=7.5, color='#555')
axs[1].set_xlim(0, xmax); axs[1].set_xlabel('Ingreso per cápita del hogar (colones al mes)', fontsize=8.5, labelpad=14)
plt.tight_layout(h_pad=0.3); plt.savefig(OUT + '/g1.png', facecolor=FONDO); plt.close()

# ---------- Gráfico 2: el cartón de privaciones de cada familia ----------
DIM = [('Educación', ['No asistencia', 'Rezago educativo', 'Sin bachillerato', 'Capital humano']),
       ('Vivienda', ['Techo o piso', 'Paredes', 'Hacinamiento', 'Sin internet']),
       ('Salud', ['Sin seguro', 'Sin agua', 'Sin excretas', 'Sin basura']),
       ('Trabajo', ['Desempleo largo', 'Derechos laborales', 'Indep. informal']),
       ('Protección social', ['Sin cuido', 'Mayores sin pensión', 'Discapacidad', 'Oblig. familiares'])]
PESO = lambda dim, ind: (6.67 if ind != 'Derechos laborales' else 3.33 * 2) if dim == 'Trabajo' else 5.0
FAM = [('Familia Araya Solís', {'Rezago educativo', 'Sin bachillerato', 'Sin seguro', 'Indep. informal'}),
       ('Familia Calderón Chinchilla', {'No asistencia', 'Techo o piso', 'Sin seguro', 'Indep. informal', 'Mayores sin pensión'})]
fig, axs = plt.subplots(1, 2, figsize=(6.6, 3.15), dpi=200)
for ax, (nom, marc) in zip(axs, FAM):
    ax.set_xlim(0, 5); ax.set_ylim(-1.55, 5.0); ax.axis('off')
    ax.text(2.5, 4.78, nom, ha='center', fontsize=10, color='#222', family='Playfair Display')
    tot = 0
    for c, (dim, inds) in enumerate(DIM):
        ax.text(c + 0.5, 4.25, dim if dim != 'Protección social' else 'Protección', ha='center', fontsize=6.6, color=MOR, weight='bold')
        for r, ind in enumerate(inds):
            on = ind in marc; tot += PESO(dim, ind) if on else 0
            ax.add_patch(FancyBboxPatch((c + 0.05, 3.15 - r * 0.95), 0.9, 0.82, boxstyle='round,pad=0,rounding_size=0.06', fc=VINO if on else '#F3F4F6', ec='none'))
            ax.text(c + 0.5, 3.56 - r * 0.95, ind.replace(' ', '\n', 1) if len(ind) > 11 else ind, ha='center', va='center', fontsize=5.6, color='white' if on else '#8A8F96', linespacing=1.0)
    # barra del puntaje
    ax.add_patch(FancyBboxPatch((0.05, -0.75), 4.9, 0.3, boxstyle='round,pad=0,rounding_size=0.05', fc='#FFFFFF', ec='none'))
    ax.add_patch(FancyBboxPatch((0.05, -0.75), 4.9 * tot / 40, 0.3, boxstyle='round,pad=0,rounding_size=0.05', fc=VINO, ec='none'))
    ax.plot([0.05 + 4.9 * 0.5] * 2, [-0.92, -0.28], color='#333', lw=1, ls=(0, (3, 2)))
    ax.text(0.05 + 4.9 * 0.5, -0.2, 'umbral 20%', ha='center', fontsize=6.5, color='#333')
    ax.text(2.5, -1.35, f'Puntaje {tot:.2f}%: en pobreza multidimensional', ha='center', fontsize=8, color='#6B2E3B', weight='bold')
plt.tight_layout(w_pad=1.2); plt.savefig(OUT + '/g2.png', facecolor=FONDO); plt.close()
print('ok')
