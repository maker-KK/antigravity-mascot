// Four Nano Banana 3 illustrated animal mascots with paired Happy & Angry transparent RGBA sprites.
// Used by both src/mascot.html (live taskbar overlay) and src/settings.html (Control Deck gallery).
(function (root) {
  function spriteMarkup(ch, extraClass = '') {
    const cls = extraClass ? `sprite-rig ${extraClass}` : 'sprite-rig';
    return `
      <div class="${cls}" data-char="${ch.id}">
        <img class="sprite-img sprite-happy" src="${ch.happySrc}" alt="${ch.appLabel} ${ch.nameEn}" draggable="false" decoding="async">
        <img class="sprite-img sprite-angry" src="${ch.angrySrc}" alt="${ch.appLabel} ${ch.nameEn} angry" draggable="false" decoding="async">
      </div>
    `;
  }

  const CHARACTERS = {
    antigravity: {
      id: 'antigravity',
      nameKo: '그라비',
      nameEn: 'Gravi',
      appLabel: 'Antigravity',
      roleKo: '스코티시폴드 우주냥',
      roleEn: 'Space Fold Kitten',
      accent: '#38BDF8',
      badgeBg: '#1E3A8A',
      badgeFg: '#E0F2FE',
      badgeBorder: 'rgba(56, 189, 248, 0.58)',
      glowColor: 'rgba(56, 189, 248, 0.36)',
      happySrc: '../assets/sprites/antigravity-happy.png',
      angrySrc: '../assets/sprites/antigravity-angry.png',
    },
    claude: {
      id: 'claude',
      nameKo: '클로',
      nameEn: 'Chlo',
      appLabel: 'Claude',
      roleKo: '포근한 아기 레서판다',
      roleEn: 'Cozy Baby Red Panda',
      accent: '#F97316',
      badgeBg: '#7C2D12',
      badgeFg: '#FFEDD5',
      badgeBorder: 'rgba(251, 146, 60, 0.58)',
      glowColor: 'rgba(251, 146, 60, 0.36)',
      happySrc: '../assets/sprites/claude-happy.png',
      angrySrc: '../assets/sprites/claude-angry.png',
    },
    codex: {
      id: 'codex',
      nameKo: '코디',
      nameEn: 'Codi',
      appLabel: 'Codex',
      roleKo: '민트 블로썸 아기 펭귄',
      roleEn: 'Mint Baby Penguin',
      accent: '#10B981',
      badgeBg: '#064E3B',
      badgeFg: '#D1FAE5',
      badgeBorder: 'rgba(52, 211, 153, 0.58)',
      glowColor: 'rgba(52, 211, 153, 0.36)',
      happySrc: '../assets/sprites/codex-happy.png',
      angrySrc: '../assets/sprites/codex-angry.png',
    },
    dsh: {
      id: 'dsh',
      nameKo: '딥시',
      nameEn: 'Deepy',
      appLabel: 'DSH',
      roleKo: '하네스 아기 고래',
      roleEn: 'Harness Baby Whale',
      accent: '#3B82F6',
      badgeBg: '#1E3A8A',
      badgeFg: '#DBEAFE',
      badgeBorder: 'rgba(96, 165, 250, 0.58)',
      glowColor: 'rgba(96, 165, 250, 0.38)',
      happySrc: '../assets/sprites/dsh-happy.png',
      angrySrc: '../assets/sprites/dsh-angry.png',
    },
  };

  Object.values(CHARACTERS).forEach(ch => {
    ch.render = extraClass => spriteMarkup(ch, extraClass);
  });

  root.MASCOT_CHARACTERS = CHARACTERS;
})(typeof window !== 'undefined' ? window : globalThis);
