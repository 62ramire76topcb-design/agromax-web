// js/admin-config.js — Panel de configuración AGROMAX

window.AGROMAX_CONFIG = window.AGROMAX_CONFIG || null;
var AGROMAX_CONFIG_DRAFT = null;
var AGROMAX_CONFIG_TAB = 'empresa';

window.cargarConfigGlobal = async function () {
  try {
    var doc = await db.collection('config').doc('empresa').get();
    window.AGROMAX_CONFIG = doc.exists ? doc.data() : defaultConfig();
  } catch (e) {
    window.AGROMAX_CONFIG = defaultConfig();
  }
  aplicarTemaConfig();
  return window.AGROMAX_CONFIG;
};

function defaultConfig() {
  return {
    nombreComercial: 'AGROMAXGTM',
    razonSocial: 'AGROMAX',
    nit: '',
    direccion: '',
    telefono: '',
    whatsapp: '',
    email: '',
    logoUrl: '',
    colorPrimario: '#15803d',
    colorAcento: '#16a34a',
    colorSidebar: '#14532d',
    promptMaster: '',
    mensajeTicket: '¡Gracias por su compra!',
    pieTicket: 'Caja Mostrador',
    serieFactura: 'A',
    moneda: 'Q',
    decimales: 2,
    pais: 'Guatemala', idioma: 'es', formatoFecha: 'DD/MM/YYYY', separadorDecimal: '.', separadorMiles: ',',
    mercadoActivo: 'GT',
    mercados: {
      GT: { activo: true, pais: 'Guatemala', moneda: 'Q', monedaCodigo: 'GTQ', idioma: 'es', locale: 'es-GT', formatoFecha: 'DD/MM/YYYY', zonaHoraria: 'America/Guatemala', impuesto: { nombre: 'IVA', porcentaje: 12, incluido: true, modelo: 'vat' }, metodosPago: ['Efectivo', 'Tarjeta', 'Transferencia', 'Credito'] },
      US: { activo: true, pais: 'Estados Unidos', moneda: '    impuestoNombre: 'IVA', impuestoPorcentaje: 12, impuestoIncluido: true,
    permitirDescuentos: true, descuentoMaximo: 10, permitirCredito: true, compraMinima: 0,
    metodosPago: ['Efectivo', 'Tarjeta', 'Transferencia', 'Credito'],
    exigirTurnoCaja: true,
    sonidoCaja: true,
    catalogoWhatsApp: '',
    catalogoMensaje: 'Hola, quiero información de mi pedido',
    catalogoEnvio: 'Entrega a coordinar',
    stockMinimoGlobal: 5,
    diasAlertaVence: 30,
    zonaHoraria: 'America/Guatemala',
    temaAdmin: 'claro',
    mostrarReloj: true,
    mostrarBadgePedidos: true,
    rolesUI: {
      admin: { densidad: 'normal', mostrarKPIs: true },
      supervisor: { densidad: 'normal', mostrarKPIs: true },
      cajero: { densidad: 'compacta', mostrarKPIs: false },
      bodega: { densidad: 'normal', mostrarKPIs: false },
      vendedor: { densidad: 'normal', mostrarKPIs: true }
    }
  };
}

function aplicarTemaConfig() {
  var cfg = window.AGROMAX_CONFIG || defaultConfig();
  try {
    var primary = cfg.colorPrimario || '#15803d';
    var accent = cfg.colorAcento || '#16a34a';
    var sidebar = cfg.colorSidebar || '#14532d';
    document.documentElement.style.setProperty('--agro-primary', primary);
    document.documentElement.style.setProperty('--agro-accent', accent);
    document.documentElement.style.setProperty('--agro-sidebar', sidebar);
    if (cfg.temaAdmin === 'oscuro') {
      document.body.classList.add('agro-dark');
    } else {
      document.body.classList.remove('agro-dark');
    }
    var sb = document.getElementById('admin-sidebar');
    if (!sb) {
      var shell = document.querySelector('#app .flex.h-screen > div:first-child');
      if (shell) {
        shell.id = 'admin-sidebar';
        sb = shell;
      }
    }
    if (sb) {
      sb.style.background = 'linear-gradient(180deg, ' + sidebar + ' 0%, ' + primary + ' 160%)';
      sb.style.color = '#e2e8f0';
      sb.style.borderRight = '1px solid rgba(255,255,255,0.08)';
      var head = sb.querySelector('.border-b, .p-6');
      if (head) {
        head.style.background = 'transparent';
        head.style.borderColor = 'rgba(255,255,255,0.1)';
        head.style.color = '#fff';
      }
      sb.querySelectorAll('nav a').forEach(function (a) {
        if (a.className.indexOf('text-red') >= 0) return;
        a.style.color = 'rgba(255,255,255,0.85)';
        a.onmouseenter = function () { this.style.background = 'rgba(255,255,255,0.1)'; };
        a.onmouseleave = function () { this.style.background = 'transparent'; };
      });
    }
    try { localStorage.setItem('agro_color_sidebar', sidebar); } catch (e2) {}
  } catch (e) {}
}

window.mostrarConfiguracion = async function () {
  if (!tienePermiso('*') && !tienePermiso('config') && !(window.usuarioActual && window.usuarioActual.role === 'admin')) {
    alert('Solo administradores pueden editar la configuración');
    return;
  }

  var c = document.getElementById('main-content');
  c.innerHTML =
    '<div class="mb-4">' +
    '<h1 class="text-2xl md:text-3xl font-bold text-slate-900">Configuración</h1>' +
    '<p class="text-sm text-slate-500">Empresa, tickets, caja, catálogo y preferencias visuales</p></div>' +
    '<div class="flex flex-wrap gap-1.5 mb-4" id="cfg-tabs">' +
    tabCfg('empresa', 'Empresa') +
    tabCfg('visual', 'Visual') +
    tabCfg('ticket', 'Tickets') +
    tabCfg('caja', 'Caja') +
    tabCfg('catalogo', 'Catálogo') +
    tabCfg('alertas', 'Alertas') +
    tabCfg('regional', 'Regional') + tabCfg('mercados', 'Mercados GT / US') + tabCfg('impuestos', 'Impuestos') + tabCfg('comercial', 'Reglas comerciales') +
    tabCfg('roles', 'Por rol') +
    tabCfg('sistema', 'Sistema') +
    '</div>' +
    '<div id="cfg-body" class="max-w-2xl"></div>' +
    '<div class="mt-4 flex flex-wrap gap-2">' +
    '<button type="button" onclick="guardarTodaConfig()" class="bg-green-600 text-white px-5 py-3 rounded-2xl font-bold text-sm shadow-sm hover:bg-green-700">' +
    '<i class="fas fa-save mr-1"></i> Guardar todo</button>' +
    '<button type="button" onclick="exportarConfig()" class="border border-slate-200 bg-white px-4 py-3 rounded-2xl text-sm font-semibold">Exportar JSON</button>' +
    '</div>';

  await cargarConfigGlobal();
  AGROMAX_CONFIG_DRAFT = JSON.parse(JSON.stringify(window.AGROMAX_CONFIG || defaultConfig()));
  AGROMAX_CONFIG_TAB = 'empresa'; cfgTab('empresa');
};

function tabCfg(id, label) {
  return '<button type="button" data-cfgtab="' + id + '" onclick="cfgTab(\'' + id + '\')" ' +
    'class="cfgtab px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border bg-white text-slate-600 border-slate-200">' + label + '</button>';
}

window.cfgTab = function (id) {
  if (AGROMAX_CONFIG_DRAFT && AGROMAX_CONFIG_TAB) AGROMAX_CONFIG_DRAFT = leerFormConfig();
  AGROMAX_CONFIG_TAB = id;
  document.querySelectorAll('.cfgtab').forEach(function (b) {
    var on = b.getAttribute('data-cfgtab') === id;
    b.className = 'cfgtab px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border ' +
      (on ? 'bg-green-600 text-white border-green-600' : 'bg-white text-slate-600 border-slate-200');
  });
  var cfg = AGROMAX_CONFIG_DRAFT || window.AGROMAX_CONFIG || defaultConfig();
  var body = document.getElementById('cfg-body');
  if (id === 'empresa') body.innerHTML = formEmpresa(cfg);
  else if (id === 'visual') body.innerHTML = formVisual(cfg);
  else if (id === 'ticket') body.innerHTML = formTicket(cfg);
  else if (id === 'caja') body.innerHTML = formCaja(cfg);
  else if (id === 'catalogo') body.innerHTML = formCatalogo(cfg);
  else if (id === 'alertas') body.innerHTML = formAlertas(cfg);
  else if (id === 'regional') body.innerHTML = formRegional(cfg);
  else if (id === 'mercados') body.innerHTML = formMercados(cfg);
  else if (id === 'impuestos') body.innerHTML = formImpuestos(cfg);
  else if (id === 'comercial') body.innerHTML = formComercial(cfg);
  else if (id === 'roles') body.innerHTML = formRolesUI(cfg);
  else if (id === 'sistema') body.innerHTML = formSistema(cfg);
};

function field(label, id, value, type, placeholder) {
  type = type || 'text';
  return '<div class="mb-3">' +
    '<label class="text-[11px] uppercase tracking-wide text-slate-400 font-semibold">' + label + '</label>' +
    '<input id="' + id + '" type="' + type + '" value="' + esc(value) + '" placeholder="' + (placeholder || '') + '" ' +
    'class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm bg-white focus:ring-2 focus:ring-green-500/30 focus:border-green-500 outline-none">' +
    '</div>';
}

function area(label, id, value, rows) {
  return '<div class="mb-3">' +
    '<label class="text-[11px] uppercase tracking-wide text-slate-400 font-semibold">' + label + '</label>' +
    '<textarea id="' + id + '" rows="' + (rows || 2) + '" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm">' +
    esc(value || '') + '</textarea></div>';
}

function check(label, id, checked) {
  return '<label class="flex items-center gap-2 text-sm mb-3 cursor-pointer">' +
    '<input type="checkbox" id="' + id + '" ' + (checked ? 'checked' : '') + ' class="w-4 h-4 rounded text-green-600">' +
    '<span>' + label + '</span></label>';
}

function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/\"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&#39;'); }

function card(title, html) {
  return '<div class="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 mb-4">' +
    '<h2 class="font-bold text-slate-900 mb-4 text-lg">' + title + '</h2>' + html + '</div>';
}

function formEmpresa(cfg) {
  return card('Datos de la empresa',
    field('Nombre comercial', 'cfg-nombre', cfg.nombreComercial) +
    field('Razón social', 'cfg-razon', cfg.razonSocial) +
    field('NIT', 'cfg-nit', cfg.nit) +
    field('Dirección', 'cfg-dir', cfg.direccion) +
    field('Teléfono', 'cfg-tel', cfg.telefono) +
    field('WhatsApp (número con código país)', 'cfg-wa', cfg.whatsapp, 'text', '502xxxxxxxx') +
    field('Email', 'cfg-email', cfg.email, 'email') +
    field('URL del logo (opcional)', 'cfg-logo', cfg.logoUrl, 'url', 'https://...')
  );
}

function formVisual(cfg) {
  var sb = cfg.colorSidebar || '#14532d';
  var presets = [
    { n: 'Verde AGROMAX', c: '#14532d' },
    { n: 'Verde bosque', c: '#166534' },
    { n: 'Esmeralda', c: '#064e3b' },
    { n: 'Slate oscuro', c: '#0f172a' },
    { n: 'Azul noche', c: '#1e3a5f' },
    { n: 'Café tierra', c: '#44403c' }
  ];
  var presetHtml = '<div class="mb-3"><label class="text-[11px] uppercase text-slate-400 font-semibold">Presets pestaña izquierda</label>' +
    '<div class="flex flex-wrap gap-2 mt-2">' +
    presets.map(function (p) {
      return '<button type="button" onclick="document.getElementById(\'cfg-sidebar\').value=\'' + p.c + '\';aplicarPreviewSidebar(\'' + p.c + '\')" ' +
        'class="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50" title="' + p.c + '">' +
        '<span class="inline-block w-3 h-3 rounded-full mr-1.5 align-middle" style="background:' + p.c + '"></span>' + p.n + '</button>';
    }).join('') + '</div></div>';

  return card('Aspecto visual del panel',
    field('Color primario', 'cfg-color1', cfg.colorPrimario || '#15803d', 'color') +
    field('Color acento', 'cfg-color2', cfg.colorAcento || '#16a34a', 'color') +
    field('Color pestaña izquierda (sidebar)', 'cfg-sidebar', sb, 'color') +
    presetHtml +
    '<div class="mb-3"><label class="text-[11px] uppercase text-slate-400 font-semibold">Tema del admin</label>' +
    '<select id="cfg-tema" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm bg-white">' +
    '<option value="claro"' + (cfg.temaAdmin !== 'oscuro' ? ' selected' : '') + '>Claro (profesional)</option>' +
    '<option value="oscuro"' + (cfg.temaAdmin === 'oscuro' ? ' selected' : '') + '>Oscuro</option></select></div>' +
    check('Mostrar reloj en el header', 'cfg-reloj', cfg.mostrarReloj !== false) +
    check('Badge de pedidos nuevos', 'cfg-badge', cfg.mostrarBadgePedidos !== false) +
    '<p class="text-xs text-slate-400 mt-2">Los colores se aplican al guardar. Puedes previsualizar el sidebar con los presets.</p>'
  );
}

window.aplicarPreviewSidebar = function (hex) {
  var sb = document.getElementById('admin-sidebar') || document.querySelector('#app .flex.h-screen > div:first-child');
  if (!sb) return;
  var primary = (document.getElementById('cfg-color1') || {}).value || '#15803d';
  sb.style.background = 'linear-gradient(180deg, ' + hex + ' 0%, ' + primary + ' 160%)';
  sb.style.color = '#e2e8f0';
};

function formTicket(cfg) {
  return card('Tickets e impresión',
    field('Pie del ticket (ej. Caja Mostrador)', 'cfg-pie', cfg.pieTicket) +
    area('Mensaje de agradecimiento', 'cfg-msg-ticket', cfg.mensajeTicket, 2) +
    field('Serie de documento', 'cfg-serie', cfg.serieFactura || 'A') +
    field('Símbolo de moneda', 'cfg-moneda', cfg.moneda || 'Q') +
    field('Decimales', 'cfg-dec', cfg.decimales != null ? cfg.decimales : 2, 'number')
  );
}

function formCaja(cfg) {
  return card('Módulo de caja (POS)',
    check('Exigir apertura de turno antes de vender', 'cfg-turno', cfg.exigirTurnoCaja !== false) +
    check('Sonidos al cobrar / éxito', 'cfg-sonido', cfg.sonidoCaja !== false) +
    '<p class="text-xs text-slate-400">Estas opciones las puede leer el módulo de caja en el próximo arranque.</p>'
  );
}

function formCatalogo(cfg) {
  return card('Catálogo web / pedidos',
    field('WhatsApp catálogo', 'cfg-cat-wa', cfg.catalogoWhatsApp || cfg.whatsapp, 'text', '502xxxxxxxx') +
    area('Mensaje predeterminado WhatsApp', 'cfg-cat-msg', cfg.catalogoMensaje, 2) +
    area('Texto de envío / entrega', 'cfg-cat-envio', cfg.catalogoEnvio, 2)
  );
}

function formAlertas(cfg) {
  return card('Alertas operativas',
    field('Stock mínimo global (aviso)', 'cfg-stock-min', cfg.stockMinimoGlobal != null ? cfg.stockMinimoGlobal : 5, 'number') +
    field('Días para alertar vencimiento de lotes', 'cfg-dias-vence', cfg.diasAlertaVence != null ? cfg.diasAlertaVence : 30, 'number') +
    field('Zona horaria', 'cfg-tz', cfg.zonaHoraria || 'America/Guatemala')
  );
}

function formRegional(c) {
  return card('Preferencias generales de región',
    '<p class="text-sm text-slate-600 mb-3">El idioma y formato general se toman del mercado activo. La moneda e impuestos independientes se administran en Mercados GT / US.</p>' +
    '<div class="rounded-2xl border border-green-100 bg-green-50 p-4 text-sm text-green-900"><b>Mercado activo:</b> ' + esc((c.mercadoActivo || 'GT') === 'US' ? 'Estados Unidos (USD)' : 'Guatemala (GTQ)') + '</div>' +
    field('Separador decimal', 'cfg-sep-dec', c.separadorDecimal || '.') +
    field('Separador de miles', 'cfg-sep-miles', c.separadorMiles || ',') +
    '<p class="text-xs text-slate-500">Estas preferencias se conservan por compatibilidad con reportes existentes.</p>'
  );
}
function formMercados(c) {
  var markets = c.mercados || {};
  var gt = markets.GT || {};
  var us = markets.US || {};
  var active = c.mercadoActivo || 'GT';
  var m = active === 'US' ? us : gt;
  var tax = m.impuesto || {};
  var methods = Array.isArray(m.metodosPago) ? m.metodosPago : (active === 'US' ? ['Cash','Card','Bank transfer','Credit'] : ['Efectivo','Tarjeta','Transferencia','Credito']);
  var choices = active === 'US' ? ['Cash','Card','Bank transfer','Credit'] : ['Efectivo','Tarjeta','Transferencia','Credito'];
  return card('Mercados independientes — Guatemala y Estados Unidos',
    '<p class="text-sm text-slate-600 mb-4">Configura moneda, idioma, zona horaria, impuestos y métodos de pago por mercado. Guatemala queda como mercado principal por defecto.</p>' +
    '<div class="mb-4"><label class="text-[11px] uppercase text-slate-400 font-semibold">Editar mercado</label><select id="cfg-market-active" onchange="cfgCambiarMercado(this.value)" class="w-full mt-1 p-3 border rounded-2xl text-sm bg-white"><option value="GT"' + (active === 'GT' ? ' selected' : '') + '>Guatemala · principal</option><option value="US"' + (active === 'US' ? ' selected' : '') + '>Estados Unidos · secundario</option></select></div>' +
    check('Mercado habilitado', 'cfg-market-enabled', m.activo !== false) +
    field('País', 'cfg-market-country', m.pais || (active === 'US' ? 'Estados Unidos' : 'Guatemala')) +
    '<div class="grid grid-cols-2 gap-3">' + field('Moneda (símbolo)', 'cfg-market-symbol', m.moneda || (active === 'US' ? '$' : 'Q')) + field('Código ISO', 'cfg-market-code', m.monedaCodigo || (active === 'US' ? 'USD' : 'GTQ')) + '</div>' +
    '<div class="grid grid-cols-2 gap-3">' + field('Idioma', 'cfg-market-language', m.idioma || (active === 'US' ? 'en' : 'es')) + field('Locale', 'cfg-market-locale', m.locale || (active === 'US' ? 'en-US' : 'es-GT')) + '</div>' +
    '<div class="grid grid-cols-2 gap-3">' + field('Formato de fecha', 'cfg-market-date', m.formatoFecha || (active === 'US' ? 'MM/DD/YYYY' : 'DD/MM/YYYY')) + field('Zona horaria IANA', 'cfg-market-timezone', m.zonaHoraria || (active === 'US' ? 'America/New_York' : 'America/Guatemala')) + '</div>' +
    '<div class="border-t border-slate-100 pt-4 mt-2"><h3 class="font-bold text-slate-800 mb-2">Impuestos del mercado</h3>' +
    field('Nombre del impuesto', 'cfg-market-tax-name', tax.nombre || (active === 'US' ? 'Sales tax' : 'IVA')) +
    field('Tasa (%)', 'cfg-market-tax-rate', tax.porcentaje != null ? tax.porcentaje : (active === 'US' ? 0 : 12), 'number') +
    check('Precio incluye impuesto', 'cfg-market-tax-included', tax.incluido === true) +
    '<p class="text-xs text-amber-700 bg-amber-50 rounded-xl p-3">Estados Unidos: el Sales Tax depende del estado, condado y ciudad. La tasa 0% es solo un valor inicial; no representa una tasa fiscal universal ni calcula impuestos locales.</p></div>' +
    '<div class="border-t border-slate-100 pt-4 mt-3"><h3 class="font-bold text-slate-800 mb-2">Métodos de pago permitidos</h3>' +
    choices.map(function(x,i){return check(x,'cfg-market-pay-'+i,methods.indexOf(x)>=0)}).join('') + '</div>' +
    '<p class="text-xs text-slate-500 mt-3">Cambiar el mercado activo actualiza los valores heredados para compatibilidad. La separación de precios por producto, impuestos locales de EE. UU. y reportes por mercado requiere integrar los módulos operativos antes de usarlo para transacciones reales.</p>'
  );
}
window.cfgCambiarMercado = function (id) {
  if (id !== 'GT' && id !== 'US') return;
  AGROMAX_CONFIG_DRAFT = leerFormConfig();
  AGROMAX_CONFIG_DRAFT.mercadoActivo = id;
  cfgTab('mercados');
};

function formImpuestos(c){return card('Impuestos y precios',field('Nombre del impuesto','cfg-tax-name',c.impuestoNombre||'IVA')+field('Porcentaje (%)','cfg-tax-rate',c.impuestoPorcentaje!=null?c.impuestoPorcentaje:12,'number')+check('Los precios publicados ya incluyen el impuesto','cfg-tax-included',c.impuestoIncluido!==false)+'<p class="text-xs text-slate-500">Configurable por mercado. No altera automáticamente los cálculos del POS ni del catálogo.</p>')}
function formComercial(c){var m=['Efectivo','Tarjeta','Transferencia','Credito'],a=Array.isArray(c.metodosPago)?c.metodosPago:m;return card('Reglas comerciales',check('Permitir descuentos','cfg-discounts',c.permitirDescuentos!==false)+field('Descuento máximo (%)','cfg-discount-max',c.descuentoMaximo!=null?c.descuentoMaximo:10,'number')+check('Permitir ventas al crédito','cfg-credit',c.permitirCredito!==false)+field('Compra mínima','cfg-min-order',c.compraMinima!=null?c.compraMinima:0,'number')+'<div class="mt-3"><label class="text-[11px] uppercase text-slate-400 font-semibold">Métodos de pago</label>'+m.map(function(x,i){return check(x,'cfg-pay-'+i,a.indexOf(x)>=0)}).join('')+'</div><p class="text-xs text-slate-500">Son preferencias guardadas; POS y catálogo deben validarlas para imponerlas.</p>')}
function formRolesUI(cfg) {
  var roles = cfg.rolesUI || defaultConfig().rolesUI;
  var html = '<p class="text-sm text-slate-500 mb-4">Densidad y KPIs visibles según el rol del usuario.</p>';
  Object.keys(roles).forEach(function (r) {
    var info = (window.AGROMAX_ROLES && window.AGROMAX_ROLES[r]) || { label: r };
    var ru = roles[r] || {};
    html += '<div class="border border-slate-100 rounded-2xl p-4 mb-3">' +
      '<div class="font-semibold mb-2">' + info.label + ' <span class="text-xs text-slate-400">(' + r + ')</span></div>' +
      '<div class="grid grid-cols-2 gap-2">' +
      '<div><label class="text-[10px] uppercase text-slate-400">Densidad UI</label>' +
      '<select id="role-den-' + r + '" class="w-full p-2 border rounded-xl text-sm bg-white">' +
      '<option value="compacta"' + (ru.densidad === 'compacta' ? ' selected' : '') + '>Compacta</option>' +
      '<option value="normal"' + (ru.densidad !== 'compacta' ? ' selected' : '') + '>Normal</option>' +
      '<option value="amplia"' + (ru.densidad === 'amplia' ? ' selected' : '') + '>Amplia</option></select></div>' +
      '<div class="flex items-end pb-1">' +
      '<label class="flex items-center gap-2 text-sm"><input type="checkbox" id="role-kpi-' + r + '" ' +
      (ru.mostrarKPIs !== false ? 'checked' : '') + '> Mostrar KPIs</label></div></div></div>';
  });
  return card('Preferencias por rol', html);
}

function formSistema(cfg) {
  var masterDefault = [
    'PROMPT MÁSTER VISUAL — AGROMAX (index + admin)',
    '',
    'Marca: verdes #16a34a / #15803d / #14532d, superficie #f8fafc, radios 1–1.25rem.',
    'INDEX: buscador focus verde, hero gradiente, filas snap, cards con sombra, modal detalle Amazon-style, tabbar blur.',
    'ADMIN: sidebar con color configurable, cards con sombra, inputs focus verde, dark mode, toasts.',
    'REGLA: cambios en módulos (*-modulos.js / agro-theme.js); no romper Firebase, Stripe ni WhatsApp.'
  ].join('\n');
  var promptVal = (cfg.promptMaster && String(cfg.promptMaster).trim()) ? cfg.promptMaster : masterDefault;

  return card('Prompt máster del sistema',
    '<p class="text-sm text-slate-500 mb-2">Guía visual y de producto para AGROMAX. Se guarda en la config de empresa.</p>' +
    area('Prompt máster', 'cfg-prompt-master', promptVal, 10) +
    '<div class="flex flex-wrap gap-2 mt-2">' +
    '<button type="button" onclick="copiarPromptMaster()" class="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50"><i class="fas fa-copy mr-1"></i> Copiar</button>' +
    '<button type="button" onclick="restaurarPromptMaster()" class="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50"><i class="fas fa-undo mr-1"></i> Restaurar default</button>' +
    '</div>'
  ) + card('Caché y mantenimiento',
    '<p class="text-sm text-slate-600 mb-3">Limpia datos locales del navegador (preferencias temporales, carrito, vistas recientes). No borra productos ni pedidos en Firebase.</p>' +
    '<div class="flex flex-wrap gap-2">' +
    '<button type="button" onclick="limpiarCacheAgromax()" class="px-4 py-3 rounded-2xl text-sm font-bold bg-amber-500 hover:bg-amber-600 text-white"><i class="fas fa-broom mr-1"></i> Limpiar caché local</button>' +
    '<button type="button" onclick="limpiarCacheAgromax(true)" class="px-4 py-3 rounded-2xl text-sm font-semibold border border-red-200 text-red-600 bg-white hover:bg-red-50"><i class="fas fa-trash-alt mr-1"></i> Limpiar + recargar</button>' +
    '</div>' +
    '<p id="cfg-cache-msg" class="text-xs text-slate-400 mt-3"></p>'
  );
}

window.copiarPromptMaster = function () {
  var ta = document.getElementById('cfg-prompt-master');
  if (!ta) return;
  var t = ta.value || '';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(t).then(function () {
      if (typeof adminToast === 'function') adminToast('Prompt copiado', 'ok');
    });
  } else {
    ta.select();
    document.execCommand('copy');
    if (typeof adminToast === 'function') adminToast('Prompt copiado', 'ok');
  }
};

window.restaurarPromptMaster = function () {
  var ta = document.getElementById('cfg-prompt-master');
  if (!ta) return;
  ta.value = [
    'PROMPT MÁSTER VISUAL — AGROMAX (index + admin)',
    '',
    'Marca: verdes #16a34a / #15803d / #14532d, superficie #f8fafc, radios 1–1.25rem.',
    'INDEX: buscador focus verde, hero gradiente, filas snap, cards con sombra, modal detalle Amazon-style, tabbar blur.',
    'ADMIN: sidebar con color configurable, cards con sombra, inputs focus verde, dark mode, toasts.',
    'REGLA: cambios en módulos (*-modulos.js / agro-theme.js); no romper Firebase, Stripe ni WhatsApp.'
  ].join('\n');
  if (typeof adminToast === 'function') adminToast('Prompt restaurado (guarda para persistir)', 'info');
};

window.limpiarCacheAgromax = async function (reload) {
  var keys = [];
  try {
    for (var i = localStorage.length - 1; i >= 0; i--) {
      var k = localStorage.key(i);
      if (!k) continue;
      if (/^(agromax|agro)[:_-]/i.test(k)) {
        keys.push(k);
        localStorage.removeItem(k);
      }
    }
  } catch (e) {}
  try { for (var j = sessionStorage.length - 1; j >= 0; j--) { var sk = sessionStorage.key(j); if (sk && /^(agromax|agro)[:_-]/i.test(sk)) sessionStorage.removeItem(sk); } } catch (e2) {}
  try {
    if (window.caches && caches.keys) {
      var names = await caches.keys();
      await Promise.all(names.filter(function (n) { return /^(agromax|agro)[:_-]/i.test(n); }).map(function (n) { return caches.delete(n); }));
    }
  } catch (e3) {}
  var msg = document.getElementById('cfg-cache-msg');
  var text = 'Caché limpia. Claves locales eliminadas: ' + (keys.length ? keys.join(', ') : 'ninguna específica') + '.';
  if (msg) msg.textContent = text;
  if (typeof adminToast === 'function') adminToast('Caché local limpiada', 'ok');
  if (reload) {
    setTimeout(function () { location.reload(); }, 600);
  }
};

function leerFormConfig() {
  var prev = window.AGROMAX_CONFIG || defaultConfig();
  var rolesUI = prev.rolesUI || defaultConfig().rolesUI;
  Object.keys(rolesUI).forEach(function (r) {
    var den = document.getElementById('role-den-' + r);
    var kpi = document.getElementById('role-kpi-' + r);
    if (den) rolesUI[r] = rolesUI[r] || {};
    if (den) rolesUI[r].densidad = den.value;
    if (kpi) rolesUI[r].mostrarKPIs = kpi.checked;
  });

  function val(id, fallback) {
    var el = document.getElementById(id);
    return el ? el.value : fallback;
  }
  function chk(id, fallback) {
    var el = document.getElementById(id);
    return el ? el.checked : fallback;
  }

  return Object.assign({}, prev, {
    nombreComercial: val('cfg-nombre', prev.nombreComercial),
    razonSocial: val('cfg-razon', prev.razonSocial),
    nit: val('cfg-nit', prev.nit),
    direccion: val('cfg-dir', prev.direccion),
    telefono: val('cfg-tel', prev.telefono),
    whatsapp: val('cfg-wa', prev.whatsapp),
    email: val('cfg-email', prev.email),
    logoUrl: val('cfg-logo', prev.logoUrl),
    colorPrimario: val('cfg-color1', prev.colorPrimario),
    colorAcento: val('cfg-color2', prev.colorAcento),
    colorSidebar: val('cfg-sidebar', prev.colorSidebar || '#14532d'),
    promptMaster: val('cfg-prompt-master', prev.promptMaster || ''),
    temaAdmin: val('cfg-tema', prev.temaAdmin),
    mostrarReloj: chk('cfg-reloj', prev.mostrarReloj),
    mostrarBadgePedidos: chk('cfg-badge', prev.mostrarBadgePedidos),
    pieTicket: val('cfg-pie', prev.pieTicket),
    mensajeTicket: val('cfg-msg-ticket', prev.mensajeTicket),
    serieFactura: val('cfg-serie', prev.serieFactura),
    moneda: val('cfg-moneda', prev.moneda),
    decimales: parseInt(val('cfg-dec', prev.decimales), 10) || 2,
    exigirTurnoCaja: chk('cfg-turno', prev.exigirTurnoCaja),
    sonidoCaja: chk('cfg-sonido', prev.sonidoCaja),
    catalogoWhatsApp: val('cfg-cat-wa', prev.catalogoWhatsApp),
    catalogoMensaje: val('cfg-cat-msg', prev.catalogoMensaje),
    catalogoEnvio: val('cfg-cat-envio', prev.catalogoEnvio),
    stockMinimoGlobal: parseFloat(val('cfg-stock-min', prev.stockMinimoGlobal)) || 5,
    diasAlertaVence: parseInt(val('cfg-dias-vence', prev.diasAlertaVence), 10) || 30,
    zonaHoraria: val('cfg-tz', prev.zonaHoraria),
    pais: val('cfg-pais',prev.pais||'Guatemala'), idioma: val('cfg-idioma',prev.idioma||'es'), formatoFecha: val('cfg-fecha',prev.formatoFecha||'DD/MM/YYYY'), separadorDecimal: val('cfg-sep-dec',prev.separadorDecimal||'.'), separadorMiles: val('cfg-sep-miles',prev.separadorMiles||','),
    mercadoActivo: (function(){ var a=val('cfg-market-active',prev.mercadoActivo||'GT'); var markets=JSON.parse(JSON.stringify(prev.mercados||defaultConfig().mercados)); var old=markets[a]||{}; var pay=['Efectivo','Tarjeta','Transferencia','Credito']; var payUS=['Cash','Card','Bank transfer','Credit']; var choices=a==='US'?payUS:pay; markets[a]=Object.assign({},old,{activo:chk('cfg-market-enabled',old.activo!==false),pais:val('cfg-market-country',old.pais||(a==='US'?'Estados Unidos':'Guatemala')),moneda:val('cfg-market-symbol',old.moneda||(a==='US'?' val('cfg-tax-name',prev.impuestoNombre||'IVA'), impuestoPorcentaje: parseFloat(val('cfg-tax-rate',prev.impuestoPorcentaje!=null?prev.impuestoPorcentaje:12)), impuestoIncluido: chk('cfg-tax-included',prev.impuestoIncluido!==false), permitirDescuentos: chk('cfg-discounts',prev.permitirDescuentos!==false), descuentoMaximo: parseFloat(val('cfg-discount-max',prev.descuentoMaximo!=null?prev.descuentoMaximo:10)), permitirCredito: chk('cfg-credit',prev.permitirCredito!==false), compraMinima: parseFloat(val('cfg-min-order',prev.compraMinima!=null?prev.compraMinima:0)), metodosPago: ['Efectivo','Tarjeta','Transferencia','Credito'].filter(function(m,i){var e=document.getElementById('cfg-pay-'+i);return e?e.checked:(Array.isArray(prev.metodosPago)?prev.metodosPago.indexOf(m)>=0:true)}),
    rolesUI: rolesUI,
    actualizado: new Date(),
    actualizadoPor: (window.usuarioActual && window.usuarioActual.nombre) || ''
  });
}

window.guardarTodaConfig = async function () {
  AGROMAX_CONFIG_DRAFT = leerFormConfig(); var data = AGROMAX_CONFIG_DRAFT;
  if (!Number.isFinite(data.impuestoPorcentaje)||data.impuestoPorcentaje<0||data.impuestoPorcentaje>100||!Number.isFinite(data.descuentoMaximo)||data.descuentoMaximo<0||data.descuentoMaximo>100||!Number.isFinite(data.compraMinima)||data.compraMinima<0){alert('Revisa los porcentajes (0–100) y la compra mínima.');return;}
  if(!data.metodosPago.length){alert('Selecciona al menos un método de pago.');return;}
  try {
    await db.collection('config').doc('empresa').set(data, { merge: true });
    window.AGROMAX_CONFIG = data;
    AGROMAX_CONFIG_DRAFT = JSON.parse(JSON.stringify(data));
    aplicarTemaConfig();
    if (typeof logAuditoria === 'function') logAuditoria('config_guardar', 'empresa');
    if (typeof adminToast === 'function') adminToast('Configuración guardada', 'ok');
    else alert('Configuración guardada');
  } catch (e) {
    alert(e.message + '\n\nAgrega regla: match /config/{doc} { allow read, write: if request.auth != null; }');
  }
};

window.exportarConfig = function () {
  var data = window.AGROMAX_CONFIG || defaultConfig();
  var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'agromax-config.json';
  a.click();
};

(function () {
  var prev = window.mostrarSeccion;
  window.mostrarSeccion = function (s) {
    if (s === 'config' || s === 'configuracion') return mostrarConfiguracion();
    if (typeof prev === 'function') return prev(s);
  };

  var prevPanel = window.mostrarPanelPrincipal;
  if (typeof prevPanel === 'function') {
    window.mostrarPanelPrincipal = function () {
      var r = prevPanel.apply(this, arguments);
      setTimeout(function () { if (typeof cargarConfigGlobal === 'function') cargarConfigGlobal(); }, 300);
      return r;
    };
  }
})();
, monedaCodigo: 'USD', idioma: 'en', locale: 'en-US', formatoFecha: 'MM/DD/YYYY', zonaHoraria: 'America/New_York', impuesto: { nombre: 'Sales tax', porcentaje: 0, incluido: false, modelo: 'sales_tax_local' }, metodosPago: ['Cash', 'Card', 'Bank transfer', 'Credit'] }
    },
    impuestoNombre: 'IVA', impuestoPorcentaje: 12, impuestoIncluido: true,
    permitirDescuentos: true, descuentoMaximo: 10, permitirCredito: true, compraMinima: 0,
    metodosPago: ['Efectivo', 'Tarjeta', 'Transferencia', 'Credito'],
    exigirTurnoCaja: true,
    sonidoCaja: true,
    catalogoWhatsApp: '',
    catalogoMensaje: 'Hola, quiero información de mi pedido',
    catalogoEnvio: 'Entrega a coordinar',
    stockMinimoGlobal: 5,
    diasAlertaVence: 30,
    zonaHoraria: 'America/Guatemala',
    temaAdmin: 'claro',
    mostrarReloj: true,
    mostrarBadgePedidos: true,
    rolesUI: {
      admin: { densidad: 'normal', mostrarKPIs: true },
      supervisor: { densidad: 'normal', mostrarKPIs: true },
      cajero: { densidad: 'compacta', mostrarKPIs: false },
      bodega: { densidad: 'normal', mostrarKPIs: false },
      vendedor: { densidad: 'normal', mostrarKPIs: true }
    }
  };
}

function aplicarTemaConfig() {
  var cfg = window.AGROMAX_CONFIG || defaultConfig();
  try {
    var primary = cfg.colorPrimario || '#15803d';
    var accent = cfg.colorAcento || '#16a34a';
    var sidebar = cfg.colorSidebar || '#14532d';
    document.documentElement.style.setProperty('--agro-primary', primary);
    document.documentElement.style.setProperty('--agro-accent', accent);
    document.documentElement.style.setProperty('--agro-sidebar', sidebar);
    if (cfg.temaAdmin === 'oscuro') {
      document.body.classList.add('agro-dark');
    } else {
      document.body.classList.remove('agro-dark');
    }
    var sb = document.getElementById('admin-sidebar');
    if (!sb) {
      var shell = document.querySelector('#app .flex.h-screen > div:first-child');
      if (shell) {
        shell.id = 'admin-sidebar';
        sb = shell;
      }
    }
    if (sb) {
      sb.style.background = 'linear-gradient(180deg, ' + sidebar + ' 0%, ' + primary + ' 160%)';
      sb.style.color = '#e2e8f0';
      sb.style.borderRight = '1px solid rgba(255,255,255,0.08)';
      var head = sb.querySelector('.border-b, .p-6');
      if (head) {
        head.style.background = 'transparent';
        head.style.borderColor = 'rgba(255,255,255,0.1)';
        head.style.color = '#fff';
      }
      sb.querySelectorAll('nav a').forEach(function (a) {
        if (a.className.indexOf('text-red') >= 0) return;
        a.style.color = 'rgba(255,255,255,0.85)';
        a.onmouseenter = function () { this.style.background = 'rgba(255,255,255,0.1)'; };
        a.onmouseleave = function () { this.style.background = 'transparent'; };
      });
    }
    try { localStorage.setItem('agro_color_sidebar', sidebar); } catch (e2) {}
  } catch (e) {}
}

window.mostrarConfiguracion = async function () {
  if (!tienePermiso('*') && !tienePermiso('config') && !(window.usuarioActual && window.usuarioActual.role === 'admin')) {
    alert('Solo administradores pueden editar la configuración');
    return;
  }

  var c = document.getElementById('main-content');
  c.innerHTML =
    '<div class="mb-4">' +
    '<h1 class="text-2xl md:text-3xl font-bold text-slate-900">Configuración</h1>' +
    '<p class="text-sm text-slate-500">Empresa, tickets, caja, catálogo y preferencias visuales</p></div>' +
    '<div class="flex flex-wrap gap-1.5 mb-4" id="cfg-tabs">' +
    tabCfg('empresa', 'Empresa') +
    tabCfg('visual', 'Visual') +
    tabCfg('ticket', 'Tickets') +
    tabCfg('caja', 'Caja') +
    tabCfg('catalogo', 'Catálogo') +
    tabCfg('alertas', 'Alertas') +
    tabCfg('regional', 'Regional') + tabCfg('impuestos', 'Impuestos') + tabCfg('comercial', 'Reglas comerciales') +
    tabCfg('roles', 'Por rol') +
    tabCfg('sistema', 'Sistema') +
    '</div>' +
    '<div id="cfg-body" class="max-w-2xl"></div>' +
    '<div class="mt-4 flex flex-wrap gap-2">' +
    '<button type="button" onclick="guardarTodaConfig()" class="bg-green-600 text-white px-5 py-3 rounded-2xl font-bold text-sm shadow-sm hover:bg-green-700">' +
    '<i class="fas fa-save mr-1"></i> Guardar todo</button>' +
    '<button type="button" onclick="exportarConfig()" class="border border-slate-200 bg-white px-4 py-3 rounded-2xl text-sm font-semibold">Exportar JSON</button>' +
    '</div>';

  await cargarConfigGlobal();
  AGROMAX_CONFIG_DRAFT = JSON.parse(JSON.stringify(window.AGROMAX_CONFIG || defaultConfig()));
  AGROMAX_CONFIG_TAB = 'empresa'; cfgTab('empresa');
};

function tabCfg(id, label) {
  return '<button type="button" data-cfgtab="' + id + '" onclick="cfgTab(\'' + id + '\')" ' +
    'class="cfgtab px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border bg-white text-slate-600 border-slate-200">' + label + '</button>';
}

window.cfgTab = function (id) {
  if (AGROMAX_CONFIG_DRAFT && AGROMAX_CONFIG_TAB) AGROMAX_CONFIG_DRAFT = leerFormConfig();
  AGROMAX_CONFIG_TAB = id;
  document.querySelectorAll('.cfgtab').forEach(function (b) {
    var on = b.getAttribute('data-cfgtab') === id;
    b.className = 'cfgtab px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border ' +
      (on ? 'bg-green-600 text-white border-green-600' : 'bg-white text-slate-600 border-slate-200');
  });
  var cfg = AGROMAX_CONFIG_DRAFT || window.AGROMAX_CONFIG || defaultConfig();
  var body = document.getElementById('cfg-body');
  if (id === 'empresa') body.innerHTML = formEmpresa(cfg);
  else if (id === 'visual') body.innerHTML = formVisual(cfg);
  else if (id === 'ticket') body.innerHTML = formTicket(cfg);
  else if (id === 'caja') body.innerHTML = formCaja(cfg);
  else if (id === 'catalogo') body.innerHTML = formCatalogo(cfg);
  else if (id === 'alertas') body.innerHTML = formAlertas(cfg);
  else if (id === 'regional') body.innerHTML = formRegional(cfg);
  else if (id === 'impuestos') body.innerHTML = formImpuestos(cfg);
  else if (id === 'comercial') body.innerHTML = formComercial(cfg);
  else if (id === 'roles') body.innerHTML = formRolesUI(cfg);
  else if (id === 'sistema') body.innerHTML = formSistema(cfg);
};

function field(label, id, value, type, placeholder) {
  type = type || 'text';
  return '<div class="mb-3">' +
    '<label class="text-[11px] uppercase tracking-wide text-slate-400 font-semibold">' + label + '</label>' +
    '<input id="' + id + '" type="' + type + '" value="' + esc(value) + '" placeholder="' + (placeholder || '') + '" ' +
    'class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm bg-white focus:ring-2 focus:ring-green-500/30 focus:border-green-500 outline-none">' +
    '</div>';
}

function area(label, id, value, rows) {
  return '<div class="mb-3">' +
    '<label class="text-[11px] uppercase tracking-wide text-slate-400 font-semibold">' + label + '</label>' +
    '<textarea id="' + id + '" rows="' + (rows || 2) + '" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm">' +
    esc(value || '') + '</textarea></div>';
}

function check(label, id, checked) {
  return '<label class="flex items-center gap-2 text-sm mb-3 cursor-pointer">' +
    '<input type="checkbox" id="' + id + '" ' + (checked ? 'checked' : '') + ' class="w-4 h-4 rounded text-green-600">' +
    '<span>' + label + '</span></label>';
}

function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/\"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&#39;'); }

function card(title, html) {
  return '<div class="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 mb-4">' +
    '<h2 class="font-bold text-slate-900 mb-4 text-lg">' + title + '</h2>' + html + '</div>';
}

function formEmpresa(cfg) {
  return card('Datos de la empresa',
    field('Nombre comercial', 'cfg-nombre', cfg.nombreComercial) +
    field('Razón social', 'cfg-razon', cfg.razonSocial) +
    field('NIT', 'cfg-nit', cfg.nit) +
    field('Dirección', 'cfg-dir', cfg.direccion) +
    field('Teléfono', 'cfg-tel', cfg.telefono) +
    field('WhatsApp (número con código país)', 'cfg-wa', cfg.whatsapp, 'text', '502xxxxxxxx') +
    field('Email', 'cfg-email', cfg.email, 'email') +
    field('URL del logo (opcional)', 'cfg-logo', cfg.logoUrl, 'url', 'https://...')
  );
}

function formVisual(cfg) {
  var sb = cfg.colorSidebar || '#14532d';
  var presets = [
    { n: 'Verde AGROMAX', c: '#14532d' },
    { n: 'Verde bosque', c: '#166534' },
    { n: 'Esmeralda', c: '#064e3b' },
    { n: 'Slate oscuro', c: '#0f172a' },
    { n: 'Azul noche', c: '#1e3a5f' },
    { n: 'Café tierra', c: '#44403c' }
  ];
  var presetHtml = '<div class="mb-3"><label class="text-[11px] uppercase text-slate-400 font-semibold">Presets pestaña izquierda</label>' +
    '<div class="flex flex-wrap gap-2 mt-2">' +
    presets.map(function (p) {
      return '<button type="button" onclick="document.getElementById(\'cfg-sidebar\').value=\'' + p.c + '\';aplicarPreviewSidebar(\'' + p.c + '\')" ' +
        'class="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50" title="' + p.c + '">' +
        '<span class="inline-block w-3 h-3 rounded-full mr-1.5 align-middle" style="background:' + p.c + '"></span>' + p.n + '</button>';
    }).join('') + '</div></div>';

  return card('Aspecto visual del panel',
    field('Color primario', 'cfg-color1', cfg.colorPrimario || '#15803d', 'color') +
    field('Color acento', 'cfg-color2', cfg.colorAcento || '#16a34a', 'color') +
    field('Color pestaña izquierda (sidebar)', 'cfg-sidebar', sb, 'color') +
    presetHtml +
    '<div class="mb-3"><label class="text-[11px] uppercase text-slate-400 font-semibold">Tema del admin</label>' +
    '<select id="cfg-tema" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm bg-white">' +
    '<option value="claro"' + (cfg.temaAdmin !== 'oscuro' ? ' selected' : '') + '>Claro (profesional)</option>' +
    '<option value="oscuro"' + (cfg.temaAdmin === 'oscuro' ? ' selected' : '') + '>Oscuro</option></select></div>' +
    check('Mostrar reloj en el header', 'cfg-reloj', cfg.mostrarReloj !== false) +
    check('Badge de pedidos nuevos', 'cfg-badge', cfg.mostrarBadgePedidos !== false) +
    '<p class="text-xs text-slate-400 mt-2">Los colores se aplican al guardar. Puedes previsualizar el sidebar con los presets.</p>'
  );
}

window.aplicarPreviewSidebar = function (hex) {
  var sb = document.getElementById('admin-sidebar') || document.querySelector('#app .flex.h-screen > div:first-child');
  if (!sb) return;
  var primary = (document.getElementById('cfg-color1') || {}).value || '#15803d';
  sb.style.background = 'linear-gradient(180deg, ' + hex + ' 0%, ' + primary + ' 160%)';
  sb.style.color = '#e2e8f0';
};

function formTicket(cfg) {
  return card('Tickets e impresión',
    field('Pie del ticket (ej. Caja Mostrador)', 'cfg-pie', cfg.pieTicket) +
    area('Mensaje de agradecimiento', 'cfg-msg-ticket', cfg.mensajeTicket, 2) +
    field('Serie de documento', 'cfg-serie', cfg.serieFactura || 'A') +
    field('Símbolo de moneda', 'cfg-moneda', cfg.moneda || 'Q') +
    field('Decimales', 'cfg-dec', cfg.decimales != null ? cfg.decimales : 2, 'number')
  );
}

function formCaja(cfg) {
  return card('Módulo de caja (POS)',
    check('Exigir apertura de turno antes de vender', 'cfg-turno', cfg.exigirTurnoCaja !== false) +
    check('Sonidos al cobrar / éxito', 'cfg-sonido', cfg.sonidoCaja !== false) +
    '<p class="text-xs text-slate-400">Estas opciones las puede leer el módulo de caja en el próximo arranque.</p>'
  );
}

function formCatalogo(cfg) {
  return card('Catálogo web / pedidos',
    field('WhatsApp catálogo', 'cfg-cat-wa', cfg.catalogoWhatsApp || cfg.whatsapp, 'text', '502xxxxxxxx') +
    area('Mensaje predeterminado WhatsApp', 'cfg-cat-msg', cfg.catalogoMensaje, 2) +
    area('Texto de envío / entrega', 'cfg-cat-envio', cfg.catalogoEnvio, 2)
  );
}

function formAlertas(cfg) {
  return card('Alertas operativas',
    field('Stock mínimo global (aviso)', 'cfg-stock-min', cfg.stockMinimoGlobal != null ? cfg.stockMinimoGlobal : 5, 'number') +
    field('Días para alertar vencimiento de lotes', 'cfg-dias-vence', cfg.diasAlertaVence != null ? cfg.diasAlertaVence : 30, 'number') +
    field('Zona horaria', 'cfg-tz', cfg.zonaHoraria || 'America/Guatemala')
  );
}

function formRegional(c){return card('Configuración regional',
'<div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="text-[11px] uppercase text-slate-400 font-semibold">País / mercado</label><select id="cfg-pais" class="w-full mt-1 p-3 border rounded-2xl text-sm bg-white"><option'+(c.pais==='Guatemala'?' selected':'')+'>Guatemala</option><option'+(c.pais==='Estados Unidos'?' selected':'')+'>Estados Unidos</option><option'+(c.pais==='Otro'?' selected':'')+'>Otro</option></select></div><div><label class="text-[11px] uppercase text-slate-400 font-semibold">Idioma</label><select id="cfg-idioma" class="w-full mt-1 p-3 border rounded-2xl text-sm bg-white"><option value="es"'+(c.idioma!=='en'?' selected':'')+'>Español</option><option value="en"'+(c.idioma==='en'?' selected':'')+'>English</option></select></div></div>'+
'<div class="mt-3"><label class="text-[11px] uppercase text-slate-400 font-semibold">Formato de fecha</label><select id="cfg-fecha" class="w-full mt-1 p-3 border rounded-2xl text-sm bg-white"><option value="DD/MM/YYYY"'+(c.formatoFecha!=='MM/DD/YYYY'?' selected':'')+'>DD/MM/YYYY</option><option value="MM/DD/YYYY"'+(c.formatoFecha==='MM/DD/YYYY'?' selected':'')+'>MM/DD/YYYY</option></select></div>'+
field('Separador decimal','cfg-sep-dec',c.separadorDecimal||'.')+field('Separador de miles','cfg-sep-miles',c.separadorMiles||',')+field('Zona horaria IANA','cfg-tz',c.zonaHoraria||'America/Guatemala')+
'<p class="text-xs text-slate-500">Preferencias guardadas; los módulos deben leerlas para aplicarlas a reportes y ventas.</p>')}
function formImpuestos(c){return card('Impuestos y precios',field('Nombre del impuesto','cfg-tax-name',c.impuestoNombre||'IVA')+field('Porcentaje (%)','cfg-tax-rate',c.impuestoPorcentaje!=null?c.impuestoPorcentaje:12,'number')+check('Los precios publicados ya incluyen el impuesto','cfg-tax-included',c.impuestoIncluido!==false)+'<p class="text-xs text-slate-500">Configurable por mercado. No altera automáticamente los cálculos del POS ni del catálogo.</p>')}
function formComercial(c){var m=['Efectivo','Tarjeta','Transferencia','Credito'],a=Array.isArray(c.metodosPago)?c.metodosPago:m;return card('Reglas comerciales',check('Permitir descuentos','cfg-discounts',c.permitirDescuentos!==false)+field('Descuento máximo (%)','cfg-discount-max',c.descuentoMaximo!=null?c.descuentoMaximo:10,'number')+check('Permitir ventas al crédito','cfg-credit',c.permitirCredito!==false)+field('Compra mínima','cfg-min-order',c.compraMinima!=null?c.compraMinima:0,'number')+'<div class="mt-3"><label class="text-[11px] uppercase text-slate-400 font-semibold">Métodos de pago</label>'+m.map(function(x,i){return check(x,'cfg-pay-'+i,a.indexOf(x)>=0)}).join('')+'</div><p class="text-xs text-slate-500">Son preferencias guardadas; POS y catálogo deben validarlas para imponerlas.</p>')}
function formRolesUI(cfg) {
  var roles = cfg.rolesUI || defaultConfig().rolesUI;
  var html = '<p class="text-sm text-slate-500 mb-4">Densidad y KPIs visibles según el rol del usuario.</p>';
  Object.keys(roles).forEach(function (r) {
    var info = (window.AGROMAX_ROLES && window.AGROMAX_ROLES[r]) || { label: r };
    var ru = roles[r] || {};
    html += '<div class="border border-slate-100 rounded-2xl p-4 mb-3">' +
      '<div class="font-semibold mb-2">' + info.label + ' <span class="text-xs text-slate-400">(' + r + ')</span></div>' +
      '<div class="grid grid-cols-2 gap-2">' +
      '<div><label class="text-[10px] uppercase text-slate-400">Densidad UI</label>' +
      '<select id="role-den-' + r + '" class="w-full p-2 border rounded-xl text-sm bg-white">' +
      '<option value="compacta"' + (ru.densidad === 'compacta' ? ' selected' : '') + '>Compacta</option>' +
      '<option value="normal"' + (ru.densidad !== 'compacta' ? ' selected' : '') + '>Normal</option>' +
      '<option value="amplia"' + (ru.densidad === 'amplia' ? ' selected' : '') + '>Amplia</option></select></div>' +
      '<div class="flex items-end pb-1">' +
      '<label class="flex items-center gap-2 text-sm"><input type="checkbox" id="role-kpi-' + r + '" ' +
      (ru.mostrarKPIs !== false ? 'checked' : '') + '> Mostrar KPIs</label></div></div></div>';
  });
  return card('Preferencias por rol', html);
}

function formSistema(cfg) {
  var masterDefault = [
    'PROMPT MÁSTER VISUAL — AGROMAX (index + admin)',
    '',
    'Marca: verdes #16a34a / #15803d / #14532d, superficie #f8fafc, radios 1–1.25rem.',
    'INDEX: buscador focus verde, hero gradiente, filas snap, cards con sombra, modal detalle Amazon-style, tabbar blur.',
    'ADMIN: sidebar con color configurable, cards con sombra, inputs focus verde, dark mode, toasts.',
    'REGLA: cambios en módulos (*-modulos.js / agro-theme.js); no romper Firebase, Stripe ni WhatsApp.'
  ].join('\n');
  var promptVal = (cfg.promptMaster && String(cfg.promptMaster).trim()) ? cfg.promptMaster : masterDefault;

  return card('Prompt máster del sistema',
    '<p class="text-sm text-slate-500 mb-2">Guía visual y de producto para AGROMAX. Se guarda en la config de empresa.</p>' +
    area('Prompt máster', 'cfg-prompt-master', promptVal, 10) +
    '<div class="flex flex-wrap gap-2 mt-2">' +
    '<button type="button" onclick="copiarPromptMaster()" class="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50"><i class="fas fa-copy mr-1"></i> Copiar</button>' +
    '<button type="button" onclick="restaurarPromptMaster()" class="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50"><i class="fas fa-undo mr-1"></i> Restaurar default</button>' +
    '</div>'
  ) + card('Caché y mantenimiento',
    '<p class="text-sm text-slate-600 mb-3">Limpia datos locales del navegador (preferencias temporales, carrito, vistas recientes). No borra productos ni pedidos en Firebase.</p>' +
    '<div class="flex flex-wrap gap-2">' +
    '<button type="button" onclick="limpiarCacheAgromax()" class="px-4 py-3 rounded-2xl text-sm font-bold bg-amber-500 hover:bg-amber-600 text-white"><i class="fas fa-broom mr-1"></i> Limpiar caché local</button>' +
    '<button type="button" onclick="limpiarCacheAgromax(true)" class="px-4 py-3 rounded-2xl text-sm font-semibold border border-red-200 text-red-600 bg-white hover:bg-red-50"><i class="fas fa-trash-alt mr-1"></i> Limpiar + recargar</button>' +
    '</div>' +
    '<p id="cfg-cache-msg" class="text-xs text-slate-400 mt-3"></p>'
  );
}

window.copiarPromptMaster = function () {
  var ta = document.getElementById('cfg-prompt-master');
  if (!ta) return;
  var t = ta.value || '';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(t).then(function () {
      if (typeof adminToast === 'function') adminToast('Prompt copiado', 'ok');
    });
  } else {
    ta.select();
    document.execCommand('copy');
    if (typeof adminToast === 'function') adminToast('Prompt copiado', 'ok');
  }
};

window.restaurarPromptMaster = function () {
  var ta = document.getElementById('cfg-prompt-master');
  if (!ta) return;
  ta.value = [
    'PROMPT MÁSTER VISUAL — AGROMAX (index + admin)',
    '',
    'Marca: verdes #16a34a / #15803d / #14532d, superficie #f8fafc, radios 1–1.25rem.',
    'INDEX: buscador focus verde, hero gradiente, filas snap, cards con sombra, modal detalle Amazon-style, tabbar blur.',
    'ADMIN: sidebar con color configurable, cards con sombra, inputs focus verde, dark mode, toasts.',
    'REGLA: cambios en módulos (*-modulos.js / agro-theme.js); no romper Firebase, Stripe ni WhatsApp.'
  ].join('\n');
  if (typeof adminToast === 'function') adminToast('Prompt restaurado (guarda para persistir)', 'info');
};

window.limpiarCacheAgromax = async function (reload) {
  var keys = [];
  try {
    for (var i = localStorage.length - 1; i >= 0; i--) {
      var k = localStorage.key(i);
      if (!k) continue;
      if (/^(agromax|agro)[:_-]/i.test(k)) {
        keys.push(k);
        localStorage.removeItem(k);
      }
    }
  } catch (e) {}
  try { for (var j = sessionStorage.length - 1; j >= 0; j--) { var sk = sessionStorage.key(j); if (sk && /^(agromax|agro)[:_-]/i.test(sk)) sessionStorage.removeItem(sk); } } catch (e2) {}
  try {
    if (window.caches && caches.keys) {
      var names = await caches.keys();
      await Promise.all(names.filter(function (n) { return /^(agromax|agro)[:_-]/i.test(n); }).map(function (n) { return caches.delete(n); }));
    }
  } catch (e3) {}
  var msg = document.getElementById('cfg-cache-msg');
  var text = 'Caché limpia. Claves locales eliminadas: ' + (keys.length ? keys.join(', ') : 'ninguna específica') + '.';
  if (msg) msg.textContent = text;
  if (typeof adminToast === 'function') adminToast('Caché local limpiada', 'ok');
  if (reload) {
    setTimeout(function () { location.reload(); }, 600);
  }
};

function leerFormConfig() {
  var prev = window.AGROMAX_CONFIG || defaultConfig();
  var rolesUI = prev.rolesUI || defaultConfig().rolesUI;
  Object.keys(rolesUI).forEach(function (r) {
    var den = document.getElementById('role-den-' + r);
    var kpi = document.getElementById('role-kpi-' + r);
    if (den) rolesUI[r] = rolesUI[r] || {};
    if (den) rolesUI[r].densidad = den.value;
    if (kpi) rolesUI[r].mostrarKPIs = kpi.checked;
  });

  function val(id, fallback) {
    var el = document.getElementById(id);
    return el ? el.value : fallback;
  }
  function chk(id, fallback) {
    var el = document.getElementById(id);
    return el ? el.checked : fallback;
  }

  return Object.assign({}, prev, {
    nombreComercial: val('cfg-nombre', prev.nombreComercial),
    razonSocial: val('cfg-razon', prev.razonSocial),
    nit: val('cfg-nit', prev.nit),
    direccion: val('cfg-dir', prev.direccion),
    telefono: val('cfg-tel', prev.telefono),
    whatsapp: val('cfg-wa', prev.whatsapp),
    email: val('cfg-email', prev.email),
    logoUrl: val('cfg-logo', prev.logoUrl),
    colorPrimario: val('cfg-color1', prev.colorPrimario),
    colorAcento: val('cfg-color2', prev.colorAcento),
    colorSidebar: val('cfg-sidebar', prev.colorSidebar || '#14532d'),
    promptMaster: val('cfg-prompt-master', prev.promptMaster || ''),
    temaAdmin: val('cfg-tema', prev.temaAdmin),
    mostrarReloj: chk('cfg-reloj', prev.mostrarReloj),
    mostrarBadgePedidos: chk('cfg-badge', prev.mostrarBadgePedidos),
    pieTicket: val('cfg-pie', prev.pieTicket),
    mensajeTicket: val('cfg-msg-ticket', prev.mensajeTicket),
    serieFactura: val('cfg-serie', prev.serieFactura),
    moneda: val('cfg-moneda', prev.moneda),
    decimales: parseInt(val('cfg-dec', prev.decimales), 10) || 2,
    exigirTurnoCaja: chk('cfg-turno', prev.exigirTurnoCaja),
    sonidoCaja: chk('cfg-sonido', prev.sonidoCaja),
    catalogoWhatsApp: val('cfg-cat-wa', prev.catalogoWhatsApp),
    catalogoMensaje: val('cfg-cat-msg', prev.catalogoMensaje),
    catalogoEnvio: val('cfg-cat-envio', prev.catalogoEnvio),
    stockMinimoGlobal: parseFloat(val('cfg-stock-min', prev.stockMinimoGlobal)) || 5,
    diasAlertaVence: parseInt(val('cfg-dias-vence', prev.diasAlertaVence), 10) || 30,
    zonaHoraria: val('cfg-tz', prev.zonaHoraria),
    pais: val('cfg-pais',prev.pais||'Guatemala'), idioma: val('cfg-idioma',prev.idioma||'es'), formatoFecha: val('cfg-fecha',prev.formatoFecha||'DD/MM/YYYY'), separadorDecimal: val('cfg-sep-dec',prev.separadorDecimal||'.'), separadorMiles: val('cfg-sep-miles',prev.separadorMiles||','),
    impuestoNombre: val('cfg-tax-name',prev.impuestoNombre||'IVA'), impuestoPorcentaje: parseFloat(val('cfg-tax-rate',prev.impuestoPorcentaje!=null?prev.impuestoPorcentaje:12)), impuestoIncluido: chk('cfg-tax-included',prev.impuestoIncluido!==false), permitirDescuentos: chk('cfg-discounts',prev.permitirDescuentos!==false), descuentoMaximo: parseFloat(val('cfg-discount-max',prev.descuentoMaximo!=null?prev.descuentoMaximo:10)), permitirCredito: chk('cfg-credit',prev.permitirCredito!==false), compraMinima: parseFloat(val('cfg-min-order',prev.compraMinima!=null?prev.compraMinima:0)), metodosPago: ['Efectivo','Tarjeta','Transferencia','Credito'].filter(function(m,i){var e=document.getElementById('cfg-pay-'+i);return e?e.checked:(Array.isArray(prev.metodosPago)?prev.metodosPago.indexOf(m)>=0:true)}),
    rolesUI: rolesUI,
    actualizado: new Date(),
    actualizadoPor: (window.usuarioActual && window.usuarioActual.nombre) || ''
  });
}

window.guardarTodaConfig = async function () {
  AGROMAX_CONFIG_DRAFT = leerFormConfig(); var data = AGROMAX_CONFIG_DRAFT;
  if (!Number.isFinite(data.impuestoPorcentaje)||data.impuestoPorcentaje<0||data.impuestoPorcentaje>100||!Number.isFinite(data.descuentoMaximo)||data.descuentoMaximo<0||data.descuentoMaximo>100||!Number.isFinite(data.compraMinima)||data.compraMinima<0){alert('Revisa los porcentajes (0–100) y la compra mínima.');return;}
  if(!data.metodosPago.length){alert('Selecciona al menos un método de pago.');return;}
  try {
    await db.collection('config').doc('empresa').set(data, { merge: true });
    window.AGROMAX_CONFIG = data;
    AGROMAX_CONFIG_DRAFT = JSON.parse(JSON.stringify(data));
    aplicarTemaConfig();
    if (typeof logAuditoria === 'function') logAuditoria('config_guardar', 'empresa');
    if (typeof adminToast === 'function') adminToast('Configuración guardada', 'ok');
    else alert('Configuración guardada');
  } catch (e) {
    alert(e.message + '\n\nAgrega regla: match /config/{doc} { allow read, write: if request.auth != null; }');
  }
};

window.exportarConfig = function () {
  var data = window.AGROMAX_CONFIG || defaultConfig();
  var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'agromax-config.json';
  a.click();
};

(function () {
  var prev = window.mostrarSeccion;
  window.mostrarSeccion = function (s) {
    if (s === 'config' || s === 'configuracion') return mostrarConfiguracion();
    if (typeof prev === 'function') return prev(s);
  };

  var prevPanel = window.mostrarPanelPrincipal;
  if (typeof prevPanel === 'function') {
    window.mostrarPanelPrincipal = function () {
      var r = prevPanel.apply(this, arguments);
      setTimeout(function () { if (typeof cargarConfigGlobal === 'function') cargarConfigGlobal(); }, 300);
      return r;
    };
  }
})();
:'Q')),monedaCodigo:val('cfg-market-code',old.monedaCodigo||(a==='US'?'USD':'GTQ')),idioma:val('cfg-market-language',old.idioma||(a==='US'?'en':'es')),locale:val('cfg-market-locale',old.locale||(a==='US'?'en-US':'es-GT')),formatoFecha:val('cfg-market-date',old.formatoFecha||(a==='US'?'MM/DD/YYYY':'DD/MM/YYYY')),zonaHoraria:val('cfg-market-timezone',old.zonaHoraria||(a==='US'?'America/New_York':'America/Guatemala')),impuesto:{nombre:val('cfg-market-tax-name',(old.impuesto||{}).nombre||(a==='US'?'Sales tax':'IVA')),porcentaje:parseFloat(val('cfg-market-tax-rate',(old.impuesto||{}).porcentaje!=null?(old.impuesto||{}).porcentaje:(a==='US'?0:12))),incluido:chk('cfg-market-tax-included',(old.impuesto||{}).incluido===true),modelo:a==='US'?'sales_tax_local':'vat'},metodosPago:choices.filter(function(x,i){var e=document.getElementById('cfg-market-pay-'+i);return e?e.checked:(Array.isArray(old.metodosPago)?old.metodosPago.indexOf(x)>=0:true);})}); return a; })(),
    mercados: (function(){ var markets=JSON.parse(JSON.stringify(prev.mercados||defaultConfig().mercados)); var a=val('cfg-market-active',prev.mercadoActivo||'GT'); var old=markets[a]||{}; var choices=a==='US'?['Cash','Card','Bank transfer','Credit']:['Efectivo','Tarjeta','Transferencia','Credito']; markets[a]=Object.assign({},old,{activo:chk('cfg-market-enabled',old.activo!==false),pais:val('cfg-market-country',old.pais||(a==='US'?'Estados Unidos':'Guatemala')),moneda:val('cfg-market-symbol',old.moneda||(a==='US'?' val('cfg-tax-name',prev.impuestoNombre||'IVA'), impuestoPorcentaje: parseFloat(val('cfg-tax-rate',prev.impuestoPorcentaje!=null?prev.impuestoPorcentaje:12)), impuestoIncluido: chk('cfg-tax-included',prev.impuestoIncluido!==false), permitirDescuentos: chk('cfg-discounts',prev.permitirDescuentos!==false), descuentoMaximo: parseFloat(val('cfg-discount-max',prev.descuentoMaximo!=null?prev.descuentoMaximo:10)), permitirCredito: chk('cfg-credit',prev.permitirCredito!==false), compraMinima: parseFloat(val('cfg-min-order',prev.compraMinima!=null?prev.compraMinima:0)), metodosPago: ['Efectivo','Tarjeta','Transferencia','Credito'].filter(function(m,i){var e=document.getElementById('cfg-pay-'+i);return e?e.checked:(Array.isArray(prev.metodosPago)?prev.metodosPago.indexOf(m)>=0:true)}),
    rolesUI: rolesUI,
    actualizado: new Date(),
    actualizadoPor: (window.usuarioActual && window.usuarioActual.nombre) || ''
  });
}

window.guardarTodaConfig = async function () {
  AGROMAX_CONFIG_DRAFT = leerFormConfig(); var data = AGROMAX_CONFIG_DRAFT;
  if (!Number.isFinite(data.impuestoPorcentaje)||data.impuestoPorcentaje<0||data.impuestoPorcentaje>100||!Number.isFinite(data.descuentoMaximo)||data.descuentoMaximo<0||data.descuentoMaximo>100||!Number.isFinite(data.compraMinima)||data.compraMinima<0){alert('Revisa los porcentajes (0–100) y la compra mínima.');return;}
  if(!data.metodosPago.length){alert('Selecciona al menos un método de pago.');return;}
  try {
    await db.collection('config').doc('empresa').set(data, { merge: true });
    window.AGROMAX_CONFIG = data;
    AGROMAX_CONFIG_DRAFT = JSON.parse(JSON.stringify(data));
    aplicarTemaConfig();
    if (typeof logAuditoria === 'function') logAuditoria('config_guardar', 'empresa');
    if (typeof adminToast === 'function') adminToast('Configuración guardada', 'ok');
    else alert('Configuración guardada');
  } catch (e) {
    alert(e.message + '\n\nAgrega regla: match /config/{doc} { allow read, write: if request.auth != null; }');
  }
};

window.exportarConfig = function () {
  var data = window.AGROMAX_CONFIG || defaultConfig();
  var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'agromax-config.json';
  a.click();
};

(function () {
  var prev = window.mostrarSeccion;
  window.mostrarSeccion = function (s) {
    if (s === 'config' || s === 'configuracion') return mostrarConfiguracion();
    if (typeof prev === 'function') return prev(s);
  };

  var prevPanel = window.mostrarPanelPrincipal;
  if (typeof prevPanel === 'function') {
    window.mostrarPanelPrincipal = function () {
      var r = prevPanel.apply(this, arguments);
      setTimeout(function () { if (typeof cargarConfigGlobal === 'function') cargarConfigGlobal(); }, 300);
      return r;
    };
  }
})();
, monedaCodigo: 'USD', idioma: 'en', locale: 'en-US', formatoFecha: 'MM/DD/YYYY', zonaHoraria: 'America/New_York', impuesto: { nombre: 'Sales tax', porcentaje: 0, incluido: false, modelo: 'sales_tax_local' }, metodosPago: ['Cash', 'Card', 'Bank transfer', 'Credit'] }
    },
    impuestoNombre: 'IVA', impuestoPorcentaje: 12, impuestoIncluido: true,
    permitirDescuentos: true, descuentoMaximo: 10, permitirCredito: true, compraMinima: 0,
    metodosPago: ['Efectivo', 'Tarjeta', 'Transferencia', 'Credito'],
    exigirTurnoCaja: true,
    sonidoCaja: true,
    catalogoWhatsApp: '',
    catalogoMensaje: 'Hola, quiero información de mi pedido',
    catalogoEnvio: 'Entrega a coordinar',
    stockMinimoGlobal: 5,
    diasAlertaVence: 30,
    zonaHoraria: 'America/Guatemala',
    temaAdmin: 'claro',
    mostrarReloj: true,
    mostrarBadgePedidos: true,
    rolesUI: {
      admin: { densidad: 'normal', mostrarKPIs: true },
      supervisor: { densidad: 'normal', mostrarKPIs: true },
      cajero: { densidad: 'compacta', mostrarKPIs: false },
      bodega: { densidad: 'normal', mostrarKPIs: false },
      vendedor: { densidad: 'normal', mostrarKPIs: true }
    }
  };
}

