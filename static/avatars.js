/* EasyLoan AI — Phase 8 Realistic Portrait Avatars with Colourful Role-Coded Rings & Initials Fallback
 * Uses diverse real portrait URLs (randomuser.me) inside mint (Applicant), lavender (Manager),
 * and amber (Admin) ring backdrops, with instant graceful fallback to colourful initials SVG.
 */
(function () {
  const PHOTO_MAP = {
    // Pinned hero businesses & verification personas
    'sri-lakshmi-kirana': 'https://randomuser.me/api/portraits/men/32.jpg',
    'seeded-owner':       'https://randomuser.me/api/portraits/men/32.jpg',
    'demo-owner':         'https://randomuser.me/api/portraits/men/32.jpg',
    'business_owner':     'https://randomuser.me/api/portraits/men/32.jpg',
    'ananya-textiles':    'https://randomuser.me/api/portraits/women/44.jpg',
    'city-mobile-accessories': 'https://randomuser.me/api/portraits/men/52.jpg',
    'ravi-traders':       'https://randomuser.me/api/portraits/men/61.jpg',
    'quickdeals-wholesale': 'https://randomuser.me/api/portraits/men/46.jpg',
    'kaveri-agro':        'https://randomuser.me/api/portraits/women/63.jpg',
    // Extra seeded regional portfolio businesses (gender-matched)
    'kavitha-pharma-chennai':     'https://randomuser.me/api/portraits/women/33.jpg',
    'nandi-dairy-mysuru':         'https://randomuser.me/api/portraits/women/52.jpg',
    'malabar-spices-kochi':       'https://randomuser.me/api/portraits/men/41.jpg',
    'sahyadri-packaging-pune':    'https://randomuser.me/api/portraits/men/36.jpg',
    'bengal-looms-kolkata':       'https://randomuser.me/api/portraits/men/58.jpg',
    'saurashtra-ceramics-rajkot': 'https://randomuser.me/api/portraits/men/64.jpg',
    'deccan-auto-hyderabad':      'https://randomuser.me/api/portraits/men/29.jpg',
    // Bank managers (lavender ring)
    'seeded-manager':     'https://randomuser.me/api/portraits/women/68.jpg',
    'demo-manager':       'https://randomuser.me/api/portraits/women/68.jpg',
    'bank_manager':       'https://randomuser.me/api/portraits/women/68.jpg',
    'mgr-vijayawada':     'https://randomuser.me/api/portraits/men/22.jpg',
    'mgr-pune':           'https://randomuser.me/api/portraits/women/29.jpg',
    'mgr-chennai':        'https://randomuser.me/api/portraits/men/75.jpg',
    // Admin (amber ring)
    'seeded-admin':       'https://randomuser.me/api/portraits/men/83.jpg',
    'super_admin':        'https://randomuser.me/api/portraits/men/83.jpg',
  };

  const ROLE_PALETTES = {
    applicant: { bg: '#E3F8EC', fg: '#007867', ring: '#00A76F' },
    manager:   { bg: '#EFE4FD', fg: '#5B21B6', ring: '#7635DC' },
    admin:     { bg: '#FFF3D4', fg: '#92400E', ring: '#FFAB00' },
  };

  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function detectRoleType(seed, roleHint) {
    if (roleHint) {
      const rh = String(roleHint).toLowerCase();
      if (rh.includes('admin')) return 'admin';
      if (rh.includes('manager') || rh.includes('mgr') || rh.includes('bank')) return 'manager';
      return 'applicant';
    }
    const s = String(seed || '').toLowerCase();
    if (s.includes('admin') || s.startsWith('sc-adm')) return 'admin';
    if (s.includes('mgr') || s.includes('manager') || s.startsWith('sc-mgr')) return 'manager';
    return 'applicant';
  }

  function getInitials(label) {
    const clean = String(label || 'EL').trim().replace(/[^a-zA-Z0-9\s]/g, '');
    const parts = clean.split(/\s+/).filter(Boolean);
    if (!parts.length) return 'EL';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  const BIZ_PHOTO_MAP = {
    'sri lakshmi kirana': 'https://randomuser.me/api/portraits/men/32.jpg',
    'ananya textiles': 'https://randomuser.me/api/portraits/women/44.jpg',
    'city mobile accessories': 'https://randomuser.me/api/portraits/men/52.jpg',
    'ravi traders': 'https://randomuser.me/api/portraits/men/61.jpg',
    'quickdeals wholesale': 'https://randomuser.me/api/portraits/men/46.jpg',
    'kaveri agro supplies': 'https://randomuser.me/api/portraits/women/63.jpg',
    'kavitha medicals': 'https://randomuser.me/api/portraits/women/33.jpg',
    'nandi dairy point': 'https://randomuser.me/api/portraits/women/52.jpg',
    'malabar spice exports': 'https://randomuser.me/api/portraits/men/41.jpg',
    'sahyadri packaging': 'https://randomuser.me/api/portraits/men/36.jpg',
    'bengal heritage looms': 'https://randomuser.me/api/portraits/men/58.jpg',
    'saurashtra tile hub': 'https://randomuser.me/api/portraits/men/64.jpg',
    'deccan auto spares': 'https://randomuser.me/api/portraits/men/29.jpg',
  };

  const FEMALE_FIRST_NAMES = new Set([
    'lakshmi', 'ananya', 'anitha', 'anita', 'sunita', 'kavitha', 'kavita', 'padma', 'priya', 'meena', 'rekha',
    'geetha', 'geeta', 'sita', 'seeta', 'deepa', 'divya', 'neha', 'pooja', 'puja', 'swathi', 'swati',
    'jyothi', 'jyoti', 'sneha', 'radha', 'usha', 'asha', 'shanti', 'kalyani', 'bhavani', 'madhavi',
    'sarita', 'nirmala', 'sushma', 'vani', 'mala', 'uma', 'rani', 'latha', 'lata', 'shobha', 'archana',
    'revathi', 'sandhya', 'vaishali', 'shreya', 'roopa', 'rupa', 'seema', 'mamta', 'manju', 'sujata',
    'vasudha', 'hema', 'bindu', 'nalini', 'chitra', 'jayashree', 'indira', 'savita', 'vijaya', 'renuka',
    'gayatri', 'tanvi', 'aarti', 'arti', 'komal', 'nikita', 'palak', 'kriti', 'ruchi', 'payal', 'shikha',
    'sonal', 'tejaswini', 'harika', 'keerthi', 'sravani', 'yamini', 'varsha', 'sruthi', 'ramya', 'pavani',
    'aruna', 'sudha', 'pushpa', 'kalpana', 'sharda', 'leela', 'tara', 'maya', 'zoya', 'fatima', 'ayesha',
    'sana', 'farha', 'naziya', 'rubina', 'shabana', 'parveen', 'farida', 'nasreen', 'salma', 'meera',
    'devika', 'nisha', 'reshma', 'bindiya', 'sonali', 'bhavna', 'kajal', 'preeti', 'priti', 'rhea', 'nandini',
  ]);
  const MALE_FIRST_NAMES = new Set([
    'ravi', 'imran', 'srinivas', 'vikramaditya', 'vikram', 'arjun', 'rajesh', 'suresh', 'ramesh',
    'mahesh', 'dinesh', 'ganesh', 'naresh', 'mukesh', 'hitesh', 'ritesh', 'nitin', 'sachin', 'rahul',
    'rohit', 'mohit', 'amit', 'sumit', 'ankit', 'deepak', 'alok', 'ashok', 'vinod', 'manoj', 'anil',
    'sunil', 'sanjay', 'vijay', 'ajay', 'kiran', 'arun', 'varun', 'tarun', 'karthik', 'kartik', 'pranav',
    'venkat', 'prakash', 'mohan', 'gopal', 'krishna', 'rama', 'shiva', 'aditya', 'surya', 'hari', 'raghu',
    'salman', 'irfan', 'farhan', 'rizwan', 'tariq', 'yusuf', 'adil', 'faisal', 'harpreet', 'gurpreet',
    'manpreet', 'jaspreet', 'amardeep', 'balwinder', 'satish', 'girish', 'harish', 'manish', 'kishore',
    'nikhil', 'harsha', 'santosh', 'gaurav', 'prashant', 'subrata', 'harshad', 'imtiyaz', 'mathew',
  ]);

  function guessGender(seed, label) {
    const full = String(label || '').trim().toLowerCase();
    if (full.includes('lakshmi narayana') || full.includes('lakshmi rao')) return 'men';
    const first = full.split(/\s+/)[0] || '';
    if (MALE_FIRST_NAMES.has(first)) return 'men';
    if (FEMALE_FIRST_NAMES.has(first)) return 'women';
    if (first && (first.endsWith('devi') || first.endsWith('wati') || first.endsWith('bai') || first.endsWith('kumari') || first.endsWith('lakshmi'))) return 'women';
    return (hashSeed(String(seed || label || 'user')) % 2 === 0) ? 'men' : 'women';
  }

  function resolvePhotoUrl(seed, label = '') {
    const key = String(seed || '').toLowerCase();
    if (PHOTO_MAP[key]) return PHOTO_MAP[key];
    const lblKey = String(label || '').trim().toLowerCase();
    if (BIZ_PHOTO_MAP[lblKey]) return BIZ_PHOTO_MAP[lblKey];
    for (const [bName, url] of Object.entries(BIZ_PHOTO_MAP)) {
      if (lblKey && lblKey.includes(bName)) return url;
    }
    const h = hashSeed(key || 'user');
    const gender = guessGender(key, label);
    const idx = (h % 72) + 10;
    return `https://randomuser.me/api/portraits/${gender}/${idx}.jpg`;
  }

  window.ELIdentities = {
    'sri-lakshmi-kirana': {
      id: 'sri-lakshmi-kirana',
      business_name: 'Sri Lakshmi Kirana',
      owner_name: 'Lakshmi Narayana Rao',
      sample_filename: 'sri_lakshmi_kirana_pack.pdf',
      score: 88,
    },
    'ananya-textiles': {
      id: 'ananya-textiles',
      business_name: 'Ananya Textiles',
      owner_name: 'Ananya Reddy',
      sample_filename: 'ananya_textiles_pack.pdf',
      score: 68,
    },
    'city-mobile-accessories': {
      id: 'city-mobile-accessories',
      business_name: 'City Mobile Accessories',
      owner_name: 'Imran Shaik',
      sample_filename: 'city_mobile_accessories_pack.pdf',
      score: 64,
    },
    'ravi-traders': {
      id: 'ravi-traders',
      business_name: 'Ravi Traders',
      owner_name: 'Ravi Kumar',
      sample_filename: 'ravi_traders_pack.pdf',
      score: 41,
    },
    'quickdeals-wholesale': {
      id: 'quickdeals-wholesale',
      business_name: 'QuickDeals Wholesale',
      owner_name: 'Srinivas Prasad',
      sample_filename: 'quickdeals_wholesale_pack.pdf',
      score: 62,
    },
    'kaveri-agro': {
      id: 'kaveri-agro',
      business_name: 'Kaveri Agro Supplies',
      owner_name: 'Padma Venkat',
      sample_filename: 'kaveri_agro_pack.pdf',
      score: 92,
    },
  };

  window.ELIdentityByFilename = function (filename) {
    const fn = String(filename || '').toLowerCase();
    return Object.values(window.ELIdentities).find(
      (x) => fn && (x.sample_filename === fn || fn.includes(x.id.replace(/-/g, '_')) || fn.includes(x.id))
    ) || null;
  };

  window.ELAvatar = function (seed, size = 38, alt = '', roleHint = '', photoUrl = '') {
    const rType = detectRoleType(seed, roleHint);
    const pal = ROLE_PALETTES[rType];
    const url = photoUrl || resolvePhotoUrl(seed, alt);
    const initials = getInitials(alt || seed);
    const label = String(alt || seed || 'User').replace(/"/g, '&quot;');
    const fontSize = Math.max(10, Math.round(size * 0.36));

    return `<span class="el-avatar-wrap avatar-ring-${rType}" style="width:${size}px;height:${size}px;background:${pal.bg};color:${pal.fg};font-size:${fontSize}px;" title="${label}">
      <span class="el-avatar-initials" aria-hidden="true">${initials}</span>
      <img src="${url}" alt="${label}" decoding="async" referrerpolicy="no-referrer"
           onerror="this.style.display='none';" onload="this.style.opacity='1';if(this.previousElementSibling)this.previousElementSibling.style.visibility='hidden';" />
    </span>`;
  };
})();
