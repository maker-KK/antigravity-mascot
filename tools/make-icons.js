// Generates crisp multi-resolution Windows .ico and .png assets of Gravi (Space Kitty)
// using Electron's Chromium canvas so both light & dark taskbars pop with high contrast!
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const ASSETS = path.join(__dirname, '..', 'assets');

function packIco(pngBuffersWithSizes) {
  const count = pngBuffersWithSizes.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  const dirEntries = Buffer.alloc(16 * count);
  let offset = 6 + 16 * count;

  pngBuffersWithSizes.forEach(({ size, buf }, i) => {
    const base = i * 16;
    dirEntries.writeUInt8(size >= 256 ? 0 : size, base + 0);
    dirEntries.writeUInt8(size >= 256 ? 0 : size, base + 1);
    dirEntries.writeUInt8(0, base + 2);
    dirEntries.writeUInt8(0, base + 3);
    dirEntries.writeUInt16LE(1, base + 4);
    dirEntries.writeUInt16LE(32, base + 6);
    dirEntries.writeUInt32LE(buf.length, base + 8);
    dirEntries.writeUInt32LE(offset, base + 12);
    offset += buf.length;
  });

  return Buffer.concat([header, dirEntries, ...pngBuffersWithSizes.map(x => x.buf)]);
}

const RENDER_HTML = `<!doctype html><html><body style="margin:0;background:transparent">
<script>
function drawSpaceKittyIcon(size, variant) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const s = v => (v / 128) * size;

  const rrect = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.roundRect(s(x), s(y), s(w), s(h), s(r));
    ctx.closePath();
  };

  if (variant === 'app') {
    const bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, '#312E81');
    bg.addColorStop(0.55, '#4F46E5');
    bg.addColorStop(1, '#0284C7');
    rrect(6, 6, 116, 116, 30);
    ctx.fillStyle = bg;
    ctx.fill();
  }

  // Bold dark-indigo outer silhouette for high contrast on BOTH light & dark taskbars
  const outline = '#1E1B4B';

  // Left & Right Cat Ears
  const drawEar = (x1, y1, x2, y2, x3, y3, inner) => {
    ctx.beginPath();
    ctx.moveTo(s(x1), s(y1));
    ctx.quadraticCurveTo(s(x2), s(y2), s(x3), s(y3));
    ctx.closePath();
    ctx.fillStyle = inner ? '#F9A8D4' : '#F8FAFC';
    ctx.fill();
    if (!inner) {
      ctx.lineWidth = Math.max(1.4, s(6.5));
      ctx.strokeStyle = outline;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  };
  drawEar(22, 54, 18, 12, 56, 32, false);
  drawEar(106, 54, 110, 12, 72, 32, false);
  drawEar(28, 48, 27, 25, 50, 36, true);
  drawEar(100, 48, 101, 25, 78, 36, true);

  // Chubby Kitty Head
  ctx.beginPath();
  ctx.ellipse(s(64), s(74), s(47), s(41), 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, s(7));
  ctx.strokeStyle = outline;
  ctx.stroke();

  // Translucent cyan space-helmet sheen rim
  ctx.beginPath();
  ctx.ellipse(s(64), s(74), s(43), s(37), 0, 0, Math.PI * 2);
  ctx.lineWidth = Math.max(1, s(3.5));
  ctx.strokeStyle = variant === 'ping' ? '#FB923C' : '#38BDF8';
  ctx.stroke();

  // Rosy Blush Cheeks
  ctx.fillStyle = '#FB7185';
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.ellipse(s(36), s(84), s(10), s(6), 0, 0, Math.PI * 2);
  ctx.ellipse(s(92), s(84), s(10), s(6), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Big Starry Eyes
  const drawEye = cx => {
    ctx.beginPath();
    ctx.ellipse(s(cx), s(72), s(10), s(12), 0, 0, Math.PI * 2);
    ctx.fillStyle = '#1E1B4B';
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(s(cx), s(75), s(7), s(7.5), 0, 0, Math.PI * 2);
    ctx.fillStyle = variant === 'ping' ? '#F97316' : '#38BDF8';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(s(cx - 3.2), s(68), s(3.8), 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  };
  drawEye(46);
  drawEye(82);

  // Cute pink nose & w smile
  ctx.beginPath();
  ctx.arc(s(64), s(82), s(3.8), 0, Math.PI * 2);
  ctx.fillStyle = '#F472B6';
  ctx.fill();

  ctx.strokeStyle = '#1E1B4B';
  ctx.lineWidth = Math.max(1, s(3.5));
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(s(54), s(89));
  ctx.quadraticCurveTo(s(59), s(95), s(64), s(89));
  ctx.quadraticCurveTo(s(69), s(95), s(74), s(89));
  ctx.stroke();

  // Ping alert badge when active
  if (variant === 'ping') {
    ctx.beginPath();
    ctx.arc(s(104), s(24), s(21), 0, Math.PI * 2);
    ctx.fillStyle = '#EF4444';
    ctx.fill();
    ctx.lineWidth = Math.max(1.2, s(6));
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();
  }

  return c.toDataURL('image/png').split(',')[1];
}
window.drawSpaceKittyIcon = drawSpaceKittyIcon;
</script></body></html>`;