function aplicarTemaConfig() {
  var cfg = window.AGROMAX_CONFIG || defaultConfig();
  try {
    var primary = cfg.colorPrimario || '#15803d';
    var accent = cfg.colorAcento || '#16a34a';
    var sidebar = cfg.colorSidebar || '#14532d';
    document.documentElement.style.setProperty('--agro-primary', primary);
    document.documentElement.style.setProperty('--agro-accent', accent);
    document.documentElement.style.setProperty('--agro-sidebar', sidebar);
    if (cfg.temaAdmin === 'oscuro') {
      document.body.classList.add('agro-dark');
    } else {
      document.body.classList.remove('agro-dark');
    }
    var sb = document.getElementById('admin-sidebar');
    if (!sb) {
      var shell = document.querySelector('#app .flex.h-screen > div:first-child');
      if (shell) {
        shell.id = 'admin-sidebar';
        sb = shell;
      }
    }
    if (sb) {
      sb.style.background = 'linear-gradient(180deg, ' + sidebar + ' 0%, ' + primary + ' 160%)';
      sb.style.color = '#e2e8f0';
      sb.style.borderRight = '1px solid rgba(255,255,255,0.08)';
      var head = sb.querySelector('.border-b, .p-6');
      if (head) {
        head.style.background = 'transparent';
        head.style.borderColor = 'rgba(255,255,255,0.1)';
        head.style.color = '#fff';
      }
      sb.querySelectorAll('nav a').forEach(function (a) {
        if (a.className.indexOf('text-red') >= 0) return;
        a.style.color = 'rgba(255,255,255,0.85)';
        a.onmouseenter = function () { this.style.background = 'rgba(255,255,255,0.1)'; };
        a.onmouseleave = function () { this.style.background = 'transparent'; };
      });
    }
    try { localStorage.setItem('agro_color_sidebar', sidebar); } catch (e2) {}
  } catch (e) {}
}

