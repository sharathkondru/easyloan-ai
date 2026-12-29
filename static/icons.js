/* EasyLoan AI — Phase 8 Money-Bag Brand Logo (fxemoji:moneybag), Google G Logo & Animated SVG Icons
 * Consistent 24x24 Lucide base, stroke-width 1.8, animated CSS classes respecting prefers-reduced-motion.
 */
(function () {
  const ICONS = {
    'store': '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/>',
    'landmark': '<line x1="3" x2="21" y1="22" y2="22"/><g class="bank-pillars"><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/></g><polygon class="bank-roof" points="12 2 20 7 4 7"/>',
    'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path class="doc-l1" d="M10 9H8"/><path class="doc-l2" d="M16 13H8"/><path class="doc-l3" d="M16 17H8"/>',
    'scan-line': '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path class="scan-beam" d="M7 12h10"/>',
    'gauge': '<path d="M3.34 19a10 10 0 1 1 17.32 0"/><path class="gauge-needle" d="m12 14 4-4"/>',
    'shield-check': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path class="shield-tick" d="m9 12 2 2 4-4"/>',
    'wallet': '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    'languages': '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8"/><path d="M3.6 15h16.8"/><path d="M12 3a13.5 13.5 0 0 0 0 18"/><path d="M12 3a13.5 13.5 0 0 1 0 18"/>',
    'layout-dashboard': '<rect class="dash-t1" width="7" height="9" x="3" y="3" rx="1"/><rect class="dash-t2" width="7" height="5" x="14" y="3" rx="1"/><rect class="dash-t3" width="7" height="9" x="14" y="12" rx="1"/><rect class="dash-t4" width="7" height="5" x="3" y="16" rx="1"/>',
    'clipboard-check': '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path class="shield-tick" d="m9 14 2 2 4-4"/>',
    'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    'settings': '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline class="logout-arrow" points="16 17 21 12 16 7"/><line class="logout-arrow" x1="21" x2="9" y1="12" y2="12"/>',
    'upload': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><g class="upload-arrow"><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></g>',
    'download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    'check-circle': '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path class="shield-tick" d="m9 11 3 3L22 4"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    'calendar': '<rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>',
    'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'refresh-cw': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    'bar-chart-3': '<path d="M3 3v18h18"/><path class="bar-grow-1" d="M18 17V9"/><path class="bar-grow-2" d="M13 17V5"/><path class="bar-grow-3" d="M8 17v-3"/>',
    'folder-open': '<path class="folder-flap" d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
    'home': '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    'sparkles': '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
    'building-2': '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'check': '<path d="M20 6 9 17l-5-5"/>',
    'bell': '<path class="bell-body" d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    'eye': '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
    'globe': '<circle cx="12" cy="12" r="10"/><path class="globe-meridian" d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    'key-round': '<path d="M2 18v3c0 .6.4 1 1 1h4v-3h3v-3h2l1.4-1.4a6.5 6.5 0 1 0-4-4Z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
    'printer': '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
    'trending-up': '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    'trending-down': '<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>',
    'activity': '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    'lock': '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    'help-circle': '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    'menu': '<line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/>',
    'compass': '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>'
  };

  /* Auto-attach subtle animation class per icon role */
  const AUTO_ANIM = {
    'upload': 'anim-upload',
    'scan-line': 'anim-scan',
    'shield-check': 'anim-shield',
    'gauge': 'anim-gauge',
    'bell': 'anim-bell',
    'bar-chart-3': 'anim-bars',
    'wallet': 'anim-wallet',
    'settings': 'anim-gear',
    'log-out': 'anim-logout',
    'users': 'anim-users',
    'calendar': 'anim-cal',
    'search': 'anim-search',
    'clipboard-check': 'anim-stamp',
    'check-circle': 'anim-stamp',
    'layout-dashboard': 'anim-dash',
    'file-text': 'anim-doc',
    'landmark': 'anim-bank',
    'folder-open': 'anim-folder',
    'globe': 'anim-globe',
  };

  window.ELIcon = function (name, size = 18, cls = '') {
    const body = ICONS[name] || ICONS['file-text'];
    const autoCls = AUTO_ANIM[name] || '';
    return `<svg class="el-icon ${autoCls} ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  };

  /* Adapted fxemoji:moneybag SVG (allsvgicons) — zero React/shadcn dependency */
  const MB_BAG_PATH = 'M446.93 303.162c-4.767-6.76-6.503-15.149-4.712-23.225a66.3 66.3 0 0 0 1.57-14.376c0-26.88-16.042-50.111-39.339-61.207c-5.232-2.492-9.655-6.421-12.498-11.47c-21.55-38.27-48.807-67.372-84.6-81.145c16.419-31.108 40.537-59.02 60.568-79.165C379.907 20.516 371.416 0 354.412 0H168.935c-16.949 0-25.422 20.37-13.582 32.498c18.479 18.928 39.89 45.296 54.169 76.837c-42.403 13.594-62.967 49.997-94.425 119.688c-3.236 7.169-9.285 12.663-16.707 15.268c-34.198 12.003-58.637 43.782-58.637 81.104c0 18.49 6.001 35.619 16.213 49.658c3.264 4.488 4.98 9.886 5.174 15.432c2.386 68.375 57.921 121.592 197.165 121.592c131.117 0 180.512-44.445 189.025-107.16c.51-3.755 1.66-7.402 3.571-10.673c7.321-12.532 11.504-27.017 11.504-42.451c-.001-18.042-5.712-34.788-15.475-48.631';
  const MB_MARK_PATH = 'M257.954 133.694c-14.867 0-28.824-1.189-39.3-3.348c-6.111-1.259-24.706-5.092-24.706-18.932a9.685 9.685 0 0 1 9.685-9.685c4.304 0 7.952 2.808 9.213 6.691c4.58 2.565 20.732 5.904 45.107 5.904c24.377 0 40.529-3.339 45.108-5.904c1.261-3.883 4.909-6.691 9.213-6.691a9.685 9.685 0 0 1 9.685 9.685c0 13.84-18.595 17.672-24.705 18.932c-10.475 2.158-24.432 3.348-39.3 3.348m23.953 98.917c12.506 2.426 22.662 7.557 31.331 15.02c1.97 1.696 2.165 4.688.481 6.668l-11.265 13.245c-1.635 1.922-4.469 2.204-6.498.702c-9.36-6.93-19.046-10.232-30.202-10.232c-12.56 0-20.468 5.35-20.468 14.886c0 9.768 5.815 13.723 29.772 21.166c29.307 9.304 46.054 21.631 46.054 50.008c0 22.674-14.447 40.037-39.482 46.404c-2.092.532-3.548 2.433-3.548 4.592v28.212a4.76 4.76 0 0 1-4.759 4.759h-17.23a4.76 4.76 0 0 1-4.759-4.759v-26.313c0-2.386-1.772-4.414-4.14-4.709c-18.275-2.272-32.347-9.238-42.761-18.163c-2.022-1.733-2.168-4.817-.375-6.787l12.572-13.814c1.688-1.855 4.514-2.059 6.483-.505c10.12 7.986 21.629 12.482 35.199 12.482c15.118 0 24.19-6.977 24.19-18.608c0-11.164-5.584-16.282-27.912-23.259c-34.889-10.7-47.217-25.12-47.217-47.915c0-22.555 16.187-38.383 40.168-43.286a4.745 4.745 0 0 0 3.793-4.648v-25.46a4.76 4.76 0 0 1 4.759-4.759h17.23a4.76 4.76 0 0 1 4.759 4.759v25.658a4.74 4.74 0 0 0 3.825 4.656';

  window.ELMoneyBagLogo = function (size = 32, cls = '') {
    return `<svg class="moneybag-logo ${cls}" xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512" aria-hidden="true">
      <path fill="#EDCE83" d="${MB_BAG_PATH}"/>
      <path fill="#AA8F4D" d="${MB_MARK_PATH}"/>
    </svg>`;
  };

  /* White Money-Bag Logo Filling Smoothly with Animated Golden-Liquid Waves */
  window.ELMoneyBagLiquidSVG = function (size = 148) {
    return `<svg class="mb-liquid-svg" xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512" aria-hidden="true">
      <defs>
        <clipPath id="mbLiquidClip">
          <path d="${MB_BAG_PATH}"/>
        </clipPath>
        <linearGradient id="mbGoldGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#F6C945"/>
          <stop offset="55%" stop-color="#E6A12E"/>
          <stop offset="100%" stop-color="#C7302B"/>
        </linearGradient>
        <linearGradient id="mbWaveBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFE082"/>
          <stop offset="100%" stop-color="#EDB93C"/>
        </linearGradient>
      </defs>
      <!-- Base crisp white money-bag shell -->
      <path fill="#FFFFFF" stroke="#E5DFD7" stroke-width="10" d="${MB_BAG_PATH}"/>
      <!-- Clipped animated liquid wave group (shifts vertically via --fill-y) -->
      <g clip-path="url(#mbLiquidClip)">
        <g class="mb-liquid-level">
          <path class="mb-wave-back" fill="url(#mbWaveBack)" opacity="0.72"
            d="M-512 18 Q-384 -24 -256 18 T0 18 T256 18 T512 18 T768 18 T1024 18 V620 H-512 Z"/>
          <path class="mb-wave-front" fill="url(#mbGoldGrad)"
            d="M-512 28 Q-384 64 -256 28 T0 28 T256 28 T512 28 T768 28 T1024 28 V620 H-512 Z"/>
        </g>
      </g>
      <!-- Inner emblem & subtle outline layered on top so silhouette stays sharp -->
      <path fill="#7A5A12" opacity="0.28" d="${MB_MARK_PATH}"/>
      <path fill="none" stroke="#C7302B" stroke-width="6" stroke-opacity="0.32" d="${MB_BAG_PATH}"/>
    </svg>`;
  };

  /* Real multicolour Google "G" SVG logo */
  window.ELGoogleGLogo = function (size = 18) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" style="flex-shrink:0;">
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/>
      <path fill="#FF3D00" d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>
      <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/>
    </svg>`;
  };

  window.ELIllustrations = {
    kiranaHero: () => `
      <svg viewBox="0 0 420 290" fill="none" xmlns="http://www.w3.org/2000/svg" class="hero-svg" aria-hidden="true">
        <rect x="20" y="24" width="380" height="242" rx="22" fill="#FFFFFF" stroke="#E8E4DE"/>
        <line x1="44" y1="226" x2="376" y2="226" stroke="#2B1B20" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="76" y="106" width="168" height="120" rx="6" fill="#FAF8F5" stroke="#2B1B20" stroke-width="1.8"/>
        <path d="M64 108 L80 74 H240 L256 108 Z" fill="#FFFFFF" stroke="#2B1B20" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M64 108 C64 118 76 122 86 122 C96 122 104 116 108 108 C112 116 120 122 130 122 C140 122 148 116 152 108 C156 116 164 122 174 122 C184 122 192 116 196 108 C200 116 208 122 218 122 C228 122 238 118 256 108" stroke="#C7302B" stroke-width="2.2" fill="#FDF1F1"/>
        <line x1="112" y1="74" x2="108" y2="108" stroke="#2B1B20" stroke-width="1.5"/>
        <line x1="160" y1="74" x2="152" y2="108" stroke="#2B1B20" stroke-width="1.5"/>
        <line x1="208" y1="74" x2="196" y2="108" stroke="#2B1B20" stroke-width="1.5"/>
        <rect x="94" y="138" width="66" height="54" rx="6" fill="#FFFFFF" stroke="#2B1B20" stroke-width="1.6"/>
        <line x1="94" y1="158" x2="160" y2="158" stroke="#2B1B20" stroke-width="1.3"/>
        <line x1="94" y1="176" x2="160" y2="176" stroke="#2B1B20" stroke-width="1.3"/>
        <rect x="102" y="146" width="12" height="12" rx="2" fill="#E3F8EC" stroke="#00A76F" stroke-width="1.2"/>
        <rect x="118" y="144" width="14" height="14" rx="2" fill="#FDF1F1" stroke="#C7302B" stroke-width="1.2"/>
        <rect x="137" y="148" width="14" height="10" rx="2" fill="#FFF3D4" stroke="#FFAB00" stroke-width="1.2"/>
        <rect x="176" y="142" width="48" height="84" rx="4" fill="#FFFFFF" stroke="#2B1B20" stroke-width="1.6"/>
        <circle cx="185" cy="184" r="2.5" fill="#C7302B"/>
        <g class="hero-float-card">
          <rect x="266" y="60" width="118" height="86" rx="14" fill="#E3F8EC" stroke="#00A76F" stroke-width="1.5"/>
          <circle cx="297" cy="96" r="18" stroke="#C8EEDB" stroke-width="4" fill="none"/>
          <circle cx="297" cy="96" r="18" stroke="#00A76F" stroke-width="4" stroke-dasharray="100 120" stroke-linecap="round" fill="none" transform="rotate(-90 297 96)"/>
          <text x="297" y="101" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="800" fill="#004B50">88</text>
          <text x="323" y="92" font-family="Inter, sans-serif" font-size="10" font-weight="700" fill="#007867">APPROVED</text>
          <text x="323" y="106" font-family="Inter, sans-serif" font-size="9.5" font-weight="700" fill="#004B50">Rs 14.9L</text>
          <rect x="279" y="126" width="90" height="8" rx="4" fill="#FFFFFF"/>
          <rect x="279" y="126" width="76" height="8" rx="4" fill="#00A76F"/>
        </g>
        <g class="hero-float-pill">
          <rect x="266" y="162" width="118" height="50" rx="12" fill="#EFE4FD" stroke="#7635DC" stroke-width="1.4"/>
          <circle cx="286" cy="187" r="10" fill="#FFFFFF"/>
          <path d="M282 187 L285 190 L291 183" stroke="#7635DC" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="303" y="183" font-family="Inter, sans-serif" font-size="10" font-weight="700" fill="#27097A">Bank Ready</text>
          <text x="303" y="197" font-family="Inter, sans-serif" font-size="9" fill="#5B21B6">13 languages</text>
        </g>
      </svg>`,
    emptyState: () => `
      <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
        <circle cx="36" cy="36" r="32" fill="#F7F5F2" stroke="#E6E3DC"/>
        <rect x="24" y="20" width="24" height="32" rx="4" fill="#FFFFFF" stroke="#2B1B20" stroke-width="1.8"/>
        <line x1="29" y1="29" x2="43" y2="29" stroke="#C7302B" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="29" y1="36" x2="41" y2="36" stroke="#2B1B20" stroke-width="1.5" stroke-linecap="round"/>
        <line x1="29" y1="43" x2="37" y2="43" stroke="#8C8982" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`,
  };
})();
