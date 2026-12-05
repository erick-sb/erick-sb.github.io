"""Menú lateral de EC1100 con el mismo diseño que XE0156 (nav-ed), agrupado por partes."""
import html

# (número, título del bloque, temas)
BLOQUES = [
    ('01', 'Introducción', [1]),
    ('02', 'Las decisiones de las familias', [2, 3, 4]),
    ('03', 'Las decisiones de las empresas', [5, 6, 7]),
    ('04', 'El mercado', [8, 9, 10, 11]),
    ('05', 'Fallas de mercado e intervención del Estado', [12, 13, 14, 15, 16]),
    ('06', 'Medición de la economía y crecimiento', [17, 18, 19, 20]),
    ('07', 'Dinero, sistema financiero y política económica', [21, 22, 23, 24, 25, 26]),
    ('08', 'La economía abierta', [27, 28, 29]),
]


def menu_ec(actual, titulos):
    """actual: nombre del archivo de la página (EC1100.html o EC1100-NN.html); titulos: {n: título}."""
    T = '\t' * 6
    L = [T + '<ul class="nav-ed">',
         T + '\t<li class="nav-top"><a href="index.html">Página principal</a></li>',
         T + '\t<li class="nav-top%s"><a href="EC1100.html">Contenidos del curso</a></li>' % (' activo' if actual == 'EC1100.html' else '')]
    for num, tit, ns in BLOQUES:
        L.append(T + '\t<li class="nav-grupo"><span class="nav-num">%s</span><div class="nav-cuerpo"><p class="nav-tema">%s</p>' % (num, html.escape(tit)))
        for n in ns:
            href = 'EC1100-%02d.html' % n
            L.append(T + '\t\t<a href="%s"%s><span class="nav-cod">%d</span>%s</a>' % (href, ' class="activo"' if href == actual else '', n, html.escape(titulos[n])))
        L.append(T + '\t</div></li>')
    L.append(T + '</ul>')
    return '\n'.join(L)