window.mostrarConfiguracion = async function () {
  if (!tienePermiso('*') && !tienePermiso('config') && !(window.usuarioActual && window.usuarioActual.role === 'admin')) {
    alert('Solo administradores pueden editar la configuración');
    return;
  }

  var c = document.getElementById('main-content');
  c.innerHTML =
    '<div class="mb-4">' +
    '<h1 class="text-2xl md:text-3xl font-bold text-slate-900">Configuración</h1>' +
    '<p class="text-sm text-slate-500">Empresa, tickets, caja, catálogo y preferencias visuales</p></div>' +
    '<div class="flex flex-wrap gap-1.5 mb-4" id="cfg-tabs">' +
    tabCfg('empresa', 'Empresa') +
    tabCfg('visual', 'Visual') +
    tabCfg('ticket', 'Tickets') +
    tabCfg('caja', 'Caja') +
    tabCfg('catalogo', 'Catálogo') +
    tabCfg('alertas', 'Alertas') +
    tabCfg('regional', 'Regional') + tabCfg('impuestos', 'Impuestos') + tabCfg('comercial', 'Reglas comerciales') +
    tabCfg('roles', 'Por rol') +
    tabCfg('sistema', 'Sistema') +
    '</div>' +
    '<div id="cfg-body" class="max-w-2xl"></div>' +
    '<div class="mt-4 flex flex-wrap gap-2">' +
    '<button type="button" onclick="guardarTodaConfig()" class="bg-green-600 text-white px-5 py-3 rounded-2xl font-bold text-sm shadow-sm hover:bg-green-700">' +
    '<i class="fas fa-save mr-1"></i> Guardar todo</button>' +
    '<button type="button" onclick="exportarConfig()" class="border border-slate-200 bg-white px-4 py-3 rounded-2xl text-sm font-semibold">Exportar JSON</button>' +
    '</div>';

  await cargarConfigGlobal();
  AGROMAX_CONFIG_DRAFT = JSON.parse(JSON.stringify(window.AGROMAX_CONFIG || defaultConfig()));
  AGROMAX_CONFIG_TAB = 'empresa'; cfgTab('empresa');
};

