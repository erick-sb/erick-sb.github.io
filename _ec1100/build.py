#!/usr/bin/env python3
"""Genera las páginas EC1100-NN.html a partir de los fragmentos _ec1100/NN.html.

Cada fragmento contiene solo el cuerpo del tema (lo que va dentro de <div class="desc">),
más un bloque opcional <script> al final. La carpeta empieza con guion bajo, así que
GitHub Pages no la publica.

Uso:  python3 _ec1100/build.py
"""
import os, re, json, html, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from menu import menu_ec
from indice import TEMAS as TEMAS_IDX

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(RAIZ, '_ec1100')

# número, título, título corto (rótulo vertical), PDF original
TEMAS = [
    (1, 'El problema económico', 'El problema económico', '1-El problema económico.pdf'),
    (2, 'Decisiones de las familias: elección entre bienes', 'Elección entre bienes', '2-Elección entre bienes.pdf'),
    (3, 'Decisiones de las familias: trabajo y ahorro', 'Trabajo y ahorro', '3-Trabajo y ahorro.pdf'),
    (4, 'La demanda y su elasticidad', 'La demanda', '4-La demanda.pdf'),
    (5, 'Los costos de producción', 'Costos de producción', '5-Costos de producción.pdf'),
    (6, 'Las empresas en mercados competitivos', 'Mercados competitivos', '6-Mercados competitivos.pdf'),
    (7, 'La oferta y su elasticidad', 'La oferta', '7-La oferta.pdf'),
    (8, 'Las fuerzas del mercado: oferta y demanda', 'Oferta y demanda', '8-Mercado.pdf'),
    (9, 'La eficiencia del mercado', 'Eficiencia del mercado', '9-La eficiencia del mercado.pdf'),
    (10, 'El mercado de factores de producción', 'Mercado de factores', '10-Factores de producción.pdf'),
    (11, 'Los ingresos y la discriminación', 'Ingresos', '11-Ingresos y discriminación.pdf'),
    (12, 'El poder de mercado', 'Poder de mercado', '12-Poder de mercado.pdf'),
    (13, 'Las decisiones del Estado: controles de precios e impuestos', 'Controles e impuestos', '13-Control de precios.pdf'),
    (14, 'Las externalidades', 'Externalidades', '14-Externalidades.pdf'),
    (15, 'Los bienes públicos y los recursos comunes', 'Bienes públicos', '15-Tipos de bienes (publicos).pdf'),
    (16, 'Pobreza, desigualdad y Estado de bienestar', 'Pobreza y desigualdad', '16-Pobreza y desigualdad.pdf'),
    (17, 'La medición del ingreso de una nación', 'El PIB', '17-Medición del ingreso.pdf'),
    (18, 'Producción y crecimiento', 'Crecimiento', '18-Producción y crecimiento.pdf'),
    (19, 'El desempleo', 'Desempleo', '19-Desempleo.pdf'),
    (20, 'La medición del costo de vida', 'Costo de vida', '20-Medición del costo de vida.pdf'),
    (21, 'El sistema monetario', 'Sistema monetario', '21-Sistema monetario.pdf'),
    (22, 'Crecimiento del dinero e inflación', 'Dinero e inflación', '22-Dinero e inflación.pdf'),
    (23, 'Ahorro, inversión y sistema financiero', 'Sistema financiero', '23-Tasa de interés real.pdf'),
    (24, 'La demanda y la oferta agregada', 'Demanda y oferta agregada', '24-Oferta y demanda agregada.pdf'),
    (25, 'La política monetaria y la demanda agregada', 'Política monetaria', '25-Política monetaria.pdf'),
    (26, 'La política fiscal y la demanda agregada', 'Política fiscal', '26-Política fiscal.pdf'),
    (27, 'Interdependencia y ganancias del comercio', 'Comercio', '28-Ganancias del comercio.pdf'),
    (28, 'Macroeconomía abierta: conceptos básicos', 'Economía abierta', '29-Macro abierta.pdf'),
    (29, 'Tasa de interés real y tipo de cambio real', 'Tipo de cambio real', '30-Tasa de interés y tipo de cambio real.pdf'),
]

