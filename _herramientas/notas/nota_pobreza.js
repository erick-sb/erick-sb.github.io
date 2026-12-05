// Nota técnica: Medición de la pobreza en Costa Rica
// Uso: node nota_pobreza.js datos.json g1.png g2.png salida.docx
const fs = require('fs');
const E = require('./estilo.js');
const { d, C, t, parrafo, seccion, subtitulo, vinetas, ecuacion, figura, tabla, recuadro, pregunta, referencias } = E;
const [, , rutaDatos, g1, g2, salida] = process.argv;
const D = JSON.parse(fs.readFileSync(rutaDatos, 'utf8'));
const n = (v, k = 0) => v.toFixed(k).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const col = v => '₡' + n(v);
const b = s => t(s, { bold: true });
const i = s => t(s, { italics: true });
const fn = k => new d.FootnoteReferenceRun(k);

// ---------- Cuadros ----------
function cuadro(titulo, tablaObj, fuente) {
  return [new d.Paragraph({ keepNext: true, spacing: { before: 200, after: 80 }, children: [t(titulo, { size: 20, bold: true, color: C.navy })] }),
    tablaObj, new d.Paragraph({ spacing: { before: 60, after: 200 }, children: [t(fuente, { size: 16, color: C.gris })] })];
}
// Cuadro de indicadores del IPM (definiciones del INEC)
const IND = [
  ['Educación', [
    ['No asistencia a la educación formal', 'Al menos una persona de 5 a 17 años no asiste a la educación formal, o asiste a educación abierta.', '5.00'],
    ['Rezago educativo', 'Al menos una persona de 7 a 19 años asiste a la educación formal con dos o más años de rezago.', '5.00'],
    ['Sin logro de bachillerato', 'Al menos una persona de 18 a 24 años no tiene bachillerato de secundaria (académica o técnica) o no asiste a la educación formal.', '5.00'],
    ['Bajo desarrollo de capital humano', 'Ninguna persona cumple con: tener de 25 a 46 años y bachillerato de secundaria, o tener de 47 a 64 años y noveno año (en ambos casos vale también alguna certificación de educación no formal).', '5.00']]],
  ['Vivienda y uso de internet', [
    ['Mal estado del techo o el piso', 'El techo o el piso de la vivienda están en mal estado.', '5.00'],
    ['Mal estado de las paredes exteriores', 'Las paredes exteriores de la vivienda están en mal estado.', '5.00'],
    ['Hacinamiento', ['Viviendas de menos de 30 m² con dos o más residentes, de 30 a 40 m² con tres o más, o de 41 a 60 m² con siete o más.', 5], '5.00'],
    ['Sin uso de internet', ['Ninguna persona de 5 años o más usó internet en los últimos tres meses.', 6], '5.00']]],
  ['Salud', [
    ['Sin seguro de salud', ['Al menos una persona de 18 años o más no tiene seguro de salud, público o privado.', 7], '5.00'],
    ['Sin servicio de agua', 'No hay tubería de agua dentro de la vivienda, o el agua viene de pozo, río, quebrada, naciente, lluvia u otra fuente que no sea acueducto.', '5.00'],
    ['Sin eliminación de excretas', 'No hay servicio sanitario exclusivo del hogar, o el sistema es de hueco, pozo negro, letrina u otro distinto del alcantarillado o el tanque séptico.', '5.00'],
    ['Sin eliminación de basura', ['La basura se bota en un hueco, se entierra, se quema o se tira a un lote baldío, río, quebrada o mar.', 8], '5.00']]],
  ['Trabajo', [
    ['Desempleo de larga duración o personas desalentadas', 'Al menos una persona de 15 años o más lleva más de 12 meses buscando trabajo, o está fuera de la fuerza de trabajo por desaliento.', '6.67'],
    ['Incumplimiento de salario mínimo', 'Al menos una persona asalariada del sector privado gana, en su empleo principal, menos del salario mínimo por hora (trabajador no calificado genérico).', '3.33'],
    ['Incumplimiento de otros derechos laborales', 'A al menos una persona asalariada del sector privado se le incumplen dos o más garantías: aguinaldo, vacaciones pagadas, seguro de riesgos del trabajo, aporte patronal a la pensión o pago de horas extra.', '3.33'],
    ['Empleo independiente informal', 'Al menos una persona que mantiene económicamente al hogar trabaja por cuenta propia en una actividad informal: no inscrita en ninguna instancia pública y sin registros contables formales.', '6.67']]],
  ['Protección social', [
    ['Primera infancia sin cuido', 'Al menos un niño de 0 a 4 años no asiste a CEN-CINAI, Red de Cuido, materno o prekínder, y no hay en el hogar una persona adulta fuera de la fuerza de trabajo que pueda cuidarlo.', '5.00'],
    ['Personas adultas mayores sin pensión', 'Ninguna persona adulta mayor recibe pensión (contributiva nacional o extranjera, del régimen no contributivo o alimentaria).', '5.00'],
    ['Personas con discapacidad sin transferencias', ['Al menos una persona con discapacidad no está ocupada y no recibe ninguna transferencia monetaria, del Estado o pensión alimentaria.', 9], '5.00'],
    ['Fuera de la fuerza de trabajo por obligaciones familiares', 'Al menos una persona de 15 a 74 años está fuera de la fuerza de trabajo por obligaciones familiares, y hay más de dos dependientes por cada persona en la fuerza de trabajo.', '5.00']]]];
