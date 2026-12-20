// Antigravity Mascot v1.2 — Main Process
// Unified Windows taskbar companion with 4 Nano Banana 3 animal mascots for:
//   - Antigravity (Gravi — Fluffy Scottish Fold Space Kitten)
//   - Claude      (Chlo  — Warm Apricot Baby Red Panda)
//   - Codex       (Codi  — Fluffy Mint Baby Emperor Penguin)
//   - DSH         (Deepy — Sapphire Harness Baby Whale)
const { app, BrowserWindow, Tray, Menu, screen, ipcMain, shell, nativeImage, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { spawn, execFile } = require('child_process');

const i18n = require('./i18n');
const agyHooks = require('./hooks-antigravity');
const claudeHooks = require('./hooks-claude');
const codexHooks = require('./hooks-codex');
const dshHooks = require('./hooks-dsh');
const toasts = require('./toasts');

let w32 = null;
try {
  w32 = require('./win32');
} catch (err) {
  console.error('[win32] failed to load koffi bindings:', err.message);
}

const PORT = +process.env.MASCOT_PORT || agyHooks.DEFAULT_PORT;
const BASE_HEIGHT = 248;
const SCALES = [1, 1.35, 1.7];
const SOURCES = ['antigravity', 'claude', 'codex', 'dsh'];
const ASSETS = path.join(__dirname, '..', 'assets');

app.setAppUserModelId('com.makerkk.antigravity.mascot');

// Prevent accidental launches inside non-interactive sandbox desktops (e.g. exebox-*)
// from grabbing the single-instance lock or port away from the real Windows desktop!
if (!process.env.MASCOT_HEADLESS_TEST && w32 && typeof w32.currentDesktopName === 'function') {
  const desk = w32.currentDesktopName();
  if (desk && /^exebox-/i.test(desk)) {
    console.error(`[mascot] Refusing to start inside sandbox desktop "${desk}". Launch from Windows Explorer instead.`);
    app.quit();
    process.exit(0);
  }
}

if (!process.env.MASCOT_ALLOW_MULTI && !app.requestSingleInstanceLock()) {
  app.quit();
  process.exit(0);
}

// ---------- Persistent Config ----------
const cfgFile = () => process.env.MASCOT_CONFIG || path.join(app.getPath('userData'), 'config.json');

let cfg = {
  lang: 'auto',
  scale: 1.35,
  sound: true,
  volume: 0.85,
  pauseSec: 7,
  autostart: false,
  agyHook: true,
  agyStopHook: true,
  claudeHook: true,
  claudeStopHook: true,
  codexToast: true,
  codexHook: false,
  dshHook: true,
  toasts: true,
  firstRunDone: false,
};

function loadCfg() {
  try {
    if (fs.existsSync(cfgFile())) {
      const saved = JSON.parse(fs.readFileSync(cfgFile(), 'utf8'));
      cfg = { ...cfg, ...saved };
      if (!SCALES.includes(cfg.scale)) cfg.scale = 1.35;
    }
  } catch (e) {
    console.error('[cfg] load error:', e.message);
  }
}

function saveCfg() {
  try {
    fs.mkdirSync(path.dirname(cfgFile()), { recursive: true });
    fs.writeFileSync(cfgFile(), JSON.stringify(cfg, null, 2) + '\n', 'utf8');
  } catch (e) {
    console.error('[cfg] save error:', e.message);
  }
}

const curScale = () => (SCALES.includes(cfg.scale) ? cfg.scale : 1.35);
const curLang = () => i18n.resolve(cfg.lang);
const t = () => i18n.T[curLang()];
const normalizeSource = s => (SOURCES.includes(s) ? s : 'antigravity');

// ---------- Target App Descriptors (Window Detection + Focus/Launch) ----------
const APP_TARGETS = {
  antigravity: {
    exes: ['antigravity.exe'],
    titleRe: /\bantigravity\b/i,
    aumid: 'electron.app.Antigravity',
    fallbackExe: () => path.join(process.env.LOCALAPPDATA || '', 'Programs', 'antigravity', 'Antigravity.exe'),
  },
  claude: {
    exes: ['claude.exe'],
    titleRe: /\bclaude\b/i,
    aumid: 'Claude_pzs8sxrjxfjjc!Claude',
    protocol: 'claude://',
    fallbackExe: () => '',
  },
  codex: {
    exes: ['chatgpt.exe', 'codex.exe'],
    titleRe: /\b(codex|chatgpt)\b/i,
    aumid: 'OpenAI.Codex_2p2nqsd0c76g0!App',
    fallbackExe: () => '',
  },
  dsh: {
    exes: ['deepseek harness.exe', 'dsh.exe'],
    titleRe: /deepseek\s*harness|\bdsh\b/i,
    aumid: 'com.deepseek.dsh',
    fallbackExe: () => path.join(process.env.LOCALAPPDATA || '', 'Programs', 'DeepSeek Harness', 'DeepSeek Harness.exe'),
  },
};

const ALL_KNOWN_EXES = new Set(
  Object.values(APP_TARGETS).flatMap(spec => spec.exes.map(e => e.toLowerCase()))
);

// ---------- Runtime State ----------
let overlayWin = null;
let settingsWin = null;
let tray = null;
let server = null;
let stopToasts = null;

let activeAlert = null; // { source, reason } | null
let lastShownSource = 'antigravity';
let pendingStatusReply = null;
let lastFocusResult = null;
let overlayHitboxes = null; // { mascot, bubble } in CSS px
let cursorOverOverlay = false;
let cursorPollTimer = null;
let prevLeftMouseDown = false;
let prevRightMouseDown = false;
let lastOverlayClickAt = 0;
const dismissCooldownUntil = { antigravity: 0, claude: 0, codex: 0, dsh: 0 };
const recentEvents = [];

const fgActive = { antigravity: false, claude: false, codex: false, dsh: false };
const lastHwnd = { antigravity: 0, claude: 0, codex: 0, dsh: 0 };
const knownExe = {
  antigravity: APP_TARGETS.antigravity.fallbackExe(),
  claude: '',
  codex: '',
  dsh: APP_TARGETS.dsh.fallbackExe(),
};

function recordEvent(source, detail) {
  const now = new Date();
  const time = now.toTimeString().slice(0, 8);
  recentEvents.unshift({ source: normalizeSource(source), detail, time });
  if (recentEvents.length > 16) recentEvents.length = 16;
  broadcastState();
}

function matchesApp(w, source) {
  if (!w || w.pid === process.pid) return false;
  if (/mascot/i.test(w.title) || w.exe === 'antigravitymascot.exe') return false;
  const spec = APP_TARGETS[source];
  if (!spec) return false;
  const exe = (w.exe || '').toLowerCase();
  if (spec.exes.includes(exe)) return true;
  // Never let one AI desktop app's window title cross-match another AI app (e.g., Antigravity titled "Claude ...")
  if (ALL_KNOWN_EXES.has(exe)) return false;
  // Avoid matching a browser tab mentioning the app name when the native desktop app exists
  if (/^(chrome|msedge|firefox|brave|arc)\.exe$/.test(exe)) return false;
  return spec.titleRe.test(w.title);
}

// ---------- Overlay Window ----------
function calcOverlayBounds() {
  const wa = screen.getPrimaryDisplay().workArea;
  const h = Math.round(BASE_HEIGHT * curScale());
  return {
    x: wa.x,
    y: wa.y + wa.height - h,
    width: wa.width,
    height: h,
  };
}

function pushOverlayConfig() {
  if (!overlayWin || overlayWin.isDestroyed()) return;
  overlayWin.webContents.setZoomFactor(curScale());
  overlayWin.webContents.send('config', {
    lang: curLang(),
    sound: cfg.sound,
    volume: cfg.volume,
    pauseSec: cfg.pauseSec,
  });
}

function createOverlayWindow() {
  overlayWin = new BrowserWindow({
    ...calcOverlayBounds(),
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    focusable: false,
    title: 'Antigravity Mascot Overlay',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      autoplayPolicy: 'no-user-gesture-required',
      backgroundThrottling: false,
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  });

  overlayWin.setAlwaysOnTop(true, 'screen-saver');
  overlayWin.setIgnoreMouseEvents(true, { forward: true });
  overlayWin.setMenu(null);
  overlayWin.loadFile(path.join(__dirname, 'mascot.html'), { query: { lang: curLang() } });

  overlayWin.webContents.on('did-finish-load', () => {
    pushOverlayConfig();
  });

  overlayWin.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  overlayWin.webContents.on('will-navigate', e => e.preventDefault());

  const refit = () => {
    if (overlayWin && !overlayWin.isDestroyed()) overlayWin.setBounds(calcOverlayBounds());
  };
  screen.on('display-metrics-changed', refit);
  screen.on('display-added', refit);
  screen.on('display-removed', refit);
}

function showOverlay() {
  if (!overlayWin || overlayWin.isDestroyed()) return;
  overlayWin.setBounds(calcOverlayBounds());
  cursorOverOverlay = false;
  overlayWin.setIgnoreMouseEvents(true, { forward: true });
  if (!overlayWin.isVisible()) overlayWin.showInactive();
  overlayWin.setAlwaysOnTop(true, 'screen-saver');
  overlayWin.moveTop();
  startCursorPoll();
}

function pointInRect(px, py, r, pad) {
  if (!r || r.width <= 0 || r.height <= 0) return false;
  return px >= r.left - pad && px <= r.right + pad && py >= r.top - pad && py <= r.bottom + pad;
}

function handleOverlayClick(sourceHint, isRightClick, trigger) {
  const now = Date.now();
  if (now - lastOverlayClickAt < 450) return false;
  lastOverlayClickAt = now;

  const target = normalizeSource(
    sourceHint || (activeAlert && activeAlert.source) || lastShownSource
  );
  dismissCooldownUntil[target] = now + 4500;
  activeAlert = null;
  stopCursorPoll();

  if (overlayWin && !overlayWin.isDestroyed()) {
    overlayWin.setIgnoreMouseEvents(true, { forward: true });
    if (trigger === 'win32-poll') {
      overlayWin.webContents.send('leave', { clicked: !isRightClick });
    }
  }

  if (isRightClick) {
    recordEvent(target, `우클릭으로 숨김 (${trigger})`);
  } else {
    recordEvent(target, `마스코트 클릭 → 창 전환 (${trigger})`);
    focusTarget(target, trigger);
  }
  broadcastState();
  return true;
}

// Native Win32 cursor + hardware click polling (20ms while overlay is visible) completely eliminates
// Windows transparent focusable:false window missed-click bugs!
function pollCursorOverOverlay() {
  if (!overlayWin || overlayWin.isDestroyed() || !overlayWin.isVisible()) {
    stopCursorPoll();
    return;
  }
  try {
    const leftDown = !!(w32 && typeof w32.isLeftMouseDown === 'function' && w32.isLeftMouseDown());
    const rightDown = !!(w32 && typeof w32.isRightMouseDown === 'function' && w32.isRightMouseDown());
    const leftPressed = leftDown && !prevLeftMouseDown;
    const rightPressed = rightDown && !prevRightMouseDown;
    prevLeftMouseDown = leftDown;
    prevRightMouseDown = rightDown;

    if (!overlayHitboxes) return;
    const pt = screen.getCursorScreenPoint();
    const b = overlayWin.getBounds();
    const z = curScale();
    const cx = (pt.x - b.x) / z;
    const cy = (pt.y - b.y) / z;
    const over = pointInRect(cx, cy, overlayHitboxes.mascot, 18) ||
      pointInRect(cx, cy, overlayHitboxes.bubble, 12);

    if (over !== cursorOverOverlay) {
      cursorOverOverlay = over;
      if (over) overlayWin.setIgnoreMouseEvents(false);
      else overlayWin.setIgnoreMouseEvents(true, { forward: true });
      overlayWin.webContents.send('hover', over);
    }

    if (over && activeAlert) {
      if (leftPressed) {
        handleOverlayClick(activeAlert.source, false, 'win32-poll');
      } else if (rightPressed) {
        handleOverlayClick(activeAlert.source, true, 'win32-poll');
      }
    }
  } catch {}
}

function startCursorPoll() {
  if (cursorPollTimer) return;
  prevLeftMouseDown = !!(w32 && typeof w32.isLeftMouseDown === 'function' && w32.isLeftMouseDown());
  prevRightMouseDown = !!(w32 && typeof w32.isRightMouseDown === 'function' && w32.isRightMouseDown());
  cursorPollTimer = setInterval(pollCursorOverOverlay, 20);
}

function stopCursorPoll() {
  if (cursorPollTimer) {
    clearInterval(cursorPollTimer);
    cursorPollTimer = null;
  }
  cursorOverOverlay = false;
  prevLeftMouseDown = false;
  prevRightMouseDown = false;
}

function notify({ source = 'antigravity', reason = 'complete', stage = 0, force = false } = {}) {
  if (!overlayWin || overlayWin.isDestroyed()) return false;
  const src = normalizeSource(source);
  if (!force) {
    if (Date.now() < (dismissCooldownUntil[src] || 0)) return false;
    if (fgActive[src]) return false; // User is already looking at that app!
    if (activeAlert && activeAlert.source === src) return false;
  }
  activeAlert = { source: src, reason };
  lastShownSource = src;
  showOverlay();
  overlayWin.webContents.send('notify', { source: src, reason, stage });
  broadcastState();
  return true;
}

function dismiss(onlySource = null) {
  if (!overlayWin || overlayWin.isDestroyed()) return;
  if (onlySource && activeAlert && activeAlert.source !== onlySource) return;
  if (activeAlert) {
    dismissCooldownUntil[activeAlert.source] = Date.now() + 4000;
  }
  activeAlert = null;
  cursorOverOverlay = false;
  overlayWin.setIgnoreMouseEvents(true, { forward: true });
  overlayWin.webContents.send('leave');
  broadcastState();
}

// ---------- Settings / Control Deck Window ----------
function getFullState() {
  return {
    port: PORT,
    cfg,
    activeAlert,
    fgActive,
    hooks: {
      antigravity: agyHooks.status(PORT),
      claude: claudeHooks.status(PORT),
      codex: codexHooks.status(PORT),
      dsh: dshHooks.status(PORT),
    },
    recentEvents,
  };
}

function broadcastState() {
  if (settingsWin && !settingsWin.isDestroyed()) {
    settingsWin.webContents.send('stateChanged', getFullState());
  }
}

function openSettingsWindow() {
  if (settingsWin && !settingsWin.isDestroyed()) {
    if (settingsWin.isMinimized()) settingsWin.restore();
    settingsWin.show();
    settingsWin.focus();
    return;
  }
  settingsWin = new BrowserWindow({
    width: 740,
    height: 820,
    minWidth: 580,
    minHeight: 600,
    backgroundColor: '#0B1020',
    title: 'Antigravity Mascot — 마스코트 컨트롤 데크',
    icon: path.join(ASSETS, 'icon.ico'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  });
  settingsWin.setMenu(null);
  settingsWin.loadFile(path.join(__dirname, 'settings.html'));
  settingsWin.on('closed', () => { settingsWin = null; });
}

// ---------- Foreground Polling & Bulletproof Target Activation ----------
function pollForeground() {
  if (!w32) return;
  let fg = null;
  try {
    fg = w32.foreground();
  } catch {
    return;
  }

  for (const src of SOURCES) {
    const now = matchesApp(fg, src);
    if (now) {
      lastHwnd[src] = fg.hwnd;
      if (APP_TARGETS[src].exes.includes(fg.exe) && fg.path && !/\\WindowsApps\\/i.test(fg.path)) {
        knownExe[src] = fg.path;
      }
      if (activeAlert && activeAlert.source === src) {
        dismiss(src);
      }
    }
    fgActive[src] = now;
  }
}

function launchViaAumid(aumid) {
  if (!aumid) return false;
  try {
    execFile('explorer.exe', [`shell:AppsFolder\\${aumid}`], { windowsHide: true }, () => {});
    return true;
  } catch {
    return false;
  }
}

function launchTargetFallback(src, spec, clickTrigger) {
  // App may be closed to system tray or MSIX-packaged (WindowsApps cannot be spawned directly!)
  if (spec.aumid && launchViaAumid(spec.aumid)) {
    lastFocusResult = { source: src, method: `aumid:${spec.aumid}`, clickTrigger, ok: true, at: new Date().toTimeString().slice(0, 8) };
    return true;
  }

  // Fallback to non-WindowsApps executable path or custom URI protocol
  const exe = knownExe[src] || spec.fallbackExe();
  if (exe && !/\\WindowsApps\\/i.test(exe) && fs.existsSync(exe)) {
    try {
      spawn(exe, [], { detached: true, stdio: 'ignore' }).unref();
      lastFocusResult = { source: src, method: `spawn:${path.basename(exe)}`, clickTrigger, ok: true, at: new Date().toTimeString().slice(0, 8) };
      return true;
    } catch {}
  }

  if (spec.protocol) {
    shell.openExternal(spec.protocol).catch(() => {});
    lastFocusResult = { source: src, method: `protocol:${spec.protocol}`, clickTrigger, ok: true, at: new Date().toTimeString().slice(0, 8) };
    return true;
  }

  return false;
}

function focusTarget(source, clickTrigger = 'api') {
  const src = normalizeSource(source);
  const spec = APP_TARGETS[src];
  let activated = false;

  if (w32) {
    try {
      // 1. Prefer last known real window if still alive
      let h = w32.alive(lastHwnd[src]) ? lastHwnd[src] : 0;
      let pickedVia = h ? 'lastHwnd' : '';

      // 2. Otherwise find the highest-scored real app window by executable name
      if (!h) {
        const byExe = w32.windowsOf(spec.exes, { visibleOnly: true, realAppOnly: true });
        if (byExe.length) {
          h = byExe[0].hwnd;
          pickedVia = `exe:${byExe[0].exe}`;
        }
      }

      // 3. Otherwise search non-browser windows matching app title
      if (!h) {
        const byTitle = w32.windowsMatching(w => matchesApp(w, src), { visibleOnly: true, realAppOnly: true });
        if (byTitle.length) {
          h = byTitle[0].hwnd;
          pickedVia = `title:${byTitle[0].exe}`;
        }
      }

      if (h) {
        activated = w32.activate(h);
        const fgVerified = typeof w32.isForegroundHwnd === 'function' ? w32.isForegroundHwnd(h) : activated;
        lastFocusResult = {
          source: src,
          method: pickedVia,
          clickTrigger,
          hwnd: h,
          ok: activated || fgVerified,
          fgVerified,
          at: new Date().toTimeString().slice(0, 8),
        };

        // Post-release retry (150ms): if mouse-down capture or Windows 11 foreground lock
        // blocked immediate foreground switch, retry once more and fall back to AUMID if needed!
        if (!fgVerified) {
          setTimeout(() => {
            try {
              if (w32.alive(h) && !w32.isForegroundHwnd(h)) {
                const retryOk = w32.activate(h);
                const retryFg = w32.isForegroundHwnd(h);
                if (retryFg) {
                  lastFocusResult = {
                    source: src,
                    method: `${pickedVia}:retry`,
                    clickTrigger,
                    hwnd: h,
                    ok: true,
                    fgVerified: true,
                    at: new Date().toTimeString().slice(0, 8),
                  };
                } else {
                  launchTargetFallback(src, spec, `${clickTrigger}:post-retry`);
                }
              }
            } catch {}
          }, 150);
        }
        return true;
      }
    } catch (e) {
      lastFocusResult = { source: src, method: 'win32-error', clickTrigger, error: e.message, at: new Date().toTimeString().slice(0, 8) };
      console.error('[focusTarget:win32]', src, e.message);
    }
  }

  return launchTargetFallback(src, spec, clickTrigger) || activated;
}

// ---------- Hook Sync ----------
function syncAllHooks() {
  try {
    agyHooks.apply({
      enabled: cfg.agyHook,
      stopHook: cfg.agyStopHook,
      port: PORT,
    });
  } catch (e) {
    console.error('[hooks:antigravity]', e.message);
  }
  try {
    claudeHooks.apply({
      enabled: cfg.claudeHook,
      stopHook: cfg.claudeStopHook,
      port: PORT,
    });
  } catch (e) {
    console.error('[hooks:claude]', e.message);
  }
  try {
    codexHooks.apply({
      enabled: !!cfg.codexHook,
      port: PORT,
    });
  } catch (e) {
    console.error('[hooks:codex]', e.message);
  }
  try {
    dshHooks.apply({
      enabled: !!cfg.dshHook,
      port: PORT,
    });
  } catch (e) {
    console.error('[hooks:dsh]', e.message);
  }
}

function exeForAutostart() {
  return process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
}
function argsForAutostart() {
  return app.isPackaged ? [] : [app.getAppPath()];
}
function applyAutostart(on) {
  try {
    app.setLoginItemSettings({
      openAtLogin: !!on,
      path: exeForAutostart(),
      args: argsForAutostart(),
    });
  } catch (e) {
    console.error('[autostart]', e.message);
  }
}

// ---------- Local HTTP Hook Server ----------
const CLAUDE_ASK_TOOLS = ['AskUserQuestion', 'ExitPlanMode'];

function startHookServer() {
  server = http.createServer((req, res) => {
    if (req.headers.origin) {
      res.writeHead(403);
      res.end();
      return;
    }
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      const parsed = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
      const pathname = parsed.pathname;

      if (pathname === '/status') {
        handleStatusRequest(res);
        return;
      }

      // 1. Antigravity Lifecycle Hook Endpoint (must return valid JSON on stdout!)
      if (pathname === '/hook/antigravity') {
        let payload = {};
        try { payload = JSON.parse(body || '{}'); } catch {}
        const ev = parsed.searchParams.get('event') || 'Stop';

        if (ev === 'PreInvocation' || ev === 'PostToolUse') {
          dismiss('antigravity');
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end('{}');
          return;
        }

        if (ev === 'PreToolUse') {
          const toolName = (payload.toolCall && payload.toolCall.name) || 'ask_question';
          recordEvent('antigravity', `질문/확인 요청 (${toolName})`);
          notify({ source: 'antigravity', reason: 'question' });
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end('{"decision":"allow"}');
          return;
        }

        const term = payload.terminationReason || 'NO_TOOL_CALL';
        const isErr = term === 'ERROR' || !!payload.error;
        const skipBg = payload.fullyIdle === false && !isErr;
        const canceled = term === 'USER_CANCELED';

        if (!skipBg && !canceled && cfg.agyStopHook) {
          recordEvent('antigravity', isErr ? `오류 정지 (${term})` : '작업 완료 및 대기 (Stop)');
          notify({ source: 'antigravity', reason: isErr ? 'error' : 'complete' });
        }
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end('{"decision":"allow"}');
        return;
      }

      // 2. Claude Code Hook Endpoint
      if (pathname === '/hook/claude' || pathname === '/hook') {
        res.writeHead(204);
        res.end();
        let payload = {};
        try { payload = JSON.parse(body || '{}'); } catch {}
        const ev = payload.hook_event_name || parsed.searchParams.get('event') || 'Notification';

        if (ev === 'UserPromptSubmit') {
          dismiss('claude');
          return;
        }
        if (ev === 'Notification' && payload.notification_type === 'auth_success') return;
        if (ev === 'PreToolUse' && payload.tool_name && !CLAUDE_ASK_TOOLS.includes(payload.tool_name)) return;
        if (ev === 'Stop' && !cfg.claudeStopHook) return;

        let reason = 'question';
        if (ev === 'PermissionRequest' || payload.notification_type === 'permission_prompt') reason = 'permission';
        else if (ev === 'Stop') reason = 'complete';

        recordEvent('claude', `이벤트 수신 (${ev})`);
        notify({ source: 'claude', reason });
        return;
      }

      // 3. Codex CLI Hook Endpoint
      if (pathname === '/hook/codex') {
        res.writeHead(204);
        res.end();
        let payload = {};
        try { payload = JSON.parse(body || '{}'); } catch {}
        const ev = payload.hook_event_name || parsed.searchParams.get('event') || 'Stop';
        if (ev === 'UserPromptSubmit') {
          dismiss('codex');
          return;
        }
        recordEvent('codex', `Codex 훅 수신 (${ev})`);
        notify({ source: 'codex', reason: ev === 'Stop' ? 'complete' : 'question' });
        return;
      }

      // 4. DSH (DeepSeek Harness) Cordis Extension Endpoint
      if (pathname === '/hook/dsh') {
        res.writeHead(204);
        res.end();
        let payload = {};
        try { payload = JSON.parse(body || '{}'); } catch {}
        const ev = payload.event || parsed.searchParams.get('event') || 'turn/end';
        const reason = payload.reason || 'complete';

        if (reason === 'dismiss' || ev === 'turn/start' || ev === 'approval/decided') {
          dismiss('dsh');
          return;
        }
        const label = reason === 'permission'
          ? `권한 승인 요청 (${payload.toolName || ev})`
          : reason === 'question'
            ? `질문 요청 (${payload.toolName || ev})`
            : reason === 'error'
              ? `오류 정지 (${ev})`
              : '작업 완료 및 대기 (turn/end)';
        recordEvent('dsh', label);
        notify({ source: 'dsh', reason });
        return;
      }

      // 5. Direct control endpoints (/test, /notify, /dismiss, /focus)
      if (pathname === '/test' || pathname === '/notify') {
        const source = normalizeSource(parsed.searchParams.get('source') || 'antigravity');
        const reason = parsed.searchParams.get('reason') || 'complete';
        const stage = Number(parsed.searchParams.get('stage') || 0);
        const force = pathname === '/test';
        recordEvent(source, force ? `수동 테스트 (${reason})` : `알림 호출 (${reason})`);
        notify({ source, reason, stage, force });
        res.writeHead(204);
        res.end();
        return;
      }

      if (pathname === '/dismiss') {
        const source = parsed.searchParams.get('source') || null;
        dismiss(source);
        res.writeHead(204);
        res.end();
        return;
      }

      if (pathname === '/focus') {
        const source = normalizeSource(parsed.searchParams.get('source') || lastShownSource);
        focusTarget(source);
        res.writeHead(204);
        res.end();
        return;
      }

      if (process.env.MASCOT_DEBUG && pathname === '/quit') {
        res.writeHead(204);
        res.end();
        app.quit();
        return;
      }

      res.writeHead(404);
      res.end();
    });
  });

  server.on('error', err => {
    const T = t();
    dialog.showErrorBox(T.name, err.code === 'EADDRINUSE' ? T.portBusy(PORT) : T.portErr(PORT, err.message));
  });

  server.listen(PORT, '127.0.0.1');
}