function tabCfg(id, label) {
  return '<button type="button" data-cfgtab="' + id + '" onclick="cfgTab(\'' + id + '\')" ' +
    'class="cfgtab px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border bg-white text-slate-600 border-slate-200">' + label + '</button>';
}

window.cfgTab = function (id) {
  if (AGROMAX_CONFIG_DRAFT && AGROMAX_CONFIG_TAB) AGROMAX_CONFIG_DRAFT = leerFormConfig();
  AGROMAX_CONFIG_TAB = id;
  document.querySelectorAll('.cfgtab').forEach(function (b) {
    var on = b.getAttribute('data-cfgtab') === id;
    b.className = 'cfgtab px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border ' +
      (on ? 'bg-green-600 text-white border-green-600' : 'bg-white text-slate-600 border-slate-200');
  });
  var cfg = AGROMAX_CONFIG_DRAFT || window.AGROMAX_CONFIG || defaultConfig();
  var body = document.getElementById('cfg-body');
  if (id === 'empresa') body.innerHTML = formEmpresa(cfg);
  else if (id === 'visual') body.innerHTML = formVisual(cfg);
  else if (id === 'ticket') body.innerHTML = formTicket(cfg);
  else if (id === 'caja') body.innerHTML = formCaja(cfg);
  else if (id === 'catalogo') body.innerHTML = formCatalogo(cfg);
  else if (id === 'alertas') body.innerHTML = formAlertas(cfg);
  else if (id === 'regional') body.innerHTML = formRegional(cfg);
  else if (id === 'impuestos') body.innerHTML = formImpuestos(cfg);
  else if (id === 'comercial') body.innerHTML = formComercial(cfg);
  else if (id === 'roles') body.innerHTML = formRolesUI(cfg);
  else if (id === 'sistema') body.innerHTML = formSistema(cfg);
};

