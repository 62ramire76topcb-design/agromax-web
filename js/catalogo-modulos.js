// js/catalogo-modulos.js — Modular: sin +, detalle al tocar imagen, perfil fabricante
(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  // Quitar botones + de cards y hacer que la tarjeta completa abra el detalle
  function limpiarCards() {
    document.querySelectorAll('#lista-productos .product-card').forEach(function (card) {
      // Eliminar cualquier botón + / ban de la card
      card.querySelectorAll('button').forEach(function (btn) {
        var icon = btn.querySelector('.fa-plus, .fa-ban');
        var cls = btn.className || '';
        if (
          icon ||
          (cls.indexOf('w-10') >= 0 && cls.indexOf('h-10') >= 0 && cls.indexOf('rounded-xl') >= 0) ||
          (btn.getAttribute('onclick') || '').indexOf('agregarAlCarrito') >= 0
        ) {
          btn.remove();
        }
      });

      // Toda la card abre detalle (si aún no tiene handler propio)
      if (!card.getAttribute('data-detalle-bound')) {
        card.setAttribute('data-detalle-bound', '1');
        card.style.cursor = 'pointer';
        card.addEventListener('click', function (e) {
          if (e.target.closest && e.target.closest('button, a')) return;
          // Buscar índice desde onclick existente en hijos o data
          var onclickEl = card.querySelector('[onclick*="abrirDetalle"]');
          if (onclickEl) {
            var m = (onclickEl.getAttribute('onclick') || '').match(/abrirDetalle\((\d+)\)/);
            if (m && typeof window.abrirDetalle === 'function') {
              window.abrirDetalle(Number(m[1]));
              return;
            }
          }
        });
      }

      // Hint visual
      if (!card.querySelector('[data-hint-detalle]')) {
        var hint = document.createElement('p');
        hint.setAttribute('data-hint-detalle', '1');
        hint.className = 'text-[10px] text-green-700 font-medium px-3 pb-2';
        hint.textContent = 'Toca la imagen para ver detalle';
        card.appendChild(hint);
      }
    });
  }

  // Perfil fabricante modular en el modal
  window.renderFabricantePerfil = function (p) {
    var box = document.getElementById('det-fabricante-box');
    if (!box) return;
    var nombre = (p && (p.fabricante || p.empresa)) || '';
    if (!nombre) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }
    var desc = p.fabricanteDescripcion || p.empresaDescripcion || '';
    var web = p.fabricanteWeb || p.empresaWeb || '';
    var logo = p.fabricanteLogo || p.empresaLogo || '';
    box.classList.remove('hidden');
    box.innerHTML =
      '<button type="button" class="w-full text-left p-3 rounded-2xl border border-green-100 bg-green-50/60" onclick="event.stopPropagation();toggleFabricanteExpand()">' +
      '<div class="flex items-center gap-3">' +
      (logo
        ? '<img src="' + logo + '" class="w-11 h-11 rounded-xl object-cover border bg-white" alt="" onerror="this.style.display=\'none\'">' 
        : '<div class="w-11 h-11 rounded-xl bg-green-600 text-white flex items-center justify-center font-bold">' +
          nombre.charAt(0).toUpperCase() +
          '</div>') +
      '<div class="min-w-0 flex-1"><p class="text-[10px] uppercase tracking-wide text-green-700 font-bold">Fabricante</p>' +
      '<p class="font-bold text-slate-900 truncate">' +
      nombre +
      '</p><p class="text-[11px] text-slate-500">Toca para ver perfil de empresa</p></div>' +
      '<i id="fab-chevron" class="fas fa-chevron-down text-slate-400 text-sm"></i></div>' +
      '<div id="fab-expand" class="hidden mt-3 pt-3 border-t border-green-100 space-y-2">' +
      (desc
        ? '<p class="text-sm text-slate-600 leading-relaxed whitespace-pre-line">' + desc + '</p>'
        : '<p class="text-sm text-slate-400">Sin descripción de empresa aún. Agrégala desde el admin.</p>') +
      (web
        ? '<a href="' +
          (web.indexOf('http') === 0 ? web : 'https://' + web) +
          '" target="_blank" rel="noopener" class="inline-flex items-center gap-1 text-sm font-semibold text-green-700" onclick="event.stopPropagation()"><i class="fas fa-external-link-alt text-xs"></i> Sitio web</a>'
        : '') +
      '</div></button>';
  };

  window.toggleFabricanteExpand = function () {
    var el = document.getElementById('fab-expand');
    var ch = document.getElementById('fab-chevron');
    if (!el) return;
    var wasHidden = el.classList.contains('hidden');
    el.classList.toggle('hidden');
    if (ch) ch.style.transform = wasHidden ? 'rotate(180deg)' : '';
  };

  // Envolver abrirDetalle: descripción completa + perfil fabricante
  function wrapAbrirDetalle() {
    if (typeof window.abrirDetalle !== 'function') return false;
    if (window.abrirDetalle._agroWrapped) return true;
    var orig = window.abrirDetalle;
    window.abrirDetalle = function (index) {
      orig(index);
      var p = typeof allProductos !== 'undefined' ? allProductos[index] : null;
      if (!p) return;

      // Descripción completa (sin line-clamp)
      var desc = document.getElementById('det-desc');
      if (desc) {
        desc.textContent =
          p.descripcion ||
          p.detalle ||
          'Insumo agrícola de calidad AGROMAXGTM. Consulta dosis y aplicación con nuestro equipo.';
        desc.classList.remove(
          'line-clamp-2',
          'line-clamp-3',
          'line-clamp-4',
          'max-h-20',
          'max-h-24',
          'max-h-28',
          'overflow-hidden'
        );
        desc.classList.add('whitespace-pre-line');
        desc.style.maxHeight = 'none';
        desc.style.overflow = 'visible';
      }

      // Perfil de empresa fabricante
      if (typeof renderFabricantePerfil === 'function') renderFabricantePerfil(p);

      // Botón del modal: texto claro, sin icono +
      var addBtn = document.getElementById('det-add');
      if (addBtn) {
        if (addBtn.innerHTML.indexOf('fa-plus') >= 0 || addBtn.textContent.trim() === '+') {
          addBtn.innerHTML = 'Agregar al carrito';
        }
      }
    };
    window.abrirDetalle._agroWrapped = true;
    return true;
  }

  function boot() {
    wrapAbrirDetalle();
    limpiarCards();
    var grid = document.getElementById('lista-productos');
    if (grid && !grid._agroObs) {
      var obs = new MutationObserver(function () {
        limpiarCards();
        wrapAbrirDetalle();
      });
      obs.observe(grid, { childList: true, subtree: true });
      grid._agroObs = true;
    }
  }

  ready(function () {
    boot();
    // Reintentos suaves por si el catálogo base carga tarde
    var n = 0;
    var t = setInterval(function () {
      wrapAbrirDetalle();
      limpiarCards();
      n++;
      if (n > 20) clearInterval(t);
    }, 800);
  });
})();
