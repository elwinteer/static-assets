var C='wlite-3';
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
/* primero la red (si el servidor falla, también se usa la copia) (para tener siempre la última versión); si la red tarda más de 3 s y hay copia guardada, se abre la copia y la red la actualiza de fondo */
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
var net=fetch(r,{cache:'no-store'}).then(function(n){if(n&&n.ok){var c=n.clone();caches.open(C).then(function(x){x.put(r,c)})}return n});
e.waitUntil(net.catch(function(){}));
e.respondWith(new Promise(function(res,rej){var done=0;
  var t=setTimeout(function(){caches.match(r).then(function(m){if(m&&!done){done=1;res(m)}})},3000);
  net.then(function(n){if(done)return;if(n.status>=500)return caches.match(r).then(function(m){if(done)return;done=1;clearTimeout(t);res(m||n)});done=1;clearTimeout(t);res(n)}).catch(function(){clearTimeout(t);caches.match(r).then(function(m){if(done)return;done=1;if(m)res(m);else rej(new TypeError('sin conexión'))})});
}))});
