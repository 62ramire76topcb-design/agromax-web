// js/admin.js - Panel de Administracion AGROMAXGTM

let productoEditandoId = null;
let productosCSV = [];
let pedidosData = [];
let filtroPedidos = 'todos';
let unsubscribePedidos = null;

function mostrarLogin() {
  document.getElementById('app').innerHTML = `
    <div class="min-h-screen flex items-center justify-center bg-gray-100">
      <div class="bg-white p-10 rounded-3xl shadow-2xl max-w-md w-full">
        <div class="flex justify-center mb-6">
          <div class="w-20 h-20 bg-green-700 rounded-3xl flex items-center justify-center text-white text-6xl">🌱</div>
        </div>
        <h1 class="text-3xl font-bold text-center mb-2">AGROMAXGTM</h1>
        <p class="text-center text-green-600 mb-8">Panel de Administracion</p>
        <input id="email" type="email" value="62ramire76topcb@gmail.com" class="w-full p-4 border rounded-2xl mb-4">
        <input id="password" type="password" value="Maycol123@" class="w-full p-4 border rounded-2xl mb-6">
        <button onclick="login()" class="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-2xl font-bold text-lg">Ingresar al Panel</button>
      </div>
    </div>`;
}

async function login() {
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  try {
    await auth.signInWithEmailAndPassword(email, password);
    mostrarPanelPrincipal();
  } catch (e) {
    alert('Error: ' + e.message);
  }
}

function mostrarPanelPrincipal() {
  document.getElementById('app').innerHTML = `
    <div class="flex h-screen">
      <div class="w-72 bg-white border-r shadow-xl">
        <div class="p-6 border-b bg-green-700 text-white">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-green-700 text-3xl">🌱</div>
            <div><h1 class="text-2xl font-bold">AGROMAXGTM</h1><p class="text-xs">Administracion</p></div>
          </div>
        </div>
        <nav class="p-4 space-y-1">
          <a onclick="mostrarSeccion('dashboard')" class="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-green-50 cursor-pointer"><i class="fas fa-home"></i> Dashboard</a>
          <a onclick="mostrarSeccion('agregar')" class="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-green-50 cursor-pointer"><i class="fas fa-plus"></i> Agregar Producto</a>
          <a onclick="mostrarSeccion('masiva')" class="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-green-50 cursor-pointer"><i class="fas fa-file-csv"></i> Subida Masiva</a>
          <a href="compras.html" class="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-green-50 cursor-pointer"><i class="fas fa-truck"></i> Compras</a>
          <a href="inventario.html" class="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-green-50 cursor-pointer"><i class="fas fa-warehouse"></i> Inventario</a>
          <a href="ventas.html" class="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-green-50 cursor-pointer"><i class="fas fa-cash-register"></i> Ventas</a>
          <a href="bonificaciones.html" class="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-green-50 cursor-pointer"><i class="fas fa-gift"></i> Bonificaciones</a>
          <a href="alquileres.html" class="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-green-50 cursor-pointer"><i class="fas fa-key"></i> Alquileres</a>
          <a href="caja.html" class="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-green-50 cursor-pointer"><i class="fas fa-money-bill-wave"></i> Caja</a>
          <a onclick="mostrarSeccion('pedidos')" class="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-green-50 cursor-pointer"><i class="fas fa-receipt"></i> Pedidos</a>
          <a href="scan.html" class="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-green-50 cursor-pointer"><i class="fas fa-barcode"></i> Scan de Productos</a>
          <a onclick="mostrarSeccion('productos')" class="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-green-50 cursor-pointer"><i class="fas fa-list"></i> Productos</a>
          <a onclick="logout()" class="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-red-50 text-red-600 mt-12"><i class="fas fa-sign-out-alt"></i> Cerrar Sesion</a>
        </nav>
      </div>
      <div class="flex-1 overflow-auto p-8" id="main-content"></div>
    </div>`;
  mostrarSeccion('dashboard');
}

function mostrarSeccion(seccion) {
  if (unsubscribePedidos) { unsubscribePedidos(); unsubscribePedidos = null; }
  if (seccion === 'dashboard') mostrarDashboard();
  else if (seccion === 'agregar') mostrarFormularioAgregar();
  else if (seccion === 'masiva') mostrarSubidaMasiva();
  else if (seccion === 'pedidos') mostrarPedidos();
  else if (seccion === 'productos') mostrarTablaProductos();
}