function handleStatusRequest(res) {
  const send = obj => {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(obj));
  };
  const base = {
    ...getFullState(),
    w32Loaded: !!w32,
    lastFocusResult,
    windowVisible: !!overlayWin && !overlayWin.isDestroyed() && overlayWin.isVisible(),
    bounds: overlayWin && !overlayWin.isDestroyed() ? overlayWin.getBounds() : null,
  };
  if (!overlayWin || overlayWin.isDestroyed()) return send(base);
  const timer = setTimeout(() => {
    pendingStatusReply = null;
    send(base);
  }, 500);
  pendingStatusReply = rendererStatus => {
    clearTimeout(timer);
    send({ ...base, renderer: rendererStatus });
  };
  overlayWin.webContents.send('status');
}

// ---------- Tray ----------
const trayIcons = {};

function setTrayPing(ping) {
  if (!tray) return;
  tray.setImage(ping ? trayIcons.ping : trayIcons.normal);
}

function applyConfigPatch(patch) {
  cfg = { ...cfg, ...patch };
  saveCfg();

  if ('scale' in patch && overlayWin && !overlayWin.isDestroyed()) {
    overlayWin.setBounds(calcOverlayBounds());
  }
  pushOverlayConfig();

  if (
    'agyHook' in patch || 'agyStopHook' in patch ||
    'claudeHook' in patch || 'claudeStopHook' in patch ||
    'codexHook' in patch || 'dshHook' in patch
  ) {
    syncAllHooks();
  }
  if ('autostart' in patch) {
    applyAutostart(cfg.autostart);
  }
  if (tray) {
    tray.setToolTip(`${t().tooltip} (v${app.getVersion()})`);
    buildTrayMenu();
  }
  broadcastState();
  return getFullState();
}

