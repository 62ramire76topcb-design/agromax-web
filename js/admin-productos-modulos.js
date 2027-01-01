// js/admin-productos-modulos.js — Módulo admin productos (flags, galería preview)
// No reemplaza el form base: lo complementa de forma segura.
(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  function el(id) {
    return document.getElementById(id);
  }

  window.agroPreviewGaleria = function () {
    var ta = el('imageUrls');
    var box = el('agro-galeria-preview');
    if (!ta) return;
    if (!box) {
      box = document.createElement('div');
      box.id = 'agro-galeria-preview';
      box.className = 'flex flex-wrap gap-2 mt-2';
      ta.parentNode.appendChild(box);
    }
    var urls = (ta.value || '')
      .split(/[\n,]+/)
      .map(function (s) { return s.trim(); })
      .filter(function (u) { return u.indexOf('http') === 0; })
      .slice(0, 8);
    if (!urls.length) {
      box.innerHTML = '<p class="text-[10px] text-slate-400">Sin imágenes extra aún</p>';
      return;
    }
    box.innerHTML = urls
      .map(function (u) {
        return (
          '<div class="relative w-14 h-14 rounded-xl overflow-hidden border border-slate-200 bg-slate-50">' +
          '<img src="' + u.replace(/"/g, '') + '" class="w-full h-full object-cover" onerror="this.parentNode.style.opacity=0.3" alt="">' +
          '</div>'
        );
      })
      .join('');
  };

  function injectFlags() {
    if (el('agro-flags-box')) return;
    if (!el('fabricante') && !el('nombre')) return;
    var formRoot = document.querySelector('#main-content .space-y-5') || document.getElementById('main-content');
    if (!formRoot) return;

    var p = window._agroProductoEditando || null;
    var box = document.createElement('div');
    box.id = 'agro-flags-box';
    box.className = 'rounded-2xl border border-amber-100 bg-amber-50/50 p-4';
    box.innerHTML =
      '<p class="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2"><i class="fas fa-star mr-1 text-amber-500"></i> Destacados en catálogo</p>' +
      '<div class="flex flex-wrap gap-3 text-sm">' +
      '<label class="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" id="flag-masVendido" class="rounded border-slate-300 text-green-600"> Más vendido</label>' +
      '<label class="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" id="flag-recomendado" class="rounded border-slate-300 text-green-600"> Recomendado</label>' +
      '<label class="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" id="flag-oferta" class="rounded border-slate-300 text-green-600"> Oferta</label>' +
      '</div>' +
      '<p class="text-[10px] text-slate-500 mt-2">Aparecen en las filas del inicio (Más vendidos / Recomendados / Ofertas).</p>';

    var saveBtn = formRoot.querySelector('button[onclick*="guardarProducto"]');
    if (saveBtn && saveBtn.parentNode && saveBtn.parentNode.parentNode) {
      saveBtn.parentNode.parentNode.insertBefore(box, saveBtn.parentNode);
    } else {
      formRoot.appendChild(box);
    }

    if (p) {
      if (el('flag-masVendido')) el('flag-masVendido').checked = !!(p.masVendido || p.bestSeller);
      if (el('flag-recomendado')) el('flag-recomendado').checked = !!(p.recomendado || p.destacado);
      if (el('flag-oferta')) el('flag-oferta').checked = !!(p.oferta || p.promo);
    }

    var ta = el('imageUrls');
    if (ta && !ta._agroBound) {
      ta._agroBound = true;
      ta.addEventListener('input', function () {
        if (typeof agroPreviewGaleria === 'function') agroPreviewGaleria();
      });
      agroPreviewGaleria();
    }
  }

  function wrapGuardar() {
    if (typeof window.guardarProductoPro !== 'function') return false;
    if (window.guardarProductoPro._agroFlags) return true;
    var orig = window.guardarProductoPro;
    window.guardarProductoPro = async function () {
      window._agroPendingFlags = {
        masVendido: !!(el('flag-masVendido') && el('flag-masVendido').checked),
        recomendado: !!(el('flag-recomendado') && el('flag-recomendado').checked),
        oferta: !!(el('flag-oferta') && el('flag-oferta').checked)
      };
      return orig.apply(this, arguments);
    };
    window.guardarProductoPro._agroFlags = true;
    return true;
  }

  function wrapFirestoreFlags() {
    if (typeof db === 'undefined' || !db || db._agroFlagsWrapped) return;
    try {
      var origCollection = db.collection.bind(db);
      db.collection = function (name) {
        var col = origCollection(name);
        if (name !== 'productos') return col;
        var origAdd = col.add.bind(col);
        var origDoc = col.doc.bind(col);
        col.add = function (data) {
          if (window._agroPendingFlags) {
            Object.assign(data, window._agroPendingFlags);
            window._agroPendingFlags = null;
          }
          return origAdd(data);
        };
        col.doc = function (id) {
          var ref = origDoc(id);
          var origUpdate = ref.update.bind(ref);
          ref.update = function (data) {
            if (window._agroPendingFlags) {
              Object.assign(data, window._agroPendingFlags);
              window._agroPendingFlags = null;
            }
            return origUpdate(data);
          };
          return ref;
        };
        return col;
      };
      db._agroFlagsWrapped = true;
    } catch (e) {
      console.warn('agro flags wrap:', e);
    }
  }

  function wrapForm() {
    if (typeof window.mostrarFormularioProducto !== 'function') return false;
    if (window.mostrarFormularioProducto._agroMod) return true;
    var orig = window.mostrarFormularioProducto;
    window.mostrarFormularioProducto = function (producto) {
      window._agroProductoEditando = producto || null;
      orig(producto);
      setTimeout(function () {
        injectFlags();
        if (typeof agroPreviewGaleria === 'function') agroPreviewGaleria();
      }, 50);
    };
    window.mostrarFormularioProducto._agroMod = true;
    return true;
  }

  function boot() {
    wrapFirestoreFlags();
    wrapForm();
    wrapGuardar();
    injectFlags();
  }

  ready(function () {
    boot();
    var n = 0;
    var t = setInterval(function () {
      boot();
      n++;
      if (n > 30) clearInterval(t);
    }, 500);
  });
})();
