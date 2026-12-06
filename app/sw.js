// O service worker do App AVX: guarda as telas (este casco) no celular, para o app abrir mesmo sem internet (DEC-015,
// DEC-137). Nunca guarda dado da casa: o que vem da Central passa direto, sem cópia aqui. Ao mudar qualquer arquivo
// da lista, suba a VERSAO, para o celular trocar as telas guardadas.
const VERSAO = 'app-avx-9';
const TELAS = [
  './', './index.html', './app.css', './manifest.webmanifest', './icone.svg',
  './design/tokens.css', './design/componentes.css', './design/fontes/fontes.css', './design/fontes/inter-variavel.woff2',
  './js/app.js', './js/central.js', './js/central-simulada.js', './js/texto.js', './js/telas/casa.js', './js/telas/cenas.js', './js/telas/seguranca.js', './js/telas/ajustes.js', './js/telas/mordomo.js', './js/mordomo-simulado.js', './js/telas/moldura.js', './js/telas/entrada.js', './js/voz.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(TELAS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Só as telas deste endereço; os pedidos à Central (outro endereço, ou o portão neste) nunca passam pelo guardado
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/portao/')) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
