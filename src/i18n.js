// Localization (Korean & English) for all 4 AI agent mascots:
// Antigravity (그라비), Claude (클로), Codex (코디), DeepSeek Harness / DSH (딥시)
const { app } = require('electron');

const LANGS = [
  ['ko', '한국어'],
  ['en', 'English'],
];

function resolve(pref) {
  if (pref && pref !== 'auto' && T[pref]) return pref;
  try {
    const sys = (app ? app.getLocale() : Intl.DateTimeFormat().resolvedOptions().locale || 'ko').toLowerCase();
    if (sys.startsWith('ko')) return 'ko';
  } catch {}
  return 'en';
}

const T = {
  ko: {
    name: 'Antigravity Mascot',
    tooltip: 'AGY · Claude · Codex · DSH 통합 알림 마스코트',
    openDashboard: '설정 및 마스코트 데크 열기…',
    testAgy: '테스트: Antigravity (별빛 우주냥 그라비)',
    testClaude: '테스트: Claude (아기 레서판다 클로)',
    testCodex: '테스트: Codex (민트 펭귄 코디)',
    testDsh: '테스트: DSH (아기 고래 딥시)',
    dismissNow: '지금 마스코트 숨기기',
    size: '마스코트 크기',
    sizes: ['작게 (100%)', '보통 (135%)', '크게 (170%)'],
    language: '언어 (Language)',
    langAuto: '시스템 자동',
    sound: '효과음 및 목소리 켜기',
    autostart: 'Windows 시작 시 자동 실행',
    agySection: 'Antigravity 연동 (플러그인 훅)',
    agyStopHook: 'Antigravity 작업 완료 시 알림 (Stop)',
    claudeSection: 'Claude Code 연동 (훅)',
    claudeStopHook: 'Claude 응답 완료 시에도 알림 (Stop)',
    codexSection: 'Codex 데스크탑 알림 감지',
    codexHook: 'Codex CLI 훅 추가 연동 (hooks.json)',
    dshSection: 'DSH (DeepSeek Harness) 네이티브 확장 연동',
    toasts: 'Windows 데스크탑 알림 통합 감지',
    quit: '종료',
    already: 'Antigravity Mascot이 이미 트레이에서 실행 중입니다.',
    started: 'Antigravity Mascot 실행됨',
    startedOk: '그라비·클로·코디·딥시가 작업표시줄에서 대기 중이에요!',
    portBusy: port => `포트 ${port}번이 이미 사용 중입니다. 다른 마스코트 인스턴스가 실행 중인지 확인해 주세요.`,
    portErr: (port, msg) => `로컬 훅 서버(${port}) 시작 실패: ${msg}`,
  },
  en: {
    name: 'Antigravity Mascot',
    tooltip: 'AGY · Claude · Codex · DSH Taskbar Mascots',
    openDashboard: 'Open Mascot Control Deck…',
    testAgy: 'Test: Antigravity (Gravi Space Kitty)',
    testClaude: 'Test: Claude (Chlo Baby Red Panda)',
    testCodex: 'Test: Codex (Codi Mint Penguin)',
    testDsh: 'Test: DSH (Deepy Baby Whale)',
    dismissNow: 'Dismiss Mascot Now',
    size: 'Mascot Size',
    sizes: ['Small (100%)', 'Medium (135%)', 'Large (170%)'],
    language: 'Language',
    langAuto: 'System Default',
    sound: 'Sound & Voice Effects',
    autostart: 'Start with Windows',
    agySection: 'Antigravity Integration (Plugin Hook)',
    agyStopHook: 'Alert when Antigravity finishes (Stop)',
    claudeSection: 'Claude Code Integration (Hook)',
    claudeStopHook: 'Also alert after Claude replies (Stop)',
    codexSection: 'Codex Desktop Notifications',
    codexHook: 'Also install Codex CLI hooks (hooks.json)',
    dshSection: 'DSH (DeepSeek Harness) Cordis Extension',
    toasts: 'Watch Windows Desktop Notifications',
    quit: 'Quit',
    already: 'Antigravity Mascot is already running in the system tray.',
    started: 'Antigravity Mascot Active',
    startedOk: 'Gravi, Chlo, Codi & Deepy are watching your taskbar!',
    portBusy: port => `Port ${port} is already in use. Check if another instance is running.`,
    portErr: (port, msg) => `Failed to start local hook server on port ${port}: ${msg}`,
  },
};

module.exports = { LANGS, T, resolve };
