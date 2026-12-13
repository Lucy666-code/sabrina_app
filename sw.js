const C='sabrina-v17',SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','badge-96.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
if(u.origin===location.origin){e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(x=>{const y=x.clone();caches.open(C).then(c=>c.put(r,y));return x}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))}
else if(/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.test(u.host)){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{const y=x.clone();caches.open(C).then(c=>c.put(r,y));return x}).catch(()=>m)))}});

/* ---------- v17 · notificações no celular ---------- */
const NW='https://sabrina-lembretes.whosazzura666.workers.dev',VP='BHjmqmll0TIvggmESXqyNV6FWYgjjwKtMPiekNMQjTJeWbStXKA_CL3NMQk318cJo4aMQYR6z3ERUlIslrt3FKo';
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('sabrina-sys',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const iget=k=>idb().then(d=>new Promise(ok=>{const q=d.transaction('f').objectStore('f').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)})).catch(()=>null);
const iput=(k,v)=>idb().then(d=>new Promise(ok=>{const t=d.transaction('f','readwrite');t.objectStore('f').put(v,k);t.oncomplete=ok;t.onerror=()=>ok()})).catch(()=>{});
const dk=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const GOAL=8,FB={t:'Tarefa agora ✓',e:'Compromisso chegando ⏰',m:'Bom dia ✦',x:'Conta pra pagar hoje 💸',c:'Aviso do seu ciclo 🌙',r:'Hora do treino 💪'};
async function stateS(){const o=await iget('S');try{return o&&o.j?JSON.parse(o.j):null}catch(e){return null}}
async function waterCount(S){const T=dk(new Date());let c=(S&&S.water&&S.water[T])||0;const q=(await iget('NQ'))||[];q.forEach(x=>{if(x.k==='agua'&&x.d===T)c++});return c}
async function nShow(d){
const reg=self.registration,S=await stateS(),np=(await iget('NP'))||{},nm=(S&&S.cfg&&S.cfg.name)||'Sabrina';
let t,b='',tag,go='hoje',act=[];
if(d.k==='a'){const c=await waterCount(S);t='Hora da água 💧';b=c>=GOAL?`Meta batida (${c} copos). Um golinho a mais não faz mal.`:c?`${c} de ${GOAL} copos hoje. Bora mais um, ${nm}?`:`Começa com um copo d’água, ${nm}.`;tag='agua';act=[{action:'agua',title:'💧 Bebi 1 copo'},{action:'x',title:'Depois'}]}
else if(d.k==='test'){t='Notificações ligadas ✦';b=`Pronto, ${nm}. Água, tarefas, agenda e o resto chegam por aqui, mesmo com o app fechado.`;tag='test'}
else{const it=np[d.ref];t=(it&&it.t)||FB[d.k]||'Sabrina';b=(it&&it.b)||'Toque pra ver no app.';go=(it&&it.go)||'hoje';tag=d.k+'-'+d.ref;if(d.k==='t'||d.k==='e')act=[{action:'ok',title:'✓ Ok'}]}
return reg.showNotification(t,{body:b,icon:'icon-192.png',badge:'badge-96.png',tag,renotify:true,vibrate:[140,70,140],timestamp:d.ts||Date.now(),data:{go,k:d.k},actions:act});
}
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){}e.waitUntil(nShow(d).catch(()=>self.registration.showNotification('Sabrina',{body:'Você tem um lembrete.',icon:'icon-192.png',badge:'badge-96.png'})))});
async function addWater(){const T=dk(new Date()),q=(await iget('NQ'))||[];q.push({k:'agua',d:T,ts:Date.now()});await iput('NQ',q);
const cl=await self.clients.matchAll({type:'window',includeUncontrolled:true});cl.forEach(c=>c.postMessage({nq:1}));
const c=await waterCount(await stateS());return self.registration.showNotification('💧 Anotado!',{body:`${c} de ${GOAL} copos hoje.`+(c>=GOAL?' Meta batida ✦':''),icon:'icon-192.png',badge:'badge-96.png',tag:'agua',silent:true,renotify:false}).then(()=>setTimeout(()=>self.registration.getNotifications({tag:'agua'}).then(n=>n.forEach(x=>x.close())),4000))}
async function openApp(go){const cl=await self.clients.matchAll({type:'window',includeUncontrolled:true});
for(const c of cl){if(new URL(c.url).origin===location.origin){c.postMessage({go});try{return await c.focus()}catch(e){return}}}
return self.clients.openWindow('./?go='+encodeURIComponent(go||'hoje'))}
self.addEventListener('notificationclick',e=>{const n=e.notification,d=n.data||{};n.close();
if(e.action==='x'||e.action==='ok')return;
if(e.action==='agua')return e.waitUntil(addWater());
e.waitUntil(openApp(d.go))});
self.addEventListener('pushsubscriptionchange',e=>{e.waitUntil((async()=>{const id=await iget('NID');if(!id)return;
const pad='='.repeat((4-VP.length%4)%4),raw=atob((VP+pad).replace(/-/g,'+').replace(/_/g,'/')),key=Uint8Array.from(raw,c=>c.charCodeAt(0));
const sub=await self.registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});const last=(await iget('NLAST'))||{};
await fetch(NW+'/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({},last,{id,sub:sub.toJSON()}))});await iput('NSUB',sub.endpoint)})().catch(()=>{}))});
