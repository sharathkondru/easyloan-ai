/* EasyLoan AI — Oreo-Design-Avatar Style Flat Illustrated Indian SVG Avatars
 * Zero external image dependencies. Warm Indian skin tones, hair, bindi/glasses/beard,
 * kurta/saree/blazer variety. Crisp vector SVG on a 64x64 grid.
 */
(function () {
  const PRESETS = {
    'sri-lakshmi-kirana': { bg: '#F4EAE6', skin: '#C68642', hair: '#1E1B18', shirt: '#C7302B', style: 'male_mustache', glasses: true },
    'ananya-textiles':    { bg: '#EFEBE4', skin: '#D49A6A', hair: '#1C1917', shirt: '#1E3A5F', style: 'female_bun', bindi: true },
    'city-mobile-accessories': { bg: '#ECEAE5', skin: '#B8763E', hair: '#18181B', shirt: '#262626', style: 'male_beard', glasses: false },
    'ravi-traders':       { bg: '#F3EFEA', skin: '#A66A38', hair: '#1F1B18', shirt: '#3A5A40', style: 'male_short', glasses: false },
    'quickdeals-wholesale': { bg: '#F8ECEC', skin: '#C88E5B', hair: '#272320', shirt: '#6B2737', style: 'male_short', glasses: true },
    'kaveri-agro-foods':  { bg: '#EEF2EC', skin: '#BA7E48', hair: '#1E1B18', shirt: '#2F4858', style: 'female_waves', bindi: true },
    'kavitha-pharma-chennai': { bg: '#EFECE8', skin: '#9F6438', hair: '#171514', shirt: '#0F4C5C', style: 'female_bun', glasses: true, bindi: true },
    'nandi-dairy-mysuru': { bg: '#F2EFE9', skin: '#B27442', hair: '#1E1B18', shirt: '#7F4F24', style: 'male_mustache', glasses: false },
    'malabar-spices-kochi': { bg: '#EDF1EF', skin: '#9E6235', hair: '#161413', shirt: '#1B4332', style: 'female_waves', bindi: false },
    'sahyadri-packaging-pune': { bg: '#F3EFEA', skin: '#C98F5A', hair: '#1C1917', shirt: '#374151', style: 'male_beard', glasses: true },
    'bengal-looms-kolkata': { bg: '#F6EFEA', skin: '#D7A172', hair: '#1C1917', shirt: '#9B2226', style: 'female_bun', bindi: true },
    'saurashtra-ceramics-rajkot': { bg: '#F0EEE9', skin: '#C78E59', hair: '#1B1918', shirt: '#1F2937', style: 'male_short', glasses: true },
    'deccan-auto-hyderabad': { bg: '#EFECE8', skin: '#A96B3B', hair: '#18181B', shirt: '#4A4E69', style: 'male_beard', glasses: false },
    'business_owner':     { bg: '#FDF1F1', skin: '#C68642', hair: '#1C1917', shirt: '#C7302B', style: 'female_waves', bindi: true },
    'bank_manager':       { bg: '#EFECE7', skin: '#BA7E48', hair: '#1B1A19', shirt: '#141414', style: 'male_short', glasses: true, tie: true },
    'super_admin':        { bg: '#EAE7E1', skin: '#B57742', hair: '#27272A', shirt: '#18181B', style: 'male_beard', glasses: true, tie: true },
    'seeded-owner':       { bg: '#F4EAE6', skin: '#C68642', hair: '#1E1B18', shirt: '#C7302B', style: 'male_mustache', glasses: true },
    'seeded-manager':     { bg: '#EFEBE4', skin: '#D49A6A', hair: '#1C1917', shirt: '#1E3A5F', style: 'female_bun', bindi: true },
    'seeded-admin':       { bg: '#EAE7E1', skin: '#B57742', hair: '#27272A', shirt: '#18181B', style: 'male_beard', glasses: true, tie: true },
    'mgr-vijayawada':     { bg: '#F2EFE9', skin: '#B27442', hair: '#1E1B18', shirt: '#2F4858', style: 'male_short', glasses: false, tie: true },
    'mgr-pune':           { bg: '#F5EFEA', skin: '#CE9664', hair: '#1C1917', shirt: '#3A5A40', style: 'female_waves', bindi: true },
    'mgr-chennai':        { bg: '#ECEAE5', skin: '#9E6235', hair: '#171514', shirt: '#1F2937', style: 'male_mustache', glasses: true, tie: true }
  };

  function hashKey(str) {
    let h = 0;
    const s = String(str || 'owner');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }

  function pickPreset(key) {
    if (PRESETS[key]) return PRESETS[key];
    const keys = Object.keys(PRESETS);
    return PRESETS[keys[hashKey(key) % keys.length]];
  }

  window.ELAvatar = function (key, size = 40, label = '') {
    const p = pickPreset(key);
    const hairBack =
      p.style === 'female_bun'
        ? `<circle cx="32" cy="14" r="7" fill="${p.hair}"/><path d="M18 30 C18 16 46 16 46 30 V35 H18 Z" fill="${p.hair}"/>`
        : p.style === 'female_waves'
          ? `<path d="M16 32 C16 14 48 14 48 32 V44 C44 46 20 46 16 44 Z" fill="${p.hair}"/>`
          : `<path d="M19 28 C19 15 45 15 45 28 V31 H19 Z" fill="${p.hair}"/>`;

    const hairFront =
      p.style === 'female_bun' || p.style === 'female_waves'
        ? `<path d="M20 26 C24 18 40 18 44 26 C40 22 24 22 20 26 Z" fill="${p.hair}"/>`
        : `<path d="M20 25 C22 16 42 16 44 25 C40 21 30 20 20 25 Z" fill="${p.hair}"/>`;

    const facial =
      p.style === 'male_beard'
        ? `<path d="M22 33 C22 42 42 42 42 33 C40 38 24 38 22 33 Z" fill="${p.hair}" opacity="0.9"/><path d="M27 36 Q32 38 37 36" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" fill="none"/>`
        : p.style === 'male_mustache'
          ? `<path d="M27 34 Q32 31.5 37 34" stroke="${p.hair}" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M29 37.5 Q32 39 35 37.5" stroke="#141414" stroke-width="1.3" stroke-linecap="round" fill="none"/>`
          : `<path d="M28 36.5 Q32 39.5 36 36.5" stroke="#141414" stroke-width="1.5" stroke-linecap="round" fill="none"/>`;

    const glasses = p.glasses
      ? `<rect x="23" y="27" width="7.5" height="5.5" rx="2" fill="none" stroke="#141414" stroke-width="1.4"/><rect x="33.5" y="27" width="7.5" height="5.5" rx="2" fill="none" stroke="#141414" stroke-width="1.4"/><line x1="30.5" y1="29.5" x2="33.5" y2="29.5" stroke="#141414" stroke-width="1.4"/>`
      : '';

    const bindi = p.bindi ? `<circle cx="32" cy="25.2" r="1.3" fill="#C7302B"/>` : '';
    const tie = p.tie ? `<polygon points="30 46 34 46 35 60 32 63 29 60" fill="#C7302B"/>` : '';

    return `
      <svg class="el-avatar" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" role="img" aria-label="${label || key}">
        <circle cx="32" cy="32" r="31" fill="${p.bg}" stroke="#E6E3DC" stroke-width="1.5"/>
        <clipPath id="avc-${hashKey(key + size)}"><circle cx="32" cy="32" r="30.2"/></clipPath>
        <g clip-path="url(#avc-${hashKey(key + size)})">
          ${hairBack}
          <!-- Shoulders / Kurta / Blazer -->
          <path d="M12 64 C13 50 21 45 32 45 C43 45 51 50 52 64 Z" fill="${p.shirt}"/>
          <path d="M26 45 L32 52 L38 45" fill="#FFFFFF" opacity="0.88"/>
          ${tie}
          <!-- Neck -->
          <rect x="28" y="39" width="8" height="8" rx="3" fill="${p.skin}"/>
          <!-- Ears -->
          <circle cx="20.5" cy="31" r="2.6" fill="${p.skin}"/>
          <circle cx="43.5" cy="31" r="2.6" fill="${p.skin}"/>
          <!-- Face -->
          <rect x="21" y="19" width="22" height="23" rx="11" fill="${p.skin}"/>
          ${hairFront}
          <!-- Eyes -->
          <circle cx="27" cy="29.8" r="1.5" fill="#141414"/>
          <circle cx="37" cy="29.8" r="1.5" fill="#141414"/>
          ${bindi}
          ${glasses}
          ${facial}
        </g>
      </svg>`;
  };
})();
