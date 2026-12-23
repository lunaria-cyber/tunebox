// updater: reads dist/latest.json from the repo, picks the right asset, falls back to Releases API
const {boot,wait}=require('./v84_harness');
(async()=>{let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);c||fail++};
const B=boot({files:new Map()});await wait(4000);
const r=await B.w.eval(`(async()=>{const calls=[];const old=http;http=async(m,u)=>{calls.push(u);if(/latest\\.json/.test(u))return{status:200,body:JSON.stringify({version:"99.0.0",notes:"n",assets:[{name:"Tunebox.apk",size:1476240,url:"Tunebox.apk"},{name:"Tunebox.exe",size:4e6,url:"Tunebox.exe"}]})};return{status:404,body:""}};
let picked=null;const op=pickAsset70;pickAsset70=a=>(picked=op(a),null);try{await check70(false)}catch(e){}http=old;pickAsset70=op;UP70.busy=false;return JSON.stringify({calls,picked,last:UP70.last})})()`);
const o=JSON.parse(r);ok(/raw\.githubusercontent\.com\/lunaria-cyber\/tunebox\/main\/dist\/latest\.json/.test(o.calls[0]),'reads dist/latest.json first');
ok(o.calls.length===1,'no Releases API call when latest.json works');ok(o.last.ver==='99.0.0','version parsed');
ok(o.picked&&o.picked.browser_download_url==='https://raw.githubusercontent.com/lunaria-cyber/tunebox/main/dist/Tunebox.apk','APK asset url resolved');
B.close();process.exit(fail?1:0)})();
