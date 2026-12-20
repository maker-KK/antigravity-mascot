// Win32 window inspection & reliable Windows 11 foreground activation via koffi.
// Handles Electron multi-window filtering (skips cloaked/0x0/tool helper windows)
// and forces foreground focus even from a non-focusable transparent overlay window.
const path = require('path');
const koffi = require('koffi');

const user32 = koffi.load('user32.dll');
const kernel32 = koffi.load('kernel32.dll');
let dwmapi = null;
try { dwmapi = koffi.load('dwmapi.dll'); } catch {}

const RECT = koffi.struct('RECT', {
  left: 'long',
  top: 'long',
  right: 'long',
  bottom: 'long',
});

const GetForegroundWindow = user32.func('intptr_t __stdcall GetForegroundWindow()');
const GetWindowThreadProcessId = user32.func('uint32_t __stdcall GetWindowThreadProcessId(intptr_t hWnd, _Out_ uint32_t *pid)');
const GetWindowTextW = user32.func('int __stdcall GetWindowTextW(intptr_t hWnd, void *buf, int n)');
const GetClassNameW = user32.func('int __stdcall GetClassNameW(intptr_t hWnd, void *buf, int n)');
const GetWindowLongW = user32.func('long __stdcall GetWindowLongW(intptr_t hWnd, int nIndex)');
const GetWindowRect = user32.func('int __stdcall GetWindowRect(intptr_t hWnd, _Out_ RECT *lpRect)');
const IsWindow = user32.func('int __stdcall IsWindow(intptr_t hWnd)');
const IsWindowVisible = user32.func('int __stdcall IsWindowVisible(intptr_t hWnd)');
const IsIconic = user32.func('int __stdcall IsIconic(intptr_t hWnd)');
const ShowWindow = user32.func('int __stdcall ShowWindow(intptr_t hWnd, int cmd)');
const SetForegroundWindow = user32.func('int __stdcall SetForegroundWindow(intptr_t hWnd)');
const BringWindowToTop = user32.func('int __stdcall BringWindowToTop(intptr_t hWnd)');
const SetActiveWindow = user32.func('intptr_t __stdcall SetActiveWindow(intptr_t hWnd)');
const SetWindowPos = user32.func('int __stdcall SetWindowPos(intptr_t hWnd, intptr_t hWndInsertAfter, int X, int Y, int cx, int cy, uint32_t uFlags)');
const SwitchToThisWindow = user32.func('void __stdcall SwitchToThisWindow(intptr_t hWnd, int fAltTab)');
const GetAsyncKeyState = user32.func('int16_t __stdcall GetAsyncKeyState(int vKey)');
const AllowSetForegroundWindow = user32.func('int __stdcall AllowSetForegroundWindow(uint32_t dwProcessId)');
const AttachThreadInput = user32.func('int __stdcall AttachThreadInput(uint32_t idAttach, uint32_t idAttachTo, int fAttach)');
const GetWindow = user32.func('intptr_t __stdcall GetWindow(intptr_t hWnd, uint32_t cmd)');
const keybd_event = user32.func('void __stdcall keybd_event(uint8_t vk, uint8_t scan, uint32_t flags, uintptr_t extra)');
const EnumWindowsProc = koffi.proto('int __stdcall EnumWindowsProc(intptr_t hWnd, intptr_t lp)');
const EnumWindows = user32.func('int __stdcall EnumWindows(EnumWindowsProc *cb, intptr_t lp)');
const GetThreadDesktop = user32.func('intptr_t __stdcall GetThreadDesktop(uint32_t dwThreadId)');
const GetUserObjectInformationW = user32.func('int __stdcall GetUserObjectInformationW(intptr_t hObj, int nIndex, void *pvInfo, uint32_t nLength, _Out_ uint32_t *lpnLengthNeeded)');

const OpenProcess = kernel32.func('intptr_t __stdcall OpenProcess(uint32_t access, int inherit, uint32_t pid)');
const QueryFullProcessImageNameW = kernel32.func('int __stdcall QueryFullProcessImageNameW(intptr_t h, uint32_t flags, void *buf, _Inout_ uint32_t *size)');
const CloseHandle = kernel32.func('int __stdcall CloseHandle(intptr_t h)');
const GetCurrentThreadId = kernel32.func('uint32_t __stdcall GetCurrentThreadId()');

const DwmGetWindowAttribute = dwmapi
  ? dwmapi.func('long __stdcall DwmGetWindowAttribute(intptr_t hwnd, uint32_t dwAttribute, _Out_ uint32_t *pvAttribute, uint32_t cbAttribute)')
  : null;

