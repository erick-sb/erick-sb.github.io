/* Visor de PDF en ventana emergente (resúmenes y prácticas en Google Drive).
   Uso: <a href="https://drive.google.com/file/d/ID/view" data-visor="Título">.
   En pantallas muy pequeñas se abre directamente en Drive. */
(function () {
	var capa, marco, titulo, ultimo;

	function crear() {
		capa = document.createElement('div');
		capa.className = 'visor-capa';
		capa.setAttribute('role', 'dialog');
		capa.setAttribute('aria-modal', 'true');
		capa.innerHTML =
			'<div class="visor-caja">' +
			'<div class="visor-cab"><span class="visor-tit"></span>' +
			'<button type="button" class="visor-cerrar" aria-label="Cerrar">&times;</button></div>' +
			'<div class="visor-cuerpo"><div class="visor-carga">Cargando…</div><iframe title="Documento" allow="autoplay"></iframe></div>' +
			'</div>';
		document.body.appendChild(capa);
		marco = capa.querySelector('iframe');
		titulo = capa.querySelector('.visor-tit');
		capa.querySelector('.visor-cerrar').addEventListener('click', cerrar);
		capa.addEventListener('click', function (e) { if (e.target === capa) cerrar(); });
		marco.addEventListener('load', function () { capa.classList.add('visor-listo'); });
	}

	function abrir(url, tit) {
		if (!capa) crear();
		var m = url.match(/\/file\/d\/([^/?#]+)/);
		if (!m) return false;
		capa.classList.remove('visor-listo');
		titulo.textContent = tit || '';
		marco.src = 'https://drive.google.com/file/d/' + m[1] + '/preview';
		capa.classList.add('visor-abierto');
		document.body.classList.add('visor-sin-scroll');
		capa.querySelector('.visor-cerrar').focus();
		return true;
	}

	function cerrar() {
		if (!capa) return;
		capa.classList.remove('visor-abierto');
		document.body.classList.remove('visor-sin-scroll');
		marco.src = 'about:blank';
		if (ultimo) ultimo.focus();
	}

	document.addEventListener('click', function (e) {
		var a = e.target.closest ? e.target.closest('a[data-visor]') : null;
		if (!a || window.innerWidth < 480 || e.ctrlKey || e.metaKey || e.shiftKey) return;
		ultimo = a;
		if (abrir(a.href, a.getAttribute('data-visor'))) e.preventDefault();
	});
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && capa && capa.classList.contains('visor-abierto')) cerrar();
	});
})();
