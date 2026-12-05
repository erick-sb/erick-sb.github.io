"""Genera el menú lateral de XE0156 a partir del índice (XE0156.html). Idempotente.
Uso: python3 _herramientas/menu_xe.py"""
import glob, html, os, re
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
idx = open(os.path.join(RAIZ, 'XE0156.html'), encoding='utf-8').read()
temas = []
for b in re.findall(r'<div class="tema-bloque">(.*?)(?=<div class="tema-bloque|\Z)', idx, re.S):
    num = re.search(r'<span class="tema-num">([^<]*)</span>', b)
    tit = re.search(r'<h3 class="tema-titulo">([^<]*)</h3>', b)
    subs = re.findall(r'href="(XE0156-\w+\.html)".*?<span class="clase-cod">([^<]*)</span><span class="clase-tit">([^<]*)</span>', b, re.S)
    if num and tit and subs:
        temas.append((num.group(1), tit.group(1), subs))

def menu(actual):
    T = '\t' * 6
    L = [T + '<ul class="nav-ed">',
         T + '\t<li class="nav-top"><a href="index.html">Página principal</a></li>',
         T + '\t<li class="nav-top%s"><a href="XE0156.html">Contenidos del curso</a></li>' % (' activo' if actual == 'XE0156.html' else '')]
    for num, tit, subs in temas:
        L.append(T + '\t<li class="nav-grupo"><span class="nav-num">%s</span><div class="nav-cuerpo"><p class="nav-tema">%s</p>' % (num, tit))
        for href, cod, st in subs:
            L.append(T + '\t\t<a href="%s"%s><span class="nav-cod">%s</span>%s</a>' % (href, ' class="activo"' if href == actual else '', cod, st))
        L.append(T + '\t</div></li>')
    L.append(T + '</ul>')
    return '\n'.join(L)

for p in sorted(glob.glob(os.path.join(RAIZ, 'XE0156*.html'))):
    n = os.path.basename(p); s = open(p, encoding='utf-8').read()
    a = s.index('<nav id="colorlib-main-nav"'); b = s.index('</nav>', a)
    nav = s[a:b]
    nav2 = re.sub(r'[ \t]*<ul( class="nav-ed")?>.*?</ul>', lambda m: menu(n), nav, count=1, flags=re.S)
    s = s[:a] + nav2 + s[b:]
    open(p, 'w', encoding='utf-8').write(s)
print('menú:', len(temas), 'temas')
