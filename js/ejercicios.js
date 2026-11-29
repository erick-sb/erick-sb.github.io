/* Ejercicios interactivos de selección única (XE0156).
   Cada <ol class="opciones" data-ok="B" data-exp="..."> se vuelve clicable:
   la persona elige una opción; si acierta, se marca y aparece la explicación;
   si no, puede intentar de nuevo o ver la respuesta. */
(function () {
	var LETRAS = 'ABCDEFGH';
	function preparar(ol) {
		var ok = (ol.getAttribute('data-ok') || '').trim().toUpperCase();
		if (!ok || ol.getAttribute('data-listo')) return;
		ol.setAttribute('data-listo', '1');
		ol.classList.add('opciones-activas');
		var items = Array.prototype.slice.call(ol.children).filter(function (x) { return x.tagName === 'LI'; });
		var iOk = LETRAS.indexOf(ok);
		var fb = document.createElement('div');
		fb.className = 'ej-feedback';
		fb.setAttribute('aria-live', 'polite');
		ol.parentNode.insertBefore(fb, ol.nextSibling);
		var terminado = false;
		function explicar(acerto) {
			var exp = ol.getAttribute('data-exp') || '';
			fb.innerHTML = '<p class="ej-veredicto ' + (acerto ? 'ej-bien' : 'ej-sol') + '">' + (acerto ? '¡Correcto!' : 'La respuesta correcta es la ' + ok + '.') + '</p>' + (exp ? '<p class="ej-exp">' + exp + '</p>' : '') +
				'<button type="button" class="ej-btn ej-reset">Intentar de nuevo</button>';
			fb.querySelector('.ej-reset').addEventListener('click', reiniciar);
		}
		function reiniciar() {
			terminado = false; fb.innerHTML = '';
			items.forEach(function (li) { li.classList.remove('ej-correcta', 'ej-incorrecta', 'ej-descartada'); li.setAttribute('aria-disabled', 'false'); });
		}
		function mostrarCorrecta() {
			terminado = true;
			items.forEach(function (li, i) { if (i === iOk) li.classList.add('ej-correcta'); else if (!li.classList.contains('ej-incorrecta')) li.classList.add('ej-descartada'); li.setAttribute('aria-disabled', 'true'); });
		}
		items.forEach(function (li, i) {
			li.setAttribute('role', 'button');
			li.setAttribute('tabindex', '0');
			function elegir() {
				if (terminado || li.classList.contains('ej-incorrecta')) return;
				if (i === iOk) { li.classList.add('ej-correcta'); mostrarCorrecta(); explicar(true); }
				else {
					li.classList.add('ej-incorrecta');
					fb.innerHTML = '<p class="ej-veredicto ej-mal">No es esa. Intente con otra opción.</p><button type="button" class="ej-btn ej-ver">Ver la respuesta</button>';
					fb.querySelector('.ej-ver').addEventListener('click', function () { mostrarCorrecta(); explicar(false); });
				}
			}
			li.addEventListener('click', elegir);
			li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegir(); } });
		});
	}
	function marcarMenu() {
		var actual = decodeURIComponent(location.pathname.split('/').pop() || 'index.html');
		document.querySelectorAll('#colorlib-main-nav a[href]').forEach(function (a) { if (a.getAttribute('href') === actual) a.parentNode.classList.add('menu-actual'); });
	}
	function iniciar() {
		marcarMenu();
		document.querySelectorAll('ol.opciones[data-ok]').forEach(preparar);
		document.querySelectorAll('.exercise-section').forEach(function (s) {
			if (s.querySelector('ol.opciones[data-ok]') && !s.querySelector('.ej-ayuda')) {
				var t = s.querySelector('.exercise-tag');
				if (t) { var a = document.createElement('span'); a.className = 'ej-ayuda'; a.textContent = 'Haga clic en una opción'; t.parentNode.insertBefore(a, t.nextSibling); }
			}
		});
	}
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
