// Decides whether a request to the local hook server came from a hook, not a web page.
// Listening on 127.0.0.1 is not enough: any page open in a browser can reach that address.
//   - Origin:         sent by browsers with fetch/XHR/form POSTs
//   - Sec-Fetch-Site: sent by browsers even for <img> and other plain GETs, which carry no Origin
//   - Host:           a domain re-pointed at 127.0.0.1 (DNS rebinding) still shows its own name here
// curl.exe and Node's fetch, which the hooks use, send neither of the first two headers.
const MAX_BODY_BYTES = 1e6;

function isHookRequest(headers, port) {
  if (headers.origin) return false;
  const site = headers['sec-fetch-site'];
  if (site && site !== 'none') return false;
  const host = String(headers.host || '').toLowerCase();
  return host === `127.0.0.1:${port}` || host === `localhost:${port}`;
}

// Joins the chunks before decoding, so a Korean character split across two chunks stays intact.
function readBody(req, done) {
  const chunks = [];
  let size = 0;
  req.on('data', chunk => {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      req.destroy();
      return;
    }
    chunks.push(chunk);
  });
  req.on('end', () => done(Buffer.concat(chunks).toString('utf8')));
}

module.exports = { MAX_BODY_BYTES, isHookRequest, readBody };
