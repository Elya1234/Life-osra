const CACHE_NAME = 'opticap-2026-v4';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

self.addEventListener('notificationclick', (event) => {
  const action = event.action;
  event.notification.close();

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      if (clients.length > 0) {
        const client = clients[0];
        if (action === 'toggle_timer') {
          client.postMessage({ type: 'LIVE_ACTION_TOGGLE' });
        } else if (action === 'next_block') {
          client.postMessage({ type: 'LIVE_ACTION_NEXT' });
        } else if (action === 'stop_alarm') {
          client.postMessage({ type: 'LIVE_ACTION_STOP_ALARM' });
        }
        return client.focus();
      }
      return self.clients.openWindow('./');
    })
  );
});
