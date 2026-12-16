
const version='idle-life-' + '6fd1f5044c3e40155913'
const assets = [["/192.png","hmwMvfuae28pRXuKL0id9Fb0rId37SYh1NrMZ2DDzd0="],["/512.png","WLCIUE3nxeNuv628dCkeSSy1lCQ38Cq1fDhdoEDte6g="],["/NOTICES.txt","Rj1R5TRdMmJDVrphaG5TphyVCO3gFHDiul+7Lv7/9Hw="],["/assets/dm-sans-latin-400-normal-BwCSEQnW.woff","OHAodf4XlDfSAOe6b3+rTUl//kgRfvMyApsggXURhq0="],["/assets/dm-sans-latin-400-normal-CW0RaeGs.woff2","SrUess1zBdF3GHkI1jl0dNRSBmP2xuVy/rCmT0+oAAY="],["/assets/dm-sans-latin-500-normal-B9HHJjqV.woff2","Gb8ZhJVlF8NcK9NbbN7awSoh1vzTWWxhTs37iLZIkJ0="],["/assets/dm-sans-latin-500-normal-Dr3UlScf.woff","feuVfkMLeA7jJy2AGvT58iEbEzDsQKMSqPJTCerLQDQ="],["/assets/dm-sans-latin-600-normal-Aqo67rzb.woff2","a7KyZFul7q7PVjIsVD+jp1uHuSeXe5wDsdq8QgUIkSA="],["/assets/dm-sans-latin-600-normal-BmdmIIQ2.woff","5zUSV+SUAO/wWsowogByiRlKkAhg0wwwdw2LhzKJdWQ="],["/assets/index-C2rpyfNb.css","n3k7Lj2Bsk7vKkVBrkY9UtekWIU0VEhKjTG2fAd1Njo="],["/assets/index-DfHp-asz.js","qkGBFOQKpm12GHDm+Q9XRhox136mQTfyKlgmKYhY514="],["/assets/lora-latin-500-normal-Dbc_1yrl.woff","ZgGnNVp2O+2SFPiTGsk7BmoH6N3TPMxJFYBqUcup100="],["/assets/lora-latin-500-normal-Dh16O2IA.woff2","A7zf9G/cugUkwBLQOSpUWQI5VeUX0YXJWgOOHx41BSM="],["/icon.svg","hkPJSwIiBp0QBRq/yg40xxiyboXoJvRh3QsCeObaDcQ="],["/index.html","383PJ7FqSKv/Nhzjjav3yXCQcjTQZw0fUwGVAblC7yg="],["/lake.webp","0goFLvpeXtogliKq/sb9YwhMLTKttmW/Rd515Z6tWdc="],["/manifest.webmanifest","S6MwrEuCR3pDQYd8BSGTOG8FjWSkmSBimod5yGSgjCc="],["/night.webp","u9BhQdogPFbHZ3e356CpCO8ggaET4eYgkKTjfYoSELs="],["/rain.webp","hfQ0bWwaOSWRPIv6My2zejqqRPX7LqkuQnpQmxlYDWI="],["/rest.webp","ej+6peSH8U0ivSlaVMwmJsku92pmwlymDEaxTMzbBGo="],["/sheet.webp","OTEJtGh7EuZudPuJgCFoHwO7nXzT823pKbgYoRm6S5I="],["/work.webp","IvZlXSW3ilsramgxVoUDsYhZ0pvBaKC6AE85C3oKyWM="]]
const scope=new URL(self.registration.scope)
const scoped=path=>new URL(path.slice(1),scope).href
const prefix=scope.pathname==='/'?'':scope.pathname
const cacheName=prefix+version
self.addEventListener('install', e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(
  assets.map(([url,digest])=>new Request(scoped(url),{cache:'reload',integrity:'sha256-'+digest}))
))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys()) if(key.startsWith(prefix)&&/^idle-life-[a-f0-9]{20}$/.test(key.slice(prefix.length))&&key!==cacheName) await caches.delete(key)
 await clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
  if(url.origin!==scope.origin || !url.pathname.startsWith(scope.pathname) || e.request.method!=='GET')return
  const asset=url.pathname===scope.pathname?scoped('/index.html'):url.origin+url.pathname
  e.respondWith(caches.open(cacheName).then(async cache=>await cache.match(asset)||fetch(e.request)))
})
