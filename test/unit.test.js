// Runs on any OS without Electron: request filtering, body decoding and event rendering.
const assert = require('node:assert');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const test = require('node:test');
const { MAX_BODY_BYTES, isHookRequest, readBody } = require('../src/request-guard');

const PORT = 47822;
const host = `127.0.0.1:${PORT}`;

test('hook clients pass', () => {
  assert.ok(isHookRequest({ host, 'user-agent': 'curl/8.9.1' }, PORT));
  assert.ok(isHookRequest({ host, 'sec-fetch-mode': 'cors', 'user-agent': 'node' }, PORT));
  assert.ok(isHookRequest({ host: `localhost:${PORT}` }, PORT));
});

test('web pages are refused, including plain GETs without an Origin', () => {
  assert.ok(!isHookRequest({ host, origin: 'https://evil.example' }, PORT));
  assert.ok(!isHookRequest({ host, 'sec-fetch-site': 'cross-site' }, PORT));
  assert.ok(!isHookRequest({ host, 'sec-fetch-site': 'same-site' }, PORT));
});

test('a domain re-pointed at this computer is refused', () => {
  assert.ok(!isHookRequest({ host: `evil.example:${PORT}` }, PORT));
  assert.ok(!isHookRequest({ host: '127.0.0.1:1' }, PORT));
  assert.ok(!isHookRequest({}, PORT));
});

function serve(onBody) {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => readBody(req, body => { onBody(body); res.end(); }));
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

test('Korean text split between chunks is decoded intact', async () => {
  const text = '{"toolName":"한글도구"}';
  const raw = Buffer.from(text);
  const cut = raw.indexOf(Buffer.from('글')) + 1;
  let received;
  const server = await serve(body => { received = body; });
  await new Promise((resolve, reject) => {
    const req = http.request({ port: server.address().port, host: '127.0.0.1', method: 'POST' }, res => {
      res.resume();
      res.on('end', resolve);
    });
    req.on('error', reject);
    req.write(raw.subarray(0, cut));
    setTimeout(() => req.end(raw.subarray(cut)), 50);
  });
  server.close();
  assert.strictEqual(received, text);
});

test('an oversized body never reaches the handler', async () => {
  let called = false;
  const server = await serve(() => { called = true; });
  await new Promise(resolve => {
    const req = http.request({ port: server.address().port, host: '127.0.0.1', method: 'POST' }, resolve);
    req.on('error', resolve);
    req.end(Buffer.alloc(MAX_BODY_BYTES + 1));
  });
  server.close();
  assert.strictEqual(called, false);
});

test('main.js uses the guard and the dashboard never renders event text as HTML', () => {
  const read = name => fs.readFileSync(path.join(__dirname, '..', 'src', name), 'utf8');
  assert.match(read('main.js'), /if \(!isHookRequest\(req\.headers, PORT\)\)/);
  assert.doesNotMatch(read('settings.html'), /logList'\)\.innerHTML/);
});