const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#312E81"/>
      <stop offset="55%" stop-color="#4F46E5"/>
      <stop offset="100%" stop-color="#0284C7"/>
    </linearGradient>
  </defs>
  <rect x="10" y="10" width="108" height="108" rx="28" fill="url(#bg)"/>
  <path d="M29 58 Q26 24 55 40 Z" fill="#FFFFFF" stroke="#7DD3FC" stroke-width="3" stroke-linejoin="round"/>
  <path d="M99 58 Q102 24 73 40 Z" fill="#FFFFFF" stroke="#7DD3FC" stroke-width="3" stroke-linejoin="round"/>
  <path d="M35 52 Q35 34 50 43 Z" fill="#FBCFE8"/>
  <path d="M93 52 Q93 34 78 43 Z" fill="#FBCFE8"/>
  <ellipse cx="64" cy="74" rx="39" ry="34" fill="#FFFFFF" stroke="#7DD3FC" stroke-width="3.5"/>
  <ellipse cx="42" cy="83" rx="7.5" ry="4.5" fill="#FB7185" opacity="0.5"/>
  <ellipse cx="86" cy="83" rx="7.5" ry="4.5" fill="#FB7185" opacity="0.5"/>
  <ellipse cx="50" cy="73" rx="7.5" ry="9" fill="#1E1B4B"/>
  <ellipse cx="78" cy="73" rx="7.5" ry="9" fill="#1E1B4B"/>
  <circle cx="50" cy="76" r="5" fill="#38BDF8"/>
  <circle cx="78" cy="76" r="5" fill="#38BDF8"/>
  <circle cx="47.5" cy="69.5" r="2.8" fill="#FFFFFF"/>
  <circle cx="75.5" cy="69.5" r="2.8" fill="#FFFFFF"/>
  <circle cx="64" cy="81" r="2.8" fill="#F472B6"/>
  <path d="M57 87 Q60.5 91.5 64 87 Q67.5 91.5 71 87" fill="none" stroke="#1E1B4B" stroke-width="2.5" stroke-linecap="round"/>
</svg>
`;

app.whenReady().then(async () => {
  fs.mkdirSync(ASSETS, { recursive: true });
  const win = new BrowserWindow({
    show: false,
    width: 300,
    height: 300,
    webPreferences: { offscreen: true },
  });

  await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(RENDER_HTML)}`);

  async function renderVariant(variant, sizes) {
    const items = [];
    for (const sz of sizes) {
      const b64 = await win.webContents.executeJavaScript(`window.drawSpaceKittyIcon(${sz}, ${JSON.stringify(variant)})`);
      items.push({ size: sz, buf: Buffer.from(b64, 'base64') });
    }
    return items;
  }

  const appFrames = await renderVariant('app', [16, 24, 32, 48, 64, 128, 256]);
  const trayNormalFrames = await renderVariant('normal', [16, 20, 24, 32, 40, 48, 64]);
  const trayPingFrames = await renderVariant('ping', [16, 20, 24, 32, 40, 48, 64]);

  fs.writeFileSync(path.join(ASSETS, 'icon.ico'), packIco(appFrames));
  fs.writeFileSync(path.join(ASSETS, 'icon.png'), appFrames.find(f => f.size === 256).buf);
  fs.writeFileSync(path.join(ASSETS, 'tray.ico'), packIco(trayNormalFrames));
  fs.writeFileSync(path.join(ASSETS, 'tray-ping.ico'), packIco(trayPingFrames));
  fs.writeFileSync(path.join(ASSETS, 'logo.svg'), LOGO_SVG, 'utf8');

  console.log('Generated Space Kitty icons in assets/:', fs.readdirSync(ASSETS).join(', '));
  app.quit();
});
