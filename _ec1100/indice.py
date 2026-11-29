#!/usr/bin/env python3
"""Genera EC1100.html (índice del curso) con el mismo diseño de XE0156.html.
Los temas con página propia enlazan a EC1100-NN.html; los demás, a su PDF.
Uso: python3 _ec1100/indice.py"""
import os, re, json, html

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(RAIZ, '_ec1100')

# (n, título, descripción, pdf, [(texto, url), ...])
TEMAS = [
    (1, 'El problema económico', 'Qué estudia la economía, la escasez, los diez principios y los primeros modelos: el flujo circular y la frontera de posibilidades de producción.', '1-El problema económico.pdf', []),
    (2, 'Elección entre bienes', 'La restricción presupuestaria, las curvas de indiferencia, la tasa marginal de sustitución y los efectos ingreso y sustitución.', '2-Elección entre bienes.pdf', []),
    (3, 'Trabajo y ahorro', 'Las mismas herramientas aplicadas a dos decisiones: cuánto trabajar según el salario y cuánto ahorrar según la tasa de interés.', '3-Trabajo y ahorro.pdf', []),
    (4, 'La demanda', 'La curva de demanda y sus determinantes, y las elasticidades precio, ingreso y cruzada.', '4-La demanda.pdf', []),
    (5, 'Los costos de producción', 'Costos explícitos e implícitos, la función de producción, el producto y el costo marginal, y las economías de escala.', '5-Costos de producción.pdf', []),
    (6, 'Empresas en mercados competitivos', 'Cómo decide una empresa competitiva cuánto producir, cuándo cerrar y cuándo salir del mercado.', '6-Mercados competitivos.pdf', []),
    (7, 'La oferta', 'La curva de oferta, sus determinantes y la elasticidad precio de la oferta.', '7-La oferta.pdf', []),
    (8, 'Oferta y demanda', 'El equilibrio del mercado, los excesos de oferta y demanda y cómo cambia el equilibrio ante distintos eventos.', '8-Mercado.pdf', []),
    (9, 'La eficiencia del mercado', 'La disposición a pagar, los excedentes del consumidor y del productor, y por qué el equilibrio competitivo es eficiente.', '9-La eficiencia del mercado.pdf', []),
    (10, 'Mercado de factores de producción', 'La demanda de trabajo, el equilibrio del mercado laboral, el monopsonio y los precios de la tierra y el capital.', '10-Factores de producción.pdf', []),
    (11, 'Los ingresos y la discriminación', 'Algunos factores que pueden explicar las diferencias salariales.', '11-Ingresos y discriminación.pdf', []),
    (12, 'Poder de mercado', 'El monopolio y dos tipos de competencia imperfecta: el oligopolio y la competencia monopolística.', '12-Poder de mercado.pdf', [('Ejercicio de práctica', 'https://1drv.ms/w/s!Ah9eYw5AXSsliKJXLs8988Xi5Lc4Vw?e=iqapPM')]),
    (13, 'Políticas gubernamentales: controles', 'Precios mínimos y máximos, cuotas e impuestos, y sus efectos sobre los resultados del mercado.', '13-Control de precios.pdf', [('Ejercicio de práctica', 'https://1drv.ms/w/s!Ah9eYw5AXSsliKAGWKBHfUzxqY1MVg?e=8uqvcW')]),
    (14, 'Externalidades', 'Costos y beneficios que no se reflejan en los precios, y las soluciones públicas y privadas para internalizarlos.', '14-Externalidades.pdf', []),
    (15, 'Bienes públicos y recursos comunes', 'La clasificación de los bienes según si son rivales y excluibles, y los problemas que eso genera.', '15-Tipos de bienes (publicos).pdf', []),
    (16, 'Pobreza, desigualdad y Estado de bienestar', 'Causas y formas de medir la pobreza y la desigualdad, y el papel del Estado de bienestar.', '16-Pobreza y desigualdad.pdf', [('Nota técnica', 'https://1drv.ms/b/s!Ah9eYw5AXSsliKNhhJmBDir_2CSDPQ?e=23CkgN'), ('Ejemplo de Gini', 'docs/Curva de Lorenz y coeficiente de Gini.xlsx')]),
    (17, 'Medición del ingreso de una nación', 'Qué es el Producto Interno Bruto, cuáles son sus componentes y cómo se mide.', '17-Medición del ingreso.pdf', []),
    (18, 'Producción y crecimiento', 'Por qué la productividad es clave para el crecimiento económico y qué la determina.', '18-Producción y crecimiento.pdf', []),
    (19, 'Desempleo', 'Cómo se mide el desempleo y por qué siempre hay personas desempleadas.', '19-Desempleo.pdf', []),
    (20, 'Medición del costo de vida', 'Qué es un índice de precios, cómo se calcula y para qué se usa.', '20-Medición del costo de vida.pdf', []),
    (21, 'El sistema monetario', 'Qué es el dinero, sus funciones y tipos, y cómo se crea.', '21-Sistema monetario.pdf', [('¿Puede el bitcoin ser dinero?', 'Blockchain.html')]),
    (22, 'Crecimiento del dinero e inflación', 'Cómo la oferta monetaria afecta la inflación y las tasas de interés.', '22-Dinero e inflación.pdf', []),
    (23, 'Ahorro, inversión y sistema financiero', 'Las principales entidades financieras y el mercado de fondos prestables.', '23-Tasa de interés real.pdf', []),
    (24, 'La demanda y la oferta agregada', 'El modelo de oferta y demanda agregada y sus determinantes.', '24-Oferta y demanda agregada.pdf', []),
    (25, 'Política monetaria y demanda agregada', 'Cómo el Banco Central puede usar la política monetaria para desplazar la demanda agregada.', '25-Política monetaria.pdf', [('Nota técnica', 'https://1drv.ms/b/s!Ah9eYw5AXSsliKNgWh7GaNmpBAoqWg?e=cmzbYB'), ('Ejercicio de práctica', 'https://1drv.ms/w/s!Ah9eYw5AXSsliKJS9wAwvvP3sp8YGw?e=N5wt8T')]),
    (26, 'Política fiscal y demanda agregada', 'Cómo el Gobierno puede usar la política fiscal para desplazar la demanda agregada.', '26-Política fiscal.pdf', []),
    (27, 'Interdependencia y ganancias del comercio', 'Por qué comercian los países y cómo puede mejorar el bienestar.', '28-Ganancias del comercio.pdf', []),
    (28, 'Macroeconomía abierta: conceptos básicos', 'Cómo se relacionan los flujos de bienes y servicios con los flujos de capital.', '29-Macro abierta.pdf', [('Nota sobre el Índice Big Mac', 'https://1drv.ms/b/s!Ah9eYw5AXSsliKNaQUColu-rhvug8g?e=3SAgas')]),
    (29, 'Tasa de interés real y tipo de cambio real', 'Cómo se conecta el mercado de fondos prestables con el mercado de divisas.', '30-Tasa de interés y tipo de cambio real.pdf', []),
]

