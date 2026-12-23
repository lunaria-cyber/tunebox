const fs=require('fs');let s=fs.readFileSync(process.argv[2],'utf8');s=s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\n\s*/g,'\n').replace(/\n+/g,'\n');fs.writeFileSync(process.argv[3],s);
