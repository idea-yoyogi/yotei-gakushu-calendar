'use strict';
// 通信できるときは最新版、オフライン時は保存済みの版を表示する
const PREFIX = 'yotei-gakushu-calendar-';
const CACHE = PREFIX + 'v1';
const FILES = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = req.mode === 'navigate' ? './' : req;
    try {
      const res = await fetch(req);
      if (res.ok) e.waitUntil(cache.put(key, res.clone()));
      return res;
    } catch (err) {
      return (await cache.match(key)) || Response.error();
    }
  })());
});