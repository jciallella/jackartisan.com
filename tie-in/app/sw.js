/* Tie In service worker: keeps the app shell available with no signal.
   Same-origin GET requests: answer from cache, refresh in the background. Everything else goes to the network. */
var CACHE='tiein-shell-v16';
var SHELL=['./','index.html','v2.css','fonts/fonts.css','manifest.webmanifest','icons/icon-192.png','icons/mark.svg','explore-sample.json','terrain/dem.png','terrain/shade.jpg','terrain/lines.json','terrain/osm_trails.json'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('tiein-shell-')===0&&k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.match(e.request).then(function(hit){var net=fetch(e.request).then(function(r){if(r&&r.ok){var copy=r.clone();caches.open(CACHE).then(function(c){c.put(e.request,copy);});}return r;}).catch(function(){return hit;});return hit||net;}));});
