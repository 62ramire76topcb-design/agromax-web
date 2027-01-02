// js/pos.js - Lógica de Caja Mostrador (pos.html)

let carrito = [];
let cajeroActual = "";
let clientesFrecuentes = [];
window.cajeroActual = "";

/* AUTH: login UI; el nombre de cajero lo resuelve pos-auth-user.js */
auth.onAuthStateChanged(user => {
  if (!user) {
    mostrarLoginPOS();
  }
  // Si hay usuario, pos-auth-user.js toma el control (nombre desde cuenta)
});

function mostrarLoginPOS() {
  document.getElementById("app").innerHTML = `
    <div class="min-h-screen flex items-center justify-center bg-gray-100">
      <div class="bg-white p-10 rounded-3xl shadow-2xl max-w-md w-full">
        <div class="flex justify-center mb-6">
          <div class="w-20 h-20 bg-green-700 rounded-3xl flex items-center justify-center text-white text-6xl">🖨️</div>
        </div>
        <h1 class="text-3xl font-bold text-center mb-2">Caja AGROMAXGTM</h1>
        <p class="text-center text-green-600 mb-8">Iniciar Sesión - Mostrador</p>
        <input id="email" type="email" placeholder="Correo" class="w-full p-4 border rounded-2xl mb-4">
        <input id="password" type="password" placeholder="Contraseña" class="w-full p-4 border rounded-2xl mb-6">
        <button onclick="loginPOS()" class="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-2xl font-bold text-lg">
          Ingresar a Caja
        </button>
        <p class="text-center text-xs text-gray-500 mt-6">El cajero será el usuario de la cuenta</p>
      </div>
    </div>`;
}

async function cargarClientesFrecuentes() {
  try {
    const snap = await db.collection("ventas").orderBy("fecha", "desc").limit(50).get();
    const clientesMap = new Map();
    snap.forEach(doc => {
      const data = doc.data();
      if (data.cliente && data.cliente !== "Consumidor Final") {
        const key = data.cliente.toLowerCase();
        if (!clientesMap.has(key)) {
          clientesMap.set(key, { nombre: data.cliente, nit: data.nit || "" });
        }
      }
    });
    clientesFrecuentes = Array.from(clientesMap.values());
  } catch (e) {
    console.error("Error cargando clientes frecuentes:", e);
  }
}

document.addEventListener('change', function(e) {
  if (e.target.id === "nombreCliente") {
    const nombre = e.target.value.trim();
    const cliente = clientesFrecuentes.find(c => c.nombre === nombre);
    if (cliente && cliente.nit) {
      document.getElementById("nitCliente").value = cliente.nit;
    }
  }
});

async function loginPOS() {
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  try {
    await auth.signInWithEmailAndPassword(email, password);
  } catch (e) {
    alert("Error de inicio de sesión: " + e.message);
  }
}

function mostrarSeleccionCajero() {
  // Compatibilidad: ya no se pide nombre; usa usuario logueado
  const u = auth.currentUser;
  if (u && typeof obtenerNombreUsuarioCaja === 'function') {
    obtenerNombreUsuarioCaja(u).then(n => iniciarSesionCajero(n));
  } else if (u) {
    iniciarSesionCajero(u.displayName || (u.email ? u.email.split('@')[0] : 'Cajero'));
  } else {
    mostrarLoginPOS();
  }
}

async function iniciarSesionCajero(nombre) {
  cajeroActual = nombre;
  window.cajeroActual = nombre;
  localStorage.setItem("ultimoCajero", nombre);
  cargarClientesFrecuentes();
  if (typeof cargarTurnoAbierto === 'function') {
    const t = await cargarTurnoAbierto(nombre);
    if (t) {
      view("venta");
      return;
    }
  }
  if (typeof mostrarAperturaTurno === 'function') {
    mostrarAperturaTurno(nombre);
  } else {
    view("venta");
  }
}

function confirmarCajero() {
  mostrarSeleccionCajero();
}