const SW_RESTORE = 9;
const SW_SHOW = 5;
const GW_OWNER = 4;
const GWL_EXSTYLE = -20;
const WS_EX_TOOLWINDOW = 0x00000080;
const WS_EX_NOACTIVATE = 0x08000000;
const VK_LBUTTON = 0x01;
const VK_RBUTTON = 0x02;
const VK_MENU = 0x12;

function isLeftMouseDown() {
  try { return (GetAsyncKeyState(VK_LBUTTON) & 0x8000) !== 0; } catch { return false; }
}

function isRightMouseDown() {
  try { return (GetAsyncKeyState(VK_RBUTTON) & 0x8000) !== 0; } catch { return false; }
}

function isForegroundHwnd(hwnd) {
  try { return !!hwnd && GetForegroundWindow() === hwnd; } catch { return false; }
}
const KEYEVENTF_KEYUP = 2;
const PROCESS_QUERY_LIMITED_INFORMATION = 0x1000;
const UOI_NAME = 2;
const DWMWA_CLOAKED = 14;
const ASFW_ANY = 0xFFFFFFFF;
const HWND_TOPMOST = -1;
const HWND_NOTOPMOST = -2;
const SWP_NOMOVE = 0x0002;
const SWP_NOSIZE = 0x0001;
const SWP_SHOWWINDOW = 0x0040;

const pathCache = new Map();

function currentDesktopName() {
  try {
    const hDesk = GetThreadDesktop(GetCurrentThreadId());
    if (!hDesk) return '';
    const buf = Buffer.alloc(512);
    const needed = [0];
    if (GetUserObjectInformationW(hDesk, UOI_NAME, buf, buf.length, needed)) {
      return buf.toString('utf16le').replace(/\0.*$/, '');
    }
  } catch {}
  return '';
}

function pidOf(hwnd) {
  const p = [0];
  GetWindowThreadProcessId(hwnd, p);
  return p[0];
}

function threadOf(hwnd) {
  const p = [0];
  return GetWindowThreadProcessId(hwnd, p);
}

function exePath(pid) {
  if (!pid) return '';
  if (pathCache.has(pid)) return pathCache.get(pid);
  let res = '';
  const h = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
  if (h) {
    const buf = Buffer.alloc(2048);
    const size = [1024];
    if (QueryFullProcessImageNameW(h, 0, buf, size)) {
      res = buf.toString('utf16le', 0, size[0] * 2);
    }
    CloseHandle(h);
  }
  if (pathCache.size > 400) pathCache.clear();
  if (res) pathCache.set(pid, res);
  return res;
}

function titleOf(hwnd) {
  const buf = Buffer.alloc(1024);
  const n = GetWindowTextW(hwnd, buf, 511);
  return n > 0 ? buf.toString('utf16le', 0, n * 2) : '';
}

function classOf(hwnd) {
  const buf = Buffer.alloc(512);
  const n = GetClassNameW(hwnd, buf, 255);
  return n > 0 ? buf.toString('utf16le', 0, n * 2) : '';
}

function isCloaked(hwnd) {
  if (!DwmGetWindowAttribute) return false;
  try {
    const val = [0];
    const hr = DwmGetWindowAttribute(hwnd, DWMWA_CLOAKED, val, 4);
    return hr === 0 && val[0] !== 0;
  } catch {
    return false;
  }
}

function rectOf(hwnd) {
  const r = { left: 0, top: 0, right: 0, bottom: 0 };
  if (!GetWindowRect(hwnd, r)) return { width: 0, height: 0 };
  return {
    width: Math.max(0, r.right - r.left),
    height: Math.max(0, r.bottom - r.top),
  };
}

function info(hwnd) {
  if (!hwnd) return null;
  const pid = pidOf(hwnd);
  const full = exePath(pid);
  const exStyle = GetWindowLongW(hwnd, GWL_EXSTYLE);
  const rect = rectOf(hwnd);
  return {
    hwnd,
    pid,
    path: full,
    exe: path.basename(full).toLowerCase(),
    title: titleOf(hwnd),
    className: classOf(hwnd),
    iconic: !!IsIconic(hwnd),
    visible: !!IsWindowVisible(hwnd),
    cloaked: isCloaked(hwnd),
    toolWindow: !!(exStyle & WS_EX_TOOLWINDOW),
    noActivate: !!(exStyle & WS_EX_NOACTIVATE),
    width: rect.width,
    height: rect.height,
    area: rect.width * rect.height,
  };
}

