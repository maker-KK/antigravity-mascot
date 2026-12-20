// End-to-end automated smoke test for Antigravity Mascot v1.2 (Nano Banana 3 + Win32 Click-to-Focus):
// 1. Nano Banana 3 sprite assets + Win32 hardware click/focus bindings
// 2. Antigravity plugin & cmd.exe fallback JSON contract
// 3. Claude settings.json hook preservation & backup
// 4. Codex hooks.json preservation & Windows toast XML classifier
// 5. DSH Cordis bundle & cordis.patch.yml backup + insertion/removal
// 6. Live Electron app verifying all 4 agents, endpoints, and renderer states
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { execSync, spawn } = require('child_process');

const TEST_PORT = 47898;
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-mascot-v11-test-'));
const agyPluginDir = path.join(tmpRoot, 'plugins', 'antigravity-mascot');
const claudeSettingsFile = path.join(tmpRoot, 'claude', 'settings.json');
const codexHooksFile = path.join(tmpRoot, 'codex', 'hooks.json');
const dshDir = path.join(tmpRoot, 'dsh');
const mascotConfigFile = path.join(tmpRoot, 'config.json');

process.env.MASCOT_PORT = String(TEST_PORT);
process.env.MASCOT_AGY_PLUGIN_DIR = agyPluginDir;
process.env.MASCOT_CLAUDE_SETTINGS = claudeSettingsFile;
process.env.MASCOT_CODEX_HOOKS = codexHooksFile;
process.env.MASCOT_DSH_DIR = dshDir;

const agyHooks = require('../src/hooks-antigravity');
const claudeHooks = require('../src/hooks-claude');
const codexHooks = require('../src/hooks-codex');
const dshHooks = require('../src/hooks-dsh');
const toasts = require('../src/toasts');

