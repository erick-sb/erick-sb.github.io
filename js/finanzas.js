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
		var DEP = 1000, CAP = 100, RES = 100, PRE = DEP + CAP - RES, REMATE = 0.75; // millones de colones
		el.innerHTML = '<div class="fin-reglas"><span>Depósitos: <b>₡1 000 millones</b></span><span>Reserva: <b>10%</b> de los depósitos (₡100 millones)</span><span>Capital de los dueños: <b>₡100 millones</b></span></div>' +
			'<p class="fin-tit">Paso 1. ¿Cuántos clientes llegan a retirar su dinero?</p><div class="fin-btns fin-b1"></div>' +
			'<p class="fin-sub">Paso 2. Con el pánico, ¿qué lo habría detenido? <span class="fin-aviso">(primero escoja «Pánico»)</span></p><div class="fin-btns fin-b2"></div>' +
			'<div class="fin-balance"></div><p class="fin-texto"></p><p class="fin-nota">Cifras en millones de colones, ilustrativas. Si el banco tiene que vender préstamos de urgencia, se supone que solo consigue 75% de su valor.</p>';
		var bal = el.querySelector('.fin-balance'), texto = el.querySelector('.fin-texto');
		function pintar(s) {
			var esc = 1000;
			var activos = [['Reservas', s.res, 'res'], ['Préstamos', s.pre, 'pre']];
			var pasivos = [['Depósitos', s.dep, 'dep']].concat(s.bccr ? [['Préstamo del Banco Central', s.bccr, 'bccr']] : []).concat([['Capital de los dueños', Math.max(s.cap, 0), 'cap']]);
			function col2(tit, filas) {
				return '<div class="fin-col"><p class="fin-coltit">' + tit + '</p>' + filas.map(function (f) {
					return '<div class="fin-fila2"><span class="fin-nom2">' + f[0] + '</span><span class="fin-pista2"><span class="fin-barra2 ' + f[2] + '" style="width:' + (f[1] > 0 ? Math.max(1.5, f[1] / esc * 100) : 0) + '%"></span></span><span class="fin-val2">' + miles(f[1]) + '</span></div>';
				}).join('') + '</div>';
			}
			bal.innerHTML = '<div class="fin-estado ' + s.est + '">' + s.titulo + '</div>' +
				(s.retiro ? '<p class="fin-retiro">Retiros del día: <strong>' + miles(s.retiro) + '</strong>, el ' + Math.round(s.retiro / DEP * 100) + '% de los depósitos. Las reservas cubren hasta el 10%.</p>' : '') +
				'<div class="fin-cuentas">' + col2('Lo que tiene el banco', activos) + col2('Lo que debe (y lo de sus dueños)', pasivos) + '</div>';
			texto.innerHTML = s.texto;
		}
		function sacar(r) { // paga retiros r; si no alcanzan las reservas, vende préstamos con descuento
			var falta = Math.max(0, r - RES), vende = falta / REMATE, perdida = vende - falta;
			return { dep: DEP - r, res: Math.max(0, RES - r), pre: PRE - vende, cap: CAP - perdida, retiro: r };
		}
		var inicio = { dep: DEP, res: RES, pre: PRE, cap: CAP, est: 'ok', titulo: 'Un banco sano', texto: 'Los clientes depositaron ₡1 000 millones. El banco guarda el 10% como reserva (₡100 millones) y presta el resto, junto con los ₡100 millones de sus dueños: ₡1 000 millones en préstamos a familias y empresas que pagan sin problema. <strong>El dinero de los depositantes no está en la bóveda: está prestado.</strong> Y como quien recibe un préstamo lo deposita en otro banco, que también presta, el sistema crea dinero. Escoja un escenario.' };
		var e1 = [
			{ txt: 'Un día normal (5%)', f: function () { return Object.assign(sacar(50), { est: 'ok', titulo: 'Todo en orden', texto: 'Se retira el 5% de los depósitos, ₡50 millones, y las reservas alcanzan de sobra. Así funciona casi todos los días: nunca todos piden su dinero a la vez, y lo que unos retiran otros lo depositan.' }); } },
			{ txt: 'Corre un rumor (10%)', f: function () { return Object.assign(sacar(100), { est: 'alerta', titulo: 'Las reservas se agotaron', texto: 'Un rumor falso hace que se retire el 10% de los depósitos, ₡100 millones: justo lo que había en reserva. El banco paga a todos, pero se queda sin efectivo; si mañana llegan más clientes, ya no le alcanza. Fue lo que vivió el BAC San José en 2004: abrió más horas, pagó a todos y, cuando la gente vio que el dinero estaba ahí, la fila se deshizo.' }); } },
			{ txt: 'Pánico (40%)', f: function () { return Object.assign(sacar(400), { est: 'mal', titulo: 'Un banco sano quebró', texto: 'Se retira el 40% de los depósitos, ₡400 millones. Las reservas cubren ₡100 millones; para los otros ₡300 el banco tiene que vender préstamos de urgencia, y nadie los compra a su valor completo. Vende préstamos por ₡400 millones, consigue ₡300 y pierde ₡100 millones: todo el capital de sus dueños. <strong>Sus préstamos eran buenos; lo hundió la desconfianza.</strong>' }); } }
		];
		var e2 = [
			{ txt: 'Préstamo del Banco Central', f: function () { return { dep: DEP - 400, res: 0, pre: PRE, cap: CAP, bccr: 300, retiro: 400, est: 'ok', titulo: 'El banco sobrevive', texto: 'Ante el mismo pánico, el Banco Central actúa como <strong>prestamista de última instancia</strong>: le presta ₡300 millones con sus préstamos como garantía. El banco paga a todos sin rematar nada y no pierde capital; al ver que el dinero aparece, los depositantes dejan de correr.' }; } },
			{ txt: 'Seguro de depósitos', f: function () { return Object.assign(sacar(50), { est: 'ok', titulo: 'No hay corrida', texto: 'Con un <strong>seguro de depósitos</strong>, la mayoría de los ahorrantes sabe que recupera su dinero aunque el banco quiebre; en Costa Rica, el Fondo de Garantía de Depósitos cubre hasta ₡6 millones por persona. Sin razones para correr, el rumor no se convierte en pánico: los retiros se quedan en el 5% normal y las reservas alcanzan.' }); } }
		];
		var b1 = el.querySelector('.fin-b1'), b2 = el.querySelector('.fin-b2'), aviso = el.querySelector('.fin-aviso');
		function activar2(si) { b2.querySelectorAll('.fin-btn').forEach(function (x) { x.disabled = !si; if (!si) x.classList.remove('on'); }); aviso.style.display = si ? 'none' : ''; }
		botones(b1, e1, function (it, k) { b2.querySelectorAll('.fin-btn').forEach(function (x) { x.classList.remove('on'); }); activar2(k === 2); pintar(it.f()); }, -1);
		botones(b2, e2, function (it) { pintar(it.f()); }, -1);
		activar2(false);
		pintar(inicio);
	}

	/* ---------- 3. La cadena de la hipoteca ---------- */
	function hipoteca(el) {
		var nodos = ['Familia', 'Prestamista', 'Banco de inversión', 'Calificadora', 'Inversionistas', 'AIG'];
		var pasos = [
			{ txt: '1. Los buenos tiempos', anio: '2004-2006', flujo: true, cr: false,
				est: ['Compra casa con una hipoteca que quizá no pueda pagar', 'Presta y vende la hipoteca de inmediato', 'Junta miles de hipotecas y las vende en títulos', 'Les pone AAA a los tramos que considera seguros', 'Compran títulos AAA que pagan bien', 'Cobra por asegurarlos contra el impago'],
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
