// Four ultra-cute, app-iconic chibi SVG characters with shared expression/animation hooks.
// Used by both src/mascot.html (live taskbar overlay) and src/settings.html (Control Deck gallery).
(function (root) {
  function kawaiiEyes({ lx, rx, cy, r = 9.5, irisGrad, idPrefix }) {
    return `
      <g class="eyes-wrap">
        <!-- Normal / Grumpy / Angry big glossy starry eyes -->
        <g class="eyes-open">
          <g class="eye-l">
            <ellipse cx="${lx}" cy="${cy}" rx="${r * 0.88}" ry="${r}" fill="#1E1B2E"/>
            <ellipse cx="${lx}" cy="${cy + r * 0.16}" rx="${r * 0.66}" ry="${r * 0.68}" fill="url(#${irisGrad})"/>
            <circle cx="${lx - r * 0.28}" cy="${cy - r * 0.30}" r="${r * 0.34}" fill="#FFFFFF"/>
            <circle cx="${lx + r * 0.28}" cy="${cy + r * 0.26}" r="${r * 0.16}" fill="#FFFFFF" opacity="0.92"/>
            <path d="M${lx - r * 0.88} ${cy - r * 0.55} Q${lx} ${cy - r * 1.18} ${lx + r * 0.88} ${cy - r * 0.52}" fill="none" stroke="#1E1B2E" stroke-width="2.4" stroke-linecap="round"/>
            <!-- Puppy tears (grumpy lvl 1) -->
            <ellipse class="tear" cx="${lx - r * 0.35}" cy="${cy + r * 0.68}" rx="3.2" ry="2.2" fill="#BAE6FD" opacity="0"/>
          </g>
          <g class="eye-r">
            <ellipse cx="${rx}" cy="${cy}" rx="${r * 0.88}" ry="${r}" fill="#1E1B2E"/>
            <ellipse cx="${rx}" cy="${cy + r * 0.16}" rx="${r * 0.66}" ry="${r * 0.68}" fill="url(#${irisGrad})"/>
            <circle cx="${rx - r * 0.28}" cy="${cy - r * 0.30}" r="${r * 0.34}" fill="#FFFFFF"/>
            <circle cx="${rx + r * 0.28}" cy="${cy + r * 0.26}" r="${r * 0.16}" fill="#FFFFFF" opacity="0.92"/>
            <path d="M${rx - r * 0.88} ${cy - r * 0.52} Q${rx} ${cy - r * 1.18} ${rx + r * 0.88} ${cy - r * 0.55}" fill="none" stroke="#1E1B2E" stroke-width="2.4" stroke-linecap="round"/>
            <ellipse class="tear" cx="${rx + r * 0.35}" cy="${cy + r * 0.68}" rx="3.2" ry="2.2" fill="#BAE6FD" opacity="0"/>
          </g>
        </g>
        <!-- Happy crescent eyes (^ ^) on hover or joyful bounce -->
        <g class="eyes-happy" fill="none" stroke="#1E1B2E" stroke-width="3.2" stroke-linecap="round">
          <path d="M${lx - r * 0.72} ${cy + 2} Q${lx} ${cy - r * 0.88} ${lx + r * 0.72} ${cy + 2}"/>
          <path d="M${rx - r * 0.72} ${cy + 2} Q${rx} ${cy - r * 0.88} ${rx + r * 0.72} ${cy + 2}"/>
        </g>
        <!-- Expressive brows -->
        <g fill="none" stroke-linecap="round">
          <path class="brow-grumpy" stroke="#475569" stroke-width="2.6" d="M${lx - 8} ${cy - r - 1} L${lx + 6} ${cy - r - 4} M${rx + 8} ${cy - r - 1} L${rx - 6} ${cy - r - 4}"/>
          <path class="brow-angry" stroke="#991B1B" stroke-width="3.2" d="M${lx - 8} ${cy - r - 5} L${lx + 8} ${cy - r + 1} M${rx + 8} ${cy - r - 5} L${rx - 8} ${cy - r + 1}"/>
        </g>
      </g>
    `;
  }

  function kawaiiCheeks({ lx, rx, cy, color = '#FB7185' }) {
    return `
      <g class="cheeks">
        <ellipse cx="${lx}" cy="${cy}" rx="8.5" ry="5" fill="${color}" opacity="0.48"/>
        <ellipse cx="${rx}" cy="${cy}" rx="8.5" ry="5" fill="${color}" opacity="0.48"/>
        <line x1="${lx - 3}" y1="${cy + 1}" x2="${lx - 1}" y2="${cy - 1.5}" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>
        <line x1="${rx + 1}" y1="${cy + 1}" x2="${rx + 3}" y2="${cy - 1.5}" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>
      </g>
    `;
  }

  // 1. ANTIGRAVITY — "그라비 (Gravi)": Zero-G Starlight Space Kitty with cat-ear bubble helmet & Gemini star
  function svgAntigravity(p = 'ag') {
    return `<svg viewBox="-8 -8 176 172" width="148" height="144" style="overflow:visible" aria-hidden="true">
      <defs>
        <radialGradient id="${p}_fur" cx="42%" cy="32%" r="68%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="72%" stop-color="#F1F5FF"/>
          <stop offset="100%" stop-color="#D8E4FA"/>
        </radialGradient>
        <linearGradient id="${p}_suit" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#818CF8"/>
          <stop offset="55%" stop-color="#6366F1"/>
          <stop offset="100%" stop-color="#38BDF8"/>
        </linearGradient>
        <radialGradient id="${p}_iris" cx="50%" cy="60%" r="65%">
          <stop offset="0%" stop-color="#7DD3FC"/>
          <stop offset="55%" stop-color="#3B82F6"/>
          <stop offset="100%" stop-color="#1E1B4B"/>
        </radialGradient>
        <radialGradient id="${p}_glass" cx="30%" cy="22%" r="75%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.58"/>
          <stop offset="45%" stop-color="#BAE6FD" stop-opacity="0.14"/>
          <stop offset="85%" stop-color="#A78BFA" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.45"/>
        </radialGradient>
        <linearGradient id="${p}_star" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FEF08A"/>
          <stop offset="50%" stop-color="#7DD3FC"/>
          <stop offset="100%" stop-color="#C084FC"/>
        </linearGradient>
        <filter id="${p}_soft" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#1E1B4B" flood-opacity="0.22"/>
        </filter>
      </defs>

      <g filter="url(#${p}_soft)">
        <!-- Orbiting Gemini 4-point sparkle star -->
        <g class="prop-anim">
          <circle cx="136" cy="30" r="10" fill="#7DD3FC" opacity="0.26"/>
          <path d="M136 18 Q137.5 28.5 148 30 Q137.5 31.5 136 42 Q134.5 31.5 124 30 Q134.5 28.5 136 18 Z" fill="url(#${p}_star)" stroke="#FFFFFF" stroke-width="1"/>
          <circle cx="23" cy="40" r="3.2" fill="#FEF08A"/>
          <circle cx="144" cy="54" r="2.5" fill="#C4B5FD"/>
        </g>

        <!-- Zero-G soft cape fluttering behind -->
        <path class="cape" d="M52 104 Q32 118 38 134 Q68 128 80 130 Q106 128 122 132 Q126 116 108 104 Z" fill="url(#${p}_suit)" opacity="0.92"/>

        <!-- Cute stubby space boots -->
        <g class="leg-a">
          <rect x="57" y="122" width="16" height="22" rx="8" fill="#E0E7FF" stroke="#6366F1" stroke-width="2"/>
          <ellipse cx="65" cy="140" rx="9" ry="5.5" fill="#38BDF8"/>
        </g>
        <g class="leg-b">
          <rect x="87" y="122" width="16" height="22" rx="8" fill="#E0E7FF" stroke="#6366F1" stroke-width="2"/>
          <ellipse cx="95" cy="140" rx="9" ry="5.5" fill="#38BDF8"/>
        </g>

        <!-- Chubby Space Suit Body -->
        <ellipse cx="80" cy="116" rx="30" ry="22" fill="#F8FAFC" stroke="#818CF8" stroke-width="2.5"/>
        <!-- Star emblem badge on chest -->
        <rect x="67" y="108" width="26" height="15" rx="7.5" fill="#1E1B4B"/>
        <path d="M80 110.5 Q81 114.5 85 115.5 Q81 116.5 80 120.5 Q79 116.5 75 115.5 Q79 114.5 80 110.5 Z" fill="#38BDF8"/>

        <!-- Squishy Waving Space Paws -->
        <g class="arm-l">
          <ellipse cx="44" cy="111" rx="13" ry="10.5" transform="rotate(-18 44 111)" fill="#FFFFFF" stroke="#818CF8" stroke-width="2.2"/>
          <circle cx="39" cy="111" r="3.4" fill="#F9A8D4" opacity="0.85"/>
          <circle cx="36" cy="106.5" r="1.5" fill="#F9A8D4"/>
          <circle cx="41" cy="105.5" r="1.5" fill="#F9A8D4"/>
        </g>
        <g class="arm-r">
          <ellipse cx="116" cy="111" rx="13" ry="10.5" transform="rotate(18 116 111)" fill="#FFFFFF" stroke="#818CF8" stroke-width="2.2"/>
          <circle cx="121" cy="111" r="3.4" fill="#F9A8D4" opacity="0.85"/>
        </g>

        <!-- Metallic Space Collar Ring -->
        <ellipse cx="80" cy="98" rx="33" ry="8.5" fill="url(#${p}_suit)"/>
        <ellipse cx="80" cy="96.5" rx="28" ry="5" fill="#E0F2FE" opacity="0.55"/>

        <!-- Inner Fluffy Kitty Ears -->
        <path d="M46 46 Q42 18 65 32 Z" fill="url(#${p}_fur)" stroke="#94A3B8" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M50 42 Q49 27 61 35 Z" fill="#FBCFE8"/>
        <path d="M114 46 Q118 18 95 32 Z" fill="url(#${p}_fur)" stroke="#94A3B8" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M110 42 Q111 27 99 35 Z" fill="#FBCFE8"/>

        <!-- Fluffy Kitty Head -->
        <ellipse class="mood-tint" cx="80" cy="65" rx="40" ry="34" fill="url(#${p}_fur)"/>
        <!-- Cute pastel star marking on forehead -->
        <path d="M80 37 Q81 42 86 43 Q81 44 80 49 Q79 44 74 43 Q79 42 80 37 Z" fill="#818CF8" opacity="0.65"/>

        <!-- Expressive Kawaii Kitty Face -->
        ${kawaiiCheeks({ lx: 52, rx: 108, cy: 74, color: '#F472B6' })}
        ${kawaiiEyes({ lx: 63, rx: 97, cy: 65, r: 9.8, irisGrad: `${p}_iris`, idPrefix: p })}

        <!-- Tiny pink kitty nose -->
        <path d="M77.5 72.5 Q80 75.5 82.5 72.5 Q80 71 77.5 72.5 Z" fill="#F472B6"/>

        <!-- Mouths -->
        <g fill="none" stroke="#334155" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
          <path class="mouth-closed m-happy" d="M72 77 Q76 81.5 80 76.5 Q84 81.5 88 77"/>
          <path class="mouth-closed m-flat" d="M74 79 Q80 76 86 79"/>
          <path class="mouth-closed m-frown" d="M73 81 Q80 74 87 81"/>
        </g>
        <ellipse class="mouth-open" cx="80" cy="79" rx="5.2" ry="4.5" fill="#FB7185" stroke="#334155" stroke-width="1.6"/>

        <!-- Translucent Crystal Space Bubble Helmet with Cat-Ear Domes -->
        <path d="M32 62 C32 30 50 18 80 18 C110 18 128 30 128 62 C128 89 108 101 80 101 C52 101 32 89 32 62 Z"
              fill="url(#${p}_glass)" stroke="#7DD3FC" stroke-width="3"/>
        <!-- Cat-ear helmet glass domes -->
        <path d="M40 42 C36 14 57 10 69 24" fill="url(#${p}_glass)" stroke="#93C5FD" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M120 42 C124 14 103 10 91 24" fill="url(#${p}_glass)" stroke="#93C5FD" stroke-width="2.8" stroke-linecap="round"/>
        <!-- Glossy glass arc highlight -->
        <path d="M46 37 Q62 25 84 26" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" opacity="0.72"/>
        <circle cx="42" cy="46" r="2.8" fill="#FFFFFF" opacity="0.75"/>
      </g>
    </svg>`;
  }

  // 2. CLAUDE — "클로 (Chlo)": Cozy Apricot Sunburst Cub with Claude Spark Hairpin & Knitted Scarf
  function svgClaude(p = 'cl') {
    return `<svg viewBox="-8 -8 176 172" width="148" height="144" style="overflow:visible" aria-hidden="true">
      <defs>
        <radialGradient id="${p}_fur" cx="40%" cy="28%" r="72%">
          <stop offset="0%" stop-color="#FBC8AE"/>
          <stop offset="55%" stop-color="#EA906C"/>
          <stop offset="100%" stop-color="#C96442"/>
        </radialGradient>
        <radialGradient id="${p}_cream" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#FFFBF5"/>
          <stop offset="100%" stop-color="#FDE8D7"/>
        </radialGradient>
        <radialGradient id="${p}_iris" cx="50%" cy="62%" r="65%">
          <stop offset="0%" stop-color="#FBBF24"/>
          <stop offset="55%" stop-color="#9A3412"/>
          <stop offset="100%" stop-color="#2A120A"/>
        </radialGradient>
        <linearGradient id="${p}_scarf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFF7ED"/>
          <stop offset="100%" stop-color="#FED7AA"/>
        </linearGradient>
        <filter id="${p}_soft" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#5C2412" flood-opacity="0.22"/>
        </filter>
      </defs>

      <g filter="url(#${p}_soft)">
        <!-- Cute stubby bear feet -->
        <g class="leg-a">
          <ellipse cx="63" cy="134" rx="11" ry="12" fill="url(#${p}_fur)" stroke="#A64D30" stroke-width="2"/>
          <ellipse cx="63" cy="137" rx="6" ry="5" fill="#FFF1E6"/>
        </g>
        <g class="leg-b">
          <ellipse cx="97" cy="134" rx="11" ry="12" fill="url(#${p}_fur)" stroke="#A64D30" stroke-width="2"/>
          <ellipse cx="97" cy="137" rx="6" ry="5" fill="#FFF1E6"/>
        </g>

        <!-- Plump Apricot Bear Body -->
        <ellipse cx="80" cy="116" rx="34" ry="25" fill="url(#${p}_fur)" stroke="#B85636" stroke-width="2.2"/>
        <!-- Soft cream belly patch -->
        <ellipse cx="80" cy="120" rx="20" ry="15" fill="url(#${p}_cream)"/>

        <!-- Waving Fluffy Bear Paws -->
        <g class="arm-l">
          <ellipse cx="42" cy="110" rx="13.5" ry="10.5" transform="rotate(-24 42 110)" fill="url(#${p}_fur)" stroke="#B85636" stroke-width="2"/>
          <ellipse cx="38" cy="110" rx="4.5" ry="3.5" fill="#FFE4D6"/>
        </g>
        <g class="arm-r">
          <ellipse cx="118" cy="110" rx="13.5" ry="10.5" transform="rotate(24 118 110)" fill="url(#${p}_fur)" stroke="#B85636" stroke-width="2"/>
          <ellipse cx="122" cy="110" rx="4.5" ry="3.5" fill="#FFE4D6"/>
        </g>

        <!-- Cozy Knitted Cream Scarf with Terracotta Stripe -->
        <path d="M51 96 Q80 109 109 96 Q113 106 105 111 Q80 120 55 111 Q47 106 51 96 Z" fill="url(#${p}_scarf)" stroke="#D97757" stroke-width="2"/>
        <path class="cape" d="M96 105 L108 127 Q102 132 94 128 L87 109 Z" fill="url(#${p}_scarf)" stroke="#D97757" stroke-width="2" stroke-linejoin="round"/>
        <line x1="94" y1="120" x2="104" y2="119" stroke="#E07A5F" stroke-width="3" stroke-linecap="round"/>

        <!-- Round Fluffy Bear Ears -->
        <circle cx="43" cy="36" r="16" fill="url(#${p}_fur)" stroke="#B85636" stroke-width="2.2"/>
        <circle cx="43" cy="37" r="9" fill="#FFE4D6"/>
        <circle cx="117" cy="36" r="16" fill="url(#${p}_fur)" stroke="#B85636" stroke-width="2.2"/>
        <circle cx="117" cy="37" r="9" fill="#FFE4D6"/>

        <!-- Plump Chibi Bear Head -->
        <ellipse class="mood-tint" cx="80" cy="67" rx="46" ry="38" fill="url(#${p}_fur)" stroke="#B85636" stroke-width="2.2"/>
        <!-- Cute fluffy top curl -->
        <path d="M74 30 Q80 20 87 28 Q84 32 79 31" fill="url(#${p}_fur)" stroke="#B85636" stroke-width="2" stroke-linecap="round"/>
        <!-- Soft forehead highlight -->
        <ellipse cx="66" cy="41" rx="16" ry="6" transform="rotate(-12 66 41)" fill="#FFF5EE" opacity="0.35"/>

        <!-- ICONIC CLAUDE SUNBURST SPARK CHARM (clipped & twinkling by right ear!) -->
        <g transform="translate(119 25)"><g class="prop-anim">
          <circle cx="0" cy="0" r="15" fill="#FEF08A" opacity="0.32"/>
          <g stroke="#F97316" stroke-width="3.2" stroke-linecap="round">
            <line x1="0" y1="-11" x2="0" y2="11"/>
            <line x1="-11" y1="0" x2="11" y2="0"/>
            <line x1="-8" y1="-8" x2="8" y2="8"/>
            <line x1="8" y1="-8" x2="-8" y2="8"/>
          </g>
          <g stroke="#FEF3C7" stroke-width="1.6" stroke-linecap="round">
            <line x1="0" y1="-9" x2="0" y2="9"/>
            <line x1="-9" y1="0" x2="9" y2="0"/>
            <line x1="-6.5" y1="-6.5" x2="6.5" y2="6.5"/>
            <line x1="6.5" y1="-6.5" x2="-6.5" y2="6.5"/>
          </g>
          <circle cx="0" cy="0" r="3.6" fill="#FFFBEB"/>
        </g></g>

        <!-- Creamy Muzzle -->
        <ellipse cx="80" cy="79" rx="18" ry="13" fill="url(#${p}_cream)"/>

        <!-- Kawaii Cheeks & Starry Warm Eyes -->
        ${kawaiiCheeks({ lx: 48, rx: 112, cy: 76, color: '#FB7185' })}
        ${kawaiiEyes({ lx: 61, rx: 99, cy: 65, r: 9.8, irisGrad: `${p}_iris`, idPrefix: p })}

        <!-- Tiny Warm Brown Bear Nose -->
        <ellipse cx="80" cy="74" rx="5.2" ry="3.7" fill="#4A2113"/>
        <ellipse cx="78.5" cy="72.8" rx="1.7" ry="1" fill="#FFFFFF" opacity="0.65"/>

        <!-- Sweet Cub Mouths -->
        <g fill="none" stroke="#4A2113" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <path class="mouth-closed m-happy" d="M72 80 Q76 84.5 80 79.5 Q84 84.5 88 80"/>
          <path class="mouth-closed m-flat" d="M74 82 L86 82"/>
          <path class="mouth-closed m-frown" d="M73 84 Q80 77.5 87 84"/>
        </g>
        <ellipse class="mouth-open" cx="80" cy="82.5" rx="5.2" ry="4.5" fill="#E11D48" stroke="#4A2113" stroke-width="1.6"/>
      </g>
    </svg>`;
  }

  // 3. CODEX — "코디 (Codi)": Mint OpenAI Blossom Baby Penguin with Headphones & Floating >_ Code Chip
  function svgCodex(p = 'cx') {
    return `<svg viewBox="-8 -8 176 172" width="148" height="144" style="overflow:visible" aria-hidden="true">
      <defs>
        <radialGradient id="${p}_mint" cx="38%" cy="25%" r="72%">
          <stop offset="0%" stop-color="#6EE7B7"/>
          <stop offset="55%" stop-color="#10B981"/>
          <stop offset="100%" stop-color="#047857"/>
        </radialGradient>
        <radialGradient id="${p}_snow" cx="45%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="100%" stop-color="#ECFDF5"/>
        </radialGradient>
        <radialGradient id="${p}_iris" cx="50%" cy="60%" r="65%">
          <stop offset="0%" stop-color="#6EE7B7"/>
          <stop offset="55%" stop-color="#059669"/>
          <stop offset="100%" stop-color="#022C22"/>
        </radialGradient>
        <linearGradient id="${p}_beak" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FDE047"/>
          <stop offset="100%" stop-color="#FB923C"/>
        </linearGradient>
        <filter id="${p}_soft" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#064E3B" flood-opacity="0.22"/>
        </filter>
      </defs>

      <g filter="url(#${p}_soft)">
        <!-- Floating Mint Terminal >_ Code Chip -->
        <g transform="translate(115 16)"><g class="prop-anim">
          <rect x="0" y="0" width="38" height="24" rx="8" fill="#064E3B" stroke="#6EE7B7" stroke-width="2"/>
          <path d="M9 8 L15 12 L9 16" fill="none" stroke="#6EE7B7" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="19" y1="16" x2="29" y2="16" stroke="#A7F3D0" stroke-width="2.4" stroke-linecap="round"/>
        </g></g>

        <!-- Cute Little Webbed Penguin Feet -->
        <g class="leg-a">
          <ellipse cx="62" cy="138" rx="13" ry="7.5" fill="url(#${p}_beak)" stroke="#EA580C" stroke-width="1.8"/>
        </g>
        <g class="leg-b">
          <ellipse cx="98" cy="138" rx="13" ry="7.5" fill="url(#${p}_beak)" stroke="#EA580C" stroke-width="1.8"/>
        </g>

        <!-- Plump Round Baby Penguin Body -->
        <ellipse class="mood-tint" cx="80" cy="88" rx="46" ry="50" fill="url(#${p}_mint)" stroke="#047857" stroke-width="2.4"/>

        <!-- Chubby Flapping Mint Flippers -->
        <g class="arm-l">
          <ellipse cx="32" cy="96" rx="13" ry="22" transform="rotate(24 32 96)" fill="url(#${p}_mint)" stroke="#047857" stroke-width="2.2"/>
        </g>
        <g class="arm-r">
          <ellipse cx="128" cy="96" rx="13" ry="22" transform="rotate(-24 128 96)" fill="url(#${p}_mint)" stroke="#047857" stroke-width="2.2"/>
        </g>

        <!-- Snow-White Heart-Curved Penguin Face & Belly -->
        <path d="M44 82 C44 56 62 49 80 61 C98 49 116 56 116 82 C116 116 102 134 80 134 C58 134 44 116 44 82 Z"
              fill="url(#${p}_snow)"/>

        <!-- Sleek Mint Coding Headphones Band & Ear-Muffs -->
        <path d="M35 66 C35 28 125 28 125 66" fill="none" stroke="#065F46" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M38 64 C38 31 122 31 122 64" fill="none" stroke="#A7F3D0" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="26" y="54" width="14" height="26" rx="7" fill="#065F46" stroke="#6EE7B7" stroke-width="2"/>
        <rect x="120" y="54" width="14" height="26" rx="7" fill="#065F46" stroke="#6EE7B7" stroke-width="2"/>

        <!-- OpenAI-Inspired 6-Petal Geometric Blossom Emblem on Forehead -->
        <g transform="translate(80 46)">
          <circle cx="0" cy="0" r="10.5" fill="#064E3B" stroke="#A7F3D0" stroke-width="1.8"/>
          <g fill="none" stroke="#6EE7B7" stroke-width="1.6">
            <ellipse cx="0" cy="-3.5" rx="3" ry="4.5"/>
            <ellipse cx="0" cy="-3.5" rx="3" ry="4.5" transform="rotate(60)"/>
            <ellipse cx="0" cy="-3.5" rx="3" ry="4.5" transform="rotate(120)"/>
            <ellipse cx="0" cy="-3.5" rx="3" ry="4.5" transform="rotate(180)"/>
            <ellipse cx="0" cy="-3.5" rx="3" ry="4.5" transform="rotate(240)"/>
            <ellipse cx="0" cy="-3.5" rx="3" ry="4.5" transform="rotate(300)"/>
          </g>
          <circle cx="0" cy="0" r="2.2" fill="#ECFDF5"/>
        </g>

        <!-- Kawaii Cheeks & Bright Emerald Starry Eyes -->
        ${kawaiiCheeks({ lx: 50, rx: 110, cy: 86, color: '#FB7185' })}
        ${kawaiiEyes({ lx: 63, rx: 97, cy: 76, r: 9.6, irisGrad: `${p}_iris`, idPrefix: p })}

        <!-- Cute Glossy Penguin Beak -->
        <path class="mouth-closed m-happy" d="M72 82 Q80 78 88 82 Q80 91.5 72 82 Z" fill="url(#${p}_beak)" stroke="#C2410C" stroke-width="1.6" stroke-linejoin="round"/>
        <path class="mouth-closed m-flat" d="M73 84 L87 84 L80 90 Z" fill="url(#${p}_beak)" stroke="#C2410C" stroke-width="1.6" stroke-linejoin="round"/>
        <path class="mouth-closed m-frown" d="M72 87 Q80 79 88 87 Q80 84 72 87 Z" fill="url(#${p}_beak)" stroke="#C2410C" stroke-width="1.6" stroke-linejoin="round"/>
        <ellipse class="mouth-open" cx="80" cy="85.5" rx="6.2" ry="5.2" fill="#F97316" stroke="#9A3412" stroke-width="1.6"/>
        <ellipse class="mouth-open" cx="80" cy="86.5" rx="3.8" ry="3" fill="#FDA4AF"/>
      </g>
    </svg>`;
  }

  // 4. DSH (DeepSeek Harness) — "딥시 (Deepy)": Chibi DeepSeek Baby Whale with Golden Explorer Harness & Water Spout
  function svgDsh(p = 'ds') {
    return `<svg viewBox="-8 -8 176 172" width="148" height="144" style="overflow:visible" aria-hidden="true">
      <defs>
        <radialGradient id="${p}_whale" cx="38%" cy="26%" r="74%">
          <stop offset="0%" stop-color="#93C5FD"/>
          <stop offset="48%" stop-color="#3B82F6"/>
          <stop offset="100%" stop-color="#1D4ED8"/>
        </radialGradient>
        <linearGradient id="${p}_belly" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="100%" stop-color="#DBEAFE"/>
        </linearGradient>
        <linearGradient id="${p}_harness" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FDE047"/>
          <stop offset="55%" stop-color="#F59E0B"/>
          <stop offset="100%" stop-color="#B45309"/>
        </linearGradient>
        <radialGradient id="${p}_iris" cx="50%" cy="60%" r="65%">
          <stop offset="0%" stop-color="#67E8F9"/>
          <stop offset="55%" stop-color="#2563EB"/>
          <stop offset="100%" stop-color="#0F172A"/>
        </radialGradient>
        <filter id="${p}_soft" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#1E3A8A" flood-opacity="0.24"/>
        </filter>
      </defs>

      <g filter="url(#${p}_soft)">
        <!-- Playful Sparkling Water Spout Fountain! -->
        <g class="prop-anim">
          <path d="M78 44 Q75 24 61 19" fill="none" stroke="#7DD3FC" stroke-width="4" stroke-linecap="round"/>
          <path d="M82 44 Q85 24 99 19" fill="none" stroke="#7DD3FC" stroke-width="4" stroke-linecap="round"/>
          <path d="M80 44 L80 20" fill="none" stroke="#BAE6FD" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="56" cy="21" r="4.5" fill="#67E8F9"/>
          <circle cx="104" cy="21" r="4.5" fill="#67E8F9"/>
          <circle cx="80" cy="14" r="4" fill="#E0F2FE"/>
          <circle cx="67" cy="12" r="2.2" fill="#FFFFFF"/>
          <circle cx="93" cy="12" r="2.2" fill="#FFFFFF"/>
        </g>

        <!-- Joyful Flipping Whale Tail Fin behind body -->
        <g class="cape">
          <path d="M116 96 Q142 86 149 66 Q137 64 130 78 Q128 60 116 64 Q122 82 112 92 Z"
                fill="url(#${p}_whale)" stroke="#1E40AF" stroke-width="2.2" stroke-linejoin="round"/>
        </g>

        <!-- Bouncy splash cloud cushion under belly (acts as feet during walk!) -->
        <g class="leg-a">
          <circle cx="61" cy="134" r="10" fill="#E0F2FE" opacity="0.9"/>
          <circle cx="51" cy="137" r="6.5" fill="#BAE6FD" opacity="0.85"/>
        </g>
        <g class="leg-b">
          <circle cx="97" cy="134" r="10" fill="#E0F2FE" opacity="0.9"/>
          <circle cx="108" cy="137" r="6.5" fill="#BAE6FD" opacity="0.85"/>
        </g>

        <!-- Plump Chibi DeepSeek Baby Whale Body -->
        <path class="mood-tint" d="M27 94 C27 56 50 42 80 42 C110 42 132 58 132 94 C132 122 108 134 80 134 C50 134 27 122 27 94 Z"
              fill="url(#${p}_whale)" stroke="#1E40AF" stroke-width="2.4"/>
        <!-- Glossy ocean highlight on whale crown -->
        <ellipse cx="64" cy="55" rx="18" ry="6.5" transform="rotate(-14 64 55)" fill="#FFFFFF" opacity="0.42"/>

        <!-- Creamy Squishy Whale Belly with Cute Pleat Lines -->
        <path d="M35 106 Q80 118 124 106 C119 125 102 133 80 133 C58 133 41 125 35 106 Z"
              fill="url(#${p}_belly)"/>
        <path d="M62 117 Q80 122 98 117 M68 124 Q80 128 92 124" fill="none" stroke="#93C5FD" stroke-width="1.8" stroke-linecap="round"/>

        <!-- GOLDEN EXPLORER HARNESS STRAP & BUCKLE ("DeepSeek HARNESS"!) -->
        <path d="M33 102 Q80 117 126 102" fill="none" stroke="url(#${p}_harness)" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M56 108 Q50 86 58 49" fill="none" stroke="url(#${p}_harness)" stroke-width="4.5" stroke-linecap="round" opacity="0.85"/>
        <path d="M104 108 Q110 86 102 49" fill="none" stroke="url(#${p}_harness)" stroke-width="4.5" stroke-linecap="round" opacity="0.85"/>
        <!-- Shining Brass Buckle Badge -->
        <rect x="70" y="103" width="20" height="14" rx="4.5" fill="#FEF08A" stroke="#B45309" stroke-width="2"/>
        <circle cx="80" cy="110" r="3.4" fill="#2563EB"/>

        <!-- Flapping Chubby Pectoral Fins -->
        <g class="arm-l">
          <ellipse cx="28" cy="103" rx="14" ry="8.5" transform="rotate(-24 28 103)" fill="url(#${p}_whale)" stroke="#1E40AF" stroke-width="2.2"/>
        </g>
        <g class="arm-r">
          <ellipse cx="131" cy="103" rx="14" ry="8.5" transform="rotate(24 131 103)" fill="url(#${p}_whale)" stroke="#1E40AF" stroke-width="2.2"/>
        </g>

        <!-- Kawaii Cheeks & Sparkling Sapphire Eyes -->
        ${kawaiiCheeks({ lx: 44, rx: 116, cy: 91, color: '#FDA4AF' })}
        ${kawaiiEyes({ lx: 58, rx: 102, cy: 81, r: 9.8, irisGrad: `${p}_iris`, idPrefix: p })}

        <!-- Joyful Baby Whale Mouths -->
        <g fill="none" stroke="#0F172A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path class="mouth-closed m-happy" d="M70 91 Q80 98.5 90 91"/>
          <path class="mouth-closed m-flat" d="M73 93 L87 93"/>
          <path class="mouth-closed m-frown" d="M72 95 Q80 88 88 95"/>
        </g>
        <ellipse class="mouth-open" cx="80" cy="94" rx="5.8" ry="4.8" fill="#FB7185" stroke="#0F172A" stroke-width="1.6"/>
      </g>
    </svg>`;
  }

  const CHARACTERS = {
    antigravity: {
      id: 'antigravity',
      nameKo: '그라비',
      nameEn: 'Gravi',
      appLabel: 'Antigravity',
      roleKo: '무중력 별빛 우주냥',
      roleEn: 'Zero-G Space Kitty',
      accent: '#38BDF8',
      badgeBg: '#1E3A8A',
      badgeFg: '#E0F2FE',
      badgeBorder: 'rgba(56, 189, 248, 0.55)',
      svg: p => svgAntigravity(p || 'ag'),
    },
    claude: {
      id: 'claude',
      nameKo: '클로',
      nameEn: 'Chlo',
      appLabel: 'Claude',
      roleKo: '포근한 햇살 곰돌이',
      roleEn: 'Cozy Sunburst Cub',
      accent: '#F97316',
      badgeBg: '#7C2D12',
      badgeFg: '#FFEDD5',
      badgeBorder: 'rgba(251, 146, 60, 0.55)',
      svg: p => svgClaude(p || 'cl'),
    },
    codex: {
      id: 'codex',
      nameKo: '코디',
      nameEn: 'Codi',
      appLabel: 'Codex',
      roleKo: '민트 블로썸 아기 펭귄',
      roleEn: 'Mint Blossom Penguin',
      accent: '#10B981',
      badgeBg: '#064E3B',
      badgeFg: '#D1FAE5',
      badgeBorder: 'rgba(52, 211, 153, 0.55)',
      svg: p => svgCodex(p || 'cx'),
    },
    dsh: {
      id: 'dsh',
      nameKo: '딥시',
      nameEn: 'Deepy',
      appLabel: 'DSH',
      roleKo: '하네스 아기 심해 고래',
      roleEn: 'DeepSeek Baby Whale',
      accent: '#3B82F6',
      badgeBg: '#1E3A8A',
      badgeFg: '#DBEAFE',
      badgeBorder: 'rgba(96, 165, 250, 0.55)',
      svg: p => svgDsh(p || 'ds'),
    },
  };

  root.MASCOT_CHARACTERS = CHARACTERS;
})(typeof window !== 'undefined' ? window : globalThis);