function cuadroIPM() {
  const W = [2450, 5400, 950], fino = { style: d.BorderStyle.SINGLE, size: 2, color: 'E3E3E3' }, linea = { style: d.BorderStyle.SINGLE, size: 6, color: C.navy }, nada = { style: d.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const celda = (j, kids, o = {}) => new d.TableCell({ width: { size: o.span ? 8800 : W[j], type: d.WidthType.DXA }, borders: { top: nada, bottom: o.b || fino, left: nada, right: nada }, margins: { top: 50, bottom: 50, left: 80, right: 80 },
    children: kids, ...(o.span ? { columnSpan: o.span } : {}), ...(o.sh ? { shading: { type: d.ShadingType.CLEAR, fill: o.sh, color: 'auto' } } : {}) });
  const P = (runs, al) => new d.Paragraph({ alignment: al || d.AlignmentType.LEFT, spacing: { line: 250 }, children: runs });
  const rows = [new d.TableRow({ tableHeader: true, children: [
    celda(0, [P([t('Indicador', { size: 17, bold: true, color: C.navy })])], { b: linea }),
    celda(1, [P([t('El hogar está privado si…', { size: 17, bold: true, color: C.navy })])], { b: linea }),
    celda(2, [P([t('Peso (%)', { size: 17, bold: true, color: C.navy })], d.AlignmentType.RIGHT)], { b: linea })] })];
  IND.forEach(([dim, ind]) => {
    rows.push(new d.TableRow({ cantSplit: true, children: [celda(0, [new d.Paragraph({ keepNext: true, children: [t(dim.toUpperCase(), { size: 15, bold: true, color: C.mor, characterSpacing: 20 }), t('   20%', { size: 15, color: C.gris })] })], { span: 3, sh: 'F4F2F7', b: nada })] }));
    ind.forEach(([a, x, w]) => {
      const def = Array.isArray(x) ? [t(x[0], { size: 17 }), fn(x[1])] : [t(x, { size: 17 })];
      rows.push(new d.TableRow({ cantSplit: true, children: [celda(0, [P([t(a, { size: 17, bold: true, color: '2E3A46' })])]), celda(1, [P(def)]), celda(2, [P([t(w, { size: 17 })], d.AlignmentType.RIGHT)])] }));
    });
  });
  return cuadro('Cuadro 2. Indicadores del Índice de Pobreza Multidimensional', new d.Table({ width: { size: 8800, type: d.WidthType.DXA }, columnWidths: W, alignment: d.AlignmentType.CENTER, rows }),
    'Fuente: elaboración propia con base en INEC (2015) e INEC (2026). En trabajo, el incumplimiento de derechos laborales pesa 6.67% en total, dividido en dos indicadores de 3.33%.');
}

const orsh_u = D.lp_u / D.lpe_u, orsh_r = D.lp_r / D.lpe_r;
const pctIPMtambienLP = D.cruce.n_ambos / D.hog_ipm * 100, pctLPtambienIPM = D.cruce.n_ambos / D.hog_pob * 100;
const sub = s => t(s, { size: 15, subScript: true });

const cuerpo = [
  parrafo('La pobreza puede entenderse de distintas maneras, y cada una lleva a una forma diferente de medirla. Desde una mirada, estar en condición de pobreza significa no tener ingresos suficientes para comprar lo básico; desde otra, no poder ejercer derechos como estudiar, tener un techo digno, estar asegurado o trabajar en condiciones justas. La forma de medir no es un detalle técnico: define qué hogares se consideran en condición de pobreza y, por lo tanto, hacia dónde se dirigen las políticas públicas.'),
  parrafo('Se habla aquí de hogares en condición de pobreza, y no de hogares pobres, a propósito: la pobreza es una situación en la que se encuentra un hogar, no un rasgo de las personas que lo forman.'),
  parrafo('En Costa Rica, el Instituto Nacional de Estadística y Censos (INEC) usa dos métodos, ambos con datos de la Encuesta Nacional de Hogares (ENAHO), que se levanta cada julio: el método de línea de pobreza, que mira el ingreso, y el Índice de Pobreza Multidimensional (IPM), que mira privaciones concretas. Esta nota explica cómo se construye cada uno, qué muestran los datos de ' + D.anio + ' y por qué no identifican exactamente a los mismos hogares.'),

  seccion('01', 'Dos maneras de medir'),
  parrafo(['El método de línea de pobreza es un método ', b('indirecto'), ': no observa si el hogar come bien o tiene vivienda, sino si su ingreso alcanza para pagarlo. El IPM es un método ', b('directo'), ': observa las carencias mismas, como un niño que no asiste a la escuela, una vivienda con el techo en mal estado o un adulto sin seguro de salud, sin importar cuánto ingreso tenga el hogar.']),
  parrafo('Las dos miradas se complementan. El ingreso cambia rápido, con el empleo o la inflación, y por eso la línea de pobreza reacciona pronto a una crisis. Las privaciones del IPM cambian más despacio y dependen mucho de los servicios públicos: educación, salud, agua, seguridad social. Un hogar puede tener ingresos por encima de la línea y aun así vivir con carencias graves, o al revés.'),

  seccion('02', 'El método de línea de pobreza'),
  parrafo('La idea es comparar el ingreso de cada hogar con el costo de una canasta de bienes y servicios que se considera el mínimo para vivir. Esa canasta tiene dos partes: una alimentaria y otra no alimentaria. Su costo se calcula por separado para la zona urbana y la rural, porque los hábitos de consumo y los precios son distintos.'),
  subtitulo('La Canasta Básica Alimentaria y la línea de pobreza extrema'),
  parrafo(['La Canasta Básica Alimentaria (CBA) se construye a partir de los hábitos de consumo de los hogares, registrados en la Encuesta Nacional de Ingresos y Gastos (ENIGH) de 2004. Se eligen los alimentos más comunes', fn(1), ' y se fijan las cantidades necesarias para cubrir los requerimientos mínimos de energía. Su costo, la suma de cada cantidad por su precio, es la ', b('línea de pobreza extrema'), ' (LPE): el ingreso mínimo por persona para comer lo indispensable.']),
  subtitulo('La canasta no alimentaria y el coeficiente de Orshansky'),
  parrafo('Definir una canasta no alimentaria es mucho más difícil: ¿cuánto necesita una persona, como mínimo, para vestirse, educarse, transportarse o cuidar su salud? Cualquier lista sería arbitraria. Por eso su costo se obtiene de forma indirecta, con un método que propuso Mollie Orshansky en los años sesenta para medir la pobreza en Estados Unidos.'),
  parrafo(['El ', b('coeficiente de Orshansky'), ' (O) es la razón entre el gasto de consumo total y el gasto en alimentos de un grupo de hogares de referencia', fn(2), ': indica cuánto se gasta en total por cada colón que se gasta en comida. La línea de pobreza (LP), que equivale al costo de la Canasta Básica Total, se obtiene multiplicando el costo de la CBA por ese coeficiente:']),
  ecuacion(['LP', { r: ' = ' }, 'CBA', { r: ' × ' }, 'O']),
  parrafo('La diferencia entre la LP y la CBA es el costo implícito de las necesidades no alimentarias. El cuadro 1 muestra las líneas de ' + D.mes_lineas + ' y la razón entre ambas, que en la práctica funciona como el coeficiente: en la zona urbana, por cada colón de comida, la canasta completa cuesta ' + orsh_u.toFixed(2) + ' colones.'),
  ...cuadro('Cuadro 1. Líneas de pobreza por zona, ' + D.mes_lineas + ' (colones por persona al mes)',
    tabla([['Zona', 'Línea de pobreza extrema (CBA)', 'Línea de pobreza (CBT)', 'Razón LP / LPE'],
      ['Urbana', n(D.lpe_u), n(D.lp_u), orsh_u.toFixed(2)], ['Rural', n(D.lpe_r), n(D.lp_r), orsh_r.toFixed(2)]], [2000, 2400, 2400, 2000]),
    'Fuente: INEC, Encuesta Nacional de Hogares ' + D.anio + ', cuadro 4.7.'),
  subtitulo('¿Cuándo está un hogar en condición de pobreza?'),
  parrafo(['Para clasificar un hogar, su ingreso mensual total se divide entre el número de miembros, y ese ', b('ingreso per cápita'), ' se compara con las dos líneas de su zona', fn(3), ':']),
  ...vinetas([
    [b('Pobreza extrema: '), 'el ingreso per cápita es menor o igual a la LPE. El hogar no alcanza a cubrir ni siquiera la alimentación de sus miembros.'],
    [b('Pobreza no extrema: '), 'el ingreso per cápita es mayor que la LPE pero menor o igual que la LP. Alcanza para la comida, pero no para el resto de necesidades básicas.'],
    [b('Fuera de la pobreza: '), 'el ingreso per cápita supera la LP.']]),
  ...recuadro('Ejemplo: dos familias', [
    parrafo(['La familia ', b('Araya Solís'), ' vive en zona urbana, tiene tres miembros y un ingreso total de ₡480 000. Su ingreso per cápita es de ₡160 000, por encima de la LP urbana: ', b('no está en condición de pobreza'), '.']),
    parrafo(['La familia ', b('Calderón Chinchilla'), ' vive en zona rural, tiene cuatro miembros y un ingreso de ₡280 000. Su ingreso per cápita, ₡70 000, supera la LPE rural pero no la LP: está en ', b('pobreza no extrema'), '.']),
    figura(g1, 545, 256, 'Gráfico 1. Clasificación por línea de pobreza, ' + D.mes_lineas, 'Fuente: elaboración propia con las líneas de pobreza del INEC. Las familias son ejemplos hipotéticos.')]),
  subtitulo('Incidencia, brecha y severidad'),
  parrafo(['El indicador más conocido es la ', b('incidencia'), ' (H): el porcentaje de hogares en condición de pobreza, es decir, el número de hogares en pobreza (q) entre el total de hogares (n):']),
  ecuacion(['H', { r: ' = ' }, 'q', { r: ' / ' }, 'n', { r: ' × 100' }]),
  parrafo('Según la ENAHO ' + D.anio + ', el ' + D.pob.toFixed(1) + '% de los hogares estaba en condición de pobreza (' + n(D.hog_pob) + ' hogares) y el ' + D.pobx.toFixed(1) + '% en pobreza extrema (' + n(D.hog_pobx) + ' hogares).'),
  parrafo('La incidencia tiene una limitación: no distingue entre un hogar que está a un colón de la línea y uno que no tiene ingresos. Si un hogar en pobreza ve caer aún más su ingreso, la incidencia no cambia. Por eso el INEC publica otras dos medidas, que toman en cuenta cuán lejos de la línea está cada hogar.'),
  parrafo(['La ', b('brecha de pobreza'), ' mide cuánto le falta en promedio a cada hogar para alcanzar la línea, como porcentaje de ella (a los hogares fuera de la pobreza les falta cero). En ' + D.anio + ' fue de ' + D.brecha.toFixed(1) + '%. Es una medida muy útil para las políticas: indica cuánto costaría, con una focalización perfecta, llevar a todos los hogares hasta la línea. La ', b('severidad'), ' (' + D.severidad.toFixed(1) + '% en ' + D.anio + ') hace lo mismo, pero da más peso a los hogares más alejados de la línea, así que crece si aumenta la desigualdad entre los hogares en pobreza.', fn(4)]),
  subtitulo('Cómo se actualizan las líneas'),
  parrafo('La composición de las canastas se mantiene fija desde la ENIGH de 2004, pero su costo se actualiza cada mes con el Índice de Precios al Consumidor (IPC): la CBA con los precios de los alimentos que la componen, y la parte no alimentaria con el índice de precios no alimentarios. Por eso las líneas pueden bajar cuando bajan los precios, como ocurrió en ' + D.anio + ', y la pobreza puede mantenerse estable aunque caigan los ingresos.'),

  seccion('03', 'El Índice de Pobreza Multidimensional'),
  parrafo(['El INEC publica el IPM desde 2015, con una serie que arranca en 2010. Se basa en la metodología de Sabina Alkire y James Foster, de la Universidad de Oxford, adaptada por el INEC junto con instituciones del sector social. En lugar de preguntar cuánto ingreso tiene un hogar, pregunta qué le falta. Las carencias se agrupan en cinco ', b('dimensiones'), ' del desarrollo humano, cada una medida con cuatro ', b('indicadores'), ' (tres en el caso de trabajo, uno de ellos dividido en dos).']),
  subtitulo('Las cinco dimensiones'),
  parrafo([b('Educación. '), 'La educación hasta undécimo año es gratuita y obligatoria, y es una de las principales vías de movilidad social. Los indicadores siguen el ciclo de vida: la asistencia de niños y adolescentes, el rezago, el logro del bachillerato en los jóvenes y el nivel educativo de los adultos del hogar.']),
  parrafo([b('Vivienda y uso de internet. '), 'Un techo digno da protección y condiciones para el desarrollo de sus habitantes. Se mide el estado físico de la vivienda, el hacinamiento y el uso de internet, que hoy condiciona el acceso a la educación, al empleo y a los servicios públicos.']),
  parrafo([b('Salud. '), 'El seguro de salud tiene amplia cobertura en el país, incluido el aseguramiento por el Estado para la población de menores ingresos. Por eso, además del seguro, la dimensión mide los servicios que determinan las condiciones sanitarias del hogar: agua, eliminación de excretas y de basura.']),
  parrafo([b('Trabajo. '), 'La Constitución y la Declaración Universal de los Derechos Humanos reconocen el derecho a un empleo digno. Se miden el desempleo prolongado, el incumplimiento de las garantías laborales y el empleo independiente informal, que deja al hogar sin seguridad social.']),
  parrafo([b('Protección social. '), 'Algunos grupos son más vulnerables y por eso existen políticas focalizadas hacia ellos: la primera infancia, las personas adultas mayores, las personas con discapacidad y quienes no pueden trabajar por obligaciones de cuido.']),
  parrafo('El cuadro 2 resume la definición exacta de cada indicador, es decir, la condición que debe cumplirse para que el hogar se considere privado en él.'),
  ...cuadroIPM(),
  subtitulo('Cómo se construye el índice'),
  parrafo('La metodología de Alkire y Foster tiene cuatro pasos. Su rasgo distintivo es que usa dos umbrales: uno para cada indicador y otro para el hogar en su conjunto.'),
  parrafo([b('1. Identificar las privaciones. '), 'Para cada hogar se revisa, indicador por indicador, si cumple la condición del cuadro 2. Ese es el primer umbral: define si el hogar está privado o no en cada indicador.']),
  parrafo([b('2. Sumar las privaciones con sus pesos. '), 'Desde un enfoque de derechos, ninguna dimensión es más importante que otra, así que cada una pesa 20%, repartido en partes iguales entre sus indicadores: 5% cada uno, salvo en trabajo, donde son tres de 6.67% (y el de derechos laborales se divide en dos de 3.33%). El ', b('puntaje de privaciones'), ' del hogar es la suma de los pesos de los indicadores en los que está privado.', fn(10)]),
  parrafo([b('3. Identificar a los hogares en pobreza. '), 'Un hogar está en pobreza multidimensional si su puntaje es igual o mayor que el segundo umbral: 20%. Equivale a tener cuatro privaciones de 5%, por ejemplo una dimensión completa o una privación en cuatro dimensiones distintas. Una sola carencia, por grave que sea, no basta: se busca identificar a los hogares con varias carencias a la vez.']),
  parrafo([b('4. Calcular las medidas. '), 'La ', b('incidencia'), ' (H) es el porcentaje de hogares en pobreza multidimensional. La ', b('intensidad'), ' (A) es el puntaje promedio de esos hogares: qué tan profundas son sus carencias. El ', b('IPM'), ' propiamente dicho, que Alkire y Foster llaman M', sub('0'), ', es el producto de ambas:']),
  ecuacion(['M', { sub: '0' }, { r: ' = ' }, 'H', { r: ' × ' }, 'A']),
  parrafo(['¿Por qué no basta con la incidencia? Porque, igual que en el método de ingreso, H no cambia si un hogar que ya estaba en pobreza suma una privación más. M', sub('0'), ' sí lo registra, porque aumenta la intensidad. También puede leerse como la proporción de todas las privaciones posibles en el país que efectivamente sufren los hogares en pobreza, y se puede descomponer para saber cuánto aporta cada dimensión o indicador.']),
  ...recuadro('Ejemplo: las mismas dos familias', [
    parrafo('En la familia Araya Solís hay un joven de 19 años que asiste al colegio con tres años de rezago, no tiene bachillerato y no tiene seguro de salud; el jefe de hogar trabaja por cuenta propia en una actividad informal. En la familia Calderón Chinchilla, un adolescente de 15 años no asiste a la educación formal, el techo está en mal estado, el jefe de hogar tiene un empleo independiente informal, hay una persona adulta mayor sin pensión y los adultos no tienen seguro de salud.'),
    figura(g2, 520, 248, 'Gráfico 2. Privaciones de las dos familias en el IPM', 'Fuente: elaboración propia. Cada casilla pesa 5%; en trabajo, 6.67% (derechos laborales agrupa dos indicadores de 3.33%). La barra va de 0% a 40%.'),
    parrafo(['La familia Araya Solís suma 5 + 5 + 5 + 6.67 = 21.67%, y la Calderón Chinchilla, 5 + 5 + 5 + 6.67 + 5 = 26.67%: ambas están en pobreza multidimensional. Lo interesante es que la familia Araya Solís ', b('no está en pobreza por ingreso, pero sí por IPM'), ': su ingreso alcanza para la canasta, pero no le garantiza educación, seguro de salud ni un empleo formal.'])]),
  subtitulo('Costa Rica en ' + D.anio),
  parrafo(['En ' + D.anio + ', la incidencia de la pobreza multidimensional fue de ' + D.H.toFixed(1) + '% de los hogares (' + n(D.hog_ipm) + '), frente a ' + D.H_prev.toFixed(1) + '% el año anterior. La intensidad fue de ' + D.A.toFixed(1) + '%: en promedio, esos hogares tienen entre cinco y seis privaciones. El IPM, ' + (D.H / 100).toFixed(3) + ' × ' + D.A.toFixed(1) + ' ≈ ' + D.M0.toFixed(1) + ', es el más bajo desde que inició la serie en 2010.']),
  parrafo('Las privaciones más frecuentes entre los hogares en pobreza multidimensional son el bajo desarrollo de capital humano (' + D.top[0][1].toFixed(1) + '% de ellos), la falta de seguro de salud (' + D.top[1][1].toFixed(1) + '%) y el mal estado del techo o el piso (' + D.top[2][1].toFixed(1) + '%). El cuadro 3 muestra cuánto aporta cada dimensión al índice: si todas aportaran lo mismo, cada una explicaría el 20%.'),
  ...cuadro('Cuadro 3. Contribución de cada dimensión al IPM, ' + D.anio,
    tabla([['Dimensión', 'Contribución relativa (%)'], ...D.contrib.map(([a, v]) => [a, v.toFixed(1)])], [5800, 3000]),
    'Fuente: INEC, Encuesta Nacional de Hogares ' + D.anio + ', cuadro 4.10.'),

  seccion('04', '¿Miden lo mismo?'),
  parrafo('No. El cuadro 4 cruza los dos métodos para ' + D.anio + '. Solo el ' + D.cruce.ambos.toFixed(1) + '% de los hogares está en pobreza por ambos criterios, mientras que otro ' + (D.cruce.solo_lp + D.cruce.solo_ipm).toFixed(1) + '% lo está por uno solo. En total, uno de cada cinco hogares (' + (100 - D.cruce.ninguno).toFixed(1) + '%) está en condición de pobreza por al menos uno de los dos métodos.'),
  ...cuadro('Cuadro 4. Hogares según condición de pobreza por LP y por IPM, ' + D.anio + ' (%)',
    tabla([['', 'En pobreza por IPM', 'Sin pobreza por IPM'], ['En pobreza por LP', D.cruce.ambos.toFixed(1), D.cruce.solo_lp.toFixed(1)], ['Sin pobreza por LP', D.cruce.solo_ipm.toFixed(1), D.cruce.ninguno.toFixed(1)]], [3400, 2700, 2700]),
    'Fuente: INEC, Encuesta Nacional de Hogares ' + D.anio + ', cuadro 4.12.'),
  parrafo(['De los hogares en pobreza multidimensional, solo el ' + pctIPMtambienLP.toFixed(0) + '% lo está también por ingreso; de los que están en pobreza por ingreso, apenas el ' + pctLPtambienIPM.toFixed(0) + '% lo está por IPM. Más aún, el ingreso per cápita promedio de los hogares en pobreza multidimensional es de ' + col(D.ypc_ipm) + ' al mes, ', b('por encima de la línea de pobreza urbana'), ': como la familia Araya Solís, muchos tienen ingresos suficientes según la canasta, pero carencias que el ingreso no resuelve.']),
  parrafo('Por eso sirven para cosas distintas: la línea de pobreza orienta las transferencias y refleja rápido los cambios en el empleo y los precios; el IPM señala qué carencias atender y en qué instituciones, como cuido, aseguramiento, vivienda o fiscalización laboral. Ninguna sustituye a la otra.'),

  seccion('05', 'Para practicar', true),
  ...pregunta(1, 'Un hogar de cuatro personas tiene un ingreso total de ₡450 000 al mes. Con las líneas del cuadro 1, ¿en qué condición de pobreza está si vive en zona urbana? ¿Y si vive en zona rural?',
    'El ingreso per cápita es ₡450 000 / 4 = ₡112 500. En zona urbana está entre la LPE (' + col(D.lpe_u) + ') y la LP (' + col(D.lp_u) + '): pobreza no extrema. En zona rural supera la LP (' + col(D.lp_r) + '): está fuera de la pobreza. El mismo ingreso lleva a conclusiones distintas porque las canastas son distintas.'),
  ...pregunta(2, 'Un hogar está privado en hacinamiento, sin uso de internet y sin servicio de agua. ¿Cuál es su puntaje? ¿Está en pobreza multidimensional? Si además se le incumple el salario mínimo a uno de sus miembros, ¿cambia su condición?',
    'Suma 5 + 5 + 5 = 15%, por debajo del umbral: no está en pobreza multidimensional. El incumplimiento del salario mínimo pesa 3.33%, así que el puntaje sube a 18.33% y sigue por debajo. Con una privación más de 5%, por ejemplo una persona con discapacidad sin transferencias, llegaría a 23.33% y sí lo estaría.'),
  ...pregunta(3, 'Un hogar que ya está en pobreza multidimensional pasa de tener cinco a seis privaciones. ¿Qué ocurre con la incidencia (H), la intensidad (A) y el IPM?',
    'La incidencia no cambia, porque el hogar ya se contaba en pobreza. La intensidad aumenta, porque sube el puntaje promedio de esos hogares, y por lo tanto también aumenta el IPM.'),

  ...referencias([
    ['Alkire, S. y Foster, J. (2011). ', 'Counting and multidimensional poverty measurement. Journal of Public Economics, 95(7-8), 476-487.'],
    ['Foster, J., Greer, J. y Thorbecke, E. (1984). ', 'A class of decomposable poverty measures. Econometrica, 52(3), 761-766.'],
    ['INEC (2013). ', 'Actualización de los parámetros de la metodología para la medición de la pobreza con la Encuesta Nacional de Hogares. San José: INEC.'],
    ['INEC (2015). ', 'Índice de Pobreza Multidimensional (IPM): metodología. San José: INEC.'],
    ['INEC (2026). ', 'Encuesta Nacional de Hogares, julio 2026: resultados generales. San José: INEC.'],
    ['Orshansky, M. (1965). ', 'Counting the poor: another look at the poverty profile. Social Security Bulletin, 28(1), 3-29.']]),
];

const notas = {
  1: 'Se incluyen los alimentos que reporta al menos el 10% de los hogares y que, además, representan al menos el 0.5% de las calorías consumidas o el 0.5% del gasto en alimentos.',
  2: 'El gasto de consumo total incluye alimentos, vivienda, vestido, salud, educación, artículos del hogar, transporte, comunicaciones, recreación, cuidado personal y otros gastos.',
  3: 'La comparación debe hacerse por persona porque los hogares tienen tamaños distintos y la canasta es la que necesita una persona. El INEC considera en condición de pobreza al hogar cuyo ingreso per cápita es menor o igual que la línea.',
  4: 'Las tres medidas pertenecen a la familia de índices de Foster, Greer y Thorbecke (1984): Pα = (1/n) Σ [(z − yᵢ)/z]^α, donde la suma incluye solo a los hogares en pobreza, z es la línea y yᵢ el ingreso per cápita del hogar i. Con α = 0 se obtiene la incidencia, con α = 1 la brecha y con α = 2 la severidad.',
  5: 'Las personas que viven solas no se consideran en hacinamiento, sin importar el tamaño de la vivienda.',
  6: 'Los hogares formados solo por personas de 65 años o más no se consideran privados en este indicador.',
  7: 'Las personas menores de 18 años no se consideran, porque tienen cobertura del seguro social por ley.',
  8: 'En la zona rural, enterrar la basura no se considera privación.',
  9: 'Para las personas menores de 12 años se consideran las transferencias monetarias que recibe el hogar.',
  10: 'Formalmente, si gᵢⱼ vale 1 cuando el hogar i está privado en el indicador j (y 0 si no) y wⱼ es el peso de ese indicador, el puntaje del hogar es cᵢ = Σⱼ wⱼ gᵢⱼ.',
};


d.Packer.toBuffer(E.documento({ titulo: 'Medición de la pobreza en Costa Rica', fecha: D.fecha, cuerpo, notas })).then(buf => { fs.writeFileSync(salida, buf); console.log('ok', salida); });
