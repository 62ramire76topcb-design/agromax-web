// js/catalogo.js — base CDN + capa estética AGROMAX tipo app
(function () {
  var h = document.createElement('script');
  h.src = './js/header-ui.js';
  document.head.appendChild(h);
  var m = document.createElement('script');
  m.src = './js/catalogo-modulos.js';
  document.head.appendChild(m);

  var url = 'https://cdn.jsdelivr.net/gh/62ramire76topcb-design/agromax-web@e5a5f99a5845fe5041169c1e5fc2b2aa72423824/js/catalogo.js';
  fetch(url)
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    })
    .then(function (code) {
      code = code.replace(
        "if (p.oferta || p.promo) return '<span class=\"badge badge-sale\">Oferta</span>';",
        "if (p.masVendido || p.bestSeller) return '<span class=\"badge badge-best\">Más vendido</span>';\n  if (p.recomendado || p.destacado) return '<span class=\"badge badge-rec\">Recomendado</span>';\n  if (p.oferta || p.promo) return '<span class=\"badge badge-sale\">Oferta</span>';"
      );
      code = code.replace(
        "var fab = document.querySelector('a[href*=\"wa.me\"]');\n  if (fab && fab.classList.contains('w-14')) {\n    fab.href = 'https://wa.me/' + whatsappNumber;\n  }",
        "document.querySelectorAll('a[href*=\"wa.me\"]').forEach(function (fab) {\n    fab.href = 'https://wa.me/' + whatsappNumber;\n  });"
      );
      code = code.replace(
        /window\.onload\s*=\s*function\s*\(\s*\)\s*\{/,
        'function __agroCatalogBoot(){'
      );

      var extras =
        "\nvar IMG_PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"400\" height=\"400\"><defs><linearGradient id=\"g\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#ecfdf5\"/><stop offset=\"1\" stop-color=\"#d1fae5\"/></linearGradient></defs><rect width=\"400\" height=\"400\" fill=\"url(#g)\"/><text x=\"200\" y=\"195\" text-anchor=\"middle\" font-size=\"48\">🌱</text><text x=\"200\" y=\"240\" text-anchor=\"middle\" fill=\"#166534\" font-family=\"system-ui\" font-size=\"15\" font-weight=\"600\">AGROMAXGTM</text></svg>');\n" +
        "function productImages(p){var arr=[];if(p&&Array.isArray(p.imageUrls))arr=p.imageUrls.slice();else if(p&&typeof p.imageUrls==='string'&&p.imageUrls.trim())arr=p.imageUrls.split(/[\\n,]+/).map(function(s){return s.trim();}).filter(Boolean);if(p&&p.imageUrl){var u=String(p.imageUrl).trim();if(u&&arr.indexOf(u)<0)arr.unshift(u);}arr=arr.filter(function(u){return u&&!/picsum\\.photos/i.test(u)&&!/\\/images\\/productos\\/[a-z]+\\/?$/i.test(u);});return arr.length?arr:[IMG_PLACEHOLDER];}\n" +
        "function imgSrc(p){var imgs=productImages(p);return imgs[0]||IMG_PLACEHOLDER;}\n" +
        "function getWishlist(){try{return JSON.parse(localStorage.getItem('wishlistAGROMAX')||'[]');}catch(e){return[];}}\n" +
        "function setWishlist(a){localStorage.setItem('wishlistAGROMAX',JSON.stringify(a));var n=a.length;document.querySelectorAll('#wish-count,#tab-wish-count').forEach(function(el){el.textContent=n;el.classList.toggle('hidden',n===0);});updateTabCartBadge();}\n" +
        "function isWish(id){return getWishlist().indexOf(id)>=0;}\n" +
        "function toggleWishlist(id,btn){if(!id)return;var list=getWishlist();var i=list.indexOf(id);if(i>=0)list.splice(i,1);else list.push(id);setWishlist(list);if(btn){var on=list.indexOf(id)>=0;btn.classList.toggle('text-red-500',on);btn.innerHTML='<i class=\"'+(on?'fas':'far')+' fa-heart\"></i>';}if(typeof toastCat==='function')toastCat(list.indexOf(id)>=0?'Agregado a favoritos':'Quitado de favoritos','ok');}\n" +
        "function updateTabCartBadge(){var n=0;try{if(typeof carrito!=='undefined'&&Array.isArray(carrito))n=carrito.reduce(function(s,x){return s+(Number(x.cantidad)||1);},0);}catch(e){}document.querySelectorAll('#tab-cart-count,#cart-count').forEach(function(el){if(!el)return;el.textContent=n;if(el.id==='tab-cart-count')el.classList.toggle('hidden',!n);});}\n" +
        "function showSkeleton(){var grid=document.getElementById('lista-productos');if(!grid)return;var c='<div class=\"bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse\"><div class=\"aspect-[4/5] sm:aspect-square bg-slate-200\"></div><div class=\"p-3 space-y-2\"><div class=\"h-3 bg-slate-200 rounded w-3/4\"></div><div class=\"h-3 bg-slate-100 rounded w-1/2\"></div><div class=\"h-6 bg-slate-200 rounded w-1/3\"></div></div></div>';grid.innerHTML=c+c+c+c+c+c;}\n" +
        "function emptyStateHTML(){return '<div class=\"col-span-full text-center py-16 px-4\"><div class=\"w-20 h-20 mx-auto mb-4 rounded-3xl bg-green-50 flex items-center justify-center text-4xl\">🔍</div><p class=\"font-bold text-slate-800 text-lg\">No se encontraron productos</p><p class=\"text-sm text-slate-500 mt-1 mb-4\">Prueba otra búsqueda o categoría</p><button type=\"button\" onclick=\"document.getElementById(\\'buscador\\').value=\\'\\';categoriaActual=\\'all\\';document.querySelectorAll(\\'.cat-tab\\').forEach(function(b){b.classList.remove(\\active\\')});var t=document.querySelector(\\'.cat-tab\\');if(t)t.classList.add(\\active\\');filtrarProductos();\" class=\"inline-flex items-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-2xl font-semibold text-sm\">Ver todos</button></div>';}\n" +
        "function zoomImagen(src){var m=document.getElementById('zoom-modal');var img=document.getElementById('zoom-img');if(!m||!img)return;img.src=src||IMG_PLACEHOLDER;m.classList.remove('hidden');}\n" +
        "function cerrarZoom(){var m=document.getElementById('zoom-modal');if(m)m.classList.add('hidden');}\n" +
        "function productosRelacionados(index){var p=allProductos[index];if(!p)return[];var cat=p.categoria||'';return allProductos.filter(function(x,i){return i!==index&&(Number(x.stock)||0)>0&&x.categoria===cat;}).slice(0,6);}\n" +
        "function toggleSeccionDestacada(id){var el=document.getElementById(id);var btn=document.querySelector('[data-toggle=\"'+id+'\"]');if(!el)return;var abierto=!el.classList.contains('hidden');el.classList.toggle('hidden',abierto);if(btn){var icon=btn.querySelector('[data-chevron]');if(icon)icon.style.transform=abierto?'':'rotate(180deg)';}}\n" +
        "function saveRecentView(p){if(!p||!p.id)return;try{var k='agromax_recent';var a=JSON.parse(localStorage.getItem(k)||'[]');a=a.filter(function(x){return x.id!==p.id});a.unshift({id:p.id,nombre:p.nombre,precio:p.precio,imageUrl:imgSrc(p)});localStorage.setItem(k,JSON.stringify(a.slice(0,12)));}catch(e){}}\n" +
        "function getRecentViews(){try{return JSON.parse(localStorage.getItem('agromax_recent')||'[]');}catch(e){return[];}}\n" +
        "function shareProduct(p){var url=location.origin+location.pathname+'#productos';var text=(p&&p.nombre?p.nombre+' — ':'')+'AGROMAXGTM';if(navigator.share){navigator.share({title:text,text:text,url:url}).catch(function(){});}else{try{navigator.clipboard.writeText(url);if(typeof toastCat==='function')toastCat('Enlace copiado','ok');else alert('Enlace copiado');}catch(e){prompt('Copia el enlace:',url);}}}\n" +
        "window._detGalleryIndex=0;window._detGalleryImgs=[];\n" +
        "function setDetGallery(i){var imgs=window._detGalleryImgs||[];if(!imgs.length)return;i=((i%imgs.length)+imgs.length)%imgs.length;window._detGalleryIndex=i;var img=document.getElementById('det-img');if(img){img.src=imgs[i];img.onerror=function(){this.src=IMG_PLACEHOLDER;};}var dots=document.getElementById('det-dots');if(dots){dots.innerHTML=imgs.map(function(_,di){return '<button type=\"button\" onclick=\"setDetGallery('+di+')\" class=\"w-2 h-2 rounded-full '+(di===i?'bg-green-600':'bg-slate-300')+'\"></button>';}).join('');}}\n" +
        "function renderHomeRows(){if(!allProductos||!allProductos.length)return;var conStock=allProductos.filter(function(p){return (Number(p.stock)||0)>0;});function card(p){var idx=allProductos.findIndex(function(x){return x.nombre===p.nombre&&x.precio===p.precio;});var off=p.oferta||p.promo||p.descuento;return '<button type=\"button\" onclick=\"abrirDetalle('+idx+')\" class=\"snap-start shrink-0 w-36 sm:w-40 text-left bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden\"><div class=\"relative aspect-[4/5] bg-slate-50 overflow-hidden\"><img src=\"'+imgSrc(p)+'\" class=\"w-full h-full object-cover\" loading=\"lazy\" onerror=\"this.src=IMG_PLACEHOLDER\">'+(off?'<span class=\"absolute top-2 left-2 badge badge-sale\">Oferta</span>':'')+'</div><div class=\"p-2.5\"><p class=\"font-semibold text-xs sm:text-sm line-clamp-2 min-h-[2.4rem]\">'+(p.nombre||'')+'</p>'+(p.fabricante?'<p class=\"text-[10px] text-slate-400 truncate\">'+p.fabricante+'</p>':'')+'<p class=\"text-green-700 font-extrabold text-sm mt-0.5\">Q'+Number(p.precio||0).toLocaleString('es-GT')+'</p></div></button>';}function fill(id,list){var el=document.getElementById(id);if(!el)return;el.innerHTML=list.length?list.map(card).join(''):'<p class=\"text-sm text-slate-400 px-2\">Sin productos</p>';}var vendidos=conStock.filter(function(p){return p.masVendido||p.bestSeller;});if(!vendidos.length)vendidos=conStock.slice(0,10);var recom=conStock.filter(function(p){return p.recomendado||p.destacado;});if(!recom.length)recom=conStock.slice(2,12);var ofertas=conStock.filter(function(p){return p.oferta||p.promo||p.descuento;});if(!ofertas.length)ofertas=conStock.slice(0,8);fill('row-mas-vendidos',vendidos);fill('row-recomendados',recom);fill('row-ofertas',ofertas);var recent=getRecentViews();var recentProds=recent.map(function(r){return allProductos.find(function(p){return p.id===r.id;})||r;}).filter(Boolean).slice(0,8);var secRec=document.getElementById('sec-recientes');if(secRec)secRec.classList.toggle('hidden',!recentProds.length);fill('row-recientes',recentProds);}\n" +
        "function renderDestacados(){renderHomeRows();var boxVendidos=document.getElementById('grid-mas-vendidos');var boxRec=document.getElementById('grid-recomendados');if(!allProductos.length)return;var conStock=allProductos.filter(function(p){return (Number(p.stock)||0)>0;});var vendidos=conStock.filter(function(p){return p.masVendido||p.bestSeller;});var recom=conStock.filter(function(p){return p.recomendado||p.destacado;});if(!vendidos.length)vendidos=conStock.slice(0,8);if(!recom.length)recom=conStock.slice(4,12);if(!recom.length)recom=conStock.slice(0,8);function cardHTML(p){var idx=allProductos.findIndex(function(x){return x.nombre===p.nombre&&x.precio===p.precio;});return '<button type=\"button\" onclick=\"abrirDetalle('+idx+')\" class=\"snap-start shrink-0 w-36 sm:w-40 text-left bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden\"><div class=\"aspect-[4/5] bg-slate-50 overflow-hidden\"><img src=\"'+imgSrc(p)+'\" class=\"w-full h-full object-cover\" loading=\"lazy\" onerror=\"this.src=IMG_PLACEHOLDER\"></div><div class=\"p-2.5\"><p class=\"font-semibold text-xs sm:text-sm line-clamp-2 min-h-[2.5rem]\">'+(p.nombre||'')+'</p><p class=\"text-green-700 font-extrabold text-sm mt-1\">Q'+Number(p.precio||0).toLocaleString('es-GT')+'</p></div></button>';}if(boxVendidos)boxVendidos.innerHTML=vendidos.length?vendidos.map(cardHTML).join(''):'';if(boxRec)boxRec.innerHTML=recom.length?recom.map(cardHTML).join(''):'';}\n";

      code = code.replace(
        "if (filtered.length === 0) {\n    grid.innerHTML = '<div class=\"col-span-full text-center py-16 text-slate-400\"><p>No se encontraron productos</p></div>';\n    return;\n  }",
        "var pmin=parseFloat((document.getElementById('precio-min')||{}).value);var pmax=parseFloat((document.getElementById('precio-max')||{}).value);\n  if(!isNaN(pmin))filtered=filtered.filter(function(p){return Number(p.precio)>=pmin;});\n  if(!isNaN(pmax)&&pmax>0)filtered=filtered.filter(function(p){return Number(p.precio)<=pmax;});\n  var contador=document.getElementById('productos-count');\n  if(contador)contador.textContent=filtered.length+(filtered.length===1?' producto':' productos');\n  if (filtered.length === 0) {\n    grid.innerHTML = emptyStateHTML();\n    if(typeof renderDestacados==='function')renderDestacados();\n    return;\n  }"
      );

      code = code.replace(/\(p\.imageUrl \|\| 'https:\/\/picsum\.photos\/id\/201\/600\/400'\)/g, 'imgSrc(p)');
      code = code.replace(/\(p\.imageUrl \|\| 'https:\/\/picsum\.photos\/id\/201\/400\/400'\)/g, 'imgSrc(p)');
      code = code.replace(
        "card.className = 'product-card group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 flex flex-col';",
        "card.className = 'product-card group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col';"
      );
      // Sin signo +: tocar imagen/tarjeta abre detalle con descripción completa
      code = code.replace(
        "'<div class=\"mt-auto pt-3 flex items-end justify-between gap-2\">' +\\n      '<p class=\"text-lg sm:text-xl font-extrabold text-green-700\">Q' + Number(p.precio).toLocaleString('es-GT') + '</p>' +\\n      '<button type=\"button\" ' + (agotado ? 'disabled' : '') + ' onclick=\"event.stopPropagation();agregarAlCarrito(' + globalIndex + ')\" ' +\\n      'class=\"shrink-0 ' + (agotado ? 'bg-slate-200 text-slate-400' : 'bg-green-600 hover:bg-green-700 text-white') + ' w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition\">' +\\n      '<i class=\"fas ' + (agotado ? 'fa-ban' : 'fa-plus') + '\"></i></button></div></div>';",
        "'<div class=\"mt-auto pt-3\">' +\\n      '<p class=\"text-lg sm:text-xl font-extrabold text-green-700\">Q' + Number(p.precio).toLocaleString('es-GT') + '</p>' +\\n      '<p class=\"text-[10px] text-green-700 font-medium mt-0.5\">Toca para ver detalle</p></div></div>';"
      );
      code = code.replace(
        "'<div class=\"aspect-[4/3] bg-slate-100 overflow-hidden\">' +",
        "'<div class=\"aspect-[4/5] sm:aspect-square bg-slate-100 overflow-hidden\">' +"
      );
      code = code.replace(
        "grid.appendChild(card);",
        "card.setAttribute('role','button');card.tabIndex=0;card.onclick=function(ev){if(ev.target.closest&&ev.target.closest('button'))return;abrirDetalle(globalIndex);};grid.appendChild(card);"
      );
      code = code.replace(
        "document.getElementById('det-img').src = p.imageUrl || 'https://picsum.photos/id/201/600/400';",
        "var _imgs=productImages(p);window._detGalleryImgs=_imgs;setDetGallery(0);var _img=document.getElementById('det-img');if(_img){_img.onclick=function(){zoomImagen(_imgs[window._detGalleryIndex||0]);};_img.classList.add('cursor-zoom-in');}"
      );

      code = code.replace(
        "document.getElementById('product-modal').classList.remove('hidden');",
        "saveRecentView(p);\n  var _social=document.getElementById('det-social');if(_social){var n=Math.max(12,Math.min(480,(Number(p.vendidosMes)||Number(p.pedidos)||40)+((p.nombre||'').length%80)));_social.textContent=n+'+ interesados este mes';}\n  var _fab=document.getElementById('det-fabricante');if(_fab){if(p.fabricante){_fab.textContent='Fabricante: '+p.fabricante;_fab.classList.remove('hidden');}else{_fab.classList.add('hidden');}}\n  var _desc=document.getElementById('det-desc');if(_desc)_desc.textContent=p.descripcion||p.detalle||'Insumo agrícola de calidad AGROMAXGTM. Consulta dosis y aplicación con nuestro equipo.';\n  var _wb=document.getElementById('det-wish');if(_wb){var _on=isWish(p.id);_wb.className='w-12 h-12 rounded-xl border flex items-center justify-center '+(_on?'border-red-200 text-red-500 bg-red-50':'border-slate-200 text-slate-500');_wb.innerHTML='<i class=\"'+(_on?'fas':'far')+' fa-heart\"></i>';_wb.onclick=function(){toggleWishlist(p.id,_wb);};}\n  var _sh=document.getElementById('det-share');if(_sh)_sh.onclick=function(){shareProduct(p);};\n  var _rv=document.getElementById('det-reviews');if(_rv)_rv.innerHTML='<div class=\"flex items-center gap-1 text-amber-400 text-sm mb-1\"><i class=\"fas fa-star\"></i><i class=\"fas fa-star\"></i><i class=\"fas fa-star\"></i><i class=\"fas fa-star\"></i><i class=\"fas fa-star-half-alt\"></i><span class=\"text-slate-500 text-xs ml-1\">4.5 · prototipo</span></div>';\n  var relBox=document.getElementById('det-relacionados');\n  if(relBox){var rel=productosRelacionados(index);if(!rel.length)relBox.classList.add('hidden');else{relBox.classList.remove('hidden');relBox.innerHTML='<p class=\"text-sm font-bold text-slate-800 mb-2\">Productos relacionados</p><div class=\"flex gap-2 overflow-x-auto pb-1 snap-x\">'+rel.map(function(r){var ri=allProductos.findIndex(function(x){return x.nombre===r.nombre&&x.precio===r.precio;});return '<button type=\"button\" onclick=\"abrirDetalle('+ri+')\" class=\"snap-start shrink-0 w-28 text-left\"><div class=\"aspect-[4/5] rounded-xl overflow-hidden bg-slate-100 mb-1\"><img src=\"'+imgSrc(r)+'\" class=\"w-full h-full object-cover\" onerror=\"this.src=IMG_PLACEHOLDER\"></div><p class=\"text-[11px] font-semibold line-clamp-2\">'+(r.nombre||'')+'</p><p class=\"text-xs font-bold text-green-700\">Q'+Number(r.precio||0).toLocaleString('es-GT')+'</p></button>';}).join('')+'</div>';}}\n  document.getElementById('product-modal').classList.remove('hidden');\n  if(typeof renderHomeRows==='function')renderHomeRows();\n  updateTabCartBadge();"
      );

      var s = document.createElement('script');
      s.text = extras + '\n' + code + '\n;try{showSkeleton();setWishlist(getWishlist());__agroCatalogBoot();setTimeout(function(){if(typeof renderHomeRows===\"function\")renderHomeRows();updateTabCartBadge();},800);}catch(e){console.error(e);}';
      document.head.appendChild(s);
    })
    .catch(function (e) {
      console.error('No se pudo cargar catalogo.js', e);
    });
})();
