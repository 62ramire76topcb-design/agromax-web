// js/agro-theme.js — Tema visual máster AGROMAX (index + admin)
// Tokens, tipografía, cards, modales, tabbar. No toca lógica de negocio.
(function () {
  'use strict';

  var CSS = `
/* ===== AGROMAX Visual Master ===== */
:root {
  --agro-green-50: #f0fdf4;
  --agro-green-100: #dcfce7;
  --agro-green-500: #22c55e;
  --agro-green-600: #16a34a;
  --agro-green-700: #15803d;
  --agro-green-800: #166534;
  --agro-green-900: #14532d;
  --agro-amber: #f59e0b;
  --agro-surface: #ffffff;
  --agro-bg: #f8fafc;
  --agro-border: #e2e8f0;
  --agro-text: #0f172a;
  --agro-muted: #64748b;
  --agro-radius: 1rem;
  --agro-radius-lg: 1.25rem;
  --agro-shadow: 0 4px 20px rgba(15, 23, 42, 0.06);
  --agro-shadow-lg: 0 12px 40px rgba(15, 23, 42, 0.12);
  --agro-safe-bottom: env(safe-area-inset-bottom, 0px);
}

body { -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
img { -webkit-user-drag: none; }

#lista-productos > div,
.home-row > div {
  border-radius: var(--agro-radius-lg) !important;
  box-shadow: var(--agro-shadow);
  border: 1px solid var(--agro-border);
  transition: transform .18s ease, box-shadow .18s ease;
  background: var(--agro-surface);
}
#lista-productos > div:active,
.home-row > div:active {
  transform: scale(0.98);
}

#agro-tabbar {
  padding-bottom: max(0.35rem, var(--agro-safe-bottom));
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  background: rgba(255,255,255,0.96) !important;
  box-shadow: 0 -4px 24px rgba(15,23,42,0.06);
}
#agro-tabbar button:active { background: var(--agro-green-50); }

#det-img {
  object-fit: contain;
  background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
}

button.bg-green-600, .bg-green-600 {
  background: linear-gradient(180deg, #16a34a 0%, #15803d 100%) !important;
  box-shadow: 0 2px 8px rgba(21, 128, 61, 0.25);
}
button.bg-green-600:active { filter: brightness(0.95); }

header.sticky {
  box-shadow: 0 1px 0 rgba(15,23,42,0.04);
}

section.bg-gradient-to-br {
  position: relative;
  overflow: hidden;
}
section.bg-gradient-to-br::after {
  content: '';
  position: absolute;
  right: -20%;
  top: -30%;
  width: 60%;
  height: 160%;
  background: radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 70%);
  pointer-events: none;
}

#admin-sidebar {
  background: linear-gradient(180deg, #0f172a 0%, #14532d 140%) !important;
  border-right: 1px solid rgba(255,255,255,0.06);
}
#admin-sidebar a,
#admin-sidebar .nav-item {
  border-radius: 0.85rem;
  margin: 2px 8px;
  transition: background .15s, color .15s;
}
#admin-sidebar a:hover,
#admin-sidebar .nav-item:hover {
  background: rgba(255,255,255,0.08) !important;
}
#admin-sidebar a.active,
#admin-sidebar [data-seccion].active {
  background: rgba(34, 197, 94, 0.2) !important;
  color: #bbf7d0 !important;
}

#main-content {
  background: var(--agro-bg);
}
#main-content .bg-white {
  box-shadow: var(--agro-shadow);
}
#main-content input:focus,
#main-content select:focus,
#main-content textarea:focus {
  border-color: var(--agro-green-600) !important;
  box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.15);
  outline: none;
}

body.agro-dark {
  --agro-bg: #0f172a;
  --agro-surface: #1e293b;
  --agro-border: #334155;
  --agro-text: #e2e8f0;
  --agro-muted: #94a3b8;
}
body.agro-dark #main-content {
  background: #0f172a;
}
body.agro-dark #main-content .bg-white {
  background: #1e293b !important;
  color: #e2e8f0;
  border-color: #334155 !important;
}

@supports (padding: max(0px)) {
  body { padding-bottom: max(4.5rem, calc(3.5rem + var(--agro-safe-bottom))); }
  @media (min-width: 640px) {
    body { padding-bottom: 1rem; }
  }
}

.agro-skeleton {
  background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
  background-size: 200% 100%;
  animation: agroShimmer 1.2s infinite;
  border-radius: 0.75rem;
}
@keyframes agroShimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
`;

  function inject() {
    if (document.getElementById('agro-theme-css')) return;
    var s = document.createElement('style');
    s.id = 'agro-theme-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inject);
  } else {
    inject();
  }
})();