function cambiarCajero() {
  if (confirm("¿Cerrar sesión de este usuario?")) {
    localStorage.removeItem("ultimoCajero");
    localStorage.removeItem("turnoCajaId");
    cajeroActual = "";
    window.cajeroActual = "";
    auth.signOut();
  }
}

function buscarClienteEnVivo() {
  const input = document.getElementById("nombreCliente");
  const listaDiv = document.getElementById("listaClientes");
  const texto = input.value.toLowerCase().trim();
  listaDiv.innerHTML = "";
  listaDiv.classList.add("hidden");
  if (texto.length < 2) return;

  const filtrados = clientesFrecuentes.filter(c => {
    const nombreMatch = c.nombre.toLowerCase().includes(texto);
    const nitMatch = c.nit && c.nit.toLowerCase().includes(texto);
    return nombreMatch || nitMatch;
  });
  if (filtrados.length === 0) return;

  filtrados.forEach(cliente => {
    const div = document.createElement("div");
    div.className = "p-3 hover:bg-green-50 cursor-pointer border-b last:border-none flex justify-between items-center";
    div.innerHTML = `
      <span class="font-medium">${cliente.nombre}</span>
      ${cliente.nit ? `<span class="text-xs bg-gray-100 px-2 py-1 rounded-full">${cliente.nit}</span>` : ''}
    `;
    div.onclick = () => {
      input.value = cliente.nombre;
      if (cliente.nit) document.getElementById("nitCliente").value = cliente.nit;
      listaDiv.classList.add("hidden");
    };
    listaDiv.appendChild(div);
  });
  listaDiv.classList.remove("hidden");
}

