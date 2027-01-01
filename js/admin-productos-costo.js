// js/admin-productos-costo.js
// Formulario de producto + costo + URL de imagen + fabricante + galería
(function () {
  'use strict';
  var VERCEL_IMG_BASE = 'https://agromax-web.vercel.app/images/productos/';

  function carpetaPorCategoria(cat) {
    var c = (cat || '').toLowerCase();
    if (c.indexOf('fert') >= 0) return 'fertilizantes';
    if (c.indexOf('foliar') >= 0) return 'foliares';
    if (c.indexOf('prote') >= 0 || c.indexOf('insect') >= 0 || c.indexOf('herbic') >= 0) return 'proteccion';
    if (c.indexOf('herr') >= 0) return 'herramientas';
    return 'accesorios';
  }

  function githubAVercel(url) {
    if (!url) return url;
    var u = String(url).trim();
    if (/raw\.githubusercontent\.com/i.test(u)) {
      var m = u.match(/\/images\/productos\/(.+)$/i);
      if (m) return VERCEL_IMG_BASE + m[1];
    }
    return u;
  }

  window.sugerirUrlGithub = function () {
    var nombre = ((document.getElementById('nombre') || {}).value || '').trim();
    var cat = ((document.getElementById('categoria') || {}).value || 'Fertilizantes');
    var input = document.getElementById('imageUrl');
    if (!input) return;
    var slug = nombre.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_\-\.]/g, '') || 'IMG';
    input.value = VERCEL_IMG_BASE + carpetaPorCategoria(cat) + '/' + slug + '.jpeg';
    if (window.onImageUrlInput) window.onImageUrlInput();
  };

  window.onImageUrlInput = function () {
    var input = document.getElementById('imageUrl');
    var box = document.getElementById('image-preview-box');
    if (!input || !box) return;
    var url = githubAVercel(input.value.trim());
    if (url && url.indexOf('http') === 0 && !/\/images\/productos\/[a-z]+\/?$/i.test(url)) {
      box.innerHTML = '<img src="' + url + '" class="w-28 h-28 object-cover rounded-2xl border" alt="" onerror="this.parentNode.innerHTML=\'<p class=text-xs text-slate-400>Sin vista previa</p>\'">';
    }
  };

  window.mostrarFormularioProducto = function (producto) {
    window.productoEditandoId = producto ? producto.id : null;
    if (typeof productoEditandoId !== 'undefined') productoEditandoId = window.productoEditandoId;
    var titulo = producto ? 'Editar producto' : 'Nuevo producto';
    var costoVal = producto ? (producto.costo != null ? producto.costo : (producto.costoCompra || '')) : '';
    var imageUrlVal = producto && producto.imageUrl
      ? String(producto.imageUrl).replace(/"/g, '"')
      : (VERCEL_IMG_BASE + carpetaPorCategoria((producto && producto.categoria) || 'Fertilizantes') + '/');
    var fabVal = producto && producto.fabricante ? String(producto.fabricante).replace(/"/g, '"') : '';
    var extraUrls = '';
    if (producto && producto.imageUrls) {
      extraUrls = Array.isArray(producto.imageUrls) ? producto.imageUrls.join('\n') : String(producto.imageUrls);
    }

    document.getElementById('main-content').innerHTML =
      '<div class="max-w-2xl mx-auto">' +
      '<div class="flex items-center gap-3 mb-6">' +
      '<button type="button" onclick="mostrarSeccion(\'productos\')" class="w-10 h-10 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50">' +
      '<i class="fas fa-arrow-left"></i></button>' +
      '<div><h1 class="text-2xl font-bold text-slate-900">' + titulo + '</h1>' +
      '<p class="text-sm text-slate-500">Costo, precio, stock, fabricante e imágenes</p></div></div>' +

      '<div class="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8 space-y-5">' +

      '<div id="image-preview-box" class="flex justify-center min-h-[7rem] items-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 p-3">' +
      (producto && producto.imageUrl
        ? '<img src="' + String(producto.imageUrl).replace(/"/g, '') + '" class="w-28 h-28 object-cover rounded-2xl border" alt="">'
        : '<p class="text-xs text-slate-400 text-center">Pega el nombre del archivo o un link</p>') +
      '</div>' +

      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Nombre *</label>' +
      '<input id="nombre" value="' + (producto && producto.nombre ? String(producto.nombre).replace(/"/g, '"') : '') + '" ' +
      'placeholder="Nombre del producto" class="w-full mt-1 p-3.5 border border-slate-200 rounded-2xl outline-none focus:border-green-500"></div>' +

      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Fabricante / marca</label>' +
      '<input id="fabricante" value="' + fabVal + '" placeholder="Empresa que fabrica el producto" ' +
      'class="w-full mt-1 p-3.5 border border-slate-200 rounded-2xl outline-none focus:border-green-500"></div>' +

      '<div class="rounded-2xl border border-green-100 bg-green-50/40 p-4 space-y-3">' +
      '<p class="text-xs font-bold text-slate-700 uppercase tracking-wide"><i class="fas fa-building mr-1 text-green-700"></i> Perfil de la empresa fabricante</p>' +
      '<div><label class="text-xs font-semibold text-slate-500">Descripción de la empresa</label>' +
      '<textarea id="fabricanteDescripcion" rows="3" placeholder="Quiénes son, trayectoria, especialidad..." class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm outline-none focus:border-green-500">' +
      (producto && (producto.fabricanteDescripcion || producto.empresaDescripcion) ? String(producto.fabricanteDescripcion || producto.empresaDescripcion) : '') +
      '</textarea></div>' +
      '<div><label class="text-xs font-semibold text-slate-500">Sitio web</label>' +
      '<input id="fabricanteWeb" value="' + (producto && (producto.fabricanteWeb || producto.empresaWeb) ? String(producto.fabricanteWeb || producto.empresaWeb).replace(/"/g, '"') : '') + '" placeholder="https://..." class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm"></div>' +
      '<div><label class="text-xs font-semibold text-slate-500">Logo (URL)</label>' +
      '<input id="fabricanteLogo" value="' + (producto && (producto.fabricanteLogo || producto.empresaLogo) ? String(producto.fabricanteLogo || producto.empresaLogo).replace(/"/g, '"') : '') + '" placeholder="https://...logo.png" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm"></div>' +
      '</div>' +

      '<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">' +
      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Costo compra (Q)</label>' +
      '<input id="costo" type="number" step="0.01" min="0" value="' + costoVal + '" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm"></div>' +
      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Precio venta (Q) *</label>' +
      '<input id="precio" type="number" step="0.01" min="0" value="' + (producto && producto.precio != null ? producto.precio : '') + '" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm"></div>' +
      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Stock *</label>' +
      '<input id="stock" type="number" min="0" value="' + (producto && producto.stock != null ? producto.stock : '') + '" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm"></div>' +
      '</div>' +

      '<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">' +
      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Categoría</label>' +
      '<select id="categoria" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm">' +
      ['Fertilizantes','Foliares','Protección','Herramientas','Accesorios'].map(function(c){
        var sel = producto && producto.categoria === c ? ' selected' : '';
        return '<option value="'+c+'"'+sel+'>'+c+'</option>';
      }).join('') +
      '</select></div>' +
      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Unidad</label>' +
      '<input id="unidad" value="' + (producto && producto.unidad ? String(producto.unidad).replace(/"/g, '"') : '') + '" placeholder="lt, kg, unidad" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm"></div>' +
      '</div>' +

      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Código</label>' +
      '<input id="codigo" value="' + (producto && producto.codigo ? String(producto.codigo).replace(/"/g, '"') : '') + '" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm"></div>' +

      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Descripción (catálogo)</label>' +
      '<textarea id="descripcion" rows="4" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm">' +
      (producto && producto.descripcion ? String(producto.descripcion) : '') + '</textarea></div>' +

      '<div><label class="text-xs font-semibold text-slate-600">URL principal</label>' +
      '<input id="imageUrl" type="text" value="' + imageUrlVal + '" ' +
      'placeholder="https://agromax-web.vercel.app/images/productos/fertilizantes/IMG_0185.jpeg" ' +
      'class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm outline-none focus:border-green-500" ' +
      'oninput="window.onImageUrlInput && window.onImageUrlInput()">' +
      '<p class="text-[10px] text-slate-500 mt-1">Imagen principal del producto</p></div>' +

      '<div><label class="text-xs font-semibold text-slate-600">Más imágenes (una URL por línea)</label>' +
      '<textarea id="imageUrls" rows="3" placeholder="Una URL por línea para más fotos del producto" ' +
      'class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm outline-none focus:border-green-500">' + extraUrls + '</textarea>' +
      '<p class="text-[10px] text-slate-500 mt-1">Galería extra para el detalle en móvil (puntos y flechas).</p></div>' +

      '<div class="flex flex-wrap gap-2">' +
      '<button type="button" onclick="sugerirUrlGithub()" class="text-xs font-semibold px-3 py-2 rounded-xl bg-white border border-green-200 text-green-700 hover:bg-green-50">' +
      '<i class="fas fa-magic mr-1"></i> Sugerir URL según nombre</button></div>' +

      '<div><label class="text-xs font-semibold text-slate-600">O subir archivo (opcional)</label>' +
      '<input id="imagen" type="file" accept="image/*" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm bg-white"></div>' +

      '<div class="flex flex-wrap gap-2 pt-2">' +
      '<button type="button" onclick="guardarProductoPro()" class="flex-1 min-w-[140px] bg-green-600 hover:bg-green-700 text-white py-3.5 rounded-2xl font-bold">' +
      (producto ? 'Actualizar producto' : 'Guardar producto') + '</button>' +
      '<button type="button" onclick="mostrarSeccion(\'productos\')" class="px-5 py-3.5 rounded-2xl border border-slate-200 text-slate-600 font-semibold">Cancelar</button>' +
      '</div></div></div>';
  };

  window.guardarProductoPro = async function () {
    try {
      var nombre = (document.getElementById('nombre').value || '').trim();
      if (!nombre) throw new Error('El nombre es obligatorio');
      var precio = parseFloat(document.getElementById('precio').value);
      if (isNaN(precio) || precio < 0) throw new Error('Precio inválido');
      var stock = parseInt(document.getElementById('stock').value, 10);
      if (isNaN(stock) || stock < 0) throw new Error('Stock inválido');
      var costo = parseFloat((document.getElementById('costo') || {}).value);

      var imageUrl = githubAVercel(((document.getElementById('imageUrl') || {}).value || '').trim()) || null;
      if (imageUrl && /\/images\/productos\/[a-z]+\/?$/i.test(imageUrl)) imageUrl = null;
      var file = document.getElementById('imagen') && document.getElementById('imagen').files[0];

      if (file && typeof storage !== 'undefined' && storage) {
        try {
          var ref = storage.ref('productos/' + Date.now() + '_' + file.name);
          await ref.put(file);
          imageUrl = await ref.getDownloadURL();
        } catch (uploadErr) {
          console.warn('Storage upload falló', uploadErr);
          if (!imageUrl) throw uploadErr;
        }
      }

      var data = {
        nombre: nombre,
        precio: precio,
        stock: stock,
        unidad: (document.getElementById('unidad').value || '').trim(),
        categoria: document.getElementById('categoria').value,
        descripcion: (document.getElementById('descripcion').value || '').trim(),
        codigo: (document.getElementById('codigo').value || '').trim(),
        fabricante: ((document.getElementById('fabricante') || {}).value || '').trim(),
        fabricanteDescripcion: ((document.getElementById('fabricanteDescripcion') || {}).value || '').trim(),
        fabricanteWeb: ((document.getElementById('fabricanteWeb') || {}).value || '').trim(),
        fabricanteLogo: githubAVercel(((document.getElementById('fabricanteLogo') || {}).value || '').trim()) || '',
        masVendido: !!(document.getElementById('flag-masVendido') && document.getElementById('flag-masVendido').checked),
        recomendado: !!(document.getElementById('flag-recomendado') && document.getElementById('flag-recomendado').checked),
        oferta: !!(document.getElementById('flag-oferta') && document.getElementById('flag-oferta').checked),
        fecha: new Date()
      };
      if (!isNaN(costo) && costo >= 0) data.costo = costo;
      else data.costo = 0;

      var editId = window.productoEditandoId || (typeof productoEditandoId !== 'undefined' ? productoEditandoId : null);

      var extraImgs = ((document.getElementById('imageUrls') || {}).value || '')
        .split(/[\n,]+/)
        .map(function (s) { return githubAVercel(s.trim()); })
        .filter(function (u) { return u && u.indexOf('http') === 0; });
      if (extraImgs.length) data.imageUrls = extraImgs;
      else if (editId) data.imageUrls = [];

      if (editId) {
        if (imageUrl) data.imageUrl = imageUrl;
        await db.collection('productos').doc(editId).update(data);
        if (typeof adminToast === 'function') adminToast('Producto actualizado', 'ok');
        else alert('Producto actualizado');
      } else {
        data.imageUrl = imageUrl || 'https://picsum.photos/id/201/600/400';
        await db.collection('productos').add(data);
        if (typeof adminToast === 'function') adminToast('Producto guardado', 'ok');
        else alert('Producto guardado');
      }
      if (typeof mostrarSeccion === 'function') mostrarSeccion('productos');
    } catch (e) {
      if (typeof adminToast === 'function') adminToast(e.message, 'error');
      else alert(e.message);
    }
  };

  var _g = window.guardarProducto;
  window.guardarProducto = function () {
    if (document.getElementById('imageUrl') || (document.getElementById('costo') && document.getElementById('margen-preview'))) {
      return window.guardarProductoPro();
    }
    if (typeof _g === 'function') return _g.apply(this, arguments);
  };
})();
