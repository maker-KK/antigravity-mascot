// Optional Codex CLI hooks manager for ~/.codex/hooks.json (Stop + UserPromptSubmit).
// Note: Codex Desktop already emits rich Windows Toast notifications (OpenAI.Codex_*!App)
// captured automatically by toasts.js with zero trusted_hash prompts; this module adds
// optional CLI hook support while strictly preserving claude-mem and all other Codex hooks.
const fs = require('fs');
const os = require('os');
const path = require('path');

const DEFAULT_PORT = +process.env.MASCOT_PORT || 47822;

function hooksPath() {
  return process.env.MASCOT_CODEX_HOOKS || path.join(os.homedir(), '.codex', 'hooks.json');
}

function markerFor(port = DEFAULT_PORT) {
  return `127.0.0.1:${port}/hook/codex`;
}

function cmdFor(port, event) {
  return `curl.exe -s -m 2 --data-binary @- "http://127.0.0.1:${port}/hook/codex?event=${event}" || exit 0`;
}

function psCmdFor(port, event) {
  return `& curl.exe -s -m 2 --data-binary '@-' "http://127.0.0.1:${port}/hook/codex?event=${event}"; exit 0`;
}

const EVENTS = ['Stop', 'UserPromptSubmit'];

function load() {
  const p = hooksPath();
  if (!fs.existsSync(p)) return { p, raw: null, data: {} };
  const raw = fs.readFileSync(p, 'utf8');
  const clean = raw.replace(/^\uFEFF/, '');
  const data = clean.trim() ? JSON.parse(clean) : {};
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('~/.codex/hooks.json must be a JSON object');
  }
  return { p, raw, data };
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

function status(port = DEFAULT_PORT) {
  const p = hooksPath();
  const codexDirExists = fs.existsSync(path.dirname(p));
  try {
    const { data } = load();
    const mark = markerFor(port);
    const isOurs = h => h && typeof h.command === 'string' && h.command.includes(mark);
    const map = {};
    for (const ev of EVENTS) {
      const groups = data.hooks && Array.isArray(data.hooks[ev]) ? data.hooks[ev] : [];
      map[ev] = groups.some(g => Array.isArray(g && g.hooks) && g.hooks.some(isOurs));
    }
    return {
      available: codexDirExists,
      installed: EVENTS.every(ev => map[ev]),
      events: map,
      path: p,
    };
  } catch {
    return {
      available: codexDirExists,
      installed: false,
      events: Object.fromEntries(EVENTS.map(ev => [ev, false])),
      path: p,
    };
  }
}

function apply({ enabled = false, port = DEFAULT_PORT } = {}) {
  const { p, raw, data } = load();
  if (!fs.existsSync(path.dirname(p)) && !enabled) return status(port);

  const before = JSON.stringify(data);
  const mark = markerFor(port);
  const isOurs = h => h && typeof h.command === 'string' && h.command.includes(mark);
  const hooks = data.hooks && typeof data.hooks === 'object' && !Array.isArray(data.hooks) ? data.hooks : {};

  for (const ev of EVENTS) {
    let groups = Array.isArray(hooks[ev]) ? hooks[ev] : [];
    groups = groups.flatMap(g => {
      if (!g || !Array.isArray(g.hooks) || !g.hooks.some(isOurs)) return [g];
      const rest = g.hooks.filter(h => !isOurs(h));
      return rest.length ? [{ ...g, hooks: rest }] : [];
    });
    if (enabled) {
      groups.push({
        hooks: [
          {
            type: 'command',
            command: cmdFor(port, ev),
            commandWindows: psCmdFor(port, ev),
            timeout: 5,
          },
        ],
      });
    }
    if (groups.length) hooks[ev] = groups;
    else delete hooks[ev];
  }

  if (Object.keys(hooks).length) data.hooks = hooks;
  else delete data.hooks;

  if (raw !== null && JSON.stringify(data) === before) return status(port);
  if (raw === null && !enabled) return status(port);

  fs.mkdirSync(path.dirname(p), { recursive: true });
  if (raw !== null) backup(p, raw);
  const tmp = `${p}.agy-mascot-tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, p);
  return status(port);
}

module.exports = {
  DEFAULT_PORT,
  hooksPath,
  status,
  apply,
};
