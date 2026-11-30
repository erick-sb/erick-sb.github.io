/* Diagrama interactivo de las dimensiones e indicadores del IPM de Costa Rica (INEC).
   Se usa en EC1100 (tema 16) y en XE0156 (4A): <div class="ipm" data-ipm></div> */
(function () {
	'use strict';
	var DIM = [
		{ n: 'Educación', c: '#2b3a8c', ind: ['No asistencia a la educación formal', 'Rezago educativo', 'Sin logro de bachillerato', 'Bajo desarrollo de capital humano'] },
		{ n: 'Vivienda y uso de internet', c: '#7a4a1e', ind: ['Mal estado del techo o el piso', 'Mal estado de las paredes exteriores', 'Hacinamiento', 'Sin uso de internet'] },
		{ n: 'Salud', c: '#6b1e34', ind: ['Sin seguro de salud', 'Sin servicio de agua', 'Sin eliminación de excretas', 'Sin eliminación de basura'] },
		{ n: 'Trabajo', c: '#2f7287', ind: ['Desempleo de larga duración o personas desalentadas', { g: 'Incumplimiento de derechos laborales', sub: ['Incumplimiento de salario mínimo', 'Incumplimiento de otros derechos laborales'] }, 'Empleo independiente informal'] },
		{ n: 'Protección social', c: '#9b2a6b', ind: ['Primera infancia sin cuido', 'Personas adultas mayores sin pensión', 'Personas con discapacidad sin transferencias', 'Fuera de la fuerza de trabajo por obligaciones familiares'] }
	];
	var UMBRAL = 20;
	function pesoInd(d) { return 20 / d.ind.length; }
	function fmt(v) { return String(Math.round(v * 100) / 100); }

	document.querySelectorAll('[data-ipm]').forEach(function (cont, k) {
		var html = '<div class="ipm-cols">';
		DIM.forEach(function (d, i) {
			html += '<div class="ipm-col" style="--c: ' + d.c + ';"><div class="ipm-cab"><span>' + d.n + '</span></div><div class="ipm-peso">20%</div><ul>';
			d.ind.forEach(function (t, j) {
				var w = pesoInd(d);
				function boton(txt, peso, sub) { return '<button type="button" class="ipm-ind' + (sub !== undefined ? ' ipm-sub' : '') + '" data-d="' + i + '" data-j="' + j + '"' + (sub !== undefined ? ' data-s="' + sub + '"' : '') + ' data-w="' + peso + '" aria-pressed="false">' + txt + '<small>' + fmt(peso) + '%</small></button>'; }
				if (typeof t === 'string') html += '<li>' + boton(t, w) + '</li>';
				else html += '<li class="ipm-grupo"><span class="ipm-gtit">' + t.g + ' <small>' + fmt(w) + '%</small></span>' + t.sub.map(function (x, k) { return boton(x, w / t.sub.length, k); }).join('') + '</li>';
			});
			html += '</ul></div>';
		});
		html += '</div><div class="ipm-medidor"><div class="ipm-pista"><div class="ipm-barra"></div><div class="ipm-umbral" style="left: ' + (UMBRAL / 50 * 100) + '%;"><span>umbral 20%</span></div></div>' +
			'<div class="ipm-escala"><span>0%</span><span>50% o más</span></div></div><p class="ipm-texto"></p>' +
			'<div class="oada-botones ipm-botones"><button type="button" data-caso="a">Hogar A</button><button type="button" data-caso="b">Hogar B</button><button type="button" data-caso="0">Borrar</button></div>';
		cont.innerHTML = html;
		var bots = cont.querySelectorAll('.ipm-ind');
		function calcular() {
			var tot = 0, n = 0, dims = {};
			bots.forEach(function (b) { if (b.classList.contains('marcado')) { var d = DIM[+b.getAttribute('data-d')]; tot += +b.getAttribute('data-w'); n++; dims[d.n] = 1; } });
			var pobre = tot >= UMBRAL - 1e-9, nd = Object.keys(dims).length;
			var barra = cont.querySelector('.ipm-barra'); barra.style.width = Math.min(100, tot / 50 * 100) + '%'; barra.classList.toggle('pobre', pobre);
			cont.querySelector('.ipm-texto').innerHTML = n === 0
				? 'Haga clic en las carencias que tiene un hogar (o pruebe con los hogares A y B). Cada dimensión pesa 20%, repartido en partes iguales entre sus indicadores; en Trabajo, el incumplimiento de derechos laborales se divide a su vez en dos mitades.'
				: 'Este hogar tiene <strong>' + n + '</strong> ' + (n === 1 ? 'carencia' : 'carencias') + ' en ' + nd + ' ' + (nd === 1 ? 'dimensión' : 'dimensiones') + ', que suman <strong>' + fmt(tot) + '%</strong> de la ponderación total. ' +
					(pobre ? 'Como alcanza el umbral de 20%, <strong>está en pobreza multidimensional</strong>, aunque su ingreso podría estar por encima de la línea de pobreza.' : 'Como no llega al umbral de 20%, <strong>no se considera pobre multidimensional</strong>, aunque tenga carencias.');
		}
		bots.forEach(function (b) { b.addEventListener('click', function () { b.classList.toggle('marcado'); b.setAttribute('aria-pressed', b.classList.contains('marcado')); calcular(); }); });
		var CASOS = { a: [[1, 2], [1, 3], [3, 2]], b: [[0, 2], [1, 0], [2, 0], [4, 1]] };
		cont.querySelectorAll('.ipm-botones button').forEach(function (bt) {
			bt.addEventListener('click', function () {
				var c = CASOS[bt.getAttribute('data-caso')] || [];
				bots.forEach(function (b) { var on = c.some(function (p) { return p[0] === +b.getAttribute('data-d') && p[1] === +b.getAttribute('data-j') && (p[2] === undefined ? !b.hasAttribute('data-s') : p[2] === +b.getAttribute('data-s')); }); b.classList.toggle('marcado', on); b.setAttribute('aria-pressed', on); });
				calcular();
			});
		});
		calcular();
	});
})();
