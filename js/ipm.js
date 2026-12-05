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
	// Definiciones del INEC (ENAHO 2026): el hogar está privado si...
	var DEF = {
		'No asistencia a la educación formal': 'al menos una persona de 5 a 17 años no asiste a la educación formal, o asiste a educación abierta.',
		'Rezago educativo': 'al menos una persona de 7 a 19 años asiste a la educación formal con dos o más años de rezago.',
		'Sin logro de bachillerato': 'al menos una persona de 18 a 24 años no tiene bachillerato de secundaria (académica o técnica) o no asiste a la educación formal.',
		'Bajo desarrollo de capital humano': 'ninguna persona tiene de 25 a 46 años y bachillerato, o de 47 a 64 años y noveno año (vale también alguna certificación de educación no formal).',
		'Mal estado del techo o el piso': 'el techo o el piso de la vivienda están en mal estado.',
		'Mal estado de las paredes exteriores': 'las paredes exteriores de la vivienda están en mal estado.',
		'Hacinamiento': 'la vivienda mide menos de 30 m² y viven dos o más personas, de 30 a 40 m² y viven tres o más, o de 41 a 60 m² y viven siete o más (las personas solas no se consideran).',
		'Sin uso de internet': 'ninguna persona de 5 años o más usó internet en los últimos tres meses (no aplica a hogares formados solo por personas de 65 años o más).',
		'Sin seguro de salud': 'al menos una persona de 18 años o más no tiene seguro de salud, público o privado.',
		'Sin servicio de agua': 'no hay tubería de agua dentro de la vivienda, o el agua viene de pozo, río, naciente, lluvia u otra fuente que no sea acueducto.',
		'Sin eliminación de excretas': 'no hay servicio sanitario exclusivo del hogar, o es de hueco, pozo negro, letrina u otro sistema distinto del alcantarillado o el tanque séptico.',
		'Sin eliminación de basura': 'la basura se bota en un hueco, se entierra, se quema o se tira a un lote, río o mar (en zona rural, enterrarla no cuenta).',
		'Desempleo de larga duración o personas desalentadas': 'al menos una persona de 15 años o más lleva más de 12 meses buscando trabajo, o está fuera de la fuerza de trabajo por desaliento.',
		'Incumplimiento de salario mínimo': 'al menos una persona asalariada del sector privado gana menos del salario mínimo por hora.',
		'Incumplimiento de otros derechos laborales': 'a al menos una persona asalariada del sector privado se le incumplen dos o más garantías: aguinaldo, vacaciones, riesgos del trabajo, pensión u horas extra.',
		'Empleo independiente informal': 'al menos una persona que mantiene al hogar trabaja por cuenta propia en una actividad no inscrita y sin contabilidad formal.',
		'Primera infancia sin cuido': 'al menos un niño de 0 a 4 años no asiste a CEN-CINAI, Red de Cuido, materno o prekínder, y no hay un adulto fuera de la fuerza de trabajo que lo cuide.',
		'Personas adultas mayores sin pensión': 'ninguna persona adulta mayor recibe pensión (contributiva, no contributiva, extranjera o alimentaria).',
		'Personas con discapacidad sin transferencias': 'al menos una persona con discapacidad no trabaja y no recibe ninguna transferencia monetaria.',
		'Fuera de la fuerza de trabajo por obligaciones familiares': 'al menos una persona de 15 a 74 años no trabaja por obligaciones familiares y hay más de dos dependientes por cada persona en la fuerza de trabajo.'
	};
	var UMBRAL = 20;
	function pesoInd(d) { return 20 / d.ind.length; }
	function fmt(v) { return String(Math.round(v * 100) / 100); }

	document.querySelectorAll('[data-ipm]').forEach(function (cont, k) {
		var html = '<div class="ipm-cols">';
		DIM.forEach(function (d, i) {
			html += '<div class="ipm-col" style="--c: ' + d.c + ';"><div class="ipm-cab"><span>' + d.n + '</span></div><div class="ipm-peso">20%</div><ul>';
			d.ind.forEach(function (t, j) {
				var w = pesoInd(d);
				function boton(txt, peso, sub) { return '<button type="button" class="ipm-ind' + (sub !== undefined ? ' ipm-sub' : '') + '" data-d="' + i + '" data-j="' + j + '"' + (sub !== undefined ? ' data-s="' + sub + '"' : '') + ' data-w="' + peso + '" data-n="' + txt + '" aria-pressed="false">' + txt + '<small>' + fmt(peso) + '%</small></button>'; }
				if (typeof t === 'string') html += '<li>' + boton(t, w) + '</li>';
				else html += '<li class="ipm-grupo"><span class="ipm-gtit">' + t.g + ' <small>' + fmt(w) + '%</small></span>' + t.sub.map(function (x, k) { return boton(x, w / t.sub.length, k); }).join('') + '</li>';
			});
			html += '</ul></div>';
		});
		html += '</div><div class="ipm-medidor"><div class="ipm-pista"><div class="ipm-barra"></div><div class="ipm-umbral" style="left: ' + (UMBRAL / 50 * 100) + '%;"><span>umbral 20%</span></div></div>' +
			'<div class="ipm-escala"><span>0%</span><span>50% o más</span></div></div><p class="ipm-texto"></p><p class="ipm-def"></p>' +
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
					(pobre ? 'Como alcanza el umbral de 20%, <strong>está en pobreza multidimensional</strong>, aunque su ingreso podría estar por encima de la línea de pobreza.' : 'Como no llega al umbral de 20%, <strong>no está en pobreza multidimensional</strong>, aunque tenga carencias.');
		}
		var defEl = cont.querySelector('.ipm-def');
		bots.forEach(function (b) { b.addEventListener('click', function () { b.classList.toggle('marcado'); b.setAttribute('aria-pressed', b.classList.contains('marcado')); var nm = b.getAttribute('data-n'); defEl.innerHTML = DEF[nm] ? '<strong>' + nm + ':</strong> el hogar está privado si ' + DEF[nm] : ''; calcular(); }); });
		var CASOS = { a: [[1, 2], [1, 3], [3, 2]], b: [[0, 2], [1, 0], [2, 0], [4, 1]] };
		cont.querySelectorAll('.ipm-botones button').forEach(function (bt) {
			bt.addEventListener('click', function () {
				var c = CASOS[bt.getAttribute('data-caso')] || [];
				defEl.innerHTML = '';
				bots.forEach(function (b) { var on = c.some(function (p) { return p[0] === +b.getAttribute('data-d') && p[1] === +b.getAttribute('data-j') && (p[2] === undefined ? !b.hasAttribute('data-s') : p[2] === +b.getAttribute('data-s')); }); b.classList.toggle('marcado', on); b.setAttribute('aria-pressed', on); });
				calcular();
			});
		});
		calcular();
	});
})();
