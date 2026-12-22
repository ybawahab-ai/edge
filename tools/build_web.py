import sys
src=open(sys.argv[1],encoding='utf-8').read()
def rep(a,b,cnt=1):
    global src
    n=src.count(a); assert n==cnt,(a[:70],n); src=src.replace(a,b)
import re
src=re.sub(r'<meta name="claude:search"[^>]*>\n','',src)
rep('''<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">''',
'''<meta name="description" content="Edge: a 5 to 10 minute daily brain-training session.">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon-192.png" type="image/png">
<link rel="apple-touch-icon" href="icons/icon-192.png">
<link rel="stylesheet" href="fonts/fonts.css">''')
# second copy in IndexedDB
rep("function saveLocal(){try{localStorage.setItem(LKEY,JSON.stringify(S))}catch(e){}}",
r"""function saveLocal(){try{localStorage.setItem(LKEY,JSON.stringify(S))}catch(e){}idbLater()}
/* Saving on the web version: every change goes to localStorage AND to IndexedDB on this device.
   If one copy is lost, the newer one wins at the next start. */
const APP_VERSION='__VERSION__';let PERSISTED=null,idbT=null;
const IDB={db:null,
  open(){if(this.db)return Promise.resolve(this.db);return new Promise(res=>{try{const r=indexedDB.open('edge',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{this.db=r.result;res(this.db)};r.onerror=r.onblocked=()=>res(null)}catch(e){res(null)}})},
  async req(mode,fn){const db=await this.open();if(!db)return null;return new Promise(res=>{try{const tx=db.transaction('kv',mode);const q=fn(tx.objectStore('kv'));tx.oncomplete=()=>res(q&&q.result!==undefined?q.result:true);tx.onerror=tx.onabort=()=>res(null)}catch(e){res(null)}})},
  get(k){return this.req('readonly',s=>s.get(k))},set(k,v){return this.req('readwrite',s=>s.put(v,k))}};
function idbSave(){clearTimeout(idbT);idbT=null;IDB.set('state',JSON.parse(JSON.stringify(S)))}
function idbLater(){clearTimeout(idbT);idbT=setTimeout(idbSave,400)}
addEventListener('pagehide',()=>{if(idbT)idbSave()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&idbT)idbSave()});
async function initStore(){
  try{if(navigator.storage&&navigator.storage.persist){PERSISTED=await navigator.storage.persisted();if(!PERSISTED)PERSISTED=await navigator.storage.persist()}}catch(e){}
  try{const c=await IDB.get('state');
    if(c&&(c.updatedAt||0)>(S.updatedAt||0)){S=normalize(c);try{localStorage.setItem(LKEY,JSON.stringify(S))}catch(e){}if(currentTab&&!PLAYING)renderTab(currentTab)}
    else if((S.updatedAt||0)>0)idbSave()}catch(e){}
}
function fileDownload(name,text,type){try{const u=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return true}catch(e){return false}}""")
rep("""    try{const dl=window.claude&&await claude.use('downloads');if(!dl){$('#exmsg').textContent='Download isn\\'t available in this view. Use Copy instead.';return}
      await dl.save({filename:`edge-data-${todayKey()}.csv`,data:toCSV()});$('#exmsg').textContent='Saved.'}catch(e){$('#exmsg').textContent='Download was cancelled or blocked. Use Copy instead.'}};""",
"""    $('#exmsg').textContent=fileDownload(`edge-data-${todayKey()}.csv`,toCSV(),'text/csv')?'Saved to your Downloads.':'Download was blocked. Use Copy instead.'};""")
rep("""  try{const dl=window.claude&&await claude.use('downloads');if(dl){await dl.save({filename:`edge-backup-${todayKey()}.json`,data});m.textContent='Saved.';return}}catch(e){}""",
"""  if(fileDownload(`edge-backup-${todayKey()}.json`,data,'application/json')){m.textContent='Saved to your Downloads.';return}""")
rep("""${DB?'Your data is saved to your Claude account, so it follows you across phone and laptop.':'Saved on this device only. Sync turns on when the app is opened from Claude while you\\'re signed in.'}""",
"""Saved on this device, in two places. ${PERSISTED===true?'This phone has agreed to keep the app\\'s data.':'Install the app to your home screen so the phone keeps its data.'} Download a backup now and then. Version ${APP_VERSION}.""")
# migration hint on home when empty
rep("""    ${bd==='baseline'?`<div class="card callout"><b>Start with a baseline</b>""",
"""    ${!S.sessions.length?`<div class="card callout"><b>Coming from the Claude version?</b><div class="mu" style="font-size:14px;margin:4px 0 12px">In Claude, open Edge, then Settings, Backup, and tap Download backup. Then here: Settings, Restore, and pick that file. Your levels and history come over.</div><button class="small-btn" id="toRestore">Restore my progress</button></div>`:''}
    ${bd==='baseline'?`<div class="card callout"><b>Start with a baseline</b>""")
rep("""  const bm=$('#bm');if(bm)bm.onclick=runBenchmark;""",
"""  const bm=$('#bm');if(bm)bm.onclick=runBenchmark;
  {const tr=$('#toRestore');if(tr)tr.onclick=()=>{nav('settings');const b=$('#bkbox');if(b){b.hidden=false;b.scrollIntoView({block:'center'})}}}""")
rep("""nav('home');
initSync();""","""nav('home');
initStore();
if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));""")
# the phone's Back button (web only): one history entry is kept while you are away from the Today tab
rep("function hideTabs(){currentTab=null;","function hideTabs(){backGuard(true);currentTab=null;")
rep("function nav(tab){currentTab=tab;","function nav(tab){backGuard(tab!=='home');currentTab=tab;")
rep("/* ---------- tabs ---------- */",r"""/* ---------- Back button ---------- */
let GUARD=!!(history.state&&history.state.g),SKIP=false,AWAY=false;
function backGuard(on){AWAY=on;if(on){if(!GUARD&&!SKIP){GUARD=true;history.pushState({g:1},'')}}else if(GUARD){GUARD=false;SKIP=true;history.back()}}
addEventListener('popstate',()=>{
  if(SKIP){SKIP=false;if(AWAY){GUARD=true;history.pushState({g:1},'')}return}
  GUARD=false;if(!AWAY)return;
  const again=()=>{GUARD=true;history.pushState({g:1},'')};
  if(document.querySelector('.overlay'))return again();
  if($('#quit')){again();$('#quit').click();return}
  const b=$('#iq')||$('#cx')||$('#hm');if(b){again();b.click();return}
  if($('#nx'))return again();
  nav('home')});

/* ---------- tabs ---------- */""")
assert 'claude.use' in src  # initSync still defined but never called
open(sys.argv[2],'w',encoding='utf-8').write(src);print('ok')