function buildTrayMenu() {
  if (!tray) return;
  const T = t();
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: T.openDashboard, click: () => openSettingsWindow() },
    { type: 'separator' },
    { label: T.testAgy, click: () => { recordEvent('antigravity', '트레이 테스트'); notify({ source: 'antigravity', reason: 'question', force: true }); } },
    { label: T.testClaude, click: () => { recordEvent('claude', '트레이 테스트'); notify({ source: 'claude', reason: 'permission', force: true }); } },
    { label: T.testCodex, click: () => { recordEvent('codex', '트레이 테스트'); notify({ source: 'codex', reason: 'complete', force: true }); } },
    { label: T.testDsh, click: () => { recordEvent('dsh', '트레이 테스트'); notify({ source: 'dsh', reason: 'complete', force: true }); } },
    { label: T.dismissNow, click: () => dismiss() },
    { type: 'separator' },
    {
      label: T.size,
      submenu: SCALES.map((val, idx) => ({
        label: T.sizes[idx],
        type: 'radio',
        checked: curScale() === val,
        click: () => {
          applyConfigPatch({ scale: val });
          notify({ source: lastShownSource, reason: 'complete', force: true });
        },
      })),
    },
    {
      label: T.language,
      submenu: [['auto', T.langAuto], ...i18n.LANGS].map(([val, label]) => ({
        label,
        type: 'radio',
        checked: (cfg.lang || 'auto') === val,
        click: () => applyConfigPatch({ lang: val }),
      })),
    },
    {
      label: T.sound,
      type: 'checkbox',
      checked: cfg.sound,
      click: m => applyConfigPatch({ sound: m.checked }),
    },
    {
      label: T.autostart,
      type: 'checkbox',
      checked: cfg.autostart,
      click: m => applyConfigPatch({ autostart: m.checked }),
    },
    { type: 'separator' },
    {
      label: T.agySection,
      type: 'checkbox',
      checked: cfg.agyHook,
      click: m => applyConfigPatch({ agyHook: m.checked }),
    },
    {
      label: T.claudeSection,
      type: 'checkbox',
      checked: cfg.claudeHook,
      click: m => applyConfigPatch({ claudeHook: m.checked }),
    },
    {
      label: T.codexSection,
      type: 'checkbox',
      checked: cfg.codexToast,
      click: m => applyConfigPatch({ codexToast: m.checked }),
    },
    {
      label: T.dshSection,
      type: 'checkbox',
      checked: cfg.dshHook,
      click: m => applyConfigPatch({ dshHook: m.checked }),
    },
    {
      label: T.toasts,
      type: 'checkbox',
      checked: cfg.toasts,
      click: m => applyConfigPatch({ toasts: m.checked }),
    },
    { type: 'separator' },
    { label: T.quit, click: () => app.quit() },
  ]));
}

