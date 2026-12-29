// Service worker: halaman dashboard tetap bisa dibuka saat offline.
// Network-first untuk file aplikasi (supaya update langsung terpakai); data Sheet tidak dicache di sini,
// karena tiap halaman sudah menyimpan data terakhir di localStorage.
const CACHE = 'dashboard-app-v35';
const SHELL = ['./', 'index.html', 'center/', 'center/trial/', 'center/sunp/', 'center/source-lead/', 'center/retention/', 'center/cash/', 'center/cash/bertahap/', 'sa/', 'sa/weekly/', 'sa/sunp/', 'sa/retention/', 'sa/pip/', 'cm/', 'cm/acq/', 'cm/weekly/', 'cm/sunp/', 'cm/source-lead/', 'kelas/', 'kelas/utilisasi/', 'kelas/coach/', 'kelas/student/', 'assets/shell.css', 'assets/shell.js', 'assets/report.css', 'assets/report.js', 'assets/brand.css', 'assets/sparks-mark.png', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'})))).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    // cache: 'no-cache' = selalu tanya server dulu (GitHub Pages menyimpan file 10 menit di cache browser)
    fetch(req.url, {cache: 'no-cache', credentials: 'same-origin'}).then(res => {
      if (res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('./')))
  );
});
