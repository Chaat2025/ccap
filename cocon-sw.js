/* cocon-sw.js — mode hors ligne pour Mon Cocon */
const CACHE = "cocon-v1";
const CORE = ["./"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(e.request).then(res => {
        try {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        } catch (err) {}
        return res;
      }).catch(() => caches.match("./"));
    })
  );
});

/* Notifications push — réception côté appareil */
self.addEventListener("push", e => {
  let title = "Mon Cocon 🌸";
  let opts = { body: "Petit rappel doux — c'est ton moment Cocon 💗", tag: "cocon-rappel", data: { url: "./" } };
  try {
    if (e.data) {
      const d = e.data.json();
      if (d && d.title) { title = d.title; }
      if (d && d.body) { opts.body = d.body; }
    }
  } catch (err) {}
  e.waitUntil(self.registration.showNotification(title, opts));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
      for (const c of list) { if ("focus" in c) return c.focus(); }
      return self.clients.openWindow("./");
    })
  );
});
