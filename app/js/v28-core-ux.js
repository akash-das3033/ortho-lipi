/* =========================================================
   অর্থলিপি (Ortho Lipi) v2.8 Final — Core UX Master Module
   • English-Only Digits & Clean Settings (Removed BN/Vibration)
   • 24+ Theme Colors Modal • 54 Animated 3D TopBar Themes + Auto
   • Slim Home Card (Direct Month Picker Tab) + TopBar Streak 🔥
   • Compact Data Backup Modal + Bangla-Safe Multi-Page PDF
   • Universal Search Engine • Monthly Overall Budget Bar
   ========================================================= */
window.App = window.App || {};

(function () {
  const U = () => App.Utils;
  const S = () => App.State;
  const DB = () => App.DB;
  const IC = () => App.Icons;

  const RECENT_SEARCH_KEY = 'ortholipi_recent_searches_v28';
  const LAST_SCENE_KEY = 'ortholipi_last_scene_idx_v28';

  /* =======================================================
     #2. ২৪টি প্রিমিয়াম থিম ও বাটন রঙ
     ======================================================= */
  const PRO_ACCENTS = [
    { key: 'emerald', name: 'এমেরাল্ড', c1: '#059669', c2: '#047857' },
    { key: 'ocean', name: 'ওশান ব্লু', c1: '#2563eb', c2: '#1e40af' },
    { key: 'purple', name: 'রয়্যাল পার্পল', c1: '#7c3aed', c2: '#5b21b6' },
    { key: 'sunset', name: 'সানসেট', c1: '#ea580c', c2: '#c2410c' },
    { key: 'teal', name: 'টিল গ্রিন', c1: '#0d9488', c2: '#0f766e' },
    { key: 'rose', name: 'রোজ রেড', c1: '#e11d48', c2: '#be123c' },
    { key: 'indigo', name: 'ইন্ডিগো', c1: '#4f46e5', c2: '#3730a3' },
    { key: 'sky', name: 'স্কাই ব্লু', c1: '#0284c7', c2: '#0369a1' },
    { key: 'cyan', name: 'সায়ান', c1: '#0891b2', c2: '#0e7490' },
    { key: 'forest', name: 'ফরেস্ট', c1: '#15803d', c2: '#166534' },
    { key: 'lime', name: 'অলিভ গ্রিন', c1: '#65a30d', c2: '#4d7c0f' },
    { key: 'amber', name: 'অ্যাম্বার', c1: '#d97706', c2: '#b45309' },
    { key: 'gold', name: 'গোল্ডেন', c1: '#ca8a04', c2: '#a16207' },
    { key: 'crimson', name: 'ক্রিমসন', c1: '#dc2626', c2: '#991b1b' },
    { key: 'pink', name: 'হট পিঙ্ক', c1: '#db2777', c2: '#9d174d' },
    { key: 'fuchsia', name: 'ম্যাজেন্টা', c1: '#c026d3', c2: '#86198f' },
    { key: 'violet', name: 'ভায়োলেট', c1: '#9333ea', c2: '#6b21a8' },
    { key: 'cobalt', name: 'কোবাল্ট', c1: '#1d4ed8', c2: '#1e3a8a' },
    { key: 'mint', name: 'মিন্ট', c1: '#10b981', c2: '#047857' },
    { key: 'coral', name: 'কোরাল', c1: '#f97316', c2: '#c2410c' },
    { key: 'ruby', name: 'রুবি', c1: '#be123c', c2: '#881337' },
    { key: 'plum', name: 'প্লাম', c1: '#7e22ce', c2: '#581c87' },
    { key: 'bronze', name: 'ব্রোঞ্জ', c1: '#92400e', c2: '#78350f' },
    { key: 'slate', name: 'স্লেট ডার্ক', c1: '#475569', c2: '#334155' }
  ];

  /* =======================================================
     #3. ৫৪টি প্রিমিয়াম 3D অ্যানিমেটেড টপ-বার থিম (১০০% অফলাইন)
     ======================================================= */
  const SCENE_SPECS = [
    // রাত ও মহাকাশ (14)
    ['moon_royal', 'পূর্ণিমার রাত', 'night', 'moon', '#071026', '#132b5e', '#1e407a', '#e0f2fe', '#7dd3fc'],
    ['moon_crimson', 'রক্তিম চাঁদ', 'night', 'moon', '#1a0612', '#4c0519', '#881337', '#fecdd3', '#fb7185'],
    ['moon_emerald', 'সবুজ জ্যোৎস্না', 'night', 'moon', '#021c17', '#064e3b', '#065f46', '#d1fae5', '#34d399'],
    ['moon_violet', 'বেগুনি নিশি', 'night', 'moon', '#12082b', '#311068', '#4c1d95', '#ede9fe', '#a78bfa'],
    ['moon_gold', 'সোনালী চাঁদ', 'night', 'moon', '#171105', '#422006', '#713f12', '#fef08a', '#facc15'],
    ['moon_ice', 'তুষার রাত', 'night', 'moon', '#081b2e', '#0c4a6e', '#075985', '#f0f9ff', '#38bdf8'],
    ['neb_cosmos', 'কসমিক নেবুলা', 'night', 'nebula', '#050816', '#1e1b4b', '#312e81', '#c084fc', '#38bdf8'],
    ['neb_galaxy', 'মিল্কিওয়ে গ্যালাক্সি', 'night', 'nebula', '#09071a', '#2e1065', '#4a044e', '#f472b6', '#818cf8'],
    ['neb_emerald', 'এমেরাল্ড গ্যালাক্সি', 'night', 'nebula', '#021514', '#064e3b', '#115e59', '#5eead4', '#34d399'],
    ['neb_solar', 'সোলার নোভা', 'night', 'nebula', '#1a0805', '#7c2d12', '#450a0a', '#fb923c', '#facc15'],
    ['aur_green', 'নর্দার্ন অরোরা', 'night', 'aurora', '#04151f', '#0b2d3c', '#1b1b4b', '#34d399', '#38bdf8'],
    ['aur_pink', 'গোলাপী অরোরা', 'night', 'aurora', '#140826', '#3b0764', '#500724', '#f472b6', '#a855f7'],
    ['aur_gold', 'সুবর্ণ অরোরা', 'night', 'aurora', '#121208', '#362709', '#1f2937', '#fde047', '#34d399'],
    ['aur_arctic', 'আর্কটিক লাইটস', 'night', 'aurora', '#031525', '#0c4a6e', '#1e3a8a', '#67e8f9', '#818cf8'],

    // প্রকৃতি ও পাহাড় (14)
    ['sun_hills', 'সূর্যাস্তের পাহাড়', 'nature', 'sunrays', '#3b1647', '#9d174d', '#f97316', '#fde047', '#fb923c'],
    ['sun_dawn', 'হিমালয় ভোর', 'nature', 'sunrays', '#1e1b4b', '#4338ca', '#ec4899', '#fbcfe8', '#818cf8'],
    ['sun_desert', 'সোনালী মরুভূমি', 'nature', 'sunrays', '#451a03', '#b45309', '#f59e0b', '#fef3c7', '#fbbf24'],
    ['sun_alpine', 'সবুজ উপত্যকা', 'nature', 'sunrays', '#052e16', '#15803d', '#0d9488', '#bbf7d0', '#34d399'],
    ['sun_autumn', 'শরতের বিকেল', 'nature', 'sunrays', '#431407', '#9a3412', '#dc2626', '#fed7aa', '#fb923c'],
    ['sun_lavender', 'ল্যাভেন্ডার আকাশ', 'nature', 'sunrays', '#2e1065', '#6d28d9', '#db2777', '#f5d0fe', '#c084fc'],
    ['fire_forest', 'জোনাকি বন', 'nature', 'fireflies', '#042322', '#065f46', '#115e59', '#fef08a', '#4ade80'],
    ['fire_mystic', 'মায়াবী অরণ্য', 'nature', 'fireflies', '#0f172a', '#1e3a8a', '#312e81', '#93c5fd', '#c4b5fd'],
    ['fire_amber', 'বসন্ত সন্ধ্যা', 'nature', 'fireflies', '#271205', '#78350f', '#92400e', '#fde68a', '#fb923c'],
    ['fire_berry', 'রক্তিম অরণ্য', 'nature', 'fireflies', '#250715', '#701a3c', '#831843', '#fbcfe8', '#fda4af'],
    ['pet_sakura', 'সাকুরা বসন্ত', 'nature', 'petals', '#3b0724', '#9d174d', '#ec4899', '#fce7f3', '#f9a8d4'],
    ['pet_snow', 'তুষারপাত', 'nature', 'petals', '#0f172a', '#1e3a5f', '#334155', '#f8fafc', '#bae6fd'],
    ['pet_gold', 'সোনালী পাতা', 'nature', 'petals', '#241404', '#713f12', '#a16207', '#fef08a', '#fcd34d'],
    ['pet_mint', 'শিশির সকাল', 'nature', 'petals', '#042f2e', '#0f766e', '#14b8a6', '#ccfbf1', '#5eead4'],

    // সমুদ্র ও আকাশ (13)
    ['oc_deep', 'গভীর সমুদ্র', 'ocean', 'ocean', '#082032', '#0e4d64', '#0f766e', '#fef9c3', '#2dd4bf'],
    ['oc_coral', 'কোরাল সাগর', 'ocean', 'ocean', '#0c2340', '#1d4ed8', '#0284c7', '#bae6fd', '#38bdf8'],
    ['oc_sunset', 'সাগরতীরে সূর্যাস্ত', 'ocean', 'ocean', '#31103f', '#9f1239', '#ea580c', '#fde047', '#fb7185'],
    ['oc_lagoon', 'নীল লেগুন', 'ocean', 'ocean', '#042f2e', '#0d9488', '#06b6d4', '#cffafe', '#67e8f9'],
    ['oc_midnight', 'মধ্যরাতের ঢেউ', 'ocean', 'ocean', '#020617', '#0f172a', '#1e3a8a', '#e2e8f0', '#60a5fa'],
    ['oc_pearl', 'মুক্তা সাগর', 'ocean', 'ocean', '#1e1b4b', '#4f46e5', '#06b6d4', '#e0e7ff', '#67e8f9'],
    ['rib_royal', 'রয়্যাল সিল্ক', 'ocean', 'ribbons', '#1e1b4b', '#3730a3', '#6d28d9', '#a5b4fc', '#f472b6'],
    ['rib_emerald', 'পান্না তরঙ্গ', 'ocean', 'ribbons', '#022c22', '#047857', '#059669', '#6ee7b7', '#2dd4bf'],
    ['rib_ruby', 'রুবি ওয়েভ', 'ocean', 'ribbons', '#3b0712', '#9f1239', '#e11d48', '#fda4af', '#fb923c'],
    ['rib_sky', 'মেঘমালার আকাশ', 'ocean', 'ribbons', '#0c4a6e', '#0284c7', '#2563eb', '#bae6fd', '#7dd3fc'],
    ['rib_gold', 'সোনালী ঢেউ', 'ocean', 'ribbons', '#1c1917', '#78350f', '#b45309', '#fde047', '#fbbf24'],
    ['rib_orchid', 'অর্কিড প্রবাহ', 'ocean', 'ribbons', '#2e1065', '#7e22ce', '#c026d3', '#f0abfc', '#818cf8'],
    ['rib_slate', 'মিস্টিক গ্রে', 'ocean', 'ribbons', '#0f172a', '#334155', '#475569', '#cbd5e1', '#38bdf8'],

    // প্রিমিয়াম 3D (13)
    ['p3d_cyber', 'সাইবার নিওন 3D', 'pro3d', 'prism3d', '#090d1f', '#1e1b4b', '#312e81', '#22d3ee', '#e879f9'],
    ['p3d_emerald', 'ক্রিস্টাল এমেরাল্ড', 'pro3d', 'prism3d', '#022c22', '#065f46', '#0f766e', '#34d399', '#a7f3d0'],
    ['p3d_gold', 'রয়্যাল গোল্ড 3D', 'pro3d', 'prism3d', '#18130a', '#422006', '#713f12', '#fbbf24', '#fef08a'],
    ['p3d_ruby', 'ডায়মন্ড রুবি 3D', 'pro3d', 'prism3d', '#240511', '#881337', '#be123c', '#fb7185', '#fecdd3'],
    ['p3d_sapphire', 'স্যাফায়ার প্রিজম', 'pro3d', 'prism3d', '#081a3b', '#1e3a8a', '#1d4ed8', '#60a5fa', '#93c5fd'],
    ['p3d_amethyst', 'অ্যামেথিস্ট 3D', 'pro3d', 'prism3d', '#190a36', '#4c1d95', '#6d28d9', '#c084fc', '#e9d5ff'],
    ['p3d_obsidian', 'ব্ল্যাক গোল্ড 3D', 'pro3d', 'prism3d', '#09090b', '#18181b', '#27272a', '#f59e0b', '#fde68a'],
    ['orb_glass', 'গ্লাস অর্ব 3D', 'pro3d', 'orbs3d', '#0f172a', '#1e3a8a', '#0f766e', '#38bdf8', '#34d399'],
    ['orb_velvet', 'ভেলভেট অর্ব 3D', 'pro3d', 'orbs3d', '#1e0b2e', '#581c87', '#9d174d', '#f472b6', '#c084fc'],
    ['orb_sunset', 'গ্লোয়িং সান 3D', 'pro3d', 'orbs3d', '#2b0d06', '#9a3412', '#c2410c', '#fb923c', '#fde047'],
    ['orb_jade', 'জেড স্টোন 3D', 'pro3d', 'orbs3d', '#022c22', '#047857', '#0d9488', '#2dd4bf', '#6ee7b7'],
    ['orb_cobalt', 'কোবাল্ট গ্লো 3D', 'pro3d', 'orbs3d', '#081229', '#1e40af', '#4338ca', '#818cf8', '#38bdf8'],
    ['orb_rose', 'রোজ কোয়ার্টজ 3D', 'pro3d', 'orbs3d', '#2d0818', '#831843', '#be185d', '#f9a8d4', '#fda4af']
  ];

  function buildSceneSVG(spec, uidSuffix = '') {
    const [id, , , style, c1, c2, c3, a1, a2] = spec;
    const g = `g_${id}_${uidSuffix}`;
    let layers = '';

    if (style === 'moon') {
      layers = `
        <radialGradient id="${g}_gl" cx="56%" cy="44%" r="32%">
          <stop offset="0%" stop-color="${a1}" stop-opacity="0.9"/><stop offset="45%" stop-color="${a2}" stop-opacity="0.28"/><stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
        </radialGradient>
        <rect width="480" height="110" fill="url(#${g}_gl)"/>
        <g class="sc-float"><circle cx="272" cy="46" r="21" fill="${a1}" opacity="0.92"/><circle cx="266" cy="41" r="4" fill="${a2}" opacity="0.45"/></g>
        <g fill="#fff" class="sc-twinkle"><circle cx="42" cy="20" r="1.2"/><circle cx="112" cy="28" r="1.5"/><circle cx="192" cy="18" r="1.1"/><circle cx="348" cy="22" r="1.4"/><circle cx="428" cy="26" r="1.2"/></g>
        <g fill="#fff" class="sc-twinkle-2"><circle cx="76" cy="42" r="1"/><circle cx="156" cy="36" r="1.2"/><circle cx="386" cy="40" r="1.3"/><circle cx="452" cy="16" r="1"/></g>
        <path class="sc-drift" d="M-20 110 L-20 76 Q80 54 175 74 T360 70 T500 66 L500 110 Z" fill="${c1}" opacity="0.65"/>
        <path d="M0 110 L0 88 Q120 72 240 88 T480 82 L480 110 Z" fill="#020617" opacity="0.72"/>
      `;
    } else if (style === 'aurora') {
      layers = `
        <linearGradient id="${g}_aw" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${a1}" stop-opacity="0.08"/><stop offset="35%" stop-color="${a1}" stop-opacity="0.72"/>
          <stop offset="70%" stop-color="${a2}" stop-opacity="0.6"/><stop offset="100%" stop-color="${a1}" stop-opacity="0.1"/>
        </linearGradient>
        <path class="sc-wave-1" d="M-30 50 C80 8 180 78 290 24 C370 -8 430 56 510 18 L510 74 C410 92 320 44 210 78 C110 100 40 58 -30 78 Z" fill="url(#${g}_aw)"/>
        <path class="sc-wave-2" d="M-20 68 C100 32 220 88 350 42 C410 22 460 58 500 40 L500 88 L-20 88 Z" fill="${a2}" opacity="0.22"/>
        <g fill="#fff" class="sc-twinkle"><circle cx="58" cy="18" r="1.2"/><circle cx="164" cy="24" r="1.1"/><circle cx="256" cy="15" r="1.5"/><circle cx="364" cy="22" r="1.2"/><circle cx="438" cy="16" r="1.3"/></g>
        <path d="M0 110 L62 76 L138 92 L222 68 L302 90 L388 72 L456 88 L480 76 L480 110 Z" fill="#020617" opacity="0.78"/>
      `;
    } else if (style === 'nebula') {
      layers = `
        <g class="sc-pulse"><ellipse cx="165" cy="48" rx="115" ry="38" fill="${a1}" opacity="0.26"/><ellipse cx="330" cy="54" rx="125" ry="36" fill="${a2}" opacity="0.24"/></g>
        <g class="sc-float-slow"><circle cx="305" cy="46" r="17" fill="${a1}" opacity="0.55"/><ellipse cx="305" cy="46" rx="34" ry="8" fill="none" stroke="${a2}" stroke-width="2" opacity="0.65" transform="rotate(-14 305 46)"/></g>
        <g fill="#fff" class="sc-twinkle"><circle cx="34" cy="22" r="1.3"/><circle cx="94" cy="64" r="1"/><circle cx="148" cy="26" r="1.6"/><circle cx="232" cy="34" r="1.2"/><circle cx="394" cy="24" r="1.5"/><circle cx="446" cy="52" r="1.2"/></g>
        <g fill="${a1}" class="sc-twinkle-2"><circle cx="68" cy="38" r="1.5"/><circle cx="204" cy="70" r="1.4"/><circle cx="356" cy="66" r="1.6"/><circle cx="422" cy="18" r="1.2"/></g>
      `;
    } else if (style === 'sunrays') {
      layers = `
        <g class="sc-spin-slow" opacity="0.22">
          <polygon points="240,52 190,-30 220,-30" fill="${a1}"/><polygon points="240,52 270,-30 300,-30" fill="${a1}"/>
          <polygon points="240,52 460,10 460,42" fill="${a1}"/><polygon points="240,52 20,10 20,42" fill="${a1}"/>
          <polygon points="240,52 380,140 345,140" fill="${a1}"/><polygon points="240,52 110,140 145,140" fill="${a1}"/>
        </g>
        <g class="sc-float"><circle cx="240" cy="62" r="24" fill="${a1}" opacity="0.86"/><circle cx="240" cy="62" r="38" fill="${a2}" opacity="0.28"/></g>
        <path class="sc-drift" d="M-20 110 L-20 72 Q90 46 190 74 T380 66 T500 72 L500 110 Z" fill="${c2}" opacity="0.7"/>
        <path d="M0 110 L0 86 Q130 68 250 86 T480 80 L480 110 Z" fill="${c1}" opacity="0.86"/>
      `;
    } else if (style === 'fireflies') {
      layers = `
        <g class="sc-rise" fill="${a1}"><circle cx="72" cy="48" r="2.6" opacity="0.85"/><circle cx="176" cy="36" r="2.2" opacity="0.9"/><circle cx="288" cy="50" r="2.8" opacity="0.85"/><circle cx="378" cy="32" r="2.4" opacity="0.9"/><circle cx="436" cy="48" r="2" opacity="0.8"/></g>
        <g class="sc-float-slow" fill="${a2}"><circle cx="122" cy="60" r="2"/><circle cx="234" cy="28" r="2.4"/><circle cx="332" cy="62" r="2.2"/><circle cx="412" cy="60" r="1.8"/></g>
        <path class="sc-drift-rev" d="M-20 110 Q100 62 210 82 T410 70 T500 84 L500 110 Z" fill="${c1}" opacity="0.72"/>
        <path d="M0 110 L0 90 Q140 74 270 92 T480 84 L480 110 Z" fill="#020617" opacity="0.78"/>
      `;
    } else if (style === 'petals') {
      layers = `
        <g class="sc-rise" fill="${a1}" opacity="0.82">
          <ellipse cx="78" cy="36" rx="5" ry="2.5" transform="rotate(-25 78 36)"/><ellipse cx="168" cy="54" rx="4.5" ry="2.2" transform="rotate(20 168 54)"/>
          <ellipse cx="264" cy="32" rx="5.5" ry="2.6" transform="rotate(-15 264 32)"/><ellipse cx="362" cy="48" rx="4.8" ry="2.4" transform="rotate(30 362 48)"/>
          <ellipse cx="436" cy="28" rx="4.5" ry="2.2" transform="rotate(-20 436 28)"/>
        </g>
        <g class="sc-float-slow" fill="${a2}" opacity="0.65">
          <circle cx="116" cy="28" r="2.8"/><circle cx="218" cy="64" r="2.4"/><circle cx="318" cy="62" r="3"/><circle cx="404" cy="68" r="2.2"/>
        </g>
        <path class="sc-wave-1" d="M-20 110 Q110 74 240 88 T500 78 L500 110 Z" fill="${c1}" opacity="0.58"/>
      `;
    } else if (style === 'ocean') {
      layers = `
        <g class="sc-float"><circle cx="312" cy="34" r="15" fill="${a1}" opacity="0.88"/></g>
        <path class="sc-wave-1" d="M-30 68 Q45 50 120 68 T270 68 T420 68 T540 68 L540 110 L-30 110 Z" fill="${a2}" opacity="0.32"/>
        <path class="sc-wave-2" d="M-30 80 Q55 64 140 80 T310 80 T480 78 L520 110 L-30 110 Z" fill="${c2}" opacity="0.72"/>
        <path class="sc-wave-1" d="M-30 92 Q70 78 170 92 T370 90 T520 92 L520 110 L-30 110 Z" fill="${c1}" opacity="0.86"/>
      `;
    } else if (style === 'ribbons') {
      layers = `
        <path class="sc-wave-1" d="M-40 30 C80 -10 180 86 310 28 C390 -4 450 56 520 20" fill="none" stroke="${a1}" stroke-width="22" stroke-linecap="round" opacity="0.28"/>
        <path class="sc-wave-2" d="M-40 72 C100 18 220 98 350 48 C420 22 470 72 520 50" fill="none" stroke="${a2}" stroke-width="18" stroke-linecap="round" opacity="0.32"/>
        <path class="sc-drift" d="M-30 92 C110 48 250 104 400 66 C450 54 480 68 520 62 L520 110 L-30 110 Z" fill="${a1}" opacity="0.16"/>
      `;
    } else if (style === 'prism3d') {
      layers = `
        <g class="sc-cube-3d" opacity="0.36">
          <polygon points="150,24 186,40 150,56 114,40" fill="${a1}"/>
          <polygon points="114,40 150,56 150,86 114,70" fill="${a2}"/>
          <polygon points="186,40 150,56 150,86 186,70" fill="#ffffff" opacity="0.45"/>
        </g>
        <g class="sc-float-slow" opacity="0.34">
          <polygon points="348,18 392,38 348,58 304,38" fill="${a2}"/>
          <polygon points="304,38 348,58 348,92 304,72" fill="${a1}"/>
          <polygon points="392,38 348,58 348,92 392,72" fill="#ffffff" opacity="0.4"/>
        </g>
        <g class="sc-float" opacity="0.25">
          <polygon points="248,46 276,60 248,74 220,60" fill="#ffffff"/>
        </g>
      `;
    } else {
      // orbs3d
      layers = `
        <radialGradient id="${g}_o1" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.85"/><stop offset="45%" stop-color="${a1}" stop-opacity="0.65"/><stop offset="100%" stop-color="${c2}" stop-opacity="0.15"/></radialGradient>
        <radialGradient id="${g}_o2" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.8"/><stop offset="50%" stop-color="${a2}" stop-opacity="0.6"/><stop offset="100%" stop-color="${c1}" stop-opacity="0.15"/></radialGradient>
        <circle class="sc-float" cx="148" cy="54" r="34" fill="url(#${g}_o1)"/>
        <circle class="sc-float-slow" cx="344" cy="48" r="42" fill="url(#${g}_o2)"/>
        <circle class="sc-cube-3d" cx="246" cy="72" r="22" fill="url(#${g}_o1)" opacity="0.75"/>
      `;
    }

    return `
      <svg viewBox="0 0 480 110" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${g}_bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${c1}"/><stop offset="55%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/>
          </linearGradient>
        </defs>
        <rect width="480" height="110" fill="url(#${g}_bg)"/>
        ${layers}
      </svg>
    `;
  }

  const TOPBAR_SCENES = SCENE_SPECS.map((spec) => ({
    id: spec[0],
    name: spec[1],
    cat: spec[2],
    statusColor: spec[4],
    spec
  }));

  let activeScene = TOPBAR_SCENES[0];
  let heroState = { mode: 'month', monthKey: '' };
  let sceneFilterCat = 'all';
  let monthPickerYear = new Date().getFullYear();
  let searchState = { query: '', scope: 'all', extraCache: null };

  function isEn() {
    return Boolean(S() && S().settings && S().settings.appLang === 'en');
  }

  function hexToRgba(hex, alpha) {
    const h = hex.replace('#', '');
    return `rgba(${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)}, ${alpha})`;
  }

  function normSearch(str) {
    return U().normalizeDigits(String(str || '')).toLowerCase().trim();
  }

  function highlightMatch(text, query) {
    const safeText = U().escapeHtml(text || '');
    const q = String(query || '').trim();
    if (!q) return safeText;
    try {
      const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return safeText.replace(new RegExp(`(${escapedQ})`, 'gi'), '<mark class="us-mark">$1</mark>');
    } catch (_) {
      return safeText;
    }
  }

  /* =======================================================
     #6. FORCE ENGLISH DIGITS GLOBALLY (৳ 1,500)
     ======================================================= */
  function enforceEnglishDigits() {
    if (!U()) return;
    U().toDigits = function (str) {
      return U().normalizeDigits(String(str ?? ''));
    };
    if (S() && S().settings) {
      S().settings.bnDigits = false;
    }
  }

  /* =======================================================
     #2 & #3. APPLY 24+ ACCENT COLORS & 54 ANIMATED TOPBAR SCENES
     ======================================================= */
  function applyProAccent() {
    const key = (S() && S().settings && S().settings.accent) || 'emerald';
    const found = PRO_ACCENTS.find((a) => a.key === key) || PRO_ACCENTS[0];
    const root = document.documentElement;
    root.setAttribute('data-accent', found.key);
    root.style.setProperty('--primary', found.c1);
    root.style.setProperty('--primary-dark', found.c2);
    root.style.setProperty('--primary-soft', hexToRgba(found.c1, 0.13));
    root.style.setProperty('--appbar-bg', `linear-gradient(135deg, ${found.c1} 0%, ${found.c2} 100%)`);
    try {
      const fb = JSON.parse(localStorage.getItem('ortholipi_fast_boot_v1') || '{}') || {};
      fb.accent = found.key;
      fb.primary = found.c1;
      fb.primaryDark = found.c2;
      fb.primarySoft = hexToRgba(found.c1, 0.13);
      localStorage.setItem('ortholipi_fast_boot_v1', JSON.stringify(fb));
    } catch (_) {}
  }

  function pickInitialTopbarScene() {
    const locked = S() && S().settings ? S().settings.topbarSceneLock : 'auto';
    if (locked && locked !== 'auto') {
      const found = TOPBAR_SCENES.find((sc) => sc.id === locked);
      if (found) { activeScene = found; return; }
    }
    const prevIdx = Number(localStorage.getItem(LAST_SCENE_KEY) ?? -1);
    let nextIdx = Math.floor(Math.random() * TOPBAR_SCENES.length);
    if (nextIdx === prevIdx) nextIdx = (nextIdx + 1) % TOPBAR_SCENES.length;
    localStorage.setItem(LAST_SCENE_KEY, String(nextIdx));
    activeScene = TOPBAR_SCENES[nextIdx] || TOPBAR_SCENES[0];
  }

  function applyTopbarScene() {
    /* v3.4.0: Never overwrite native StatusBar or meta theme-color when modern v3.0 top bar is active (eliminates green flash!) */
    if (document.documentElement.getAttribute('data-v303-ctx-bar') === 'on' || document.getElementById('v30-ctx-topbar')) {
      return;
    }
    const sceneEl = document.getElementById('app-bar-scene');
    if (sceneEl && activeScene) {
      sceneEl.innerHTML = buildSceneSVG(activeScene.spec, 'hdr');
    }
  }

  /* =======================================================
     #4 & #10. TOPBAR BRANDING + STREAK PILL (🔥 সংখ্যা)
     ======================================================= */
  function updateBrandAndStreak() {
    const titleEl = document.getElementById('app-brand-title');
    if (titleEl) titleEl.textContent = isEn() ? 'Ortho Lipi' : 'অর্থলিপি';

    /* টপ বারে স্ট্রিক চিহ্ন ও সংখ্যা */
    const brandRow = document.querySelector('.app-brand-row');
    if (brandRow && S()) {
      let pill = document.getElementById('topbar-streak-pill');
      if (!pill) {
        pill = document.createElement('button');
        pill.type = 'button';
        pill.id = 'topbar-streak-pill';
        pill.className = 'topbar-streak-pill no-translate';
        pill.title = 'হিসাব রাখার ধারাবাহিকতা';
        brandRow.appendChild(pill);
      }
      const streak = S().getLoggingStreak ? S().getLoggingStreak() : 0;
      pill.innerHTML = `${IC().render('svg:flame', 'ui-svg ui-svg-sm')}<span>${streak}</span>`;
      pill.onclick = () => {
        U().toast(streak > 0
          ? `টানা ${streak} দিন ধরে নিয়মিত হিসাব রাখছেন!`
          : 'আজ একটি লেনদেন যোগ করে ধারাবাহিকতা শুরু করুন!');
      };
    }

    const badgeBtn = document.getElementById('account-switcher-btn');
    const nameEl = document.getElementById('active-account-name');
    if (badgeBtn && nameEl && S() && S().accounts && S().accounts.length) {
      const activeAcc = S().accounts.find((a) => a.id === S().activeAccountId) || S().accounts[0];
      const isNonDefault = activeAcc && activeAcc.id !== S().accounts[0].id;
      nameEl.textContent = activeAcc ? activeAcc.name : 'ব্যক্তিগত হিসাব';
      badgeBtn.classList.toggle('hidden', !isNonDefault);
    }
  }

  /* =======================================================
     #10 & #11. SLIM COMPACT HOME HERO CARD (DIRECT MONTH TAB)
     ======================================================= */
  function computeHeroMetrics() {
    if (!heroState.monthKey) heroState.monthKey = U().currentMonthKey();
    const allTx = S().getAccountTransactions();
    const todayISO = U().todayISO();

    if (heroState.mode === 'today') {
      let income = 0, expense = 0;
      allTx.forEach((t) => {
        if (t.date !== todayISO) return;
        if (t.type === 'income') income += U().safeNum(t.amount);
        if (t.type === 'expense') expense += U().safeNum(t.amount);
      });
      return { mainVal: income - expense, income, expense, remaining: income - expense };
    }

    if (heroState.mode === 'total') {
      let income = 0, expense = 0;
      allTx.forEach((t) => {
        if (t.type === 'income') income += U().safeNum(t.amount);
        if (t.type === 'expense') expense += U().safeNum(t.amount);
      });
      const totalBal = S().getTotalBalance();
      return { mainVal: totalBal, income, expense, remaining: totalBal };
    }

    const sum = S().getMonthSummary(heroState.monthKey);
    return { mainVal: sum.net, income: sum.income, expense: sum.expense, remaining: sum.net };
  }

  function renderSlimHeroCard() {
    const home = document.getElementById('view-home');
    if (!home) return;
    const oldHero = home.querySelector('.hero-card');
    if (!oldHero) return;

    if (!heroState.monthKey) heroState.monthKey = U().currentMonthKey();
    const m = computeHeroMetrics();
    const isPrivate = Boolean(S().settings.privacyMode);
    const monthLabel = U().formatMonthBn(heroState.monthKey);

    oldHero.className = 'hero-card v28-hero';
    oldHero.innerHTML = `
      <div class="v28-hero-tabs">
        <button type="button" class="v28-hero-tab ${heroState.mode === 'today' ? 'active' : ''}" onclick="App.V28.setHeroMode('today')">আজ</button>
        <button type="button" class="v28-hero-tab ${heroState.mode === 'month' ? 'active' : ''}" onclick="App.V28.onMonthTabClick()">${U().escapeHtml(monthLabel)} ▾</button>
        <button type="button" class="v28-hero-tab ${heroState.mode === 'total' ? 'active' : ''}" onclick="App.V28.setHeroMode('total')">মোট</button>
      </div>

      <div class="v28-hero-main-row">
        <div class="v28-hero-balance">${U().formatMoney(m.mainVal)}</div>
        <div class="v28-hero-actions">
          <button type="button" class="v28-mini-icon-btn" title="ব্যালেন্স লুকান / দেখান" onclick="App.UI.togglePrivacyMode()">
            ${isPrivate ? IC().eyeOff : IC().eye}
          </button>
          <button type="button" class="v28-mini-icon-btn" title="উইজেট সাজান" onclick="App.UI.openWidgetCustomizerModal()">
            ${IC().render('svg:grid', 'ui-svg ui-svg-sm')}
          </button>
        </div>
      </div>

      <div class="v28-hero-stats-3">
        <div class="v28-stat-box">
          <div class="v28-stat-lbl">⬇ আয়</div>
          <div class="v28-stat-val">${U().formatMoney(m.income)}</div>
        </div>
        <div class="v28-stat-box">
          <div class="v28-stat-lbl">⬆ ব্যয়</div>
          <div class="v28-stat-val">${U().formatMoney(m.expense)}</div>
        </div>
        <div class="v28-stat-box">
          <div class="v28-stat-lbl">● অবশিষ্ট</div>
          <div class="v28-stat-val">${U().formatMoney(m.remaining)}</div>
        </div>
      </div>
    `;
  }

  /* =======================================================
     MONTHLY OVERALL BUDGET BAR & DAILY SAFE SPEND
     ======================================================= */
  function getOverallBudgetLimit() {
    const map = (S().settings && S().settings.overallBudgets) || {};
    return U().safeNum(map[S().activeAccountId] || 0);
  }

  function injectMonthlyBudgetCard() {
    const home = document.getElementById('view-home');
    if (!home) return;
    const old = document.getElementById('v28-monthly-budget-card');
    if (old) old.remove();

    const curMonth = U().currentMonthKey();
    const limit = getOverallBudgetLimit();
    const summary = S().getMonthSummary(curMonth);
    const spent = U().safeNum(summary.expense);

    const card = document.createElement('div');
    card.id = 'v28-monthly-budget-card';

    if (limit <= 0) {
      card.className = 'card v28-budget-card';
      card.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;';
      card.innerHTML = `
        <div style="min-width:0;">
          <div style="font-weight:700;font-size:0.86rem;">মাসিক খরচের বাজেট লিমিট</div>
          <div class="setting-sub">লিমিট সেট করলে ৮০% পেরোলেই সতর্কতা পাবেন</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" style="flex-shrink:0;" onclick="App.V28.openOverallBudgetModal()">সেট করুন</button>
      `;
    } else {
      const pct = Math.round((spent / limit) * 100);
      const remaining = limit - spent;
      const isDanger = pct >= 100;
      const isWarn = pct >= 80 && pct < 100;
      const cls = isDanger ? 'danger' : isWarn ? 'warn' : '';
      const barCls = isDanger ? 'danger' : isWarn ? 'warning' : 'income';
      const statusBadge = isDanger
        ? '<span class="badge badge-expense">বাজেট অতিক্রম!</span>'
        : isWarn
          ? '<span class="badge badge-warning">80%+ সতর্কতা</span>'
          : `<span class="badge badge-income">${pct}%</span>`;

      const { endObj } = S().getCycleRange(curMonth);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const daysLeft = Math.max(1, Math.floor((endObj - today) / 86400000) + 1);
      const dailySafe = remaining > 0 ? Math.floor(remaining / daysLeft) : 0;

      const dailyText = remaining >= 0
        ? `বাকি <strong>${daysLeft} দিনে</strong> প্রতিদিন গড়ে <strong>${U().formatMoney(dailySafe)}</strong> খরচ করলে বাজেট ঠিক থাকবে।`
        : `বাজেটের চেয়ে <strong>${U().formatMoney(Math.abs(remaining))}</strong> বেশি খরচ হয়েছে (বাকি ${daysLeft} দিন)।`;

      card.className = `card v28-budget-card ${cls}`;
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px;">
          <div style="font-weight:700;font-size:0.88rem;">মাসিক বাজেট (${U().formatMonthBn(curMonth)})</div>
          <div style="display:flex;align-items:center;gap:6px;">
            ${statusBadge}
            <button type="button" class="section-action" style="font-size:0.78rem;" onclick="App.V28.openOverallBudgetModal()">এডিট</button>
          </div>
        </div>
        <div class="pct-top" style="font-size:0.82rem;margin-bottom:5px;">
          <span>খরচ: <strong>${U().formatMoney(spent)}</strong> / ${U().formatMoney(limit)}</span>
          <span style="color:${remaining >= 0 ? 'var(--income)' : 'var(--expense)'};">
            ${remaining >= 0 ? 'বাকি: ' + U().formatMoney(remaining) : 'অতিরিক্ত: ' + U().formatMoney(Math.abs(remaining))}
          </span>
        </div>
        <div class="pct-track"><div class="pct-fill ${barCls}" style="width:${Math.min(pct, 100)}%"></div></div>
        <div class="v28-budget-daily">${dailyText}</div>
      `;
    }

    const anchor = document.getElementById('hisab-home-note-banner')
      || document.getElementById('student-hub-home-bar')
      || home.querySelector('.hero-card');
    if (anchor && anchor.parentNode === home) anchor.insertAdjacentElement('afterend', card);
    else home.prepend(card);
  }

  /* =======================================================
     #9. BANGLA-SAFE MULTI-PAGE OFFLINE PDF BACKUP GENERATOR
     ======================================================= */
  function buildMultiPagePdfBlob(pages) {
    const pdfW = 595.28;
    const pdfH = 841.89;
    const enc = new TextEncoder();
    const parts = [];
    const offsets = {};
    let len = 0;

    const pushStr = (s) => { const b = enc.encode(s); parts.push(b); len += b.length; };
    const pushBytes = (b) => { parts.push(b); len += b.length; };
    const startObj = (n) => { offsets[n] = len; pushStr(`${n} 0 obj\n`); };

    pushStr('%PDF-1.4\n');
    const pageObjNums = [];
    let nextId = 3;
    const pageRecords = pages.map((p) => {
      const pId = nextId++;
      const imId = nextId++;
      const cId = nextId++;
      pageObjNums.push(pId);
      return { ...p, pId, imId, cId };
    });

    startObj(1); pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    startObj(2); pushStr(`<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageObjNums.length} >>\nendobj\n`);

    pageRecords.forEach((rec) => {
      const binStr = atob(rec.jpegUrl.split(',')[1]);
      const jpgBytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) jpgBytes[i] = binStr.charCodeAt(i);

      startObj(rec.pId);
      pushStr(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfW} ${pdfH}] /Resources << /XObject << /Im0 ${rec.imId} 0 R >> >> /Contents ${rec.cId} 0 R >>\nendobj\n`);

      startObj(rec.imId);
      pushStr(`<< /Type /XObject /Subtype /Image /Width ${rec.w} /Height ${rec.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpgBytes.length} >>\nstream\n`);
      pushBytes(jpgBytes);
      pushStr('\nendstream\nendobj\n');

      const stream = `q\n${pdfW} 0 0 ${pdfH} 0 0 cm\n/Im0 Do\nQ\n`;
      startObj(rec.cId);
      pushStr(`<< /Length ${stream.length} >>\nstream\n${stream}endstream\nendobj\n`);
    });

    const totalObjs = nextId;
    const xrefPos = len;
    pushStr(`xref\n0 ${totalObjs}\n0000000000 65535 f \n`);
    for (let i = 1; i < totalObjs; i++) {
      pushStr(String(offsets[i] || 0).padStart(10, '0') + ' 00000 n \n');
    }
    pushStr(`trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }

  function wrapCanvasText(ctx, text, maxW, maxLines = 2) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    if (!words.length) return [''];
    const lines = [];
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = cur + ' ' + words[i];
      if (ctx.measureText(test).width <= maxW) {
        cur = test;
      } else {
        lines.push(cur);
        cur = words[i];
        if (lines.length >= maxLines - 1) break;
      }
    }
    lines.push(cur);
    return lines.slice(0, maxLines);
  }

  async function generateBanglaSafePdfBackup() {
    U().toast('PDF ব্যাকআপ তৈরি হচ্ছে...');
    try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (_) {}

    const W = 1240;
    const H = 1754;
    const FONT = '"Hind Siliguri", "Noto Sans Bengali", sans-serif';
    const pages = [];

    const createPage = () => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      return { c, ctx };
    };

    const acc = S().accounts.find((a) => a.id === S().activeAccountId);
    const wallets = S().getAccountWallets();
    const allTx = S().getAccountTransactions();
    const openDebts = S().debts.filter((d) => d.accountId === S().activeAccountId && !d.settled);

    let totalInc = 0, totalExp = 0;
    allTx.forEach((t) => {
      if (t.type === 'income') totalInc += U().safeNum(t.amount);
      if (t.type === 'expense') totalExp += U().safeNum(t.amount);
    });
    const totalBal = S().getTotalBalance();

    let cur = createPage();
    let ctx = cur.ctx;
    let y = 0;

    const finalizePage = () => {
      pages.push(cur);
      cur = createPage();
      ctx = cur.ctx;
      y = 90;
    };

    const ensureSpace = (neededH) => {
      if (y + neededH > H - 105) {
        finalizePage();
        return true;
      }
      return false;
    };

    /* Page 1 Header Banner */
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, 200);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 44px ${FONT}`;
    ctx.fillText('অর্থলিপি (Ortho Lipi) — সম্পূর্ণ হিসাব ব্যাকআপ', 56, 84);
    ctx.font = `500 26px ${FONT}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(`ব্যবহারকারী: ${S().settings.profileName || 'ব্যবহারকারী'}  •  খাতা: ${acc ? acc.name : 'ব্যক্তিগত হিসাব'}`, 56, 134);
    ctx.fillText(`তারিখ: ${U().formatDateBn(U().todayISO())}  •  মোট লেনদেন: ${allTx.length}টি`, 56, 174);

    /* Summary Cards */
    y = 236;
    const boxes = [
      { lbl: 'বর্তমান ব্যালেন্স', val: U().formatMoneyVisible(totalBal), col: '#0f172a' },
      { lbl: 'সর্বমোট আয়', val: U().formatMoneyVisible(totalInc), col: '#059669' },
      { lbl: 'সর্বমোট ব্যয়', val: U().formatMoneyVisible(totalExp), col: '#dc2626' }
    ];
    boxes.forEach((b, i) => {
      const bx = 56 + i * 384;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(bx, y, 360, 122);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, y, 360, 122);
      ctx.fillStyle = '#64748b';
      ctx.font = `600 23px ${FONT}`;
      ctx.fillText(b.lbl, bx + 20, y + 44);
      ctx.fillStyle = b.col;
      ctx.font = `700 32px ${FONT}`;
      ctx.fillText(b.val, bx + 20, y + 96);
    });
    y += 162;

    /* Wallets Section */
    ctx.fillStyle = '#0f172a';
    ctx.font = `700 30px ${FONT}`;
    ctx.fillText('ওয়ালেট ব্যালেন্স সমূহ', 56, y);
    y += 22;
    wallets.forEach((w, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const wx = 56 + col * 576;
      const wy = y + row * 64;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(wx, wy, 552, 52);
      ctx.strokeStyle = '#e2e8f0';
      ctx.strokeRect(wx, wy, 552, 52);
      ctx.fillStyle = '#1e293b';
      ctx.font = `600 24px ${FONT}`;
      ctx.fillText(w.name, wx + 18, wy + 34);
      ctx.textAlign = 'right';
      ctx.font = `700 24px ${FONT}`;
      ctx.fillText(U().formatMoneyVisible(S().getWalletBalance(w.id)), wx + 534, wy + 34);
      ctx.textAlign = 'left';
    });
    y += Math.ceil(wallets.length / 2) * 64 + 44;

    /* Transactions Table */
    const drawTxHeader = () => {
      ctx.fillStyle = '#0f172a';
      ctx.font = `700 30px ${FONT}`;
      ctx.fillText('লেনদেনের বিস্তারিত বিবরণী', 56, y);
      y += 20;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(56, y, W - 112, 50);
      ctx.fillStyle = '#0f172a';
      ctx.font = `700 23px ${FONT}`;
      ctx.fillText('তারিখ', 72, y + 34);
      ctx.fillText('ধরন', 250, y + 34);
      ctx.fillText('বিবরণ ও ক্যাটাগরি', 370, y + 34);
      ctx.fillText('ওয়ালেট', 820, y + 34);
      ctx.textAlign = 'right';
      ctx.fillText('টাকা', W - 72, y + 34);
      ctx.textAlign = 'left';
      y += 54;
    };

    ensureSpace(140);
    drawTxHeader();

    const typeLabels = { income: 'আয়', expense: 'ব্যয়', transfer: 'ট্রান্সফার' };
    allTx.forEach((t, idx) => {
      const cat = t.type === 'transfer' ? 'ওয়ালেট ট্রান্সফার' : ((S().getCategory(t.categoryId) || {}).name || 'অন্যান্য');
      const wal = t.type === 'transfer'
        ? `${(S().getWallet(t.walletId) || {}).name || ''} → ${(S().getWallet(t.toWalletId) || {}).name || ''}`
        : ((S().getWallet(t.walletId) || {}).name || '');
      const desc = t.note ? `${cat} — ${t.note}` : cat;

      ctx.font = `500 22px ${FONT}`;
      const descLines = wrapCanvasText(ctx, desc, 425, 2);
      const rowH = descLines.length > 1 ? 80 : 54;

      if (ensureSpace(rowH + 10)) {
        drawTxHeader();
      }

      if (idx % 2 === 1) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(56, y, W - 112, rowH);
      }
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.strokeRect(56, y, W - 112, rowH);

      ctx.fillStyle = '#334155';
      ctx.font = `500 21px ${FONT}`;
      ctx.fillText(String(t.date || ''), 72, y + 34);

      ctx.fillStyle = t.type === 'income' ? '#059669' : t.type === 'expense' ? '#dc2626' : '#2563eb';
      ctx.font = `700 21px ${FONT}`;
      ctx.fillText(typeLabels[t.type] || t.type, 250, y + 34);

      ctx.fillStyle = '#0f172a';
      ctx.font = `500 22px ${FONT}`;
      descLines.forEach((ln, li) => ctx.fillText(ln, 370, y + 33 + li * 30));

      ctx.fillStyle = '#475569';
      ctx.font = `500 20px ${FONT}`;
      const walLines = wrapCanvasText(ctx, wal, 175, 1);
      ctx.fillText(walLines[0], 820, y + 34);

      ctx.textAlign = 'right';
      ctx.fillStyle = t.type === 'income' ? '#059669' : t.type === 'expense' ? '#dc2626' : '#2563eb';
      ctx.font = `700 22px ${FONT}`;
      const sign = t.type === 'income' ? '+' : t.type === 'expense' ? '-' : '';
      ctx.fillText(`${sign}${U().formatMoneyVisible(t.amount)}`, W - 72, y + 34);
      ctx.textAlign = 'left';

      y += rowH;
    });

    if (!allTx.length) {
      ctx.fillStyle = '#64748b';
      ctx.font = `500 24px ${FONT}`;
      ctx.fillText('এই খাতায় এখনো কোনো লেনদেন সংরক্ষিত নেই।', 72, y + 42);
      y += 64;
    }

    /* Open Debts if any */
    if (openDebts.length) {
      y += 38;
      ensureSpace(120);
      ctx.fillStyle = '#0f172a';
      ctx.font = `700 28px ${FONT}`;
      ctx.fillText('চলমান দেনা-পাওনা', 56, y);
      y += 22;
      openDebts.forEach((d) => {
        ensureSpace(58);
        const rem = Math.max(0, U().safeNum(d.amount) - U().safeNum(d.paidAmount));
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(56, y, W - 112, 48);
        ctx.strokeStyle = '#e2e8f0';
        ctx.strokeRect(56, y, W - 112, 48);
        ctx.fillStyle = '#0f172a';
        ctx.font = `600 22px ${FONT}`;
        ctx.fillText(`${d.personName} (${d.type === 'receivable' ? 'পাওনা' : 'দেনা'})${d.note ? ' — ' + d.note : ''}`, 72, y + 32);
        ctx.textAlign = 'right';
        ctx.fillStyle = d.type === 'receivable' ? '#059669' : '#dc2626';
        ctx.font = `700 22px ${FONT}`;
        ctx.fillText(`বাকি: ${U().formatMoneyVisible(rem)}`, W - 72, y + 32);
        ctx.textAlign = 'left';
        y += 52;
      });
    }

    pages.push(cur);

    /* Add page numbers to every page */
    const pdfPages = pages.map((p, i) => {
      const pctx = p.ctx;
      pctx.fillStyle = '#64748b';
      pctx.font = `500 20px ${FONT}`;
      pctx.textAlign = 'center';
      pctx.fillText(`Ortho Lipi v${window.APP_VERSION || '2.8'}  •  পৃষ্ঠা ${i + 1} / ${pages.length}`, W / 2, H - 42);
      pctx.textAlign = 'left';
      return { w: W, h: H, jpegUrl: p.c.toDataURL('image/jpeg', 0.9) };
    });

    const blob = buildMultiPagePdfBlob(pdfPages);
    U().downloadFile(`OrthoLipi_Backup_${U().todayISO()}.pdf`, blob, 'application/pdf');
    U().toast('PDF ব্যাকআপ সফলভাবে তৈরি হয়েছে!');
  }

  /* =======================================================
     #1, #2, #3, #6, #7, #8, #9. CLEAN SETTINGS ORCHESTRATOR
     ======================================================= */
  let isCleaningSettings = false;

  function cleanAndUpgradeSettings() {
    const more = document.getElementById('view-more');
    if (!more || isCleaningSettings) return;
    isCleaningSettings = true;

    try {
      const cards = Array.from(more.querySelectorAll(':scope > .card'));
      const firstCard = cards[0];
      const appearanceCard = cards.find((c) => c.querySelector('#settings-dark-toggle'));

      /* #4. অ্যাকাউন্ট সুইচার কার্ড (প্রোফাইল কার্ডের নিচে) */
      if (firstCard && !document.getElementById('v28-settings-account-card')) {
        const activeAcc = S().accounts.find((a) => a.id === S().activeAccountId) || S().accounts[0];
        const accCard = document.createElement('div');
        accCard.id = 'v28-settings-account-card';
        accCard.className = 'card';
        accCard.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;cursor:pointer;';
        accCard.onclick = () => App.UI.openAccountModal();
        accCard.innerHTML = `
          <div style="display:flex;align-items:center;gap:11px;min-width:0;">
            <div style="width:40px;height:40px;border-radius:12px;background:var(--primary-soft);color:var(--primary);display:grid;place-items:center;flex-shrink:0;">
              ${IC().render('svg:folder')}
            </div>
            <div style="min-width:0;">
              <div class="setting-sub">সক্রিয় হিসাব খাতা (${S().accounts.length}টি)</div>
              <div style="font-weight:700;font-size:0.96rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${U().escapeHtml(activeAcc ? activeAcc.name : 'ব্যক্তিগত হিসাব')}</div>
            </div>
          </div>
          <span class="badge badge-primary">পরিবর্তন ▾</span>
        `;
        firstCard.insertAdjacentElement('afterend', accCard);
      }

      /* #1. অ্যাপের ভাষা যদি ভুল করে অন্য কার্ডে ঢুকে থাকে, তবে অ্যাপিয়ারেন্স কার্ডে বসানো */
      const langRow = document.getElementById('settings-app-lang-row');
      if (langRow && appearanceCard && langRow.parentElement !== appearanceCard) {
        const darkRow = appearanceCard.querySelector('#settings-dark-toggle')?.closest('.setting-row');
        if (darkRow) darkRow.insertAdjacentElement('afterend', langRow);
        else appearanceCard.appendChild(langRow);
      }

      /* #6. বাংলা সংখ্যা ও হালকা ভাইব্রেশন বাটন দুটি মুছে ফেলা */
      const bnRow = more.querySelector('#settings-bn-digits')?.closest('.setting-row');
      if (bnRow) bnRow.remove();
      const hapRow = more.querySelector('#settings-haptic')?.closest('.setting-row');
      if (hapRow) hapRow.remove();

      /* #2. ২৪+ থিম ও বাটন রঙ (বাইরের গোল রঙ বাদ দিয়ে ক্লিন বাটন) */
      const oldSwatches = more.querySelector('.theme-swatches');
      if (oldSwatches) {
        const row = oldSwatches.closest('.setting-row');
        if (row) {
          const curKey = (S().settings && S().settings.accent) || 'emerald';
          const cur = PRO_ACCENTS.find((a) => a.key === curKey) || PRO_ACCENTS[0];
          row.id = 'v28-color-picker-row';
          row.style.cssText = 'cursor:pointer;';
          row.onclick = () => App.V28.openThemeColorModal();
          row.innerHTML = `
            <div>
              <div class="setting-title">থিম ও বাটন রঙ</div>
              <div class="setting-sub">24টি প্রিমিয়াম রঙ থেকে বেছে নিন</div>
            </div>
            <div style="display:flex;align-items:center;gap:7px;">
              <span style="width:18px;height:18px;border-radius:50%;background:${cur.c1};border:2px solid var(--border);"></span>
              <span style="font-size:0.82rem;font-weight:700;color:var(--primary);">${cur.name}</span>
              <span>›</span>
            </div>
          `;
        }
      }

      /* #3. ৫৪টি 3D অ্যানিমেটেড টপ বার ডাইনামিক থিম (একটি বাটনের ভেতরে) */
      if (appearanceCard && !document.getElementById('v28-topbar-scene-btn-row')) {
        const locked = (S().settings && S().settings.topbarSceneLock) || 'auto';
        const curSceneObj = TOPBAR_SCENES.find((x) => x.id === locked);
        const sceneLbl = locked === 'auto' ? 'অটো' : (curSceneObj ? curSceneObj.name : 'অটো');

        const sRow = document.createElement('div');
        sRow.id = 'v28-topbar-scene-btn-row';
        sRow.className = 'setting-row';
        sRow.style.cursor = 'pointer';
        sRow.onclick = () => App.V28.openTopbarSceneModal();
        sRow.innerHTML = `
          <div>
            <div class="setting-title">টপ বার ডাইনামিক থিম</div>
            <div class="setting-sub">54টি 3D অ্যানিমেটেড দৃশ্য ও অটো চেঞ্জ</div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="badge badge-primary">${U().escapeHtml(sceneLbl)}</span>
            <span>›</span>
          </div>
        `;
        appearanceCard.appendChild(sRow);
      }

      /* #9. ডেটা ব্যাকআপ ও রিস্টোর বড় কার্ডকে ছোট করে ১টি বাটন করা */
      const restoreInp = more.querySelector('#backup-restore-input');
      if (restoreInp) {
        const backupCard = restoreInp.closest('.card');
        if (backupCard && !backupCard.dataset.v28Compact) {
          backupCard.dataset.v28Compact = '1';
          const lastBk = S().settings.lastBackupAt
            ? `সর্বশেষ ব্যাকআপ: ${U().formatDateBn(String(S().settings.lastBackupAt).slice(0, 10))}`
            : 'JSON ও PDF ব্যাকআপ, রিস্টোর ও রিসেট';
          backupCard.style.cssText = 'cursor:pointer;padding:12px 14px;';
          backupCard.onclick = () => App.V28.openBackupModal();
          backupCard.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <div>
                <div class="setting-title">ডেটা ব্যাকআপ ও রিস্টোর</div>
                <div class="setting-sub">${lastBk}</div>
              </div>
              <span class="badge badge-primary">অপশন ›</span>
            </div>
          `;
        }
      }

      /* #7. রিমাইন্ডার কার্ড থেকে "মতামত বা সমস্যা জানান" বাদ দেওয়া */
      const extraCard = document.getElementById('hisab-extra-settings-card');
      if (extraCard) {
        const fbRow = extraCard.querySelector('[onclick*="reportBug"]');
        if (fbRow) fbRow.remove();
      }

      /* #8. বড় ভার্সন ব্যানার কার্ড সরিয়ে সবার নিচে চিকন App Version ফুটার */
      Array.from(more.querySelectorAll(':scope > .card')).forEach((c) => {
        if (c.textContent.includes('মোট সংরক্ষিত লেনদেন') || (c.textContent.includes('অফলাইন ব্যক্তিগত হিসাব ব্যবস্থাপক') && c.style.textAlign === 'center')) {
          c.remove();
        }
      });

      const oldFoot = document.getElementById('v28-version-footer');
      if (oldFoot) oldFoot.remove();
      const foot = document.createElement('div');
      foot.id = 'v28-version-footer';
      foot.className = 'v28-version-footer no-translate';
      foot.textContent = `App Version: ${window.APP_VERSION || '2.8'}`;
      more.appendChild(foot);
    } finally {
      isCleaningSettings = false;
    }
  }

  /* =======================================================
     UNIVERSAL SEARCH ENGINE
     ======================================================= */
  const APP_SHORTCUTS = [
    { title: 'টিউশন ম্যানেজার', sub: 'হাজিরা, 30-দিন সাইকেল ও বেতন', keys: 'tuition student batch টিউশন ছাত্র ছাত্রী ব্যাচ', fn: () => App.Tuition && App.Tuition.open() },
    { title: 'মেস ম্যানেজার', sub: 'মিল, বাজার, মিল রেট ও ফিক্সড বিল', keys: 'mess meal bazar মেস মিল বাজার রেট', fn: () => App.Mess && App.Mess.open() },
    { title: 'মাসিক বাজেট লিমিট', sub: 'খরচের সীমা ও দৈনিক নিরাপদ খরচ', keys: 'budget limit বাজেট লিমিট', fn: () => App.V28.openOverallBudgetModal() },
    { title: 'সঞ্চয় ট্র্যাকার', sub: 'সঞ্চয় লক্ষ্য ও জমার হিসাব', keys: 'savings goal সঞ্চয় লক্ষ্য', fn: () => App.Finance && App.Finance.openSavingsModal() },
    { title: 'দেনা-পাওনা রেকর্ড', sub: 'ধার দেওয়া ও নেওয়ার হিসাব', keys: 'debt loan দেনা পাওনা ধার বাকি', fn: () => App.Finance && App.Finance.openDebtsModal() },
    { title: 'বাজার চেকলিস্ট', sub: 'লিস্ট থেকে 1 ক্লিকে খরচ', keys: 'bazar checklist বাজার লিস্ট', fn: () => App.Premium && App.Premium.openBazarModal() },
    { title: 'বন্ধুদের বিল স্প্লিট', sub: 'ট্যুর ও আড্ডার বিল ভাগ', keys: 'bill split tour বিল স্প্লিট ট্যুর', fn: () => App.Premium && App.Premium.openBillSplitModal() },
    { title: 'নোটপ্যাড', sub: 'ব্যক্তিগত নোট ও পিন করা নোট', keys: 'notes notepad নোট নোটপ্যাড', fn: () => App.Tools && App.Tools.openNotesModal() },
    { title: 'টাস্ক ম্যানেজমেন্ট', sub: 'কাজের তালিকা ও রিমাইন্ডার', keys: 'task todo টাস্ক কাজ', fn: () => App.Tools && App.Tools.openTasksModal() },
    { title: 'ওয়ালেট ও ব্যালেন্স মেলানো', sub: 'নগদ, বিকাশ, ব্যাংক ও ট্রান্সফার', keys: 'wallet bkash nagad bank ওয়ালেট বিকাশ ব্যাংক', fn: () => App.UI && App.UI.openWalletsModal() },
    { title: 'ডেটা ব্যাকআপ ও PDF', sub: 'JSON ও PDF ব্যাকআপ এবং রিস্টোর', keys: 'backup restore pdf ব্যাকআপ পিডিএফ রিস্টোর', fn: () => App.V28.openBackupModal() },
    { title: 'রেটিং, রিভিউ ও সাপোর্ট হাব', sub: 'রিভিউ, ফিচার ভোট ও সাপোর্ট', keys: 'rating review support bug রেটিং রিভিউ সাপোর্ট', fn: () => App.CommunityAdmin && App.CommunityAdmin.openHub('reviews') }
  ];

  function getRecentSearches() {
    try { return JSON.parse(localStorage.getItem(RECENT_SEARCH_KEY) || '[]').slice(0, 5); } catch (_) { return []; }
  }
  function saveRecentSearch(q) {
    const clean = String(q || '').trim();
    if (clean.length < 2) return;
    const list = getRecentSearches().filter((x) => x.toLowerCase() !== clean.toLowerCase());
    list.unshift(clean);
    try { localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(list.slice(0, 5))); } catch (_) {}
  }

  async function ensureSearchCache() {
    const [tuitionStudents, messMembers, messBazar] = await Promise.all([
      DB().getAll('tuitionStudents').catch(() => []),
      DB().getAll('messMembers').catch(() => []),
      DB().getAll('messBazar').catch(() => [])
    ]);
    searchState.extraCache = { tuitionStudents, messMembers, messBazar };
  }

  function buildSearchResultsHTML() {
    const rawQ = searchState.query.trim();
    const q = normSearch(rawQ);
    const scope = searchState.scope;
    const recent = getRecentSearches();

    if (!q) {
      return `
        ${recent.length ? `
          <div class="us-section-lbl"><span>সাম্প্রতিক সার্চ</span><button type="button" class="section-action" style="font-size:0.74rem;" onclick="App.V28.clearRecentSearches()">মুছুন</button></div>
          <div class="chip-bar" style="margin-bottom:10px;">
            ${recent.map((r) => `<button type="button" class="chip" onclick="App.V28.applyQuickSearch(${U().escapeHtml(JSON.stringify(r))})">🕒 ${U().escapeHtml(r)}</button>`).join('')}
          </div>
        ` : ''}
        <div class="us-section-lbl"><span>দ্রুত শর্টকাট</span></div>
        <div class="tx-list">
          ${APP_SHORTCUTS.slice(0, 6).map((sc, idx) => `
            <div class="tx-item" style="padding:9px 11px;" onclick="App.V28.runShortcut(${idx})">
              <div class="tx-icon transfer">⚡</div>
              <div class="tx-info"><div class="tx-title">${U().escapeHtml(sc.title)}</div><div class="tx-meta">${U().escapeHtml(sc.sub)}</div></div>
              <span style="color:var(--text-muted);">›</span>
            </div>
          `).join('')}
        </div>
      `;
    }

    const sections = [];
    const extra = searchState.extraCache || { tuitionStudents: [], messMembers: [], messBazar: [] };

    if (scope === 'all' || scope === 'tx') {
      const txHits = S().getAccountTransactions().filter((t) => {
        const cat = (S().getCategory(t.categoryId) || {}).name || 'অন্যান্য';
        const wal = (S().getWallet(t.walletId) || {}).name || '';
        const tags = App.Premium ? App.Premium.getTxTags(t).join(' ') : '';
        return normSearch(`${t.note || ''} ${cat} ${wal} ${tags} ${t.amount} ${t.date}`).includes(q);
      }).slice(0, 12);
      if (txHits.length) {
        sections.push(`
          <div class="us-section-lbl"><span>লেনদেন</span><span>${txHits.length}টি</span></div>
          <div class="tx-list">
            ${txHits.map((t) => {
              const cat = S().getCategory(t.categoryId);
              const sign = t.type === 'income' ? '+' : t.type === 'expense' ? '-' : '';
              return `<div class="tx-item" style="padding:9px 11px;" onclick="App.V28.openSearchResult('tx','${U().escapeHtml(t.id)}')">
                <div class="tx-icon ${t.type}">${IC().render(cat.icon)}</div>
                <div class="tx-info"><div class="tx-title">${highlightMatch(t.note || cat.name, rawQ)}</div><div class="tx-meta">${highlightMatch(cat.name, rawQ)} • ${U().formatDateBn(t.date)}</div></div>
                <div class="tx-amount ${t.type}">${sign}${U().formatMoney(t.amount)}</div>
              </div>`;
            }).join('')}
          </div>
        `);
      }
    }

    if (scope === 'all' || scope === 'tuition') {
      const stHits = extra.tuitionStudents.filter((st) => normSearch(`${st.name} ${st.batchName || ''} ${st.phone || ''} ${st.monthlyFee || ''}`).includes(q)).slice(0, 8);
      if (stHits.length) {
        sections.push(`
          <div class="us-section-lbl"><span>টিউশন শিক্ষার্থী</span><span>${stHits.length} জন</span></div>
          <div class="tx-list">
            ${stHits.map((st) => `<div class="tx-item" style="padding:9px 11px;" onclick="App.V28.openSearchResult('tuition','${U().escapeHtml(st.id)}')">
              <div class="tx-icon transfer">🎓</div>
              <div class="tx-info"><div class="tx-title">${highlightMatch(st.name, rawQ)}</div><div class="tx-meta">${highlightMatch(st.batchName || 'টিউশন', rawQ)} • ${U().formatMoneyVisible(st.monthlyFee || 0)}</div></div>
              <span class="badge badge-primary">খুলুন</span>
            </div>`).join('')}
          </div>
        `);
      }
    }

    if (scope === 'all' || scope === 'mess') {
      const memHits = extra.messMembers.filter((m) => normSearch(`${m.name} ${m.room || ''} ${m.phone || ''}`).includes(q)).slice(0, 6);
      const bzHits = extra.messBazar.filter((b) => normSearch(`${b.buyerName || ''} ${b.note || ''} ${b.amount || ''}`).includes(q)).slice(0, 6);
      if (memHits.length || bzHits.length) {
        sections.push(`
          <div class="us-section-lbl"><span>মেস ম্যানেজার</span><span>${memHits.length + bzHits.length}টি</span></div>
          <div class="tx-list">
            ${memHits.map((m) => `<div class="tx-item" style="padding:9px 11px;" onclick="App.V28.openSearchResult('mess_members','${U().escapeHtml(m.id)}')"><div class="tx-icon income">🍽️</div><div class="tx-info"><div class="tx-title">${highlightMatch(m.name, rawQ)}</div><div class="tx-meta">মেস সদস্য</div></div></div>`).join('')}
            ${bzHits.map((b) => `<div class="tx-item" style="padding:9px 11px;" onclick="App.V28.openSearchResult('mess_bazar','${U().escapeHtml(b.id)}')"><div class="tx-icon expense">🛒</div><div class="tx-info"><div class="tx-title">মেস বাজার • ${highlightMatch(b.buyerName || 'ম্যানেজার', rawQ)}</div><div class="tx-meta">${U().formatDateBn(b.date)} • ${U().formatMoneyVisible(b.amount)}</div></div></div>`).join('')}
          </div>
        `);
      }
    }

    if (scope === 'all' || scope === 'debt') {
      const debtHits = S().debts.filter((d) => d.accountId === S().activeAccountId && normSearch(`${d.personName} ${d.note || ''} ${d.amount}`).includes(q)).slice(0, 8);
      if (debtHits.length) {
        sections.push(`
          <div class="us-section-lbl"><span>দেনা-পাওনা</span><span>${debtHits.length}টি</span></div>
          <div class="tx-list">
            ${debtHits.map((d) => `<div class="tx-item" style="padding:9px 11px;" onclick="App.V28.openSearchResult('debt','${U().escapeHtml(d.id)}')">
              <div class="tx-icon ${d.type === 'receivable' ? 'income' : 'expense'}">${IC().render('svg:debt')}</div>
              <div class="tx-info"><div class="tx-title">${highlightMatch(d.personName, rawQ)}</div><div class="tx-meta">${d.type === 'receivable' ? 'পাওনা' : 'দেনা'}</div></div>
              <div class="tx-amount ${d.type === 'receivable' ? 'income' : 'expense'}">${U().formatMoney(d.amount)}</div>
            </div>`).join('')}
          </div>
        `);
      }
    }

    if (scope === 'all' || scope === 'notes') {
      const noteHits = S().notes.filter((n) => normSearch(`${n.title} ${n.content}`).includes(q)).slice(0, 6);
      const taskHits = S().tasks.filter((t) => normSearch(t.title).includes(q)).slice(0, 6);
      if (noteHits.length || taskHits.length) {
        sections.push(`
          <div class="us-section-lbl"><span>নোট ও টাস্ক</span><span>${noteHits.length + taskHits.length}টি</span></div>
          <div class="tx-list">
            ${noteHits.map((n) => `<div class="tx-item" style="padding:9px 11px;" onclick="App.V28.openSearchResult('note','${U().escapeHtml(n.id)}')"><div class="tx-icon transfer">${IC().render('svg:note')}</div><div class="tx-info"><div class="tx-title">${highlightMatch(n.title, rawQ)}</div><div class="tx-meta">${highlightMatch((n.content || '').slice(0, 55), rawQ)}</div></div></div>`).join('')}
            ${taskHits.map((t) => `<div class="tx-item" style="padding:9px 11px;" onclick="App.V28.openSearchResult('task','${U().escapeHtml(t.id)}')"><div class="tx-icon income">${IC().render('svg:task')}</div><div class="tx-info"><div class="tx-title">${highlightMatch(t.title, rawQ)}</div><div class="tx-meta">${t.completed ? 'সম্পন্ন' : 'বাকি'}</div></div></div>`).join('')}
          </div>
        `);
      }
    }

    if (scope === 'all' || scope === 'tools') {
      const scHits = APP_SHORTCUTS.map((sc, idx) => ({ ...sc, idx })).filter((sc) => normSearch(`${sc.title} ${sc.sub} ${sc.keys}`).includes(q)).slice(0, 6);
      if (scHits.length) {
        sections.push(`
          <div class="us-section-lbl"><span>টুলস ও সেটিংস</span><span>${scHits.length}টি</span></div>
          <div class="tx-list">
            ${scHits.map((sc) => `<div class="tx-item" style="padding:9px 11px;" onclick="App.V28.runShortcut(${sc.idx})"><div class="tx-icon transfer">⚡</div><div class="tx-info"><div class="tx-title">${highlightMatch(sc.title, rawQ)}</div><div class="tx-meta">${highlightMatch(sc.sub, rawQ)}</div></div></div>`).join('')}
          </div>
        `);
      }
    }

    return sections.length ? sections.join('') : `<div class="empty-state" style="padding:26px 12px;"><div class="empty-state-icon">🔍</div><div class="empty-state-text">“${U().escapeHtml(rawQ)}” দিয়ে কিছু পাওয়া যায়নি।</div></div>`;
  }

  /* =======================================================
     PUBLIC API: App.V28
     ======================================================= */
  App.V28 = {
    setHeroMode(mode) {
      heroState.mode = mode;
      if (mode === 'month' && !heroState.monthKey) heroState.monthKey = U().currentMonthKey();
      renderSlimHeroCard();
    },

    onMonthTabClick() {
      if (heroState.mode !== 'month') {
        heroState.mode = 'month';
        renderSlimHeroCard();
        return;
      }
      this.openMonthPickerModal();
    },

    openMonthPickerModal() {
      if (!heroState.monthKey) heroState.monthKey = U().currentMonthKey();
      const [curY, curM] = heroState.monthKey.split('-').map(Number);
      monthPickerYear = curY || new Date().getFullYear();

      const renderPicker = () => {
        const curSystemMonth = U().currentMonthKey();
        const html = `
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.V28._shiftPickerYear(-1)">‹ ${monthPickerYear - 1}</button>
            <strong style="font-size:1.1rem;">${monthPickerYear}</strong>
            <button type="button" class="btn btn-secondary btn-sm" onclick="App.V28._shiftPickerYear(1)">${monthPickerYear + 1} ›</button>
          </div>
          <div class="v28-month-grid">
            ${U().BN_MONTHS.map((mName, idx) => {
              const key = `${monthPickerYear}-${String(idx + 1).padStart(2, '0')}`;
              const isSelected = key === heroState.monthKey;
              return `<button type="button" class="v28-month-cell ${isSelected ? 'active' : ''}" onclick="App.V28._pickHeroMonth('${key}')">${mName}</button>`;
            }).join('')}
          </div>
          ${heroState.monthKey !== curSystemMonth ? `<button type="button" class="btn btn-primary btn-sm btn-block" onclick="App.V28._pickHeroMonth('${curSystemMonth}')">চলতি মাসে ফিরুন (${U().formatMonthBn(curSystemMonth)})</button>` : ''}
        `;
        U().openModal('মাস নির্বাচন করুন', html);
      };

      this._shiftPickerYear = (delta) => { monthPickerYear += delta; renderPicker(); };
      this._pickHeroMonth = (ym) => {
        heroState.mode = 'month';
        heroState.monthKey = ym;
        U().closeModal();
        renderSlimHeroCard();
      };
      renderPicker();
    },

    /* #2. 24+ Color Picker Modal */
    openThemeColorModal() {
      const curKey = (S().settings && S().settings.accent) || 'emerald';
      const html = `
        <div class="v28-color-grid">
          ${PRO_ACCENTS.map((a) => `
            <button type="button" class="v28-color-item ${a.key === curKey ? 'active' : ''}" onclick="App.V28.pickProAccent('${a.key}')">
              <span class="v28-color-dot" style="background:linear-gradient(135deg,${a.c1},${a.c2});">${a.key === curKey ? '✓' : ''}</span>
              <span class="v28-color-name">${a.name}</span>
            </button>
          `).join('')}
        </div>
      `;
      U().openModal('থিম ও বাটন রঙ (24টি)', html);
    },

    async pickProAccent(key) {
      await S().saveSetting('accent', key);
      applyProAccent();
      U().closeModal();
      if (S().activeTab === 'more' && App.Tools) App.Tools.renderMore();
      const found = PRO_ACCENTS.find((a) => a.key === key);
      U().toast(`“${found ? found.name : key}” রঙ চালু হয়েছে`);
    },

    /* #3. 54 Animated 3D TopBar Scenes Modal + Auto Change */
    openTopbarSceneModal() {
      const locked = (S().settings && S().settings.topbarSceneLock) || 'auto';
      const isAuto = locked === 'auto';
      const list = sceneFilterCat === 'all' ? TOPBAR_SCENES : TOPBAR_SCENES.filter((sc) => sc.cat === sceneFilterCat);

      const html = `
        <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 12px;margin-bottom:10px;border-color:${isAuto ? 'var(--primary)' : 'var(--border)'};background:${isAuto ? 'var(--primary-soft)' : 'var(--surface-2)'};">
          <div>
            <div style="font-weight:700;font-size:0.9rem;">✨ অটোমেটিক চেঞ্জ</div>
            <div class="setting-sub">প্রতিবার অ্যাপ খুললে ভিন্ন একটি 3D থিম আসবে</div>
          </div>
          <label class="switch">
            <input type="checkbox" id="v28-auto-scene-toggle" ${isAuto ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        </div>

        <div class="chip-bar" style="margin-bottom:10px;">
          ${[
            ['all', `সব (${TOPBAR_SCENES.length})`],
            ['night', 'রাত ও মহাকাশ'],
            ['nature', 'প্রকৃতি ও পাহাড়'],
            ['ocean', 'সমুদ্র ও আকাশ'],
            ['pro3d', 'প্রিমিয়াম 3D']
          ].map(([k, lbl]) => `<button type="button" class="chip ${sceneFilterCat === k ? 'active' : ''}" onclick="App.V28.setSceneCat('${k}')">${lbl}</button>`).join('')}
        </div>

        <div class="v28-scene-modal-grid">
          ${list.map((sc) => {
            const isSel = !isAuto && locked === sc.id;
            return `
              <button type="button" class="v28-scene-card ${isSel ? 'active' : ''}" onclick="App.V28.pickTopbarScene('${sc.id}')">
                <div class="v28-scene-preview">${buildSceneSVG(sc.spec, 'pv')}</div>
                <div class="v28-scene-meta">
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${U().escapeHtml(sc.name)}</span>
                  ${isSel ? '<span style="color:var(--primary);">✓</span>' : ''}
                </div>
              </button>
            `;
          }).join('')}
        </div>
      `;

      U().openModal('টপ বার ডাইনামিক থিম (54টি)', html);

      const autoTog = document.getElementById('v28-auto-scene-toggle');
      if (autoTog) {
        autoTog.onchange = async (e) => {
          if (e.target.checked) {
            await S().saveSetting('topbarSceneLock', 'auto');
            pickInitialTopbarScene();
            applyTopbarScene();
            U().toast('অটোমেটিক থিম চেঞ্জ চালু হয়েছে');
            if (S().activeTab === 'more' && App.Tools) App.Tools.renderMore();
            this.openTopbarSceneModal();
          } else {
            await S().saveSetting('topbarSceneLock', activeScene.id);
            U().toast(`“${activeScene.name}” থিম লক করা হয়েছে`);
            if (S().activeTab === 'more' && App.Tools) App.Tools.renderMore();
            this.openTopbarSceneModal();
          }
        };
      }
    },

    setSceneCat(cat) {
      sceneFilterCat = cat;
      this.openTopbarSceneModal();
    },

    async pickTopbarScene(sceneId) {
      await S().saveSetting('topbarSceneLock', sceneId);
      activeScene = TOPBAR_SCENES.find((sc) => sc.id === sceneId) || TOPBAR_SCENES[0];
      applyTopbarScene();
      U().closeModal();
      if (S().activeTab === 'more' && App.Tools) App.Tools.renderMore();
      U().toast(`“${activeScene.name}” টপ বার থিম চালু হয়েছে`);
    },

    /* #9. Compact Data Backup, Bangla-Safe PDF Backup & Restore Modal */
    openBackupModal() {
      const lastBk = S().settings.lastBackupAt
        ? `সর্বশেষ ব্যাকআপ: ${U().formatDateBn(String(S().settings.lastBackupAt).slice(0, 10))}`
        : 'আপনার সকল হিসাব সম্পূর্ণ অফলাইনে ফোনেই সুরক্ষিত থাকে।';

      const html = `
        <p class="setting-sub" style="margin-bottom:14px;">${lastBk}</p>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <button type="button" class="btn btn-primary btn-block" onclick="App.Tools.exportBackup()">
            💾 সম্পূর্ণ ব্যাকআপ নিন (.json)
          </button>
          <button type="button" class="btn btn-secondary btn-block" style="border-color:var(--primary);color:var(--primary);" onclick="App.V28.exportPdfBackup()">
            📄 PDF ব্যাকআপ ডাউনলোড (.pdf)
          </button>
          <label class="btn btn-secondary btn-block" style="cursor:pointer;">
            📥 ব্যাকআপ ফাইল রিস্টোর করুন (.json)
            <input type="file" id="v28-modal-restore-input" accept=".json,application/json" style="display:none;" />
          </label>
          <hr style="border:none;border-top:1px solid var(--border);margin:4px 0;" />
          <button type="button" class="btn btn-danger btn-block" onclick="App.Tools.factoryReset()">
            🗑️ সব ডেটা মুছে নতুন শুরু করুন
          </button>
        </div>
      `;
      U().openModal('ডেটা ব্যাকআপ ও রিস্টোর', html);

      const inp = document.getElementById('v28-modal-restore-input');
      if (inp) {
        inp.onchange = (e) => {
          const file = e.target.files[0];
          if (file && App.Tools) {
            U().closeModal();
            App.Tools.importBackup(file);
          }
          e.target.value = '';
        };
      }
    },

    exportPdfBackup: generateBanglaSafePdfBackup,

    openOverallBudgetModal() {
      const current = getOverallBudgetLimit();
      const curMonth = U().currentMonthKey();
      const html = `
        <form id="v28-overall-budget-form">
          <p class="setting-sub" style="margin-bottom:12px;">
            <strong>${U().formatMonthBn(curMonth)}</strong>-সহ প্রতি মাসের মোট খরচের সীমা ঠিক করে রাখুন। খরচ 80% ও 100% পেরোলেই সতর্কতা দেখাবে।
          </p>
          <div class="form-group">
            <label class="form-label">মাসিক খরচের সর্বোচ্চ লিমিট (৳)</label>
            <input type="number" step="any" min="0" id="v28-ob-limit" class="form-control" value="${current > 0 ? current : ''}" placeholder="যেমন: 5000 বা 10000" required autofocus style="font-size:1.15rem;font-weight:700;" />
          </div>
          <div style="display:flex;gap:8px;">
            ${current > 0 ? `<button type="button" id="v28-ob-clear" class="btn btn-danger btn-sm">মুছুন</button>` : ''}
            <button type="submit" class="btn btn-primary btn-block">বাজেট লিমিট সেভ করুন</button>
          </div>
        </form>
      `;
      U().openModal('মাসিক বাজেট লিমিট', html);

      const clearBtn = document.getElementById('v28-ob-clear');
      if (clearBtn) {
        clearBtn.onclick = async () => {
          const map = { ...((S().settings && S().settings.overallBudgets) || {}) };
          delete map[S().activeAccountId];
          await S().saveSetting('overallBudgets', map);
          U().closeModal();
          U().toast('মাসিক বাজেট লিমিট বন্ধ করা হয়েছে');
          App.UI.renderHome();
        };
      }

      document.getElementById('v28-overall-budget-form').onsubmit = async (e) => {
        e.preventDefault();
        const val = U().safeNum(document.getElementById('v28-ob-limit').value);
        const map = { ...((S().settings && S().settings.overallBudgets) || {}) };
        if (val > 0) map[S().activeAccountId] = val;
        else delete map[S().activeAccountId];
        await S().saveSetting('overallBudgets', map);
        U().closeModal();
        U().toast(val > 0 ? `মাসিক বাজেট ${U().formatMoneyVisible(val)} সেভ হয়েছে` : 'বাজেট লিমিট বন্ধ করা হয়েছে');
        App.UI.renderHome();
      };
    },

    async openSearchModal() {
      searchState.query = '';
      searchState.scope = 'all';
      await ensureSearchCache();

      const html = `
        <div style="margin-bottom:8px;">
          <input type="search" id="v28-us-input" class="form-control" placeholder="লেনদেন, টিউশন, মেস, নোট, টাকা বা টুলস খুঁজুন..." autocomplete="off" autofocus />
        </div>
        <div class="chip-bar" id="v28-us-scopes" style="margin-bottom:4px;">
          ${[
            ['all', 'সব'], ['tx', 'লেনদেন'], ['tuition', 'টিউশন'],
            ['mess', 'মেস'], ['debt', 'দেনা-পাওনা'], ['notes', 'নোট/টাস্ক'], ['tools', 'টুলস']
          ].map(([k, lbl]) => `<button type="button" class="chip ${k === 'all' ? 'active' : ''}" data-scope="${k}">${lbl}</button>`).join('')}
        </div>
        <div id="v28-us-results">${buildSearchResultsHTML()}</div>
      `;
      U().openModal('সার্চ করুন', html);

      const input = document.getElementById('v28-us-input');
      const resultsBox = document.getElementById('v28-us-results');
      const scopeBar = document.getElementById('v28-us-scopes');

      if (input) {
        setTimeout(() => input.focus(), 60);
        input.oninput = (e) => { searchState.query = e.target.value; resultsBox.innerHTML = buildSearchResultsHTML(); };
      }
      if (scopeBar) {
        scopeBar.onclick = (e) => {
          const btn = e.target.closest('.chip');
          if (!btn) return;
          searchState.scope = btn.getAttribute('data-scope') || 'all';
          scopeBar.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
          resultsBox.innerHTML = buildSearchResultsHTML();
        };
      }
    },

    applyQuickSearch(text) {
      searchState.query = text;
      const input = document.getElementById('v28-us-input');
      const resultsBox = document.getElementById('v28-us-results');
      if (input) input.value = text;
      if (resultsBox) resultsBox.innerHTML = buildSearchResultsHTML();
    },

    clearRecentSearches() {
      localStorage.removeItem(RECENT_SEARCH_KEY);
      const resultsBox = document.getElementById('v28-us-results');
      if (resultsBox) resultsBox.innerHTML = buildSearchResultsHTML();
    },

    runShortcut(idx) {
      saveRecentSearch(searchState.query);
      const sc = APP_SHORTCUTS[idx];
      if (sc && typeof sc.fn === 'function') sc.fn();
    },

    openSearchResult(kind, id) {
      saveRecentSearch(searchState.query);
      if (kind === 'tx') App.UI.openTransactionModal(id);
      else if (kind === 'tuition' && App.Tuition) App.Tuition.open(id);
      else if (kind === 'mess_members' && App.Mess) App.Mess.open('members');
      else if (kind === 'mess_bazar' && App.Mess) App.Mess.open('bazar');
      else if (kind === 'debt' && App.Finance) App.Finance.openDebtForm(id);
      else if (kind === 'note' && App.Tools) App.Tools.openNoteForm(id);
      else if (kind === 'task' && App.Tools) App.Tools.openTasksModal();
    }
  };

  /* =======================================================
     HOOKS INSTALLATION
     ======================================================= */
  enforceEnglishDigits();

  document.addEventListener('DOMContentLoaded', () => {
    enforceEnglishDigits();

    const searchBtn = document.getElementById('universal-search-btn');
    if (searchBtn) searchBtn.addEventListener('click', () => App.V28.openSearchModal());

    if (App.UI) {
      const origApplyTheme = App.UI.applyTheme.bind(App.UI);
      App.UI.applyTheme = function () {
        enforceEnglishDigits();
        origApplyTheme();
        applyProAccent();
        applyTopbarScene();
        updateBrandAndStreak();
      };

      const origUpdateHeader = App.UI.updateHeader.bind(App.UI);
      App.UI.updateHeader = function () {
        origUpdateHeader();
        updateBrandAndStreak();
      };

      const origRenderHome = App.UI.renderHome.bind(App.UI);
      App.UI.renderHome = function () {
        enforceEnglishDigits();
        origRenderHome();
        renderSlimHeroCard();
        injectMonthlyBudgetCard();
        updateBrandAndStreak();
      };
    }

    if (App.Tools && typeof App.Tools.renderMore === 'function') {
      const origMore = App.Tools.renderMore.bind(App.Tools);
      App.Tools.renderMore = function () {
        origMore();
        requestAnimationFrame(() => cleanAndUpgradeSettings());
      };
    }

    setTimeout(() => {
      enforceEnglishDigits();
      applyProAccent();
      pickInitialTopbarScene();
      applyTopbarScene();
      updateBrandAndStreak();
      if (S() && S().activeTab === 'home') {
        renderSlimHeroCard();
        injectMonthlyBudgetCard();
      }
      if (S() && S().activeTab === 'more') {
        cleanAndUpgradeSettings();
      }
    }, 340);
  });
})();