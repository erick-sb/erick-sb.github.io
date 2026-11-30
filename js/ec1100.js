/* Gráficos interactivos de EC1100 (teoría). Todos los datos están en este archivo
   o en la página: no dependen de archivos de Excel.
   Requiere Chart.js. Cada motor recibe un objeto de configuración con los id
   de los elementos de la página. */
window.EC = (function () {
	var C = { navy: '#1f345c', vino: '#7A1828', turq: '#004350', morado: '#6E5C88', gris: '#9a9a9a', texto: '#23394a' };
	var AREA = { ec: 'rgba(0,67,80,0.18)', ep: 'rgba(110,92,136,0.22)', pie: 'rgba(122,24,40,0.20)', gan: 'rgba(0,67,80,0.22)', per: 'rgba(122,24,40,0.22)', suave: 'rgba(31,52,92,0.06)' };

	function $(id) { return document.getElementById(id); }
	function num(v, d) {
		d = d || 0;
		var s = Math.abs(v).toFixed(d).split('.');
		if (s[1] && /^0+$/.test(s[1])) s = [s[0]];
		s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
		return (v < 0 ? '−' : '') + s.join('.');
	}
	function caja(ctx, txt, x, y, color, font, align) {
		ctx.font = font || '12px Arial';
		var w = ctx.measureText(txt).width, a = align || 'center';
		var x0 = a === 'left' ? x - 3 : a === 'right' ? x - w - 3 : x - w / 2 - 3;
		ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.fillRect(x0, y - 9, w + 6, 18);
		ctx.fillStyle = color; ctx.textAlign = a; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y);
	}
	// Plugin común: áreas ($polys), líneas guía ($guias) y etiquetas ($etq)
	var decor = {
		id: 'ecDecor',
		beforeDatasetsDraw: function (c) {
			var x = c.scales.x, y = c.scales.y, ctx = c.ctx; ctx.save();
			(c.$polys || []).forEach(function (p) {
				if (!p.pts || p.pts.length < 3) return;
				ctx.beginPath();
				p.pts.forEach(function (q, i) { var px = x.getPixelForValue(q[0]), py = y.getPixelForValue(q[1]); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); });
				ctx.closePath(); ctx.fillStyle = p.c; ctx.fill();
			});
			(c.$guias || []).forEach(function (g) {
				ctx.beginPath(); ctx.setLineDash([4, 4]); ctx.strokeStyle = g.c || '#999'; ctx.lineWidth = 1;
				ctx.moveTo(x.getPixelForValue(g.x1), y.getPixelForValue(g.y1)); ctx.lineTo(x.getPixelForValue(g.x2), y.getPixelForValue(g.y2)); ctx.stroke();
			});
			ctx.restore();
		},
		afterDatasetsDraw: function (c) {
			var x = c.scales.x, y = c.scales.y, ctx = c.ctx; ctx.save(); ctx.setLineDash([]);
			(c.$etq || []).forEach(function (e) { caja(ctx, e.t, x.getPixelForValue(e.x) + (e.dx || 0), y.getPixelForValue(e.y) + (e.dy || 0), e.c || C.texto, e.f, e.a); });
			ctx.restore();
		}
	};
	function grafico(id, o) {
		return new Chart($(id).getContext('2d'), {
			type: 'scatter', data: { datasets: [] },
			options: {
				maintainAspectRatio: false, animation: { duration: o.anim === undefined ? 300 : o.anim },
				plugins: { legend: { display: !!o.leyenda, labels: { usePointStyle: true, pointStyle: 'line', pointStyleWidth: 26, font: { size: 12 }, filter: function (it) { return !!it.text; } } }, tooltip: { enabled: false }, title: o.titulo ? { display: true, text: o.titulo, font: { size: 15, weight: 'bold' }, color: C.texto } : { display: false } },
				scales: {
					x: { type: 'linear', min: 0, max: o.xmax, title: { display: true, text: o.xlab }, ticks: { maxTicksLimit: 8, callback: function (v) { return num(v, o.xdec || 0); } }, grid: { color: 'rgba(0,0,0,0.05)' } },
					y: { type: 'linear', min: 0, max: o.ymax, title: { display: true, text: o.ylab }, ticks: { maxTicksLimit: 8, callback: function (v) { return (o.ypre || '') + num(v, o.ydec || 0); } }, grid: { color: 'rgba(0,0,0,0.05)' } }
				}
			},
			plugins: [decor]
		});
	}
	function linea(pts, color, o) {
		o = o || {};
		return { type: 'line', label: o.label || '', data: pts.map(function (p) { return { x: p[0], y: p[1] }; }), borderColor: color, backgroundColor: color, borderWidth: o.w || 2.5, borderDash: o.dash || [], pointRadius: 0, tension: o.tension || 0, fill: false, order: o.order || 2 };
	}
	function punto(x, y, color, r) { return { type: 'scatter', label: '', data: [{ x: x, y: y }], backgroundColor: color || C.navy, pointRadius: r || 5, order: 0 }; }
	function curva(f, a, b, n) { var pts = [], i, x; n = n || 80; for (i = 0; i <= n; i++) { x = a + (b - a) * i / n; pts.push([x, f(x)]); } return pts; }
	function slider(id, fn) { var el = $(id); if (!el) return; el.addEventListener('input', fn); }
	function botones(id, fn) {
		var cont = $(id); if (!cont) return;
		cont.querySelectorAll('button').forEach(function (b) {
			b.addEventListener('click', function () { cont.querySelectorAll('button').forEach(function (x) { x.classList.remove('activo'); }); b.classList.add('activo'); fn(b); });
		});
	}
	function texto(id, html) { var el = $(id); if (el) el.innerHTML = html; }

	/* ---------- 1. Frontera de posibilidades de producción ---------- */
	function fpp(cfg) {
		var c = grafico(cfg.canvas, { xmax: 560, ymax: 7000, xlab: 'Computadoras', ylab: 'Café (quintales)' });
		var hCafe = 10;
		function pintar() {
			var comp = +$(cfg.slider).value, maxC = 50000 / hCafe, cafe = (50000 - 100 * comp) / hCafe;
			var sets = [linea([[0, maxC], [500, 0]], C.navy)];
			if (hCafe !== 10) sets.push(linea([[0, 5000], [500, 0]], C.gris, { dash: [5, 4], w: 1.5 }));
			sets.push(punto(comp, cafe, C.vino, 7));
			c.$polys = [{ pts: [[0, 0], [0, maxC], [500, 0]], c: AREA.suave }];
			c.$guias = [{ x1: comp, y1: 0, x2: comp, y2: cafe }, { x1: 0, y1: cafe, x2: comp, y2: cafe }];
			c.$etq = [{ t: num(comp) + ' computadoras y ' + num(cafe) + ' qq de café', x: comp, y: cafe, dy: -18, dx: comp > 330 ? -60 : 60, c: C.vino, f: 'bold 12px Arial' },
				{ t: 'Combinaciones posibles', x: 120, y: 1200, c: C.navy, f: '11px Arial' }, { t: 'Combinaciones imposibles', x: 420, y: 5600, c: '#999', f: '11px Arial' }];
			c.data.datasets = sets; c.update();
			var costo = 100 / hCafe;
			texto(cfg.salida, 'Cada computadora adicional requiere 100 horas, que se dejan de usar en café: su costo de oportunidad es de <strong>' + num(costo) + ' quintales</strong>. ' +
				(hCafe !== 10 ? 'Con la mejora tecnológica en café, la frontera gira hacia afuera: ahora una computadora cuesta más café, porque cada hora en café rinde más.' : 'Como la tecnología es lineal, ese costo es el mismo en toda la frontera.'));
		}
		slider(cfg.slider, pintar);
		botones(cfg.botones, function (b) { hCafe = +b.getAttribute('data-h'); pintar(); });
		pintar();
	}

	/* ---------- 2 y 3. Elección del consumidor (restricción e indiferencia) ----------
	   cfg: canvas, sliders [{id, clave, fmt}], params, presupuesto(p) -> {xmax, ymax} (restricción lineal),
	   utilidad(x, y, p), ejes {xmax, ymax, xlab, ylab}, salida(p, opt) -> html, botones (opcional) */
	function consumidor(cfg) {
		var p = Object.assign({}, cfg.params), base = null;
		var c = grafico(cfg.canvas, Object.assign({ leyenda: false }, cfg.ejes));
		function optimo(b, pp) {
			var mejor = null, n = 2000, i, x, y, u; pp = pp || p;
			for (i = 1; i < n; i++) { x = b.xmax * i / n; y = b.ymax * (1 - i / n); u = cfg.utilidad(x, y, pp); if (!mejor || u > mejor.u) mejor = { x: x, y: y, u: u }; }
			return mejor;
		}
		var EJ = { xmax: cfg.ejes.xmax, ymax: cfg.ejes.ymax };
		function redondo(v) { var e = Math.pow(10, Math.floor(Math.log10(v))), f = v / e; return (f <= 1 ? 1 : f <= 1.5 ? 1.5 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 3 ? 3 : f <= 4 ? 4 : f <= 5 ? 5 : f <= 6 ? 6 : f <= 8 ? 8 : 10) * e; }
		function ajustarEjes(b) {
			// los ejes se amplían solo si la restricción (o la base) se sale del área por defecto
			var xm = Math.max(b.xmax, base ? base.b.xmax : 0), ym = Math.max(b.ymax, base ? base.b.ymax : 0);
			EJ.xmax = xm > cfg.ejes.xmax ? redondo(xm * 1.05) : cfg.ejes.xmax;
			EJ.ymax = ym > cfg.ejes.ymax ? redondo(ym * 1.05) : cfg.ejes.ymax;
			c.options.scales.x.max = EJ.xmax; c.options.scales.y.max = EJ.ymax;
		}
		function indiferencia(u) {
			// para cada x, busca y tal que U(x, y) = u (bisección)
			var pts = [], X = EJ.xmax, Y = EJ.ymax * 3, i, x, lo, hi, k, m;
			for (i = 1; i <= 120; i++) {
				x = X * i / 120; lo = 0; hi = Y;
				if (cfg.utilidad(x, hi, p) < u) continue;
				for (k = 0; k < 50; k++) { m = (lo + hi) / 2; if (cfg.utilidad(x, m, p) < u) lo = m; else hi = m; }
				if (hi <= EJ.ymax * 1.05) pts.push([x, hi]);
			}
			return pts;
		}
		function pintar() {
			(cfg.sliders || []).forEach(function (s) { p[s.clave] = +$(s.id).value; if (s.fmt) texto(s.id + 'Txt', s.fmt(p[s.clave])); });
			var b = cfg.presupuesto(p), o = optimo(b), sets = [], etq = [];
			ajustarEjes(b);
			if (base) { sets.push(linea([[0, base.b.ymax], [base.b.xmax, 0]], C.gris, { dash: [5, 4], w: 1.5 })); }
			sets.push(linea([[0, b.ymax], [b.xmax, 0]], C.navy));
			sets.push(linea(indiferencia(o.u), C.morado, { w: 2, tension: 0.3 }));
			if (base) sets.push(punto(base.o.x, base.o.y, C.gris, 5));
			sets.push(punto(o.x, o.y, C.vino, 6));
			etq.push({ t: 'Óptimo', x: o.x, y: o.y, dx: 34, dy: -12, c: C.vino, f: 'bold 12px Arial' });
			etq.push({ t: 'Restricción presupuestaria', x: b.xmax * 0.78, y: b.ymax * 0.22, dx: 10, dy: -14, c: C.navy, f: '11px Arial', a: 'left' });
			c.$guias = [{ x1: o.x, y1: 0, x2: o.x, y2: o.y }, { x1: 0, y1: o.y, x2: o.x, y2: o.y }];
			c.$etq = etq; c.data.datasets = sets; c.update();
			texto(cfg.salida, cfg.salidaHtml(p, o, b, base));
		}
		(cfg.sliders || []).forEach(function (s) { slider(s.id, pintar); });
		function calcBase() { if (!cfg.fijarBase) return; var pb = Object.assign({}, p, cfg.fijarBase), b0 = cfg.presupuesto(pb); base = { b: b0, o: optimo(b0, pb) }; }
		if (cfg.botones) botones(cfg.botones, function (bt) { cfg.alBoton(bt, p); calcBase(); pintar(); });
		calcBase();
		pintar();
		return { repintar: pintar };
	}

	/* Efecto ingreso y efecto sustitución con Cobb-Douglas U = sqrt(x y) */
	function efectos(cfg) {
		var I = cfg.I, Pm = cfg.Pm, Pp0 = cfg.Pp0;
		var c = grafico(cfg.canvas, { xmax: cfg.xmax, ymax: cfg.ymax, xlab: cfg.xlab, ylab: cfg.ylab });
		function ic(u) { return curva(function (x) { return u * u / x; }, u * u / cfg.ymax, cfg.xmax, 100).filter(function (q) { return q[1] <= cfg.ymax; }); }
		function pintar() {
			var Pp = +$(cfg.slider).value; texto(cfg.slider + 'Txt', '$' + Pp);
			var A = [I / (2 * Pp0), I / (2 * Pm)], u0 = Math.sqrt(A[0] * A[1]);
			var Cc = [I / (2 * Pp), I / (2 * Pm)], u1 = Math.sqrt(Cc[0] * Cc[1]);
			var B = [u0 * Math.sqrt(Pm / Pp), u0 * Math.sqrt(Pp / Pm)], Icomp = Pp * B[0] + Pm * B[1];
			var sets = [linea([[0, I / Pm], [I / Pp0, 0]], C.gris, { w: 1.8 }), linea(ic(u0), C.gris, { w: 1.5, tension: 0.3 })];
			if (Pp !== Pp0) {
				sets.push(linea([[0, Icomp / Pm], [Icomp / Pp, 0]], C.turq, { dash: [6, 4], w: 1.8 }));
				sets.push(linea([[0, I / Pm], [I / Pp, 0]], C.navy));
				sets.push(linea(ic(u1), C.morado, { w: 2, tension: 0.3 }));
				sets.push(punto(B[0], B[1], C.turq, 5)); sets.push(punto(Cc[0], Cc[1], C.vino, 6));
			}
			sets.push(punto(A[0], A[1], C.navy, 6));
			var etq = [{ t: 'A', x: A[0], y: A[1], dx: -12, dy: -12, c: C.navy, f: 'bold 13px Arial' }];
			if (Pp !== Pp0) { etq.push({ t: 'B', x: B[0], y: B[1], dx: 12, dy: 12, c: C.turq, f: 'bold 13px Arial' }); etq.push({ t: 'C', x: Cc[0], y: Cc[1], dx: 12, dy: -12, c: C.vino, f: 'bold 13px Arial' }); }
			c.$etq = etq; c.data.datasets = sets; c.update();
			if (Pp === Pp0) { texto(cfg.salida, 'Mueva el precio del pescado para ver la descomposición.'); return; }
			var es = B[0] - A[0], ei = Cc[0] - B[0];
			texto(cfg.salida, 'Pescado: efecto sustitución (A→B) <strong>' + (es >= 0 ? '+' : '') + num(es) + '</strong>, efecto ingreso (B→C) <strong>' + (ei >= 0 ? '+' : '') + num(ei) + '</strong>, total <strong>' + (es + ei >= 0 ? '+' : '') + num(es + ei) + '</strong>. ' +
				'Mangos: sustitución ' + num(B[1] - A[1]) + ', ingreso ' + num(Cc[1] - B[1]) + ', total ' + num(Cc[1] - A[1]) + '. La línea punteada es la restricción "compensada": los precios nuevos, pero con el ingreso justo para quedar en la curva de indiferencia original.');
		}
		slider(cfg.slider, pintar); pintar();
	}

	/* ---------- Elasticidad a lo largo de una demanda lineal P = a − bQ ---------- */
	function elasticidadLineal(cfg) {
		var a = cfg.a, b = cfg.b, Qmax = a / b;
		var c = grafico(cfg.canvas, { xmax: Qmax, ymax: a, xlab: cfg.xlab || 'Cantidad', ylab: cfg.ylab || 'Precio', ypre: '$' });
		function pintar() {
			var P = +$(cfg.slider).value, Q = (a - P) / b, P2 = P + 1, Q2 = (a - P2) / b;
			var e = Math.abs(((Q2 - Q) / ((Q + Q2) / 2)) / ((P2 - P) / ((P + P2) / 2)));
			texto(cfg.slider + 'Txt', '$' + P);
			c.$polys = [{ pts: [[0, 0], [0, P], [Q, P], [Q, 0]], c: 'rgba(0,67,80,0.15)' }];
			c.$etq = [{ t: 'Gasto = $' + num(P * Q), x: Q / 2, y: P / 2, c: C.turq, f: 'bold 12px Arial' }, { t: 'Elástica', x: Qmax * 0.15, y: a * 0.93, c: C.gris, f: '11px Arial' }, { t: 'Inelástica', x: Qmax * 0.85, y: a * 0.2, c: C.gris, f: '11px Arial' }];
			c.data.datasets = [linea([[0, a], [Qmax, 0]], C.navy), punto(Q, P, C.vino, 6)];
			c.update();
			var tipo = e > 1.02 ? 'elástica: si el precio sube, el gasto total <strong>baja</strong>' : e < 0.98 ? 'inelástica: si el precio sube, el gasto total <strong>sube</strong>' : 'de elasticidad unitaria: el gasto total está en su máximo';
			texto(cfg.salida, 'Con P = $' + P + ' se demandan ' + num(Q, 0) + ' unidades. Elasticidad (punto medio, si el precio sube $1): <strong>' + num(e, 2) + '</strong>. En este tramo la demanda es ' + tipo + '.');
		}
		slider(cfg.slider, pintar); pintar();
	}

	/* ---------- Cinco casos de elasticidad (demanda u oferta) ---------- */
	function casosElasticidad(cfg) {
		var c = grafico(cfg.canvas, { xmax: 20, ymax: 300, xlab: 'Cantidad', ylab: 'Precio', ypre: '$' });
		var of = cfg.tipo === 'oferta', P1 = 200, P2 = of ? 250 : 160;
		var CASOS = {
			cero: { e: 0, n: 'perfectamente inelástica' }, inel: { e: 0.4, n: 'inelástica' }, uni: { e: 1, n: 'de elasticidad unitaria' }, el: { e: 2.5, n: 'elástica' }, inf: { e: Infinity, n: 'perfectamente elástica' }
		};
		function pintar(k) {
			var cs = CASOS[k], Q1 = 8, dP = (P2 - P1) / P1, sets = [], Q2, sgn = of ? 1 : -1;
			if (cs.e === Infinity) {
				sets.push(linea([[0, P1], [20, P1]], C.navy));
				c.$guias = []; c.$etq = [{ t: 'A cualquier otro precio la cantidad sería ' + (of ? 'cero' : 'cero o ilimitada'), x: 10, y: 250, c: C.texto, f: '12px Arial' }];
				c.data.datasets = sets; c.update();
				texto(cfg.salida, 'La curva es horizontal: a ese precio se ' + (of ? 'ofrece' : 'demanda') + ' cualquier cantidad, y un cambio mínimo en el precio provoca un cambio "infinito" en la cantidad. Elasticidad = ∞.');
				return;
			}
			Q2 = Q1 * (1 + sgn * cs.e * Math.abs(dP) * (of ? 1 : 1));
			if (!of) Q2 = Q1 * (1 + cs.e * Math.abs(dP));
			var m = (P2 - P1) / ((Q2 - Q1) || 1e-9);
			if (cs.e === 0) sets.push(linea([[Q1, 20], [Q1, 290]], C.navy));
			else { var b0 = P1 - m * Q1, qa = Math.max(0, Math.min(20, (300 - b0) / m)), qb = Math.max(0, Math.min(20, -b0 / m)); sets.push(linea([[qa, b0 + m * qa], [qb, b0 + m * qb]], C.navy)); }
			sets.push(punto(Q1, P1, C.navy, 5)); sets.push(punto(Q2, P2, C.vino, 6));
			c.$guias = [{ x1: 0, y1: P1, x2: Q1, y2: P1 }, { x1: 0, y1: P2, x2: Q2, y2: P2 }, { x1: Q1, y1: 0, x2: Q1, y2: P1 }, { x1: Q2, y1: 0, x2: Q2, y2: P2 }];
			c.$etq = [];
			c.data.datasets = sets; c.update();
			var pq = Math.abs((Q2 - Q1) / Q1 * 100), pp = Math.abs(dP * 100);
			texto(cfg.salida, 'El precio ' + (of ? 'sube' : 'baja') + ' de $' + P1 + ' a $' + P2 + ' (' + num(pp) + '%) y la cantidad ' + (of ? 'ofrecida' : 'demandada') + ' cambia ' + num(pq) + '%: elasticidad = ' + num(pq) + '% / ' + num(pp) + '% = <strong>' + num(cs.e, cs.e % 1 ? 1 : 0) + '</strong>. La ' + (of ? 'oferta' : 'demanda') + ' es ' + cs.n + '.');
		}
		botones(cfg.botones, function (b) { pintar(b.getAttribute('data-caso')); });
		pintar(cfg.inicial || 'inel');
	}

	/* ---------- Curvas de costo a partir de una tabla ---------- */
	function costosTabla(cfg) {
		var c = grafico(cfg.canvas, { xmax: 7.5, ymax: 200, xlab: 'Cantidad (Q)', ylab: 'Costo por unidad', ypre: '$', leyenda: true });
		var CV = [0, 70, 120, 160, 210, 280, 380, 520];
		function pintar() {
			var CF = +$(cfg.slider).value; texto(cfg.slider + 'Txt', '$' + CF);
			var ctp = [], cvp = [], cfp = [], cm = [], q, filas = '';
			for (q = 1; q <= 7; q++) { ctp.push([q, (CF + CV[q]) / q]); cvp.push([q, CV[q] / q]); cfp.push([q, CF / q]); }
			for (q = 1; q <= 7; q++) cm.push([q - 0.5, CV[q] - CV[q - 1]]);
			c.data.datasets = [linea(ctp, C.navy, { label: 'CTP', tension: 0.35 }), linea(cvp, C.turq, { label: 'CVP', tension: 0.35 }), linea(cfp, C.gris, { label: 'CFP', tension: 0.35, w: 1.8 }), linea(cm, C.vino, { label: 'CM', tension: 0.35 })];
			var minq = 1; ctp.forEach(function (p) { if (p[1] < ctp[minq - 1][1]) minq = p[0]; });
			c.$etq = [{ t: 'Escala eficiente', x: minq, y: ctp[minq - 1][1], dy: 18, c: C.navy, f: '11px Arial' }];
			c.update();
			for (q = 0; q <= 7; q++) filas += '<tr><td>' + q + '</td><td>' + CF + '</td><td>' + CV[q] + '</td><td>' + (CF + CV[q]) + '</td><td>' + (q ? num(CF / q, 2) : '–') + '</td><td>' + (q ? num(CV[q] / q, 2) : '–') + '</td><td>' + (q ? num((CF + CV[q]) / q, 2) : '–') + '</td><td>' + (q ? CV[q] - CV[q - 1] : '–') + '</td></tr>';
			texto(cfg.tabla, '<table class="tabla-sobria"><thead><tr><th>Q</th><th>CF</th><th>CV</th><th>CT</th><th>CFP</th><th>CVP</th><th>CTP</th><th>CM</th></tr></thead><tbody>' + filas + '</tbody></table>');
			texto(cfg.salida, 'Con un costo fijo de $' + CF + ', la escala eficiente (el mínimo del CTP en la tabla) está en Q = ' + minq + '. Observe que el <strong>costo marginal no cambia</strong> al mover el costo fijo: el costo fijo no depende de cuánto se produce, así que no afecta lo que cuesta una unidad adicional.');
		}
		slider(cfg.slider, pintar); pintar();
	}

	/* ---------- Empresa competitiva: CV = a q − b q² + c q³ ---------- */
	function empresa(cfg) {
		var A = 20, B = 4, K = 0.3, CF = cfg.CF || 50, QM = 14;
		function cvp(q) { return A - B * q + K * q * q; }
		function cm(q) { return A - 2 * B * q + 3 * K * q * q; }
		function ctp(q) { return cvp(q) + CF / q; }
		var qMinCvp = B / (2 * K), minCvp = cvp(qMinCvp), qMinCtp = 1, minCtp = 1e9, q;
		for (q = 1; q <= QM; q += 0.01) if (ctp(q) < minCtp) { minCtp = ctp(q); qMinCtp = q; }
		var c = grafico(cfg.canvas, { xmax: QM, ymax: 40, xlab: 'Cantidad de la empresa (q)', ylab: 'Costos e ingresos por unidad', ypre: '$', leyenda: true });
		function pintar() {
			var P = +$(cfg.slider).value; texto(cfg.slider + 'Txt', '$' + P);
			var qs = 0;
			if (P >= minCvp) qs = (2 * B + Math.sqrt(4 * B * B - 12 * K * (A - P))) / (6 * K);
			var sets = [linea(curva(cm, 1.2, QM, 80).filter(function (p) { return p[1] <= 40; }), C.vino, { label: 'CM' }), linea(curva(ctp, 1.6, QM, 80).filter(function (p) { return p[1] <= 40; }), C.navy, { label: 'CTP' }), linea(curva(cvp, 0.5, QM, 80).filter(function (p) { return p[1] <= 40; }), C.turq, { label: 'CVP' }), linea([[0, P], [QM, P]], C.morado, { label: 'P = IM', w: 2, dash: [6, 3] })];
			var polys = [], etq = [], msg;
			if (qs > 0) {
				var u = ctp(qs), g = (P - u) * qs;
				polys.push({ pts: [[0, u], [0, P], [qs, P], [qs, u]], c: g >= 0 ? AREA.gan : AREA.per });
				sets.push(punto(qs, P, C.vino, 6));
				etq.push({ t: g >= 0 ? 'Ganancia' : 'Pérdida', x: qs / 2, y: (u + P) / 2, c: g >= 0 ? C.turq : C.vino, f: 'bold 12px Arial' });
				if (P >= minCtp - 0.05) msg = 'P ≥ CTP: produce q = ' + num(qs, 1) + ' (donde P = CM) y obtiene una <strong>ganancia de $' + num(g, 1) + '</strong>. En el largo plazo, esa ganancia atrae nuevas empresas.';
				else msg = 'CVP ≤ P < CTP: produce q = ' + num(qs, 1) + ' con una <strong>pérdida de $' + num(-g, 1) + '</strong>. Le conviene seguir en el corto plazo, porque si cierra pierde todo el costo fijo ($' + CF + '). En el largo plazo saldría del mercado.';
			} else msg = 'P < mínimo del CVP ($' + num(minCvp, 2) + '): <strong>cierra</strong>. Producir no alcanza ni para pagar los costos variables; al cerrar pierde solo el costo fijo ($' + CF + ').';
			c.$polys = polys; c.$etq = etq; c.data.datasets = sets; c.update();
			texto(cfg.salida, msg);
		}
		texto(cfg.umbrales, 'Mínimo del CVP: <strong>$' + num(minCvp, 2) + '</strong> (precio de cierre) · Mínimo del CTP: <strong>$' + num(minCtp, 2) + '</strong> (precio de salida y de entrada en el largo plazo)');
		slider(cfg.slider, pintar); pintar();
	}

	/* ---------- Mercado lineal: D: P = a − b Q; S: P = c + d Q ----------
	   cfg: canvas, D {a,b}, S {c,d}, xmax, ymax, xlab, ylab, choques (botones con data-da, data-dc),
	   precio (slider de precio para excesos), excedentes (bool), cantidad (slider para forzar Q) */
	function mercado(cfg) {
		var D = Object.assign({}, cfg.D), S = Object.assign({}, cfg.S), da = 0, dc = 0;
		var c = grafico(cfg.canvas, { xmax: cfg.xmax, ymax: cfg.ymax, xlab: cfg.xlab || 'Cantidad', ylab: cfg.ylab || 'Precio', ypre: cfg.ypre === undefined ? '$' : cfg.ypre, leyenda: true, titulo: cfg.titulo });
		function eq(a, cc) { var q = (a - cc) / (D.b + S.d); return { q: q, p: a - D.b * q }; }
		function dl(a) { return curva(function (q) { return a - D.b * q; }, 0, Math.min(cfg.xmax, a / D.b), 2); }
		function sl(cc) { return curva(function (q) { return cc + S.d * q; }, 0, Math.min(cfg.xmax, (cfg.ymax - cc) / S.d), 2); }
		function pintar() {
			var e0 = eq(D.a, S.c), e1 = eq(D.a + da, S.c + dc), sets = [], polys = [], etq = [], guias = [], msg = '';
			var nD = cfg.nombres ? cfg.nombres[0] : 'Demanda', nS = cfg.nombres ? cfg.nombres[1] : 'Oferta';
			if (da || dc) {
				if (da) sets.push(linea(dl(D.a), C.gris, { label: '', w: 1.5, dash: [5, 4] }));
				if (dc) sets.push(linea(sl(S.c), C.gris, { label: '', w: 1.5, dash: [5, 4] }));
				sets.push(punto(e0.q, e0.p, C.gris, 5));
			}
			sets.push(linea(dl(D.a + da), C.navy, { label: nD }));
			sets.push(linea(sl(S.c + dc), C.turq, { label: nS }));
			var a = D.a + da, cc = S.c + dc, E = e1;
			if (cfg.excedentes) {
				var Q = cfg.cantidad ? +$(cfg.cantidad).value : E.q;
				if (cfg.cantidad) texto(cfg.cantidad + 'Txt', num(Q) + (cfg.unidadQ || ''));
				var pd = a - D.b * Q, ps = cc + S.d * Q;
				if (Q <= E.q) {
					polys.push({ pts: [[0, a], [0, E.p], [Q, E.p], [Q, pd]], c: AREA.ec });
					polys.push({ pts: [[0, E.p], [0, cc], [Q, ps], [Q, E.p]], c: AREA.ep });
					if (Q < E.q - 0.01) polys.push({ pts: [[Q, pd], [E.q, E.p], [Q, ps]], c: AREA.pie });
				} else {
					polys.push({ pts: [[0, a], [0, E.p], [E.q, E.p]], c: AREA.ec });
					polys.push({ pts: [[0, E.p], [0, cc], [E.q, E.p]], c: AREA.ep });
					polys.push({ pts: [[E.q, E.p], [Q, ps], [Q, pd]], c: AREA.pie });
				}
				var ec = Q <= E.q ? Q * (a - pd) / 2 + Q * (pd - E.p) : E.q * (a - E.p) / 2;
				var ep = Q <= E.q ? Q * (ps - cc) / 2 + Q * (E.p - ps) : E.q * (E.p - cc) / 2;
				var pie = Math.abs(Q - E.q) * Math.abs(ps - pd) / 2;
				var tot = Q <= E.q ? ec + ep : ec + ep - pie;
				etq.push({ t: 'EC', x: Math.min(Q, E.q) * 0.3, y: E.p + (a - E.p) * 0.3, c: C.turq, f: 'bold 12px Arial' });
				etq.push({ t: 'EP', x: Math.min(Q, E.q) * 0.3, y: E.p - (E.p - cc) * 0.3, c: C.morado, f: 'bold 12px Arial' });
				if (pie > 0.01) etq.push({ t: 'Pérdida', x: (Q + E.q * 2) / 3, y: (pd + ps + E.p) / 3, c: C.vino, f: 'bold 11px Arial' });
				if (cfg.cantidad) sets.push(punto(Q, Math.min(pd, ps), C.vino, 0));
				guias.push({ x1: Q, y1: 0, x2: Q, y2: Math.max(pd, ps) });
				msg = cfg.cantidad ? (Math.abs(Q - E.q) < 0.01 ? 'En el equilibrio (Q = ' + num(E.q) + ', P = $' + num(E.p) + ') el excedente total es máximo: <strong>$' + num(tot, 1) + '</strong>.' :
					(Q < E.q ? 'Con Q = ' + num(Q) + ' hay unidades que alguien valora más de lo que cuestan y no se producen.' : 'Con Q = ' + num(Q) + ' se producen unidades que cuestan más de lo que alguien las valora.') + ' Excedente total: <strong>$' + num(tot, 1) + '</strong>; pérdida irrecuperable: <strong>$' + num(pie, 1) + '</strong>.') :
					'Excedente del consumidor: <strong>$' + num(ec, 1) + '</strong> · Excedente del productor: <strong>$' + num(ep, 1) + '</strong> · Total: <strong>$' + num(ec + ep, 1) + '</strong>';
			}
			if (cfg.precio) {
				var P = +$(cfg.precio).value; texto(cfg.precio + 'Txt', '$' + P);
				var qd = Math.max(0, (a - P) / D.b), qs = Math.max(0, (P - cc) / S.d);
				sets.push(linea([[0, P], [cfg.xmax, P]], C.morado, { label: '', w: 1.5, dash: [6, 3] }));
				if (Math.abs(qd - qs) > 0.05) {
					sets.push(punto(qd, P, C.navy, 5)); sets.push(punto(qs, P, C.turq, 5));
					etq.push({ t: (qs > qd ? 'Exceso de oferta: ' : 'Escasez: ') + num(Math.abs(qs - qd)), x: (qd + qs) / 2, y: P, dy: -14, c: C.vino, f: 'bold 12px Arial' });
				}
				msg = Math.abs(qd - qs) <= 0.05 ? 'A $' + P + ' el mercado está en equilibrio: se demandan y se ofrecen ' + num(qd) + ' unidades.' :
					'A $' + P + ' se demandan ' + num(qd) + ' y se ofrecen ' + num(qs) + '. ' + (qs > qd ? 'Hay <strong>exceso de oferta</strong>: los vendedores tienden a bajar el precio.' : 'Hay <strong>exceso de demanda</strong> (escasez): el precio tiende a subir.');
			}
			if (!cfg.precio && !(cfg.excedentes && cfg.cantidad)) {
				guias.push({ x1: E.q, y1: 0, x2: E.q, y2: E.p }, { x1: 0, y1: E.p, x2: E.q, y2: E.p });
				sets.push(punto(E.q, E.p, C.vino, 6));
				if (cfg.choques) {
					var dq = E.q - e0.q, dp = E.p - e0.p;
					var nP = cfg.nomP || 'Precio', pre = cfg.ypre === undefined ? '$' : cfg.ypre, nQ = cfg.nomQ || 'Cantidad';
					msg = (da || dc) ? nP + ': ' + pre + num(e0.p, 1) + ' → <strong>' + pre + num(E.p, 1) + '</strong> (' + (dp > 0.05 ? 'sube' : dp < -0.05 ? 'baja' : 'no cambia') + ') · ' + nQ + ': ' + num(e0.q, 1) + ' → <strong>' + num(E.q, 1) + '</strong> (' + (dq > 0.05 ? 'sube' : dq < -0.05 ? 'baja' : 'no cambia') + ').' + (cfg.nota ? ' ' + cfg.nota(da, dc, e0, E) : '') : 'Equilibrio inicial: ' + nP.toLowerCase() + ' de ' + pre + num(E.p, 1) + ' y ' + nQ.toLowerCase() + ' de ' + num(E.q, 1) + '. Elija un cambio.';
				}
			}
			c.$polys = polys; c.$etq = etq; c.$guias = guias; c.data.datasets = sets; c.update();
			if (cfg.salida) texto(cfg.salida, msg);
		}
		if (cfg.choques) botones(cfg.choques, function (b) { da = +(b.getAttribute('data-da') || 0); dc = +(b.getAttribute('data-dc') || 0); pintar(); });
		if (cfg.precio) slider(cfg.precio, pintar);
		if (cfg.cantidad) slider(cfg.cantidad, pintar);
		pintar();
		return { repintar: pintar };
	}

	/* ---------- Demanda de trabajo: VPML contra salario ---------- */
	function vpml(cfg) {
		var PML = cfg.PML, c = grafico(cfg.canvas, { xmax: PML.length + 0.6, ymax: cfg.ymax, xlab: 'Trabajadores (L)', ylab: 'Colones por semana', ypre: '₡', leyenda: true });
		c.options.scales.x.ticks.stepSize = 1;
		function pintar() {
			var P = +$(cfg.precio).value, w = +$(cfg.salario).value;
			texto(cfg.precio + 'Txt', '₡' + num(P)); texto(cfg.salario + 'Txt', '₡' + num(w));
			var pts = PML.map(function (m, i) { return [i + 1, m * P]; }), L = 0;
			pts.forEach(function (p) { if (p[1] >= w) L = p[0]; });
			c.data.datasets = [{ type: 'bar', label: 'VPML = P × PML', data: pts.map(function (p) { return { x: p[0], y: p[1] }; }), backgroundColor: pts.map(function (p) { return p[1] >= w ? 'rgba(0,67,80,0.55)' : 'rgba(0,0,0,0.12)'; }), barPercentage: 0.6, categoryPercentage: 1, order: 3 }, linea([[0.4, w], [PML.length + 0.6, w]], C.vino, { label: 'Salario', w: 2 })];
			c.update();
			texto(cfg.salida, 'Contrata <strong>' + L + ' trabajador' + (L === 1 ? '' : 'es') + '</strong>: todos los que aportan al menos lo que cuestan (VPML ≥ w). ' + (L < PML.length ? 'El trabajador ' + (L + 1) + ' aportaría ₡' + num(pts[L][1]) + ', menos que su salario.' : 'Incluso el último trabajador aporta más que su salario.'));
		}
		slider(cfg.precio, pintar); slider(cfg.salario, pintar); pintar();
	}

	/* ---------- Monopsonio con salario mínimo ----------
	   Oferta: w = s0 + s1 L; costo marginal del trabajo: s0 + 2 s1 L; VPML: v0 − v1 L */
	function monopsonio(cfg) {
		var s0 = 2, s1 = 0.1, v0 = 14, v1 = 0.1, LM = 100;
		var c = grafico(cfg.canvas, { xmax: LM, ymax: 15, xlab: 'Trabajadores (L)', ylab: 'Salario (miles de ₡ por día)', ypre: '', leyenda: true });
		var Lc = (v0 - s0) / (v1 + s1), wc = s0 + s1 * Lc, Lm = (v0 - s0) / (v1 + 2 * s1), wm = s0 + s1 * Lm;
		function pintar() {
			var wmin = +$(cfg.slider).value / 10; texto(cfg.slider + 'Txt', wmin ? num(wmin, 1) + ' mil' : 'sin salario mínimo');
			var L, w, desemp = 0;
			if (wmin <= wm) { L = Lm; w = wm; }
			else if (wmin <= wc) { L = (wmin - s0) / s1; w = wmin; }
			else { L = (v0 - wmin) / v1; w = wmin; desemp = (wmin - s0) / s1 - L; }
			var sets = [linea([[0, v0], [LM, v0 - v1 * LM]], C.navy, { label: 'VPML (demanda)' }), linea([[0, s0], [(16 - s0) / s1, 16]], C.turq, { label: 'Oferta de trabajo' })];
			if (wmin <= wm) sets.push(linea([[0, s0], [(16 - s0) / (2 * s1), 16]], C.morado, { label: 'Costo marginal del trabajo', w: 2, dash: [6, 3] }));
			else sets.push(linea([[0, wmin], [Math.min(LM, (wmin - s0) / s1), wmin]], C.vino, { label: 'Salario mínimo', w: 2 }));
			sets.push(punto(L, w, C.vino, 6)); sets.push(punto(Lc, wc, C.gris, 4));
			var vL = v0 - v1 * L, sL = s0 + s1 * L;
			var polys = L < Lc - 0.1 ? [{ pts: [[L, vL], [Lc, wc], [L, sL]], c: AREA.pie }] : [];
			c.$polys = polys; c.$guias = [{ x1: L, y1: 0, x2: L, y2: Math.max(w, vL) }];
			c.$etq = [{ t: 'Competencia', x: Lc, y: wc, dx: 44, dy: 10, c: '#888', f: '11px Arial' }];
			c.data.datasets = sets; c.update();
			var msg = 'Empleo: <strong>' + num(L) + '</strong> trabajadores con un salario de <strong>' + num(w, 1) + ' mil</strong>. ';
			if (wmin <= wm) msg += 'La empresa contrata hasta donde el VPML iguala el costo marginal del trabajo y paga solo lo necesario para atraer a esa cantidad de personas. En competencia serían ' + num(Lc) + ' trabajadores con ' + num(wc, 1) + ' mil.';
			else if (wmin <= wc) msg += 'Un salario mínimo entre ' + num(wm, 1) + ' y ' + num(wc, 1) + ' mil <strong>aumenta el empleo y el salario a la vez</strong>: la empresa ya no gana nada pagando menos, así que contrata a todos los que quieren trabajar a ese salario.';
			else msg += 'Por encima del salario competitivo, el salario mínimo vuelve a reducir el empleo, y ' + num(desemp) + ' personas que querrían trabajar a ese salario no encuentran empleo.';
			texto(cfg.salida, msg);
		}
		slider(cfg.slider, pintar); pintar();
	}


	/* ---------- Controles de precios e impuestos sobre un mercado lineal ----------
	   D: P = a − bQ; S: P = c + dQ. cfg.modo: 'maximo' | 'minimo' | 'impuesto'. cfg.slider (valor del control). cfg.botones opcional (data-b, data-d cambian pendientes) */
	function controles(cfg) {
		var D = Object.assign({}, cfg.D), S = Object.assign({}, cfg.S), pre = cfg.ypre === undefined ? '$' : cfg.ypre;
		var c = grafico(cfg.canvas, { xmax: cfg.xmax, ymax: cfg.ymax, xlab: cfg.xlab || 'Cantidad', ylab: cfg.ylab || 'Precio', ypre: pre, leyenda: true });
		function pintar() {
			var v = +$(cfg.slider).value, a = D.a, b = D.b, cc = S.c, d = S.d;
			var qe = (a - cc) / (b + d), pe = a - b * qe, sets = [], polys = [], etq = [], guias = [], msg;
			var dl = [[0, a], [Math.min(cfg.xmax, a / b), Math.max(0, a - b * cfg.xmax)]], sl = [[0, cc], [Math.min(cfg.xmax, (cfg.ymax - cc) / d), Math.min(cfg.ymax, cc + d * cfg.xmax)]];
			sets.push(linea(dl, C.navy, { label: cfg.nombres ? cfg.nombres[0] : 'Demanda' }), linea(sl, C.turq, { label: cfg.nombres ? cfg.nombres[1] : 'Oferta' }));
			var EC0 = qe * (a - pe) / 2, EP0 = qe * (pe - cc) / 2;
			if (cfg.modo === 'impuesto') {
				texto(cfg.slider + 'Txt', pre + num(v, v % 1 ? 1 : 0) + ' por unidad');
				var q = Math.max(0, (a - cc - v) / (b + d)), pd = a - b * q, ps = pd - v;
				if (v > 0) {
					sets.push(linea([[0, cc + v], [Math.min(cfg.xmax, (cfg.ymax - cc - v) / d), Math.min(cfg.ymax, cc + v + d * cfg.xmax)]], C.turq, { label: 'Oferta + impuesto', w: 1.8, dash: [6, 3] }));
					polys.push({ pts: [[0, a], [0, pd], [q, pd]], c: AREA.ec }, { pts: [[0, ps], [0, cc], [q, ps]], c: AREA.ep }, { pts: [[0, pd], [0, ps], [q, ps], [q, pd]], c: 'rgba(31,52,92,0.16)' }, { pts: [[q, pd], [qe, pe], [q, ps]], c: AREA.pie });
					guias.push({ x1: 0, y1: pd, x2: q, y2: pd }, { x1: 0, y1: ps, x2: q, y2: ps }, { x1: q, y1: 0, x2: q, y2: pd }, { x1: 0, y1: pe, x2: qe, y2: pe, c: '#bbb' });
					etq.push({ t: 'Recaudación', x: q / 2, y: (pd + ps) / 2, c: C.navy, f: 'bold 11px Arial' });
					var rec = v * q, pie = v * (qe - q) / 2, cons = pd - pe, prod = pe - ps;
					msg = 'Los compradores pagan <strong>' + pre + num(pd, 2) + '</strong> y los vendedores reciben <strong>' + pre + num(ps, 2) + '</strong> (antes, ' + pre + num(pe, 2) + '). De cada ' + pre + num(v, v % 1 ? 1 : 0) + ' de impuesto, los compradores cargan ' + pre + num(cons, 2) + ' (' + num(cons / v * 100) + '%) y los vendedores ' + pre + num(prod, 2) + ' (' + num(prod / v * 100) + '%). Se vende ' + num(q, 1) + ' en vez de ' + num(qe, 1) + '. Recaudación: <strong>' + pre + num(rec, 1) + '</strong>; pérdida irrecuperable: <strong>' + pre + num(pie, 1) + '</strong>.';
				} else { polys.push({ pts: [[0, a], [0, pe], [qe, pe]], c: AREA.ec }, { pts: [[0, pe], [0, cc], [qe, pe]], c: AREA.ep }); msg = 'Sin impuesto: P = ' + pre + num(pe, 2) + ', Q = ' + num(qe, 1) + '. Excedente total: ' + pre + num(EC0 + EP0, 1) + '.'; }
			} else {
				texto(cfg.slider + 'Txt', pre + num(v));
				sets.push(linea([[0, v], [cfg.xmax, v]], C.vino, { label: cfg.nomControl || (cfg.modo === 'maximo' ? 'Precio máximo' : 'Precio mínimo'), w: 2 }));
				var qd = Math.max(0, (a - v) / b), qs = Math.max(0, (v - cc) / d);
				var vinc = cfg.modo === 'maximo' ? v < pe : v > pe;
				if (!vinc) { msg = 'Con ' + (cfg.nomControl ? 'un ' + cfg.nomControl.toLowerCase() : cfg.modo === 'maximo' ? 'un precio máximo' : 'un precio mínimo') + ' de ' + pre + num(v) + ' el control <strong>no es vinculante</strong>: el precio de equilibrio (' + pre + num(pe) + ') ya lo cumple, y el mercado funciona igual que sin control.'; sets.push(punto(qe, pe, C.vino, 5)); }
				else {
					var q2 = Math.min(qd, qs), pd2 = a - b * q2, ps2 = cc + d * q2;
					sets.push(punto(qd, v, C.navy, 5), punto(qs, v, C.turq, 5));
					polys.push({ pts: [[q2, pd2], [qe, pe], [q2, ps2]], c: AREA.pie });
					etq.push({ t: (cfg.modo === 'maximo' ? 'Escasez: ' : (cfg.nomExceso || 'Exceso de oferta') + ': ') + num(Math.abs(qd - qs), 1), x: (qd + qs) / 2, y: v, dy: cfg.modo === 'maximo' ? 14 : -14, c: C.vino, f: 'bold 12px Arial' });
					var pie2 = (qe - q2) * (pd2 - ps2) / 2;
					msg = 'A ' + pre + num(v) + ' se demandan ' + num(qd, 1) + ' y se ofrecen ' + num(qs, 1) + '. ' + (cfg.modo === 'maximo' ? 'Hay <strong>escasez</strong>: solo se intercambia lo que los vendedores ofrecen (' + num(q2, 1) + ').' : (cfg.nomExceso ? 'Hay <strong>' + cfg.nomExceso.toLowerCase() + '</strong>: ' + num(qs - qd, 1) + (cfg.unidadQ || '') + ' personas quieren trabajar a ese salario y no encuentran empleo; solo se contrata a ' + num(q2, 1) + (cfg.unidadQ || '') + '.' : 'Hay <strong>exceso de oferta</strong>: solo se intercambia lo que los compradores demandan (' + num(q2, 1) + ').')) + ' Pérdida irrecuperable: <strong>' + pre + num(pie2, 1) + '</strong> (como mínimo: si el bien no llega a quienes más lo valoran, la pérdida es mayor).';
				}
			}
			c.$polys = polys; c.$etq = etq; c.$guias = guias; c.data.datasets = sets; c.update();
			texto(cfg.salida, msg);
		}
		slider(cfg.slider, pintar);
		if (cfg.botones) botones(cfg.botones, function (bt) { if (bt.getAttribute('data-b')) D.b = +bt.getAttribute('data-b'); if (bt.getAttribute('data-a')) D.a = +bt.getAttribute('data-a'); if (bt.getAttribute('data-d')) S.d = +bt.getAttribute('data-d'); if (bt.getAttribute('data-c')) S.c = +bt.getAttribute('data-c'); pintar(); });
		pintar();
	}

	/* ---------- Monopolio frente a competencia: D: P = a − bQ, CM constante ---------- */
	function monopolio(cfg) {
		var a = cfg.a, b = cfg.b;
		var c = grafico(cfg.canvas, { xmax: a / b, ymax: a, xlab: cfg.xlab || 'Cantidad', ylab: 'Precio', ypre: '$', leyenda: true });
		function pintar() {
			var cm = +$(cfg.slider).value; texto(cfg.slider + 'Txt', '$' + cm);
			var qc = (a - cm) / b, qm = (a - cm) / (2 * b), pm = a - b * qm;
			c.data.datasets = [linea([[0, a], [a / b, 0]], C.navy, { label: 'Demanda (ingreso promedio)' }), linea([[0, a], [a / (2 * b), 0]], C.morado, { label: 'Ingreso marginal', w: 2, dash: [6, 3] }), linea([[0, cm], [a / b, cm]], C.vino, { label: 'Costo marginal' }), punto(qm, pm, C.vino, 6), punto(qc, cm, C.gris, 5)];
			c.$polys = [{ pts: [[0, pm], [0, cm], [qm, cm], [qm, pm]], c: 'rgba(31,52,92,0.16)' }, { pts: [[qm, pm], [qc, cm], [qm, cm]], c: AREA.pie }, { pts: [[0, a], [0, pm], [qm, pm]], c: AREA.ec }];
			c.$guias = [{ x1: qm, y1: 0, x2: qm, y2: pm }, { x1: qm, y1: cm, x2: qm, y2: a - 2 * b * qm }];
			c.$etq = [{ t: 'Renta monopólica', x: qm / 2, y: (pm + cm) / 2, c: C.navy, f: 'bold 11px Arial' }, { t: 'M', x: qm, y: pm, dx: 10, dy: -12, c: C.vino, f: 'bold 13px Arial' }, { t: 'C', x: qc, y: cm, dx: 8, dy: -12, c: '#888', f: 'bold 13px Arial' }];
			c.update();
			var renta = (pm - cm) * qm, pie = (pm - cm) * (qc - qm) / 2;
			texto(cfg.salida, 'El monopolista produce donde IM = CM: <strong>Q = ' + num(qm, 1) + '</strong> y cobra lo que la demanda permite a esa cantidad: <strong>P = $' + num(pm, 1) + '</strong>. En competencia (C) se venderían ' + num(qc, 1) + ' unidades a $' + cm + '. Renta monopólica: <strong>$' + num(renta, 1) + '</strong>; pérdida irrecuperable: <strong>$' + num(pie, 1) + '</strong>.');
		}
		slider(cfg.slider, pintar); pintar();
	}

	/* ---------- Externalidades: D: P = a − bQ, S: P = c + dQ, externo e ---------- */
	function externalidad(cfg) {
		var a = cfg.a, b = cfg.b, cc = cfg.c, d = cfg.d, tipo = 'neg';
		var c = grafico(cfg.canvas, { xmax: cfg.xmax, ymax: cfg.ymax, xlab: cfg.xlab || 'Cantidad', ylab: 'Precio', ypre: '$', ydec: 1, leyenda: true });
		function pintar() {
			var e = cfg.e, t = +$(cfg.slider).value; texto(cfg.slider + 'Txt', '$' + num(t, 2) + ' por unidad');
			var qm = (a - cc) / (b + d), sets = [linea([[0, a], [a / b, 0]], C.navy, { label: tipo === 'neg' ? 'Demanda (valor privado = social)' : 'Demanda (valor privado)' }), linea([[0, cc], [(cfg.ymax - cc) / d, cfg.ymax]], C.turq, { label: tipo === 'neg' ? 'Oferta (costo privado)' : 'Oferta (costo privado = social)' })];
			var qo, po, qt;
			if (tipo === 'neg') {
				sets.push(linea([[0, cc + e], [(cfg.ymax - cc - e) / d, cfg.ymax]], C.vino, { label: 'Costo social', w: 2.2 }));
				qo = (a - cc - e) / (b + d); po = a - b * qo; qt = (a - cc - t) / (b + d);
			} else {
				sets.push(linea([[0, a + e], [(a + e) / b, 0]], C.vino, { label: 'Valor social', w: 2.2 }));
				qo = (a + e - cc) / (b + d); po = cc + d * qo; qt = (a + t - cc) / (b + d);
			}
			var pm = a - b * qm;
			sets.push(punto(qm, pm, C.gris, 5), punto(qo, po, C.vino, 6), punto(qt, tipo === 'neg' ? a - b * qt : cc + d * qt, C.morado, 5));
			// pérdida respecto del óptimo con la cantidad qt
			var polys = [];
			if (Math.abs(qt - qo) > 0.01) {
				if (tipo === 'neg') polys.push({ pts: [[qo, po], [qt, cc + e + d * qt], [qt, a - b * qt]], c: AREA.pie });
				else polys.push({ pts: [[qo, po], [qt, a + e - b * qt], [qt, cc + d * qt]], c: AREA.pie });
			}
			var pie = Math.abs(qt - qo) * Math.abs(e - t) / 2 * (b + d) / (b + d) * 1;
			pie = Math.abs(qt - qo) * Math.abs((tipo === 'neg' ? (cc + e + d * qt) - (a - b * qt) : (a + e - b * qt) - (cc + d * qt))) / 2;
			c.$polys = polys; c.$guias = [{ x1: qt, y1: 0, x2: qt, y2: tipo === 'neg' ? a - b * qt : cc + d * qt }];
			c.$etq = [{ t: 'Mercado', x: qm, y: pm, dx: 0, dy: 16, c: '#888', f: '11px Arial' }, { t: 'Óptimo social', x: qo, y: po, dx: 0, dy: -16, c: C.vino, f: 'bold 11px Arial' }];
			c.data.datasets = sets; c.update();
			var inst = tipo === 'neg' ? 'impuesto' : 'subsidio';
			texto(cfg.salida, 'Sin intervención el mercado produce ' + num(qm, 1) + ', pero lo socialmente óptimo es ' + num(qo, 1) + ' (' + (tipo === 'neg' ? 'se produce demasiado' : 'se produce muy poco') + '). Con un ' + inst + ' de $' + num(t, 2) + ' se produce <strong>' + num(qt, 1) + '</strong>; pérdida de bienestar respecto del óptimo: <strong>$' + num(pie, 1) + '</strong>. ' + (Math.abs(t - e) < 0.001 ? 'El ' + inst + ' es igual al ' + (tipo === 'neg' ? 'costo' : 'beneficio') + ' externo: la externalidad queda internalizada.' : 'El ' + inst + ' que corrige la externalidad es igual al ' + (tipo === 'neg' ? 'costo' : 'beneficio') + ' externo, $' + num(e, 2) + '.'));
		}
		slider(cfg.slider, pintar);
		botones(cfg.botones, function (bt) { tipo = bt.getAttribute('data-tipo'); $(cfg.slider).value = 0; pintar(); });
		pintar();
	}


	/* ---------- Tramos vigentes del impuesto sobre la renta (lee datos/4B-datos.xlsx, el mismo archivo de XE0156-4B) ---------- */
	function tramosRenta(cfg) {
		var RESPALDO = { anio: 2026, decreto: '45333-H', renta: [[0, 918000, 0], [918000, 1347000, 10], [1347000, 2364000, 15], [2364000, 4727000, 20], [4727000, null, 25]] };
		function col(v) { return '₡' + num(v); }
		function impuesto(sal, tr) { var t = 0; tr.forEach(function (f) { var top = f[1] === null ? Infinity : f[1]; if (sal > f[0]) t += (Math.min(sal, top) - f[0]) * f[2] / 100; }); return t; }
		function aplicar(D) {
			var tr = D.renta, html = '<p><strong>Tramos ' + D.anio + '</strong> (decreto ' + D.decreto + '):</p><ul style="margin-bottom: 10px;">';
			tr.forEach(function (f, i) { html += '<li>' + (i === 0 ? 'Hasta ' + col(f[1]) + ': exento.' : 'Sobre el exceso de ' + col(f[0]) + (f[1] === null ? '' : ' y hasta ' + col(f[1])) + ': ' + f[2] + '%.') + '</li>'; });
			html += '</ul>';
			var ej = [1000000, 1500000, 3000000, 6000000];
			html += '<table class="tabla-sobria"><thead><tr><th>Salario mensual</th><th>Impuesto</th><th>% del salario</th></tr></thead><tbody>' + ej.map(function (s) { var t = impuesto(s, tr); return '<tr><td>' + col(s) + '</td><td>' + col(Math.round(t)) + '</td><td>' + num(t / s * 100, 1) + '%</td></tr>'; }).join('') + '</tbody></table>';
			texto(cfg.salida, html);
		}
		function leer(v) { if (v === null || v === undefined || v === '') return null; var n = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; }
		if (typeof XLSX === 'undefined' || !window.fetch) { aplicar(RESPALDO); return; }
		fetch('datos/4B-datos.xlsx?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(function (buf) {
			var wb = XLSX.read(buf, { type: 'array' }), g = {}, tr = [];
			XLSX.utils.sheet_to_json(wb.Sheets.General, { header: 1 }).slice(1).forEach(function (f) { if (f && f[0]) g[String(f[0]).trim()] = f[1]; });
			var filas = XLSX.utils.sheet_to_json(wb.Sheets.Renta, { header: 1, blankrows: true });
			for (var i = 1; i < filas.length; i++) { var f = filas[i]; if (!f || f[0] === undefined || f[0] === null || String(f[0]).trim() === '') break; tr.push([leer(f[0]), leer(f[1]), leer(f[2])]); }
			if (!tr.length) throw new Error('sin tramos');
			aplicar({ anio: g.anio_renta || '', decreto: g.decreto_renta || '', renta: tr });
		}).catch(function () { aplicar(RESPALDO); });
	}

	return { C: C, num: num, grafico: grafico, linea: linea, punto: punto, curva: curva, botones: botones, slider: slider, texto: texto,
		fpp: fpp, consumidor: consumidor, efectos: efectos, elasticidadLineal: elasticidadLineal, casosElasticidad: casosElasticidad, costosTabla: costosTabla, empresa: empresa, mercado: mercado, vpml: vpml, monopsonio: monopsonio, controles: controles, monopolio: monopolio, externalidad: externalidad, tramosRenta: tramosRenta };
})();
