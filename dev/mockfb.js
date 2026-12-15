/* 개발판 전용: 브라우저 안에서만 도는 가짜 Firebase. 실제 서버에는 아무것도 보내지 않아요. */
(function(){
const KEY='__mockdb';const load=()=>JSON.parse(localStorage.getItem(KEY)||'{}');const save=d=>localStorage.setItem(KEY,JSON.stringify(d));
const listeners=[];const notify=(p)=>listeners.slice().forEach(f=>{if(!p||p===f.path||p.startsWith(f.path+'/')&&p.slice(f.path.length+1).indexOf('/')<0)f()});
function docSnap(path){const d=load();return{id:path.split('/').pop(),exists:path in d,data:()=>d[path]?JSON.parse(JSON.stringify(d[path])):undefined,metadata:{fromCache:false,hasPendingWrites:false}}}
function collSnap(path){const d=load();const docs=Object.keys(d).filter(k=>k.startsWith(path+'/')&&k.slice(path.length+1).indexOf('/')<0).map(docSnap);return{docs,docChanges:()=>docs,empty:!docs.length,size:docs.length,metadata:{fromCache:false,hasPendingWrites:false}}}
function DocRef(path){return{id:path.split('/').pop(),path,
 get:async()=>{await new Promise(r=>setTimeout(r,120));if(window.__failAll||(window.__failN>0&&window.__failN--)){const s=document.getElementById('devFail');if(s&&!window.__failAll&&!window.__failN)s.value='';throw Object.assign(new Error('개발판: 일부러 낸 실패'),{code:'unavailable'})}return docSnap(path)},
 set:async(v,o)=>{const d=load();if(window.__deny&&!path.startsWith('users/'+window.__uid)&&!path.startsWith('pages/'+window.__uid))throw{code:'permission-denied'};
   let nv=JSON.parse(JSON.stringify(v,(k,x)=>x&&x.__au?{__au:x.__au}:x));
   if(o&&o.merge&&d[path]){for(const k in nv){if(nv[k]&&nv[k].__au){const a=d[path][k]||[];nv[k].__au.forEach(e=>{if(!a.includes(e))a.push(e)});nv[k]=a}}nv={...d[path],...nv}}else{for(const k in nv)if(nv[k]&&nv[k].__au)nv[k]=nv[k].__au}
   for(const k in nv)if(nv[k]&&nv[k].__del)delete nv[k];d[path]=nv;save(d);setTimeout(()=>notify(path))},
 update:async(v)=>{const d=load();if(!(path in d))throw{code:'not-found'};for(const k in v){if(v[k]&&v[k].__inc!=null)d[path][k]=(d[path][k]||0)+v[k].__inc;else d[path][k]=v[k]}save(d);setTimeout(()=>notify(path))},
 delete:async()=>{const d=load();delete d[path];save(d);setTimeout(()=>notify(path))},
 onSnapshot:(a,b)=>{const next=typeof a==='function'?a:b;const f=()=>next(docSnap(path));f.path=path;listeners.push(f);setTimeout(f);return()=>{const i=listeners.indexOf(f);if(i>=0)listeners.splice(i,1)}},
 collection:(sub)=>CollRef(path+'/'+sub)}}
function Q(path,fs,o){o=o||{};return{where:(f,op,v)=>Q(path,fs.concat([[f,v,op]]),o),limit:n=>Q(path,fs,{...o,lim:n}),orderBy:(f,dir)=>Q(path,fs,{...o,ob:f,dir:dir||'asc'}),startAfter:v=>Q(path,fs,{...o,sa:v}),get:async()=>{if(window.__noIndex&&o.ob)throw Object.assign(new Error('The query requires an index. You can create it here: https://console.firebase.google.com/x'),{code:'failed-precondition'});const sn=collSnap(path);let D=sn.docs.filter(d=>fs.every(([f,v,op])=>{const x=(d.data()||{})[f];return op==='>'?x>v:op==='<'?x<v:x===v}));if(window.__noDelta&&fs.some(z=>z[2]==='>'))throw Object.assign(new Error('needs index https://console.firebase.google.com/y'),{code:'failed-precondition'});if(o.ob){const k=o.ob,m=o.dir==='desc'?-1:1;D.sort((a,b)=>((a.data()[k]>b.data()[k])?1:(a.data()[k]<b.data()[k])?-1:0)*m);if(o.sa!==undefined)D=D.filter(d=>o.dir==='desc'?d.data()[k]<o.sa:d.data()[k]>o.sa)}if(o.lim)D=D.slice(0,o.lim);sn.docs=D;sn.empty=!D.length;sn.size=D.length;return sn}}}
function CollRef(p){const r=CollRef0(p);r.orderBy=()=>r;r.limit=()=>r;return r}function CollRef0(path){return{path,where:(f,op,v)=>Q(path,[[f,v]]),get:async()=>collSnap(path),doc:id=>DocRef(path+'/'+id),onSnapshot:(a,b)=>{const next=typeof a==='function'?a:b;const f=()=>next(collSnap(path));f.path=path;listeners.push(f);setTimeout(f);return()=>{const i=listeners.indexOf(f);if(i>=0)listeners.splice(i,1)}}}}
let user=JSON.parse(localStorage.getItem('__mockuser')||'null');const acbs=[];
const auth={get currentUser(){return user?Object.assign({},user,{reauthenticateWithPopup:async()=>{await new Promise(r=>setTimeout(r,300))},delete:async()=>{user=null;localStorage.removeItem('__mockuser');acbs.forEach(c=>c(null))}}):null},onAuthStateChanged:cb=>{acbs.push(cb);setTimeout(()=>cb(user))},signInWithPopup:async()=>{user={uid:'UserAbc123',email:'me@gmail.com'};window.__uid=user.uid;localStorage.setItem('__mockuser',JSON.stringify(user));acbs.forEach(c=>c(user))},
 signOut:async()=>{user=null;localStorage.removeItem('__mockuser');acbs.forEach(c=>c(null))},getRedirectResult:()=>Promise.resolve(null),signInWithRedirect:async()=>{}};
const firestore=()=>({doc:DocRef,collection:CollRef,batch:()=>{const ops=[];return{set:(r,d,o)=>ops.push(()=>r.set(d,o)),delete:r=>ops.push(()=>r.delete()),commit:async()=>{for(const f of ops)await f()}}}});firestore.FieldValue={serverTimestamp:()=>Date.now(),arrayUnion:(...a)=>({__au:a}),increment:n=>({__inc:n}),delete:()=>({__del:true})};
const authFn=()=>auth;authFn.GoogleAuthProvider=function(){};
window.firebase={initializeApp:()=>({}),firestore,auth:authFn};window.__uid=user&&user.uid;
})();
