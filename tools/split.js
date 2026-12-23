const fs=require('fs');const b=fs.readFileSync(process.argv[2],'utf8');
const parts=b.split(/\n?;?\n\/\/ ---- ([\w.\-]+\.js)\n/);
const head=parts[0];const order=[];
for(let i=1;i<parts.length;i+=2){order.push(parts[i]);fs.writeFileSync(process.argv[3]+'/'+parts[i],parts[i+1]);}
fs.writeFileSync(process.argv[3]+'/../ORDER',order.join('\n')+'\n');console.log('head',JSON.stringify(head),order.length,order.join(' '));
