const prefix='cs-lab-shell-'
const cacheName=prefix+config.version
const index=config.base+'index.html'
const assets=new Set(config.files)

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName)
    await cache.addAll(config.files.map(path=>new Request(path,{cache:'reload'})))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    // 이미 열려 있는 탭에서 이전 버전의 분할 번들을 불러올 수 있게 한다.
    const older=(await caches.keys()).filter(name=>name.startsWith(prefix)&&name!==cacheName)
    await Promise.all(older.slice(0,-1).map(name=>caches.delete(name)))
    await self.clients.claim()
  })())
})

async function documentResponse(request){
  try{
    const response=await fetch(request,{cache:'no-cache'})
    if(response.ok)return response
    return await caches.match(index,{cacheName}) || response
  }catch(error){
    const offline=await caches.match(index,{cacheName})
    if(offline)return offline
    throw error
  }
}

async function assetResponse(request,path){
  // 같은 출처의 정적 번들은 사전 저장 시점과 모듈 요청의 Origin 헤더가 다를 수 있다.
  if(assets.has(path))return await caches.match(request,{cacheName,ignoreVary:true}) || fetch(request)
  for(const name of await caches.keys()){
    if(!name.startsWith(prefix)||name===cacheName)continue
    const old=await caches.match(request,{cacheName:name,ignoreVary:true})
    if(old)return old
  }
  return fetch(request)
}

self.addEventListener('fetch',event=>{
  const request=event.request
  const {origin,pathname,search}=new URL(request.url)
  if(request.method!=='GET'||origin!==self.location.origin||!pathname.startsWith(config.base))return
  if(pathname===config.base||pathname===index){
    event.respondWith(documentResponse(request))
  }else if(!search&&(assets.has(pathname)||pathname.startsWith(config.base+'assets/'))){
    event.respondWith(assetResponse(request,pathname))
  }
})

self.addEventListener('notificationclick',event=>{
  event.notification.close()
  event.waitUntil(self.clients.openWindow(config.base+'#/cards'))
})