/* ================= VIEWS ================= */
async function view(v) {
  if (!cajeroActual && !window.cajeroActual) {
    alert("❌ Debes iniciar sesión primero");
    mostrarLoginPOS();
    return;
  }
  if (!cajeroActual && window.cajeroActual) cajeroActual = window.cajeroActual;

  const app = document.getElementById("app");
  const turnoTxt = (window.turnoActual && window.turnoActual.montoInicial != null)
    ? ` · Fondo ${simboloMonedaPOS()}${Number(window.turnoActual.montoInicial).toFixed(2)}`
    : '';

  if (v === "venta") {
    app.innerHTML = `
      <div class="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h1 class="text-2xl md:text-3xl font-bold">🛒 Nueva Venta</h1>
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-sm text-gray-600">Usuario:</span>
          <span class="bg-green-100 text-green-700 px-3 py-1.5 rounded-2xl font-medium text-sm">${cajeroActual}${turnoTxt}</span>
          <button onclick="cambiarCajero()" class="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-2xl text-sm font-medium">
            <i class="fas fa-sign-out-alt"></i> Salir
          </button>
          <button onclick="cerrarTurnoCaja()" class="bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-2xl text-sm font-medium">
            <i class="fas fa-lock"></i> Cerrar turno
          </button>
        </div>
      </div>

      <div class="bg-white p-4 md:p-6 rounded-3xl shadow mb-6">
        <h3 class="font-bold text-lg mb-4">Datos del Cliente</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Nombre del Cliente</label>
            <input id="nombreCliente" type="text" placeholder="Escribe para buscar cliente..."
                   class="w-full p-4 border rounded-2xl focus:outline-none focus:border-green-500"
                   onkeyup="buscarClienteEnVivo()">
            <div id="listaClientes" class="mt-2 max-h-60 overflow-auto border rounded-2xl bg-white shadow-sm hidden"></div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">NIT (opcional)</label>
            <input id="nitCliente" type="text" placeholder="Ej: 12345678-9" class="w-full p-4 border rounded-2xl">
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-7 bg-white p-4 md:p-6 rounded-3xl shadow">
          <input id="search" placeholder="Buscar producto..." class="w-full p-4 border rounded-2xl" onkeyup="buscar()">
          <div id="results" class="mt-4"></div>
        </div>
        <div class="lg:col-span-5 bg-white p-4 md:p-6 rounded-3xl shadow">
          <h2 class="text-xl font-bold mb-4">Carrito</h2>
          <div id="cart"></div>
          <div id="efectivoBox" class="mt-4 hidden">
            <label class="block mb-2 font-semibold text-gray-700">Monto recibido</label>
            <input type="number" id="montoRecibido" placeholder="Ej: 200" class="w-full p-3 border rounded-xl">
            <div class="mt-3 text-sm text-gray-600">Cambio: <b id="cambioTexto">Q0.00</b></div>
          </div>
          <div class="mt-4">
            <label class="block mb-2 font-semibold text-gray-700">Método de Pago</label>
            <select id="metodoPago" class="w-full p-3 border rounded-xl">
              <option value="">Seleccione método de pago</option>
              <option value="Efectivo">💵 Efectivo</option>
              <option value="Tarjeta">💳 Tarjeta</option>
              <option value="Transferencia">🏦 Transferencia</option>
              <option value="Credito">📒 Crédito</option>
            </select>
          </div>
          <button onclick="guardarPendiente()" class="w-full mt-6 bg-yellow-500 py-3 rounded-xl text-white font-bold">
            Guardar como Pendiente
          </button>
          <button onclick="finalizarVenta()" class="w-full mt-3 bg-green-700 py-4 rounded-xl text-white font-bold">
            Finalizar Venta (Descontar Stock)
          </button>
        </div>
      </div>
    `;

    if (typeof cargarConfigPublica === 'function') { try { await cargarConfigPublica(); } catch (e) {} }
    if (typeof getAgroMarketConfig === 'function') {
      const market = getAgroMarketConfig();
      if (market.activo === false) { alert("El mercado activo está deshabilitado en Configuración."); return; }
      const select = document.getElementById("metodoPago");
      if (select && Array.isArray(market.metodosPago)) {
        const selected = select.value;
        select.innerHTML = '<option value="">Seleccione método de pago</option>' + market.metodosPago.map(function(m){return '<option value="' + String(m).replace(/&/g,'&amp;').replace(/"/g,'&quot;') + '">' + String(m) + '</option>';}).join('');
        if (market.metodosPago.indexOf(selected) >= 0) select.value = selected;
      }
    }
    instalarFormatoMonedaPOS();
    const cambioInicial = document.getElementById("cambioTexto");
    if (cambioInicial) cambioInicial.innerText = formatoDineroPOS(0);
    const metodoSelect = document.getElementById("metodoPago");
    if (metodoSelect) {
      metodoSelect.addEventListener("change", function() {
        const box = document.getElementById("efectivoBox");
        if (this.value === "Efectivo" || this.value === "Cash") {
          box.classList.remove("hidden");
        } else {
          box.classList.add("hidden");
          document.getElementById("montoRecibido").value = "";
          document.getElementById("cambioTexto").innerText = formatoDineroPOS(0);
        }
      });
    }
    const montoInput = document.getElementById("montoRecibido");
    if (montoInput) {
      montoInput.addEventListener("input", function() {
        const total = carrito.reduce((sum, p) => sum + (p.precio * p.cantidad), 0);
        const recibido = parseFloat(this.value) || 0;
        const cambio = recibido - total;
        document.getElementById("cambioTexto").innerText = formatoDineroPOS(cambio >= 0 ? cambio : 0);
      });
    }
    render();
  }

  if (v === "pendientes") {
    if (typeof cargarPendientesMejoradas === 'function') cargarPendientesMejoradas();
    else cargarPendientes();
  }
  if (v === "historial") {
    if (typeof cargarHistorialCajero === 'function') cargarHistorialCajero();
    else cargarHistorial();
  }
}

/* ================= SEARCH ================= */
async function buscar() {
  const t = document.getElementById("search").value.toLowerCase();
  const box = document.getElementById("results");
  if (t.length < 2) {
    box.innerHTML = "";
    return;
  }
  const snap = await db.collection("productos").limit(20).get();
  let html = "";
  snap.forEach(doc => {
    const p = doc.data();
    if (p.nombre && p.nombre.toLowerCase().includes(t)) {
      html += `
        <div onclick="add('${doc.id}','${p.nombre.replace(/'/g, "\\'")}',${p.precio||0},${p.stock||0})"
        class="p-3 bg-gray-50 rounded-xl cursor-pointer flex justify-between">
          <span>${p.nombre}</span>
          <b>Stock: ${p.stock||0}</b>
        </div>`;
    }
  });
  box.innerHTML = html || "<p class='p-3 text-gray-500'>No encontrado</p>";
}

/* ================= CART ================= */
function add(id, nombre, precio, stock) {
  if (stock <= 0) return alert("Sin stock disponible");
  let item = carrito.find(p => p.id === id);
  if (item) {
    if (item.cantidad + 1 > stock) return alert("Stock insuficiente");
    item.cantidad++;
  } else carrito.push({ id, nombre, precio, cantidad: 1 });
  render();
}

function render() {
  const box = document.getElementById("cart");
  if (!box) return;
  let html = "";
  carrito.forEach((p, i) => {
    html += `
      <div class="flex justify-between p-3 bg-gray-100 rounded-xl mb-2">
        <div>${p.nombre} × ${p.cantidad}</div>
        <div>
          ${simboloMonedaPOS()}${(p.precio * p.cantidad).toFixed(2)}
          <button onclick="del(${i})" class="text-red-600 ml-3">X</button>
        </div>
      </div>`;
  });
  box.innerHTML = html || "<p class='text-gray-400 py-8 text-center'>Carrito vacío</p>";
}

function del(i) {
  carrito.splice(i, 1);
  render();
}

/* ================= GUARDAR PENDIENTE ================= */
async function guardarPendiente() {
  if (carrito.length === 0) return alert("Carrito vacío");
  await db.collection("ventas_pendientes").add({
    fecha: new Date(),
    productos: carrito,
    estado: "pendiente",
    cajero: cajeroActual || window.cajeroActual || "Sin registrar"
  });
  alert("✅ Venta guardada como pendiente");
  carrito = [];
  render();
}

/* ================= FINALIZAR VENTA ================= */
async function finalizarVenta() {
  const btn = document.querySelector('button[onclick="finalizarVenta()"]');
  if (!btn) return;
  const textoOriginal = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<i class="fas fa-spinner fa-spin mr-2"></i> Procesando Venta...`;

  const metodoPago = document.getElementById("metodoPago").value;
  const montoRecibido = parseFloat(document.getElementById("montoRecibido")?.value) || 0;
  const total = carrito.reduce((sum, p) => sum + (p.precio * p.cantidad), 0);
  const cambio = montoRecibido - total;

  if ((metodoPago === "Efectivo" || metodoPago === "Cash") && montoRecibido < total) {
    alert("❌ El monto recibido es menor al total");
    restaurarBoton(btn, textoOriginal);
    return;
  }
  if (carrito.length === 0) {
    alert("❌ Carrito vacío");
    restaurarBoton(btn, textoOriginal);
    return;
  }
  if (!metodoPago) {
    alert("❌ Selecciona un método de pago");
    restaurarBoton(btn, textoOriginal);
    return;
  }
  if (!confirm("¿Finalizar venta y descontar stock?")) {
    restaurarBoton(btn, textoOriginal);
    return;
  }

  abrirTicket(
    carrito,
    total,
    metodoPago,
    montoRecibido,
    cambio,
    document.getElementById("nombreCliente").value.trim() || "Consumidor Final",
    document.getElementById("nitCliente").value.trim()
  );

  try {
    await db.runTransaction(async (tx) => {
      let totalCalculado = 0;
      for (const item of carrito) {
        const prodRef = db.collection("productos").doc(item.id);
        const snap = await tx.get(prodRef);
        if (!snap.exists) throw "Producto no encontrado: " + item.nombre;
        const data = snap.data();
        if ((data.stock || 0) < item.cantidad) throw "Stock insuficiente para " + item.nombre;
        tx.update(prodRef, { stock: data.stock - item.cantidad });
        totalCalculado += item.precio * item.cantidad;
      }
      const ventaRef = db.collection("ventas").doc();
      tx.set(ventaRef, {
        fecha: new Date(),
        productos: carrito,
        total: totalCalculado,
        tipo: "CAJA",
        metodoPago: metodoPago,
        montoRecibido: metodoPago === "Efectivo" ? montoRecibido : 0,
        cambio: metodoPago === "Efectivo" ? cambio : 0,
        cajero: cajeroActual || window.cajeroActual || "Sin registrar",
        cliente: document.getElementById("nombreCliente").value.trim() || "Consumidor Final",
        nit: document.getElementById("nitCliente").value.trim() || "",
        turnoId: (window.turnoActual && window.turnoActual.id) || null,
        userId: (auth.currentUser && auth.currentUser.uid) || null
      });
    });
    alert("✅ Venta finalizada y stock actualizado correctamente");
    carrito = [];
    render();
    view("venta");
  } catch (e) {
    console.error(e);
    alert("❌ Error al procesar la venta: " + (e.message || e));
  } finally {
    restaurarBoton(btn, textoOriginal);
  }
}

function aplicarMonedaPOS(root) {
  if (typeof formatAgroMoney !== "function" || !root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    const raw = (node.nodeValue || "").trim();
    const match = raw.match(/^Q\\s*([\\d,]+(?:\\.\\d{1,2})?)(.*)$/);
    if (!match) return;
    const amount = Number(match[1].replace(/,/g, ""));
    if (Number.isFinite(amount)) { const formatted = formatAgroMoney(amount) + match[2]; if (formatted !== raw) node.nodeValue = node.nodeValue.replace(raw, formatted); }
  });
}
function instalarFormatoMonedaPOS() {
  const root = document.getElementById("app");
  if (!root) return;
  aplicarMonedaPOS(root);
  if (!root._agroMoneyObserver) {
    const observer = new MutationObserver(() => aplicarMonedaPOS(root));
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    root._agroMoneyObserver = observer;
  }
}
function simboloMonedaPOS() {
  if (typeof getAgroMarketConfig === 'function') return getAgroMarketConfig().moneda || 'Q';
  return 'Q';
}
function formatoDineroPOS(n) {
  if (typeof formatAgroMoney === 'function') return formatAgroMoney(n);
  return simboloMonedaPOS() + Number(n || 0).toFixed(2);
}
function restaurarBoton(btn, textoOriginal) {
  btn.disabled = false;
  btn.innerHTML = textoOriginal;
}

function cargarPendientes() {
  document.getElementById("app").innerHTML = `
    <h1 class="text-3xl font-bold mb-6">Ventas Pendientes</h1>
    <div id="pend"></div>
  `;
  db.collection("ventas_pendientes").where("estado", "==", "pendiente").onSnapshot(snap => {
    let html = "";
    snap.forEach(doc => {
      const v = doc.data();
      if (v.cajero && cajeroActual && v.cajero !== cajeroActual) return;
      html += `
        <div class="bg-white p-4 rounded-xl shadow mb-3 flex justify-between items-center">
          <div>
            <b>${v.fecha.toDate ? v.fecha.toDate().toLocaleString() : ""}</b>
            ${v.cajero ? `<div class="text-sm text-gray-600">Cajero: ${v.cajero}</div>` : ""}
          </div>
          <button onclick="cargarPendiente('${doc.id}')" class="bg-green-600 text-white px-4 py-2 rounded-xl">Abrir</button>
        </div>`;
    });
    document.getElementById("pend").innerHTML = html || "<p class='text-gray-400 py-12 text-center'>No hay ventas pendientes</p>";
  });
}

async function cargarPendiente(id) {
  try {
    const doc = await db.collection("ventas_pendientes").doc(id).get();
    if (!doc.exists) return alert("Pedido no encontrado");
    const data = doc.data();
    carrito = data.productos || [];
    await db.collection("ventas_pendientes").doc(id).update({ estado: "abierto" });
    view("venta");
    render();
  } catch (e) {
    alert("Error al abrir pendiente: " + e.message);
  }
}

function cargarHistorial() {
  if (typeof cargarHistorialCajero === 'function') return cargarHistorialCajero();
}
