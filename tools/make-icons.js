// Generates crisp multi-resolution Windows .ico and .png assets directly from the
// Nano Banana 3 Antigravity Space Kitten sprite (assets/sprites/antigravity-happy.png)
// so both app icon and light/dark taskbar tray icons look unmistakable and studio-clean!
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

app.disableHardwareAcceleration();

const ASSETS = path.join(__dirname, '..', 'assets');
const SPRITE_PATH = path.join(ASSETS, 'sprites', 'antigravity-happy.png');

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
let cachedImg = null;

async function loadSprite(dataUrl) {
  if (cachedImg) return cachedImg;
  cachedImg = await new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = reject;
    im.src = dataUrl;
  });
  return cachedImg;
}

async function drawMascotIcon(dataUrl, size, variant) {
  const img = await loadSprite(dataUrl);
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const s = v => (v / 128) * size;

  if (variant === 'app') {
    // Rich cosmic indigo-to-cyan rounded app badge
    const bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, '#1E1B4B');
    bg.addColorStop(0.55, '#4338CA');
    bg.addColorStop(1, '#0284C7');
    ctx.beginPath();
    ctx.roundRect(s(4), s(4), s(120), s(120), s(30));
    ctx.fillStyle = bg;
    ctx.fill();

    // Subtle soft radial halo behind the Space Kitten
    const halo = ctx.createRadialGradient(s(64), s(60), s(8), s(64), s(60), s(56));
    halo.addColorStop(0, 'rgba(186, 230, 253, 0.36)');
    halo.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = halo;
    ctx.fill();

    ctx.lineWidth = Math.max(1.2, s(3.2));
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
    ctx.stroke();

    // Draw full Space Kitten comfortably centered inside badge
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(s(6), s(6), s(116), s(116), s(28));
    ctx.clip();
    ctx.drawImage(img, 0, 0, img.width, img.height, s(6), s(8), s(116), s(116));
    ctx.restore();
  } else {
    // Tray icon (16..64px): tight face-portrait crop of Space Kitten inside high-contrast circular badge
    // so it reads clearly on BOTH light and dark Windows 11 taskbars!
    const bg = ctx.createRadialGradient(s(56), s(44), s(8), s(64), s(64), s(60));
    bg.addColorStop(0, '#312E81');
    bg.addColorStop(1, '#0F172A');
    ctx.beginPath();
    ctx.arc(s(64), s(64), s(58), 0, Math.PI * 2);
    ctx.fillStyle = bg;
    ctx.fill();

    // Clip to circle & zoom onto Space Kitten's adorable face + helmet ears!
    ctx.save();
    ctx.beginPath();
    ctx.arc(s(64), s(64), s(54), 0, Math.PI * 2);
    ctx.clip();
    // Source sprite is 512x512; kitten helmet+face sits nicely around x:100..410, y:18..330
    ctx.drawImage(img, 96, 16, 326, 326, s(8), s(6), s(112), s(112));
    ctx.restore();

    // Crisp luminous outer rim
    ctx.beginPath();
    ctx.arc(s(64), s(64), s(58), 0, Math.PI * 2);
    ctx.lineWidth = Math.max(1.4, s(6.5));
    ctx.strokeStyle = variant === 'ping' ? '#FB923C' : '#38BDF8';
    ctx.stroke();

    // Alert dot badge when mascot is actively notifying
    if (variant === 'ping') {
      ctx.beginPath();
      ctx.arc(s(102), s(26), s(22), 0, Math.PI * 2);
      ctx.fillStyle = '#EF4444';
      ctx.fill();
      ctx.lineWidth = Math.max(1.2, s(6));
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
    }
  }

  return c.toDataURL('image/png').split(',')[1];
}
window.drawMascotIcon = drawMascotIcon;
</script></body></html>`;

app.whenReady().then(async () => {
  if (!fs.existsSync(SPRITE_PATH)) {
    throw new Error(`Missing Nano Banana 3 sprite: ${SPRITE_PATH}`);
  }
  const spriteDataUrl = `data:image/png;base64,${fs.readFileSync(SPRITE_PATH).toString('base64')}`;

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
      const b64 = await win.webContents.executeJavaScript(
        `window.drawMascotIcon(${JSON.stringify(spriteDataUrl)}, ${sz}, ${JSON.stringify(variant)})`
      );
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

  console.log('Generated Nano Banana 3 Space Kitten icons in assets/:', fs.readdirSync(ASSETS).join(', '));
  app.quit();
});
