const CACHE_NAME = "wollu-manager-v20260604-full-game-ux";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./site.webmanifest",
  "./assets/favicon-192.png",
  "./assets/favicon-512.png",
  "./assets/wollu-manager-icon.png",
  "./assets/wollu-manager-logo.png",
  "./assets/wollu-manager-wordmark.png",
  "./assets/wollu-header-light.png",
  "./assets/wollu-header-dark.png",
  "./assets/game-art/coin-back.webp",
  "./assets/game-art/coin-front.webp",
  "./assets/game-art/coin-stage.webp",
  "./assets/game-art/dice-face.webp",
  "./assets/game-art/dice-stage.webp",
  "./assets/game-art/bingo-stage.webp",
  "./assets/game-art/bomb-stage.webp",
  "./assets/game-art/drawlots-stage.webp",
  "./assets/game-art/mission-stage.webp",
  "./assets/game-art/mines-bomb.webp",
  "./assets/game-art/mines-stage.webp",
  "./assets/game-art/mines-tile.webp",
  "./assets/game-art/order-stage.webp",
  "./assets/game-art/roulette-hub.webp",
  "./assets/game-art/roulette-stage.webp",
  "./assets/game-icons/baseball.png",
  "./assets/game-icons/bingo.png",
  "./assets/game-icons/bomb.png",
  "./assets/game-icons/coin.png",
  "./assets/game-icons/dice.png",
  "./assets/game-icons/drawlots.png",
  "./assets/game-icons/game2048.png",
  "./assets/game-icons/gomoku.png",
  "./assets/game-icons/ladder.png",
  "./assets/game-icons/memory.png",
  "./assets/game-icons/mines.png",
  "./assets/game-icons/mission.png",
  "./assets/game-icons/namepick.png",
  "./assets/game-icons/order.png",
  "./assets/game-icons/reaction.png",
  "./assets/game-icons/roulette.png",
  "./assets/game-icons/simon.png",
  "./assets/game-icons/sliding.png",
  "./assets/game-icons/snake.png",
  "./assets/game-icons/teammaker.png",
  "./assets/game-icons/tournament.png",
  "./assets/game-icons/typing.png",
  "./assets/game-stones/black.png",
  "./assets/game-stones/white.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;

  if (event.request.mode === "navigate" || event.request.destination === "document") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached || caches.match("./index.html"));
      return cached || fetchPromise;
    })
  );
});
