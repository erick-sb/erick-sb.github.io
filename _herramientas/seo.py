"""Ajustes para buscadores en todas las páginas del sitio (idempotente).
- <html lang="es">
- <meta name="description"> (se genera del primer párrafo si falta o está vacía)
- <link rel="canonical">
- sitemap.xml y robots.txt
Uso: python3 _herramientas/seo.py   (build.py e indice.py lo llaman al final)
"""
import glob, html, os, re, subprocess

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITIO = 'https://erick-sb.github.io/'
EXCLUIR = {'OLD-index.html'}
FIJAS = {
    'index.html': ('Erick Sequeira Benavides · Economía, UCR',
                   'Sitio de Erick Sequeira Benavides, profesor de economía de la Universidad de Costa Rica: materiales de los cursos EC1100 (Introducción a la Economía) y XE0156, con simuladores, ejercicios y datos de Costa Rica.'),
    'EC1100.html': (None, 'Curso EC1100 Introducción a la Economía (UCR): 29 temas de microeconomía y macroeconomía con simuladores interactivos, ejercicios y datos actualizados de Costa Rica.'),
    'XE0156.html': (None, 'Curso XE0156 de la Universidad de Costa Rica: temas de economía con simuladores, ejercicios, resúmenes y datos actualizados de Costa Rica.'),
}


def texto(s):
    s = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', s, flags=re.S)
    s = re.sub(r'\\\(|\\\)|\\\[|\\\]', '', s)
    s = re.sub(r'<[^>]+>', ' ', s)
    return re.sub(r'\s+', ' ', html.unescape(s)).strip()


def resumen(doc):
    cuerpo = doc.split('id="colorlib-work"', 1)[-1] if 'id="colorlib-work"' in doc else doc
    for p in re.findall(r'<p\b[^>]*>(.*?)</p>', cuerpo, flags=re.S):
        t = texto(p)
        if len(t) >= 90 and '{' not in t:
            if len(t) > 158:
                t = t[:155].rsplit(' ', 1)[0].rstrip(',;:') + '…'
            return t
    return ''


def atributo(t):
    return html.escape(t, quote=True)


def procesar(nombre):
    ruta = os.path.join(RAIZ, nombre)
    doc = open(ruta, encoding='utf-8').read()
    orig = doc
    doc = re.sub(r'<html(?![^>]*\blang=)([^>]*)>', r'<html lang="es"\1>', doc, count=1)
    titulo, desc = FIJAS.get(nombre, (None, None))
    if titulo:
        doc = re.sub(r'(<title>[^<]*</title>\s*)+', '<title>' + html.escape(titulo) + '</title>\n\t', doc, count=1)
    m = re.search(r'<meta name="description" content="([^"]*)"\s*/?>', doc)
    if desc is None:
        desc = m.group(1) if (m and m.group(1).strip()) else resumen(doc)
    etiqueta = '<meta name="description" content="' + atributo(html.unescape(desc)) + '" />'
    if m:
        doc = doc.replace(m.group(0), etiqueta, 1)
    else:
        doc = re.sub(r'(</title>)', r'\1\n\t' + etiqueta.replace('\\', '\\\\'), doc, count=1)
    url = SITIO if nombre == 'index.html' else SITIO + nombre
    can = '<link rel="canonical" href="' + url + '" />'
    if 'rel="canonical"' in doc:
        doc = re.sub(r'<link rel="canonical"[^>]*>', can, doc, count=1)
    else:
        doc = doc.replace(etiqueta, etiqueta + '\n\t' + can, 1)
    if doc != orig:
        open(ruta, 'w', encoding='utf-8').write(doc)
    return url


def fecha(nombre):
    try:
        f = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', nombre], cwd=RAIZ, capture_output=True, text=True).stdout.strip()
        return f or None
    except Exception:
        return None


def main():
    paginas = sorted(os.path.basename(p) for p in glob.glob(os.path.join(RAIZ, '*.html')) if os.path.basename(p) not in EXCLUIR)
    urls = []
    for n in paginas:
        urls.append((procesar(n), fecha(n), n))
    # La página vieja no debe aparecer en buscadores
    viejo = os.path.join(RAIZ, 'OLD-index.html')
    if os.path.exists(viejo):
        d = open(viejo, encoding='utf-8').read()
        if 'name="robots"' not in d:
            d = d.replace('<head>', '<head>\n\t<meta name="robots" content="noindex" />', 1)
            open(viejo, 'w', encoding='utf-8').write(d)
    prio = lambda n: '1.0' if n == 'index.html' else ('0.9' if n in ('EC1100.html', 'XE0156.html') else '0.7')
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u, f, n in urls:
        xml.append('  <url><loc>' + u + '</loc>' + ('<lastmod>' + f + '</lastmod>' if f else '') + '<priority>' + prio(n) + '</priority></url>')
    xml.append('</urlset>')
    open(os.path.join(RAIZ, 'sitemap.xml'), 'w', encoding='utf-8').write('\n'.join(xml) + '\n')
    open(os.path.join(RAIZ, 'robots.txt'), 'w', encoding='utf-8').write('User-agent: *\nAllow: /\n\nSitemap: ' + SITIO + 'sitemap.xml\n')
    print('seo:', len(urls), 'páginas')


if __name__ == '__main__':
    main()
