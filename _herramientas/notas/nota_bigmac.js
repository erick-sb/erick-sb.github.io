// Nota técnica: Índice Big Mac y paridad de poder adquisitivo
// Uso: node nota_bigmac.js datos.json g1.png g2.png salida.docx
const fs = require('fs');
const E = require('./estilo.js');
const { d, C, t, parrafo, seccion, subtitulo, vinetas, ecuacion, figura, resumen, saltoPagina } = E;
const [, , rutaDatos, g1, g2, salida] = process.argv;
const D = JSON.parse(fs.readFileSync(rutaDatos, 'utf8'));
const n = (v, k = 2) => v.toFixed(k).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const col = v => '₡' + n(v, v % 1 ? 2 : 0);
const b = s => t(s, { bold: true });
const i = s => t(s, { italics: true });
const sobre = D.val > 0;

const cuerpo = [
  parrafo(['En 1986, la revista ', i('The Economist'), ' publicó medio en broma una comparación del precio de la hamburguesa Big Mac de McDonald’s en distintos países. La idea era explicar, de forma sencilla, una de las teorías más antiguas sobre el tipo de cambio: la paridad de poder adquisitivo. Casi cuarenta años después, el ', b('Índice Big Mac'), ' se publica dos veces al año, cubre más de cincuenta economías y se usa en cursos de economía de todo el mundo. Esta nota explica la teoría detrás del índice, cómo se calcula, qué dice hoy sobre el colón y cuáles son sus límites.']),

  seccion('01', 'La ley de un solo precio'),
  parrafo(['Suponga que un mismo bien se vende más barato en un lugar que en otro. Alguien podría comprarlo donde es barato y venderlo donde es caro, y ganar la diferencia. Esa operación se llama ', b('arbitraje'), '. Al hacerlo, aumenta la demanda donde el bien es barato (y su precio sube) y aumenta la oferta donde es caro (y su precio baja), hasta que la diferencia desaparece, salvo por los costos de transporte.']),
  parrafo(['La ', b('ley de un solo precio'), ' dice que, si el arbitraje funciona, un mismo bien debería costar lo mismo en todos los mercados cuando los precios se expresan en la misma moneda.']),

  seccion('02', 'La paridad de poder adquisitivo'),
  parrafo(['La ', b('paridad de poder adquisitivo'), ' (PPA) extiende esa idea a todos los bienes de una economía: una unidad de cualquier moneda debería comprar la misma cantidad de bienes en todos los países.']),
  parrafo(['Para expresarla, considere dos países: el país ', b('doméstico'), ' (por ejemplo, Costa Rica) y el ', b('extranjero'), ' (por ejemplo, Estados Unidos). Sea ', i('P'), ' el precio de un bien en el país doméstico, en su propia moneda (colones); ', i('P*'), ' su precio en el país extranjero, en la moneda de ese país (dólares); y ', i('e'), ' el tipo de cambio nominal, expresado como unidades de moneda doméstica por cada unidad de moneda extranjera (colones por dólar).']),
  parrafo(['Con esa forma de expresar el tipo de cambio, ', b('si e sube, la moneda doméstica se deprecia'), ': hacen falta más colones para comprar un dólar. ', b('Si e baja, la moneda doméstica se aprecia'), ': con menos colones se compra un dólar.', new d.FootnoteReferenceRun(1)]),
  parrafo('La PPA se cumple cuando el bien cuesta lo mismo en ambos países, expresado en la misma moneda:'),
  ecuacion(['P', {r: ' = '}, 'e', {r: ' × '}, 'P*']),
  parrafo('Despejando, el tipo de cambio que hace que se cumpla esa igualdad, el tipo de cambio de PPA, es:'),
  ecuacion(['e', {sub: 'PPA'}, {r: ' = '}, 'P', {r: ' / '}, 'P*']),
  parrafo('Comparar el tipo de cambio de mercado con el de PPA permite decir si la moneda doméstica está sobrevaluada o subvaluada:'),
  ...vinetas([
    [b('Moneda doméstica sobrevaluada: '), 'el tipo de cambio de mercado está por debajo del de PPA. Los bienes del país doméstico resultan caros para los extranjeros, y los importados, baratos para los residentes. Según la teoría, la moneda doméstica tendería a depreciarse (e subiría).'],
    [b('Moneda doméstica subvaluada: '), 'el tipo de cambio de mercado está por encima del de PPA. Los bienes del país doméstico resultan baratos para los extranjeros, y los importados, caros para los residentes. La moneda doméstica tendería a apreciarse (e bajaría).']]),
  subtitulo('La versión relativa'),
  parrafo(['La PPA también tiene una versión ', b('relativa'), ', que en lugar de niveles de precios compara sus cambios. Si en un país los precios suben más que en otro, su moneda debería depreciarse aproximadamente en la diferencia:']),
  ecuacion([{r: '%Δ'}, 'e', {r: '  ≈  '}, 'π', {r: ' − '}, 'π*']),
  parrafo(['donde ', i('π'), ' es la inflación del país doméstico (Costa Rica) y ', i('π*'), ' la del extranjero (Estados Unidos). Si la inflación doméstica es mayor, %Δ', i('e'), ' es positivo: el tipo de cambio sube y la moneda doméstica se deprecia. Si es menor, el tipo de cambio baja y la moneda doméstica se aprecia. Por eso los países con inflación muy alta tienden a tener monedas que se deprecian rápidamente.']),

  seccion('03', 'El Índice Big Mac'),
  parrafo(['Medir la PPA con todos los bienes de una economía es complicado: las canastas de consumo son distintas en cada país. La Big Mac ofrece un atajo. Es un producto prácticamente idéntico en más de cien países, con los mismos ingredientes y el mismo proceso de producción, y combina insumos que se comercian entre países (carne, pan, queso) con otros que no (trabajo, alquileres, electricidad). Por eso funciona como una pequeña canasta estandarizada.']),
  parrafo(['El índice compara el precio de la Big Mac en cada país, convertido a dólares con el tipo de cambio de mercado, con su precio en Estados Unidos. Para Costa Rica, en la edición de ' + D.fecha + ', los resultados son los del cuadro 1.']),
  ...resumen('Cuadro 1. Índice Big Mac para Costa Rica, ' + D.fecha, [
    ['Precio de la Big Mac en Costa Rica', col(D.p)],
    ['Precio de la Big Mac en Estados Unidos', '$' + n(D.us)],
    ['Tipo de cambio de mercado', col(D.e), 2],
    ['Precio de la Big Mac en Costa Rica, en dólares', '$' + n(D.usd), 3],
    ['Tipo de cambio de PPA', col(D.ppa), 4],
    [(sobre ? 'Sobrevaluación' : 'Subvaluación') + ' del colón frente al dólar', n(Math.abs(D.val), 1) + '%', 5, true]],
    'Fuente: elaboración propia con datos de The Economist (Big Mac Index).'),
  parrafo(['Una Big Mac costaba $' + n(D.usd) + ' en Costa Rica y $' + n(D.us) + ' en Estados Unidos: era ' + (sobre ? 'más cara' : 'más barata') + ' aquí. Para que costara lo mismo, el tipo de cambio tendría que haber sido de ' + col(D.ppa) + ' por dólar, ' + (sobre ? 'por encima' : 'por debajo') + ' de los ' + col(D.e) + ' del mercado. Según el índice, el colón estaba ', b((sobre ? 'sobrevaluado' : 'subvaluado') + ' en ' + n(Math.abs(D.val), 1) + '%'), ' frente al dólar.']),

  seccion('04', '¿Qué muestra el índice hoy?'),
  parrafo(['El gráfico 1 muestra el precio de la Big Mac en dólares en distintos países. Los que tienen la barra por encima de la línea de Estados Unidos tienen, según el índice, monedas sobrevaluadas frente al dólar; los que están por debajo, monedas subvaluadas. Suiza, con un franco muy fuerte, tiene una de las Big Mac más caras del mundo. En el otro extremo, en India la hamburguesa es muy barata, pero ahí hay un detalle: como gran parte de la población no come carne de res, la versión local se hace con pollo, así que la comparación no es exacta. Japón, por su parte, refleja la fuerte depreciación del yen de los últimos años.']),
  ...figura(g1, 560, 347, 'Gráfico 1. Precio de una Big Mac en dólares, ' + D.fecha, 'Fuente: elaboración propia con datos de The Economist, Big Mac Index (' + D.fecha + ').'),

  seccion('05', 'El colón a lo largo del tiempo'),
  ...figura(g2, 560, 302, 'Gráfico 2. Costa Rica: sobrevaluación o subvaluación del colón frente al dólar según el Índice Big Mac', 'Fuente: elaboración propia con datos de The Economist, Big Mac Index, con el tipo de cambio de mercado que usa la revista. El índice ajustado está disponible para Costa Rica desde 2021.'),
  parrafo(['El índice ha cambiado varias veces de signo. Al final de las minidevaluaciones y en los primeros meses del sistema de bandas (2005-2007), el colón aparecía subvaluado, hasta en 27%. Entre 2008 y mediados de 2014, durante las bandas, pasó a estar levemente sobrevaluado. Desde mediados de 2014, y ya con la flotación administrada a partir de 2015, volvió a mostrarse subvaluado durante casi una década, con una subvaluación de más de 20% entre 2019 y 2022, cuando el tipo de cambio alcanzó su máximo histórico. A partir de 2023 el colón se apreció con fuerza, y en ' + D.fecha + ' el índice pasó a mostrar, por primera vez en más de una década, un colón claramente sobrevaluado.']),
  parrafo(['El episodio también ilustra los límites de la versión relativa de la PPA. Entre julio de 2022 y ' + D.fecha + ', el precio de la Big Mac subió 19% en Costa Rica y 21% en Estados Unidos: casi lo mismo. Según la PPA relativa, el tipo de cambio debería haberse mantenido más o menos estable. En cambio, pasó de ₡678 a ' + col(D.e) + ' por dólar, una caída de un tercio. En el corto y mediano plazo, el tipo de cambio responde mucho más a los flujos de capital, al turismo, a la inversión extranjera y a la política del Banco Central que a la diferencia de inflaciones.']),

  seccion('06', 'Las limitaciones del índice'),
  parrafo('El Índice Big Mac es una herramienta didáctica, no un pronóstico. Hay varias razones por las que los precios de la hamburguesa pueden diferir entre países sin que el tipo de cambio esté "mal":'),
  ...vinetas([
    [b('Bienes no comerciables. '), 'Buena parte del precio de una Big Mac son salarios, alquileres y servicios locales, que no se pueden importar. El arbitraje que sostiene la ley de un solo precio no funciona con ellos.'],
    [b('Impuestos y aranceles. '), 'El IVA, los aranceles sobre la carne o el queso y otros impuestos cambian el precio final de un país a otro.'],
    [b('Competencia y preferencias. '), 'En algunos países McDonald’s es comida rápida barata; en otros es casi un restaurante de lujo. El precio refleja también qué tanto poder de mercado tiene la empresa y cuánto está dispuesta a pagar la gente.'],
    [b('El nivel de ingreso. '), 'En los países más pobres los salarios son más bajos, así que todo lo que lleva mucho trabajo local es más barato. Por eso es normal que la Big Mac sea más barata en los países de menores ingresos, y que sus monedas aparezcan "subvaluadas" de forma casi permanente. Es el llamado efecto Balassa-Samuelson.']]),
  subtitulo('El índice ajustado por PIB per cápita'),
  parrafo(['Para corregir este último problema, ', i('The Economist'), ' publica también un índice ajustado, que compara el precio de la Big Mac con el que se esperaría para un país con ese nivel de PIB per cápita. Con esa corrección la conclusión para Costa Rica es todavía más fuerte: dado su nivel de ingreso, la Big Mac costarricense es cara, y el colón aparece sobrevaluado en alrededor de ' + n(D.adj, 0) + '% (línea del gráfico 2). Dicho de otra forma: Costa Rica es un país caro para su nivel de ingreso, algo que también señalan las comparaciones de precios del Banco Mundial.']),

  seccion('07', '¿Para qué sirve, entonces?'),
  parrafo('Aunque no sirve para predecir el tipo de cambio de la próxima semana, la PPA es útil de varias formas:'),
  ...vinetas([
    [b('Como tendencia de largo plazo. '), 'En periodos largos, los países con más inflación sí tienden a tener monedas que se deprecian más.'],
    [b('Para comparar niveles de vida. '), 'El Banco Mundial y el FMI convierten el PIB de los países con tipos de cambio de PPA, calculados con canastas mucho más amplias que una hamburguesa, para comparar el poder de compra real de los ingresos. Por eso el PIB per cápita de Costa Rica "en PPA" es mucho mayor que en dólares corrientes.'],
    [b('Como señal de alerta. '), 'Una moneda muy sobrevaluada durante mucho tiempo puede afectar la competitividad de las exportaciones y del turismo, y una muy subvaluada, encarecer las importaciones y alimentar la inflación.']]),

  saltoPagina(),
  seccion('08', 'Para practicar'),
  new d.Paragraph({ numbering: { reference: 'num', level: 0 }, spacing: { after: 100, line: 300 }, children: [t('Con los precios de la tabla de la sección 03, suponga que el tipo de cambio de mercado fuera de ₡550 por dólar. ¿El colón estaría sobrevaluado o subvaluado según el índice? ¿En qué porcentaje?')] }),
  new d.Paragraph({ numbering: { reference: 'num', level: 0 }, spacing: { after: 100, line: 300 }, children: [t('Durante un año, la inflación es de 1% en Costa Rica y de 3% en Estados Unidos. ¿Qué predice la PPA relativa para el tipo de cambio? ¿Se apreciaría o se depreciaría el colón?')] }),
  new d.Paragraph({ numbering: { reference: 'num', level: 0 }, spacing: { after: 160, line: 300 }, children: [t('Un corte de pelo cuesta mucho menos en India que en Suiza, aun convertido a la misma moneda. ¿Contradice eso la ley de un solo precio? Explique.')] }),
  new d.Paragraph({ spacing: { before: 120, after: 80 }, children: [t('Respuestas', { bold: true, color: C.mor })] }),
  parrafo([b('1. '), 'El tipo de cambio de PPA es ' + col(D.ppa) + '. Como 550 está por encima, el colón estaría subvaluado: ' + n(D.ppa) + ' / 550 − 1 = ' + n((D.ppa / 550 - 1) * 100, 1) + '%, es decir, una subvaluación de ' + n(Math.abs((D.ppa / 550 - 1) * 100), 1) + '%.'], { spacing: { after: 80, line: 300 } }),
  parrafo([b('2. '), 'El tipo de cambio debería bajar alrededor de 2% (1% − 3% = −2%): el colón se apreciaría.'], { spacing: { after: 80, line: 300 } }),
  parrafo([b('3. '), 'No, porque un corte de pelo no se puede comerciar entre países: nadie puede comprarlo en India y venderlo en Suiza. La ley de un solo precio solo se sostiene cuando el arbitraje es posible.'], { spacing: { after: 200, line: 300 } }),

  new d.Paragraph({ spacing: { before: 300, after: 120 }, border: { top: { style: d.BorderStyle.SINGLE, size: 4, color: C.linea, space: 8 } }, children: [new d.TextRun({ text: 'Referencias', font: E.SERIF, size: 26, color: '222222' })] }),
  ...[
    ['Balassa, B. (1964). ', 'The purchasing-power parity doctrine: a reappraisal. Journal of Political Economy, 72(6), 584-596.'],
    ['Mankiw, N. G. (2017). ', 'Principios de economía (7.ª ed.). Cengage Learning. Capítulo 31.'],
    ['Rogoff, K. (1996). ', 'The purchasing power parity puzzle. Journal of Economic Literature, 34(2), 647-668.'],
    ['The Economist (2026). ', 'The Big Mac index. https://www.economist.com/big-mac-index. Datos: github.com/TheEconomist/big-mac-data.']
  ].map(([a, r]) => new d.Paragraph({ spacing: { after: 80 }, indent: { left: 360, hanging: 360 }, children: [t(a, { bold: true, size: 19 }), t(r, { size: 19 })] })),
];

