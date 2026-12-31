// js/admin-productos-costo.js
// Formulario de producto + costo + URL de imagen + fabricante + galería

(function () {
  function calcMargenPreview() {
    var precio = parseFloat((document.getElementById('precio') || {}).value) || 0;
    var costo = parseFloat((document.getElementById('costo') || {}).value) || 0;
    var el = document.getElementById('margen-preview');
    if (!el) return;
    if (!precio || !costo) {
      el.innerHTML = '<span class="text-slate-400">Ingresa costo y precio para ver margen</span>';
      return;
    }
    var m = precio - costo;
    var pct = (m / precio) * 100;
    var color = pct < 20 ? 'text-red-600' : pct < 35 ? 'text-amber-600' : 'text-emerald-600';
    el.innerHTML = '<span class="' + color + ' font-bold">Margen: Q' + m.toFixed(2) + ' (' + pct.toFixed(1) + '%)</span>';
  }

  function previewImageUrl() {
    var url = ((document.getElementById('imageUrl') || {}).value || '').trim();
    var box = document.getElementById('image-preview-box');
    if (!box) return;
    if (!url || /\/images\/productos\/[a-z]+\/?$/i.test(url)) {
      box.innerHTML = '<p class="text-xs text-slate-400 text-center">Pega el nombre del archivo o un link de GitHub</p>';
      return;
    }
    box.innerHTML = '<img src="' + url.replace(/"/g, '') + '" class="w-28 h-28 object-cover rounded-2xl border mx-auto" alt="Vista previa" onerror="this.parentNode.innerHTML=\'<p class=\\'text-xs text-red-500 text-center\\'>No se pudo cargar la imagen</p>\'">';
  }

  function carpetaPorCategoria(cat) {
    var map = {
      'Fertilizantes': 'fertilizantes',
      'Foliares': 'foliares',
      'Protección': 'proteccion',
      'Proteccion': 'proteccion',
      'Herramientas': 'herramientas',
      'Accesorios': 'accesorios'
    };
    return map[cat] || 'fertilizantes';
  }

  var VERCEL_IMG_BASE = 'https://agromax-web.vercel.app/images/productos/';

  function githubAVercel(url) {
    if (!url) return url;
    url = String(url).trim();
    var m = url.match(/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/[^/]+\/images\/productos\/(.+)$/i);
    if (m) return VERCEL_IMG_BASE + m[1].split('?')[0];
    m = url.match(/github\.com\/[^/]+\/[^/]+\/blob\/[^/]+\/images\/productos\/(.+)$/i);
    if (m) return VERCEL_IMG_BASE + m[1].split('?')[0];
    if (url.indexOf('http') !== 0 && url.indexOf('images/productos/') === 0) {
      return 'https://agromax-web.vercel.app/' + url.replace(/^\/+/, '');
    }
    if (url.indexOf('http') !== 0 && url.indexOf('/') === -1 && /\.(jpe?g|png|webp|gif)$/i.test(url)) {
      var cat = (document.getElementById('categoria') || {}).value || 'Fertilizantes';
      return VERCEL_IMG_BASE + carpetaPorCategoria(cat) + '/' + url;
    }
    return url;
  }

  window.onImageUrlInput = function () {
    var input = document.getElementById('imageUrl');
    if (!input) return;
    var converted = githubAVercel(input.value);
    if (converted !== input.value) input.value = converted;
    previewImageUrl();
  };

  window.onCategoriaChangeImg = function () {
    var input = document.getElementById('imageUrl');
    if (!input) return;
    var v = (input.value || '').trim();
    var isBase = !v || /^https:\/\/agromax-web\.vercel\.app\/images\/productos\/[a-z]+\/?$/i.test(v);
    if (isBase) {
      var cat = (document.getElementById('categoria') || {}).value || 'Fertilizantes';
      input.value = VERCEL_IMG_BASE + carpetaPorCategoria(cat) + '/';
      previewImageUrl();
    }
  };

  window.sugerirUrlGithub = function () {
    var cat = (document.getElementById('categoria') || {}).value || 'Fertilizantes';
    var nombre = ((document.getElementById('nombre') || {}).value || '').trim()
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'producto';
    var folder = carpetaPorCategoria(cat);
    var url = VERCEL_IMG_BASE + folder + '/' + nombre + '.jpg';
    var input = document.getElementById('imageUrl');
    if (input) {
      input.value = url;
      previewImageUrl();
    }
  };

  function formAgregar(producto) {
    producto = producto || null;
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
        : '<p class="text-xs text-slate-400 text-center">Pega el nombre del archivo o un link de GitHub</p>') +
      '</div>' +

      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Nombre *</label>' +
      '<input id="nombre" value="' + (producto && producto.nombre ? String(producto.nombre).replace(/"/g, '"') : '') + '" ' +
      'placeholder="Nombre del producto" class="w-full mt-1 p-3.5 border border-slate-200 rounded-2xl outline-none focus:border-green-500"></div>' +

      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Fabricante / marca</label>' +
      '<input id="fabricante" value="' + fabVal + '" placeholder="Empresa que fabrica el producto" ' +
      'class="w-full mt-1 p-3.5 border border-slate-200 rounded-2xl outline-none focus:border-green-500"></div>' +

      '<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">' +
      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Costo compra (Q)</label>' +
      '<input id="costo" type="number" step="0.01" min="0" value="' + costoVal + '" placeholder="0.00" ' +
      'class="w-full mt-1 p-3.5 border border-slate-200 rounded-2xl outline-none focus:border-green-500" oninput="window._margenPreview && window._margenPreview()">' +
      '<p class="text-[10px] text-slate-400 mt-1">Lo que te cuesta a ti</p></div>' +
      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Precio venta (Q) *</label>' +
      '<input id="precio" type="number" step="0.01" min="0" value="' + (producto && producto.precio != null ? producto.precio : '') + '" placeholder="0.00" ' +
      'class="w-full mt-1 p-3.5 border border-slate-200 rounded-2xl outline-none focus:border-green-500" oninput="window._margenPreview && window._margenPreview()">' +
      '<p class="text-[10px] text-slate-400 mt-1">Precio al cliente</p></div>' +
      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Stock</label>' +
      '<input id="stock" type="number" min="0" value="' + (producto && producto.stock != null ? producto.stock : 50) + '" ' +
      'class="w-full mt-1 p-3.5 border border-slate-200 rounded-2xl outline-none focus:border-green-500"></div></div>' +

      '<div id="margen-preview" class="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm"></div>' +

      '<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">' +
      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Unidad</label>' +
      '<input id="unidad" value="' + (producto && producto.unidad ? String(producto.unidad).replace(/"/g, '"') : '') + '" placeholder="Ej: 1 kg, 1 L, unidad" ' +
      'class="w-full mt-1 p-3.5 border border-slate-200 rounded-2xl outline-none focus:border-green-500"></div>' +
      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Categoría</label>' +
      '<select id="categoria" onchange="window.onCategoriaChangeImg && window.onCategoriaChangeImg()" class="w-full mt-1 p-3.5 border border-slate-200 rounded-2xl outline-none focus:border-green-500 bg-white">' +
      ['Fertilizantes', 'Foliares', 'Protección', 'Herramientas', 'Accesorios'].map(function (c) {
        var sel = producto && producto.categoria === c ? ' selected' : '';
        return '<option value="' + c + '"' + sel + '>' + c + '</option>';
      }).join('') +
      '</select></div></div>' +

      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Descripción (catálogo)</label>' +
      '<textarea id="descripcion" rows="5" placeholder="Descripción completa: uso, dosis, beneficios para el cultivo..." ' +
      'class="w-full mt-1 p-3.5 border border-slate-200 rounded-2xl outline-none focus:border-green-500 text-sm">' +
      (producto && (producto.descripcion || producto.detalle) ? String(producto.descripcion || producto.detalle) : '') +
      '</textarea></div>' +

      '<div><label class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Código / barcode</label>' +
      '<input id="codigo" value="' + (producto && (producto.codigo || producto.barcode) ? String(producto.codigo || producto.barcode).replace(/"/g, '"') : '') + '" placeholder="Opcional" ' +
      'class="w-full mt-1 p-3.5 border border-slate-200 rounded-2xl outline-none focus:border-green-500"></div>' +

      '<div class="rounded-2xl border border-green-100 bg-green-50/50 p-4 space-y-3">' +
      '<p class="text-xs font-bold text-green-800 uppercase tracking-wide"><i class="fas fa-image mr-1"></i> Imágenes del producto</p>' +
      '<div><label class="text-xs font-semibold text-slate-600">URL principal</label>' +
      '<input id="imageUrl" type="text" value="' + imageUrlVal + '" ' +
      'placeholder="https://agromax-web.vercel.app/images/productos/fertilizantes/IMG_0185.jpeg" ' +
      'class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm outline-none focus:border-green-500" ' +
      'oninput="window.onImageUrlInput && window.onImageUrlInput()">' +
      '<p class="text-[10px] text-slate-500 mt-1">Predeterminado Vercel. Puedes pegar solo el nombre: IMG_0185.jpeg</p></div>' +
      '<div><label class="text-xs font-semibold text-slate-600">Más imágenes (una URL por línea)</label>' +
      '<textarea id="imageUrls" rows="3" placeholder="https://agromax-web.vercel.app/images/productos/..." ' +
      'class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm outline-none focus:border-green-500">' + extraUrls + '</textarea>' +
      '<p class="text-[10px] text-slate-500 mt-1">Galería extra para el detalle en móvil (puntos y flechas).</p></div>' +
      '<div class="flex flex-wrap gap-2">' +
      '<button type="button" onclick="sugerirUrlGithub()" class="text-xs font-semibold px-3 py-2 rounded-xl bg-white border border-green-200 text-green-700 hover:bg-green-50">' +
      '<i class="fas fa-magic mr-1"></i> Sugerir URL según nombre</button></div>' +
      '<div><label class="text-xs font-semibold text-slate-600">O subir archivo (opcional)</label>' +
      '<input id="imagen" type="file" accept="image/*" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm bg-white"></div>' +
      '</div>' +

      '<div class="flex flex-wrap gap-2 pt-2">' +
      '<button type="button" onclick="guardarProductoPro()" class="flex-1 min-w-[140px] bg-green-600 hover:bg-green-700 text-white py-3.5 rounded-2xl font-bold">' +
      (producto ? 'Actualizar producto' : 'Guardar producto') + '</button>' +
      '<button type="button" onclick="mostrarSeccion(\'productos\')" class="px-5 py-3.5 rounded-2xl border border-slate-200 text-slate-600 font-semibold">Cancelar</button>' +
      '</div></div></div>';

    window._margenPreview = calcMargenPreview;
    window._previewImg = previewImageUrl;
    setTimeout(function () {
      calcMargenPreview();
      previewImageUrl();
    }, 30);
  }

  window.mostrarFormularioAgregar = formAgregar;
  window.mostrarFormularioAgregarPro = formAgregar;

  window.guardarProductoPro = async function () {
    var nombre = (document.getElementById('nombre').value || '').trim();
    var precio = parseFloat(document.getElementById('precio').value);
    var stock = parseInt(document.getElementById('stock').value, 10) || 0;
    var costo = parseFloat(document.getElementById('costo').value);
    if (!nombre || isNaN(precio)) {
      if (typeof adminToast === 'function') adminToast('Nombre y precio son obligatorios', 'error');
      else alert('Nombre y precio son obligatorios');
      return;
    }

    try {
      var imageUrl = githubAVercel(((document.getElementById('imageUrl') || {}).value || '').trim()) || null;
      if (imageUrl && /\/images\/productos\/[a-z]+\/?$/i.test(imageUrl)) imageUrl = null;
      var file = document.getElementById('imagen') && document.getElementById('imagen').files[0];

      if (file && typeof storage !== 'undefined' && storage) {
        try {
          var ref = storage.ref('productos/' + Date.now() + '_' + file.name);
          await ref.put(file);
          imageUrl = await ref.getDownloadURL();
        } catch (uploadErr) {
          console.warn('Storage upload falló, se usa URL pegada si hay', uploadErr);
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
    if (typeof _g === 'function') return _g();
  };
})();