function field(label, id, value, type, placeholder) {
  type = type || 'text';
  return '<div class="mb-3">' +
    '<label class="text-[11px] uppercase tracking-wide text-slate-400 font-semibold">' + label + '</label>' +
    '<input id="' + id + '" type="' + type + '" value="' + esc(value) + '" placeholder="' + (placeholder || '') + '" ' +
    'class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm bg-white focus:ring-2 focus:ring-green-500/30 focus:border-green-500 outline-none">' +
    '</div>';
}

function area(label, id, value, rows) {
  return '<div class="mb-3">' +
    '<label class="text-[11px] uppercase tracking-wide text-slate-400 font-semibold">' + label + '</label>' +
    '<textarea id="' + id + '" rows="' + (rows || 2) + '" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm">' +
    esc(value || '') + '</textarea></div>';
}

function check(label, id, checked) {
  return '<label class="flex items-center gap-2 text-sm mb-3 cursor-pointer">' +
    '<input type="checkbox" id="' + id + '" ' + (checked ? 'checked' : '') + ' class="w-4 h-4 rounded text-green-600">' +
    '<span>' + label + '</span></label>';
}

function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/\"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&#39;'); }

function card(title, html) {
  return '<div class="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 mb-4">' +
    '<h2 class="font-bold text-slate-900 mb-4 text-lg">' + title + '</h2>' + html + '</div>';
}

function formEmpresa(cfg) {
  return card('Datos de la empresa',
    field('Nombre comercial', 'cfg-nombre', cfg.nombreComercial) +
    field('Razón social', 'cfg-razon', cfg.razonSocial) +
    field('NIT', 'cfg-nit', cfg.nit) +
    field('Dirección', 'cfg-dir', cfg.direccion) +
    field('Teléfono', 'cfg-tel', cfg.telefono) +
    field('WhatsApp (número con código país)', 'cfg-wa', cfg.whatsapp, 'text', '502xxxxxxxx') +
    field('Email', 'cfg-email', cfg.email, 'email') +
    field('URL del logo (opcional)', 'cfg-logo', cfg.logoUrl, 'url', 'https://...')
  );
}

function formVisual(cfg) {
  var sb = cfg.colorSidebar || '#14532d';
  var presets = [
    { n: 'Verde AGROMAX', c: '#14532d' },
    { n: 'Verde bosque', c: '#166534' },
    { n: 'Esmeralda', c: '#064e3b' },
    { n: 'Slate oscuro', c: '#0f172a' },
    { n: 'Azul noche', c: '#1e3a5f' },
    { n: 'Café tierra', c: '#44403c' }
  ];
  var presetHtml = '<div class="mb-3"><label class="text-[11px] uppercase text-slate-400 font-semibold">Presets pestaña izquierda</label>' +
    '<div class="flex flex-wrap gap-2 mt-2">' +
    presets.map(function (p) {
      return '<button type="button" onclick="document.getElementById(\'cfg-sidebar\').value=\'' + p.c + '\';aplicarPreviewSidebar(\'' + p.c + '\')" ' +
        'class="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50" title="' + p.c + '">' +
        '<span class="inline-block w-3 h-3 rounded-full mr-1.5 align-middle" style="background:' + p.c + '"></span>' + p.n + '</button>';
    }).join('') + '</div></div>';

  return card('Aspecto visual del panel',
    field('Color primario', 'cfg-color1', cfg.colorPrimario || '#15803d', 'color') +
    field('Color acento', 'cfg-color2', cfg.colorAcento || '#16a34a', 'color') +
    field('Color pestaña izquierda (sidebar)', 'cfg-sidebar', sb, 'color') +
    presetHtml +
    '<div class="mb-3"><label class="text-[11px] uppercase text-slate-400 font-semibold">Tema del admin</label>' +
    '<select id="cfg-tema" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm bg-white">' +
    '<option value="claro"' + (cfg.temaAdmin !== 'oscuro' ? ' selected' : '') + '>Claro (profesional)</option>' +
    '<option value="oscuro"' + (cfg.temaAdmin === 'oscuro' ? ' selected' : '') + '>Oscuro</option></select></div>' +
    check('Mostrar reloj en el header', 'cfg-reloj', cfg.mostrarReloj !== false) +
    check('Badge de pedidos nuevos', 'cfg-badge', cfg.mostrarBadgePedidos !== false) +
    '<p class="text-xs text-slate-400 mt-2">Los colores se aplican al guardar. Puedes previsualizar el sidebar con los presets.</p>'
  );
}

window.aplicarPreviewSidebar = function (hex) {
  var sb = document.getElementById('admin-sidebar') || document.querySelector('#app .flex.h-screen > div:first-child');
  if (!sb) return;
  var primary = (document.getElementById('cfg-color1') || {}).value || '#15803d';
  sb.style.background = 'linear-gradient(180deg, ' + hex + ' 0%, ' + primary + ' 160%)';
  sb.style.color = '#e2e8f0';
};

function formTicket(cfg) {
  return card('Tickets e impresión',
    field('Pie del ticket (ej. Caja Mostrador)', 'cfg-pie', cfg.pieTicket) +
    area('Mensaje de agradecimiento', 'cfg-msg-ticket', cfg.mensajeTicket, 2) +
    field('Serie de documento', 'cfg-serie', cfg.serieFactura || 'A') +
    field('Símbolo de moneda', 'cfg-moneda', cfg.moneda || 'Q') +
    field('Decimales', 'cfg-dec', cfg.decimales != null ? cfg.decimales : 2, 'number')
  );
}

function formCaja(cfg) {
  return card('Módulo de caja (POS)',
    check('Exigir apertura de turno antes de vender', 'cfg-turno', cfg.exigirTurnoCaja !== false) +
    check('Sonidos al cobrar / éxito', 'cfg-sonido', cfg.sonidoCaja !== false) +
    '<p class="text-xs text-slate-400">Estas opciones las puede leer el módulo de caja en el próximo arranque.</p>'
  );
}

function formCatalogo(cfg) {
  return card('Catálogo web / pedidos',
    field('WhatsApp catálogo', 'cfg-cat-wa', cfg.catalogoWhatsApp || cfg.whatsapp, 'text', '502xxxxxxxx') +
    area('Mensaje predeterminado WhatsApp', 'cfg-cat-msg', cfg.catalogoMensaje, 2) +
    area('Texto de envío / entrega', 'cfg-cat-envio', cfg.catalogoEnvio, 2)
  );
}

function formAlertas(cfg) {
  return card('Alertas operativas',
    field('Stock mínimo global (aviso)', 'cfg-stock-min', cfg.stockMinimoGlobal != null ? cfg.stockMinimoGlobal : 5, 'number') +
    field('Días para alertar vencimiento de lotes', 'cfg-dias-vence', cfg.diasAlertaVence != null ? cfg.diasAlertaVence : 30, 'number') +
    field('Zona horaria', 'cfg-tz', cfg.zonaHoraria || 'America/Guatemala')
  );
}