BLOQUES = [
    ('Parte 1', 'Introducción', [1]),
    ('Parte 2', 'Las decisiones de las familias', [2, 3, 4]),
    ('Parte 3', 'Las decisiones de las empresas', [5, 6, 7]),
    ('Parte 4', 'El mercado', [8, 9, 10, 11]),
    ('Parte 5', 'Fallas de mercado e intervención del Estado', [12, 13, 14, 15, 16]),
    ('Parte 6', 'Medición de la economía y crecimiento', [17, 18, 19, 20]),
    ('Parte 7', 'Dinero, sistema financiero y política económica', [21, 22, 23, 24, 25, 26]),
    ('Parte 8', 'La economía abierta', [27, 28, 29]),
]

T = '\t'


def tarjeta(n, tit, desc, pdf, extras):
    pagina = os.path.exists(os.path.join(SRC, '%02d.html' % n))
    i = T * 11
    if pagina:
        a = '<a class="clase-link" href="EC1100-%02d.html">' % n
        t = html.escape(tit)
    else:
        a = '<a class="clase-link" href="docs/%s" target="_blank">' % pdf
        t = html.escape(tit) + ' ↗'
    out = [i + '<div class="clase-card">', i + T + a,
           i + T * 2 + '<span class="clase-cab"><span class="clase-cod">%d</span><span class="clase-tit">%s</span></span>' % (n, t),
           i + T * 2 + '<span class="clase-desc">%s</span>' % html.escape(desc), i + T + '</a>']
    if extras:
        out.append(i + T + '<div class="clase-extra">' + ''.join('<a class="clase-btn" href="%s" target="_blank">%s ↗</a>' % (u, html.escape(x)) for x, u in extras) + '</div>')
    out.append(i + '</div>')
    return '\n'.join(out)


