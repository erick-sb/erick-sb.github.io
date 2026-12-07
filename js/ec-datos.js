/* Datos de Costa Rica para EC1100. Lee los mismos archivos datos/*.xlsx del curso XE0156
   (que se actualizan con la tarea programada) y arma, en cada <div data-cr="clave">, el texto y los gráficos. */
(function () {
	'use strict';
	var NAVY = '#1f345c', VINO = '#7A1828', TURQ = '#004350', ROJO = '#8B0000';
	var leyendaLinea = { usePointStyle: true, pointStyle: 'line', pointStyleWidth: 26, font: { size: 12 } };

	// ---------- Formatos ----------
	function num(v) { if (v === null || v === undefined || v === '') return null; var n = (typeof v === 'number') ? v : parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; }
	function pct(v, d) { var n = num(v); return n === null ? '–' : n.toFixed(d === undefined ? 1 : d) + '%'; }
	function miles(v, d) { var n = num(v); if (n === null) return '–'; var neg = n < 0, s = Math.abs(n).toFixed(d || 0).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' '); return (neg ? '−' : '') + s.join('.'); }
	function entero(v) { var n = num(v); return n === null ? '' : String(Math.round(n)); }
	function titulo(t) { return { display: true, text: t, font: { size: 15, weight: 'bold' } }; }
	function caja(ctx, txt, x, y, color, font) { ctx.font = font || 'bold 11px Arial'; var w = ctx.measureText(txt).width; ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(x - w / 2 - 3, y - 9, w + 6, 17); ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y); }
	function etiquetasBarras(fmt, horizontal) {
		return { id: 'etqB', afterDatasetsDraw: function (chart) {
			var ctx = chart.ctx; ctx.save(); ctx.font = 'bold 11px Arial'; ctx.fillStyle = '#23394a';
			chart.data.datasets.forEach(function (ds, di) {
				if (ds.type === 'line' || ds.sinEtiqueta) return;
				chart.getDatasetMeta(di).data.forEach(function (bar, i) {
					var val = ds.data[i]; if (val === null || val === undefined) return;
					if (horizontal) { ctx.textAlign = val >= 0 ? 'left' : 'right'; ctx.textBaseline = 'middle'; ctx.fillText(fmt(val), bar.x + (val >= 0 ? 5 : -5), bar.y); }
					else { ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText(fmt(val), bar.x, val >= 0 ? bar.y - 6 : bar.y + 14); }
				});
			});
			ctx.restore();
		} };
	}
	function lienzo(id, alto) { return '<div class="cr-graf" style="position: relative; height: ' + (alto || 320) + 'px; margin: 10px 0;"><canvas id="' + id + '"></canvas></div>'; }
	function nota(t) { return '<p class="cr-nota">' + t + '</p>'; }
	function grafico(id, cfg) { var el = document.getElementById(id); return el ? new Chart(el.getContext('2d'), cfg) : null; }

	// ---------- Lectura del Excel ----------
	function filas(wb, nombre) {
		var ws = wb.Sheets[nombre]; if (!ws) return [];
		var todas = XLSX.utils.sheet_to_json(ws, { header: 1, blankrows: true }), out = [];
		for (var i = 1; i < todas.length; i++) { var f = todas[i]; if (!f || f[0] === undefined || f[0] === null || String(f[0]).trim() === '') break; out.push(f); }
		return out;
	}
	function general(wb) { var g = {}; filas(wb, 'General').forEach(function (f) { g[String(f[0]).trim()] = (f[1] === undefined ? '' : f[1]); }); return g; }
	var porAnio = function (a, b) { return a[0] - b[0]; };

	var LECTORES = {
		'4A': function (wb) { return { general: general(wb),
			series: filas(wb, 'Series').map(function (f) { return [num(f[0]), num(f[1]), num(f[2]), num(f[3]), num(f[4])]; }).sort(porAnio),
			quintiles: filas(wb, 'Quintiles').map(function (f) { return [f[0], num(f[1]), num(f[2]), num(f[3])]; }),
			lineas: filas(wb, 'Lineas').map(function (f) { return [f[0], num(f[1]), num(f[2])]; }),
			cruce: filas(wb, 'Cruce').map(function (f) { return [f[0], num(f[1]), num(f[2])]; }) }; },
		'4B': function (wb) { return { general: general(wb),
			carga: filas(wb, 'Carga').map(function (f) { return [String(f[0]).trim(), num(f[1]), (f[3] === undefined ? 'Sí' : String(f[3]).trim())]; }) }; },
		'5A': function (wb) { return { general: general(wb),
			empleo: filas(wb, 'Empleo').map(function (f) { return [num(f[0]), num(f[1]), num(f[2])]; }).sort(porAnio),
			detalle: filas(wb, 'EmpleoDetalle').map(function (f) { return [num(f[1]), num(f[2])]; }),
			inflacion: filas(wb, 'Inflacion').map(function (f) { return [num(f[0]), num(f[1])]; }).sort(porAnio),
			pobreza: filas(wb, 'DesempleoPobreza').map(function (f) { return [String(f[0]).trim(), num(f[1])]; }),
			anio_dp: wb.Sheets.DesempleoPobreza && wb.Sheets.DesempleoPobreza.B8 ? wb.Sheets.DesempleoPobreza.B8.v : '' }; },
		'5B': function (wb) { return { general: general(wb),
			paises: filas(wb, 'Paises').map(function (f) { return [String(f[0]).trim(), num(f[1]), num(f[2]), num(f[3])]; }),
			cr: filas(wb, 'CR_PIB').map(function (f) { return [num(f[0]), num(f[1]), num(f[2])]; }).sort(porAnio),
			ranking: filas(wb, 'Ranking').map(function (f) { return [String(f[0]).trim(), num(f[1]), num(f[2])]; }) }; },
		'6B': function (wb) { return { general: general(wb), serie: filas(wb, 'TPMInflacion').map(function (f) { return [String(f[0]).trim(), num(f[1]), num(f[2])]; }) }; },
		'6C': function (wb) { return { general: general(wb),
			fiscal: filas(wb, 'Fiscal').map(function (f) { return [String(f[0]).trim(), num(f[1]), num(f[2]), num(f[3])]; }),
			deuda: filas(wb, 'Deuda').map(function (f) { return [String(f[0]).trim(), num(f[1])]; }) }; },
		'7A': function (wb) { return { general: general(wb), exp: filas(wb, 'Exportaciones').map(function (f) { return [String(f[0]).trim(), num(f[1]), String(f[2] || '').trim().toLowerCase()]; }) }; },
		'7B': function (wb) {
			var bp = {}; filas(wb, 'BalanzaPagos').forEach(function (f) { var k = String(f[0]).trim(); if (/^[a-z_]+$/.test(k)) bp[k] = num(f[1]); });
			return { general: general(wb), bp: bp,
				tc: filas(wb, 'TipoCambio').map(function (f) { return [Math.round(num(f[0])), num(f[1])]; }).filter(function (f) { return f[1] !== null; }),
				bigmac: filas(wb, 'BigMac').map(function (f) { return [String(f[0]).trim(), num(f[1])]; }),
				bmhist: filas(wb, 'BigMacHistoria').map(function (f) { return [String(f[0]).trim(), num(f[1]), num(f[2])]; }).filter(function (f) { return f[1] !== null; }) }; }
	};

	// ---------- Secciones ----------
	var S = {};

	// Tema 16: pobreza
	S.pobreza = { f: '4A', pintar: function (D, el, id) {
		var s = D.series, ult = s[s.length - 1], prev = s[s.length - 2] || ult, max = s.reduce(function (m, f) { return f[1] > m[1] ? f : m; }, s[0]), l = D.lineas, g = D.general;
		el.innerHTML = '<h3>¿Cuánta pobreza hay en Costa Rica?</h3>' +
			'<p>Según la ENAHO ' + ult[0] + ', la línea de pobreza en la zona urbana es de <strong>₡' + miles(l[0] && l[0][1]) + '</strong> por persona al mes, y la de pobreza extrema de ₡' + miles(l[0] && l[0][2]) + ' (en la zona rural, ₡' + miles(l[1] && l[1][1]) + ' y ₡' + miles(l[1] && l[1][2]) + '). Para un hogar urbano de cuatro personas, eso significa que necesita un ingreso de al menos ₡' + miles(l[0] && l[0][1] * 4) + ' al mes para no estar en condición de pobreza.</p>' +
			'<p>El <strong>' + pct(ult[1]) + '</strong> de los hogares del país está en condición de pobreza y el <strong>' + pct(ult[2]) + '</strong> en pobreza extrema (un año antes, ' + pct(prev[1]) + ' y ' + pct(prev[2]) + '). ' + (g.comentario_pobreza || '') + ' En pobreza multidimensional está el ' + pct(ult[3]) + ' de los hogares.</p>' +
			lienzo(id + 'a', 340) +
			(D.cruce.length >= 4 ? '<p>Las dos mediciones no identifican exactamente a los mismos hogares. En ' + ult[0] + ', un ' + pct(D.cruce[0][1]) + ' de los hogares estaba en pobreza por ambos criterios; un ' + pct(D.cruce[1][1]) + ' estaba en pobreza por ingreso, pero no por IPM; y un ' + pct(D.cruce[2][1]) + ' estaba en pobreza multidimensional aunque su ingreso estaba por encima de la línea de pobreza. En total, un ' + pct(D.cruce[0][1] + D.cruce[1][1] + D.cruce[2][1]) + ' de los hogares estaba en condición de pobreza por al menos uno de los dos criterios.</p>' : '') +
			'<p>Durante la década de 2010 la pobreza se mantuvo prácticamente estancada alrededor del 20% de los hogares. La pandemia la disparó: en ' + max[0] + ' llegó al ' + pct(max[1]) + ', el nivel más alto de la serie. En los años siguientes bajó, hasta llegar a los niveles más bajos desde que inició la ENAHO en 2010. Hay que leer estas cifras con cuidado: si la inflación es muy baja, o incluso negativa, la línea de pobreza casi no sube, y la pobreza puede caer aunque los ingresos no hayan mejorado mucho. El IPM, en cambio, ha bajado de forma mucho más sostenida, lo que refleja en buena parte la expansión de la inversión social en educación, salud y servicios básicos.</p>';
		var serie = function (k) { return s.map(function (f) { return { x: f[0], y: f[k] }; }); };
		grafico(id + 'a', { type: 'line', data: { datasets: [
			{ label: 'Pobreza total', data: serie(1), borderColor: TURQ, backgroundColor: TURQ, pointRadius: 3, tension: 0 },
			{ label: 'Pobreza extrema', data: serie(2), borderColor: ROJO, backgroundColor: ROJO, pointRadius: 3, tension: 0 },
			{ label: 'Pobreza multidimensional (IPM)', data: serie(3), borderColor: '#7A8B1F', backgroundColor: '#7A8B1F', borderDash: [6, 4], pointRadius: 3, tension: 0 }] },
			options: { maintainAspectRatio: false, plugins: { title: titulo('Costa Rica: hogares en pobreza, ' + s[0][0] + '-' + ult[0]), legend: { position: 'bottom', labels: leyendaLinea },
				tooltip: { callbacks: { title: function (it) { return it[0].raw.x; }, label: function (it) { return it.dataset.label + ': ' + it.raw.y.toFixed(1) + '%'; } } } },
				scales: { x: { type: 'linear', min: s[0][0], max: ult[0], ticks: { stepSize: 2, callback: function (v) { return v; } } }, y: { beginAtZero: true, title: { display: true, text: '% de hogares' } } } } });
	} };

	// Tema 16: desigualdad
	S.desigualdad = { f: '4A', pintar: function (D, el, id) {
		var s = D.series, ult = s[s.length - 1], prev = s[s.length - 2] || ult, q = D.quintiles, g = D.general;
		el.innerHTML = '<h3>La desigualdad en Costa Rica</h3>' +
			'<p>Según la ENAHO ' + ult[0] + ', el 20% de los hogares con más ingresos recibe el <strong>' + pct(q[4] && q[4][3]) + '</strong> del ingreso total, mientras que el 20% con menos ingresos recibe apenas el <strong>' + pct(q[0] && q[0][3]) + '</strong>. En promedio, un hogar del quintil más rico recibe ' + (q[0] && q[4] ? (q[4][1] / q[0][1]).toFixed(1) : '–') + ' veces lo que recibe un hogar del quintil más pobre.</p>' +
			lienzo(id + 'a', 290) +
			'<p>Con todos los hogares de la encuesta, el INEC estimó un coeficiente de Gini de <strong>' + (ult[4] !== null ? ult[4].toFixed(3) : '–') + '</strong> en ' + ult[0] + ', frente a ' + (prev[4] !== null ? prev[4].toFixed(3) : '–') + ' en ' + prev[0] + '. ' + (g.comentario_gini || '') + '</p>' +
			lienzo(id + 'b', 290) +
			'<p>Durante la década de 2010, Costa Rica mantuvo una desigualdad alta y estancada, que llegó a su punto más alto en 2021. Desde entonces ha bajado. Aun así, sigue siendo un país muy desigual, tanto dentro de América Latina como en comparación con el resto del mundo.</p>';
		grafico(id + 'a', { type: 'bar', data: { labels: q.map(function (f) { return 'Quintil ' + f[0]; }), datasets: [{ data: q.map(function (f) { return f[3]; }), backgroundColor: 'rgba(0, 67, 80, 0.55)', borderColor: TURQ, borderWidth: 1 }] },
			options: { maintainAspectRatio: false, layout: { padding: { top: 14 } }, plugins: { title: titulo('Parte del ingreso total que recibe cada quintil, ' + ult[0]), legend: { display: false }, tooltip: { callbacks: { label: function (it) { return it.raw.toFixed(1) + '% del ingreso'; } } } },
				scales: { y: { beginAtZero: true, title: { display: true, text: '% del ingreso total' } } } }, plugins: [etiquetasBarras(function (v) { return v.toFixed(1) + '%'; })] });
		grafico(id + 'b', { type: 'line', data: { datasets: [{ label: 'Gini', data: s.map(function (f) { return { x: f[0], y: f[4] }; }), borderColor: TURQ, backgroundColor: TURQ, pointRadius: 3, tension: 0 }] },
			options: { maintainAspectRatio: false, plugins: { title: titulo('Costa Rica: coeficiente de Gini, ' + s[0][0] + '-' + ult[0]), legend: { display: false }, tooltip: { callbacks: { title: function (it) { return it[0].raw.x; }, label: function (it) { return 'Gini: ' + it.raw.y.toFixed(3); } } } },
				scales: { x: { type: 'linear', min: s[0][0], max: ult[0], ticks: { stepSize: 2, callback: function (v) { return v; } } }, y: { min: 0.45, max: 0.55 } } } });
	} };

	// Tema 16: carga tributaria
	S.carga = { f: '4B', pintar: function (D, el, id) {
		var g = D.general, C = D.carga;
		var cr = C.filter(function (f) { return f[0] === 'Costa Rica'; })[0], ocde = C.filter(function (f) { return /OCDE/.test(f[0]); })[0], alc = C.filter(function (f) { return /Am[eé]rica Latina/.test(f[0]); })[0];
		var d = C.filter(function (f) { return f[1] !== null && /^s[ií]/i.test(f[2] || 'Sí'); }).sort(function (a, b) { return b[1] - a[1]; });
		el.innerHTML = '<h3>¿Cuánto cobra Costa Rica en impuestos?</h3>' +
			'<p>Una forma de comparar entre países es la <strong>carga tributaria</strong>: el total de impuestos, incluidas las contribuciones a la seguridad social, como porcentaje del PIB. En ' + entero(g.anio_carga) + ', la de Costa Rica fue de <strong>' + pct(cr && cr[1]) + '</strong>, frente a un promedio de ' + pct(ocde && ocde[1]) + ' en los países de la OCDE y de ' + pct(alc && alc[1]) + ' en América Latina y el Caribe.</p>' +
			lienzo(id + 'a', 360) +
			'<p>Igual de importante que cuánto se cobra es cómo se cobra: en Costa Rica, los impuestos sobre la renta representan apenas el ' + pct(g.renta_pct_total_cr, 0) + ' de la recaudación total, frente al ' + pct(g.renta_pct_total_alc, 0) + ' en América Latina y el ' + pct(g.renta_pct_total_ocde, 0) + ' en la OCDE. Como el impuesto sobre la renta es el más progresivo, eso limita la capacidad del sistema tributario para reducir la desigualdad.</p>';
		var etq = function (n) { if (/^Promedio OCDE/.test(n)) return ['Promedio', 'OCDE']; if (/^Promedio Am[eé]rica Latina/.test(n)) return ['Promedio', 'Am. Latina']; if (n.indexOf(' ') > 0 && n.length > 9) return n.split(' '); return n; };
		grafico(id + 'a', { type: 'bar', data: { labels: d.map(function (f) { return etq(f[0]); }), datasets: [{ data: d.map(function (f) { return f[1]; }), backgroundColor: d.map(function (f) { return f[0] === 'Costa Rica' ? 'rgba(139, 0, 0, 0.75)' : (/^Promedio/.test(f[0]) ? 'rgba(31, 52, 92, 0.75)' : 'rgba(0, 67, 80, 0.35)'); }), borderWidth: 0, barPercentage: 0.75 }] },
			options: { maintainAspectRatio: false, plugins: { title: titulo('Carga tributaria como % del PIB, ' + entero(g.anio_carga)), legend: { display: false }, tooltip: { callbacks: { title: function (it) { return d[it[0].dataIndex][0]; }, label: function (it) { return it.raw.toFixed(1) + '% del PIB'; } } } },
				scales: { y: { min: 0, max: 50, ticks: { callback: function (v) { return v + '%'; } } }, x: { ticks: { autoSkip: false, maxRotation: 0, font: { size: 10 } } } } },
			plugins: [etiquetasBarras(function (v) { return v.toFixed(1); })] });
	} };

	// Tema 17: dos velocidades
	S.regimen = { f: '5A', pintar: function (D, el, id) {
		var g = D.general;
		el.innerHTML = '<h3>Una economía, dos velocidades</h3>' +
			'<p>El PIB es un promedio, y los promedios pueden esconder mucho. En Costa Rica conviven dos economías: el <strong>régimen especial</strong>, donde están las zonas francas, muy dinámico y concentrado en exportaciones como los dispositivos médicos, y el <strong>régimen definitivo</strong>, donde están las empresas que producen para el mercado interno. En ' + entero(g.anio_crecimiento_regimen) + ', mientras el PIB total creció ' + pct(g.crec_total) + ', el régimen definitivo creció ' + pct(g.crec_definitivo) + ' y el especial, ' + pct(g.crec_especial) + '.</p>' +
			lienzo(id + 'a', 260) +
			'<p>Por eso un PIB que crece con fuerza no significa necesariamente que a todas las personas o empresas les esté yendo bien: buena parte de ese crecimiento ocurre en un sector que genera relativamente pocos empleos directos frente a su producción.</p>';
		grafico(id + 'a', { type: 'bar', data: { labels: ['PIB total', 'Régimen definitivo', 'Régimen especial (zonas francas)'], datasets: [{ data: [num(g.crec_total), num(g.crec_definitivo), num(g.crec_especial)], backgroundColor: ['rgba(31, 52, 92, 0.7)', 'rgba(0, 67, 80, 0.45)', 'rgba(0, 67, 80, 0.8)'], borderWidth: 0, barPercentage: 0.55 }] },
			options: { maintainAspectRatio: false, layout: { padding: { top: 14 } }, plugins: { title: titulo('Crecimiento real de la producción, ' + entero(g.anio_crecimiento_regimen)), legend: { display: false } },
				scales: { y: { beginAtZero: true, ticks: { callback: function (x) { return x + '%'; } } } } }, plugins: [etiquetasBarras(function (x) { return x.toFixed(1) + '%'; })] });
	} };

	// Tema 17: PIB y PIB per cápita entre países
	S.pibpc = { f: '5B', pintar: function (D, el, id) {
		var g = D.general, ps = D.paises, p = function (n, i) { var f = ps.filter(function (x) { return x[0] === n; })[0]; return f ? f[i] : null; };
		el.innerHTML = '<h3>El PIB de Costa Rica frente a otros países</h3>' +
			'<p>En ' + entero(g.anio_bm) + ', el PIB de Costa Rica fue de unos US$' + miles(p('Costa Rica', 1)) + ' mil millones, frente a US$' + miles(p('Estados Unidos', 1)) + ' mil millones de Estados Unidos. Pero el tamaño no dice nada sobre el nivel de vida: para eso se usa el PIB per cápita. En dólares corrientes, el de Costa Rica fue de US$' + miles(p('Costa Rica', 2)) + '; corregido por el costo de vida (en paridad de poder de compra, PPP, tema 28), equivale a US$' + miles(p('Costa Rica', 3)) + '.</p>' +
			lienzo(id + 'a', 320) +
			'<p>Por habitante, el orden cambia por completo: Suiza supera a Estados Unidos, y China queda por debajo de Costa Rica. En los países más baratos la PPP sube el valor; en los más caros, lo baja.</p>';
		grafico(id + 'a', { type: 'bar', data: { labels: ps.map(function (f) { return f[0]; }), datasets: [
			{ label: 'US$ corrientes', data: ps.map(function (f) { return f[2] / 1000; }), backgroundColor: 'rgba(31, 52, 92, 0.75)', borderWidth: 0 },
			{ label: 'PPP (US$ internacionales)', data: ps.map(function (f) { return f[3] / 1000; }), backgroundColor: 'rgba(64, 160, 170, 0.55)', borderWidth: 0 }] },
			options: { maintainAspectRatio: false, layout: { padding: { top: 14 } }, plugins: { title: titulo('PIB per cápita ' + entero(g.anio_bm) + ': miles de US$'), legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 12 } } }, tooltip: { callbacks: { label: function (it) { return it.dataset.label + ': US$' + miles(it.raw * 1000); } } } },
				scales: { y: { beginAtZero: true }, x: { ticks: { autoSkip: false, maxRotation: 0, font: { size: 11 } } } } }, plugins: [etiquetasBarras(function (x) { return Math.round(x); })] });
	} };

	// Tema 18: crecimiento de Costa Rica y de otros países
	S.crecimiento = { f: '5B', pintar: function (D, el, id) {
		var g = D.general, cr = D.cr, c0 = cr[0], c1 = cr[cr.length - 1], ini = num(g.anio_inicio_ranking), fin = num(g.anio_fin_ranking), nA = fin - ini;
		var rk = D.ranking.map(function (f) { return [f[0], (Math.pow(f[2] / f[1], 1 / nA) - 1) * 100]; }).sort(function (a, b) { return a[1] - b[1]; });
		var tasa = function (n) { var f = rk.filter(function (x) { return x[0] === n; })[0]; return f ? f[1] : null; };
		var tCR = tasa('Costa Rica'), anios = Math.round(70 / tCR);
		el.innerHTML = '<h3>El crecimiento de Costa Rica</h3>' +
			'<p>En Costa Rica, el PIB real per cápita pasó de US$' + miles(c0[1]) + ' en ' + c0[0] + ' a US$' + miles(c1[1]) + ' en ' + c1[0] + ', medido en dólares de 2015: se multiplicó por ' + (c1[1] / c0[1]).toFixed(1) + '. Las únicas caídas importantes fueron las de 2009, por la crisis financiera internacional, y 2020, por la pandemia.</p>' +
			lienzo(id + 'a', 300) +
			'<p>Las diferencias entre países son enormes. Entre ' + ini + ' y ' + fin + ', el PIB per cápita de China creció en promedio ' + pct(tasa('China')) + ' al año y el de Costa Rica ' + pct(tCR) + ', por encima del promedio mundial (' + pct(tasa('Mundo')) + ') y del de América Latina (' + pct(tasa('América Latina y el Caribe')) + '), mientras que el de México apenas ' + pct(tasa('México')) + '. Con la regla del 70, a la tasa de Costa Rica el ingreso por habitante se duplica cada ' + anios + ' años aproximadamente.</p>' +
			lienzo(id + 'b', 470);
		grafico(id + 'a', { type: 'line', data: { labels: cr.map(function (f) { return f[0]; }), datasets: [{ data: cr.map(function (f) { return f[1]; }), borderColor: TURQ, backgroundColor: 'rgba(0, 67, 80, 0.08)', fill: true, pointRadius: 2, tension: 0 }] },
			options: { maintainAspectRatio: false, plugins: { title: titulo('Costa Rica: PIB real per cápita, ' + c0[0] + '-' + c1[0] + ' (US$ de 2015)'), legend: { display: false }, tooltip: { callbacks: { label: function (it) { return 'US$' + miles(it.raw); } } } },
				scales: { y: { beginAtZero: true, ticks: { callback: function (x) { return miles(x); } } }, x: { ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 10 } } } } });
		grafico(id + 'b', { type: 'bar', data: { labels: rk.map(function (f) { return f[0]; }), datasets: [{ data: rk.map(function (f) { return f[1]; }), backgroundColor: rk.map(function (f) { return f[0] === 'Costa Rica' ? 'rgba(0, 67, 80, 0.75)' : (f[0] === 'Mundo' || f[0] === 'América Latina y el Caribe' ? 'rgba(120, 130, 140, 0.45)' : (f[1] < 0 ? 'rgba(139, 0, 0, 0.6)' : 'rgba(31, 52, 92, 0.75)')); }), borderWidth: 0, barPercentage: 0.75 }] },
			options: { indexAxis: 'y', maintainAspectRatio: false, layout: { padding: { right: 44 } }, plugins: { title: titulo('Crecimiento promedio anual del PIB real per cápita, ' + ini + '-' + fin), legend: { display: false }, tooltip: { callbacks: { label: function (it) { return pct(it.raw, 2); } } } },
				scales: { x: { ticks: { callback: function (x) { return x + '%'; } } }, y: { ticks: { autoSkip: false, font: { size: 11 } } } } }, plugins: [etiquetasBarras(function (x) { return pct(x, 1); }, true)] });
	} };

	// Tema 19: desempleo
	S.empleo = { f: '5A', pintar: function (D, el, id) {
		var g = D.general, det = D.detalle, emp = D.empleo, tdMax = emp.reduce(function (m, f) { return f[1] > m[1] ? f : m; }, emp[0]), v = function (i, j) { return det[i] ? det[i][j] : null; };
		var oc = v(5, 1), de = v(6, 1), fuera = v(7, 1);
		el.innerHTML = '<div class="exercise-section"><div class="exercise-tag">El mercado laboral hoy</div><div class="exercise-content">' +
			'<p>Según la Encuesta Continua de Empleo del INEC para el ' + g.trimestre_ece + ' de ' + entero(g.anio_ece) + ', había <strong>' + miles(oc) + '</strong> personas ocupadas y <strong>' + miles(de) + '</strong> desempleadas. La tasa de desempleo fue de <strong>' + pct(v(2, 1)) + '</strong> (frente a ' + pct(v(2, 0)) + ' un año antes) y la tasa neta de participación de ' + pct(v(0, 1)) + '. El subempleo afectó al ' + pct(v(3, 1)) + ' de los ocupados y la informalidad al ' + pct(v(4, 1)) + '. El desempleo de las mujeres (' + pct(v(9, 1)) + ') sigue siendo mayor que el de los hombres (' + pct(v(8, 1)) + '), y su participación laboral (' + pct(v(11, 1)) + ') es mucho menor (' + pct(v(10, 1)) + ' en los hombres).</p>' +
			'<p>Verifique la tasa de desempleo con estos números: ' + miles(de) + ' / (' + miles(oc) + ' + ' + miles(de) + ') × 100 = ' + (oc && de ? (de / (oc + de) * 100).toFixed(1) + '%' : '–') + '.</p></div></div>' +
			'<h3>Menos desempleo, pero también menos participación</h3>' + lienzo(id + 'a', 320) +
			'<p>A primera vista, la evolución reciente parece una muy buena noticia: la tasa de desempleo bajó del ' + pct(tdMax[1]) + ' en el peor momento de la pandemia (' + tdMax[0] + ') a niveles mucho menores. Pero al mismo tiempo la tasa de participación cayó: una parte importante de la baja del desempleo no se explica porque más personas consiguieran trabajo, sino porque muchas dejaron de buscarlo y salieron de la fuerza de trabajo, como los trabajadores desalentados. Por eso nunca hay que mirar la tasa de desempleo sola.</p>' +
			'<h3>El desempleo no se reparte igual</h3>' +
			'<p>Según la ENAHO ' + D.anio_dp + ', la tasa de desempleo entre las personas de hogares no pobres es de ' + pct(D.pobreza[1] && D.pobreza[1][1]) + ', mientras que entre las de hogares en pobreza por ingreso llega a ' + pct(D.pobreza[2] && D.pobreza[2][1]) + '. El desempleo es, a la vez, causa y consecuencia de la pobreza (tema 16).</p>' + lienzo(id + 'b', 280);
		grafico(id + 'a', { type: 'line', data: { datasets: [
			{ label: 'Tasa de desempleo (eje izquierdo)', data: emp.map(function (f) { return { x: f[0], y: f[1] }; }), borderColor: ROJO, backgroundColor: ROJO, pointRadius: 3, tension: 0, yAxisID: 'y' },
			{ label: 'Tasa neta de participación (eje derecho)', data: emp.map(function (f) { return { x: f[0], y: f[2] }; }), borderColor: TURQ, backgroundColor: TURQ, pointRadius: 3, tension: 0, borderDash: [6, 4], yAxisID: 'y2' }] },
			options: { maintainAspectRatio: false, plugins: { title: titulo('Desempleo y participación laboral, III trimestre de cada año'), legend: { position: 'bottom', labels: leyendaLinea }, tooltip: { callbacks: { label: function (it) { return it.dataset.label.split(' (')[0] + ': ' + it.raw.y.toFixed(1) + '%'; } } } },
				scales: { x: { type: 'linear', min: emp[0][0], max: emp[emp.length - 1][0], ticks: { stepSize: 1, callback: function (x) { return x; } } },
					y: { position: 'left', min: 0, max: 25, ticks: { callback: function (x) { return x + '%'; } } }, y2: { position: 'right', min: 50, max: 65, grid: { drawOnChartArea: false }, ticks: { callback: function (x) { return x + '%'; } } } } } });
		var pb = D.pobreza;
		grafico(id + 'b', { type: 'bar', data: { labels: pb.map(function (f) { var n = f[0]; return n.length > 18 ? n.replace(' (', '\n(').split('\n') : n; }), datasets: [{ data: pb.map(function (f) { return f[1]; }), backgroundColor: pb.map(function (f, i) { return i === 0 ? 'rgba(31, 52, 92, 0.7)' : (i === 1 ? 'rgba(0, 67, 80, 0.35)' : 'rgba(139, 0, 0, 0.55)'); }), borderWidth: 0, barPercentage: 0.6 }] },
			options: { maintainAspectRatio: false, layout: { padding: { top: 14 } }, plugins: { title: titulo('Tasa de desempleo según condición de pobreza, ' + D.anio_dp), legend: { display: false } },
				scales: { y: { beginAtZero: true, ticks: { callback: function (x) { return x + '%'; } } }, x: { ticks: { maxRotation: 0, autoSkip: false, font: { size: 10 } } } } }, plugins: [etiquetasBarras(function (x) { return x.toFixed(1) + '%'; })] });
	} };

	// Tema 20: inflación y calculadora
	S.inflacion = { f: '5A', pintar: function (D, el, id) {
		var g = D.general, inf = D.inflacion, ult = inf[inf.length - 1], mt = num(g.meta_inflacion) || 3, tol = num(g.tolerancia_meta) || 1;
		el.innerHTML = '<h3>La inflación en Costa Rica</h3>' +
			'<p>Durante los años noventa y la primera década de este siglo, la inflación en Costa Rica rondaba el 10% anual o más. Desde 2009 bajó de forma sostenida y, desde 2018, el Banco Central tiene una meta de ' + pct(mt, 0) + ', con un margen de ±' + tol + ' punto (la franja del gráfico). En los últimos años, la inflación ha estado incluso por debajo de esa meta: la de ' + ult[0] + ' cerró en <strong>' + pct(ult[1], 2) + '</strong>.</p>' +
			lienzo(id + 'a', 330) +
			'<div class="calc"><p style="margin-bottom: 10px;"><strong>Calculadora de poder adquisitivo</strong></p>' +
			'<p style="font-size: 14px;">¿Cuántos colones de un año equivalen, en poder de compra, a cierto monto de otro año? La calculadora usa el IPC de diciembre de cada año, con la fórmula de este tema: monto × IPC del año final / IPC del año inicial.</p>' +
			'<div class="calc-inputs" style="grid-template-columns: repeat(3, 1fr); max-width: 640px;">' +
			'<div><label for="' + id + 'm">Monto (colones)</label><input type="number" id="' + id + 'm" min="0" step="1000" value="10000"></div>' +
			'<div><label for="' + id + 'd">De diciembre de</label><select id="' + id + 'd" class="calc-select"></select></div>' +
			'<div><label for="' + id + 'h">A diciembre de</label><select id="' + id + 'h" class="calc-select"></select></div></div>' +
			'<div class="calc-results"><div>Equivale a: <strong id="' + id + 'r">–</strong></div><div>Cambio acumulado de los precios: <strong id="' + id + 'c">–</strong></div></div>' +
			'<p style="font-size: 13px; margin-top: 12px;" id="' + id + 'f"></p></div>';
		var desde18 = inf.filter(function (f) { return f[0] >= 2018; });
		grafico(id + 'a', { type: 'line', data: { datasets: [
			{ label: 'Rango meta del BCCR', data: desde18.map(function (f) { return { x: f[0], y: mt + tol }; }), borderColor: 'rgba(0,0,0,0)', backgroundColor: 'rgba(64, 160, 170, 0.15)', pointRadius: 0, fill: '+1' },
			{ label: '', data: desde18.map(function (f) { return { x: f[0], y: mt - tol }; }), borderColor: 'rgba(0,0,0,0)', pointRadius: 0, fill: false },
			{ label: 'Inflación (diciembre a diciembre)', data: inf.map(function (f) { return { x: f[0], y: f[1] }; }), borderColor: TURQ, backgroundColor: TURQ, pointRadius: 3, tension: 0 }] },
			options: { maintainAspectRatio: false, plugins: { title: titulo('Costa Rica: inflación anual, ' + inf[0][0] + '-' + ult[0]), legend: { position: 'bottom', labels: Object.assign({}, leyendaLinea, { filter: function (it) { return !!it.text; } }) },
				tooltip: { filter: function (it) { return it.datasetIndex === 2; }, callbacks: { title: function (it) { return it[0].raw.x; }, label: function (it) { return 'Inflación: ' + it.raw.y.toFixed(2) + '%'; } } } },
				scales: { x: { type: 'linear', min: inf[0][0], max: ult[0], ticks: { stepSize: 5, callback: function (x) { return x; } } }, y: { ticks: { callback: function (x) { return x + '%'; } } } } } });
		// Índice encadenado (diciembre de 2020 = 100)
		var idx = {}, nivel = 100; idx[inf[0][0] - 1] = nivel;
		inf.forEach(function (f) { nivel *= 1 + f[1] / 100; idx[f[0]] = nivel; });
		if (idx[2020]) { var k = 100 / idx[2020]; Object.keys(idx).forEach(function (a) { idx[a] *= k; }); }
		var anios = Object.keys(idx).map(Number).sort(function (a, b) { return a - b; });
		var sd = document.getElementById(id + 'd'), sh = document.getElementById(id + 'h'), m = document.getElementById(id + 'm');
		sd.innerHTML = anios.map(function (a) { return '<option value="' + a + '">' + a + '</option>'; }).join(''); sh.innerHTML = sd.innerHTML;
		sd.value = anios.indexOf(2005) >= 0 ? 2005 : anios[0]; sh.value = anios[anios.length - 1];
		function calc() {
			var monto = parseFloat(m.value) || 0, a = +sd.value, b = +sh.value, r = monto * idx[b] / idx[a], cambio = (idx[b] / idx[a] - 1) * 100;
			document.getElementById(id + 'r').textContent = '₡' + miles(r);
			document.getElementById(id + 'c').textContent = (cambio >= 0 ? '+' : '') + cambio.toFixed(1) + '%';
			document.getElementById(id + 'f').textContent = 'Lo que se compraba con ₡' + miles(monto) + ' en diciembre de ' + a + ' costaba ₡' + miles(r) + ' en diciembre de ' + b + '.';
		}
		[sd, sh, m].forEach(function (x) { x.addEventListener('input', calc); x.addEventListener('change', calc); }); calc();
	} };

	// Tema 25: TPM
	S.tpm = { f: '6B', pintar: function (D, el, id) {
		var g = D.general, s = D.serie, mt = num(g.meta_inflacion) || 3;
		el.innerHTML = '<h3>La política monetaria en Costa Rica</h3>' + lienzo(id + 'a', 340) +
			nota('La franja es el rango meta del BCCR (' + pct(mt, 0) + ' ± 1 punto). *Último año: TPM vigente e inflación interanual más reciente.') +
			'<p>En 2020, durante la pandemia, el Banco Central bajó la TPM hasta 0.75% para abaratar el crédito y estimular la demanda agregada. En 2022 la inflación se disparó, por el alza internacional del petróleo y los alimentos, y el Banco Central subió la TPM hasta 9%: no para bajar el precio del petróleo, sino para evitar una espiral en la que el público esperara más inflación, pidiera mayores aumentos y las empresas subieran precios por anticipado. Desde marzo de 2023 la ha venido bajando, y hoy está en <strong>' + pct(g.tpm_actual, 2) + '</strong> (desde el ' + g.tpm_fecha + '). El encaje mínimo legal es de ' + pct(g.encaje_colones, 0) + ' para los depósitos en colones y de ' + pct(g.encaje_dolares, 0) + ' para los depósitos en dólares.</p>' +
			'<p>Pero la inflación cayó más de lo esperado: a ' + g.inflacion_ultima_mes + ' acumulaba ' + g.meses_bajo_meta + ' meses por debajo del rango meta. Algunos analistas, y el propio FMI, han considerado que la política monetaria se mantuvo demasiado restrictiva. El Banco Central ha argumentado que buena parte de la baja inflación se debió a choques externos, como la caída de los precios de las materias primas y la apreciación del colón, sobre los que la política monetaria tiene poca capacidad de acción. Es un ejemplo de los rezagos y de las dificultades de la política de estabilización que se discuten en este tema.</p>';
		grafico(id + 'a', { type: 'line', data: { labels: s.map(function (f) { return f[0]; }), datasets: [
			{ label: '', data: s.map(function () { return mt + 1; }), borderColor: 'rgba(0,0,0,0)', backgroundColor: 'rgba(64, 160, 170, 0.15)', pointRadius: 0, fill: '+1' },
			{ label: '', data: s.map(function () { return mt - 1; }), borderColor: 'rgba(0,0,0,0)', pointRadius: 0, fill: false },
			{ label: 'Tasa de Política Monetaria (al cierre del año)', data: s.map(function (f) { return f[1]; }), borderColor: NAVY, backgroundColor: NAVY, borderWidth: 2.5, pointRadius: 4, tension: 0 },
			{ label: 'Inflación (diciembre a diciembre)', data: s.map(function (f) { return f[2]; }), borderColor: VINO, backgroundColor: VINO, borderWidth: 2.5, pointRadius: 4, tension: 0 }] },
			options: { maintainAspectRatio: false, plugins: { title: titulo('Costa Rica: TPM e inflación, ' + s[0][0] + '-' + s[s.length - 1][0].replace('*', '')), legend: { position: 'bottom', labels: Object.assign({}, leyendaLinea, { filter: function (i) { return !!i.text; } }) },
				tooltip: { filter: function (i) { return i.datasetIndex > 1; }, callbacks: { label: function (it) { return it.dataset.label.split(' (')[0] + ': ' + it.raw.toFixed(2) + '%'; } } } },
				scales: { y: { ticks: { callback: function (v) { return v + '%'; } } } } } });
	} };

	// Temas 23 y 26: deuda pública
	function graficoDeuda(De, cid) {
		grafico(cid, { type: 'line', data: { labels: De.map(function (f) { return f[0]; }), datasets: [
			{ label: 'Deuda del Gobierno Central (% del PIB, diciembre)', data: De.map(function (f) { return f[1]; }), borderColor: NAVY, backgroundColor: NAVY, borderWidth: 2.5, pointRadius: 4, tension: 0 },
			{ label: 'Umbral del escenario más restrictivo de la regla fiscal (60%)', data: De.map(function () { return 60; }), borderColor: VINO, borderWidth: 1.5, borderDash: [6, 4], pointRadius: 0 }] },
			options: { maintainAspectRatio: false, layout: { padding: { top: 10 } }, plugins: { title: titulo('Costa Rica: deuda del Gobierno Central, % del PIB'), legend: { position: 'bottom', labels: leyendaLinea }, tooltip: { callbacks: { label: function (it) { return it.dataset.label.split(' (')[0] + ': ' + it.raw.toFixed(1) + '%'; } } } },
				scales: { x: { offset: true }, y: { suggestedMin: 54, suggestedMax: 70, ticks: { callback: function (v) { return v + '%'; } } } } },
			plugins: [{ id: 'etqDeuda', afterDatasetsDraw: function (c) { var ctx = c.ctx; ctx.save(); c.getDatasetMeta(0).data.forEach(function (pt, j) { caja(ctx, De[j][1].toFixed(1) + '%', pt.x, De[j][1] < 60 ? pt.y + 16 : pt.y - 15, NAVY); }); ctx.restore(); } }] });
	}
	function textoDeuda(D) {
		var g = D.general, De = D.deuda, ud = De[De.length - 1], pd = De[De.length - 2] || ud;
		return '<p>En Costa Rica, la deuda del Gobierno Central bajó de 67% del PIB en 2021 a ' + pct(pd[1]) + ' en ' + pd[0] + ', y en ' + ud[0] + ' fue de <strong>' + pct(ud[1]) + '</strong>: ' + pct(g.deuda_interna) + ' de deuda interna y ' + pct(g.deuda_externa) + ' de deuda externa. Cruzar el 60% importa por la regla fiscal, que limita el crecimiento del gasto según el nivel de deuda.</p>';
	}
	S.deuda = { f: '6C', pintar: function (D, el, id) {
		el.innerHTML = '<h3>La deuda pública de Costa Rica</h3>' + lienzo(id + 'a', 310) + textoDeuda(D);
		graficoDeuda(D.deuda, id + 'a');
	} };

	// Tema 26: balances, deuda y regla fiscal
	S.fiscal = { f: '6C', pintar: function (D, el, id) {
		var g = D.general, F = D.fiscal, uf = F[F.length - 1];
		el.innerHTML = '<h3>La política fiscal en Costa Rica</h3>' +
			'<p>El <strong>saldo presupuestario</strong> es la diferencia entre lo que el gobierno recibe y lo que gasta en un año. El <strong>balance primario</strong> compara los ingresos con los gastos sin contar los intereses de la deuda; el <strong>balance financiero</strong> incluye también los intereses. La diferencia entre ambos es lo que cuesta la deuda acumulada en el pasado.</p>' +
			lienzo(id + 'a', 340) + nota('Gobierno Central. Balance primario − intereses = balance financiero (con diferencias de redondeo). Los intereses se muestran como negativos porque restan.') +
			'<p>En ' + entero(g.fiscal_anio) + ', el Gobierno Central recaudó el equivalente a ' + pct(g.ingresos_pib) + ' del PIB (' + pct(g.tributarios_pib) + ' en impuestos) y gastó ' + pct(g.gasto_primario_pib) + ' sin contar intereses: un <strong>superávit primario</strong>. Pero los intereses se llevaron otro ' + pct(uf[2]) + ' del PIB, así que el balance financiero terminó en un <strong>déficit</strong> de ' + pct(Math.abs(uf[3])) + '. Los países de la OCDE pagan en promedio alrededor de 2% del PIB en intereses.</p>' +
			lienzo(id + 'b', 310) + textoDeuda(D) +
			'<h3>La regla fiscal</h3>' +
			'<p>La Ley de Fortalecimiento de las Finanzas Públicas (Ley 9635, de 2018) creó una <strong>regla fiscal</strong>: el gasto puede crecer solo una fracción del crecimiento promedio del PIB nominal de los cuatro años previos, y mientras más alta la deuda, más pequeña la fracción. Para el presupuesto de ' + entero(g.regla_anio) + ', con una deuda de ' + pct(g.regla_deuda) + ', ni el gasto total ni el gasto corriente pueden crecer más de <strong>' + pct(g.regla_limite, 2) + '</strong>. Es, en la práctica, lo contrario de un estabilizador automático: limita el gasto aunque la economía se desacelere. Pruebe con otros niveles de deuda:</p>' +
			'<div class="simulador"><p class="oada-tit">¿Cuánto puede crecer el gasto?</p>' +
			'<div class="sim-controles regla-controles"><div class="sim-slider"><label for="' + id + 'rd">Deuda/PIB al cierre del año anterior: <strong id="' + id + 'rdT"></strong></label><input type="range" id="' + id + 'rd" min="15" max="80" step="0.1"></div>' +
			'<div class="sim-slider"><label for="' + id + 'rp">Crecimiento promedio del PIB nominal (4 años): <strong id="' + id + 'rpT"></strong></label><input type="range" id="' + id + 'rp" min="0" max="12" step="0.01"></div></div>' +
			'<div class="regla-escala" id="' + id + 'esc"><div class="re-tramo re-a" data-esc="A"><b>A</b><span>menos de 30%</span><small>gasto corriente: 100% del promedio</small></div><div class="re-tramo re-b" data-esc="B"><b>B</b><span>30% a 45%</span><small>gasto corriente: 85%</small></div><div class="re-tramo re-c" data-esc="C"><b>C</b><span>45% a 60%</span><small>gasto corriente: 75%</small></div><div class="re-tramo re-d" data-esc="D"><b>D</b><span>60% o más</span><small>gasto total y corriente: 65%</small></div></div>' +
			'<div class="regla-barras"><div class="rb-fila"><span class="rb-etq">Crecimiento del PIB nominal</span><div class="rb-pista"><div class="rb-barra rb-pib" id="' + id + 'bp"></div></div><strong id="' + id + 'vp"></strong></div>' +
			'<div class="rb-fila"><span class="rb-etq" id="' + id + 'el">Tope al crecimiento del gasto</span><div class="rb-pista"><div class="rb-barra rb-lim" id="' + id + 'bl"></div></div><strong id="' + id + 'vl"></strong></div></div>' +
			'<p class="oada-texto" id="' + id + 'rt"></p><div class="oada-botones"><button type="button" id="' + id + 'rr">Volver al caso de Costa Rica ' + entero(g.regla_anio) + '</button></div></div>';
		grafico(id + 'a', { type: 'bar', data: { labels: F.map(function (f) { return f[0]; }), datasets: [
			{ label: 'Balance primario', data: F.map(function (f) { return f[1]; }), backgroundColor: 'rgba(0, 67, 80, 0.75)', borderColor: TURQ, borderWidth: 0 },
			{ label: 'Intereses de la deuda', data: F.map(function (f) { return f[2] === null ? null : -f[2]; }), backgroundColor: 'rgba(31, 52, 92, 0.35)', borderColor: NAVY, borderWidth: 0 },
			{ label: 'Balance financiero', data: F.map(function (f) { return f[3]; }), backgroundColor: 'rgba(122, 24, 40, 0.8)', borderColor: VINO, borderWidth: 0 }] },
			options: { maintainAspectRatio: false, plugins: { title: titulo('Costa Rica: balances del Gobierno Central, % del PIB'), legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 12 } } }, tooltip: { callbacks: { label: function (it) { return it.dataset.label + ': ' + it.raw.toFixed(1) + '%'; } } } },
				scales: { y: { suggestedMin: -6, suggestedMax: 3.5, ticks: { callback: function (v) { return v + '%'; } }, grid: { color: function (c) { return c.tick.value === 0 ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.08)'; } } } } },
			plugins: [{ id: 'etqF', afterDatasetsDraw: function (c) { var ctx = c.ctx; ctx.save(); c.data.datasets.forEach(function (ds, i) { c.getDatasetMeta(i).data.forEach(function (bar, j) { var val = ds.data[j]; if (val === null) return; caja(ctx, val.toFixed(1) + '%', bar.x, val >= 0 ? bar.y - 10 : bar.y + 10, ds.borderColor); }); }); ctx.restore(); } }] });
		graficoDeuda(D.deuda, id + 'b');
		var R = { deuda: num(g.regla_deuda) || 60.4, pib: num(g.regla_crec_pib) || 6.28 }, $ = function (s) { return document.getElementById(id + s); };
		function regla() {
			var d = +$('rd').value, gp = +$('rp').value, esc = d < 30 ? 'A' : (d < 45 ? 'B' : (d < 60 ? 'C' : 'D')), f = { A: 1, B: 0.85, C: 0.75, D: 0.65 }[esc], lim = f * gp, mx = Math.max(gp, 1);
			$('rdT').textContent = d.toFixed(1) + '%'; $('rpT').textContent = gp.toFixed(2) + '%';
			el.querySelectorAll('.re-tramo').forEach(function (t) { t.classList.toggle('activo', t.getAttribute('data-esc') === esc); });
			$('bp').style.width = (gp / mx * 100) + '%'; $('bl').style.width = (lim / mx * 100) + '%';
			$('vp').textContent = gp.toFixed(2) + '%'; $('vl').textContent = lim.toFixed(2) + '%';
			$('el').textContent = esc === 'D' ? 'Tope al gasto total y corriente' : 'Tope al gasto corriente';
			var txt = 'Escenario ' + esc + ': con una deuda de ' + d.toFixed(1) + '% del PIB, ' + (esc === 'D' ? 'el gasto total y el gasto corriente no pueden' : 'el gasto corriente no puede') + ' crecer más ' + (esc === 'A' ? 'que el promedio de crecimiento del PIB nominal' : 'del ' + Math.round(f * 100) + '% del promedio de crecimiento del PIB nominal (' + Math.round(f * 100) + '% × ' + gp.toFixed(2) + '% = ' + lim.toFixed(2) + '%)') + '.';
			$('rt').textContent = txt + (esc === 'D' ? ' Es el único escenario que limita también la inversión pública.' : ' La inversión (gasto de capital) no queda limitada por la regla.');
		}
		function reset() { $('rd').value = R.deuda; $('rp').value = R.pib; regla(); }
		$('rd').addEventListener('input', regla); $('rp').addEventListener('input', regla); $('rr').addEventListener('click', reset); reset();
	} };

	// Tema 27: exportaciones
	S.exportaciones = { f: '7A', pintar: function (D, el, id) {
		var g = D.general, E = D.exp, col = { bien: 'rgba(31, 52, 92, 0.75)', servicio: 'rgba(0, 67, 80, 0.6)' };
		el.innerHTML = '<h3>La ventaja comparativa de Costa Rica</h3>' +
			'<p>A fines de los setenta, cuatro productos primarios (café, banano, carne y azúcar) eran dos terceras partes de las exportaciones de bienes de Costa Rica. Tras la crisis de esos años, el país apostó por diversificar, atraer inversión extranjera y crear zonas francas. En ' + entero(g.bienes_anio) + ' se exportaron bienes por $' + miles(g.bienes_total) + ' millones, a ' + g.mercados + ' mercados y con más de ' + miles(g.productos) + ' productos. Solo el sector de equipo de precisión y médico representó el ' + pct(g.medico_pct) + ', y el régimen de zona franca genera alrededor del ' + pct(g.zona_franca_pct, 0) + ' de las exportaciones de bienes.</p>' +
			lienzo(id + 'a', 300) + nota('Participación en las exportaciones totales de bienes y servicios, sin incluir viajes (turismo).') +
			'<p>Costa Rica no tenía, en los setenta, una ventaja evidente en dispositivos médicos o en servicios empresariales: la construyó con educación, estabilidad e incentivos. La ventaja comparativa no es algo fijo; cambia con la inversión en capital humano y físico. El debate actual es cuánto de esa producción está encadenada con empresas locales y cuánto le cuestan al país los incentivos de las zonas francas.</p>';
		grafico(id + 'a', { type: 'bar', data: { labels: E.map(function (f) { return f[0]; }), datasets: [{ data: E.map(function (f) { return f[1]; }), backgroundColor: E.map(function (f) { return col[f[2]] || 'rgba(0,0,0,0.15)'; }), borderWidth: 0 }] },
			options: { indexAxis: 'y', maintainAspectRatio: false, plugins: { title: titulo('¿Qué exporta Costa Rica? (' + entero(g.exportaciones_anio || g.bienes_anio) + ')'), legend: { display: false }, tooltip: { callbacks: { label: function (it) { return it.raw + '% de las exportaciones'; } } } },
				scales: { x: { beginAtZero: true, suggestedMax: Math.max.apply(null, E.map(function (f) { return f[1]; })) * 1.3, ticks: { callback: function (v) { return v + '%'; } } }, y: { ticks: { font: { size: 11 }, callback: function (v) { var t = this.getLabelForValue(v); return t.length > 26 ? t.split(',')[0] + '…' : t; } } } } },
			plugins: [{ id: 'etqExp', afterDatasetsDraw: function (c) { var ctx = c.ctx; ctx.save(); ctx.font = '11px Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#23394a'; c.getDatasetMeta(0).data.forEach(function (b, j) { ctx.fillText(E[j][1] + '% ' + (E[j][2] === 'servicio' ? '(servicio)' : (E[j][2] === 'bien' ? '(bien)' : '')), b.x + 6, b.y); }); ctx.restore(); } }] });
	} };

	// Tema 28: balanza de pagos
	S.balanza = { f: '7B', pintar: function (D, el, id) {
		var g = D.general, b = D.bp, ied = b.ied_pasivos - b.ied_activos, cart = b.cartera_pasivos - b.cartera_activos, otros = -b.cuenta_financiera - ied - cart, anio = entero(g.bp_anio);
		var xn = b.bienes + b.servicios;
		el.innerHTML = '<h3>Los flujos de Costa Rica con el mundo</h3>' +
			'<p>Así se vio la balanza de pagos de Costa Rica en ' + anio + ', en millones de dólares. Cada barra muestra cuántos dólares netos entraron (hacia arriba) o salieron (hacia abajo) por cada concepto:</p>' +
			lienzo(id + 'a', 400) + nota('Cifras preliminares del BCCR. "Otros flujos financieros" incluye préstamos, depósitos, créditos comerciales y derivados.') +
			'<p>Costa Rica le compra al mundo más bienes de los que le vende, pero tiene un superávit enorme en servicios, como el turismo y los servicios empresariales. Sumando bienes y servicios, las exportaciones netas fueron de $' + miles(xn) + ' millones. Casi todo ese superávit se va en el <strong>ingreso primario</strong>: las utilidades que las empresas extranjeras instaladas en el país envían a sus casas matrices. El resultado fue un saldo en cuenta corriente de $' + miles(b.cuenta_corriente) + ' millones.</p>' +
			'<p>Por el lado de los activos, entró mucha inversión extranjera directa ($' + miles(ied) + ' millones netos), mientras que los costarricenses, en especial los fondos de pensiones, compraron acciones y bonos en el exterior. La diferencia terminó en las reservas del Banco Central ($' + miles(b.activos_reserva) + ' millones), que también son activos en el exterior. Así se cumple, en la práctica, la identidad NCO = XN: cada dólar que entra por el comercio termina convertido en algún activo.</p>';
		var pasos = [['Bienes', b.bienes], ['Servicios', b.servicios], ['Ingreso primario', b.ingreso_primario], ['Ingreso secundario', b.ingreso_secundario], ['= Cuenta corriente', null, 'total'],
			['Cuenta de capital', b.cuenta_capital], ['Inversión directa', ied], ['Inversión de cartera', cart], ['Otros flujos financieros', otros], ['Errores y omisiones', b.errores_omisiones], ['= Suben las reservas', null, 'total']];
		var acc = 0, datos = [], colores = [], etq = [];
		pasos.forEach(function (p) { if (p[2] === 'total') { datos.push([0, acc]); colores.push(NAVY); etq.push(acc); } else { datos.push([acc, acc + p[1]]); colores.push(p[1] >= 0 ? 'rgba(0, 67, 80, 0.75)' : 'rgba(122, 24, 40, 0.8)'); etq.push(p[1]); acc += p[1]; } });
		grafico(id + 'a', { type: 'bar', data: { labels: pasos.map(function (p) { return p[0]; }), datasets: [{ data: datos, backgroundColor: colores, borderWidth: 0, barPercentage: 0.75 }] },
			options: { maintainAspectRatio: false, layout: { padding: { top: 16 } }, plugins: { title: titulo('Costa Rica: balanza de pagos ' + anio + ' (millones de US$)'), legend: { display: false }, tooltip: { callbacks: { label: function (it) { return miles(etq[it.dataIndex]) + ' millones de US$'; } } } },
				scales: { x: { ticks: { maxRotation: 45, autoSkip: false, font: { size: 10 }, callback: function (val) { var t = this.getLabelForValue(val); return t.length > 16 ? t.split(' ').reduce(function (a, w) { var l = a[a.length - 1]; if ((l + ' ' + w).trim().length > 14) a.push(w); else a[a.length - 1] = (l + ' ' + w).trim(); return a; }, ['']) : t; } } },
					y: { ticks: { callback: function (val) { return miles(val); } }, grid: { color: function (c) { return c.tick.value === 0 ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.08)'; } } } } },
			plugins: [{ id: 'cascLbl', afterDatasetsDraw: function (c) { var ctx = c.ctx; ctx.save(); c.getDatasetMeta(0).data.forEach(function (bar, j) { var top = Math.min(bar.y, bar.base), bot = Math.max(bar.y, bar.base), arriba = etq[j] >= 0; caja(ctx, (etq[j] > 0 && pasos[j][2] !== 'total' ? '+' : '') + miles(etq[j]), bar.x, arriba ? top - 10 : bot + 10, pasos[j][2] === 'total' ? NAVY : (arriba ? TURQ : VINO)); }); ctx.restore(); } }] });
	} };

	// Tema 28: tipo de cambio y Big Mac
	S.tipocambio = { f: '7B', pintar: function (D, el, id) {
		var g = D.general, TC = D.tc, BM = D.bigmac, us = num(g.bigmac_us_usd), crU = num(g.bigmac_cr_usd), est = crU > us ? 'sobrevaluado' : 'subvaluado', bmPct = Math.round(Math.abs(crU / us - 1) * 100), ult = TC[TC.length - 1], H = D.bmhist || [], adj = H.length ? H[H.length - 1][2] : null;
		el.innerHTML = '<h3>El tipo de cambio en Costa Rica</h3>' +
			'<div class="oada-botones" id="' + id + 'bt"><button type="button" data-rango="todo" class="activo">1960 a hoy</button><button type="button" data-rango="crisis">Acercar: la crisis de 1980</button></div>' +
			lienzo(id + 'a', 360) + nota('Colones por dólar, promedio anual. Las franjas marcan los regímenes cambiarios.') +
			'<p>Por décadas, Costa Rica mantuvo un tipo de cambio fijo. Con la crisis de 1980 llegó una devaluación enorme: entre 1980 y 1986 el dólar pasó de ₡8.57 a casi ₡56. Después, por unos veinte años, el colón se fue depreciando poco a poco con las <strong>minidevaluaciones</strong>. En 2006 se pasó a un sistema de <strong>bandas</strong>, y desde febrero de 2015 rige la <strong>flotación administrada</strong>: el tipo de cambio lo definen la oferta y la demanda, pero el Banco Central puede intervenir para evitar movimientos bruscos. Después de llegar a ₡' + Math.round(num(g.tc_max_2022)) + ' en 2022, el colón se apreció: el ' + g.tc_reciente_fecha + ' el tipo de cambio era de ₡' + Math.round(num(g.tc_reciente)) + ' por dólar.</p>' +
			'<h3>El índice Big Mac hoy</h3>' + lienzo(id + 'b', 420) + nota('Fuente: The Economist, Big Mac Index. La línea marca el precio en Estados Unidos.') +
			'<p>En ' + g.bigmac_fecha + ', una Big Mac costaba ₡' + miles(g.bigmac_cr_colones) + ' en Costa Rica: $' + crU.toFixed(2) + ' al tipo de cambio de ese momento, frente a $' + us.toFixed(2) + ' en Estados Unidos. El tipo de cambio real en Big Macs era ε = ' + crU.toFixed(2) + ' / ' + us.toFixed(2) + ' = ' + (crU / us).toFixed(2) + ', y según el índice el colón estaría <strong>' + est + '</strong> en un ' + bmPct + '% frente al dólar. Pruebe esos números en el simulador de arriba.</p>' +
			(H.length ? '<h3>El colón a lo largo del tiempo</h3>' + lienzo(id + 'c', 340) + nota('Fuente: The Economist, Big Mac Index. Barras: índice sin ajustar; línea: índice ajustado por PIB per cápita (disponible para Costa Rica desde 2021).') +
			'<p>El índice ha cambiado varias veces de signo. Al final de las minidevaluaciones y en los primeros meses de las bandas (2005-2007), el colón aparecía subvaluado, hasta en 27%. Entre 2008 y mediados de 2014 pasó a estar levemente sobrevaluado. Desde mediados de 2014, y ya con la flotación administrada a partir de 2015, volvió a mostrarse subvaluado durante casi una década, con más de 20% entre 2019 y 2022. Con la fuerte apreciación desde 2023, en 2026 el índice mostró, por primera vez en más de una década, un colón claramente sobrevaluado.</p>' +
			'<p>El episodio confirma que la PPA explica sobre todo el largo plazo. Entre julio de 2022 y julio de 2026, la Big Mac subió 19% en Costa Rica y 21% en Estados Unidos: casi lo mismo, así que según la PPA el tipo de cambio debería haberse mantenido estable. En cambio, pasó de ₡678 a ₡450 por dólar, empujado por los flujos de capital, el turismo, la inversión extranjera y la política del Banco Central.</p>' : '') +
			'<p>Además, el índice es solo una aproximación: el precio de una hamburguesa incluye salarios, alquileres e impuestos locales que no se comercian entre países. En los países ricos esos costos son más altos, así que es normal que ahí la Big Mac sea más cara. Por eso The Economist publica también un <strong>índice ajustado por PIB per cápita</strong>' + (adj !== null ? ': con ese ajuste, el colón aparece <strong>' + (adj >= 0 ? 'sobrevaluado' : 'subvaluado') + ' en un ' + Math.round(Math.abs(adj)) + '%</strong>' : '') + '. Para profundizar: <a href="docs/Sequeira-Benavides (2026) - Indice Big Mac y PPA.pdf" target="_blank">nota técnica sobre el Índice Big Mac y la PPA (PDF)</a>.</p>';
		var REG = [[1960, 1980.5, 'Fijo', 'rgba(31,52,92,0.05)'], [1980.5, 1984.5, 'Crisis', 'rgba(122,24,40,0.10)'], [1984.5, 2006.5, 'Minidevaluaciones', 'rgba(110,92,136,0.08)'], [2006.5, 2014.5, 'Bandas', 'rgba(0,67,80,0.08)'], [2014.5, 2100, 'Flotación', 'rgba(31,52,92,0.08)']], tcChart = null;
		function pintarTC(rango) {
			var datos = TC.filter(function (f) { return rango === 'todo' || (f[0] >= 1974 && f[0] <= 1992); }).map(function (f) { return { x: f[0], y: f[1] }; });
			var xmin = rango === 'todo' ? 1960 : 1974, xmax = rango === 'todo' ? ult[0] + 1 : 1992, marcas = rango === 'todo' ? [1980, 1986, 2022, ult[0]] : [1980, 1982, 1986, 1990];
			if (tcChart) tcChart.destroy();
			tcChart = grafico(id + 'a', { type: 'line', data: { datasets: [{ data: datos, borderColor: NAVY, backgroundColor: NAVY, borderWidth: 2.5, pointRadius: rango === 'todo' ? 0 : 3, tension: 0 }] },
				options: { maintainAspectRatio: false, animation: { duration: 400 }, layout: { padding: { top: 24 } }, plugins: { legend: { display: false }, tooltip: { callbacks: { title: function (i) { return String(i[0].raw.x); }, label: function (it) { return '₡' + it.raw.y.toFixed(2) + ' por dólar'; } } } },
					scales: { x: { type: 'linear', min: xmin, max: xmax, ticks: { stepSize: rango === 'todo' ? 10 : 2, callback: function (v) { return String(v); } } }, y: { beginAtZero: true, suggestedMax: rango === 'todo' ? 700 : 100, ticks: { callback: function (v) { return '₡' + v; } } } } },
				plugins: [{ id: 'tcReg', beforeDatasetsDraw: function (c) { var x = c.scales.x, y = c.scales.y, ctx = c.ctx; ctx.save(); ctx.font = '11px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
					REG.forEach(function (r) { var a = Math.max(r[0], x.min), b2 = Math.min(r[1], x.max); if (b2 <= a) return; var pa = x.getPixelForValue(a), pb = x.getPixelForValue(b2); ctx.fillStyle = r[3]; ctx.fillRect(pa, y.top, pb - pa, y.bottom - y.top); ctx.fillStyle = '#6b6b6b'; if (pb - pa > ctx.measureText(r[2]).width + 6) ctx.fillText(r[2], (pa + pb) / 2, y.top + 4); });
					ctx.restore(); }, afterDatasetsDraw: function (c) { var x = c.scales.x, y = c.scales.y, ctx = c.ctx; ctx.save();
					marcas.forEach(function (a) { var f = TC.filter(function (t) { return t[0] === a; })[0]; if (!f) return; caja(ctx, '₡' + (f[1] < 100 ? f[1].toFixed(2) : Math.round(f[1])) + ' (' + a + ')', x.getPixelForValue(a) + (a === ult[0] ? -34 : (a === 2022 && rango === 'todo' ? -48 : 0)), y.getPixelForValue(f[1]) + (a === 2022 && rango === 'todo' ? 2 : -14), NAVY); });
					ctx.restore(); } }] });
		}
		document.querySelectorAll('#' + id + 'bt button').forEach(function (bt) { bt.addEventListener('click', function () { document.querySelectorAll('#' + id + 'bt button').forEach(function (x) { x.classList.remove('activo'); }); bt.classList.add('activo'); pintarTC(bt.getAttribute('data-rango')); }); });
		pintarTC('todo');
		grafico(id + 'b', { type: 'bar', data: { labels: BM.map(function (f) { return f[0]; }), datasets: [{ data: BM.map(function (f) { return f[1]; }), backgroundColor: BM.map(function (f) { return f[0] === 'Costa Rica' ? '#A8606F' : (f[0] === 'Estados Unidos' ? '#5E7395' : '#E2E5E9'); }), borderWidth: 0 }] },
			options: { indexAxis: 'y', maintainAspectRatio: false, plugins: { title: titulo('Precio de una Big Mac en dólares (' + g.bigmac_fecha + ')'), legend: { display: false }, tooltip: { callbacks: { label: function (it) { return '$' + it.raw.toFixed(2); } } } },
				scales: { x: { beginAtZero: true, suggestedMax: 10, ticks: { callback: function (val) { return '$' + val; } } }, y: { ticks: { font: { size: 12 } } } } },
			plugins: [{ id: 'bmLbl', afterDatasetsDraw: function (c) { var x = c.scales.x, y = c.scales.y, ctx = c.ctx; ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#5E7395'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x.getPixelForValue(us), y.top); ctx.lineTo(x.getPixelForValue(us), y.bottom); ctx.stroke(); ctx.setLineDash([]);
				ctx.font = '11px Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; c.getDatasetMeta(0).data.forEach(function (bar, j) { ctx.fillStyle = BM[j][0] === 'Costa Rica' ? '#8A4A57' : '#444'; ctx.fillText('$' + BM[j][1].toFixed(2), bar.x + 5, bar.y); }); ctx.restore(); } }] });
		if (H.length) grafico(id + 'c', { type: 'bar', data: { labels: H.map(function (f) { return f[0]; }), datasets: [
				{ type: 'line', label: 'Índice ajustado por PIB per cápita', data: H.map(function (f) { return f[2]; }), borderColor: VINO, backgroundColor: VINO, borderWidth: 2, pointRadius: 2.5, order: 0 },
				{ label: 'Índice Big Mac', data: H.map(function (f) { return f[1]; }), backgroundColor: H.map(function (f) { return f[1] >= 0 ? 'rgba(0, 67, 80, 0.75)' : 'rgba(110, 92, 136, 0.65)'; }), borderWidth: 0, order: 1 }] },
			options: { maintainAspectRatio: false, plugins: { title: titulo('Costa Rica: sobrevaluación (+) o subvaluación (−) del colón'), legend: { position: 'bottom', labels: { boxWidth: 14, font: { size: 12 } } },
					tooltip: { callbacks: { label: function (it) { return it.dataset.label + ': ' + (it.raw > 0 ? '+' : '') + it.raw.toFixed(1) + '%'; } } } },
				scales: { x: { ticks: { autoSkip: false, maxRotation: 0, callback: function (val) { var y = H[val][0].slice(0, 4); return (val === 0 || H[val - 1][0].slice(0, 4) !== y) && +y % 4 === 0 ? y : ''; } }, grid: { display: false } },
					y: { ticks: { callback: function (val) { return (val > 0 ? '+' : '') + val + '%'; } }, grid: { color: function (c) { return c.tick.value === 0 ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.08)'; } } } } } });
	} };

	// ---------- Arranque ----------
	var cajas = Array.prototype.slice.call(document.querySelectorAll('[data-cr]'));
	if (!cajas.length) return;
	var archivos = {};
	cajas.forEach(function (el) { var s = S[el.getAttribute('data-cr')]; if (s) (archivos[s.f] = archivos[s.f] || []).push(el); });
	function fallo(els, motivo) {
		els.forEach(function (el) { el.innerHTML = '<p class="cr-nota">No se pudieron cargar los datos actualizados de Costa Rica en este momento.</p>'; });
		if (window.console) console.warn('ec-datos:', motivo);
	}
	Object.keys(archivos).forEach(function (f) {
		var els = archivos[f];
		if (typeof XLSX === 'undefined' || !window.fetch) { fallo(els, 'sin XLSX'); return; }
		fetch('datos/' + f + '-datos.xlsx?t=' + Date.now(), { cache: 'no-store' })
			.then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
			.then(function (buf) {
				var D = LECTORES[f](XLSX.read(buf, { type: 'array' }));
				els.forEach(function (el, i) {
					try { S[el.getAttribute('data-cr')].pintar(D, el, 'cr' + f + el.getAttribute('data-cr') + i); }
					catch (e) { fallo([el], e); }
				});
			})
			.catch(function (e) { fallo(els, e); });
	});
})();
