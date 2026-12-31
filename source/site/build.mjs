// node build.mjs [config file] → public/, ready to upload
import {build} from 'esbuild';import fs from 'fs';import crypto from 'crypto';
const A='../app/',P='public/',cfg=process.argv[2]||'site-config.js';fs.rmSync(P,{recursive:true,force:true});fs.mkdirSync(P);
for(const f of fs.readdirSync(A).filter(f=>/^(app|art|data|scenes)\.js$|\.(mp3|woff2)$/.test(f)))fs.copyFileSync(A+f,P+f);
fs.copyFileSync(cfg,P+'site-config.js');fs.writeFileSync(P+'plan.js','window.'+/const (PLAN=\[\[.*\]\];)/.exec(fs.readFileSync(A+'app.js','utf8'))[1]+'\n');
let h=fs.readFileSync(A+'index.html','utf8').replace(/<meta name="claude:[^>]*>\n?/g,'');
h=h.replace('</title>','</title>\n<meta name="description" content="兒童讀經詩歌：讀經、調和、唱詩歌"><meta name="theme-color" content="#c4e8fa"><meta name="robots" content="noindex"><meta property="og:type" content="website"><meta property="og:site_name" content="兒童讀經詩歌"><meta property="og:title" content="一起來享受主吧！"><meta property="og:description" content="📖 讀經　❤️ 調和　🎵 唱詩歌"><meta property="og:image" content="https://may21027620-ctrl.github.io/lamb-reading/share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="兒童讀經詩歌">')
 .replace('<script src="data.js">','<script src="site-config.js"></script>\n<script src="data.js">').replace('</body>',"<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})</script>\n</body>");
fs.writeFileSync(P+'index.html',h);fs.copyFileSync('src/teacher.html',P+'teacher.html');
fs.writeFileSync(P+'manifest.webmanifest',JSON.stringify({name:'兒童讀經詩歌',short_name:'兒童讀經詩歌',lang:'zh-Hant',start_url:'./',scope:'./',display:'standalone',background_color:'#c4e8fa',theme_color:'#c4e8fa',icons:[192,512].map(n=>({src:`icon-${n}.png`,sizes:`${n}x${n}`,type:'image/png',purpose:'any'}))}));
await build({entryPoints:['src/cloud.js','src/teacher.js'],bundle:true,minify:true,format:'esm',splitting:true,outdir:P,chunkNames:'fb-[hash]',target:'es2020',legalComments:'none'});
fs.copyFileSync('src/share.png',P+'share.png');for(const n of[180,192,512])fs.copyFileSync(`src/icon-${n}.png`,P+`icon-${n}.png`);
const sha=b=>crypto.createHash('sha1').update(b).digest('hex').slice(0,10),files=fs.readdirSync(P).sort(),v=sha(files.map(f=>f+sha(fs.readFileSync(P+f))).join()+sha(fs.readFileSync('src/sw.js')));
// every page carries the version, so the service worker knows whether the saved files belong to it
for(const f of ['index.html','teacher.html']){const t=fs.readFileSync(P+f,'utf8'),n=t.replace('</title>',`</title>\n<meta name="version" content="${v}">`);if(n==t)throw Error('no title: '+f);fs.writeFileSync(P+f,n)}
const list=re=>JSON.stringify(Object.fromEntries(files.filter(f=>re.test(f)).map(f=>[f,sha(fs.readFileSync(P+f))])));
fs.writeFileSync(P+'sw.js',fs.readFileSync('src/sw.js','utf8').replace('VERSION',v).replace('/*CORE*/{}',list(/^(?!share|icon-).*\.(js|html|woff2|webmanifest)$/)).replace('/*MEDIA*/{}',list(/\.mp3$/)));
console.log(fs.readdirSync(P).map(f=>f+' '+Math.round(fs.statSync(P+f).size/1024)+'K').join(', '));
