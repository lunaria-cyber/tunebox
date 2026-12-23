// v81: startup missing-file check. Small libraries: checked synchronously as before.
// Big libraries (>1500): checked in background slices after start-up, same result applied by id.
// Run after build: node tests/v81_libcheck.js [out/assets]
const {JSDOM,VirtualConsole}=require('../tools/node_modules/jsdom');const fs=require('fs'),path=require('path');
const dir=path.resolve(process.argv[2]||path.join(__dirname,'../out/assets'));
const bundle=fs.readFileSync(dir+'/app.bundle.js','utf8');
const html=fs.readFileSync(dir+'/index.html','utf8').replace(/<script src="app.bundle.js"><\/script>/,()=>'<script>'+bundle.replace(/<\/script>/g,'<\\/script>')+'</script>');
let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);c||fail++;};
function run(n,missing){return new Promise(res=>{
 const lib=Array.from({length:n},(_,i)=>({id:'s'+i,title:'T'+i,artist:'A',durSec:100,file:'/m/'+(missing.includes(i)?'gone':'f')+i+'.m4a',source:'youtube',added:i,plays:0}));
 let calls=0;
 const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://appassets.androidplatform.net/assets/index.html',virtualConsole:new VirtualConsole(),beforeParse(w){
  w.localStorage.setItem('library',JSON.stringify(lib));w.localStorage.setItem('libMissing',JSON.stringify([{id:'back1',title:'B',file:'/m/f_back1.m4a',source:'youtube'}]));
  w.Native=new Proxy({musicDir:()=>'/m',fileSize:(f)=>(calls++,/^\/m\/f/.test(f)?1000:-1),sdk:()=>30,readText:()=>null,writeText:()=>false},{get:(t,k)=>k in t?t[k]:(()=>'')});
  w.fetch=async()=>({ok:false,status:503,json:async()=>({}),text:async()=>''});w.matchMedia=q=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});
  w.HTMLMediaElement.prototype.play=()=>Promise.resolve();w.HTMLMediaElement.prototype.pause=()=>{};w.HTMLMediaElement.prototype.load=()=>{};
  w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({},{get:(t,k)=>k==='canvas'?this:k==='measureText'?()=>({width:10}):k==='getImageData'||k==='createImageData'?()=>({data:new Uint8ClampedArray(4)}):typeof k==='string'?(()=>({addColorStop(){}})):undefined,set:()=>true})};
  w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};w.ResizeObserver=class{observe(){}unobserve(){}disconnect(){}};w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=function(){};w.AudioContext=undefined;
 }});
 const w=dom.window;
 const atBoot=w.eval('library.map(e=>e.id)');const callsAtBoot=calls;
 setTimeout(()=>{const later=w.eval('library.map(e=>e.id)');const byIdOk=w.eval('library.every(e=>byId.get(e.id)===e)');w.close();res({atBoot,callsAtBoot,later,byIdOk});},n>1500?15000:6000);
});}
(async()=>{
 let r=await run(20,[3,7]);
 ok(r.callsAtBoot>=21&&!r.atBoot.includes('s3')&&!r.atBoot.includes('s7')&&r.atBoot.includes('back1'),'small library: checked synchronously at start-up (missing set aside, returning file restored)');
 r=await run(3000,[5,2999]);
 ok(r.callsAtBoot===0&&r.atBoot.length===3000,'big library: no blocking per-file bridge calls during start-up');
 ok(!r.later.includes('s5')&&!r.later.includes('s2999')&&r.later.includes('back1')&&r.later.length===2999,'big library: background check gives the same result');
 ok(r.byIdOk,'big library: index rebuilt');
 process.exit(fail?1:0);
})();
