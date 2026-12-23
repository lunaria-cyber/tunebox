// v81: coalesced save() — merges bursts, load() sees pending data, flushes on pagehide / hidden.
const {JSDOM}=require('../tools/node_modules/jsdom');const fs=require('fs'),path=require('path');
const core=fs.readFileSync(path.join(__dirname,'../src/js/core.js'),'utf8');
let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);c||fail++;};
function boot(){const dom=new JSDOM('<body></body>',{runScripts:'outside-only',pretendToBeVisual:true,url:'https://x.test/'});const w=dom.window;
 let n=0;const si=w.Storage.prototype.setItem;w.Storage.prototype.setItem=function(k,v){if(k!=='__t')n++;return si.call(this,k,v)};
 w.eval('"use strict";'+core+';window.T={save,load,flushSaves81,SAVE81}');w.count=()=>n;return w;}
(async()=>{
 let w=boot();const {save,load,SAVE81}=w.T;
 for(let i=0;i<20;i++)save('library',[{id:'a'+i}]);
 ok(w.count()===0,'20 saves of library in a burst do not write yet');
 ok(load('library',[]).length===1&&load('library',[])[0].id==='a19','load() sees the latest pending value');
 ok(w.localStorage.getItem('library').includes('a19'),'load() flushed the pending write');
 save('prefs',{x:1});save('prefs',{x:2});await new Promise(r=>setTimeout(r,SAVE81.ms+80));
 ok(JSON.parse(w.localStorage.getItem('prefs')).x===2,'timer flush writes the newest value');
 save('log',['x']);ok(w.localStorage.getItem('log')!==null,'non-coalesced keys write immediately');
 save('playlists',[1,2,3]);ok(w.localStorage.getItem('playlists')===null,'playlists pending');
 w.dispatchEvent(new w.Event('pagehide'));
 ok(w.localStorage.getItem('playlists')==='[1,2,3]','pagehide flushes synchronously');
 save('playlists',[4]);ok(w.localStorage.getItem('playlists')==='[4]','after pagehide saves are synchronous (other pagehide savers are not lost)');
 w.dispatchEvent(new w.Event('pageshow'));
 save('session',{a:1});ok(w.localStorage.getItem('session')===null,'after pageshow coalescing resumes');
 Object.defineProperty(w.document,'hidden',{configurable:true,get:()=>true});w.document.dispatchEvent(new w.Event('visibilitychange'));
 ok(w.localStorage.getItem('session')==='{"a":1}','going hidden flushes');
 save('songMeta',{b:1});ok(w.localStorage.getItem('songMeta')==='{"b":1}','while hidden (background playback) saves are immediate');
 ok(save('library',[])===true,'save() still returns true');
 process.exit(fail?1:0);
})();
