// js/config-loader.js — Carga config/empresa para ticket y catálogo

window.AGROMAX_CONFIG = window.AGROMAX_CONFIG || null;

window.defaultAgroConfig = function () {
  return {
    nombreComercial: 'AGROMAXGTM',
    razonSocial: 'AGROMAX',
    nit: '',
    direccion: '',
    telefono: '',
    whatsapp: '50242664744',
    email: '',
    logoUrl: '',
    mensajeTicket: '¡Gracias por su compra!',
    pieTicket: 'Caja Mostrador',
    serieFactura: 'A',
    moneda: 'Q',
    catalogoWhatsApp: '50242664744',
    catalogoMensaje: 'Hola AGROMAXGTM, quiero más información',
    catalogoEnvio: 'Entrega a coordinar',
    webUrl: 'https://agromax-web.vercel.app'
  };
};

window.getAgroMarketConfig = function (marketId) {
  var cfg = window.AGROMAX_CONFIG || window.defaultAgroConfig();
  var id = marketId || cfg.mercadoActivo || 'GT';
  var defaults = id === 'US'
    ? { activo: false, pais: 'Estados Unidos', moneda: '$', monedaCodigo: 'USD', idioma: 'en', locale: 'en-US', formatoFecha: 'MM/DD/YYYY', zonaHoraria: 'America/New_York', impuesto: { nombre: 'Sales tax', porcentaje: 0, incluido: false, modelo: 'sales_tax_local' }, metodosPago: ['Cash','Card','Bank transfer','Credit'] }
    : { activo: true, pais: 'Guatemala', moneda: 'Q', monedaCodigo: 'GTQ', idioma: 'es', locale: 'es-GT', formatoFecha: 'DD/MM/YYYY', zonaHoraria: 'America/Guatemala', impuesto: { nombre: 'IVA', porcentaje: 12, incluido: true, modelo: 'vat' }, metodosPago: ['Efectivo','Tarjeta','Transferencia','Credito'] };
  var stored = cfg.mercados && cfg.mercados[id] ? cfg.mercados[id] : {};
  return Object.assign({}, defaults, stored, { impuesto: Object.assign({}, defaults.impuesto, stored.impuesto || {}) });
};
window.formatAgroMoney = function (amount, marketId) {
  var m = window.getAgroMarketConfig(marketId);
  var n = Number(amount) || 0;
  try { return m.moneda + n.toLocaleString(m.locale || 'es-GT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  catch (e) { return m.moneda + n.toFixed(2); }
};
window.getAgroConfig = function () {
  var base = Object.assign({}, window.defaultAgroConfig(), window.AGROMAX_CONFIG || {});
  var market = window.getAgroMarketConfig(base.mercadoActivo || 'GT');
  return Object.assign(base, {
    moneda: market.moneda,
    pais: market.pais,
    idioma: market.idioma,
    locale: market.locale,
    formatoFecha: market.formatoFecha,
    zonaHoraria: market.zonaHoraria,
    metodosPago: market.metodosPago,
    impuestoNombre: market.impuesto.nombre,
    impuestoPorcentaje: market.impuesto.porcentaje,
    impuestoIncluido: market.impuesto.incluido
  });
};

window.cargarConfigPublica = async function () {
  if (window.AGROMAX_CONFIG && window._configPublicaCargada) return window.AGROMAX_CONFIG;
  try {
    if (typeof db === 'undefined' || !db) return window.getAgroConfig();
    var doc = await db.collection('config').doc('empresa').get();
    if (doc.exists) {
      window.AGROMAX_CONFIG = Object.assign(window.defaultAgroConfig(), doc.data());
    } else {
      window.AGROMAX_CONFIG = window.defaultAgroConfig();
    }
    window._configPublicaCargada = true;
  } catch (e) {
    console.warn('config pública:', e);
    if (!window.AGROMAX_CONFIG) window.AGROMAX_CONFIG = window.defaultAgroConfig();
  }
  return window.getAgroConfig();
};

// Precarga en background si hay firebase
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      if (typeof db !== 'undefined') window.cargarConfigPublica();
    }, 400);
  });
}
