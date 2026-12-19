/* cocon-sw.js — Mon Cocon : mode hors ligne + notifications douces de la journée 💗
   Les messages vivent ICI, dans l'appareil : le serveur ne fait que buzzer,
   et rien de personnel ne quitte le téléphone. Le ton (doux/normal) du jour
   est noté par l'appli elle-même dans une petite mémoire locale (IndexedDB). */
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

/* ---------- La journée en messages doucs ---------- */
const SLOTS = [
  { h: 8, n: [
    "Doux réveil — une journée à ton rythme t'attend 💗",
    "Un nouveau jour commence. Pas de précipitation, juste toi 🌅",
    "Réveille-toi en douceur — le monde peut attendre 5 minutes de plus ☕",
    "Bonjour toi 💗 ouvre les yeux doucement, ton Cocon t'attend",
    "Nouvelle journée, petites victoires à semer 🌱",
    "Ce matin, une seule chose compte : commencer en douceur 🌅"
  ], d: [
    "Prends ton temps ce matin — le monde peut attendre 💗",
    "Réveil tout en douceur — rien n'est urgent aujourd'hui 🌅",
    "Une respiration, et on avance à ton rythme 🌸"
  ] },
  { h: 10, n: [
    "Petite pause ? Une respiration, un grand verre d'eau 🌱",
    "Un mini-pas vers ce qui compte pour toi — même 5 minutes ✨",
    "Si tu as avancé ce matin, c'est déjà bien 💗",
    "Pause douce : étire-toi un peu, tu le mérites 🌸",
    "Un petit geste pour toi, maintenant ? 🌷"
  ], d: [
    "Une pause, tout simplement — sans rien devoir 💗",
    "Respire. C'est déjà beaucoup 🌸",
    "Si c'est lourd, allège — tu as le droit 🌷"
  ] },
  { h: 12, n: [
    "Midi — pense à toi autant qu'aux autres ☀️",
    "Pause déjeuner : un vrai moment pour toi 🍽️",
    "Le matin est derrière toi — bravo pour ce qui est fait ✨",
    "Nourris-toi, repose-toi — le reste peut attendre 💗",
    "Un midi en douceur vaut mieux qu'un midi pressé 🌸"
  ], d: [
    "Midi : mange quelque chose de doux, sans pression 🌸",
    "Le matin a été ce qu'il a été — c'est suffisant 💗",
    "Une pause complète, tu l'as méritée 🌷"
  ] },
  { h: 14, n: [
    "Ta mission du jour t'attend dans ton Cocon, si tu veux 🎯",
    "Après-midi en douceur — un pas à la fois 🌸",
    "Si l'énergie baisse, fais-en moins — pas de culpabilité 💗",
    "Un petit objectif à cocher ? Même minuscule ✨",
    "L'après-midi t'appartient — choisis ce qui te fait du bien 🌷"
  ], d: [
    "Cet après-midi, une seule chose à la fois — et c'est déjà beaucoup 💗",
    "Si tu ne fais rien, ce sera déjà bien 🌸",
    "Doucement. Vraiment. 💗"
  ] },
  { h: 16, n: [
    "Tu as déjà fait beaucoup depuis ce matin ✨",
    "Milieu d'après-midi : une collation, une respiration 🍎",
    "Note une petite victoire de la journée dans ton Cocon 🌷",
    "Ce que tu as fait aujourd'hui compte, même si ça semble petit 💗",
    "Un dernier petit pas, ou une pause — les deux sont bien 🌸"
  ], d: [
    "Tu tiens le coup, et c'est immense 💗",
    "Ce soir tu pourras être fière — même de t'être reposée 🌸",
    "Si la journée pèse, elle est presque repliée 🌷"
  ] },
  { h: 18, n: [
    "La journée se replie — ce qui n'est pas fait peut attendre, vraiment 🌆",
    "Rentrer, se poser — tu l'as gagné 💗",
    "Fais le tri doucement : une chose faite = une victoire ✨",
    "Ce soir, on lâche prise sur le superflu 🌸",
    "Le soir venu, sois douce avec toi 🌷"
  ], d: [
    "La journée s'achève — tu as fait ce que tu as pu, et c'est assez 💗",
    "Lâche le superflu, garde le doux 🌸",
    "Le soir, tu ne dois rien à personne 🌷"
  ] },
  { h: 20, n: [
    "Douce soirée — un instant pour noter ta journée si le cœur t'en dit 🌙",
    "Un câlin, un livre, un silence — choisis ton cocon du soir 💗",
    "Ce soir : skincare, respiration, ou les deux 🌸",
    "Note ton humeur en 10 secondes — ton Cocon garde tout 💗",
    "La soirée t'appartient — pose-toi 🌙"
  ], d: [
    "Soirée tout en douceur — rien à produire, juste te reposer 💗",
    "Un plaid, une respiration, et la journée s'éteint 🌙",
    "Ce que la journée a été, tu peux le déposer ici 🌸"
  ] },
  { h: 21, n: [
    "C'est ton moment Cocon — une petite pause rien que pour toi 💗",
    "Le moment du soir : ta revue en 2 minutes, ou juste une respiration 🌙",
    "Ton Cocon garde ta journée — viens la déposer 💗",
    "Une dernière pensée douce avant la nuit 🌸",
    "Ce soir, tu comptes. Simplement. 💗"
  ], d: [
    "Ton moment Cocon, en toute douceur — ou juste dors tôt 💗",
    "La nuit va envelopper cette journée 🌙",
    "Tu es en sécurité ici. Bonne nuit, doucement 🌸"
  ] }
];
const THEMES = [
  { n: "Tendresse", e: "🌷" }, { n: "Douceur", e: "🌸" }, { n: "Petit courage", e: "🌱" },
  { n: "Gratitude", e: "✨" }, { n: "Cocon", e: "🏡" }, { n: "Fierté", e: "🌟" }, { n: "Légèreté", e: "🎈" }
];

