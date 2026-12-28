/* EasyLoan AI — Lucide-style 24px Thin-Line + Animated SVG Icons & Indian Minimalist Illustrations
 * Consistent 24x24 viewBox, stroke-width 1.8, round caps/joins (lucide.dev / allsvgicons.com animated style)
 */
(function () {
  const ICONS = {
    'store': '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
    'landmark': '<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
    'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    'scan-line': '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path class="scan-beam" d="M7 12h10"/>',
    'gauge': '<path d="M3.34 19a10 10 0 1 1 17.32 0"/><path class="gauge-needle" d="m12 14 4-4"/>',
    'shield-check': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path class="shield-tick" d="m9 12 2 2 4-4"/>',
    'wallet': '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    'languages': '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
    'layout-dashboard': '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    'clipboard-check': '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    'settings': '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
    'upload': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><g class="upload-arrow"><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></g>',
    'download': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    'check-circle': '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'refresh-cw': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    'bar-chart-3': '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    'folder-open': '<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
    'home': '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    'sparkles': '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
    'building-2': '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'check': '<path d="M20 6 9 17l-5-5"/>',
    'menu': '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    'bell': '<path class="bell-body" d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    'eye': '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    'globe': '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    'briefcase': '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
    'key-round': '<path d="M2 18v3c0 .6.4 1 1 1h4v-3h3v-3h2l1.4-1.4a6.5 6.5 0 1 0-4-4Z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
    'printer': '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
    'trending-up': '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    'trending-down': '<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>',
    'activity': '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    'zap': '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>'
  };

  window.ELIcon = function (name, size = 18, cls = '') {
    const body = ICONS[name] || ICONS['file-text'];
    return `<svg class="el-icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  };

  window.ELIllustrations = {
    kiranaHero: () => `
      <svg viewBox="0 0 420 290" fill="none" xmlns="http://www.w3.org/2000/svg" class="hero-svg" aria-hidden="true">
        <rect x="20" y="24" width="380" height="242" rx="20" fill="#F7F5F2" stroke="#E6E3DC"/>
        <line x1="44" y1="226" x2="376" y2="226" stroke="#141414" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="76" y="106" width="168" height="120" rx="6" fill="#FFFFFF" stroke="#141414" stroke-width="1.8"/>
        <path d="M64 108 L80 74 H240 L256 108 Z" fill="#FFFFFF" stroke="#141414" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M64 108 C64 118 76 122 86 122 C96 122 104 116 108 108 C112 116 120 122 130 122 C140 122 148 116 152 108 C156 116 164 122 174 122 C184 122 192 116 196 108 C200 116 208 122 218 122 C228 122 238 118 256 108" stroke="#C7302B" stroke-width="2.2" fill="#FDF1F1"/>
        <line x1="112" y1="74" x2="108" y2="108" stroke="#141414" stroke-width="1.5"/>
        <line x1="160" y1="74" x2="152" y2="108" stroke="#141414" stroke-width="1.5"/>
        <line x1="208" y1="74" x2="196" y2="108" stroke="#141414" stroke-width="1.5"/>
        <rect x="94" y="138" width="66" height="54" rx="6" fill="#F7F5F2" stroke="#141414" stroke-width="1.6"/>
        <line x1="94" y1="158" x2="160" y2="158" stroke="#141414" stroke-width="1.3"/>
        <line x1="94" y1="176" x2="160" y2="176" stroke="#141414" stroke-width="1.3"/>
        <rect x="102" y="146" width="12" height="12" rx="2" fill="#FFFFFF" stroke="#141414" stroke-width="1.2"/>
        <rect x="118" y="144" width="14" height="14" rx="2" fill="#FDF1F1" stroke="#C7302B" stroke-width="1.2"/>
        <rect x="137" y="148" width="14" height="10" rx="2" fill="#FFFFFF" stroke="#141414" stroke-width="1.2"/>
        <rect x="176" y="142" width="48" height="84" rx="4" fill="#FFFFFF" stroke="#141414" stroke-width="1.6"/>
        <circle cx="185" cy="184" r="2.5" fill="#C7302B"/>
        <g class="hero-float-card">
          <rect x="266" y="64" width="114" height="82" rx="14" fill="#FFFFFF" stroke="#141414" stroke-width="1.6"/>
          <circle cx="296" cy="96" r="18" stroke="#EAE7E0" stroke-width="4" fill="none"/>
          <circle class="hero-ring-arc" cx="296" cy="96" r="18" stroke="#00A76F" stroke-width="4" stroke-dasharray="100 120" stroke-linecap="round" fill="none" transform="rotate(-90 296 96)"/>
          <text x="296" y="101" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="800" fill="#141414">88</text>
          <text x="322" y="92" font-family="Inter, sans-serif" font-size="10" font-weight="700" fill="#007867">APPROVED</text>
          <text x="322" y="106" font-family="Inter, sans-serif" font-size="9.5" font-weight="600" fill="#5A5854">Rs 14.9L</text>
          <rect x="278" y="124" width="88" height="10" rx="5" fill="#E3F8EC"/>
          <rect x="278" y="124" width="74" height="10" rx="5" fill="#00A76F"/>
        </g>
        <g class="hero-float-pill">
          <rect x="266" y="162" width="114" height="50" rx="12" fill="#FFFFFF" stroke="#E6E3DC" stroke-width="1.5"/>
          <circle cx="286" cy="187" r="10" fill="#FDF1F1"/>
          <path d="M282 187 L285 190 L291 183" stroke="#C7302B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="303" y="183" font-family="Inter, sans-serif" font-size="10" font-weight="700" fill="#141414">GST + UPI</text>
          <text x="303" y="197" font-family="Inter, sans-serif" font-size="9" fill="#5A5854">p.1–3 cited</text>
        </g>
      </svg>`,
    emptyState: () => `
      <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
        <circle cx="36" cy="36" r="32" fill="#F7F5F2" stroke="#E6E3DC"/>
        <rect x="24" y="20" width="24" height="32" rx="4" fill="#FFFFFF" stroke="#141414" stroke-width="1.8"/>
        <line x1="29" y1="29" x2="43" y2="29" stroke="#C7302B" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="29" y1="36" x2="41" y2="36" stroke="#141414" stroke-width="1.5" stroke-linecap="round"/>
        <line x1="29" y1="43" x2="37" y2="43" stroke="#8C8982" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`,
    loginBrand: () => `
      <svg viewBox="0 0 340 210" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:340px;" aria-hidden="true">
        <rect x="12" y="16" width="316" height="178" rx="18" fill="#FFFFFF" stroke="#E6E3DC"/>
        <path d="M46 154 H294" stroke="#E6E3DC" stroke-width="1.5" stroke-linecap="round"/>
        <polygon points="94 58 134 80 54 80" fill="#F7F5F2" stroke="#141414" stroke-width="1.8" stroke-linejoin="round"/>
        <line x1="66" y1="80" x2="66" y2="128" stroke="#141414" stroke-width="1.8"/>
        <line x1="84" y1="80" x2="84" y2="128" stroke="#141414" stroke-width="1.8"/>
        <line x1="104" y1="80" x2="104" y2="128" stroke="#141414" stroke-width="1.8"/>
        <line x1="122" y1="80" x2="122" y2="128" stroke="#141414" stroke-width="1.8"/>
        <line x1="50" y1="130" x2="138" y2="130" stroke="#C7302B" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M154 96 H192" stroke="#C7302B" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/>
        <path d="M186 90 L194 96 L186 102" stroke="#C7302B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M248 56 L286 72 V102 C286 126 268 140 248 148 C228 140 210 126 210 102 V72 L248 56 Z" fill="#E3F8EC" stroke="#007867" stroke-width="1.8"/>
        <path d="M234 102 L244 112 L264 90" stroke="#00A76F" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
  };
})();
