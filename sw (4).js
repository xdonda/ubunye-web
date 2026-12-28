// Ubunye service worker: keeps the app shell and the database library available offline.
// Database traffic (Supabase) is never cached.
var CACHE='ubunye-shell-v3';
var SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','ubunye-verified-stamp.svg'];
var LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(SHELL).then(function(){return c.add(LIB).catch(function(){})});
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==CACHE}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(r.url===LIB){ // pinned library: cache first
    e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){var c=res.clone();caches.open(CACHE).then(function(x){x.put(r,c)});return res})}));
    return;
  }
  if(u.origin!==location.origin)return; // Supabase and other sites go straight to the network
  e.respondWith(fetch(r).then(function(res){
    var copy=res.clone();caches.open(CACHE).then(function(c){c.put(r,copy)});return res;
  }).catch(function(){return caches.match(r).then(function(m){return m||caches.match('index.html')})}));
});