function formRegional(c){return card('Configuración regional',
'<div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="text-[11px] uppercase text-slate-400 font-semibold">País / mercado</label><select id="cfg-pais" class="w-full mt-1 p-3 border rounded-2xl text-sm bg-white"><option'+(c.pais==='Guatemala'?' selected':'')+'>Guatemala</option><option'+(c.pais==='Estados Unidos'?' selected':'')+'>Estados Unidos</option><option'+(c.pais==='Otro'?' selected':'')+'>Otro</option></select></div><div><label class="text-[11px] uppercase text-slate-400 font-semibold">Idioma</label><select id="cfg-idioma" class="w-full mt-1 p-3 border rounded-2xl text-sm bg-white"><option value="es"'+(c.idioma!=='en'?' selected':'')+'>Español</option><option value="en"'+(c.idioma==='en'?' selected':'')+'>English</option></select></div></div>'+
'<div class="mt-3"><label class="text-[11px] uppercase text-slate-400 font-semibold">Formato de fecha</label><select id="cfg-fecha" class="w-full mt-1 p-3 border rounded-2xl text-sm bg-white"><option value="DD/MM/YYYY"'+(c.formatoFecha!=='MM/DD/YYYY'?' selected':'')+'>DD/MM/YYYY</option><option value="MM/DD/YYYY"'+(c.formatoFecha==='MM/DD/YYYY'?' selected':'')+'>MM/DD/YYYY</option></select></div>'+
field('Separador decimal','cfg-sep-dec',c.separadorDecimal||'.')+field('Separador de miles','cfg-sep-miles',c.separadorMiles||',')+field('Zona horaria IANA','cfg-tz',c.zonaHoraria||'America/Guatemala')+
'<p class="text-xs text-slate-500">Preferencias guardadas; los módulos deben leerlas para aplicarlas a reportes y ventas.</p>')}
function formImpuestos(c){return card('Impuestos y precios',field('Nombre del impuesto','cfg-tax-name',c.impuestoNombre||'IVA')+field('Porcentaje (%)','cfg-tax-rate',c.impuestoPorcentaje!=null?c.impuestoPorcentaje:12,'number')+check('Los precios publicados ya incluyen el impuesto','cfg-tax-included',c.impuestoIncluido!==false)+'<p class="text-xs text-slate-500">Configurable por mercado. No altera automáticamente los cálculos del POS ni del catálogo.</p>')}
function formComercial(c){var m=['Efectivo','Tarjeta','Transferencia','Credito'],a=Array.isArray(c.metodosPago)?c.metodosPago:m;return card('Reglas comerciales',check('Permitir descuentos','cfg-discounts',c.permitirDescuentos!==false)+field('Descuento máximo (%)','cfg-discount-max',c.descuentoMaximo!=null?c.descuentoMaximo:10,'number')+check('Permitir ventas al crédito','cfg-credit',c.permitirCredito!==false)+field('Compra mínima','cfg-min-order',c.compraMinima!=null?c.compraMinima:0,'number')+'<div class="mt-3"><label class="text-[11px] uppercase text-slate-400 font-semibold">Métodos de pago</label>'+m.map(function(x,i){return check(x,'cfg-pay-'+i,a.indexOf(x)>=0)}).join('')+'</div><p class="text-xs text-slate-500">Son preferencias guardadas; POS y catálogo deben validarlas para imponerlas.</p>')}
function formRolesUI(cfg) {
  var roles = cfg.rolesUI || defaultConfig().rolesUI;
  var html = '<p class="text-sm text-slate-500 mb-4">Densidad y KPIs visibles según el rol del usuario.</p>';
  Object.keys(roles).forEach(function (r) {
    var info = (window.AGROMAX_ROLES && window.AGROMAX_ROLES[r]) || { label: r };
    var ru = roles[r] || {};
    html += '<div class="border border-slate-100 rounded-2xl p-4 mb-3">' +
      '<div class="font-semibold mb-2">' + info.label + ' <span class="text-xs text-slate-400">(' + r + ')</span></div>' +
      '<div class="grid grid-cols-2 gap-2">' +
      '<div><label class="text-[10px] uppercase text-slate-400">Densidad UI</label>' +
      '<select id="role-den-' + r + '" class="w-full p-2 border rounded-xl text-sm bg-white">' +
      '<option value="compacta"' + (ru.densidad === 'compacta' ? ' selected' : '') + '>Compacta</option>' +
      '<option value="normal"' + (ru.densidad !== 'compacta' ? ' selected' : '') + '>Normal</option>' +
      '<option value="amplia"' + (ru.densidad === 'amplia' ? ' selected' : '') + '>Amplia</option></select></div>' +
      '<div class="flex items-end pb-1">' +
      '<label class="flex items-center gap-2 text-sm"><input type="checkbox" id="role-kpi-' + r + '" ' +
      (ru.mostrarKPIs !== false ? 'checked' : '') + '> Mostrar KPIs</label></div></div></div>';
  });
  return card('Preferencias por rol', html);
}

function formSistema(cfg) {
  var masterDefault = [
    'PROMPT MÁSTER VISUAL — AGROMAX (index + admin)',
    '',
    'Marca: verdes #16a34a / #15803d / #14532d, superficie #f8fafc, radios 1–1.25rem.',
    'INDEX: buscador focus verde, hero gradiente, filas snap, cards con sombra, modal detalle Amazon-style, tabbar blur.',
    'ADMIN: sidebar con color configurable, cards con sombra, inputs focus verde, dark mode, toasts.',
    'REGLA: cambios en módulos (*-modulos.js / agro-theme.js); no romper Firebase, Stripe ni WhatsApp.'
  ].join('\n');
  var promptVal = (cfg.promptMaster && String(cfg.promptMaster).trim()) ? cfg.promptMaster : masterDefault;

  return card('Prompt máster del sistema',
    '<p class="text-sm text-slate-500 mb-2">Guía visual y de producto para AGROMAX. Se guarda en la config de empresa.</p>' +
    area('Prompt máster', 'cfg-prompt-master', promptVal, 10) +
    '<div class="flex flex-wrap gap-2 mt-2">' +
    '<button type="button" onclick="copiarPromptMaster()" class="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50"><i class="fas fa-copy mr-1"></i> Copiar</button>' +
    '<button type="button" onclick="restaurarPromptMaster()" class="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50"><i class="fas fa-undo mr-1"></i> Restaurar default</button>' +
    '</div>'
  ) + card('Caché y mantenimiento',
    '<p class="text-sm text-slate-600 mb-3">Limpia datos locales del navegador (preferencias temporales, carrito, vistas recientes). No borra productos ni pedidos en Firebase.</p>' +
    '<div class="flex flex-wrap gap-2">' +
    '<button type="button" onclick="limpiarCacheAgromax()" class="px-4 py-3 rounded-2xl text-sm font-bold bg-amber-500 hover:bg-amber-600 text-white"><i class="fas fa-broom mr-1"></i> Limpiar caché local</button>' +
    '<button type="button" onclick="limpiarCacheAgromax(true)" class="px-4 py-3 rounded-2xl text-sm font-semibold border border-red-200 text-red-600 bg-white hover:bg-red-50"><i class="fas fa-trash-alt mr-1"></i> Limpiar + recargar</button>' +
    '</div>' +
    '<p id="cfg-cache-msg" class="text-xs text-slate-400 mt-3"></p>'
  );
}

window.copiarPromptMaster = function () {
  var ta = document.getElementById('cfg-prompt-master');
  if (!ta) return;
  var t = ta.value || '';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(t).then(function () {
      if (typeof adminToast === 'function') adminToast('Prompt copiado', 'ok');
    });
  } else {
    ta.select();
    document.execCommand('copy');
    if (typeof adminToast === 'function') adminToast('Prompt copiado', 'ok');
  }
};

window.restaurarPromptMaster = function () {
  var ta = document.getElementById('cfg-prompt-master');
  if (!ta) return;
  ta.value = [
    'PROMPT MÁSTER VISUAL — AGROMAX (index + admin)',
    '',
    'Marca: verdes #16a34a / #15803d / #14532d, superficie #f8fafc, radios 1–1.25rem.',
    'INDEX: buscador focus verde, hero gradiente, filas snap, cards con sombra, modal detalle Amazon-style, tabbar blur.',
    'ADMIN: sidebar con color configurable, cards con sombra, inputs focus verde, dark mode, toasts.',
    'REGLA: cambios en módulos (*-modulos.js / agro-theme.js); no romper Firebase, Stripe ni WhatsApp.'
  ].join('\n');
  if (typeof adminToast === 'function') adminToast('Prompt restaurado (guarda para persistir)', 'info');
};

window.limpiarCacheAgromax = async function (reload) {
  var keys = [];
  try {
    for (var i = localStorage.length - 1; i >= 0; i--) {
      var k = localStorage.key(i);
      if (!k) continue;
      if (/^(agromax|agro)[:_-]/i.test(k)) {
        keys.push(k);
        localStorage.removeItem(k);
      }
    }
  } catch (e) {}
  try { for (var j = sessionStorage.length - 1; j >= 0; j--) { var sk = sessionStorage.key(j); if (sk && /^(agromax|agro)[:_-]/i.test(sk)) sessionStorage.removeItem(sk); } } catch (e2) {}
  try {
    if (window.caches && caches.keys) {
      var names = await caches.keys();
      await Promise.all(names.filter(function (n) { return /^(agromax|agro)[:_-]/i.test(n); }).map(function (n) { return caches.delete(n); }));
    }
  } catch (e3) {}
  var msg = document.getElementById('cfg-cache-msg');
  var text = 'Caché limpia. Claves locales eliminadas: ' + (keys.length ? keys.join(', ') : 'ninguna específica') + '.';
  if (msg) msg.textContent = text;
  if (typeof adminToast === 'function') adminToast('Caché local limpiada', 'ok');
  if (reload) {
    setTimeout(function () { location.reload(); }, 600);
  }
};

function leerFormConfig() {
  var prev = window.AGROMAX_CONFIG || defaultConfig();
  var rolesUI = prev.rolesUI || defaultConfig().rolesUI;
  Object.keys(rolesUI).forEach(function (r) {
    var den = document.getElementById('role-den-' + r);
    var kpi = document.getElementById('role-kpi-' + r);
    if (den) rolesUI[r] = rolesUI[r] || {};
    if (den) rolesUI[r].densidad = den.value;
    if (kpi) rolesUI[r].mostrarKPIs = kpi.checked;
  });

  function val(id, fallback) {
    var el = document.getElementById(id);
    return el ? el.value : fallback;
  }
  function chk(id, fallback) {
    var el = document.getElementById(id);
    return el ? el.checked : fallback;
  }

  return Object.assign({}, prev, {
    nombreComercial: val('cfg-nombre', prev.nombreComercial),
    razonSocial: val('cfg-razon', prev.razonSocial),
    nit: val('cfg-nit', prev.nit),
    direccion: val('cfg-dir', prev.direccion),
    telefono: val('cfg-tel', prev.telefono),
    whatsapp: val('cfg-wa', prev.whatsapp),
    email: val('cfg-email', prev.email),
    logoUrl: val('cfg-logo', prev.logoUrl),
    colorPrimario: val('cfg-color1', prev.colorPrimario),
    colorAcento: val('cfg-color2', prev.colorAcento),
    colorSidebar: val('cfg-sidebar', prev.colorSidebar || '#14532d'),
    promptMaster: val('cfg-prompt-master', prev.promptMaster || ''),
    temaAdmin: val('cfg-tema', prev.temaAdmin),
    mostrarReloj: chk('cfg-reloj', prev.mostrarReloj),
    mostrarBadgePedidos: chk('cfg-badge', prev.mostrarBadgePedidos),
    pieTicket: val('cfg-pie', prev.pieTicket),
    mensajeTicket: val('cfg-msg-ticket', prev.mensajeTicket),
    serieFactura: val('cfg-serie', prev.serieFactura),
    moneda: val('cfg-moneda', prev.moneda),
    decimales: parseInt(val('cfg-dec', prev.decimales), 10) || 2,
    exigirTurnoCaja: chk('cfg-turno', prev.exigirTurnoCaja),
    sonidoCaja: chk('cfg-sonido', prev.sonidoCaja),
    catalogoWhatsApp: val('cfg-cat-wa', prev.catalogoWhatsApp),
    catalogoMensaje: val('cfg-cat-msg', prev.catalogoMensaje),
    catalogoEnvio: val('cfg-cat-envio', prev.catalogoEnvio),
    stockMinimoGlobal: parseFloat(val('cfg-stock-min', prev.stockMinimoGlobal)) || 5,
    diasAlertaVence: parseInt(val('cfg-dias-vence', prev.diasAlertaVence), 10) || 30,
    zonaHoraria: val('cfg-tz', prev.zonaHoraria),
    pais: val('cfg-pais',prev.pais||'Guatemala'), idioma: val('cfg-idioma',prev.idioma||'es'), formatoFecha: val('cfg-fecha',prev.formatoFecha||'DD/MM/YYYY'), separadorDecimal: val('cfg-sep-dec',prev.separadorDecimal||'.'), separadorMiles: val('cfg-sep-miles',prev.separadorMiles||','),
    impuestoNombre: val('cfg-tax-name',prev.impuestoNombre||'IVA'), impuestoPorcentaje: parseFloat(val('cfg-tax-rate',prev.impuestoPorcentaje!=null?prev.impuestoPorcentaje:12)), impuestoIncluido: chk('cfg-tax-included',prev.impuestoIncluido!==false), permitirDescuentos: chk('cfg-discounts',prev.permitirDescuentos!==false), descuentoMaximo: parseFloat(val('cfg-discount-max',prev.descuentoMaximo!=null?prev.descuentoMaximo:10)), permitirCredito: chk('cfg-credit',prev.permitirCredito!==false), compraMinima: parseFloat(val('cfg-min-order',prev.compraMinima!=null?prev.compraMinima:0)), metodosPago: ['Efectivo','Tarjeta','Transferencia','Credito'].filter(function(m,i){var e=document.getElementById('cfg-pay-'+i);return e?e.checked:(Array.isArray(prev.metodosPago)?prev.metodosPago.indexOf(m)>=0:true)}),
    rolesUI: rolesUI,
    actualizado: new Date(),
    actualizadoPor: (window.usuarioActual && window.usuarioActual.nombre) || ''
  });
}

window.guardarTodaConfig = async function () {
  AGROMAX_CONFIG_DRAFT = leerFormConfig(); var data = AGROMAX_CONFIG_DRAFT;
  if (!Number.isFinite(data.impuestoPorcentaje)||data.impuestoPorcentaje<0||data.impuestoPorcentaje>100||!Number.isFinite(data.descuentoMaximo)||data.descuentoMaximo<0||data.descuentoMaximo>100||!Number.isFinite(data.compraMinima)||data.compraMinima<0){alert('Revisa los porcentajes (0–100) y la compra mínima.');return;}
  if(!data.metodosPago.length){alert('Selecciona al menos un método de pago.');return;}
  try {
    await db.collection('config').doc('empresa').set(data, { merge: true });
    window.AGROMAX_CONFIG = data;
    AGROMAX_CONFIG_DRAFT = JSON.parse(JSON.stringify(data));
    aplicarTemaConfig();
    if (typeof logAuditoria === 'function') logAuditoria('config_guardar', 'empresa');
    if (typeof adminToast === 'function') adminToast('Configuración guardada', 'ok');
    else alert('Configuración guardada');
  } catch (e) {
    alert(e.message + '\n\nAgrega regla: match /config/{doc} { allow read, write: if request.auth != null; }');
  }
};

window.exportarConfig = function () {
  var data = window.AGROMAX_CONFIG || defaultConfig();
  var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'agromax-config.json';
  a.click();
};

