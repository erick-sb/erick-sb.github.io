// Estilo común de las notas técnicas (combina con erick-sb.github.io)
const d = require('docx');
const C = { navy: '1F345C', vino: '7A1828', mor: '6E5C88', gris: '8A8A8A', claro: 'C9C9C9', texto: '3D4650', linea: 'D5D5D5' };
const SERIF = 'Playfair Display', SANS = 'Karla';
const t = (text, o = {}) => new d.TextRun({ text: String(text).replace(/(\d) (?=\d{3}\b)/g, '$1\u00A0'), font: SANS, size: 22, color: C.texto, ...o });
// Une las dos últimas palabras de un párrafo con un espacio duro (evita una palabra sola en la última línea)
function amarrar(partes) {
  const a = (Array.isArray(partes) ? partes : [partes]).slice();
  for (let k = a.length - 1; k >= 0; k--) {
    if (typeof a[k] === 'string') { const s = a[k].replace(/\s+$/, ''); const j = s.lastIndexOf(' '); if (j > 0) { a[k] = s.slice(0, j) + '\u00A0' + s.slice(j + 1); } break; }
    if (a[k] && a[k].__texto) { break; }
  }
  return a;
}
function parrafo(partes, o = {}) {
  const children = amarrar(partes).map(p => typeof p === 'string' ? t(p) : p);
  return new d.Paragraph({ children, widowControl: true, spacing: { after: 140, line: 320 }, alignment: d.AlignmentType.JUSTIFIED, ...o });
}
function seccion(num, titulo, nuevaPagina = false) {
  return new d.Paragraph({ keepNext: true, pageBreakBefore: nuevaPagina, spacing: { before: 320, after: 140 },
    border: { bottom: { style: d.BorderStyle.SINGLE, size: 4, color: C.linea, space: 4 } },
    children: [...(num ? [new d.TextRun({ text: num + '   ', font: SERIF, size: 34, color: C.claro })] : []), new d.TextRun({ text: titulo, font: SERIF, size: 30, color: '222222' })] });
}
function subtitulo(texto) {
  return new d.Paragraph({ keepNext: true, spacing: { before: 200, after: 80 }, children: [new d.TextRun({ text: texto, font: SERIF, size: 24, color: '222222' })] });
}
function vinetas(items) {
  return items.map(it => new d.Paragraph({ numbering: { reference: 'vin', level: 0 }, spacing: { after: 80, line: 300 }, alignment: d.AlignmentType.JUSTIFIED,
    widowControl: true, children: amarrar(it).map(p => typeof p === 'string' ? t(p) : p) }));
}
// Ecuación como texto (se ve igual en Word, LibreOffice y PDF). partes: strings o {sub: '...'} / {sup: '...'} / {r: '...'} (recto)
function ecuacion(partes) {
  const runs = partes.map(p => typeof p === 'string'
    ? new d.TextRun({ text: p, font: SERIF, italics: true, size: 23, color: '222222' })
    : new d.TextRun({ text: p.sub || p.sup || p.r, font: SERIF, italics: !p.r, size: p.r ? 23 : 15, color: '222222', subScript: !!p.sub, superScript: !!p.sup }));
  return new d.Paragraph({ alignment: d.AlignmentType.CENTER, spacing: { before: 140, after: 180 }, children: runs });
}
const mr = s => new d.MathRun(s);
const frac = (n, m) => new d.MathFraction({ numerator: n, denominator: m });
function figura(ruta, ancho, alto, titulo, fuente) {
  const fs = require('fs');
  return [
    new d.Paragraph({ keepNext: true, spacing: { before: 340, after: 80 }, children: [new d.TextRun({ text: titulo, font: SANS, size: 20, bold: true, color: C.navy })] }),
    new d.Paragraph({ keepNext: true, alignment: d.AlignmentType.CENTER, children: [new d.ImageRun({ type: 'png', data: fs.readFileSync(ruta), transformation: { width: ancho, height: alto } })] }),
    new d.Paragraph({ spacing: { before: 40, after: 320 }, children: [new d.TextRun({ text: fuente, font: SANS, size: 16, color: C.gris })] })];
}
function tabla(filas, anchos) {
  const borde = { style: d.BorderStyle.SINGLE, size: 4, color: C.linea }, nada = { style: d.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const total = anchos.reduce((a, b) => a + b, 0);
  return new d.Table({ width: { size: total, type: d.WidthType.DXA }, columnWidths: anchos, alignment: d.AlignmentType.CENTER,
    rows: filas.map((f, i) => new d.TableRow({ children: f.map((c, j) => new d.TableCell({ width: { size: anchos[j], type: d.WidthType.DXA },
      borders: { top: i === 0 ? borde : nada, bottom: borde, left: nada, right: nada }, margins: { top: 70, bottom: 70, left: 100, right: 100 },
      children: [new d.Paragraph({ keepNext: true, alignment: j === 0 ? d.AlignmentType.LEFT : d.AlignmentType.RIGHT,
        children: [new d.TextRun({ text: c, font: SANS, size: 20, bold: i === 0, color: i === 0 ? C.navy : C.texto })] })] })) })) });
}
function resumen(titulo, filas, fuente) {
  const borde = { style: d.BorderStyle.SINGLE, size: 4, color: C.linea }, nada = { style: d.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const fila = (f, k) => new d.TableRow({ children: [
    new d.TableCell({ width: { size: 6200, type: d.WidthType.DXA }, borders: { top: k === 0 ? borde : nada, bottom: borde, left: nada, right: nada }, margins: { top: 90, bottom: 90, left: 60, right: 100 },
      children: [new d.Paragraph({ children: [t(f[0], { size: 21, bold: !!f[3] }), ...(f[2] ? [new d.FootnoteReferenceRun(f[2])] : [])] })] }),
    new d.TableCell({ width: { size: 2600, type: d.WidthType.DXA }, borders: { top: k === 0 ? borde : nada, bottom: borde, left: nada, right: nada }, margins: { top: 90, bottom: 90, left: 100, right: 60 },
      children: [new d.Paragraph({ alignment: d.AlignmentType.RIGHT, children: [t(f[1], { size: 21, bold: !!f[3], color: f[3] ? C.navy : C.texto })] })] })] });
  return [new d.Paragraph({ keepNext: true, spacing: { before: 340, after: 80 }, children: [t(titulo, { size: 20, bold: true, color: C.navy })] }),
    new d.Table({ width: { size: 8800, type: d.WidthType.DXA }, columnWidths: [6200, 2600], alignment: d.AlignmentType.CENTER, rows: filas.map(fila) }),
    new d.Paragraph({ spacing: { before: 60, after: 320 }, children: [t(fuente, { size: 16, color: C.gris })] })];
}

// Recuadro (como los de la página): una celda con fondo suave y borde izquierdo de color
function caja(hijos, o = {}) {
  // hijos: párrafos o grupos (arreglos) de párrafos; cada grupo va en su propia fila para que el recuadro pueda partirse entre páginas
  const nada = { style: d.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const grupos = hijos.map(h => Array.isArray(h) ? h : [h]);
  return new d.Table({ width: { size: 9360, type: d.WidthType.DXA }, columnWidths: [9360], alignment: d.AlignmentType.CENTER,
    rows: grupos.map((g, k) => new d.TableRow({ cantSplit: !!(o.junto || o.filas), children: [new d.TableCell({ width: { size: 9360, type: d.WidthType.DXA },
      borders: { top: nada, bottom: nada, right: nada, left: { style: d.BorderStyle.SINGLE, size: 10, color: o.color || 'D3DCE4' } },
      shading: { type: d.ShadingType.CLEAR, fill: o.fondo || 'F8FAFB', color: 'auto' },
      margins: { top: k === 0 ? (o.junto ? 110 : 140) : 0, bottom: k === grupos.length - 1 ? (o.junto ? 90 : 120) : 0, left: 220, right: 220 }, children: g })] })) });
}
function etiqueta(texto) { return new d.Paragraph({ spacing: { after: 80 }, children: [t(texto.toUpperCase(), { size: 15, bold: true, color: C.navy, characterSpacing: 30 })] }); }
const separa = (pts = 160) => new d.Paragraph({ spacing: { before: 0, after: pts }, children: [] });
function recuadro(titulo, hijos, o = {}) { const h = hijos.slice(); h[0] = [etiqueta(titulo)].concat(h[0]); return [separa(60), caja(h, o), separa(200)]; }
// Pregunta con su respuesta debajo, en gris
function pregunta(num, texto, respuesta) {
  return [caja([[
    new d.Paragraph({ keepNext: true, spacing: { after: 60, line: 290 }, alignment: d.AlignmentType.JUSTIFIED, children: [t(num + '. ', { bold: true, color: C.navy }), ...amarrar([texto]).map(x => t(x))] }),
    new d.Paragraph({ spacing: { line: 276 }, alignment: d.AlignmentType.JUSTIFIED, children: [t('Respuesta. ', { size: 20, bold: true, color: '9A9A9A' }), ...amarrar([respuesta]).map(x => t(x, { size: 20, color: '7F858C' }))] })]],
    { junto: true, fondo: 'F8F8F8', color: 'D2D2D2' }), separa(90)];
}
// Referencias con el mismo formato de sección (sin número)
function referencias(lista, titulo = 'Referencias') {
  return [seccion('', titulo), ...lista.map(([a, r]) => new d.Paragraph({ spacing: { after: 90 }, indent: { left: 360, hanging: 360 }, children: [t(a, { bold: true, size: 19 }), t(r, { size: 19 })] }))];
}
function saltoPagina() { return new d.Paragraph({ children: [new d.PageBreak()] }); }
function documento({ titulo, fecha, cuerpo, notas = {}, etiqueta = 'NOTA TÉCNICA' }) {
  const cab = new d.Header({ children: [new d.Paragraph({ border: { bottom: { style: d.BorderStyle.SINGLE, size: 4, color: C.linea, space: 4 } },
    tabStops: [{ type: d.TabStopType.RIGHT, position: 9360 }],
    children: [new d.TextRun({ text: etiqueta + ' · INTRODUCCIÓN A LA ECONOMÍA', font: SANS, size: 15, color: C.gris, characterSpacing: 30 }),
      new d.TextRun({ text: '\tUNIVERSIDAD DE COSTA RICA', font: SANS, size: 15, color: C.gris, characterSpacing: 30 })] })] });
  const pie = new d.Footer({ children: [new d.Paragraph({ tabStops: [{ type: d.TabStopType.RIGHT, position: 9360 }],
    children: [new d.TextRun({ text: 'Erick Sequeira-Benavides', font: SANS, size: 16, color: C.gris }), new d.TextRun({ children: ['\t', d.PageNumber.CURRENT], font: SANS, size: 16, color: C.gris })] })] });
  const portada = [
    new d.Paragraph({ spacing: { before: 200, after: 120 }, children: [new d.TextRun({ text: titulo, font: SERIF, size: 52, color: '1A1A1A' })] }),
    new d.Paragraph({ spacing: { after: 360 }, border: { bottom: { style: d.BorderStyle.SINGLE, size: 4, color: C.linea, space: 8 } },
      children: [new d.TextRun({ text: 'Erick Sequeira-Benavides', font: SANS, size: 20, bold: true, color: C.mor }),
        new d.TextRun({ text: '  ·  Escuela de Economía, Universidad de Costa Rica  ·  ' + fecha, font: SANS, size: 20, color: C.gris })] })];
  return new d.Document({
    creator: 'Erick Sequeira-Benavides', title: titulo,
    footnotes: Object.fromEntries(Object.entries(notas).map(([k, v]) => [k, { children: [new d.Paragraph({ alignment: d.AlignmentType.JUSTIFIED, children: [t(v, { size: 16 })] })] }])),
    styles: { default: { document: { run: { font: SANS, size: 22, color: C.texto } } } },
    numbering: { config: [{ reference: 'vin', levels: [{ level: 0, format: d.LevelFormat.BULLET, text: '–', alignment: d.AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } }, run: { color: C.mor } } }] },
      { reference: 'num', levels: [{ level: 0, format: d.LevelFormat.DECIMAL, text: '%1.', alignment: d.AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 300 } }, run: { color: C.mor, bold: true } } }] }] },
    sections: [{ properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1300, bottom: 1200, left: 1440, right: 1440 } } },
      headers: { default: cab }, footers: { default: pie }, children: portada.concat(cuerpo) }] });
}
module.exports = { caja, etiqueta, recuadro, pregunta, referencias, d, C, SERIF, SANS, t, amarrar, resumen, saltoPagina, parrafo, seccion, subtitulo, vinetas, ecuacion, mr, frac, figura, tabla, documento };
