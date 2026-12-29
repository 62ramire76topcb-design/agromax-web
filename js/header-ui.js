// Header UI: menú hamburguesa + búsqueda sticky (inyectado)
(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }
  ready(function () {
    var header = document.querySelector('header');
    if (!header) return;
    if (document.getElementById('btn-menu')) return;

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
        if ((btns[j].getAttribute('title') || '').indexOf('Carrito') >= 0 || (btns[j].onclick && String(btns[j].onclick).indexOf('toggleCart') >= 0)) {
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
    menuBtn.className = 'w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 shrink-0';
    menuBtn.innerHTML = '<i class="fas fa-bars text-lg"></i>';
    menuBtn.onclick = function () { window.toggleMenuLateral && window.toggleMenuLateral(); };

    var searchBox = document.createElement('div');
    searchBox.className = 'flex-1 min-w-0 relative mx-1 sm:mx-2';
    searchBox.innerHTML = '<i class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none"></i>';

    if (buscador) {
      buscador.className = 'w-full pl-9 pr-3 py-2 sm:py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500 focus:bg-white transition';
      buscador.placeholder = 'Buscar productos...';
      try { buscador.type = 'search'; } catch (e) {}
      if (heroSearchWrap && heroSearchWrap.parentNode) heroSearchWrap.parentNode.removeChild(heroSearchWrap);
      searchBox.appendChild(buscador);
    } else {
      var input = document.createElement('input');
      input.id = 'buscador';
      input.type = 'search';
      input.placeholder = 'Buscar productos...';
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

    if (!document.getElementById('menu-lateral')) {
      var drawer = document.createElement('div');
      drawer.id = 'menu-lateral';
      drawer.className = 'hidden fixed inset-0 z-[90]';
      drawer.innerHTML =
        '<div class="absolute inset-0 bg-black/40" onclick="toggleMenuLateral()"></div>' +
        '<div class="absolute left-0 top-0 h-full w-[min(100%,20rem)] bg-white shadow-2xl flex flex-col">' +
        '<div class="p-4 border-b flex items-center justify-between bg-green-700 text-white">' +
        '<div class="flex items-center gap-2"><span class="text-2xl">🌱</span><div><p class="font-extrabold">AGROMAXGTM</p><p class="text-[11px] text-green-100">Menú</p></div></div>' +
        '<button type="button" onclick="toggleMenuLateral()" class="w-9 h-9 rounded-lg hover:bg-white/10 text-xl">×</button></div>' +
        '<nav class="flex-1 overflow-auto p-3 space-y-1 text-sm font-semibold text-slate-700">' +
        '<a href="#productos" onclick="toggleMenuLateral()" class="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-green-50"><i class="fas fa-store w-5 text-green-700"></i> Catálogo</a>' +
        '<a href="#destacados" onclick="toggleMenuLateral()" class="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-green-50"><i class="fas fa-star w-5 text-amber-500"></i> Destacados</a>' +
        '<a href="#como-comprar" onclick="toggleMenuLateral()" class="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-green-50"><i class="fas fa-shopping-bag w-5 text-green-700"></i> Cómo comprar</a>' +
        '<a href="seguimiento.html" class="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-green-50"><i class="fas fa-truck w-5 text-blue-600"></i> Seguir mi pedido</a>' +
        '<div class="border-t my-2"></div>' +
        '<p class="px-3 pt-1 text-[10px] uppercase tracking-wide text-slate-400">Categorías</p>' +
        '<button type="button" onclick="filtrarCategoria(\'Fertilizantes\');toggleMenuLateral();document.getElementById(\'productos\').scrollIntoView({behavior:\'smooth\'})" class="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 font-medium">🌱 Fertilizantes</button>' +
        '<button type="button" onclick="filtrarCategoria(\'Foliares\');toggleMenuLateral();document.getElementById(\'productos\').scrollIntoView({behavior:\'smooth\'})" class="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 font-medium">🍃 Foliares</button>' +
        '<button type="button" onclick="filtrarCategoria(\'Protección\');toggleMenuLateral();document.getElementById(\'productos\').scrollIntoView({behavior:\'smooth\'})" class="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 font-medium">🛡️ Protección</button>' +
        '<button type="button" onclick="filtrarCategoria(\'Herramientas\');toggleMenuLateral();document.getElementById(\'productos\').scrollIntoView({behavior:\'smooth\'})" class="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 font-medium">🔧 Herramientas</button>' +
        '<button type="button" onclick="filtrarCategoria(\'Accesorios\');toggleMenuLateral();document.getElementById(\'productos\').scrollIntoView({behavior:\'smooth\'})" class="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 font-medium">🧰 Accesorios</button>' +
        '<div class="border-t my-2"></div>' +
        '<a href="https://wa.me/50200000000" target="_blank" class="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-emerald-50 text-emerald-700"><i class="fab fa-whatsapp w-5 text-lg"></i> WhatsApp</a>' +
        '<a href="#contacto" onclick="toggleMenuLateral()" class="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-50"><i class="fas fa-clock w-5 text-slate-500"></i> Horario y contacto</a>' +
        '</nav>' +
        '<div class="p-4 border-t text-center text-[11px] text-slate-400">AGROMAXGTM · Guatemala</div></div>';
      document.body.appendChild(drawer);
    }

    window.toggleMenuLateral = function () {
      var el = document.getElementById('menu-lateral');
      if (!el) return;
      el.classList.toggle('hidden');
      document.body.style.overflow = el.classList.contains('hidden') ? '' : 'hidden';
    };
  });
})();
