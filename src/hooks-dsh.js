// Installs/updates/removes a lightweight, non-blocking Cordis extension for DeepSeek Harness (DSH):
//   ~/.dsh/bundles/dsh-mascot-notify/index.mjs
// and registers it cleanly in ~/.dsh/profiles/desktop/cordis.patch.yml with automatic backups.
const fs = require('fs');
const os = require('os');
const path = require('path');

const DEFAULT_PORT = +process.env.MASCOT_PORT || 47822;
const BEGIN_MARK = '# >>> antigravity-mascot (auto-managed) >>>';
const END_MARK = '# <<< antigravity-mascot <<<';

function dshRoot() {
  return process.env.MASCOT_DSH_DIR || path.join(os.homedir(), '.dsh');
}

function bundleDir() {
  return path.join(dshRoot(), 'bundles', 'dsh-mascot-notify');
}

function bundleEntry() {
  return path.join(bundleDir(), 'index.mjs');
}

function patchPath() {
  return path.join(dshRoot(), 'profiles', 'desktop', 'cordis.patch.yml');
}

function buildBundleSource(port = DEFAULT_PORT) {
  return `// Auto-managed by Antigravity Mascot — non-blocking Cordis notifier for DeepSeek Harness (DSH).
const ENDPOINT = 'http://127.0.0.1:${port}/hook/dsh';

function send(event, reason, extra = {}) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1400);
    if (typeof timer.unref === 'function') timer.unref();
    fetch(\`\${ENDPOINT}?event=\${encodeURIComponent(event)}\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, reason, ...extra }),
      signal: controller.signal,
    }).catch(() => {}).finally(() => clearTimeout(timer));
  } catch {
    /* Never interfere with DSH execution when mascot is closed. */
  }
}

export function install(ctx) {
  const disposers = [];

  disposers.push(ctx.on('session/event', (_session, event) => {
    const type = event && event.type;
    if (!type) return;
    if (type === 'approval/asked') {
      send('approval/asked', 'permission', { toolName: event.data && event.data.toolName });
    } else if (type === 'approval/decided' || type === 'turn/start') {
      send(type, 'dismiss');
    } else if (type === 'turn/end') {
      const st = event.data && (event.data.status || event.data.outcome || event.data.reason);
      if (st === 'cancelled' || st === 'canceled' || st === 'aborted') return;
      const isErr = st === 'error' || st === 'failed' || !!(event.data && event.data.error);
      send('turn/end', isErr ? 'error' : 'complete', { status: st });
    } else if (type === 'tool/call') {
      const name = String((event.data && (event.data.name || event.data.toolName)) || '');
      if (/ask_user|ask_question|request_user|confirm_user/i.test(name)) {
        send('tool/call', 'question', { toolName: name });
      }
    }
  }));

  disposers.push(ctx.on('agent/error', () => {
    send('agent/error', 'error');
  }));

  return () => {
    for (const d of disposers) if (typeof d === 'function') d();
  };
}

export function apply(ctx) {
  ctx.effect(() => install(ctx));
}
`;
}

function buildPatchBlock() {
  return [
    BEGIN_MARK,
    '- insert:',
    '    - id: dsh-mascot-notify',
    '      name: ../../bundles/dsh-mascot-notify/index.mjs',
    END_MARK,
  ].join('\n');
}

function backup(p, raw) {
  const d = new Date();
  const z = n => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`;
  fs.writeFileSync(`${p}.agy-mascot-${stamp}.bak`, raw, 'utf8');
  const dir = path.dirname(p);
  const prefix = `${path.basename(p)}.agy-mascot-`;
  const old = fs.readdirSync(dir).filter(f => f.startsWith(prefix) && f.endsWith('.bak')).sort();
  for (const f of old.slice(0, Math.max(0, old.length - 5))) {
    try { fs.unlinkSync(path.join(dir, f)); } catch {}
  }
}

function stripBlock(text) {
  const re = new RegExp(`\\r?\\n?${BEGIN_MARK.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${END_MARK.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\r?\\n?`, 'g');
  return text.replace(re, '\n').replace(/\n{3,}/g, '\n\n');
}

function status(port = DEFAULT_PORT) {
  const root = dshRoot();
  const pp = patchPath();
  const ep = bundleEntry();
  const dshPresent = fs.existsSync(root) && fs.existsSync(path.dirname(pp));
  if (!dshPresent) {
    return { available: false, installed: false, path: pp };
  }
  try {
    const hasEntry = fs.existsSync(ep) && fs.readFileSync(ep, 'utf8').includes(`127.0.0.1:${port}/hook/dsh`);
    const hasPatch = fs.existsSync(pp) && fs.readFileSync(pp, 'utf8').includes('id: dsh-mascot-notify');
    return {
      available: true,
      installed: hasEntry && hasPatch,
      path: pp,
      bundlePath: ep,
    };
  } catch {
    return { available: dshPresent, installed: false, path: pp };
  }
}

function apply({ enabled = true, port = DEFAULT_PORT } = {}) {
  const pp = patchPath();
  if (!fs.existsSync(path.dirname(pp))) {
    return status(port);
  }
  const ep = bundleEntry();

  if (enabled) {
    fs.mkdirSync(bundleDir(), { recursive: true });
    fs.writeFileSync(ep, buildBundleSource(port), 'utf8');
  }

  const raw = fs.existsSync(pp) ? fs.readFileSync(pp, 'utf8') : '';
  const cleaned = stripBlock(raw).trimEnd();
  const next = enabled
    ? (cleaned ? `${cleaned}\n\n${buildPatchBlock()}\n` : `${buildPatchBlock()}\n`)
    : (cleaned ? `${cleaned}\n` : '');

  if (next !== raw) {
    if (raw) backup(pp, raw);
    const tmp = `${pp}.agy-mascot-tmp`;
    fs.writeFileSync(tmp, next, 'utf8');
    fs.renameSync(tmp, pp);
  }
  return status(port);
}

module.exports = {
  DEFAULT_PORT,
  dshRoot,
  bundleEntry,
  patchPath,
  status,
  apply,
};