function createTray() {
  trayIcons.normal = nativeImage.createFromPath(path.join(ASSETS, 'tray.ico'));
  trayIcons.ping = nativeImage.createFromPath(path.join(ASSETS, 'tray-ping.ico'));
  tray = new Tray(trayIcons.normal);
  tray.setToolTip(`${t().tooltip} (v${app.getVersion()})`);
  tray.on('click', () => tray.popUpContextMenu());
  tray.on('double-click', () => openSettingsWindow());
  buildTrayMenu();
}

// ---------- IPC Handlers ----------
ipcMain.on('mascot:mouse', (_e, over) => {
  if (overlayWin && !overlayWin.isDestroyed()) {
    cursorOverOverlay = !!over;
    if (over) overlayWin.setIgnoreMouseEvents(false);
    else overlayWin.setIgnoreMouseEvents(true, { forward: true });
  }
});

ipcMain.on('mascot:hitboxes', (_e, boxes) => {
  overlayHitboxes = boxes || null;
});

ipcMain.on('mascot:idle', () => {
  if (activeAlert || !overlayWin || overlayWin.isDestroyed()) return;
  stopCursorPoll();
  overlayHitboxes = null;
  overlayWin.setIgnoreMouseEvents(true, { forward: true });
  overlayWin.hide();
});

