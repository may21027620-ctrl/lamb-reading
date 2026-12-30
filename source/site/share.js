// draws src/share.png, the picture shown when the link is shared
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:630}});
await p.setContent('<body style="margin:0"><svg width=1200 height=630 viewBox="331 0 1257 660"></svg>');await p.addScriptTag({content:fs.readFileSync('../app/art.js','utf8')+';window.ART=ART'});
await p.evaluate(()=>{document.querySelector('svg').innerHTML=ART.back(5)+ART.front(5,1,'#7dbaf0',0)});await p.screenshot({path:'src/share.png'});await b.close()})()
