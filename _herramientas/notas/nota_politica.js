// Nota técnica: La política monetaria en Costa Rica
// Uso: node nota_politica.js datos.json g1.png g2.png g3.png g4.png salida.docx
const fs = require('fs');
const E = require('./estilo.js');
const { d, C, t, parrafo, seccion, subtitulo, vinetas, figura, recuadro, pregunta, referencias } = E;
const [, , rutaDatos, g1, g2, g3, g4, salida] = process.argv;
const D = JSON.parse(fs.readFileSync(rutaDatos, 'utf8')), G = D.g;
const b = s => t(s, { bold: true });
const fn = k => new d.FootnoteReferenceRun(k);
const p2 = v => Number(v).toFixed(2) + '%';

// Cuadro de texto (columnas alineadas a la izquierda)
function cuadroTexto(titulo, filas, anchos, fuente) {
  const fino = { style: d.BorderStyle.SINGLE, size: 2, color: 'E3E3E3' }, linea = { style: d.BorderStyle.SINGLE, size: 6, color: C.navy }, nada = { style: d.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const total = anchos.reduce((a, x) => a + x, 0);
  const rows = filas.map((f, i) => new d.TableRow({ tableHeader: i === 0, cantSplit: true, children: f.map((c, j) => new d.TableCell({ width: { size: anchos[j], type: d.WidthType.DXA },
    borders: { top: nada, bottom: i === 0 ? linea : fino, left: nada, right: nada }, margins: { top: 60, bottom: 60, left: 90, right: 90 },
    children: [new d.Paragraph({ spacing: { line: 250 }, children: (Array.isArray(c) ? c : [c]).map(x => typeof x === 'string' ? t(x, { size: 17, bold: i === 0 || j === 0, color: i === 0 ? C.navy : (j === 0 ? '2E3A46' : C.texto) }) : x) })] })) }));
  return [new d.Paragraph({ keepNext: true, spacing: { before: 340, after: 80 }, children: [t(titulo, { size: 20, bold: true, color: C.navy })] }),
    new d.Table({ width: { size: total, type: d.WidthType.DXA }, columnWidths: anchos, alignment: d.AlignmentType.CENTER, rows }),
    new d.Paragraph({ spacing: { before: 60, after: 320 }, children: [t(fuente, { size: 16, color: C.gris })] })];
}
const s17 = (x) => t(x, { size: 17 });

const cuerpo = [
  parrafo('Cuando el Banco Central de Costa Rica (BCCR) sube o baja la tasa de política monetaria, la noticia aparece en todos los medios. Pero ¿qué es exactamente esa tasa, por qué el Banco Central la mueve y cómo llega una decisión tomada en una sesión de su Junta Directiva hasta el precio de un préstamo, el tipo de cambio o la inflación?'),
  parrafo('Esta nota explica cómo funciona hoy la política monetaria en Costa Rica: qué busca el BCCR, cómo llegó al esquema actual de metas de inflación, con qué herramientas cuenta, cómo se transmiten sus decisiones a la economía y qué ha hecho en los últimos años.'),

  seccion('01', 'Para qué existe el Banco Central'),
  parrafo(['Según su ley orgánica, el BCCR tiene como objetivo principal mantener la estabilidad interna y externa de la moneda nacional y asegurar su conversión a otras monedas. La ', b('estabilidad interna'), ' significa una inflación baja y estable, que preserve el poder de compra del colón. La ', b('estabilidad externa'), ' significa evitar una crisis de balanza de pagos', fn(1), ', es decir, que el país se quede sin divisas para pagar lo que debe y compra en el exterior.']),
  parrafo('Para cumplir ese objetivo, el BCCR tiene varias funciones:'),
  ...vinetas([
    'emitir los billetes y las monedas;',
    'custodiar los encajes que deben mantener los bancos y demás intermediarios financieros;',
    ['administrar las reservas monetarias internacionales del país', fn(2), ';'],
    'definir y ejecutar la política monetaria y la cambiaria.']),
  parrafo('La política monetaria es el conjunto de decisiones con las que el BCCR influye sobre la cantidad de dinero y las tasas de interés de la economía para cumplir su objetivo de inflación.'),

  seccion('02', 'De anclar el tipo de cambio a anclar la inflación'),
  parrafo(['Toda política monetaria necesita un ', b('ancla nominal'), ': una variable que el banco central se compromete a estabilizar y que sirve de referencia para que el público forme sus expectativas sobre los precios. Durante décadas, el ancla de Costa Rica fue el tipo de cambio. Hoy es la propia inflación.']),
  parrafo(['¿Por qué no ambas? Porque, cuando el capital entra y sale libremente del país, un banco central no puede fijar el tipo de cambio y, a la vez, usar la tasa de interés para controlar la inflación. Si quisiera bajar las tasas para estimular la economía, los capitales saldrían en busca de mejores rendimientos y presionarían el tipo de cambio; para sostenerlo tendría que subir de nuevo las tasas. Esta restricción se conoce como el ', b('trilema'), ' o la trinidad imposible: entre tipo de cambio fijo, libre movilidad de capital y política monetaria propia, solo se pueden tener dos.']),
  parrafo(['Tras la crisis de la deuda de inicios de los años ochenta, en 1984 el BCCR adoptó un sistema de ', b('minidevaluaciones'), ': pequeños ajustes diarios del tipo de cambio, anunciados de antemano, para mantener la competitividad de las exportaciones. El sistema diversificó las exportaciones, pero la previsibilidad de los ajustes alimentaba una inflación persistente, de dos dígitos durante buena parte del periodo, y estimulaba la dolarización.']),
  parrafo(['En octubre de 2006 se pasó a un sistema de ', b('bandas cambiarias'), ': el tipo de cambio podía moverse libremente entre un piso y un techo, y el BCCR compraba o vendía dólares solo cuando tocaba alguno de los límites. Era un paso intermedio hacia un tipo de cambio flexible. En febrero de 2015 se adoptó la ', b('flotación administrada'), ': el tipo de cambio lo determinan la oferta y la demanda, aunque el BCCR puede intervenir para moderar fluctuaciones bruscas. Con el tipo de cambio liberado, en 2018 el BCCR adoptó formalmente un esquema de ', b('metas explícitas de inflación'), '.']),
  ...figura(g1, 580, 141, 'Gráfico 1. Regímenes cambiario y monetario en Costa Rica', 'Fuente: elaboración propia con base en Saborío (1997), Espinoza y Valerio (2016) y BCCR.'),
  parrafo(['Antes de 2018 no existía un régimen monetario propio: la política monetaria estaba subordinada al tipo de cambio. Con las minidevaluaciones, el BCCR fijaba metas para los agregados monetarios, como la base monetaria y el crédito, y anunciaba una inflación esperada, pero su prioridad era sostener el ritmo de devaluación. Entre 2006 y 2017 hubo una ', b('transición'), ': a medida que el tipo de cambio se flexibilizaba, el BCCR pasó de controlar agregados a usar la tasa de interés, y en 2011 creó la tasa de política monetaria.']),
  parrafo('Conviene no confundir dos cosas que hoy conviven. El régimen cambiario dice cómo se determina el tipo de cambio: actualmente, flotación administrada. El régimen monetario dice qué ancla el Banco Central: actualmente, la inflación. La flotación del tipo de cambio es precisamente lo que deja libre a la tasa de interés para perseguir la meta de inflación.'),

  seccion('03', 'La meta y la tasa de política monetaria'),
  subtitulo('La meta de inflación'),
  parrafo(['El BCCR anuncia una meta de inflación de ', b(String(G.meta_inflacion) + '%'), ', con un margen de tolerancia de un punto porcentual hacia arriba y hacia abajo: un rango de 2% a 4% anual. La meta no es cero por dos razones. Una inflación demasiado baja deja poco margen frente a una caída generalizada de los precios, que puede ser dañina: si se espera que los precios bajen, las personas posponen compras y las deudas pesan más en términos reales. Además, los índices de precios pueden sobrestimar un poco la inflación.', fn(3), ' Anunciar la meta y explicar las decisiones ayuda a ', b('anclar las expectativas'), ': si las personas y las empresas creen que la inflación rondará el 3%, fijarán precios y salarios en consecuencia, y eso facilita que efectivamente ocurra.']),
  subtitulo('La tasa de política monetaria'),
  parrafo(['El instrumento principal es la ', b('tasa de política monetaria'), ' (TPM), creada en 2011. Es la tasa de referencia para las operaciones a un día plazo en el ', b('Mercado Integrado de Liquidez'), ' (MIL), donde los bancos y otras entidades se prestan dinero entre sí y donde el BCCR inyecta o recoge liquidez. La Junta Directiva revisa la TPM en reuniones programadas, seis en 2026, y la vigente desde el ' + G.tpm_fecha + ' es de ' + p2(G.tpm_actual) + '.']),
  parrafo(['Alrededor de la TPM, el BCCR fija un ', b('corredor de tasas'), ' con dos facilidades permanentes. En la ', b('facilidad de crédito'), ', cualquier entidad que necesite dinero a un día puede pedírselo al BCCR, pero a una tasa mayor que la TPM; ese es el techo del corredor.', fn(5), ' En la ', b('facilidad de depósito'), ', la que tenga dinero de sobra puede depositarlo en el BCCR, pero a una tasa menor; ese es el piso. Ninguna entidad prestará a otra por menos de lo que le paga el BCCR, ni pedirá prestado por más de lo que le cobra, así que las tasas a un día del mercado quedan dentro del corredor, cerca de la TPM.', fn(4)]),
  ...figura(g2, 560, 236, 'Gráfico 2. Cómo funciona el corredor de tasas', 'Fuente: elaboración propia. Ilustración: el corredor parte de los valores vigentes desde el ' + G.tpm_fecha + ' (piso ' + p2(G.facilidad_deposito) + ', TPM ' + p2(G.tpm_actual) + ', techo ' + p2(G.facilidad_credito) + ') y simula un aumento hipotético de 50 puntos base; la tasa del MIL es ficticia.'),
  parrafo('Al mover la TPM, el BCCR desplaza todo el corredor y, con él, el costo del dinero a un día. Esa es la señal que luego debe transmitirse al resto de tasas de interés de la economía.'),

  seccion('04', 'Las demás herramientas'),
  parrafo('La TPM no es la única herramienta. Las demás sirven sobre todo para manejar la cantidad de dinero en circulación y apoyar la señal de la TPM.'),
  subtitulo('El encaje mínimo legal'),
  parrafo(['Es el porcentaje de los depósitos que los bancos y demás intermediarios deben mantener en el BCCR. Hoy es de ' + G.encaje_colones + '% en colones y ' + G.encaje_dolares + '% en dólares, el máximo que permite la ley.', fn(6), ' En teoría, subir el encaje deja menos dinero para prestar y limita la creación de dinero bancario; bajarlo la amplía.']),
  parrafo(['En la práctica, su margen de acción es limitado por dos razones. Primero, ya está en el tope legal, así que no puede subirse más. Segundo, los bancos suelen mantener ', b('reservas excedentes'), ': liquidez por encima de lo que exige el encaje, que depositan en el BCCR o colocan en el MIL. Si un banco ya tiene más reservas de las que necesita, un cambio en el encaje casi no altera lo que puede prestar. Por eso hoy el encaje se usa menos para controlar el crédito y más como un apoyo para manejar la liquidez del sistema.']),
  subtitulo('Las operaciones de mercado abierto y la intervención cambiaria'),
  parrafo(['En las ', b('operaciones de mercado abierto'), ', el BCCR compra o vende títulos, sobre todo sus Bonos de Estabilización Monetaria (BEM), o capta depósitos a plazo en el MIL. Cuando vende títulos o capta depósitos, retira colones de la economía; cuando los compra o los deja vencer, los inyecta. Así mantiene las tasas del mercado cerca de la TPM.']),
  parrafo(['En la ', b('intervención cambiaria'), ', el BCCR compra o vende dólares en el mercado cambiario (Monex), para moderar las fluctuaciones del tipo de cambio o para acumular reservas. Las dos herramientas se usan juntas. En los últimos años, el BCCR compró grandes cantidades de dólares para moderar la apreciación del colón y acumular reservas. Cada compra se paga con colones nuevos, lo que tendería a bajar las tasas de interés por debajo de la TPM. Para evitarlo, el BCCR recoge esos colones con títulos y depósitos: es la ', b('esterilización'), '. Tiene un costo, porque el BCCR debe pagar intereses sobre esos títulos.']),
  subtitulo('La comunicación'),
  parrafo(['Aunque no mueve directamente el dinero ni las tasas, la comunicación es hoy una herramienta central. El BCCR publica un calendario de reuniones, explica cada decisión en un comunicado y presenta su análisis en el ', b('Informe de Política Monetaria'), '. Si el público entiende qué hará el Banco Central ante distintos escenarios, ajusta antes sus expectativas, y la política monetaria funciona mejor y con menos esfuerzo.']),

  seccion('05', 'Cómo llega la TPM a la inflación'),
  parrafo(['La cadena por la que una decisión sobre la TPM termina afectando la inflación se llama ', b('mecanismo de transmisión'), '. El gráfico 3 la resume para el caso de un aumento.']),
  ...figura(g3, 580, 237, 'Gráfico 3. El mecanismo de transmisión de un aumento de la TPM', 'Fuente: elaboración propia. Una reducción de la TPM opera en sentido contrario.'),
  parrafo(['Primero, sube el costo del dinero a un día y, con él, las tasas que los bancos pagan por los depósitos (', b('tasas pasivas'), ') y las que cobran por los préstamos (', b('tasas activas'), '). A partir de ahí operan varios canales a la vez. Con tasas más altas, ahorrar resulta más atractivo y endeudarse más caro, así que el consumo y la inversión se moderan. Además, los activos en colones rinden más que los de dólares, entran capitales y el colón tiende a apreciarse, lo que abarata los bienes importados. Finalmente, si el público confía en el BCCR, espera menos inflación y ajusta sus precios y salarios en consecuencia. Todo eso modera la demanda agregada y, con el tiempo, la inflación.']),
  subtitulo('Una transmisión lenta, incompleta y asimétrica'),
  parrafo('El efecto no es inmediato ni total. Un estudio del BCCR para el periodo 2000-2018 encontró que el traspaso de la TPM a las tasas del sistema financiero tardaba, en promedio, unos 7 meses en las tasas pasivas y unos 16 meses en las activas, y que los aumentos se transmitían más rápido que las reducciones. También encontró que la dolarización, la concentración bancaria y la deuda del Gobierno debilitan la transmisión, mientras que un tipo de cambio más flexible la fortalece.'),
  parrafo('Un estudio más reciente, para 2018-2024 y con datos semanales, encontró que la transmisión se ha vuelto más rápida, pero sigue siendo incompleta y desigual: llega antes a las tasas pasivas que a las activas, y en los créditos de consumo no es estadísticamente significativa. Por eso la política monetaria tiene que ser prospectiva: el BCCR decide hoy pensando en la inflación que espera dentro de uno o dos años, no en la de este mes.'),
  ...recuadro('Un caso real: la inflación de 2022', [
    parrafo(['A fines de 2021, la inflación era de 3.3%, dentro del rango meta. Con la guerra en Ucrania y el alza de los precios internacionales del petróleo, los granos y los fertilizantes, llegó a ', b('12.13% en agosto de 2022'), ', la más alta desde 2009. Era sobre todo un choque de oferta: los precios suben sin que haya exceso de demanda, y la política monetaria no puede revertirlo.']),
    parrafo(['Aun así, el BCCR empezó a subir la TPM en diciembre de 2021, cuando estaba en 0.75%, y la llevó hasta ', b('9% en octubre de 2022'), '. El objetivo no era bajar el precio del petróleo, sino evitar que la inflación alta se volviera persistente. El riesgo era una espiral: si el público empieza a esperar más inflación, pide mayores aumentos salariales y las empresas suben precios por anticipado, y la inflación se alimenta sola. Al encarecer el crédito y moderar la demanda, y al mostrar que estaba dispuesto a actuar, el BCCR buscaba mantener ancladas las expectativas y cortar esa espiral. Cuando los precios internacionales cedieron, la inflación cayó con rapidez y el BCCR empezó a bajar la TPM en marzo de 2023.'])]),

  seccion('06', 'La política monetaria reciente'),
  parrafo('El gráfico 4 muestra la TPM y la inflación desde 2019. En 2020, ante la pandemia, el BCCR bajó la TPM a 0.75%, su mínimo histórico, y abrió una facilidad especial de crédito a mediano plazo para que los bancos prestaran a hogares y empresas; en 2022 llevó la tasa a 9%. Desde entonces, la historia se invirtió.'),
  ...figura(g4, 530, 249, 'Gráfico 4. Costa Rica: tasa de política monetaria e inflación, 2019-' + D.serie[D.serie.length - 1][0].replace('*', ''), 'Fuente: BCCR e INEC. Inflación de diciembre a diciembre; *' + D.serie[D.serie.length - 1][0].replace('*', '') + ': inflación interanual a ' + G.inflacion_ultima_mes + ' y TPM vigente desde el ' + G.tpm_fecha + '.'),
  parrafo(['La caída de los precios internacionales y la apreciación del colón llevaron a la inflación a terreno negativo: llegó a −3.28% en agosto de 2023, el valor más bajo en lo que va del siglo. Desde mayo de 2023, la inflación ha estado por debajo del rango meta durante ', b(String(G.meses_bajo_meta) + ' meses consecutivos'), ' (a ' + G.inflacion_ultima_mes + ', fue de ' + Number(G.inflacion_ultima).toFixed(2) + '%). El BCCR respondió reduciendo la TPM de forma gradual, hasta ' + p2(G.tpm_actual) + '.']),
  parrafo('Esto plantea una pregunta poco habitual: ¿qué hacer cuando la inflación está por debajo de la meta? Bajar más la TPM estimularía la demanda, pero reduciría el rendimiento de los ahorros en colones frente a los de dólares, con riesgo de más dolarización. Por eso el BCCR ha bajado la tasa con cautela.'),

  seccion('07', 'Para practicar', true),
  ...pregunta(1, 'Con el corredor del gráfico 2, ¿por qué ningún banco aceptaría prestarle dinero a otro a un día por menos de ' + p2(G.facilidad_deposito) + ', ni pediría prestado a más de ' + p2(G.facilidad_credito) + '?',
    'Porque el banco que tiene dinero de sobra siempre puede depositarlo en el BCCR a ' + p2(G.facilidad_deposito) + ', y el que necesita dinero siempre puede pedírselo al BCCR a ' + p2(G.facilidad_credito) + '. Esas dos facilidades funcionan como piso y techo para las tasas a un día del mercado.'),
  ...pregunta(2, 'El BCCR compra US$100 millones en el mercado cambiario a un tipo de cambio de ₡450. ¿Qué pasa con la cantidad de colones en la economía? ¿Qué puede hacer el BCCR para que eso no baje las tasas de interés por debajo de la TPM?',
    'Paga con ₡45 000 millones nuevos, que aumentan la liquidez en colones. Para evitar que las tasas bajen, puede retirarlos vendiendo Bonos de Estabilización Monetaria o captando depósitos en el MIL, es decir, esterilizando la compra.'),
  ...pregunta(3, 'Suponga que el precio internacional del petróleo sube mucho y la inflación supera el 4%. ¿Debería el BCCR subir la TPM?',
    'Depende. Un choque de oferta transitorio no se corrige con la TPM, y subirla frenaría la economía sin bajar el precio del petróleo. Pero si el choque empieza a desanclar las expectativas, con más inflación esperada, aumentos salariales y precios que suben por anticipado, el BCCR sí debería subirla para evitar que la inflación se vuelva persistente, como hizo en 2022.'),

  ...referencias([
    ['Banco Central de Costa Rica (2018). ', 'Esquema de meta explícita de inflación para Costa Rica. San José: BCCR.'],
    ['Banco Central de Costa Rica (2026). ', 'Comunicado de política monetaria N.º 06-2026, 26 de noviembre de 2026. San José: BCCR.'],
    ['Banco Central de Costa Rica (2026). ', 'Informe de Política Monetaria, octubre de 2026. San José: BCCR.'],
    ['Barquero-Romero, J. P. (2024). ', 'La transmisión de la tasa de política monetaria en Costa Rica, 2018-2024. Nota Técnica 06-2024, BCCR.'],
    ['Barquero-Romero, J. P. y Cendra-Villalobos, L. A. (2020). ', 'Traspaso de la tasa de política monetaria en Costa Rica, 2000-2018. Documento de Trabajo 01-2020, BCCR.'],
    ['Espinoza, J. y Valerio, M. (2016). ', 'Efectividad de las intervenciones del Banco Central de Costa Rica en el Mercado de Monedas Extranjeras (MONEX). Economía y Sociedad, 21(49), 1-27.'],
    ['Ley 7558 (1995). ', 'Ley Orgánica del Banco Central de Costa Rica.'],
    ['Mankiw, N. G. (2017). ', 'Principios de economía (7.ª ed.). Cengage Learning. Capítulos 29 y 34.'],
    ['Saborío, G. (1997). ', 'Los regímenes cambiarios en Costa Rica: evolución histórica y evaluación de algunas alternativas teóricas. Economía y Sociedad, 1(4), 99-114.']]),
];

const notas = {
  1: 'La balanza de pagos registra todas las transacciones de un país con el resto del mundo. Hay una crisis cuando el país no logra financiar lo que gasta en el exterior más allá de lo que recibe, y la consecuencia suele ser una devaluación abrupta de la moneda.',
  2: 'Las reservas monetarias internacionales son activos en moneda extranjera, como dólares, euros o títulos, que administra el BCCR. Sirven para respaldar los pagos externos del país y para intervenir en el mercado cambiario.',
  3: 'Es el llamado sesgo de medición: un índice con una canasta fija puede no captar del todo que las personas sustituyen los bienes que se encarecen, ni las mejoras de calidad o los productos nuevos. El sesgo es menor cuando la canasta se actualiza con frecuencia, como hace el INEC, pero es una de las razones por las que los bancos centrales evitan fijar la meta en cero.',
  4: 'Las tasas de las facilidades se fijan como la TPM más o menos un margen. Con la TPM en ' + p2(G.tpm_actual) + ', el techo es ' + p2(G.facilidad_credito) + ' y el piso ' + p2(G.facilidad_deposito) + '.',
  5: 'Esta facilidad cumple el papel de lo que los libros de texto llaman tasa de descuento: el costo al que los bancos pueden pedirle dinero al banco central. Es distinta del crédito de última instancia, que el BCCR puede dar a una entidad con problemas graves de liquidez, a plazos cortos y con tasas altas, para evitar que su situación se convierta en un pánico en todo el sistema financiero. Ese crédito casi nunca se usa, porque recurrir a él es una señal de que la entidad está en serios problemas; más que una herramienta de uso diario, es una red de seguridad.',
  6: 'La Ley Orgánica del BCCR fija un máximo de 15%. El encaje limita la creación de dinero bancario: cuando un banco presta, parte de ese dinero vuelve al sistema como nuevos depósitos, que a su vez se prestan.',
};

d.Packer.toBuffer(E.documento({ titulo: 'La política monetaria en Costa Rica', fecha: 'diciembre de 2026', cuerpo, notas })).then(buf => { fs.writeFileSync(salida, buf); console.log('ok', salida); });