(function () {
  var prev = window.mostrarSeccion;
  window.mostrarSeccion = function (s) {
    if (s === 'config' || s === 'configuracion') return mostrarConfiguracion();
    if (typeof prev === 'function') return prev(s);
  };

  var prevPanel = window.mostrarPanelPrincipal;
  if (typeof prevPanel === 'function') {
    window.mostrarPanelPrincipal = function () {
      var r = prevPanel.apply(this, arguments);
      setTimeout(function () { if (typeof cargarConfigGlobal === 'function') cargarConfigGlobal(); }, 300);
      return r;
    };
  }
})();
:'Q')),monedaCodigo:val('cfg-market-code',old.monedaCodigo||(a==='US'?'USD':'GTQ')),idioma:val('cfg-market-language',old.idioma||(a==='US'?'en':'es')),locale:val('cfg-market-locale',old.locale||(a==='US'?'en-US':'es-GT')),formatoFecha:val('cfg-market-date',old.formatoFecha||(a==='US'?'MM/DD/YYYY':'DD/MM/YYYY')),zonaHoraria:val('cfg-market-timezone',old.zonaHoraria||(a==='US'?'America/New_York':'America/Guatemala')),impuesto:{nombre:val('cfg-market-tax-name',(old.impuesto||{}).nombre||(a==='US'?'Sales tax':'IVA')),porcentaje:parseFloat(val('cfg-market-tax-rate',(old.impuesto||{}).porcentaje!=null?(old.impuesto||{}).porcentaje:(a==='US'?0:12))),incluido:chk('cfg-market-tax-included',(old.impuesto||{}).incluido===true),modelo:a==='US'?'sales_tax_local':'vat'},metodosPago:choices.filter(function(x,i){var e=document.getElementById('cfg-market-pay-'+i);return e?e.checked:(Array.isArray(old.metodosPago)?old.metodosPago.indexOf(x)>=0:true);})}); return markets; })(),
    impuestoNombre: val('cfg-tax-name',prev.impuestoNombre||'IVA'), impuestoPorcentaje: parseFloat(val('cfg-tax-rate',prev.impuestoPorcentaje!=null?prev.impuestoPorcentaje:12)), impuestoIncluido: chk('cfg-tax-included',prev.impuestoIncluido!==false), permitirDescuentos: chk('cfg-discounts',prev.permitirDescuentos!==false), descuentoMaximo: parseFloat(val('cfg-discount-max',prev.descuentoMaximo!=null?prev.descuentoMaximo:10)), permitirCredito: chk('cfg-credit',prev.permitirCredito!==false), compraMinima: parseFloat(val('cfg-min-order',prev.compraMinima!=null?prev.compraMinima:0)), metodosPago: ['Efectivo','Tarjeta','Transferencia','Credito'].filter(function(m,i){var e=document.getElementById('cfg-pay-'+i);return e?e.checked:(Array.isArray(prev.metodosPago)?prev.metodosPago.indexOf(m)>=0:true)}),
    rolesUI: rolesUI,
    actualizado: new Date(),
    actualizadoPor: (window.usuarioActual && window.usuarioActual.nombre) || ''
  });
}

window.guardarTodaConfig = async function () {
  AGROMAX_CONFIG_DRAFT = leerFormConfig(); var data = AGROMAX_CONFIG_DRAFT;
  if (!Number.isFinite(data.impuestoPorcentaje)||data.impuestoPorcentaje<0||data.impuestoPorcentaje>100||!Number.isFinite(data.descuentoMaximo)||data.descuentoMaximo<0||data.descuentoMaximo>100||!Number.isFinite(data.compraMinima)||data.compraMinima<0){alert('Revisa los porcentajes (0–100) y la compra mínima.');return;}
  if(!data.metodosPago.length){alert('Selecciona al menos un método de pago.');return;}
  try {
    await db.collection('config').doc('empresa').set(data, { merge: true });
    window.AGROMAX_CONFIG = data;
    AGROMAX_CONFIG_DRAFT = JSON.parse(JSON.stringify(data));
    aplicarTemaConfig();
    if (typeof logAuditoria === 'function') logAuditoria('config_guardar', 'empresa');
    if (typeof adminToast === 'function') adminToast('Configuración guardada', 'ok');
    else alert('Configuración guardada');
  } catch (e) {
    alert(e.message + '\n\nAgrega regla: match /config/{doc} { allow read, write: if request.auth != null; }');
  }
};

window.exportarConfig = function () {
  var data = window.AGROMAX_CONFIG || defaultConfig();
  var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'agromax-config.json';
  a.click();
};

(function () {
  var prev = window.mostrarSeccion;
  window.mostrarSeccion = function (s) {
    if (s === 'config' || s === 'configuracion') return mostrarConfiguracion();
    if (typeof prev === 'function') return prev(s);
  };

  var prevPanel = window.mostrarPanelPrincipal;
  if (typeof prevPanel === 'function') {
    window.mostrarPanelPrincipal = function () {
      var r = prevPanel.apply(this, arguments);
      setTimeout(function () { if (typeof cargarConfigGlobal === 'function') cargarConfigGlobal(); }, 300);
      return r;
    };
  }
})();
, monedaCodigo: 'USD', idioma: 'en', locale: 'en-US', formatoFecha: 'MM/DD/YYYY', zonaHoraria: 'America/New_York', impuesto: { nombre: 'Sales tax', porcentaje: 0, incluido: false, modelo: 'sales_tax_local' }, metodosPago: ['Cash', 'Card', 'Bank transfer', 'Credit'] }
    },
    impuestoNombre: 'IVA', impuestoPorcentaje: 12, impuestoIncluido: true,
    permitirDescuentos: true, descuentoMaximo: 10, permitirCredito: true, compraMinima: 0,
    metodosPago: ['Efectivo', 'Tarjeta', 'Transferencia', 'Credito'],
    exigirTurnoCaja: true,
    sonidoCaja: true,
    catalogoWhatsApp: '',
    catalogoMensaje: 'Hola, quiero información de mi pedido',
    catalogoEnvio: 'Entrega a coordinar',
    stockMinimoGlobal: 5,
    diasAlertaVence: 30,
    zonaHoraria: 'America/Guatemala',
    temaAdmin: 'claro',
    mostrarReloj: true,
    mostrarBadgePedidos: true,
    rolesUI: {
      admin: { densidad: 'normal', mostrarKPIs: true },
      supervisor: { densidad: 'normal', mostrarKPIs: true },
      cajero: { densidad: 'compacta', mostrarKPIs: false },
      bodega: { densidad: 'normal', mostrarKPIs: false },
      vendedor: { densidad: 'normal', mostrarKPIs: true }
    }
  };
}

function aplicarTemaConfig() {
  var cfg = window.AGROMAX_CONFIG || defaultConfig();
  try {
    var primary = cfg.colorPrimario || '#15803d';
    var accent = cfg.colorAcento || '#16a34a';
    var sidebar = cfg.colorSidebar || '#14532d';
    document.documentElement.style.setProperty('--agro-primary', primary);
    document.documentElement.style.setProperty('--agro-accent', accent);
    document.documentElement.style.setProperty('--agro-sidebar', sidebar);
    if (cfg.temaAdmin === 'oscuro') {
      document.body.classList.add('agro-dark');
    } else {
      document.body.classList.remove('agro-dark');
    }
    var sb = document.getElementById('admin-sidebar');
    if (!sb) {
      var shell = document.querySelector('#app .flex.h-screen > div:first-child');
      if (shell) {
        shell.id = 'admin-sidebar';
        sb = shell;
      }
    }
    if (sb) {
      sb.style.background = 'linear-gradient(180deg, ' + sidebar + ' 0%, ' + primary + ' 160%)';
      sb.style.color = '#e2e8f0';
      sb.style.borderRight = '1px solid rgba(255,255,255,0.08)';
      var head = sb.querySelector('.border-b, .p-6');
      if (head) {
        head.style.background = 'transparent';
        head.style.borderColor = 'rgba(255,255,255,0.1)';
        head.style.color = '#fff';
      }
      sb.querySelectorAll('nav a').forEach(function (a) {
        if (a.className.indexOf('text-red') >= 0) return;
        a.style.color = 'rgba(255,255,255,0.85)';
        a.onmouseenter = function () { this.style.background = 'rgba(255,255,255,0.1)'; };
        a.onmouseleave = function () { this.style.background = 'transparent'; };
      });
    }
    try { localStorage.setItem('agro_color_sidebar', sidebar); } catch (e2) {}
  } catch (e) {}
}

window.mostrarConfiguracion = async function () {
  if (!tienePermiso('*') && !tienePermiso('config') && !(window.usuarioActual && window.usuarioActual.role === 'admin')) {
    alert('Solo administradores pueden editar la configuración');
    return;
  }

  var c = document.getElementById('main-content');
  c.innerHTML =
    '<div class="mb-4">' +
    '<h1 class="text-2xl md:text-3xl font-bold text-slate-900">Configuración</h1>' +
    '<p class="text-sm text-slate-500">Empresa, tickets, caja, catálogo y preferencias visuales</p></div>' +
    '<div class="flex flex-wrap gap-1.5 mb-4" id="cfg-tabs">' +
    tabCfg('empresa', 'Empresa') +
    tabCfg('visual', 'Visual') +
    tabCfg('ticket', 'Tickets') +
    tabCfg('caja', 'Caja') +
    tabCfg('catalogo', 'Catálogo') +
    tabCfg('alertas', 'Alertas') +
    tabCfg('regional', 'Regional') + tabCfg('impuestos', 'Impuestos') + tabCfg('comercial', 'Reglas comerciales') +
    tabCfg('roles', 'Por rol') +
    tabCfg('sistema', 'Sistema') +
    '</div>' +
    '<div id="cfg-body" class="max-w-2xl"></div>' +
    '<div class="mt-4 flex flex-wrap gap-2">' +
    '<button type="button" onclick="guardarTodaConfig()" class="bg-green-600 text-white px-5 py-3 rounded-2xl font-bold text-sm shadow-sm hover:bg-green-700">' +
    '<i class="fas fa-save mr-1"></i> Guardar todo</button>' +
    '<button type="button" onclick="exportarConfig()" class="border border-slate-200 bg-white px-4 py-3 rounded-2xl text-sm font-semibold">Exportar JSON</button>' +
    '</div>';

  await cargarConfigGlobal();
  AGROMAX_CONFIG_DRAFT = JSON.parse(JSON.stringify(window.AGROMAX_CONFIG || defaultConfig()));
  AGROMAX_CONFIG_TAB = 'empresa'; cfgTab('empresa');
};

function tabCfg(id, label) {
  return '<button type="button" data-cfgtab="' + id + '" onclick="cfgTab(\'' + id + '\')" ' +
    'class="cfgtab px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border bg-white text-slate-600 border-slate-200">' + label + '</button>';
}

window.cfgTab = function (id) {
  if (AGROMAX_CONFIG_DRAFT && AGROMAX_CONFIG_TAB) AGROMAX_CONFIG_DRAFT = leerFormConfig();
  AGROMAX_CONFIG_TAB = id;
  document.querySelectorAll('.cfgtab').forEach(function (b) {
    var on = b.getAttribute('data-cfgtab') === id;
    b.className = 'cfgtab px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border ' +
      (on ? 'bg-green-600 text-white border-green-600' : 'bg-white text-slate-600 border-slate-200');
  });
  var cfg = AGROMAX_CONFIG_DRAFT || window.AGROMAX_CONFIG || defaultConfig();
  var body = document.getElementById('cfg-body');
  if (id === 'empresa') body.innerHTML = formEmpresa(cfg);
  else if (id === 'visual') body.innerHTML = formVisual(cfg);
  else if (id === 'ticket') body.innerHTML = formTicket(cfg);
  else if (id === 'caja') body.innerHTML = formCaja(cfg);
  else if (id === 'catalogo') body.innerHTML = formCatalogo(cfg);
  else if (id === 'alertas') body.innerHTML = formAlertas(cfg);
  else if (id === 'regional') body.innerHTML = formRegional(cfg);
  else if (id === 'impuestos') body.innerHTML = formImpuestos(cfg);
  else if (id === 'comercial') body.innerHTML = formComercial(cfg);
  else if (id === 'roles') body.innerHTML = formRolesUI(cfg);
  else if (id === 'sistema') body.innerHTML = formSistema(cfg);
};

function field(label, id, value, type, placeholder) {
  type = type || 'text';
  return '<div class="mb-3">' +
    '<label class="text-[11px] uppercase tracking-wide text-slate-400 font-semibold">' + label + '</label>' +
    '<input id="' + id + '" type="' + type + '" value="' + esc(value) + '" placeholder="' + (placeholder || '') + '" ' +
    'class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm bg-white focus:ring-2 focus:ring-green-500/30 focus:border-green-500 outline-none">' +
    '</div>';
}

function area(label, id, value, rows) {
  return '<div class="mb-3">' +
    '<label class="text-[11px] uppercase tracking-wide text-slate-400 font-semibold">' + label + '</label>' +
    '<textarea id="' + id + '" rows="' + (rows || 2) + '" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm">' +
    esc(value || '') + '</textarea></div>';
}

function check(label, id, checked) {
  return '<label class="flex items-center gap-2 text-sm mb-3 cursor-pointer">' +
    '<input type="checkbox" id="' + id + '" ' + (checked ? 'checked' : '') + ' class="w-4 h-4 rounded text-green-600">' +
    '<span>' + label + '</span></label>';
}

function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/\"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&#39;'); }

function card(title, html) {
  return '<div class="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 mb-4">' +
    '<h2 class="font-bold text-slate-900 mb-4 text-lg">' + title + '</h2>' + html + '</div>';
}

function formEmpresa(cfg) {
  return card('Datos de la empresa',
    field('Nombre comercial', 'cfg-nombre', cfg.nombreComercial) +
    field('Razón social', 'cfg-razon', cfg.razonSocial) +
    field('NIT', 'cfg-nit', cfg.nit) +
    field('Dirección', 'cfg-dir', cfg.direccion) +
    field('Teléfono', 'cfg-tel', cfg.telefono) +
    field('WhatsApp (número con código país)', 'cfg-wa', cfg.whatsapp, 'text', '502xxxxxxxx') +
    field('Email', 'cfg-email', cfg.email, 'email') +
    field('URL del logo (opcional)', 'cfg-logo', cfg.logoUrl, 'url', 'https://...')
  );
}

function formVisual(cfg) {
  var sb = cfg.colorSidebar || '#14532d';
  var presets = [
    { n: 'Verde AGROMAX', c: '#14532d' },
    { n: 'Verde bosque', c: '#166534' },
    { n: 'Esmeralda', c: '#064e3b' },
    { n: 'Slate oscuro', c: '#0f172a' },
    { n: 'Azul noche', c: '#1e3a5f' },
    { n: 'Café tierra', c: '#44403c' }
  ];
  var presetHtml = '<div class="mb-3"><label class="text-[11px] uppercase text-slate-400 font-semibold">Presets pestaña izquierda</label>' +
    '<div class="flex flex-wrap gap-2 mt-2">' +
    presets.map(function (p) {
      return '<button type="button" onclick="document.getElementById(\'cfg-sidebar\').value=\'' + p.c + '\';aplicarPreviewSidebar(\'' + p.c + '\')" ' +
        'class="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50" title="' + p.c + '">' +
        '<span class="inline-block w-3 h-3 rounded-full mr-1.5 align-middle" style="background:' + p.c + '"></span>' + p.n + '</button>';
    }).join('') + '</div></div>';

  return card('Aspecto visual del panel',
    field('Color primario', 'cfg-color1', cfg.colorPrimario || '#15803d', 'color') +
    field('Color acento', 'cfg-color2', cfg.colorAcento || '#16a34a', 'color') +
    field('Color pestaña izquierda (sidebar)', 'cfg-sidebar', sb, 'color') +
    presetHtml +
    '<div class="mb-3"><label class="text-[11px] uppercase text-slate-400 font-semibold">Tema del admin</label>' +
    '<select id="cfg-tema" class="w-full mt-1 p-3 border border-slate-200 rounded-2xl text-sm bg-white">' +
    '<option value="claro"' + (cfg.temaAdmin !== 'oscuro' ? ' selected' : '') + '>Claro (profesional)</option>' +
    '<option value="oscuro"' + (cfg.temaAdmin === 'oscuro' ? ' selected' : '') + '>Oscuro</option></select></div>' +
    check('Mostrar reloj en el header', 'cfg-reloj', cfg.mostrarReloj !== false) +
    check('Badge de pedidos nuevos', 'cfg-badge', cfg.mostrarBadgePedidos !== false) +
    '<p class="text-xs text-slate-400 mt-2">Los colores se aplican al guardar. Puedes previsualizar el sidebar con los presets.</p>'
  );
}

window.aplicarPreviewSidebar = function (hex) {
  var sb = document.getElementById('admin-sidebar') || document.querySelector('#app .flex.h-screen > div:first-child');
  if (!sb) return;
  var primary = (document.getElementById('cfg-color1') || {}).value || '#15803d';
  sb.style.background = 'linear-gradient(180deg, ' + hex + ' 0%, ' + primary + ' 160%)';
  sb.style.color = '#e2e8f0';
};

function formTicket(cfg) {
  return card('Tickets e impresión',
    field('Pie del ticket (ej. Caja Mostrador)', 'cfg-pie', cfg.pieTicket) +
    area('Mensaje de agradecimiento', 'cfg-msg-ticket', cfg.mensajeTicket, 2) +
    field('Serie de documento', 'cfg-serie', cfg.serieFactura || 'A') +
    field('Símbolo de moneda', 'cfg-moneda', cfg.moneda || 'Q') +
    field('Decimales', 'cfg-dec', cfg.decimales != null ? cfg.decimales : 2, 'number')
  );
}

function formCaja(cfg) {
  return card('Módulo de caja (POS)',
    check('Exigir apertura de turno antes de vender', 'cfg-turno', cfg.exigirTurnoCaja !== false) +
    check('Sonidos al cobrar / éxito', 'cfg-sonido', cfg.sonidoCaja !== false) +
    '<p class="text-xs text-slate-400">Estas opciones las puede leer el módulo de caja en el próximo arranque.</p>'
  );
}