CABEZA = '''<!DOCTYPE HTML>
<html>
	<head>
	<meta charset="utf-8">
	<meta http-equiv="X-UA-Compatible" content="IE=edge">
	<title>{n} · {titulo} | EC1100</title>
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<link rel="shortcut icon" href="favicon.ico">
	<link href="https://fonts.googleapis.com/css?family=Karla:400,700" rel="stylesheet">
	<link href="https://fonts.googleapis.com/css?family=Playfair+Display:400,400i,700" rel="stylesheet">
	<link rel="stylesheet" href="css/animate.css">
	<link rel="stylesheet" href="css/icomoon.css">
	<link rel="stylesheet" href="css/bootstrap.css">
	<link rel="stylesheet" href="css/owl.carousel.min.css">
	<link rel="stylesheet" href="css/owl.theme.default.min.css">
	<link rel="stylesheet" href="css/magnific-popup.css">
	<link rel="stylesheet" href="css/style.css?v={css}">
	<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
	<script src="js/modernizr-2.6.2.min.js"></script>
	<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
	<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
	<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" onload="renderMathInElement(document.body, {{ delimiters: [{{ left: '\\\\[', right: '\\\\]', display: true }}, {{ left: '\\\\(', right: '\\\\)', display: false }}], throwOnError: false }});"></script>
{xlsx}	<script src="js/ec1100.js?v={js}"></script>
	</head>
	<body>

	<nav id="colorlib-main-nav" role="navigation">
		<a href="#" class="js-colorlib-nav-toggle colorlib-nav-toggle active"><i></i></a>
		<div class="js-fullheight colorlib-table">
			<div class="colorlib-table-cell js-fullheight">
				<div class="row">
					<div class="col-md-12">
{menu}
					</div>
				</div>
			</div>
		</div>
	</nav>

	<div id="colorlib-page">
		<header>
			<div class="container">
				<div class="row">
					<div class="col-md-12">
						<div class="colorlib-navbar-brand">
							<a class="colorlib-logo" href="index.html"><span>EESB</span></a>
						</div>
						<a href="#" class="js-colorlib-nav-toggle colorlib-nav-toggle"><i></i></a>
					</div>
				</div>
			</div>
		</header>
		<div id="colorlib-work">
			<div class="container">
				<div class="row text-center">
					<h2 class="bold">EC1100</h2>
				</div>
				<div class="row">
					<div class="col-md-12 col-md-offset-0 text-center animate-box intro-heading">
						<h2>{titulo}</h2>
					</div>
				</div>
				<div class="row">
					<div class="col-md-12">
						<div class="rotate">
							<h2 class="heading">{corto}</h2>
						</div>
					</div>
				</div>
				<div class="row">
					<div class="col-md-12">
						<div class="work-entry animate-box">
							<div class="col-md-12">
								<div class="desc ec1100">
'''

PIE = '''
{complementos}						<div class="references-section" style="margin-top: 50px; border-top: 1px solid #eee; padding-top: 20px;">
							<div class="row">
								<div class="col-md-12">
									<h3>Bibliografía</h3>
									<ul class="references-list" style="list-style-type: none; padding-left: 0;">
{biblio}
									</ul>
								</div>
							</div>
							<div class="nav-temas">
								{ant}
								<a href="docs/{pdf}" target="_blank" class="btn btn-primary btn-pdf"><i class="icon-file-pdf"></i> Ver presentación (PDF)</a>
								{sig}
							</div>
						</div>
{script}
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>

	<script src="js/jquery.min.js"></script>
	<script src="js/jquery.easing.1.3.js"></script>
	<script src="js/bootstrap.min.js"></script>
	<script src="js/jquery.waypoints.min.js"></script>
	<script src="js/owl.carousel.min.js"></script>
	<script src="js/jquery.magnific-popup.min.js"></script>
	<script src="js/magnific-popup-options.js"></script>
	<script src="js/main.js"></script>
	<script src="js/ejercicios.js?v=1"></script>

	</body>
</html>
'''

MANKIW = ('Mankiw, N. G. (2017).', 'Principios de economía. Séptima edición. Cengage Learning.')