def bloque(num, tit, tarjetas):
    i = T * 9
    return '\n'.join([i + '<div class="tema-bloque">', i + T + '<div class="tema-cab"><span class="tema-num">%s</span><h3 class="tema-titulo">%s</h3></div>' % (num, tit),
                      i + T + '<div class="clases-grid">', '\n'.join(tarjetas), i + T + '</div>', i + '</div>'])


def main():
    base = open(os.path.join(RAIZ, 'XE0156.html'), encoding='utf-8').read()
    ini = base.index('<div class="tema-bloque">')
    # fin: cierre del último bloque (antes de los cierres de desc/col/work-entry)
    fin = base.index('\t\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t</div>', base.rindex('<div class="tema-bloque">'))
    cab, pie = base[:ini], base[fin:]
    cab = cab.replace('<title>XE0156</title>', '<title>EC1100</title>')
    cab = re.sub(r'<title>[^<]*</title>', '<title>EC1100 · Introducción a la Economía</title>', cab, count=1)
    cab = cab.replace('<h2 class="bold">XE0156</h2>', '<h2 class="bold">EC1100</h2>')
    menu = '\n'.join('\t\t\t\t\t\t\t<li><a href="EC1100-%02d.html">%d. %s</a></li>' % (n, n, html.escape(t)) for n, t, _, _, _ in TEMAS if os.path.exists(os.path.join(SRC, '%02d.html' % n)))
    cab = re.sub(r'(<li><a href="XE0156.html">Contenidos del curso</a></li>)(.*?)(\s*</ul>)', lambda m: '<li><a href="EC1100.html">Contenidos del curso</a></li>\n' + menu + m.group(3), cab, count=1, flags=re.S)
    cab = re.sub(r'<p class="curso-intro">.*?</p>', '<p class="curso-intro">Material del curso EC1100 Introducción a la Economía, del Bachillerato en Economía de la Universidad de Costa Rica. El texto base es Mankiw, <em>Principios de economía</em>. Los temas con página propia incluyen la explicación, gráficos interactivos y ejercicios para practicar; los demás enlazan, por ahora, a su presentación en PDF.</p>', cab, count=1, flags=re.S)
    porn = {t[0]: t for t in TEMAS}
    cuerpo = [bloque(a, b, [tarjeta(*porn[n]) for n in ns]) for a, b, ns in BLOQUES]
    # Repaso: materiales existentes
    rep = [T * 11 + '<div class="clase-card">\n' + T * 12 + '<div class="clase-link">\n' + T * 13 + '<span class="clase-cab"><span class="clase-cod clase-cod-rep">III</span><span class="clase-tit">Tercer parcial</span></span>\n' + T * 13 + '<span class="clase-desc">Práctica y resumen (incompleto) de los temas del tercer examen.</span>\n' + T * 12 + '</div>\n' + T * 12 +
           '<div class="clase-extra"><a class="clase-btn" href="https://drive.google.com/file/d/1sjDmt4sPwzjsu02JNTP6FmUluhvdfSvU/view?usp=sharing" target="_blank" data-visor="Práctica del tercer examen">Práctica ↗</a><a class="clase-btn" href="https://drive.google.com/file/d/1KrRLp0ttgWRPipNz9Crts0-ioBI3bRDu/view?usp=sharing" target="_blank" data-visor="Resumen del tercer examen">Resumen ↗</a></div>\n' + T * 11 + '</div>']
    cuerpo.append(bloque('Repaso', 'Prácticas y resúmenes', rep))
    vids = json.load(open(os.path.join(SRC, 'complementos.json'), encoding='utf-8'))
    comp = []
    for url, tit, fuente in vids:
        comp.append(T * 11 + '<div class="clase-card">\n' + T * 12 + '<a class="clase-link" href="%s" target="_blank">\n' % url + T * 13 + '<span class="clase-cab"><span class="clase-tit">%s ↗</span></span>\n' % html.escape(tit) + T * 13 + '<span class="clase-desc">%s</span>\n' % html.escape(fuente) + T * 12 + '</a>\n' + T * 11 + '</div>')
    cuerpo.append(bloque('Complementos', 'Videos y lecturas recomendadas', comp))
    out = cab + '\n'.join(cuerpo).lstrip('\t') + '\n' + pie
    open(os.path.join(RAIZ, 'EC1100.html'), 'w', encoding='utf-8').write(out)
    print('EC1100.html')


if __name__ == '__main__':
    main()