const notas = {
  1: 'Algunos textos, como Mankiw (2017), expresan el tipo de cambio al revés: unidades de moneda extranjera por unidad de moneda doméstica (dólares por colón). Con esa convención, un aumento del tipo de cambio es una apreciación de la moneda doméstica.',
  2: 'Tipo de cambio de colones por dólar que usa The Economist para esta edición del índice (' + D.e_fecha + '). Se mantiene ese dato para que los resultados coincidan con los publicados por la revista.',
  3: 'Precio en colones dividido entre el tipo de cambio: ' + n(D.p, 0) + ' / ' + n(D.e) + '.',
  4: 'Precio en colones dividido entre el precio en dólares en Estados Unidos: ' + n(D.p, 0) + ' / ' + n(D.us) + '. Es el tipo de cambio que igualaría el precio de la Big Mac en ambos países.',
  5: 'Tipo de cambio de PPA dividido entre el de mercado, menos uno: ' + n(D.ppa) + ' / ' + n(D.e) + ' − 1. Equivale a comparar directamente los precios en dólares (' + n(D.usd) + ' / ' + n(D.us) + ' − 1), que es la forma en que The Economist presenta el índice.'
};
const doc = E.documento({ titulo: 'Índice Big Mac y paridad de poder adquisitivo', fecha: 'diciembre de 2026', cuerpo, notas });
d.Packer.toBuffer(doc).then(buf => { fs.writeFileSync(salida, buf); console.log('ok', salida); });