def leer_version(patron, archivo, defecto):
    try:
        m = re.search(patron, open(os.path.join(RAIZ, archivo), encoding='utf-8').read())
        return m.group(1) if m else defecto
    except OSError:
        return defecto


def main():
    css = leer_version(r'style\.css\?v=(\d+)', 'XE0156.html', '37')
    js = '3'
    titulos = {t[0]: t[1] for t in TEMAS_IDX}
    for i, (n, titulo, corto, pdf) in enumerate(TEMAS):
        ruta = os.path.join(SRC, '%02d.html' % n)
        if not os.path.exists(ruta):
            continue
        cuerpo = open(ruta, encoding='utf-8').read()
        # bibliografía adicional: líneas <!-- biblio: Autor | Obra -->
        refs = [MANKIW] + [tuple(x.split('|', 1)) for x in re.findall(r'<!-- biblio: (.*?) -->', cuerpo)]
        biblio = '\n'.join('\t\t\t\t\t\t\t\t\t\t<li style="margin-bottom: 10px;"><span style="font-weight: bold;">%s</span> <span>%s</span></li>' % (a.strip(), b.strip()) for a, b in refs)
        script = ''
        m = re.search(r'<script>.*</script>\s*$', cuerpo, re.S)
        if m:
            script, cuerpo = m.group(0), cuerpo[:m.start()]
        ant = ('<a href="EC1100-%02d.html" class="btn btn-outline-secondary btn-lg">← Tema anterior</a>' % TEMAS[i - 1][0]) if i > 0 else '<a href="EC1100.html" class="btn btn-outline-secondary btn-lg">← Contenidos</a>'
        sig = ('<a href="EC1100-%02d.html" class="btn btn-outline-secondary btn-lg">Siguiente tema →</a>' % TEMAS[i + 1][0]) if i + 1 < len(TEMAS) and os.path.exists(os.path.join(SRC, '%02d.html' % TEMAS[i + 1][0])) else '<a href="EC1100.html" class="btn btn-outline-secondary btn-lg">Contenidos →</a>'
        vids = [v for v in json.load(open(os.path.join(SRC, 'complementos.json'), encoding='utf-8')) if v['tema'] == n]
        comp = ''
        if vids:
            comp = '\t\t\t\t\t\t<div class="profundizar">\n\t\t\t\t\t\t\t<p class="profundizar-tit">Para profundizar</p>\n\t\t\t\t\t\t\t<ul>\n' + '\n'.join('\t\t\t\t\t\t\t\t<li><a href="%s" target="_blank">%s</a> <span>· %s</span></li>' % (v['url'], html.escape(v['titulo']), html.escape(v['fuente'])) for v in vids) + '\n\t\t\t\t\t\t\t</ul>\n\t\t\t\t\t\t</div>\n'
        pagina = CABEZA.format(xlsx=(('\t<script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>\n' if ('<!-- xlsx -->' in cuerpo or 'data-cr=' in cuerpo) else '') + ('\t<script src="js/ec-datos.js?v=5" defer></script>\n' if 'data-cr=' in cuerpo else '') + ('\t<script src="js/ipm.js?v=4" defer></script>\n' if 'data-ipm' in cuerpo else '') + ('\t<script src="js/historia.js?v=1" defer></script>\n' if 'data-historia' in cuerpo else '') + ('\t<script src="js/finanzas.js?v=2" defer></script>\n' if ('data-bono' in cuerpo or 'data-corrida' in cuerpo or 'data-hipoteca' in cuerpo) else '')), n=n, titulo=titulo, corto=corto, css=css, js=js, menu=menu_ec('EC1100-%02d.html' % n, titulos)) + cuerpo + PIE.format(complementos=comp, biblio=biblio, ant=ant, sig=sig, pdf=pdf, script=script)
        open(os.path.join(RAIZ, 'EC1100-%02d.html' % n), 'w', encoding='utf-8').write(pagina)
        print('EC1100-%02d.html' % n)


if __name__ == '__main__':
    main()
    # Ajustes para buscadores (descripción, idioma, canonical, sitemap)
    import runpy, os
    runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '_herramientas', 'seo.py'), run_name='__main__')