function foreground() {
  return info(GetForegroundWindow());
}

// Filters out invisible helper windows, tool windows, and 0x0 Chromium message windows,
// and sorts candidates so the real main application window always comes first.
function scoreWindow(w) {
  let score = 0;
  if (w.visible) score += 10000;
  if (!w.cloaked) score += 5000;
  if (!w.toolWindow && !w.noActivate) score += 3000;
  if (w.iconic) score += 2000; // Minimized main window is still a real app window!
  if (w.width >= 240 && w.height >= 160) score += 4000;
  score += Math.min(3000, Math.round(w.area / 1000));
  if (/Chrome_WidgetWin_1/i.test(w.className)) score += 500;
  return score;
}

function enumerateWindows({ visibleOnly = true, realAppOnly = true } = {}) {
  const out = [];
  EnumWindows(hwnd => {
    if (GetWindow(hwnd, GW_OWNER)) return 1;
    const vis = !!IsWindowVisible(hwnd);
    if (visibleOnly && !vis) return 1;
    const i = info(hwnd);
    if (!i || !i.title || i.pid === process.pid) return 1;
    if (realAppOnly) {
      if (i.toolWindow || i.noActivate) return 1;
      if (!i.iconic && (i.width < 120 || i.height < 80)) return 1;
    }
    out.push(i);
    return 1;
  }, 0);
  out.sort((a, b) => scoreWindow(b) - scoreWindow(a));
  return out;
}

function windowsOf(exeNames, opts = {}) {
  const set = new Set((Array.isArray(exeNames) ? exeNames : [exeNames]).map(s => s.toLowerCase()));
  return enumerateWindows(opts).filter(w => set.has(w.exe));
}

function windowsMatching(predicate, opts = {}) {
  return enumerateWindows(opts).filter(predicate);
}

function alive(hwnd) {
  if (!hwnd || !IsWindow(hwnd)) return false;
  if (!IsWindowVisible(hwnd)) return false;
  const exStyle = GetWindowLongW(hwnd, GWL_EXSTYLE);
  if (exStyle & WS_EX_TOOLWINDOW) return false;
  return true;
}

// Bulletproof Windows 11 window activation from a non-focusable overlay process.
function activate(hwnd) {
  if (!hwnd || !IsWindow(hwnd)) return false;
  const fgHwnd = GetForegroundWindow();
  const fgThread = fgHwnd ? threadOf(fgHwnd) : 0;
  const targetThread = threadOf(hwnd);
  const myThread = GetCurrentThreadId();

  let attachedFg = false;
  let attachedTarget = false;

  try {
    AllowSetForegroundWindow(ASFW_ANY);
    if (fgThread && fgThread !== myThread) {
      attachedFg = !!AttachThreadInput(myThread, fgThread, 1);
    }
    if (targetThread && targetThread !== myThread && targetThread !== fgThread) {
      attachedTarget = !!AttachThreadInput(myThread, targetThread, 1);
    }

    if (IsIconic(hwnd)) ShowWindow(hwnd, SW_RESTORE);
    else ShowWindow(hwnd, SW_SHOW);

    // Windows built-in Alt-Tab switcher API + TOPMOST pulse for Windows 11 z-order breakthrough
    try { SwitchToThisWindow(hwnd, 1); } catch {}
    SetWindowPos(hwnd, HWND_TOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_SHOWWINDOW);
    SetWindowPos(hwnd, HWND_NOTOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_SHOWWINDOW);

    BringWindowToTop(hwnd);
    SetActiveWindow(hwnd);
    let ok = !!SetForegroundWindow(hwnd);

    if (!ok || GetForegroundWindow() !== hwnd) {
      // Classic Alt-key wake fallback for stubborn Windows 11 foreground lock
      keybd_event(VK_MENU, 0, 0, 0);
      keybd_event(VK_MENU, 0, KEYEVENTF_KEYUP, 0);
      BringWindowToTop(hwnd);
      SetForegroundWindow(hwnd);
      try { SwitchToThisWindow(hwnd, 1); } catch {}
      ok = GetForegroundWindow() === hwnd;
    }
    return ok || GetForegroundWindow() === hwnd;
  } finally {
    if (attachedTarget) AttachThreadInput(myThread, targetThread, 0);
    if (attachedFg) AttachThreadInput(myThread, fgThread, 0);
  }
}

module.exports = {
  currentDesktopName,
  isLeftMouseDown,
  isRightMouseDown,
  isForegroundHwnd,
  foreground,
  enumerateWindows,
  windowsOf,
  windowsMatching,
  alive,
  activate,
};