ipcMain.on('mascot:ping', (_e, on) => setTrayPing(on));

ipcMain.on('mascot:clicked', (_e, rendererSource) => {
  handleOverlayClick(rendererSource, false, 'dom-ipc');
});

ipcMain.on('mascot:dismissOnly', (_e, rendererSource) => {
  handleOverlayClick(rendererSource, true, 'dom-ipc');
});

ipcMain.on('mascot:status', (_e, s) => {
  if (pendingStatusReply) {
    pendingStatusReply(s);
    pendingStatusReply = null;
  }
});

ipcMain.handle('settings:getState', () => getFullState());
ipcMain.handle('settings:updateConfig', (_e, patch) => applyConfigPatch(patch || {}));
ipcMain.handle('settings:test', (_e, opts = {}) => {
  const source = normalizeSource(opts.source || 'antigravity');
  const reason = opts.reason || 'question';
  const stage = Number(opts.stage || 0);
  recordEvent(source, `컨트롤 데크 테스트 (${reason})`);
  return notify({ source, reason, stage, force: true });
});
ipcMain.handle('settings:focusApp', (_e, source) => focusTarget(normalizeSource(source)));
ipcMain.handle('settings:dismiss', () => {
  dismiss();
  return true;
});

// ---------- App Lifecycle ----------
app.on('second-instance', () => {
  if (tray) {
    tray.displayBalloon({
      title: t().name,
      content: t().already,
      iconType: 'info',
    });
  }
  openSettingsWindow();
});

app.on('window-all-closed', () => {
  // Keep running in system tray
});

app.on('before-quit', () => {
  try { if (stopToasts) stopToasts(); } catch {}
  try { if (server) server.close(); } catch {}
});

app.whenReady().then(() => {
  loadCfg();
  createOverlayWindow();
  createTray();
  startHookServer();
  syncAllHooks();
  buildTrayMenu();

  if (cfg.autostart) applyAutostart(true);
  setInterval(pollForeground, 300);

  stopToasts = toasts.watch((source, reason, title) => {
    if (!cfg.toasts) return;
    if (source === 'codex' && !cfg.codexToast) return;
    const tag = title ? `${title} · ${reason}` : reason;
    recordEvent(source, `Windows 알림 감지 (${tag})`);
    notify({ source, reason });
  });

  if (!cfg.firstRunDone && !process.env.MASCOT_HEADLESS_TEST) {
    cfg.firstRunDone = true;
    saveCfg();
    if (tray) {
      tray.displayBalloon({
        title: t().started,
        content: t().startedOk,
        iconType: 'info',
      });
    }
  }
});