async function mostrarDashboard() {
  const content = document.getElementById('main-content');
  content.innerHTML = `
    <h1 class="text-4xl font-bold text-green-700 mb-8">Dashboard - AGROMAXGTM</h1>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10" id="stats-cards"></div>
    <div class="bg-white rounded-3xl shadow p-6 mb-8">
      <h3 class="text-xl font-bold mb-4 flex items-center gap-2 text-orange-600"><i class="fas fa-exclamation-triangle"></i> Productos con Stock Bajo</h3>
      <div id="bajo-stock" class="space-y-3"></div>
    </div>`;
  const snapshot = await db.collection('productos').get();
  let productos = [];
  snapshot.forEach(doc => productos.push({ id: doc.id, ...doc.data() }));
  const total = productos.length;
  const valorTotal = productos.reduce((sum, p) => sum + (p.precio * (p.stock || 1)), 0);
  document.getElementById('stats-cards').innerHTML = `
    <div class="bg-white p-6 rounded-3xl shadow text-center"><p class="text-gray-500">Total Productos</p><p class="text-5xl font-bold text-green-600">${total}</p></div>
    <div class="bg-white p-6 rounded-3xl shadow text-center"><p class="text-gray-500">Valor Inventario</p><p class="text-5xl font-bold text-blue-600">Q${valorTotal.toLocaleString('es-GT')}</p></div>`;
  const bajos = productos.filter(p => (p.stock || 0) < 10);
  let bajoHTML = '';
  bajos.forEach(p => { bajoHTML += `<div class="flex justify-between bg-orange-50 p-4 rounded-2xl"><span>${p.nombre}</span><span class="font-bold text-orange-600">Stock: ${p.stock || 0}</span></div>`; });
  document.getElementById('bajo-stock').innerHTML = bajoHTML || '<p class="text-green-600">No hay productos con stock bajo</p>';
}