function formCatalogo(cfg) {
  return card('Catálogo web / pedidos',
    field('WhatsApp catálogo', 'cfg-cat-wa', cfg.catalogoWhatsApp || cfg.whatsapp, 'text', '502xxxxxxxx') +
    area('Mensaje predeterminado WhatsApp', 'cfg-cat-msg', cfg.catalogoMensaje, 2) +
    area('Texto de envío / entrega', 'cfg-cat-envio', cfg.catalogoEnvio, 2)
  );
}

function formAlertas(cfg) {
  return card('Alertas operativas',
    field('Stock mínimo global (aviso)', 'cfg-stock-min', cfg.stockMinimoGlobal != null ? cfg.stockMinimoGlobal : 5, 'number') +
    field('Días para alertar vencimiento de lotes', 'cfg-dias-vence', cfg.diasAlertaVence != null ? cfg.diasAlertaVence : 30, 'number') +
    field('Zona horaria', 'cfg-tz', cfg.zonaHoraria || 'America/Guatemala')
  );
}

function formRegional(c){return card('Configuración regional',
'<div class="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label class="text-[11px] uppercase text-slate-400 font-semibold">País / mercado</label><select id="cfg-pais" class="w-full mt-1 p-3 border rounded-2xl text-sm bg-white"><option'+(c.pais==='Guatemala'?' selected':'')+'>Guatemala</option><option'+(c.pais==='Estados Unidos'?' selected':'')+'>Estados Unidos</option><option'+(c.pais==='Otro'?' selected':'')+'>Otro</option></select></div><div><label class="text-[11px] uppercase text-slate-400 font-semibold">Idioma</label><select id="cfg-idioma" class="w-full mt-1 p-3 border rounded-2xl text-sm bg-white"><option value="es"'+(c.idioma!=='en'?' selected':'')+'>Español</option><option value="en"'+(c.idioma==='en'?' selected':'')+'>English</option></select></div></div>'+
'<div class="mt-3"><label class="text-[11px] uppercase text-slate-400 font-semibold">Formato de fecha</label><select id="cfg-fecha" class="w-full mt-1 p-3 border rounded-2xl text-sm bg-white"><option value="DD/MM/YYYY"'+(c.formatoFecha!=='MM/DD/YYYY'?' selected':'')+'>DD/MM/YYYY</option><option value="MM/DD/YYYY"'+(c.formatoFecha==='MM/DD/YYYY'?' selected':'')+'>MM/DD/YYYY</option></select></div>'+
field('Separador decimal','cfg-sep-dec',c.separadorDecimal||'.')+field('Separador de miles','cfg-sep-miles',c.separadorMiles||',')+field('Zona horaria IANA','cfg-tz',c.zonaHoraria||'America/Guatemala')+
'<p class="text-xs text-slate-500">Preferencias guardadas; los módulos deben leerlas para aplicarlas a reportes y ventas.</p>')}
function formImpuestos(c){return card('Impuestos y precios',field('Nombre del impuesto','cfg-tax-name',c.impuestoNombre||'IVA')+field('Porcentaje (%)','cfg-tax-rate',c.impuestoPorcentaje!=null?c.impuestoPorcentaje:12,'number')+check('Los precios publicados ya incluyen el impuesto','cfg-tax-included',c.impuestoIncluido!==false)+'<p class="text-xs text-slate-500">Configurable por mercado. No altera automáticamente los cálculos del POS ni del catálogo.</p>')}
function formComercial(c){var m=['Efectivo','Tarjeta','Transferencia','Credito'],a=Array.isArray(c.metodosPago)?c.metodosPago:m;return card('Reglas comerciales',check('Permitir descuentos','cfg-discounts',c.permitirDescuentos!==false)+field('Descuento máximo (%)','cfg-discount-max',c.descuentoMaximo!=null?c.descuentoMaximo:10,'number')+check('Permitir ventas al crédito','cfg-credit',c.permitirCredito!==false)+field('Compra mínima','cfg-min-order',c.compraMinima!=null?c.compraMinima:0,'number')+'<div class="mt-3"><label class="text-[11px] uppercase text-slate-400 font-semibold">Métodos de pago</label>'+m.map(function(x,i){return check(x,'cfg-pay-'+i,a.indexOf(x)>=0)}).join('')+'</div><p class="text-xs text-slate-500">Son preferencias guardadas; POS y catálogo deben validarlas para imponerlas.</p>')}
function formRolesUI(cfg) {
  var roles = cfg.rolesUI || defaultConfig().rolesUI;
  var html = '<p class="text-sm text-slate-500 mb-4">Densidad y KPIs visibles según el rol del usuario.</p>';
  Object.keys(roles).forEach(function (r) {
    var info = (window.AGROMAX_ROLES && window.AGROMAX_ROLES[r]) || { label: r };
    var ru = roles[r] || {};
    html += '<div class="border border-slate-100 rounded-2xl p-4 mb-3">' +
      '<div class="font-semibold mb-2">' + info.label + ' <span class="text-xs text-slate-400">(' + r + ')</span></div>' +
      '<div class="grid grid-cols-2 gap-2">' +
      '<div><label class="text-[10px] uppercase text-slate-400">Densidad UI</label>' +
      '<select id="role-den-' + r + '" class="w-full p-2 border rounded-xl text-sm bg-white">' +
      '<option value="compacta"' + (ru.densidad === 'compacta' ? ' selected' : '') + '>Compacta</option>' +
      '<option value="normal"' + (ru.densidad !== 'compacta' ? ' selected' : '') + '>Normal</option>' +
      '<option value="amplia"' + (ru.densidad === 'amplia' ? ' selected' : '') + '>Amplia</option></select></div>' +
      '<div class="flex items-end pb-1">' +
      '<label class="flex items-center gap-2 text-sm"><input type="checkbox" id="role-kpi-' + r + '" ' +
      (ru.mostrarKPIs !== false ? 'checked' : '') + '> Mostrar KPIs</label></div></div></div>';
  });
  return card('Preferencias por rol', html);
}

function formSistema(cfg) {
  var masterDefault = [
    'PROMPT MÁSTER VISUAL — AGROMAX (index + admin)',
    '',
    'Marca: verdes #16a34a / #15803d / #14532d, superficie #f8fafc, radios 1–1.25rem.',
    'INDEX: buscador focus verde, hero gradiente, filas snap, cards con sombra, modal detalle Amazon-style, tabbar blur.',
    'ADMIN: sidebar con color configurable, cards con sombra, inputs focus verde, dark mode, toasts.',
    'REGLA: cambios en módulos (*-modulos.js / agro-theme.js); no romper Firebase, Stripe ni WhatsApp.'
  ].join('\n');
  var promptVal = (cfg.promptMaster && String(cfg.promptMaster).trim()) ? cfg.promptMaster : masterDefault;

  return card('Prompt máster del sistema',
    '<p class="text-sm text-slate-500 mb-2">Guía visual y de producto para AGROMAX. Se guarda en la config de empresa.</p>' +
    area('Prompt máster', 'cfg-prompt-master', promptVal, 10) +
    '<div class="flex flex-wrap gap-2 mt-2">' +
    '<button type="button" onclick="copiarPromptMaster()" class="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50"><i class="fas fa-copy mr-1"></i> Copiar</button>' +
    '<button type="button" onclick="restaurarPromptMaster()" class="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50"><i class="fas fa-undo mr-1"></i> Restaurar default</button>' +
    '</div>'
  ) + card('Caché y mantenimiento',
    '<p class="text-sm text-slate-600 mb-3">Limpia datos locales del navegador (preferencias temporales, carrito, vistas recientes). No borra productos ni pedidos en Firebase.</p>' +
    '<div class="flex flex-wrap gap-2">' +
    '<button type="button" onclick="limpiarCacheAgromax()" class="px-4 py-3 rounded-2xl text-sm font-bold bg-amber-500 hover:bg-amber-600 text-white"><i class="fas fa-broom mr-1"></i> Limpiar caché local</button>' +
    '<button type="button" onclick="limpiarCacheAgromax(true)" class="px-4 py-3 rounded-2xl text-sm font-semibold border border-red-200 text-red-600 bg-white hover:bg-red-50"><i class="fas fa-trash-alt mr-1"></i> Limpiar + recargar</button>' +
    '</div>' +
    '<p id="cfg-cache-msg" class="text-xs text-slate-400 mt-3"></p>'
  );
}

window.copiarPromptMaster = function () {
  var ta = document.getElementById('cfg-prompt-master');
  if (!ta) return;
  var t = ta.value || '';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(t).then(function () {
      if (typeof adminToast === 'function') adminToast('Prompt copiado', 'ok');
    });
  } else {
    ta.select();
    document.execCommand('copy');
    if (typeof adminToast === 'function') adminToast('Prompt copiado', 'ok');
  }
};

window.restaurarPromptMaster = function () {
  var ta = document.getElementById('cfg-prompt-master');
  if (!ta) return;
  ta.value = [
    'PROMPT MÁSTER VISUAL — AGROMAX (index + admin)',
    '',
    'Marca: verdes #16a34a / #15803d / #14532d, superficie #f8fafc, radios 1–1.25rem.',
    'INDEX: buscador focus verde, hero gradiente, filas snap, cards con sombra, modal detalle Amazon-style, tabbar blur.',
    'ADMIN: sidebar con color configurable, cards con sombra, inputs focus verde, dark mode, toasts.',
    'REGLA: cambios en módulos (*-modulos.js / agro-theme.js); no romper Firebase, Stripe ni WhatsApp.'
  ].join('\n');
  if (typeof adminToast === 'function') adminToast('Prompt restaurado (guarda para persistir)', 'info');
};

window.limpiarCacheAgromax = async function (reload) {
  var keys = [];
  try {
    for (var i = localStorage.length - 1; i >= 0; i--) {
      var k = localStorage.key(i);
      if (!k) continue;
      if (/^(agromax|agro)[:_-]/i.test(k)) {
        keys.push(k);
        localStorage.removeItem(k);
      }
    }
  } catch (e) {}
  try { for (var j = sessionStorage.length - 1; j >= 0; j--) { var sk = sessionStorage.key(j); if (sk && /^(agromax|agro)[:_-]/i.test(sk)) sessionStorage.removeItem(sk); } } catch (e2) {}
  try {
    if (window.caches && caches.keys) {
      var names = await caches.keys();
      await Promise.all(names.filter(function (n) { return /^(agromax|agro)[:_-]/i.test(n); }).map(function (n) { return caches.delete(n); }));
    }
  } catch (e3) {}
  var msg = document.getElementById('cfg-cache-msg');
  var text = 'Caché limpia. Claves locales eliminadas: ' + (keys.length ? keys.join(', ') : 'ninguna específica') + '.';
  if (msg) msg.textContent = text;
  if (typeof adminToast === 'function') adminToast('Caché local limpiada', 'ok');
  if (reload) {
    setTimeout(function () { location.reload(); }, 600);
  }
};

function leerFormConfig() {
  var prev = window.AGROMAX_CONFIG || defaultConfig();
  var rolesUI = prev.rolesUI || defaultConfig().rolesUI;
  Object.keys(rolesUI).forEach(function (r) {
    var den = document.getElementById('role-den-' + r);
    var kpi = document.getElementById('role-kpi-' + r);
    if (den) rolesUI[r] = rolesUI[r] || {};
    if (den) rolesUI[r].densidad = den.value;
    if (kpi) rolesUI[r].mostrarKPIs = kpi.checked;
  });

  function val(id, fallback) {
    var el = document.getElementById(id);
    return el ? el.value : fallback;
  }
  function chk(id, fallback) {
    var el = document.getElementById(id);
    return el ? el.checked : fallback;
  }

  return Object.assign({}, prev, {
    nombreComercial: val('cfg-nombre', prev.nombreComercial),
    razonSocial: val('cfg-razon', prev.razonSocial),
    nit: val('cfg-nit', prev.nit),
    direccion: val('cfg-dir', prev.direccion),
    telefono: val('cfg-tel', prev.telefono),
    whatsapp: val('cfg-wa', prev.whatsapp),
    email: val('cfg-email', prev.email),
    logoUrl: val('cfg-logo', prev.logoUrl),
    colorPrimario: val('cfg-color1', prev.colorPrimario),
    colorAcento: val('cfg-color2', prev.colorAcento),
    colorSidebar: val('cfg-sidebar', prev.colorSidebar || '#14532d'),
    promptMaster: val('cfg-prompt-master', prev.promptMaster || ''),
    temaAdmin: val('cfg-tema', prev.temaAdmin),
    mostrarReloj: chk('cfg-reloj', prev.mostrarReloj),
    mostrarBadgePedidos: chk('cfg-badge', prev.mostrarBadgePedidos),
    pieTicket: val('cfg-pie', prev.pieTicket),
    mensajeTicket: val('cfg-msg-ticket', prev.mensajeTicket),
    serieFactura: val('cfg-serie', prev.serieFactura),
    moneda: val('cfg-moneda', prev.moneda),
    decimales: parseInt(val('cfg-dec', prev.decimales), 10) || 2,
    exigirTurnoCaja: chk('cfg-turno', prev.exigirTurnoCaja),
    sonidoCaja: chk('cfg-sonido', prev.sonidoCaja),
    catalogoWhatsApp: val('cfg-cat-wa', prev.catalogoWhatsApp),
    catalogoMensaje: val('cfg-cat-msg', prev.catalogoMensaje),
    catalogoEnvio: val('cfg-cat-envio', prev.catalogoEnvio),
    stockMinimoGlobal: parseFloat(val('cfg-stock-min', prev.stockMinimoGlobal)) || 5,
    diasAlertaVence: parseInt(val('cfg-dias-vence', prev.diasAlertaVence), 10) || 30,
    zonaHoraria: val('cfg-tz', prev.zonaHoraria),
    pais: val('cfg-pais',prev.pais||'Guatemala'), idioma: val('cfg-idioma',prev.idioma||'es'), formatoFecha: val('cfg-fecha',prev.formatoFecha||'DD/MM/YYYY'), separadorDecimal: val('cfg-sep-dec',prev.separadorDecimal||'.'), separadorMiles: val('cfg-sep-miles',prev.separadorMiles||','),
    impuestoNombre: val('cfg-tax-name',prev.impuestoNombre||'IVA'), impuestoPorcentaje: parseFloat(val('cfg-tax-rate',prev.impuestoPorcentaje!=null?prev.impuestoPorcentaje:12)), impuestoIncluido: chk('cfg-tax-included',prev.impuestoIncluido!==false), permitirDescuentos: chk('cfg-discounts',prev.permitirDescuentos!==false), descuentoMaximo: parseFloat(val('cfg-discount-max',prev.descuentoMaximo!=null?prev.descuentoMaximo:10)), permitirCredito: chk('cfg-credit',prev.permitirCredito!==false), compraMinima: parseFloat(val('cfg-min-order',prev.compraMinima!=null?prev.compraMinima:0)), metodosPago: ['Efectivo','Tarjeta','Transferencia','Credito'].filter(function(m,i){var e=document.getElementById('cfg-pay-'+i);return e?e.checked:(Array.isArray(prev.metodosPago)?prev.metodosPago.indexOf(m)>=0:true)}),
    rolesUI: rolesUI,
    actualizado: new Date(),
    actualizadoPor: (window.usuarioActual && window.usuarioActual.nombre) || ''
  });
}

window.guardarTodaConfig = async function () {
  AGROMAX_CONFIG_DRAFT = leerFormConfig(); var data = AGROMAX_CONFIG_DRAFT;
  if (!Number.isFinite(data.impuestoPorcentaje)||data.impuestoPorcentaje<0||data.impuestoPorcentaje>100||!Number.isFinite(data.descuentoMaximo)||data.descuentoMaximo<0||data.descuentoMaximo>100||!Number.isFinite(data.compraMinima)||data.compraMinima<0){alert('Revisa los porcentajes (0–100) y la compra mínima.');return;}
  if(!data.metodosPago.length){alert('Selecciona al menos un método de pago.');return;}
  try {
    await db.collection('config').doc('empresa').set(data, { merge: true });
    window.AGROMAX_CONFIG = data;
    AGROMAX_CONFIG_DRAFT = JSON.parse(JSON.stringify(data));
    aplicarTemaConfig();
    if (typeof logAuditoria === 'function') logAuditoria('config_guardar', 'empresa');
    if (typeof adminToast === 'function') adminToast('Configuración guardada', 'ok');
    else alert('Configuración guardada');
  } catch (e) {
    alert(e.message + '\n\nAgrega regla: match /config/{doc} { allow read, write: if request.auth != null; }');
  }
};

window.exportarConfig = function () {
  var data = window.AGROMAX_CONFIG || defaultConfig();
  var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'agromax-config.json';
  a.click();
};

(function () {
  var prev = window.mostrarSeccion;
  window.mostrarSeccion = function (s) {
    if (s === 'config' || s === 'configuracion') return mostrarConfiguracion();
    if (typeof prev === 'function') return prev(s);
  };

  var prevPanel = window.mostrarPanelPrincipal;
  if (typeof prevPanel === 'function') {
    window.mostrarPanelPrincipal = function () {
      var r = prevPanel.apply(this, arguments);
      setTimeout(function () { if (typeof cargarConfigGlobal === 'function') cargarConfigGlobal(); }, 300);
      return r;
    };
  }
})();
