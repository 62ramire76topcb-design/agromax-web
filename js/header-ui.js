// js/header-ui.js — Header sticky + menú modular con modales (estilo Amazon)
(function () {
  var LANG_KEY = 'agromax_lang';
  var currentLang = localStorage.getItem(LANG_KEY) || 'es';

  var i18n = {
    es: {
      search: 'Buscar productos...',
      menu: 'Menú',
      catalog: 'Catálogo',
      offers: 'Ofertas del día',
      featured: 'Destacados',
      how: 'Cómo comprar',
      track: 'Seguir mi pedido',
      cats: 'Categorías',
      lang: 'Idioma',
      contact: 'Horario y contacto',
      whatsapp: 'WhatsApp',
      close: 'Cerrar',
      langTitle: 'Idioma / Language',
      langHint: 'Elige el idioma de la tienda',
      offersTitle: 'Ofertas del día',
      offersEmpty: 'No hay ofertas activas ahora. Vuelve pronto.',
      howTitle: 'Cómo comprar',
      trackTitle: 'Seguimiento de pedido',
      trackHint: 'Ingresa el código de tu pedido o ve a la página de seguimiento.',
      contactTitle: 'Horario y contacto',
      featuredTitle: 'Productos destacados',
      viewProducts: 'Ver en catálogo'
    },
    en: {
      search: 'Search products...',
      menu: 'Menu',
      catalog: 'Catalog',
      offers: 'Today\'s deals',
      featured: 'Featured',
      how: 'How to buy',
      track: 'Track order',
      cats: 'Categories',
      lang: 'Language',
      contact: 'Hours & contact',
      whatsapp: 'WhatsApp',
      close: 'Close',
      langTitle: 'Language / Idioma',
      langHint: 'Choose store language',
      offersTitle: "Today's deals",
      offersEmpty: 'No active deals right now. Check back soon.',
      howTitle: 'How to buy',
      trackTitle: 'Order tracking',
      trackHint: 'Enter your order code or open the tracking page.',
      contactTitle: 'Hours & contact',
      featuredTitle: 'Featured products',
      viewProducts: 'View in catalog'
    }
  };

  function t(key) {
    return (i18n[currentLang] && i18n[currentLang][key]) || (i18n.es[key] || key);
  }

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  function ensureModalHost() {
    var host = document.getElementById('agro-modal-host');
    if (host) return host;
    host = document.createElement('div');
    host.id = 'agro-modal-host';
    document.body.appendChild(host);
    return host;
  }

  window.cerrarAgroModal = function () {
    var host = document.getElementById('agro-modal-host');
    if (host) host.innerHTML = '';
    document.body.style.overflow = '';
  };

  window.abrirAgroModal = function (title, bodyHtml, opts) {
    opts = opts || {};
    var host = ensureModalHost();
    host.innerHTML =
      '<div class="fixed inset-0 z-[95] flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog">' +
      '<div class="absolute inset-0 bg-black/50" onclick="cerrarAgroModal()"></div>' +
      '<div class="relative bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">' +
      '<div class="p-4 border-b flex items-center justify-between gap-3 shrink-0">' +
      '<h2 class="text-lg font-extrabold text-slate-900">' + title + '</h2>' +
      '<button type="button" onclick="cerrarAgroModal()" class="w-9 h-9 rounded-full hover:bg-slate-100 text-slate-500 text-xl leading-none" aria-label="' + t('close') + '">×</button>' +
      '</div>' +
      '<div class="p-4 overflow-auto flex-1 text-sm text-slate-700">' + bodyHtml + '</div>' +
      (opts.footer
        ? '<div class="p-4 border-t shrink-0">' + opts.footer + '</div>'
        : '') +
      '</div></div>';
    document.body.style.overflow = 'hidden';
  };

  window.toggleMenuLateral = function () {
    var el = document.getElementById('menu-lateral');
    if (!el) return;
    el.classList.toggle('hidden');
    if (el.classList.contains('hidden')) {
      if (!document.getElementById('agro-modal-host') || !document.getElementById('agro-modal-host').innerHTML) {
        document.body.style.overflow = '';
      }
    } else {
      document.body.style.overflow = 'hidden';
    }
  };

  function closeMenu() {
    var el = document.getElementById('menu-lateral');
    if (el) el.classList.add('hidden');
  }

  window.abrirModuloMenu = function (mod) {
    closeMenu();
    if (mod === 'catalogo') {
      var p = document.getElementById('productos');
      if (p) p.scrollIntoView({ behavior: 'smooth' });
      if (typeof filtrarCategoria === 'function') filtrarCategoria('all');
      return;
    }
    if (mod === 'categoria') {
      var cat = arguments[1];
      if (typeof filtrarCategoria === 'function') filtrarCategoria(cat);
      var grid = document.getElementById('productos');
      if (grid) grid.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (mod === 'idioma') {
      abrirAgroModal(
        t('langTitle'),
        '<p class="text-slate-500 mb-4">' + t('langHint') + '</p>' +
          '<div class="space-y-2">' +
          '<button type="button" onclick="setAgroLang(\'es\')" class="w-full flex items-center gap-3 p-4 rounded-2xl border ' +
          (currentLang === 'es' ? 'border-green-600 bg-green-50' : 'border-slate-200 hover:bg-slate-50') + '">' +
          '<span class="text-2xl">🇬🇹</span><div class="text-left"><p class="font-bold">Español</p><p class="text-xs text-slate-500">Guatemala</p></div>' +
          (currentLang === 'es' ? '<i class="fas fa-check text-green-600 ml-auto"></i>' : '') +
          '</button>' +
          '<button type="button" onclick="setAgroLang(\'en\')" class="w-full flex items-center gap-3 p-4 rounded-2xl border ' +
          (currentLang === 'en' ? 'border-green-600 bg-green-50' : 'border-slate-200 hover:bg-slate-50') + '">' +
          '<span class="text-2xl">🇺🇸</span><div class="text-left"><p class="font-bold">English</p><p class="text-xs text-slate-500">International</p></div>' +
          (currentLang === 'en' ? '<i class="fas fa-check text-green-600 ml-auto"></i>' : '') +
          '</button></div>'
      );
      return;
    }
    if (mod === 'ofertas') {
      var html = renderOfertasBody();
      abrirAgroModal(t('offersTitle'), html, {
        footer:
          '<button type="button" onclick="cerrarAgroModal();document.getElementById(\'productos\').scrollIntoView({behavior:\'smooth\'})" class="w-full py-3 rounded-2xl bg-green-600 text-white font-bold">' +
          t('viewProducts') +
          '</button>'
      });
      return;
    }
    if (mod === 'destacados') {
      var body =
        '<p class="text-slate-500 mb-3">' +
        (currentLang === 'en' ? 'Best sellers and recommended items.' : 'Más vendidos y recomendados del catálogo.') +
        '</p><div id="modal-destacados-list" class="space-y-2">' +
        renderDestacadosModalList() +
        '</div>';
      abrirAgroModal(t('featuredTitle'), body);
      return;
    }
    if (mod === 'como-comprar') {
      abrirAgroModal(
        t('howTitle'),
        '<ol class="space-y-4">' +
          '<li class="flex gap-3"><span class="w-8 h-8 rounded-xl bg-green-100 text-green-700 font-black flex items-center justify-center shrink-0">1</span><div><p class="font-bold">' +
          (currentLang === 'en' ? 'Choose products' : 'Elige productos') +
          '</p><p class="text-slate-500 text-xs">' +
          (currentLang === 'en' ? 'Browse and add to cart' : 'Explora el catálogo y agrega al carrito') +
          '</p></div></li>' +
          '<li class="flex gap-3"><span class="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 font-black flex items-center justify-center shrink-0">2</span><div><p class="font-bold">' +
          (currentLang === 'en' ? 'Shipping details' : 'Datos de envío') +
          '</p><p class="text-slate-500 text-xs">' +
          (currentLang === 'en' ? 'Name, phone and address' : 'Nombre, teléfono y dirección') +
          '</p></div></li>' +
          '<li class="flex gap-3"><span class="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 font-black flex items-center justify-center shrink-0">3</span><div><p class="font-bold">' +
          (currentLang === 'en' ? 'Pay or WhatsApp' : 'Paga o escribe por WhatsApp') +
          '</p><p class="text-slate-500 text-xs">' +
          (currentLang === 'en' ? 'Card or direct order' : 'Tarjeta segura o pedido directo') +
          '</p></div></li></ol>'
      );
      return;
    }
    if (mod === 'seguimiento') {
      abrirAgroModal(
        t('trackTitle'),
        '<p class="text-slate-500 mb-4">' +
          t('trackHint') +
          '</p>' +
          '<input id="modal-track-code" type="text" placeholder="Ej: AGR-12345" class="w-full p-3 border border-slate-200 rounded-xl mb-3">' +
          '<a href="seguimiento.html" class="block w-full text-center py-3 rounded-2xl bg-green-600 text-white font-bold">' +
          (currentLang === 'en' ? 'Open tracking page' : 'Abrir página de seguimiento') +
          '</a>'
      );
      return;
    }
    if (mod === 'contacto') {
      abrirAgroModal(
        t('contactTitle'),
        '<div class="space-y-4">' +
          '<div class="p-4 rounded-2xl bg-slate-50 border border-slate-100">' +
          '<p class="font-bold mb-1"><i class="fas fa-clock text-green-700 mr-2"></i>' +
          (currentLang === 'en' ? 'Business hours' : 'Horario') +
          '</p>' +
          '<p class="text-slate-600">' +
          (currentLang === 'en' ? 'Mon–Sat · 8:00 a.m. – 6:00 p.m.' : 'Lunes a sábado · 8:00 a.m. – 6:00 p.m.') +
          '</p></div>' +
          '<div class="p-4 rounded-2xl bg-slate-50 border border-slate-100">' +
          '<p class="font-bold mb-1"><i class="fas fa-map-marker-alt text-green-700 mr-2"></i>Guatemala</p>' +
          '<p class="text-slate-600">' +
          (currentLang === 'en' ? 'Delivery nationwide' : 'Envíos a todo el país') +
          '</p></div>' +
          '<a href="https://wa.me/50200000000" target="_blank" class="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-emerald-500 text-white font-bold">' +
          '<i class="fab fa-whatsapp text-xl"></i> WhatsApp</a></div>'
      );
      return;
    }
  };

  window.setAgroLang = function (lang) {
    currentLang = lang === 'en' ? 'en' : 'es';
    localStorage.setItem(LANG_KEY, currentLang);
    applyLangUI();
    cerrarAgroModal();
    rebuildMenuNav();
  };

  function renderOfertasBody() {
    var list = [];
    if (typeof allProductos !== 'undefined' && allProductos && allProductos.length) {
      list = allProductos.filter(function (p) {
        return p.oferta || p.promo || p.descuento;
      });
      if (!list.length) {
        list = allProductos
          .filter(function (p) {
            return (Number(p.stock) || 0) > 0;
          })
          .slice(0, 6);
      }
    }
    if (!list.length) {
      return '<p class="text-center text-slate-500 py-8">' + t('offersEmpty') + '</p>';
    }
    return (
      '<div class="space-y-2">' +
      list
        .map(function (p) {
          var idx =
            typeof allProductos !== 'undefined'
              ? allProductos.findIndex(function (x) {
                  return x.nombre === p.nombre && x.precio === p.precio;
                })
              : -1;
          var img =
            typeof imgSrc === 'function'
              ? imgSrc(p)
              : p.imageUrl || '';
          return (
            '<button type="button" onclick="cerrarAgroModal();' +
            (idx >= 0 ? 'abrirDetalle(' + idx + ')' : '') +
            '" class="w-full flex gap-3 p-2 rounded-2xl border border-slate-100 hover:bg-slate-50 text-left">' +
            '<img src="' +
            (img || '') +
            '" class="w-14 h-14 rounded-xl object-cover bg-slate-100" alt="" onerror="this.style.opacity=0.3">' +
            '<div class="min-w-0 flex-1">' +
            '<p class="font-semibold text-sm line-clamp-2">' +
            (p.nombre || '') +
            '</p>' +
            '<p class="text-green-700 font-extrabold">Q' +
            Number(p.precio || 0).toLocaleString('es-GT') +
            '</p></div>' +
            '<span class="badge badge-sale self-center">' +
            (currentLang === 'en' ? 'Deal' : 'Oferta') +
            '</span></button>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  function renderDestacadosModalList() {
    if (typeof allProductos === 'undefined' || !allProductos.length) {
      return '<p class="text-slate-400 text-center py-6">…</p>';
    }
    var top = allProductos
      .filter(function (p) {
        return (Number(p.stock) || 0) > 0;
      })
      .slice(0, 8);
    return top
      .map(function (p) {
        var idx = allProductos.findIndex(function (x) {
          return x.nombre === p.nombre && x.precio === p.precio;
        });
        return (
          '<button type="button" onclick="cerrarAgroModal();abrirDetalle(' +
          idx +
          ')" class="w-full flex gap-3 p-2 rounded-2xl border border-slate-100 hover:bg-slate-50 text-left">' +
          '<div class="min-w-0 flex-1"><p class="font-semibold text-sm">' +
          (p.nombre || '') +
          '</p><p class="text-green-700 font-bold">Q' +
          Number(p.precio || 0).toLocaleString('es-GT') +
          '</p></div></button>'
        );
      })
      .join('');
  }

  function menuItem(icon, label, onclick, extraClass) {
    return (
      '<button type="button" onclick="' +
      onclick +
      '" class="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-green-50 text-left font-semibold ' +
      (extraClass || '') +
      '">' +
      '<i class="' +
      icon +
      ' w-5 text-center"></i><span>' +
      label +
      '</span></button>'
    );
  }

  function rebuildMenuNav() {
    var nav = document.getElementById('menu-lateral-nav');
    if (!nav) return;
    nav.innerHTML =
      menuItem('fas fa-store text-green-700', t('catalog'), "abrirModuloMenu('catalogo')") +
      menuItem('fas fa-tags text-red-500', t('offers'), "abrirModuloMenu('ofertas')") +
      menuItem('fas fa-star text-amber-500', t('featured'), "abrirModuloMenu('destacados')") +
      menuItem('fas fa-shopping-bag text-green-700', t('how'), "abrirModuloMenu('como-comprar')") +
      menuItem('fas fa-truck text-blue-600', t('track'), "abrirModuloMenu('seguimiento')") +
      '<div class="border-t my-2"></div>' +
      '<p class="px-3 pt-1 text-[10px] uppercase tracking-wide text-slate-400">' +
      t('cats') +
      '</p>' +
      menuItem('', '🌱 Fertilizantes', "abrirModuloMenu('categoria','Fertilizantes')", 'font-medium') +
      menuItem('', '🍃 Foliares', "abrirModuloMenu('categoria','Foliares')", 'font-medium') +
      menuItem('', '🛡️ Protección', "abrirModuloMenu('categoria','Protección')", 'font-medium') +
      menuItem('', '🔧 Herramientas', "abrirModuloMenu('categoria','Herramientas')", 'font-medium') +
      menuItem('', '🧰 Accesorios', "abrirModuloMenu('categoria','Accesorios')", 'font-medium') +
      '<div class="border-t my-2"></div>' +
      menuItem('fas fa-globe text-slate-600', t('lang'), "abrirModuloMenu('idioma')") +
      menuItem('fab fa-whatsapp text-emerald-600 text-lg', t('whatsapp'), "window.open('https://wa.me/50200000000','_blank')", 'text-emerald-700') +
      menuItem('fas fa-clock text-slate-500', t('contact'), "abrirModuloMenu('contacto')");

    var search = document.getElementById('buscador');
    if (search) search.placeholder = t('search');
    var menuTitle = document.getElementById('menu-lateral-title');
    if (menuTitle) menuTitle.textContent = t('menu');
  }

  function applyLangUI() {
    var search = document.getElementById('buscador');
    if (search) search.placeholder = t('search');
  }

  function buildDrawer() {
    if (document.getElementById('menu-lateral')) return;
    var drawer = document.createElement('div');
    drawer.id = 'menu-lateral';
    drawer.className = 'hidden fixed inset-0 z-[90]';
    drawer.innerHTML =
      '<div class="absolute inset-0 bg-black/40" onclick="toggleMenuLateral()"></div>' +
      '<div class="absolute left-0 top-0 h-full w-[min(100%,20rem)] bg-white shadow-2xl flex flex-col">' +
      '<div class="p-4 border-b flex items-center justify-between bg-green-700 text-white shrink-0">' +
      '<div class="flex items-center gap-2"><span class="text-2xl">🌱</span>' +
      '<div><p class="font-extrabold">AGROMAXGTM</p><p id="menu-lateral-title" class="text-[11px] text-green-100">' +
      t('menu') +
      '</p></div></div>' +
      '<button type="button" onclick="toggleMenuLateral()" class="w-9 h-9 rounded-lg hover:bg-white/10 text-xl">×</button></div>' +
      '<nav id="menu-lateral-nav" class="flex-1 overflow-auto p-3 space-y-0.5 text-sm text-slate-700"></nav>' +
      '<div class="p-4 border-t text-center text-[11px] text-slate-400 shrink-0">AGROMAXGTM · Guatemala</div></div>';
    document.body.appendChild(drawer);
    rebuildMenuNav();
  }

  ready(function () {
    var header = document.querySelector('header');
    if (!header) return;
    if (document.getElementById('btn-menu')) {
      buildDrawer();
      return;
    }

    var buscador = document.getElementById('buscador');
    var heroSearchWrap = buscador && buscador.closest('.relative.max-w-lg');
    var row = header.querySelector('.max-w-7xl') || header.firstElementChild;
    if (!row) return;

    var actions = null;
    var kids = row.children;
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].querySelector && kids[i].querySelector('#cart-count, [title="Carrito"]')) {
        actions = kids[i];
        break;
      }
    }
    if (!actions) {
      var btns = row.querySelectorAll('button');
      for (var j = 0; j < btns.length; j++) {
        if ((btns[j].getAttribute('title') || '').indexOf('Carrito') >= 0) {
          actions = btns[j].parentElement;
          break;
        }
      }
    }

    var menuBtn = document.createElement('button');
    menuBtn.type = 'button';
    menuBtn.id = 'btn-menu';
    menuBtn.title = 'Menú';
    menuBtn.setAttribute('aria-label', 'Menú');
    menuBtn.className =
      'w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 shrink-0';
    menuBtn.innerHTML = '<i class="fas fa-bars text-lg"></i>';
    menuBtn.onclick = function () {
      window.toggleMenuLateral && window.toggleMenuLateral();
    };

    var searchBox = document.createElement('div');
    searchBox.className = 'flex-1 min-w-0 relative mx-1 sm:mx-2';
    searchBox.innerHTML =
      '<i class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none"></i>';

    if (buscador) {
      buscador.className =
        'w-full pl-9 pr-3 py-2 sm:py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 focus:bg-white transition';
      buscador.placeholder = t('search');
      try {
        buscador.type = 'search';
      } catch (e) {}
      if (heroSearchWrap && heroSearchWrap.parentNode) heroSearchWrap.parentNode.removeChild(heroSearchWrap);
      searchBox.appendChild(buscador);
    } else {
      var input = document.createElement('input');
      input.id = 'buscador';
      input.type = 'search';
      input.placeholder = t('search');
      input.className = 'w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm';
      input.addEventListener('keyup', function () {
        if (typeof filtrarProductos === 'function') filtrarProductos();
      });
      searchBox.appendChild(input);
    }

    var logo = row.querySelector('a');
    var nav = row.querySelector('nav');
    if (nav) nav.style.display = 'none';

    var frag = document.createDocumentFragment();
    frag.appendChild(menuBtn);
    if (logo) frag.appendChild(logo);
    frag.appendChild(searchBox);
    if (actions) frag.appendChild(actions);
    row.innerHTML = '';
    row.className = 'max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex items-center gap-2 sm:gap-3';
    row.appendChild(frag);

    buildDrawer();
    applyLangUI();
  });
})();