function pickPushMessage(now, tone) {
  now = now || new Date();
  const h = now.getHours();
  let slot = SLOTS[0], best = 1e9;
  for (const s of SLOTS) {
    const dist = Math.abs(s.h - h);
    if (dist < best) { best = dist; slot = s; }
  }
  const arr = (tone === "doux" && slot.d && slot.d.length) ? slot.d : slot.n;
  const idx = Math.floor(now.getTime() / 864e5) % arr.length;
  const th = THEMES[now.getDay()];
  return { title: "Mon Cocon · " + th.e + " " + th.n, body: arr[idx] };
}
self.__coconPickMsg = pickPushMessage;
self.__coconSlots = SLOTS;

/* Le ton du jour, noté par l'appli dans IndexedDB (rien ne sort du téléphone) */
function idbTone() {
  return new Promise(resolve => {
    try {
      const rq = indexedDB.open("cocon-push", 1);
      rq.onupgradeneeded = () => { try { rq.result.createObjectStore("tone"); } catch (e) {} };
      rq.onerror = () => resolve("normal");
      rq.onsuccess = () => {
        try {
          const tx = rq.result.transaction("tone", "readonly");
          const g = tx.objectStore("tone").get("today");
          g.onsuccess = () => {
            const v = g.result;
            const now = new Date();
            const today = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
            resolve(v && v.d === today && (v.t === "doux" || v.t === "normal") ? v.t : "normal");
          };
          g.onerror = () => resolve("normal");
        } catch (e) { resolve("normal"); }
      };
    } catch (e) { resolve("normal"); }
  });
}

/* Notifications push — le serveur buzze, l'appareil choisit ses mots */
self.addEventListener("push", e => {
  e.waitUntil(idbTone().then(tone => {
    const m = pickPushMessage(new Date(), tone);
    return self.registration.showNotification(m.title, {
      body: m.body,
      tag: "cocon-rappel-" + new Date().getHours(),
      data: { url: "./" }
    });
  }));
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
