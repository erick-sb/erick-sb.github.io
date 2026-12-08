/* Interactivos de la nota técnica "Promesas sobre el futuro: los activos financieros".
   [data-bono]     precio de un bono según la tasa de mercado (XE 6A, EC 23)
   [data-corrida]  una corrida bancaria (XE 6B, EC 21)
   [data-hipoteca] la cadena de la hipoteca de 2008 (XE 5B, EC 24)
   Todo es ilustrativo y no depende de archivos de datos. */
(function () {
	function miles(v) { return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0'); }
	function col(v) { return '₡' + miles(v); }
	function botones(cont, items, alPulsar, inicial) {
		cont.innerHTML = '';
		items.forEach(function (it, k) {
			var b = document.createElement('button'); b.type = 'button'; b.className = 'fin-btn' + (k === inicial ? ' on' : ''); b.innerHTML = it.txt;
			b.onclick = function () { cont.querySelectorAll('.fin-btn').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); alPulsar(it, k); };
			cont.appendChild(b);
		});
	}

	/* ---------- 1. El bono de Ana ---------- */
	function bono(el) {
		var C = 8000, F = 100000;
		var precios = {
			'A 1 año': function (i) { return (F + C) / (1 + i); },
			'A 10 años': function (i) { var p = 0; for (var t = 1; t <= 10; t++) p += C / Math.pow(1 + i, t); return p + F / Math.pow(1 + i, 10); },
			'Perpetuo': function (i) { return C / i; }
		};
		el.innerHTML = '<p class="fin-tit">¿Qué pasa con la tasa de interés de mercado al día siguiente?</p><div class="fin-btns"></div>' +
			'<div class="fin-bono"></div><p class="fin-texto"></p><p class="fin-nota">El bono paga ₡8 000 al año por cada ₡100 000 (un cupón de 8%). Al vencer devuelve los ₡100 000; el perpetuo nunca vence. La línea vertical marca los ₡100 000 que pagó Ana.</p>';
		var caja = el.querySelector('.fin-bono'), texto = el.querySelector('.fin-texto');
		var esc = [{ txt: 'Baja a 4%', i: 0.04 }, { txt: 'Baja a 6%', i: 0.06 }, { txt: 'Se queda en 8%', i: 0.08 }, { txt: 'Sube a 10%', i: 0.10 }, { txt: 'Sube a 12%', i: 0.12 }];
		function pintar(e) {
			var max = 220000;
			caja.innerHTML = '<div class="fin-ref" style="left:calc(var(--nom) + (100% - var(--nom) - var(--val)) * ' + (F / max) + ')"></div>' + Object.keys(precios).map(function (n) {
				var p = precios[n](e.i), d = p - F, cls = d > 0.5 ? 'gana' : (d < -0.5 ? 'pierde' : '');
				return '<div class="fin-fila"><span class="fin-nom">' + n + '</span><span class="fin-pista"><span class="fin-barra ' + cls + '" style="width:' + Math.min(100, p / max * 100) + '%"></span></span>' +
					'<span class="fin-val">' + col(p) + '<small class="' + cls + '">' + (Math.abs(d) < 0.5 ? 'sin cambio' : (d > 0 ? '+' : '−') + col(Math.abs(d))) + '</small></span></div>';
			}).join('');
			var nuevo = Math.round(e.i * 100);
			if (e.i > 0.08) texto.innerHTML = 'Ahora un bono nuevo de ₡100 000 paga <strong>' + col(e.i * F) + '</strong> al año, más que los ₡8 000 del de Ana. Nadie pagaría ₡100 000 por el de ella: tiene que bajarle el precio hasta que rinda lo mismo que uno nuevo, ' + nuevo + '%. Si vende, <strong>pierde</strong>. Y cuanto más largo el plazo, más pierde, porque durante más años recibirá menos que con un bono nuevo.';
			else if (e.i < 0.08) texto.innerHTML = 'Ahora un bono nuevo de ₡100 000 paga solo <strong>' + col(e.i * F) + '</strong> al año, y el de Ana, con sus ₡8 000, se vuelve atractivo. Habrá quien pague más de ₡100 000 por él: si lo vende, <strong>gana</strong>. Cuanto más largo el plazo, más vale, porque durante más años paga más que uno nuevo.';
			else texto.innerHTML = 'La tasa de mercado es igual al cupón del bono, así que los tres valen exactamente lo que pagó Ana: ₡100 000. Pruebe qué pasa si la tasa sube o baja.';
		}
		botones(el.querySelector('.fin-btns'), esc, pintar, 3);
		pintar(esc[3]);
	}

	/* ---------- 2. La corrida bancaria ---------- */
	function corrida(el) {
		var DEP = 1000, CAP = 80, RES = 100, PRE = DEP + CAP - RES; // millones de colones
		el.innerHTML = '<p class="fin-tit">¿Qué pasa en el Banco Ejemplo?</p><div class="fin-btns fin-b1"></div><p class="fin-sub">Y si hay pánico, ¿qué lo detiene?</p><div class="fin-btns fin-b2"></div>' +
			'<div class="fin-balance"></div><p class="fin-texto"></p><p class="fin-nota">Cifras en millones de colones, ilustrativas. Si el banco tiene que vender préstamos de urgencia, se supone que solo consigue 70% de su valor.</p>';
		var bal = el.querySelector('.fin-balance'), texto = el.querySelector('.fin-texto');
		function pintar(s) {
			var esc = 920; // escala de las barras
			var activos = [['Reservas', s.res, 'res'], ['Préstamos', s.pre, 'pre']].concat(s.bccr ? [] : []);
			var pasivos = [['Depósitos', s.dep, 'dep']].concat(s.bccr ? [['Préstamo del Banco Central', s.bccr, 'bccr']] : []).concat([['Capital de los dueños', Math.max(s.cap, 0), s.cap > 0 ? 'cap' : 'cap cero']]);
			function col2(tit, filas) {
				return '<div class="fin-col"><p class="fin-coltit">' + tit + '</p>' + filas.map(function (f) {
					return '<div class="fin-fila2"><span class="fin-nom2">' + f[0] + '</span><span class="fin-pista2"><span class="fin-barra2 ' + f[2] + '" style="width:' + Math.max(f[1] > 0 ? 1.5 : 0, f[1] / esc * 100) + '%"></span></span><span class="fin-val2">' + miles(f[1]) + '</span></div>';
				}).join('') + '</div>';
			}
			bal.innerHTML = '<div class="fin-estado ' + s.est + '">' + s.titulo + '</div><div class="fin-cuentas">' + col2('Lo que tiene el banco', activos) + col2('Lo que debe (y lo de sus dueños)', pasivos) + '</div>' +
				(s.retiro ? '<p class="fin-retiro">Retiros del día: <strong>' + miles(s.retiro) + '</strong> de ' + miles(DEP) + ' (' + Math.round(s.retiro / DEP * 100) + '% de los depósitos)</p>' : '');
			texto.innerHTML = s.texto;
		}
		var inicio = { dep: DEP, res: RES, pre: PRE, cap: CAP, est: 'ok', titulo: 'Un banco sano', texto: 'El banco recibió ₡1 000 millones en depósitos y sus dueños pusieron ₡80 millones de capital. Guarda ₡100 millones como reserva y prestó el resto: ₡980 millones en préstamos a familias y empresas que pagan sin problema. <strong>El dinero de los depositantes no está en la bóveda: está prestado.</strong> Y como quien recibió esos préstamos los deposita en otros bancos, que también prestan, el sistema crea dinero.' };
		function sacar(r) { // paga retiros r; si no alcanzan las reservas, vende préstamos al 70%
			var falta = Math.max(0, r - RES), vende = falta / 0.7, perdida = vende - falta;
			return { dep: DEP - r, res: Math.max(0, RES - r), pre: PRE - vende, cap: CAP - perdida, falta: falta, perdida: perdida };
		}
		var e1 = [
			{ txt: 'Un día normal', f: function () { var s = sacar(30); return Object.assign(s, { retiro: 30, est: 'ok', titulo: 'Todo en orden', texto: 'Algunos clientes retiran dinero, otros depositan. Los ₡30 millones de retiros se pagan sin problema con las reservas. Así funciona casi todos los días: nunca todos piden su dinero a la vez.' }); } },
			{ txt: 'Corre un rumor', f: function () { var s = sacar(100); return Object.assign(s, { retiro: 100, est: 'alerta', titulo: 'Las reservas se agotaron', texto: 'Un rumor falso hace que se retiren ₡100 millones. El banco paga, pero se queda sin reservas: si mañana llegan más clientes, ya no tiene efectivo. Fue lo que vivió el BAC San José en 2004. Abrió más horas y pagó a todos, y cuando la gente vio que el dinero estaba ahí, la fila se deshizo.' }); } },
			{ txt: 'Pánico', f: function () { var s = sacar(300); return Object.assign(s, { retiro: 300, est: 'mal', titulo: 'Un banco sano quebró', texto: 'Se retiran ₡300 millones. Las reservas alcanzan para ₡100 millones; para los otros ₡200, el banco tiene que vender préstamos de urgencia, y nadie los compra a su valor completo. Para conseguir ₡200 millones vende préstamos por ₡' + miles(200 / 0.7) + ' millones y pierde ₡' + miles(200 / 0.7 - 200) + ' millones, más que todo su capital. <strong>Sus préstamos eran buenos; lo hundió la desconfianza.</strong>' }); } }
		];
		var e2 = [
			{ txt: 'Préstamo del Banco Central', f: function () { return { dep: DEP - 300, res: 0, pre: PRE, cap: CAP, bccr: 200, retiro: 300, est: 'ok', titulo: 'El banco sobrevive', texto: 'El Banco Central actúa como <strong>prestamista de última instancia</strong>: le presta ₡200 millones con sus préstamos como garantía. El banco paga a todos sin rematar nada, no pierde capital y, al ver que el dinero aparece, los depositantes dejan de correr.' }; } },
			{ txt: 'Seguro de depósitos', f: function () { var s = sacar(40); return Object.assign(s, { retiro: 40, est: 'ok', titulo: 'No hay corrida', texto: 'Con un <strong>seguro de depósitos</strong>, la mayoría de los ahorrantes sabe que recupera su dinero aunque el banco quiebre; en Costa Rica, el Fondo de Garantía de Depósitos cubre hasta ₡6 millones por persona. Sin razones para correr, los retiros se quedan en ₡40 millones y las reservas alcanzan.' }); } }
		];
		var b1 = el.querySelector('.fin-b1'), b2 = el.querySelector('.fin-b2');
		function limpiar(c) { c.querySelectorAll('.fin-btn').forEach(function (x) { x.classList.remove('on'); }); }
		botones(b1, e1, function (it) { limpiar(b2); pintar(it.f()); }, -1);
		botones(b2, e2, function (it) { limpiar(b1); pintar(it.f()); }, -1);
		pintar(inicio);
	}

	/* ---------- 3. La cadena de la hipoteca ---------- */
	function hipoteca(el) {
		var nodos = ['Familia', 'Prestamista', 'Banco de inversión', 'Calificadora', 'Inversionistas', 'AIG'];
		var pasos = [
			{ txt: '1. Los buenos tiempos', anio: '2004-2006', flujo: true, cr: false,
				est: ['Compra casa con una hipoteca que quizá no pueda pagar', 'Presta y vende la hipoteca de inmediato', 'Junta miles de hipotecas y las vende en títulos', 'Les pone AAA a los tramos "seguros"', 'Compran títulos AAA que pagan bien', 'Cobra por asegurarlos contra el impago'],
				mal: [], texto: 'Las tasas están bajas y el precio de las casas sube sin parar. Cada eslabón cobra una comisión y le pasa el riesgo al siguiente. Si una familia no paga, se piensa, la casa valdrá más y alcanzará para cubrir la deuda.' },
			{ txt: '2. Los impagos', anio: '2007', flujo: true, cr: false,
				est: ['Deja de pagar: el precio de su casa cayó', 'Los que se quedaron con hipotecas quiebran', 'Tiene títulos que ya nadie quiere comprar', 'Rebaja las notas, demasiado tarde', 'Pérdidas... pero ¿cuántas y dónde?', 'Tiene que pagar seguros sin reservas'],
				mal: [0, 1, 2, 4, 5], texto: 'Los precios de las viviendas empiezan a caer y los impagos se multiplican. Lo peor es que nadie sabe cuánto valen los títulos ni quién los tiene: cualquier banco podría estar en problemas.' },
			{ txt: '3. El pánico', anio: '2008', flujo: false, cr: false,
				est: ['Pierde la casa', 'Sin crédito', 'Lehman Brothers quiebra el 15 de setiembre', 'Su nota AAA ya no significa nada', 'Venden todo a cualquier precio', 'Rescatada con 85 000 millones de dólares'],
				mal: [0, 1, 2, 3, 4, 5], texto: 'Los bancos dejan de prestarse entre sí porque nadie confía en nadie. Quiebra Lehman Brothers y al día siguiente el gobierno estadounidense rescata a AIG. El crédito se congela en todo el mundo.' },
			{ txt: '4. Llega a Costa Rica', anio: '2009', flujo: false, cr: true,
				est: ['Pierde la casa', 'Sin crédito', 'Quebrado', 'Su nota AAA ya no significa nada', 'Venden todo a cualquier precio', 'Rescatada'],
				mal: [0, 1, 2, 3, 4, 5], texto: 'La hipoteca de Florida nunca pasó por Costa Rica; lo que viajó fue la desconfianza. Sin crédito y con miedo, los estadounidenses viajaron e invirtieron menos y compraron menos de nuestras exportaciones. En 2009 llegaron cerca de 8% menos turistas, la inversión extranjera directa cayó en unos 700 millones de dólares y la producción cayó por primera vez en más de dos décadas.' }
		];
		el.innerHTML = '<div class="fin-btns"></div><div class="hip-cadena"></div><div class="hip-cr"><span class="hip-cr-tit">Costa Rica</span><span class="hip-cr-txt"></span></div><p class="fin-texto"></p><p class="fin-nota">Esquema simplificado. Fuentes de las cifras de Costa Rica: Instituto Costarricense de Turismo, Villarreal y Gómez (2010) y CEPAL (2010).</p>';
		var cad = el.querySelector('.hip-cadena'), cr = el.querySelector('.hip-cr'), texto = el.querySelector('.fin-texto');
		cad.innerHTML = nodos.map(function (n, k) { return (k > 0 && k < 5 ? '<span class="hip-flecha"></span>' : '') + '<div class="hip-nodo' + (k === 5 ? ' hip-aig' : '') + '"><span class="hip-nom">' + n + '</span><span class="hip-est"></span></div>'; }).join('');
		function pintar(p) {
			var ns = cad.querySelectorAll('.hip-nodo');
			ns.forEach(function (n, k) {
				n.classList.toggle('mal', p.mal.indexOf(k) >= 0);
				var e = n.querySelector('.hip-est'); e.style.opacity = 0;
				setTimeout(function () { e.textContent = p.est[k]; e.style.opacity = 1; }, 120 + k * 110);
			});
			cad.classList.toggle('fluye', p.flujo);
			cr.classList.toggle('on', p.cr);
			cr.querySelector('.hip-cr-txt').textContent = p.cr ? 'Turistas −8% · inversión extranjera −700 millones de dólares · producción cerca de −1%' : 'Turismo, exportaciones e inversión extranjera crecen';
			texto.innerHTML = '<strong>' + p.anio + '.</strong> ' + p.texto;
		}
		botones(el.querySelector('.fin-btns'), pasos, pintar, 0);
		pintar(pasos[0]);
	}

	function iniciar() {
		document.querySelectorAll('[data-bono]').forEach(bono);
		document.querySelectorAll('[data-corrida]').forEach(corrida);
		document.querySelectorAll('[data-hipoteca]').forEach(hipoteca);
	}
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
