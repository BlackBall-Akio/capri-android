// ======== the one line to change when the site is online ========
// Where the APK is. On GitHub, upload it to a Release of your repository and put that link here:
//   https://github.com/USERNAME/REPOSITORY/releases/latest/download/capri-android.apk
// ("latest" always gives the newest release, so new versions need no change here.)
const APK_URL = 'https://github.com/BlackBall-Akio/capri-android/releases/latest/download/capri-android.apk';
// ===================================================================

// Capri for Android, the download site: her wave (three drawings on threes), shards drifting, the demo
// download bar on the phone, and the download button (Android only; a notice while the APK isn't there).

// ---------- her wave: the drawings swapped like cels ----------
const frames = ['img/intro-wave1.webp', 'img/intro-wave2.webp', 'img/intro-wave3.webp', 'img/intro-wave2.webp'];
frames.forEach((src) => { const i = new Image(); i.src = src; }); // loaded before they're shown
const her = document.querySelectorAll('.capri');
let f = 0;
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  setInterval(() => {
    f = (f + 1) % frames.length;
    her.forEach((img) => { img.src = frames[f]; });
  }, 250);
}

// ---------- shards of her mane, drifting ----------
const canvas = document.getElementById('shards');
const ctx = canvas.getContext('2d');
let shards = [];
function resize() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = Math.round(Math.min(70, innerWidth / 18));
  shards = Array.from({ length: n }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    s: 3 + Math.random() * 9,
    r: Math.random() * Math.PI,
    v: 0.15 + Math.random() * 0.5,
    w: (Math.random() - 0.5) * 0.02,
    c: ['#ff1f55', '#ff1f55', '#21f07a', '#8b4dff', '#ffffff'][Math.floor(Math.random() * 5)],
  }));
}
function draw() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const p of shards) {
    p.y -= p.v;
    p.r += p.w;
    if (p.y < -20) { p.y = innerHeight + 20; p.x = Math.random() * innerWidth; }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.r);
    ctx.fillStyle = p.c;
    ctx.globalAlpha = p.c === '#ffffff' ? 0.5 : 0.7;
    ctx.beginPath();
    ctx.moveTo(0, -p.s);
    ctx.lineTo(p.s * 0.35, p.s * 0.6);
    ctx.lineTo(-p.s * 0.45, p.s * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  requestAnimationFrame(draw);
}
addEventListener('resize', resize);
resize();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) draw();

// ---------- the demo download on the phone, like a game's files ----------
const bar = document.getElementById('demoBar');
const pct = document.getElementById('demoPct');
const sizeEl = document.getElementById('demoSize');
let p = 0;
setInterval(() => {
  p = p >= 100 ? 0 : Math.min(100, p + 0.6 + Math.random() * 1.6);
  bar.style.width = `${p}%`;
  pct.textContent = `${Math.floor(p)}%`;
  sizeEl.textContent = `${((p / 100) * 3.3).toFixed(2)} / 3.3 GB`;
}, 120);

// ---------- the download ----------
const toast = document.getElementById('toast');
function say(text) {
  toast.textContent = text;
  toast.classList.add('is-on');
  clearTimeout(say.t);
  say.t = setTimeout(() => toast.classList.remove('is-on'), 5000);
}

const isAndroid = /android/i.test(navigator.userAgent);
// two downloads: the app with her core brain inside, or the app alone (both from the latest release)
const RELEASE = APK_URL.replace(/[^/]+$/, '');
const apks = [...document.querySelectorAll('[data-apk]')];
apks.forEach((a) => a.setAttribute('href', RELEASE + a.dataset.apk));
let apkReady = null; // is the APK on the site yet
if (/^https?:/i.test(APK_URL)) apkReady = true; // a GitHub Release link: there (another site can't be asked)
else fetch(APK_URL, { method: 'HEAD' }).then((r) => { apkReady = r.ok; }).catch(() => { apkReady = false; });

document.querySelectorAll('[data-download]').forEach((a) => {
  a.addEventListener('click', (e) => {
    if (!a.dataset.apk) return; // the hero's button goes down to the download section
    if (apkReady === false) {
      e.preventDefault();
      say('النسخة الأولى من التطبيق قيد الإعداد، وستتوفر هنا قريباً.');
      return;
    }
    if (!isAndroid) say('هذا التطبيق لهواتف أندرويد: افتح هذا الموقع من Chrome على هاتفك لتثبيته.');
    else say(a.dataset.apk.includes('bonsai') ? 'ملف كبير (561 MB): عبر Chrome والواي فاي. تأكد بعد التحميل أن حجمه 561 MB، ثم افتحه واسمح بالتثبيت.' : 'بعد اكتمال التحميل افتح الملف، واسمح بالتثبيت من Chrome عند الطلب.');
  });
});
if (!isAndroid) document.getElementById('dlNote').textContent = 'أنت على حاسبة: افتح هذا الموقع من Chrome على هاتفك الأندرويد لتثبيت التطبيق.';

// ---------- how many downloads: GitHub counts each APK download; the sum of every release ----------
(async () => {
  try {
    const r = await fetch('https://api.github.com/repos/BlackBall-Akio/capri-android/releases?per_page=100');
    if (!r.ok) return;
    const total = (await r.json()).reduce((n, rel) => n + (rel.assets || []).reduce((m, x) => m + (x.download_count || 0), 0), 0);
    if (!total) return;
    const el = document.getElementById('dlNum');
    document.getElementById('dlCount').hidden = false;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 1200);
      el.textContent = Math.round(total * (1 - (1 - k) ** 3)).toLocaleString('ar');
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  } catch { /* offline or rate-limited: no counter */ }
})();
