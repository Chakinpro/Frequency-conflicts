// Канонір FPV: спершу свіжа версія з інтернету, без зв'язку або при слабкому сигналі з пам'яті
var CACHE="kanonir-fpv-v1";
var FILES=["./","manifest.webmanifest","apple-touch-icon.png","icon-192.png","icon-512.png"];
self.addEventListener("install",function(e){
 self.skipWaiting();
 e.waitUntil(caches.open(CACHE).then(function(c){
  return c.add("./").then(function(){return Promise.all(FILES.slice(1).map(function(f){return c.add(f).catch(function(){})}))});
 }));
});
self.addEventListener("activate",function(e){e.waitUntil(self.clients.claim())});
self.addEventListener("fetch",function(e){
 var req=e.request;
 if(req.method!=="GET"||new URL(req.url).origin!==location.origin)return;
 var key=req.mode==="navigate"?"./":req;
 var net=fetch(req,{cache:"no-cache"}).then(function(r){
  if(!r.ok)throw new Error(r.status);
  var copy=r.clone();
  return caches.open(CACHE).then(function(c){return c.put(key,copy)}).then(function(){return r});
 });
 var saved=function(){return caches.match(key,{ignoreSearch:true})};
 var slow=new Promise(function(res){setTimeout(res,3000)}).then(saved);
 e.respondWith(Promise.race([net,slow.then(function(r){return r||net})]).catch(function(){return saved()}));
 e.waitUntil(net.catch(function(){}));
});
