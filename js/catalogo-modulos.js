// js/catalogo-modulos.js — Módulos AGROMAX: detalle, carrito, búsqueda, fabricante
(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  function money(amount) {
    if (typeof window.formatAgroMoney === 'function') return window.formatAgroMoney(amount);
    return 'Q' + Number(amount || 0).toLocaleString('es-GT');
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text == null ? '' : String(text);
  }

  function limpiarCards() {
    document.querySelectorAll('#lista-productos .product-card').forEach(function (card) {
      card.querySelectorAll('button').forEach(function (btn) {
        var icon = btn.querySelector('.fa-plus, .fa-ban');
        var cls = btn.className || '';
        var oc = btn.getAttribute('onclick') || '';
        if (icon || (cls.indexOf('w-10') >= 0 && cls.indexOf('h-10') >= 0) || oc.indexOf('agregarAlCarrito') >= 0) {
          btn.remove();
        }
      });
      if (!card.getAttribute('data-detalle-bound')) {
        card.setAttribute('data-detalle-bound', '1');
        card.style.cursor = 'pointer';
        card.addEventListener('click', function (e) {
          if (e.target.closest && e.target.closest('button, a')) return;
          var onclickEl = card.querySelector('[onclick*="abrirDetalle"]');
          if (onclickEl) {
            var m = (onclickEl.getAttribute('onclick') || '').match(/abrirDetalle\((\d+)\)/);
            if (m && typeof window.abrirDetalle === 'function') window.abrirDetalle(Number(m[1]));
          }
        });
      }
      if (!card.querySelector('[data-hint-detalle]')) {
        var hint = document.createElement('p');
        hint.setAttribute('data-hint-detalle', '1');
        hint.className = 'text-[10px] text-green-700 font-medium px-3 pb-2';
        hint.textContent = 'Toca la imagen para ver detalle';
        card.appendChild(hint);
      }
    });
  }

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
          nombre.charAt(0).toUpperCase() + '</div>') +
      '<div class="min-w-0 flex-1"><p class="text-[10px] uppercase tracking-wide text-green-700 font-bold">Fabricante</p>' +
      '<p class="font-bold text-slate-900 truncate">' + nombre + '</p>' +
      '<p class="text-[11px] text-slate-500">Toca para ver perfil de empresa</p></div>' +
      '<i id="fab-chevron" class="fas fa-chevron-down text-slate-400 text-sm"></i></div>' +
      '<div id="fab-expand" class="hidden mt-3 pt-3 border-t border-green-100 space-y-2">' +
      (desc
        ? '<p class="text-sm text-slate-600 leading-relaxed whitespace-pre-line">' + desc + '</p>'
        : '<p class="text-sm text-slate-400">Sin descripción de empresa aún.</p>') +
      (web
        ? '<a href="' + (web.indexOf('http') === 0 ? web : 'https://' + web) +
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

  function wrapAbrirDetalle() {
    if (typeof window.abrirDetalle !== 'function') return false;
    if (window.abrirDetalle._agroWrapped) return true;
    var orig = window.abrirDetalle;
    window.abrirDetalle = function (index) {
      try { orig(index); } catch (err) {
        console.warn('abrirDetalle recuperado:', err);
        var p0 = typeof allProductos !== 'undefined' ? allProductos[index] : null;
        if (p0) {
          var modal = document.getElementById('product-modal');
          if (modal) modal.classList.remove('hidden');
          setText('det-nombre', p0.nombre || '');
          setText('det-precio', money(p0.precio));
          setText('det-desc', p0.descripcion || p0.detalle || 'Insumo agrícola de calidad AGROMAXGTM.');
          setText('det-cat', p0.categoria || 'Producto');
          setText('det-unidad', p0.unidad || '');
          var img = document.getElementById('det-img');
          if (img) img.src = (typeof imgSrc === 'function' ? imgSrc(p0) : p0.imageUrl) || '';
        }
      }
      var p = typeof allProductos !== 'undefined' ? allProductos[index] : null;
      if (!p) return;
      var desc = document.getElementById('det-desc');
      if (desc) {
        desc.textContent = p.descripcion || p.detalle || 'Insumo agrícola de calidad AGROMAXGTM. Consulta dosis y aplicación con nuestro equipo.';
        desc.classList.remove('line-clamp-2', 'line-clamp-3', 'line-clamp-4', 'max-h-20', 'max-h-24', 'overflow-hidden');
        desc.classList.add('whitespace-pre-line');
        desc.style.maxHeight = 'none';
        desc.style.overflow = 'visible';
      }
      var fab = document.getElementById('det-fabricante');
      if (fab) {
        if (p.fabricante) { fab.textContent = 'Visita la tienda de ' + p.fabricante; fab.classList.remove('hidden'); }
        else fab.classList.add('hidden');
      }
      if (typeof renderFabricantePerfil === 'function') renderFabricantePerfil(p);
      var relBox = document.getElementById('det-relacionados');
      if (relBox && typeof allProductos !== 'undefined') {
        var cat = p.categoria || '';
        var rel = allProductos.filter(function (x, i) {
          return i !== index && (Number(x.stock) || 0) > 0 && x.categoria === cat;
        }).slice(0, 6);
        if (!rel.length) relBox.classList.add('hidden');
        else {
          relBox.classList.remove('hidden');
          relBox.innerHTML =
            '<p class="text-sm font-bold text-slate-800 mb-2">Productos relacionados</p>' +
            '<div class="flex gap-2 overflow-x-auto pb-1 snap-x">' +
            rel.map(function (r) {
              var ri = allProductos.findIndex(function (x) { return x.nombre === r.nombre && x.precio === r.precio; });
              var src = typeof imgSrc === 'function' ? imgSrc(r) : r.imageUrl || '';
              return '<button type="button" onclick="abrirDetalle(' + ri + ')" class="snap-start shrink-0 w-28 text-left">' +
                '<div class="aspect-[4/5] rounded-xl overflow-hidden bg-slate-100 mb-1"><img src="' + src + '" class="w-full h-full object-cover" alt=""></div>' +
                '<p class="text-[11px] font-semibold line-clamp-2">' + (r.nombre || '') + '</p>' +
                '<p class="text-xs font-bold text-green-700">Q' + Number(r.precio || 0).toLocaleString('es-GT') + '</p></button>';
            }).join('') + '</div>';
        }
      }
      var addBtn = document.getElementById('det-add');
      if (addBtn) {
        addBtn.innerHTML = 'Agregar al carrito';
        addBtn.onclick = function () {
          if (typeof detAdd === 'function') detAdd();
          else if (typeof agregarAlCarrito === 'function') agregarAlCarrito(index);
        };
      }
      var modal = document.getElementById('product-modal');
      if (modal) modal.classList.remove('hidden');
    };
    window.abrirDetalle._agroWrapped = true;
    return true;
  }

  window.abrirCheckout = function () {
    if (typeof window.abrirFormularioCheckout === 'function') window.abrirFormularioCheckout('whatsapp');
    else {
      var m = document.getElementById('checkout-modal');
      if (m) m.classList.remove('hidden');
    }
  };

  window.agroBuscarYAbrir = function () {
    var input = document.getElementById('buscador');
    var q = (input && input.value ? input.value : '').trim().toLowerCase();
    if (!q || typeof allProductos === 'undefined' || !allProductos.length) {
      if (typeof filtrarProductos === 'function') filtrarProductos();
      return;
    }
    if (typeof filtrarProductos === 'function') filtrarProductos();
    var best = -1, bestScore = 0;
    allProductos.forEach(function (p, i) {
      var n = (p.nombre || '').toLowerCase();
      var score = 0;
      if (n === q) score = 100;
      else if (n.indexOf(q) === 0) score = 80;
      else if (n.indexOf(q) >= 0) score = 50;
      else if ((p.fabricante || '').toLowerCase().indexOf(q) >= 0) score = 30;
      else if ((p.categoria || '').toLowerCase().indexOf(q) >= 0) score = 20;
      if (score > bestScore) { bestScore = score; best = i; }
    });
    if (best >= 0 && bestScore >= 50 && typeof window.abrirDetalle === 'function') window.abrirDetalle(best);
  };

  function aplicarMonedaCatalogo(root) {
    if (typeof window.formatAgroMoney !== 'function' || !root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var raw = (node.nodeValue || '').trim();
      var match = raw.match(/^Q\s*([\d,]+(?:\.[\d]{1,2})?)$/);
      if (!match) return;
      var amount = Number(match[1].replace(/,/g, ''));
      if (Number.isFinite(amount)) { var formatted = window.formatAgroMoney(amount); if (formatted !== raw) node.nodeValue = node.nodeValue.replace(raw, formatted); }
    });
  }

  function boot() {
    aplicarMonedaCatalogo(document.body);
    if (!window._agroMoneyObserver && document.body) {
      window._agroMoneyObserver = new MutationObserver(function () { aplicarMonedaCatalogo(document.body); });
      window._agroMoneyObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    aplicarMonedaCatalogo(document.getElementById('lista-productos'));
    ['row-mas-vendidos','row-recomendados','row-ofertas','row-recientes','grid-mas-vendidos','grid-recomendados','product-modal','cart-modal'].forEach(function(id) {
      aplicarMonedaCatalogo(document.getElementById(id));
    });
    wrapAbrirDetalle();
    limpiarCards();
    var grid = document.getElementById('lista-productos');
    if (grid && !grid._agroObs) {
      var obs = new MutationObserver(function () { limpiarCards(); wrapAbrirDetalle(); aplicarMonedaCatalogo(grid); });
      obs.observe(grid, { childList: true, subtree: true });
      grid._agroObs = true;
    }
  }

  ready(async function () {
    if (typeof window.cargarConfigPublica === 'function') { try { await window.cargarConfigPublica(); } catch (e) {} }
    boot();
    var n = 0;
    var t = setInterval(function () {
      wrapAbrirDetalle(); limpiarCards(); n++;
      if (n > 25) clearInterval(t);
    }, 700);
  });
})();