function mostrarFormularioAgregar(producto = null) {
  if (typeof window.mostrarFormularioAgregarPro === 'function') {
    return window.mostrarFormularioAgregarPro(producto);
  }
  productoEditandoId = producto ? producto.id : null;
  window.productoEditandoId = productoEditandoId;
  const titulo = producto ? 'Editar Producto' : 'Agregar Nuevo Producto';
  const imgUrl = (producto && producto.imageUrl) ? String(producto.imageUrl) : '';
  const costoVal = producto ? (producto.costo != null ? producto.costo : (producto.costoCompra || '')) : '';
  const desc = producto ? (producto.descripcion || producto.detalle || '') : '';

  document.getElementById('main-content').innerHTML = `
    <h1 class="text-3xl font-bold mb-6">${titulo}</h1>
    <div class="max-w-2xl bg-white p-8 rounded-3xl shadow space-y-4">
      ${imgUrl ? `<div class="flex justify-center"><img src="${imgUrl.replace(/"/g, '')}" class="w-28 h-28 object-cover rounded-2xl border" alt=""></div>` : ''}
      <div>
        <label class="text-xs font-semibold text-slate-500 uppercase">Nombre *</label>
        <input id="nombre" value="${(producto && producto.nombre ? String(producto.nombre).replace(/"/g, '"') : '')}" placeholder="Nombre del producto" class="w-full mt-1 p-4 border rounded-2xl">
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label class="text-xs font-semibold text-slate-500 uppercase">Costo compra (Q)</label>
          <input id="costo" type="number" step="0.01" min="0" value="${costoVal}" placeholder="0.00" class="w-full mt-1 p-4 border rounded-2xl" oninput="if(window._margenPreview)window._margenPreview()">
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-500 uppercase">Precio venta (Q) *</label>
          <input id="precio" type="number" step="0.01" value="${producto && producto.precio != null ? producto.precio : ''}" placeholder="0.00" class="w-full mt-1 p-4 border rounded-2xl" oninput="if(window._margenPreview)window._margenPreview()">
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-500 uppercase">Stock</label>
          <input id="stock" type="number" value="${producto && producto.stock != null ? producto.stock : 50}" class="w-full mt-1 p-4 border rounded-2xl">
        </div>
      </div>
      <div id="margen-preview" class="px-4 py-3 rounded-2xl bg-slate-50 border text-sm text-slate-500">Ingresa costo y precio para ver margen</div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label class="text-xs font-semibold text-slate-500 uppercase">Unidad</label>
          <input id="unidad" value="${(producto && producto.unidad ? String(producto.unidad).replace(/"/g, '"') : '')}" placeholder="Ej: 1 kg, 1 L" class="w-full mt-1 p-4 border rounded-2xl">
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-500 uppercase">Categoria</label>
          <select id="categoria" class="w-full mt-1 p-4 border rounded-2xl bg-white">
            <option value="Fertilizantes" ${producto && producto.categoria === 'Fertilizantes' ? 'selected' : ''}>Fertilizantes</option>
            <option value="Foliares" ${producto && producto.categoria === 'Foliares' ? 'selected' : ''}>Foliares</option>
            <option value="Proteccion" ${producto && (producto.categoria === 'Proteccion' || producto.categoria === 'Protección') ? 'selected' : ''}>Proteccion</option>
            <option value="Herramientas" ${producto && producto.categoria === 'Herramientas' ? 'selected' : ''}>Herramientas</option>
            <option value="Accesorios" ${producto && producto.categoria === 'Accesorios' ? 'selected' : ''}>Accesorios</option>
          </select>
        </div>
      </div>
      <div>
        <label class="text-xs font-semibold text-slate-500 uppercase">Descripcion / comentarios (catalogo)</label>
        <textarea id="descripcion" rows="3" placeholder="Descripcion del producto para el catalogo" class="w-full mt-1 p-4 border rounded-2xl text-sm">${desc}</textarea>
      </div>
      <div class="rounded-2xl border border-green-200 bg-green-50 p-4 space-y-2">
        <label class="block text-sm font-bold text-green-800">URL de la imagen</label>
        <input id="imageUrl" type="text" value="${imgUrl.replace(/"/g, '"')}"
          placeholder="https://agromax-web.vercel.app/images/productos/fertilizantes/IMG_0185.jpeg"
          class="w-full p-3 border rounded-2xl text-sm bg-white">
        <p class="text-xs text-slate-500">Pega el link de GitHub/Vercel o ImgBB</p>
        <label class="block text-sm font-semibold text-slate-600 mt-2">O subir archivo (opcional)</label>
        <input id="imagen" type="file" accept="image/*" class="w-full p-3 border rounded-2xl text-sm bg-white">
      </div>
      <button onclick="guardarProducto()" class="w-full bg-green-600 text-white py-4 rounded-2xl font-bold">${producto ? 'Actualizar' : 'Guardar'} Producto</button>
    </div>`;

  window._margenPreview = function () {
    const precio = parseFloat((document.getElementById('precio') || {}).value) || 0;
    const costo = parseFloat((document.getElementById('costo') || {}).value) || 0;
    const el = document.getElementById('margen-preview');
    if (!el) return;
    if (!precio || !costo) {
      el.innerHTML = '<span class="text-slate-400">Ingresa costo y precio para ver margen</span>';
      return;
    }
    const m = precio - costo;
    const pct = (m / precio) * 100;
    const color = pct < 20 ? 'text-red-600' : pct < 35 ? 'text-amber-600' : 'text-emerald-600';
    el.innerHTML = '<span class="' + color + ' font-bold">Margen: Q' + m.toFixed(2) + ' (' + pct.toFixed(1) + '%)</span>';
  };
  setTimeout(window._margenPreview, 50);
}

async function guardarProducto() {
  if (document.getElementById('costo') && document.getElementById('margen-preview') && typeof window.guardarProductoPro === 'function' && document.getElementById('descripcion')) {
    // Prefer pro saver when full pro form is active
  }
  if (typeof window.guardarProductoPro === 'function' && document.getElementById('margen-preview') && document.getElementById('imageUrl')) {
    try { return await window.guardarProductoPro(); } catch (e) { /* fallback below */ }
  }

  const nombre = document.getElementById('nombre').value.trim();
  const precio = parseFloat(document.getElementById('precio').value);
  const stock = parseInt(document.getElementById('stock').value) || 0;
  if (!nombre || !precio) return alert('Nombre y precio son obligatorios');

  try {
    let imageUrl = (document.getElementById('imageUrl') && document.getElementById('imageUrl').value || '').trim();
    const file = document.getElementById('imagen') && document.getElementById('imagen').files[0];
    if (file && typeof storage !== 'undefined' && storage) {
      try {
        const ref = storage.ref('productos/' + Date.now() + file.name);
        await ref.put(file);
        imageUrl = await ref.getDownloadURL();
      } catch (err) {
        if (!imageUrl) throw err;
      }
    }
    if (!imageUrl) imageUrl = 'https://picsum.photos/id/201/600/400';

    const costoEl = document.getElementById('costo');
    const descEl = document.getElementById('descripcion');
    const data = {
      nombre,
      precio,
      stock,
      unidad: document.getElementById('unidad').value,
      categoria: document.getElementById('categoria').value,
      imageUrl,
      fecha: new Date()
    };
    if (costoEl) {
      const c = parseFloat(costoEl.value);
      data.costo = (!isNaN(c) && c >= 0) ? c : 0;
    }
    if (descEl) data.descripcion = (descEl.value || '').trim();

    if (productoEditandoId) {
      await db.collection('productos').doc(productoEditandoId).update(data);
      alert('Producto actualizado');
    } else {
      await db.collection('productos').add(data);
      alert('Producto guardado');
    }
    mostrarSeccion('productos');
  } catch (e) {
    alert('Error: ' + e.message);
  }
}

function mostrarTablaProductos() {
  const content = document.getElementById('main-content');
  content.innerHTML = '<h1 class="text-3xl font-bold mb-6">Productos Registrados</h1><div id="tabla-productos" class="bg-white rounded-3xl shadow overflow-hidden"></div>';
  db.collection('productos').orderBy('fecha', 'desc').onSnapshot(snapshot => {
    let html = '<table class="w-full"><thead><tr class="bg-gray-100"><th class="p-4 text-left">Producto</th><th class="p-4">Categoria</th><th class="p-4 text-center">Stock</th><th class="p-4 text-right">Precio</th><th class="p-4">Acciones</th></tr></thead><tbody>';
    snapshot.forEach(doc => {
      const p = doc.data();
      html += '<tr class="border-t hover:bg-gray-50"><td class="p-4">' + (p.nombre || '') + '</td><td class="p-4">' + (p.categoria || '') + '</td><td class="p-4 text-center ' + ((p.stock || 0) < 10 ? 'text-red-600 font-bold' : '') + '">' + (p.stock || 0) + '</td><td class="p-4 text-right font-bold">Q' + p.precio + '</td><td class="p-4"><button onclick="editarProducto(\'' + doc.id + '\')" class="text-blue-600 mx-2">Editar</button><button onclick="eliminarProducto(\'' + doc.id + '\')" class="text-red-600">Eliminar</button></td></tr>';
    });
    html += '</tbody></table>';
    document.getElementById('tabla-productos').innerHTML = html;
  });
}

async function editarProducto(id) {
  const doc = await db.collection('productos').doc(id).get();
  const producto = doc.data();
  producto.id = id;
  mostrarFormularioAgregar(producto);
}

async function eliminarProducto(id) {
  if (confirm('Eliminar este producto?')) await db.collection('productos').doc(id).delete();
}

function mostrarSubidaMasiva() {
  document.getElementById('main-content').innerHTML = `
    <h1 class="text-3xl font-bold mb-8">Subida Masiva de Productos</h1>
    <div class="max-w-2xl bg-white p-8 rounded-3xl shadow">
      <div class="border-2 border-dashed border-green-400 rounded-2xl p-12 text-center">
        <i class="fas fa-file-csv text-6xl text-green-600 mb-4"></i>
        <p class="font-medium">Selecciona tu archivo CSV</p>
        <input id="csvFile" type="file" accept=".csv" class="hidden" onchange="previsualizarCSV()">
        <button onclick="document.getElementById('csvFile').click()" class="mt-4 bg-green-600 text-white px-8 py-3 rounded-2xl">Elegir Archivo</button>
      </div>
      <div id="preview-csv" class="mt-6"></div>
      <button id="btn-subir-masivo" onclick="subirProductosMasivos()" class="hidden w-full mt-6 bg-green-600 text-white py-4 rounded-2xl font-bold">Subir Todos los Productos</button>
    </div>`;
}

function previsualizarCSV() {
  const file = document.getElementById('csvFile').files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const lines = e.target.result.split('\n');
    productosCSV = [];
    let html = '<h3 class="font-bold mb-3">Vista previa</h3><table class="w-full"><thead><tr class="bg-gray-100"><th>Nombre</th><th>Precio</th><th>Unidad</th><th>Categoria</th></tr></thead><tbody>';
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      const [nombre, precio, unidad, categoria] = lines[i].split(',').map(x => x.trim());
      if (nombre && precio) {
        productosCSV.push({ nombre, precio: parseFloat(precio), unidad: unidad || '1 unidad', categoria: categoria || 'General' });
        html += '<tr><td>' + nombre + '</td><td>Q' + precio + '</td><td>' + (unidad || '') + '</td><td>' + (categoria || '') + '</td></tr>';
      }
    }
    html += '</tbody></table>';
    document.getElementById('preview-csv').innerHTML = html;
    document.getElementById('btn-subir-masivo').classList.remove('hidden');
  };
  reader.readAsText(file);
}

async function subirProductosMasivos() {
  if (confirm('Subir ' + productosCSV.length + ' productos?')) {
    let exitosos = 0;
    for (let p of productosCSV) {
      try {
        await db.collection('productos').add({ nombre: p.nombre, precio: p.precio, stock: 50, unidad: p.unidad, categoria: p.categoria, imageUrl: 'https://picsum.photos/id/201/600/400', fecha: new Date() });
        exitosos++;
      } catch (e) {}
    }
    alert(exitosos + ' productos subidos');
    mostrarSeccion('productos');
  }
}

function estadoBadge(estado) {
  const estilos = { 'Pendiente': 'bg-yellow-100 text-yellow-800', 'Pagado': 'bg-green-100 text-green-800', 'En proceso': 'bg-blue-100 text-blue-800', 'Entregado': 'bg-gray-100 text-gray-700', 'Cancelado': 'bg-red-100 text-red-700' };
  const cls = estilos[estado] || 'bg-gray-100 text-gray-600';
  return '<span class="px-3 py-1 ' + cls + ' rounded-full text-sm font-medium">' + (estado || 'Pendiente') + '</span>';
}

function renderListaPedidos() {
  const lista = document.getElementById('lista-pedidos');
  if (!lista) return;
  let filtrados = filtroPedidos === 'todos' ? pedidosData : pedidosData.filter(p => (p.estado || 'Pendiente') === filtroPedidos);
  if (!filtrados.length) { lista.innerHTML = '<p class="text-center py-16 text-gray-400">No hay pedidos</p>'; return; }
  let html = '';
  filtrados.forEach(p => {
    const estado = p.estado || 'Pendiente';
    html += '<div class="bg-white rounded-3xl shadow p-6 mb-4"><div class="flex justify-between"><div><p class="font-bold text-lg">' + (p.cliente || 'Cliente') + '</p><p class="text-sm text-gray-500">' + (p.fechaTexto || '') + '</p></div>' + estadoBadge(estado) + '</div><div class="mt-3 font-bold">Total: Q' + Number(p.total || 0).toFixed(2) + '</div></div>';
  });
  lista.innerHTML = html;
}

function setFiltroPedidos(filtro) { filtroPedidos = filtro; renderListaPedidos(); }

async function cambiarEstadoPedido(id, nuevoEstado) {
  try { await db.collection('pedidos').doc(id).update({ estado: nuevoEstado, actualizado: new Date() }); }
  catch (e) { alert('Error: ' + e.message); }
}

async function eliminarPedido(id) {
  if (!confirm('Eliminar este pedido?')) return;
  try { await db.collection('pedidos').doc(id).delete(); } catch (e) { alert('Error: ' + e.message); }
}

function mostrarPedidos() {
  document.getElementById('main-content').innerHTML = '<h1 class="text-3xl font-bold mb-6">Pedidos</h1><div id="lista-pedidos" class="space-y-4"></div>';
  if (unsubscribePedidos) unsubscribePedidos();
  unsubscribePedidos = db.collection('pedidos').orderBy('fecha', 'desc').onSnapshot(snap => {
    pedidosData = [];
    snap.forEach(doc => pedidosData.push({ id: doc.id, ...doc.data() }));
    renderListaPedidos();
  });
}

function logout() {
  auth.signOut().then(() => mostrarLogin());
}

auth.onAuthStateChanged(user => {
  if (user) {
    try { mostrarPanelPrincipal(); } catch (e) { console.error(e); }
  } else {
    mostrarLogin();
  }
});
