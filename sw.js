/* O Códice — service worker */
const CACHE = 'codice-v6';

const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/favicon-16.png',
];

const IMAGES = [
  './images/01-momento.jpg',
  './images/02-convidado.jpg',
  './images/03-vazio.jpg',
  './images/04-novela.jpg',
  './images/05-casa.jpg',
  './images/06-epitafio.jpg',
  './images/07-semente.jpg',
  './images/08-tempo.jpg',
  './images/09-subtracao.jpg',
  './images/10-imponderavel.jpg',
  './images/11-mais-mais-mais.jpg',
  './images/12-luz.jpg',
  './images/13-companheira.jpg',
  './images/14-precioso.jpg',
  './images/15-armario.jpg',
  './images/16-fotografias.jpg',
  './images/17-faca.jpg',
  './images/18-predicados.jpg',
  './images/19-firmeza.jpg',
  './images/20-esquecimento.jpg',
  './images/21-anonimo.jpg',
  './images/22-interrupcao.jpg',
  './images/23-silencio.jpg',
  './images/24-escutam.jpg',
  './images/25-distancia.jpg',
  './images/26-presenca.jpg',
  './images/27-desejo.jpg',
  './images/28-apenas.jpg',
  './images/29-juizo.jpg',
  './images/30-eco.jpg',
  './images/31-possibilidades.jpg',
  './images/32-ilusao.jpg',
  './images/33-apostas.jpg',
  './images/34-espera.jpg',
  './images/35-hipocrisia.jpg',
  './images/36-quase.jpg',
  './images/37-limiar.jpg',
  './images/38-construcao.jpg',
  './images/39-contagem.jpg',
  './images/40-preparacao.jpg',
  './images/41-cenarios.jpg',
  './images/42-dinamica.jpg',
  './images/43-deslocamento.jpg',
  './images/44-palavras.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      await cache.addAll(CORE);
      // Imagens em lotes para não falhar o install inteiro
      for (let i = 0; i < IMAGES.length; i += 8) {
        const chunk = IMAGES.slice(i, i + 8);
        await Promise.all(
          chunk.map((url) =>
            cache.add(url).catch(() => undefined)
          )
        );
      }
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Fontes externas: network-first, com fallback silencioso
  if (url.origin !== self.location.origin) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // App shell + assets: cache-first
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (!response || response.status !== 200 || response.type === 'opaque') {
          return response;
        }
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy));
        return response;
      });
    })
  );
});