function request(method, reqPath, bodyObj) {
  return new Promise((resolve, reject) => {
    const payload = bodyObj ? JSON.stringify(bodyObj) : '';
    const req = http.request({
      hostname: '127.0.0.1',
      port: TEST_PORT,
      path: reqPath,
      method,
      headers: bodyObj ? {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      } : {},
    }, res => {
      let data = '';
      res.on('data', c => { data += c; });
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  console.log('0) Verifying Nano Banana 3 RGBA sprites & Win32 bindings...');
  const spritesDir = path.join(__dirname, '..', 'assets', 'sprites');
  for (const agent of ['antigravity', 'claude', 'codex', 'dsh']) {
    for (const pose of ['happy', 'angry']) {
      const p = path.join(spritesDir, `${agent}-${pose}.png`);
      assert.ok(fs.existsSync(p), `Missing sprite: ${p}`);
      const hdr = fs.readFileSync(p).subarray(0, 8);
      assert.strictEqual(hdr.toString('hex'), '89504e470d0a1a0a', `Invalid PNG header: ${p}`);
    }
  }
  const w32 = require('../src/win32');
  for (const fn of ['isLeftMouseDown', 'isRightMouseDown', 'isForegroundHwnd', 'activate', 'alive', 'windowsOf']) {
    assert.strictEqual(typeof w32[fn], 'function', `win32.${fn} must be a function`);
  }
  assert.strictEqual(typeof w32.isLeftMouseDown(), 'boolean');
  assert.strictEqual(typeof w32.isRightMouseDown(), 'boolean');
  console.log('   OK: All 8 Nano Banana 3 PNG sprites & Win32 bindings verified');

  console.log('1) Testing Antigravity plugin & cmd.exe fallback contract...');
  const agyRes = agyHooks.apply({ enabled: true, stopHook: true, port: TEST_PORT });
  assert.strictEqual(agyRes.installed, true);
  const hooksJson = JSON.parse(fs.readFileSync(path.join(agyPluginDir, 'hooks.json'), 'utf8'));
  const stopCmd = hooksJson['antigravity-mascot'].Stop[0].command;
  const offlineStdout = execSync(`cmd.exe /c "${stopCmd}"`, {
    input: '{"terminationReason":"NO_TOOL_CALL","fullyIdle":true}',
    encoding: 'utf8',
  }).trim();
  assert.strictEqual(JSON.parse(offlineStdout).decision, 'allow');
  console.log('   OK: Offline fallback JSON =', offlineStdout);

  console.log('2) Testing Claude settings.json hook preservation...');
  fs.mkdirSync(path.dirname(claudeSettingsFile), { recursive: true });
  fs.writeFileSync(claudeSettingsFile, JSON.stringify({
    hooks: { Stop: [{ hooks: [{ type: 'command', command: 'impeccable hook', timeout: 30 }] }] },
  }, null, 2));
  const clRes = claudeHooks.apply({ enabled: true, stopHook: true, port: TEST_PORT });
  assert.strictEqual(clRes.installed, true);
  const clData = JSON.parse(fs.readFileSync(claudeSettingsFile, 'utf8'));
  assert.strictEqual(clData.hooks.Stop.length, 2);
  console.log('   OK: Claude hooks applied safely');

  console.log('3) Testing Codex hooks.json & Windows toast classifier...');
  fs.mkdirSync(path.dirname(codexHooksFile), { recursive: true });
  fs.writeFileSync(codexHooksFile, JSON.stringify({
    hooks: { Stop: [{ hooks: [{ type: 'command', command: 'claude-mem hook codex summarize', timeout: 60 }] }] },
  }, null, 2));
  const cxRes = codexHooks.apply({ enabled: true, port: TEST_PORT });
  assert.strictEqual(cxRes.installed, true);
  assert.strictEqual(JSON.parse(fs.readFileSync(codexHooksFile, 'utf8')).hooks.Stop.length, 2);
  assert.strictEqual(toasts.classifySource('OpenAI.Codex_2p2nqsd0c76g0!App'), 'codex');
  assert.strictEqual(toasts.classifySource('Claude_pzs8sxrjxfjjc!Claude'), 'claude');
  assert.strictEqual(toasts.classifySource('electron.app.Antigravity'), 'antigravity');
  assert.strictEqual(toasts.classifyReason('<text>진행해도 될까요?</text>', 'codex'), 'question');
  assert.strictEqual(toasts.classifyReason('<text>CJBS Frontend</text><text>회귀 테스트는 확인하는 검사입니다. 완료했습니다.</text>', 'codex'), 'complete');
  assert.strictEqual(toasts.extractTitle('<text>CJBS Frontend</text><text>본문</text>'), 'CJBS Frontend');
  console.log('   OK: Codex hooks & toast XML classification verified');

  console.log('4) Testing DSH Cordis bundle & cordis.patch.yml injection/removal...');
  const dshProfileDir = path.join(dshDir, 'profiles', 'desktop');
  fs.mkdirSync(dshProfileDir, { recursive: true });
  const patchFile = path.join(dshProfileDir, 'cordis.patch.yml');
  fs.writeFileSync(patchFile, '- id: ui-theme\n  config:\n    preference: dark\n', 'utf8');
  const dshOn = dshHooks.apply({ enabled: true, port: TEST_PORT });
  assert.strictEqual(dshOn.installed, true);
  assert.ok(fs.readFileSync(patchFile, 'utf8').includes('id: dsh-mascot-notify'));
  assert.ok(fs.readFileSync(patchFile, 'utf8').includes('preference: dark'));
  const dshOff = dshHooks.apply({ enabled: false, port: TEST_PORT });
  assert.strictEqual(dshOff.installed, false);
  assert.ok(!fs.readFileSync(patchFile, 'utf8').includes('id: dsh-mascot-notify'));
  assert.ok(fs.readFileSync(patchFile, 'utf8').includes('preference: dark'));
  dshHooks.apply({ enabled: true, port: TEST_PORT });
  console.log('   OK: DSH Cordis bundle & patch toggle verified');

  console.log('5) Launching live Electron app for 4-agent integration test...');
  fs.writeFileSync(mascotConfigFile, JSON.stringify({
    sound: false, firstRunDone: true, codexHook: false, dshHook: true,
  }, null, 2));

  const electronBin = require('electron');
  const child = spawn(electronBin, [path.join(__dirname, '..')], {
    env: {
      ...process.env,
      MASCOT_PORT: String(TEST_PORT),
      MASCOT_AGY_PLUGIN_DIR: agyPluginDir,
      MASCOT_CLAUDE_SETTINGS: claudeSettingsFile,
      MASCOT_CODEX_HOOKS: codexHooksFile,
      MASCOT_DSH_DIR: dshDir,
      MASCOT_CONFIG: mascotConfigFile,
      MASCOT_ALLOW_MULTI: '1',
      MASCOT_HEADLESS_TEST: '1',
      MASCOT_DEBUG: '1',
    },
    stdio: 'ignore',
  });

  try {
    let ready = null;
    for (let i = 0; i < 30; i++) {
      try {
        const r = await request('GET', '/status');
        if (r.status === 200) {
          ready = JSON.parse(r.body);
          if (ready.renderer) break;
        }
      } catch {}
      await sleep(250);
    }
    assert.ok(ready && ready.renderer, 'Electron server & renderer should become ready');
    console.log('   OK: Live server listening on port', ready.port);

    for (const [src, reason] of [
      ['antigravity', 'question'],
      ['claude', 'permission'],
      ['codex', 'complete'],
      ['dsh', 'complete'],
    ]) {
      await request('POST', `/test?source=${src}&reason=${reason}`);
      await sleep(300);
      const st = JSON.parse((await request('GET', '/status')).body);
      assert.strictEqual(st.activeAlert.source, src, `activeAlert should be ${src}`);
      assert.strictEqual(st.renderer.source, src, `renderer character should be ${src}`);
      assert.strictEqual(st.renderer.busy, true);
      console.log(`   OK: Character [${src}] active & rendered cleanly`);
    }

    // Test DSH webhook & dismiss
    const dshRes = await request('POST', '/hook/dsh?event=approval/asked', { event: 'approval/asked', reason: 'permission', toolName: 'run_shell' });
    assert.strictEqual(dshRes.status, 204);
    await request('POST', '/hook/dsh?event=turn/start', { event: 'turn/start', reason: 'dismiss' });
    await sleep(250);
    const afterDismiss = JSON.parse((await request('GET', '/status')).body);
    assert.strictEqual(afterDismiss.activeAlert, null);
    console.log('   OK: DSH hook & auto-dismiss verified');

    await request('POST', '/quit');
    await sleep(350);
  } finally {
    try { child.kill(); } catch {}
    try { fs.rmSync(tmpRoot, { recursive: true, force: true }); } catch {}
  }

  console.log('\nALL 4-AGENT SMOKE TESTS PASSED SUCCESSFULLY!');
}

main().catch(err => {
  console.error('SMOKE TEST FAILED:', err);
  process.exit(1);
});
