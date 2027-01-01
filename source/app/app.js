// 兒童讀經詩歌: reading record, rewards and quiz. Text with zhuyin comes from data.js, drawings from art.js.
{
const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TONE={'ˊ':'M2 13L13 3','ˇ':'M1 4L7 13L14 3','ˋ':'M3 3L13 13'};
const cell=([c,z])=>{let dot=z[0]=='˙';if(dot)z=z.slice(1);const t=TONE[z.slice(-1)];if(t)z=z.slice(0,-1);const q=[...z];
 return `<span class=c><b>${c}</b>${q.length?`<span class=y>${dot?'<i class=d></i>':''}${q.map((x,i)=>`<i>${x}${t&&i==q.length-1?`<svg viewBox="0 0 16 16"><path d="${t}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`:''}</i>`).join('')}</span>`:''}</span>`};
// closing marks stay on the line of the character before them
const cells=a=>a.map((c,i)=>/[，。；：、？！」』]/.test(c[0])?'':(()=>{let j=i+1,t=cell(c);if(!a[j]||!/[，。；：、？！」』]/.test(a[j][0]))return t;while(a[j]&&/[，。；：、？！」』]/.test(a[j][0]))t+=cell(a[j++]);return `<span class=k>${t}</span>`})()).join('');
const zy=s=>`<span class=z role=text aria-label="${esc(s)}">${ZH[s]?cells(ZH[s]):esc(s)}</span>`;
const pad=n=>String(n).padStart(2,'0'), key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`, today=()=>key(new Date());
const COL=['#7cbcf0','#ff9a8f','#ffcb57','#7ed3a0','#b99cf0','#ff9cc2'];
const quiet=matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- saved data: private rows of the signed-in viewer, or this device when that is unavailable ----------
let kids={},days={},kid=null,store=null,view='home',mon=null;
const LS='lamb-reading-v1', local={load(){try{return JSON.parse(localStorage.getItem(LS))||{}}catch{return {}}},save(){try{localStorage.setItem(LS,JSON.stringify({kids,days}))}catch{}}};
const remember=id=>{try{localStorage.setItem(LS+'-kid',id)}catch{}}, remembered=()=>{try{return localStorage.getItem(LS+'-kid')}catch{return null}};
const note=s=>{$('note').hidden=!s;$('note').textContent=s||''};
const PK=LS+'-pending';let pend={};try{pend=JSON.parse(localStorage.getItem(PK))||{}}catch{}
const keep=()=>{try{localStorage.setItem(PK,JSON.stringify(pend))}catch{}};
const chain={}, tell=()=>note(Object.keys(pend).length?'紀錄先存在這台裝置上。':'');
const send=(col,id,v)=>{const p=col+'|'+id;pend[p]=v;keep();
 return chain[p]=(chain[p]||Promise.resolve()).then(()=>v?store[col].doc(id).set(v):store[col].doc(id).delete()).then(()=>{if(pend[p]===v){delete pend[p];keep()}tell()},tell)};
const put=(col,id,v)=>{(col=='kids'?kids:days)[id]=v;store?send(col,id,v):local.save();classSync()};
const drop=(col,id)=>{if(col=='kids'&&kids[id]?.cls)leaveClass(id);delete (col=='kids'?kids:days)[id];store?send(col,id,null):local.save()};
// ---------- the church class (website only): progress goes to the teachers' page, never recordings ----------
const SITE=window.SITE?.firebase?window.SITE:null, CK=LS+'-class';let cs={sent:{},gone:[]};try{cs={...cs,...JSON.parse(localStorage.getItem(CK))}}catch{}
const csSave=()=>{try{localStorage.setItem(CK,JSON.stringify(cs))}catch{}};let cloud=null,syncT=null,busy=false;
const getCloud=()=>cloud??=import('./cloud.js').catch(e=>{cloud=null;throw e});
const cloudKid=id=>{const k=kids[id],ds={},mem={};Object.values(days).filter(d=>d.kid==id&&(d.reads||d.home||(d.quiz||[]).some(Boolean))).sort((a,b)=>a.date<b.date?1:-1).slice(0,120).forEach(d=>{ds[d.date]=[d.reads,(d.quiz||[]).filter(Boolean).length,d.home?1:0]});
 for(const [b,m] of Object.entries(k.mem||{}))mem[b]={ok:Object.keys(m).filter(n=>m[n]?.ok).map(Number),done:m.done||''};return {name:k.name,lamb:k.lamb||0,read:k.read||'zy',days:ds,mem}};
function classSync(ms=900){if(!SITE)return;clearTimeout(syncT);syncT=setTimeout(syncNow,ms)}
async function syncNow(){if(busy)return classSync(1500);busy=true;let again=false;try{
  for(const g of [...cs.gone]){try{await(await getCloud()).remove(g[0],g[1])}catch(e){if(e.code!='permission-denied')throw e}cs.gone=cs.gone.filter(x=>x!=g);csSave()}
  for(const [id,k] of Object.entries(kids)){if(!k.cls||k.cls.out)continue;const c=k.cls.code,d=cloudKid(id),j=c+JSON.stringify(d);if(cs.sent[id]==j)continue;
   try{await(await getCloud()).push(c,id,d);cs.sent[id]=j;csSave()}catch(e){if(e.code!='permission-denied')throw e;if(kids[id]?.cls){kids[id]={...kids[id],cls:{...kids[id].cls,out:1}};local.save();draw()}}}
 }catch(e){again=navigator.onLine}finally{busy=false}if(again)classSync(30000)}
let named=false;async function classNames(){if(!SITE||named)return;named=true;for(const [id,k] of Object.entries(kids))if(k.cls&&!k.cls.out)try{const n=await(await getCloud()).className(k.cls.code);if(n&&kids[id]?.cls&&n!=kids[id].cls.name){put('kids',id,{...kids[id],cls:{...kids[id].cls,name:n}});draw()}}catch{named=false}}
const leaveClass=id=>{const c=kids[id]?.cls;if(!c)return;delete cs.sent[id];if(!c.out)cs.gone.push([c.code,id]);csSave();classSync()};
addEventListener('online',()=>classSync());addEventListener('visibilitychange',()=>{if(!document.hidden)classSync()});
const invite=()=>/^#class=([A-Z2-9]{6})$/.exec(location.hash)?.[1];let asked=false;
async function joinClass(code){if(!SITE||!kid)return;let name=null,bad='';try{name=await wait((await getCloud()).className(code),12000)}catch{bad='連不上網路，請稍後再試。'}if(!bad&&!name)bad='找不到這個班級，請再看一次代碼。';
 $('pop').hidden=false;$('pop').innerHTML=bad?`<h2>${esc(bad)}</h2><button class=big id=pno>好</button>`:`<div class=consent><h2>加入「${esc(name)}」</h2><p>請爸爸媽媽看完再按。班上的老師會看到「${esc(kids[kid].name)}」的：</p><ul><li>小名</li><li>每天讀經的遍數、答對的題數</li><li>背起來的經節</li></ul><p>錄音不會傳出去。隨時可以在「獎品」頁最下面退出，老師那邊的紀錄也會刪除。</p></div><button class=big id=pyes>家長同意，加入</button><button class=soft id=pno>先不要</button>`;
 const end=()=>{history.replaceState(null,'',location.pathname+location.search);shut()};$('pno').onclick=end;if($('pyes'))$('pyes').onclick=()=>{put('kids',kid,{...kids[kid],cls:{code,name}});tada();end();classSync(50)}}
const classBox=k=>!SITE?'':k.cls&&!k.cls.out?`<h3>羅東教會兒童教室</h3><p>已經加入「${esc(k.cls.name)}」，讀經進度會自動傳給老師。</p><button class=soft id=cleave>退出班級</button>`:`<h3>加入羅東教會兒童教室</h3><p>${k.cls?.out?'老師已經把這個孩子移出班級。':'輸入老師給的六碼班級代碼，老師就能看到進度。'}</p><form id=cform><input id=ccode maxlength=6 autocapitalize=characters autocomplete=off aria-label="班級代碼" placeholder="班級代碼"><button class=soft>加入</button></form>`;
const overlay=(col,o)=>{for(const [p,v] of Object.entries(pend)){const [c,id]=p.split('|');if(c==col){if(v)o[id]=v;else delete o[id]}}return o};
const wait=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
async function open(){
 try{
  const [db,user]=await wait(Promise.all([window.claude?.use('db'),window.claude?.use('user')]),12000)||[];
  const id=db&&user&&await wait(user.id(),8000);
  if(id){
   const s={kids:db.collection('data/users/'+id),days:db.collection('data/users/'+id+'/lists/days')};
   const got=await wait(Promise.all([s.kids.get(),s.days.get()]),12000);
   if(got){store=s;const read=(snap)=>{const o={};snap.docs.forEach(d=>{o[d.id]={...d.data()}});return o};
    kids=overlay('kids',read(got[0]));days=overlay('days',read(got[1]));for(const [p,v] of Object.entries(pend))send(...p.split('|'),v);
    s.kids.onSnapshot(x=>{kids=overlay('kids',read(x));if(ready)draw()},()=>{});s.days.onSnapshot(x=>{days=overlay('days',read(x));if(ready)draw()},()=>{});return}
  }
 }catch(e){}
 const l=local.load();kids=overlay('kids',l.kids||{});days=overlay('days',l.days||{});note(window.SITE?'':'目前紀錄只存在這台裝置上。');
}
const dayOf=(d=today(),k=kid)=>days[`${k}_${d}`]||{kid:k,date:d,reads:0,quiz:[0,0,0],sticker:null};
const save=d=>put('days',`${d.kid}_${d.date}`,d);
// Every passage has its own grapes. day.reads = this week's passage (stamp, treasure, teacher); day.more = {passage: times} for reading ahead or catching up
const thisWeek=()=>BOOK==dueBook(), times=()=>thisWeek()?dayOf().reads:dayOf().more?.[BOOK.id]||0;
const mine=()=>Object.values(days).filter(d=>d.kid==kid);
const owned=()=>{const o={};mine().forEach(d=>{if(d.sticker)o[d.sticker]=(o[d.sticker]||0)+1});return o};
const wise=()=>mine().reduce((n,d)=>n+(d.quiz||[]).filter(Boolean).length,0);

// ---------- sound ----------
let ac;const chime=(ns=[523,659,784])=>{try{ac=ac||new AudioContext();ac.resume();ns.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.13;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.6);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.65)})}catch{}};

const soft=()=>chime([440,392]), tada=()=>chime([523,659,784,659,784,1047]), glitter=()=>chime([784,988,1175,1319,1568,2093]), tick=()=>chime([660]);
// recorded encouragement; the hymn goes quieter while a voice speaks
const clips={};let speaking=null,greeted=false;
for(const n of['hi','go','good','again','yes','hmm','five','bye'])fetch(`v-${n}.mp3`).then(r=>r.ok?r.arrayBuffer():null).then(b=>{clips[n]=b}).catch(()=>{});
const hush=()=>{const s=speaking;speaking=null;hymn.volume=1;if(s?.src)try{s.src.stop()}catch{}};
const say=async(n,wait=0)=>{hush();const me=speaking={n};window.lastSaid=n;try{ac=ac||new AudioContext();ac.resume();for(let i=0;!clips[n]&&i<20;i++)await new Promise(r=>setTimeout(r,100));
 const b=clips[n];if(!b){if(speaking==me)hush();return}const d=b instanceof AudioBuffer?b:clips[n]=await ac.decodeAudioData(b.slice(0));if(speaking!=me)return;
 const o=me.src=ac.createBufferSource();o.buffer=d;o.connect(ac.destination);hymn.volume=.3;o.onended=()=>{if(speaking==me)hush()};o.start(ac.currentTime+wait)}catch{if(speaking==me)hush()}};
const greet=()=>{if(!greeted&&kid){greeted=true;say('hi',.2)}};
// the hymn: starts with the first touch (browsers allow no sound before one) and rests while someone reads
const hymn=new Audio('hymn.mp3');hymn.loop=true;hymn.preload='auto';let touched=false,music=true;try{music=localStorage.getItem(LS+'-music')!='off'}catch{}
const tune=()=>{const reading=!$('player').hidden||!$('self').hidden||!$('mem').hidden||!$('song').hidden;if(music&&touched&&!reading&&!document.hidden)hymn.play().catch(()=>{});else hymn.pause();
 document.querySelectorAll('.tune').forEach(b=>{b.classList.toggle('mute',!music);b.setAttribute('aria-pressed',music)})};
const tuneBtn=`<button type=button class=tune aria-label="詩歌音樂"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 36V12L38 8V31" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linejoin="round"/><ellipse cx="13" cy="36" rx="7" ry="5.500" fill="currentColor"/><ellipse cx="33" cy="31" rx="7" ry="5.500" fill="currentColor"/><path class="bar" d="M8 8L42 42" stroke="#e58fa4" stroke-width="5" stroke-linecap="round"/></svg></button>`;
document.addEventListener('click',e=>{const b=e.target.closest?.('.tune'),first=!touched;touched=true;if(first&&kid&&$('kids').hidden&&$('player').hidden&&$('self').hidden&&$('song').hidden&&!speaking)greet();if(b){if(!(first&&music))music=!music;try{localStorage.setItem(LS+'-music',music?'on':'off')}catch{}}tune()});
document.addEventListener('visibilitychange',()=>tune());
const readingWatch=new MutationObserver(()=>tune());for(const i of['player','self','mem','song'])readingWatch.observe($(i),{attributes:true,attributeFilter:['hidden']});

// ---------- the pasture ----------
let shown=-1;
function pasture(){const r=kid?Math.min(5,times()):0;if(r!=shown){shown=r;$('bg').innerHTML=ART.back(r)}}
let last=0;
function frame(ms){requestAnimationFrame(frame);if(ms-last<55||document.hidden)return;last=ms;const t=ms/1000,k=kids[kid]||{},c=COL[k.color||0];
 if($('player').hidden&&$('self').hidden&&$('quiz').hidden&&$('kids').hidden&&$('pop').hidden&&$('mem').hidden&&$('song').hidden)$('fg').innerHTML=ART.front(Math.max(0,shown),t,c,k.lamb);
 document.querySelectorAll('.lam').forEach(s=>{if(s.getClientRects().length)s.innerHTML=ART.lamb(95,172,.8,t,s.dataset.m||'joy',s.dataset.c?COL[s.dataset.c]:c,s.dataset.n?+s.dataset.n:k.lamb)})}

const IC={up:'<path d="M10 31L24 17L38 31" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
 plus:'<path d="M24 9V39M9 24H39" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
 pen:'<path d="M8 40L11 29L32 8L40 16L19 37ZM27 13L35 21" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>',
 puzzle:'<path d="M8 16H18C14 6 30 6 26 16H36V25C46 21 46 37 36 33V42H8V33C17 36 17 22 8 25Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>',
 home:'<path d="M24 6L4 24H10V42H20V30H28V42H38V24H44Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
 bell:'<path d="M24 4V8M8 36Q13 32 13.500 21Q14 8 24 8T34.500 21Q35 32 40 36Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="24" cy="41.500" r="4" fill="currentColor"/>',
 days:'<path d="M8 11H40V41H8ZM8 20H40M16 5V13M32 5V13" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M15 27H21M27 27H33M15 34H21" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
 slow:'<path d="M8 33Q9 10 24 10T39 33Z" fill="#7cc58a"/><path d="M17 31L20.500 19H27.500L31 31" fill="none" stroke="#5aa268" stroke-width="3" stroke-linejoin="round"/><circle cx="41" cy="28" r="6" fill="#a8dab5"/><circle cx="42.500" cy="26.500" r="1.500" fill="#4b3a40"/><path d="M13 35V38M22 35V38M32 35V38" stroke="#a8dab5" stroke-width="6" stroke-linecap="round"/>',
 fast:'<g fill="#fff" stroke="#b9a0ac" stroke-width="2.200" stroke-linejoin="round"><path d="M33 20Q23 6 27 4T37 17M38 17Q34 3 38 3T43 18"/><ellipse cx="21" cy="31" rx="14" ry="9.500"/><circle cx="37" cy="23" r="7.500"/></g><circle cx="39.500" cy="21.500" r="1.500" fill="#4b3a40"/><circle cx="6.500" cy="28" r="4" fill="#ffc4d0"/><path d="M13 41H20M28 41H35" stroke="#b9a0ac" stroke-width="4" stroke-linecap="round"/>',
note:'<path d="M18 36V12L38 8V31" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linejoin="round"/><ellipse cx="13" cy="36" rx="7" ry="5.500" fill="currentColor"/><ellipse cx="33" cy="31" rx="7" ry="5.500" fill="currentColor"/>',loop:'<path d="M10 25V20Q10 13 17 13H37M31 6L38 13L31 20M38 23V28Q38 35 31 35H11M17 42L10 35L17 28" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>',play:'<path d="M15 9.500Q15 6 18.500 8L37 21Q40 24 37 27L18.500 40Q15 42 15 38.500Z" fill="currentColor"/>',pause:'<path d="M17 11V37M31 11V37" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>',
 hear:'<path d="M8 19H15L25 10V38L15 29H8Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M31 18Q35 24 31 30M37 13Q44 24 37 35" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round"/>',
 mic:'<rect x="17" y="5" width="14" height="24" rx="7" fill="currentColor"/><path d="M10 23Q10 36 24 36Q38 36 38 23M24 36V43" fill="none" stroke="currentColor" stroke-width="3.800" stroke-linecap="round"/>',
 stop:'<rect x="11" y="11" width="26" height="26" rx="6" fill="currentColor"/>',next:'<path d="M18 9L33 24L18 39" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
 ok:'<path d="M9 25L20 36L39 13" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
 book:'<path d="M24 13Q15 7 5 10V37Q15 34 24 40Q33 34 43 37V10Q33 7 24 13V38" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>',
 heart:'<path d="M24 40C2 26 6 9 16 9C21 9 24 14 24 16C24 14 27 9 32 9C42 9 46 26 24 40Z" fill="currentColor"/>',
 gift:'<path d="M8 21H40V41H8ZM5 13H43V21H5ZM24 13V41M24 13C10 13 13 3 18 5Q23 7 24 13C38 13 35 3 30 5Q25 7 24 13" fill="none" stroke="currentColor" stroke-width="3.800" stroke-linejoin="round"/>'};
const act=(id,cls,n,label)=>`<button class="rd ${cls}" id=${id} aria-label="${label}">${ic(n)}</button>`; // a round button that is only a picture
const ic=n=>`<svg class=ic viewBox="0 0 48 48" aria-hidden="true">${IC[n]}</svg>`;
// ---------- home: one thing to do at a time ----------
const paw=()=>`<svg viewBox="4 4 112 122" aria-hidden="true">${ART.sticker.grape}</svg>`, star=on=>`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2Z" fill="${on?'#fbd97f':'#f1eae2'}" stroke="${on?'#e8b64c':'#dfd5ca'}" stroke-width="2.500" stroke-linejoin="round"/></svg>`;
function home(){const k0=kids[kid]||{},d=dayOf(),wk=thisWeek(),n=times(),k=Math.min(n,4),qd=(d.quiz||[]).filter(Boolean).length;
 const chestNow=wk&&n>=5&&!d.sticker,small=(id,c,i,t,x='')=>`<button class="tri ${c}" id=${id} ${x}><i>${ic(i)}</i>${zy(t)}</button>`;
 $('home').innerHTML=`<h1 class=ttl>${zy(BOOK.name)}<span class=num>${BOOK.verses[0].n}–${BOOK.verses.at(-1).n}</span></h1>
 <ol class=five aria-label="今天讀了 ${n} 遍">${[0,1,2,3,4].map(i=>`<li class="${i<n?'on':i==n?'now':''}">${i<n?paw():''}</li>`).join('')}</ol>
 ${chestNow?`<button class="big go" id=gochest>${ic('gift')}${zy('打開寶箱')}</button>`:`<button class="big ${n<5?'go':''}" id=govid>${ic(ear()?'hear':'play')}${zy(n?'再讀一遍':'開始讀經')}</button>`}
 ${!n||!wk?'':qd<3?`<button class="big blue ask3" id=goquiz>${zy('三個問答')}<span class=stars aria-label="答對 ${qd} 題">${(d.quiz||[0,0,0]).map(star).join('')}</span></button>`:`<div class=done3><span class=stars aria-label="答對 3 題">${d.quiz.map(star).join('')}</span></div>`}
 <div class=tris>${chestNow?'':ear()?small('goself','blue','play','看影片'):small('goself','blue','book','自己讀')}${small('peace','love','heart','調和',`aria-label="今天和家人調和了" aria-pressed=${!!d.home}`)}${small('goplan','','days','進度',`aria-expanded=${planOpen}`)}${k0.read=='zi'?small('goword','mint','pen','一句話'):''}</div>`;
 if($('goword'))$('goword').onclick=()=>oneWord();
 if(BOOK!=dueBook()){$('home').insertAdjacentHTML('beforeend',`<button class=soft id=goweek>${zy('回到這禮拜')}</button>`);$('goweek').onclick=()=>{useBook(dueBook());draw();scrollTo(0,0)}}
 $('home').insertAdjacentHTML('beforeend',plan());const box=$('planbox');$('goplan').onclick=()=>{tick();planOpen=!planOpen;box.hidden=!planOpen;$('goplan').setAttribute('aria-expanded',planOpen);if(planOpen)box.querySelector('.here')?.scrollIntoView({block:'center',behavior:quiet?'auto':'smooth'})};
 box.querySelectorAll('[data-b]').forEach(x=>x.onclick=()=>{tick();planOpen=false;useBook(BOOKS.find(b=>b.id==x.dataset.b));show('home');scrollTo(0,0)});
 $('peace').onclick=()=>{const x={...dayOf()};x.home=x.home?0:1;save(x);draw();if(x.home){chime([523,659]);$('peace').classList.add('pops')}$('peace').focus({preventScroll:true})};
 if($('govid')){$('govid').onclick=ear()?echo:watch;$('goself').onclick=ear()?watch:selfRead}if($('gochest'))$('gochest').onclick=chest;if($('goquiz'))$('goquiz').onclick=quiz}

// The day's stamp: red after the first reading, gold after the fifth
const seal=r=>{const c=r>=5?'#ffcf5e':'#ff9fb3',f=r>=5?'#fff0c9':'#ffe4e8';return `<svg class=seal viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="${c}"/><g fill="${f}"><ellipse cx="18" cy="55" rx="12" ry="7.500" transform="rotate(-18 18 55)"/><ellipse cx="82" cy="55" rx="12" ry="7.500" transform="rotate(18 82 55)"/></g><g fill="#fff"><circle cx="50" cy="30" r="15"/><circle cx="32" cy="36" r="14"/><circle cx="68" cy="36" r="14"/><ellipse cx="50" cy="56" rx="31" ry="27"/></g><ellipse cx="50" cy="61" rx="24" ry="18.500" fill="${f}"/><g fill="#594450"><circle cx="39" cy="59" r="3.900"/><circle cx="61" cy="59" r="3.900"/></g><path d="M46 65.500Q50 69.500 54 65.500" fill="none" stroke="#594450" stroke-width="2.800" stroke-linecap="round"/><g fill="${c}" opacity=".75"><circle cx="33" cy="67" r="4"/><circle cx="67" cy="67" r="4"/></g></svg>`};
// ---------- finishing one reading ----------
function finished(){const d={...dayOf()},wk=thisWeek();if(wk)d.reads++;else d.more={...d.more,[BOOK.id]:times()+1};save(d);draw();const n=times();n==5?tada():chime();if(n==1)setTimeout(()=>chime([196]),260);say(n==5?'five':n==2||n==4?'again':'good',n==5?.9:.6);
 const more=n>5?'又多讀了一遍！':TASKS[n-1][1];
 pop(`${wk&&(n==1||n==5)?`<div class=slam>${seal(n)}</div>`:'<svg class=lam viewBox="0 0 190 180"></svg>'}<h2 class=pops>${zy(n>5?'好喜樂！':[wk?'今天蓋章了！':'讀完第一遍！','讀完第二遍！','讀完第三遍！','讀完第四遍！',wk?'得到金色的章！':'得到五串葡萄！'][n-1])}</h2><p>${zy(more)}</p>`,wk&&n==5?'打開寶箱':'看看我的草原',()=>{if(wk&&n==5)chest();else shut()})}
function pop(html,label,go){$('pop').innerHTML=html+`<button class=big id=pgo>${zy(label)}</button>`;$('pop').hidden=false;$('pgo').onclick=go;$('pgo').focus({preventScroll:true})}
const shut=()=>{for(const i of['pop','quiz','self','player','mem'])$(i).hidden=true;show('home');scrollTo(0,0)};
function chest(){const d=dayOf();if(d.reads<5||d.sticker)return shut();
 $('player').hidden=$('self').hidden=true;
 pop(`<h2>${zy('你的寶箱來了！')}</h2><button id=chest class=pic aria-label="打開寶箱">${ART.chest}</button>`,'打開',opened);$('chest').onclick=opened}
function opened(){const d={...dayOf()};if(d.sticker)return shut();const o=owned(),least=Math.min(...STICKERS.map(s=>o[s.id]||0)),s=STICKERS.find(s=>(o[s.id]||0)==least);
 d.sticker=s.id;save(d);draw();glitter();
 pop(`<h2>${zy('得到新貼紙！')}</h2><svg class="pic pops" viewBox="0 0 120 120">${ART.sticker[s.id]}</svg><h2>${zy(s.name)}</h2><p>${esc(s.ref)}</p>`,'放進貼紙簿',()=>{say('bye',.2);shut();show('album')})}

// ---------- reading speed, remembered for each child; the voice keeps its pitch ----------
const SPEED=[['慢慢','slow',.75],['快快','fast',1.25]];
const gait=(el,L,v,set)=>{el.innerHTML=L.map(([n,i,x])=>`<button class="rd ${i}" data-x=${x} aria-label=${n} aria-pressed=${x==v}>${ic(i)}</button>`).join('');el.querySelectorAll('button').forEach(b=>b.onclick=()=>set(+b.dataset.x==v?1:+b.dataset.x))};
const pace=()=>{const v=kids[kid]?.speed||1;V.defaultPlaybackRate=V.playbackRate=v;V.preservesPitch=V.webkitPreservesPitch=true;
 gait($('pgait'),SPEED,v,x=>{put('kids',kid,{...kids[kid],speed:x});pace()})};
// ---------- read with the video: it counts once the verses have really been played ----------
let heard=0,prev=0,stopAt=null;const V=$('vid');
function watch(){const n=Math.min(times(),4);heard=0;prev=0;stopAt=null;$('player').hidden=false;$('ptask').innerHTML=zy(TASKS[n][0]);$('pbar').firstChild.style.width=0;try{V.currentTime=0}catch{}pace();cam={};shot=-1;filming();V.play().catch(()=>{});btn()}
// the scene fills the whole screen: h = where the ground meets the bottom of the free space, f = how much of h the picture takes
let cam={},shot=-1,mf=0;
function paint(el,h,t,tp,f=.62,ax=.5,TL=BOOK.TL){const w=el.clientWidth;if(!w)return;const s=Math.max(w/1920,h*(w>h?.8:f)/640),k=kids[kid]||{},half=w/2/s,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};let out='';
 TL.forEach(([n,a,b],i)=>{const o=i?sm(a-.35,a+.35,tp):1;if(tp<a-.35||tp>b+.35)return;const r=FILM.draw(n,t,Math.min(1,Math.max(0,(tp-a-.2)/(b-.7-a))),COL[k.color||0],k.lamb),lo=half*2*ax,hi=1920-half*2*(1-ax),to=Math.min(hi,Math.max(lo,r.x));cam[n]=cam[n]==null?to:cam[n]+(to-cam[n])*.08;
  out+=`<g opacity="${o}" transform="translate(${(w*ax-cam[n]*s).toFixed(1)} ${(h-646*s).toFixed(1)}) scale(${s.toFixed(4)})">${r.svg}</g>`});el.innerHTML=out}
// words that light up in time, for the readings and the hymns; i = which number of a character is its second
const last1=(p,i)=>p.flat(2).filter(c=>c.length>2).at(-1)[i];
const first1=(p,i)=>p.flat(2).find(c=>c.length>2)[i]; // a page may open with a quotation mark, which has no time of its own
function pageAt(P,i,t){let n=0;for(let j=1;j<P.length;j++)if(t>=Math.max(first1(P[j],i)-1.4,Math.min(last1(P[j-1],i)+.7,first1(P[j],i)-.25)))n=j;return n}
const lines=p=>p.map(l=>`<p>${l.map(x=>`<span class=z role=text>${cells(x)}</span>`).join('')}</p>`).join('');
function light(el,dots,P,n,i,t){const cs=P[n].flat(2),e1=el.querySelectorAll('.c');let now=-1;cs.forEach((c,k)=>{if(c.length>2&&t>=c[i])now=k});const end=n<P.length-1?1e9:last1(P[n],i)+3;
 e1.forEach((e,k)=>{e.classList.toggle('sung',k<=now);e.classList.toggle('now',k==now&&t<end)});
 // three dots count the children in after a stretch without words
 const f=first1(P[n],i),left=f-t;dots.style.visibility=f-(n?last1(P[n-1],i):-9)>3&&left>0&&left<4?'visible':'hidden';[...dots.children].forEach((d,k)=>d.classList.toggle('on',left<3-k))}
function filming(){if($('player').hidden)return;requestAnimationFrame(filming);const t=V.currentTime,P=BOOK.show.map(p=>p[1]),n=pageAt(P,2,t);
 if(n!=shot){shot=n;$('ptask').classList.toggle('gone',n>0);$('ftext').innerHTML=(BOOK.show[n][0]?`<b class=vn>${BOOK.show[n][0]}</b>`:'')+lines(P[n])}light($('ftext'),$('fdots'),P,n,2,t);
 const ms=performance.now();if(ms-mf<(quiet?900:55))return;mf=ms;const g=$('player').querySelector('.stg');paint($('film'),g.offsetTop+g.offsetHeight,t,t)}
// the same scenes stand behind reading alone and listen-and-repeat, moving gently at the verse in hand
let still=null;
function behind(a,b,id){const me=still={},t0=performance.now();cam={};$('self').insertAdjacentHTML('afterbegin','<svg id=selfbg class=filmbg aria-hidden="true"></svg>');
 const go=()=>{if(me!=still||$('self').hidden||!$('selfbg'))return;requestAnimationFrame(go);const ms=performance.now();if(ms-mf<(quiet?900:55))return;mf=ms;const x=(ms-t0)/1000,H=innerHeight,r=id&&$(id)?.getBoundingClientRect(),side=innerWidth>innerHeight&&innerHeight<=520;
  paint($('selfbg'),r&&!side?Math.min(H-20,r.top-14):H-16,a+x,Math.min(a+x,b),.5,side&&!id?.25:.5)};go()}
const btn=()=>{$('pplay').innerHTML=ic(V.paused?'play':'pause');$('pplay').setAttribute('aria-label',V.paused?'播放':'暫停')};
V.onplay=()=>{hush();btn()};V.onpause=btn;
V.ontimeupdate=()=>{const t=V.currentTime,dt=t-prev;prev=t;if(stopAt!==null){if(t>=stopAt){V.pause();stopAt=null}return}
 if(dt>0&&dt<1.5)heard+=dt;$('pbar').firstChild.style.width=Math.min(100,t/BOOK.end*100)+'%';if(t>=BOOK.end+1.2&&heard>BOOK.end*.8&&!$('player').hidden){V.pause();$('player').hidden=true;finished()}};
// hold the whole film in memory, so that "listen to this verse" can jump anywhere
const cast=B=>FILM.cast({pages:B.show.slice(1).map(p=>({lines:p[1].map(l=>l.flat().filter(c=>c.length>2).map(c=>({s:c[2],e:c[3]})))})),title:B.show[0][1].flat(2).map(c=>({s:c[2],e:c[3]})),hops:B.hops});
const film=B=>{cast(B);V.src=B.sound;fetch(B.sound).then(r=>r.ok?r.blob():null).then(b=>{if(!b||BOOK!=B)return;const swap=()=>{if(BOOK==B)V.src=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))};if(V.paused&&$('player').hidden)swap();else V.addEventListener('pause',()=>{if($('player').hidden)swap()},{once:true})}).catch(()=>{})};
V.onerror=()=>{if(!$('player').hidden)$('ptask').className='',$('ptask').innerHTML=esc('聲音打不開，可以先用「自己讀」。')};
$('pplay').onclick=()=>{if(V.ended){heard=0;prev=0;V.currentTime=0}V.paused?V.play().catch(()=>{}):V.pause()};
$('pclose').innerHTML=ic('home');
$('pclose').onclick=()=>{V.pause();$('player').hidden=true};

// ---------- listen and repeat, for children who can't read yet: one line is spoken, then it is the child's turn ----------
const ear=()=>kids[kid]?.read=='ear';
let turn=0;const nap=(ms,me)=>new Promise(r=>{const t0=Date.now(),i=setInterval(()=>{if(me!=turn||Date.now()-t0>=ms){clearInterval(i);r(me==turn)}},40)});
// plays [a,b] of the recording; false when the child has left or it can't be played
let verseSound=null,sound=null;
const speak=async([a,b],me)=>{if(me!=turn)return false;const o=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+.03,d=b-a;o.buffer=sound;o.connect(g).connect(ac.destination);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.02);g.gain.setValueAtTime(1,t+d-.04);g.gain.linearRampToValueAtTime(0,t+d);o.start(t,a,d);const ok=await nap(d*1000+60,me);if(!ok)try{o.stop()}catch{}return ok};
const ready1=async()=>{try{const B=BOOK,x=sound||await ac.decodeAudioData((await verseSound).slice(0));if(BOOK==B)sound=x}catch{}};
async function echo(){const me=++turn;try{ac=ac||new AudioContext();ac.resume()}catch{return watch()}$('self').hidden=false;$('self').scrollTop=0;
 $('self').innerHTML=`<div class=top><span class=num id=ev></span>${act('sclose','','home','回家')}</div><div class="page high"><div class=whose id=whose></div><div class="verse one" id=el></div><div class=thin><i id=ep></i></div></div>`;
 $('sclose').onclick=()=>{turn++;V.pause();stopAt=null;$('self').hidden=true};
 const all=[];BOOK.verses.forEach(v=>v.lines.forEach((l,i)=>{const p=all.at(-1),t=v.t[i];if(p&&p.n==v.n&&t[0]<p.t[1]){p.l.push(l);p.t=[p.t[0],t[1]]}else all.push({n:v.n,l:[l],t:[...t]})}));behind(all[0].t[0],all[0].t[1]);say('go',.1);if(!await nap(2300,me))return;
 await ready1();if(me!=turn)return;if(!sound){$('self').hidden=true;return watch()}
 for(const [i,x] of all.entries()){if(!i||all[i-1].n!=x.n){$('selfbg')?.remove();const v=BOOK.verses.find(v=>v.n==x.n);behind(v.s,v.e)}$('ev').textContent=x.n;$('el').innerHTML=x.l.map(l=>`<span class=z>${cells(l)}</span>`).join('');$('whose').className='whose';$('whose').innerHTML=ic('hear')+zy('聽小羊唸');
  if(!await speak(x.t,me))return;chime([880]);$('whose').className='whose you';$('whose').innerHTML=ic('mic')+zy('換你唸');
  const d=(x.t[1]-x.t[0])*1000;if(!await nap(Math.max(1900,d*1.35+500),me))return;$('ep').style.width=(i+1)/all.length*100+'%'}
 stopAt=null;$('self').hidden=true;finished()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!$('self').hidden&&$('whose')){turn++;V.pause();stopAt=null;$('self').hidden=true}});

// ---------- read alone, verse by verse ----------
let at=0,since=0;
function selfRead(){at=0;say('go',.1);$('self').hidden=false;verse()}
function verse(){const v=BOOK.verses[at];since=Date.now();stopAt=null;V.pause();
 $('self').innerHTML=`<div class=top>${zy(TASKS[Math.min(times(),4)][0])}${act('sclose','','home','回家')}</div><div class="page high"><div class=verse><small>${v.n}</small>${v.lines.map(l=>`<span class=z role=text aria-label="${esc(l.map(c=>c[0]).join(''))}">${cells(l)}</span>`).join('')}</div>
 <div class=trio id=srow><i></i>${at<BOOK.verses.length-1?act('next','main','next','下一節'):act('next','main','ok','我讀完了')}${act('hear','','hear','聽這一節')}</div><p id=slow class=say aria-live=polite></p></div>`;
 behind(v.s,v.e,'srow');pace();$('sclose').onclick=()=>{V.pause();$('self').hidden=true};
 $('hear').onclick=()=>{V.currentTime=v.s;prev=v.s;stopAt=v.e;V.play().catch(()=>{})};
 $('next').onclick=()=>{if(Date.now()-since<3000){$('slow').innerHTML=zy('慢慢讀，小羊想聽你的聲音。');return}V.pause();stopAt=null;if(++at<BOOK.verses.length)verse();else{$('self').hidden=true;finished()}};$('self').scrollTop=0}

// ---------- learning the week's five verses by heart ----------
// Progress lives in the child's own row: mem[passage] = {verse: {lv: steps practised, ok: date}, done: date}
// weeks have five to eight verses: say the right number
const many=s=>s.replace(/五(?=節|隻)/,()=>'五六七八'[BOOK.verses.length-5]);
const learned=()=>kids[kid]?.mem?.[BOOK.id]||{};
const learn1=(n,v)=>put('kids',kid,{...kids[kid],mem:{...(kids[kid].mem||{}),[BOOK.id]:{...learned(),[n]:v}}});
const bell=`<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M40 6V14" stroke="#e3b04e" stroke-width="6" stroke-linecap="round"/><path d="M12 62Q20 54 21 36Q22 14 40 14Q58 14 59 36Q60 54 68 62Z" fill="#fbdc8a" stroke="#e3b04e" stroke-width="4" stroke-linejoin="round"/><path d="M30 24Q26 32 27 44" stroke="#fff3c4" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="40" cy="68" r="8" fill="#e3b04e"/></svg>`;
// recordings stay on this device (IndexedDB); one per child and verse
const voice={db:null,open(){return this.db??=new Promise((ok,no)=>{const r=indexedDB.open('lamb-voice',1);r.onupgradeneeded=()=>r.result.createObjectStore('rec');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})},
 async run(mode,f){try{const st=(await this.open()).transaction('rec',mode).objectStore('rec'),r=f(st);return await new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}catch{return null}},
 id:n=>`${kid}|${BOOK.id}|${n}`,get(n){return this.run('readonly',s=>s.get(this.id(n)))},set(n,v){return this.run('readwrite',s=>s.put(v,this.id(n)))},
 async wipe(k){const ks=await this.run('readonly',s=>s.getAllKeys());for(const x of ks||[])if(String(x).startsWith(k+'|'))this.run('readwrite',s=>s.delete(x))}};
// The church's reading plan for Psalm 119: [the day it should be known by heart, first verse, last verse]
const PLAN=[['2026-11-08',28,32],['2026-11-15',33,37],['2026-11-22',38,42],['2026-11-29',43,48],['2026-12-06',49,53],['2026-12-13',54,59],['2026-12-20',60,65],['2026-12-27',66,70],['2027-01-03',71,75],['2027-01-10',76,80],['2027-01-17',81,86],['2027-01-24',87,92],['2027-01-31',93,98],['2027-02-07',99,105],['2027-02-14',106,110]];
const md=d=>+d.slice(5,7)+'/'+ +d.slice(8), nowPlan=()=>PLAN.find(p=>p[0]>=today()), planOf=b=>PLAN.find(p=>p[1]==b.verses[0].n), bookPlan=()=>planOf(BOOK);
// The passage in use: this week's, or the latest recorded one before it; a child may open another from the plan for this visit
let BOOK=null,QUIZ=[];const dueBook=()=>{const n=nowPlan();return BOOKS.findLast?.(b=>!n||b.verses[0].n<=n[1])||BOOKS.filter(b=>!n||b.verses[0].n<=n[1]).at(-1)||BOOKS[0]};
function useBook(b){if(b==BOOK)return;BOOK=b;QUIZ=QUIZZES[b.id];stopAt=null;sound=null;verseSound=fetch(b.sound).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);film(b)}
useBook(dueBook());
let planOpen=false;
const plan=()=>{const now=nowPlan();return `<section id=planbox ${planOpen?'':'hidden'}><h2>${zy('讀經進度表')}</h2><p>日期是主日，也是要背完的那一天。前面的週一到週六，一天讀五遍、背一節，再整段背給家人聽。</p><ol class=plan>${PLAN.filter(p=>!now||p[0]>=now[0]||BOOKS.some(b=>planOf(b)==p)).map(p=>`<li class="${p==now?'here':''}"><span>${md(p[0])}</span><b>${p[1]}–${p[2]}</b>${(b=>b&&b!=BOOK?`<button class="soft arrow" data-b="${b.id}" aria-label="讀 ${p[1]}–${p[2]}">${ic('next')}</button>`:p==now?`<em>${zy('這禮拜')}</em>`:b?`<em>${zy('正在讀')}</em>`:'')(BOOKS.find(b=>planOf(b)==p))}</li>`).join('')}</ol></section>`};
const STEPS=['看著經文唸','遮住幾個字','全部藏起來'];
function learn(){const L=learned(),n=BOOK.verses.filter(v=>L[v.n]?.ok).length,next=BOOK.verses.find(v=>!L[v.n]?.ok),k=kids[kid];
 $('learn').innerHTML=`<h1>${bookPlan()==nowPlan()?zy(many('這個禮拜背五節')):zy(many('背五節經文'))}</h1>${bookPlan()?`<p class=due><b>${bookPlan()[0].slice(5).split('-').map(Number).join(' 月 ')} 日</b>${zy('主日背完')}</p>`:''}<ol class="fold n${BOOK.verses.length}" aria-label="已經背起 ${n} 節">${BOOK.verses.map(v=>`<li class="${L[v.n]?.ok?'ok':v==next?'now':''}"><button data-v=${v.n} aria-label="第 ${v.n} 節${L[v.n]?.ok?'，背起來了':''}">${L[v.n]?.ok?face(k.lamb||0,k.color||0):''}<b>${v.n}</b></button></li>`).join('')}</ol>
 <div class=task><h2>${zy(many(L.done?'得到金鈴鐺！':next?'背起一節，帶一隻小羊回家':'五隻小羊都回家了！'))}</h2>${L.done?bell:''}
 <button class="big go" id=gomem>${ic('bell')}${next?`${zy('背這節')}<span class=num>${next.n}</span>`:zy(many(L.done?'再背一次':'五節連起來背'))}</button>
 <button class="big blue" id=gopuz>${ic('puzzle')}${zy('經文拼圖')}</button></div>`;
 $('gopuz').onclick=()=>{hard=false;puzzle(next||BOOK.verses[0])};
 $('learn').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>practise(BOOK.verses.find(v=>v.n==b.dataset.v)));
 $('gomem').onclick=()=>next?practise(next):recite('all')}
const mark=c=>/[，。；：、？！」』]/.test(c[0]);
const masked=(line,lv,li,n)=>{let out='';line.forEach((c,i)=>{if(mark(c))return;const hide=lv==4||(lv==3&&i>0)||(lv==2&&(i*3+li*2+n)%5<2);let t=cell(c);for(let j=i+1;line[j]&&mark(line[j]);j++)t+=cell(line[j]);
 out+=hide?`<button class="k gap" aria-label="看一下這個字">${t}</button>`:`<span class=k>${t}</span>`});return `<span class=z>${out}</span>`};
const card=(v,lv)=>`<div class=verse><small>${v.n}</small>${v.lines.map((l,i)=>masked(l,lv,i,v.n)).join('')}</div>`;
const closeMem=()=>{turn++;stopRec();V.pause();player.pause();$('mem').hidden=true;draw()};
const topbar=s=>`<div class=top>${s}${act('mclose','','home','回上一頁')}</div>`;
function practise(v,lv=1){V.pause();stopAt=null;$('mem').hidden=false;$('mem').scrollTop=0;
 $('mem').innerHTML=`${topbar(zy(STEPS[lv-1]))}<div class=page><div class=dots aria-label="第 ${lv} 步，一共 ${ear()?2:4} 步">${(ear()?[1,2]:[1,2,3,4]).map(i=>`<i class="${i<=lv?'on':''}"></i>`).join('')}</div>${card(v,lv==3?4:lv)}${lv>1?`<p class=say>${zy('忘記了就點格子')}</p>`:''}
 <div class="trio same"><i></i>${act('mnext','main','next','我會了')}${act('mhear','','hear','聽這一節')}</div></div>`;
 pace();$('mclose').onclick=closeMem;$('mem').querySelectorAll('.gap').forEach(b=>b.onclick=()=>b.classList.toggle('see'));
 $('mhear').onclick=()=>{V.currentTime=v.s;prev=v.s;stopAt=v.e;V.play().catch(()=>{})};
 $('mnext').onclick=()=>{V.pause();stopAt=null;tick();const o=learned()[v.n]||{};if((o.lv||0)<lv)learn1(v.n,{...o,lv});lv<3&&!ear()?practise(v,lv+1):recite(v)}}
// put the verse back in order by tapping its lines; the harder one mixes in lines of other verses. A wrong tap costs nothing.
let hard=false;
const plain=l=>l.map(c=>c[0]).join('').replace(/[，。；：、？！「」『』]/g,'');
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function puzzle(v){V.pause();stopAt=null;turn++;hush();const own=v.lines.map(plain),n=v.lines.length;let put=0,miss=0,all=v.lines.map((l,i)=>({l,i}));
 if(hard){const seen=new Set(own);shuffle(BOOK.verses.filter(x=>x!=v).flatMap(x=>x.lines)).forEach(l=>{if(all.length<n+2&&!seen.has(plain(l))){seen.add(plain(l));all.push({l,i:-1})}})}
 do shuffle(all);while(all.filter(x=>x.i>=0).every((x,i)=>x.i==i));
 $('mem').hidden=false;$('mem').scrollTop=0;$('mem').innerHTML=`${topbar(zy(hard?'有兩塊是別節的':'照順序，點一點'))}<div class="page puz"><div class=verse><small>${v.n}</small>${act('phear','','hear','聽這一節')}${v.lines.map((l,i)=>`<span class="z slot${i?'':' here'}"></span>`).join('')}</div><div class=bits>${all.map(x=>`<button class=bit data-i=${x.i}><span class=z>${cells(x.l)}</span></button>`).join('')}</div>
 <div class=say id=psay aria-live=polite></div><div class=row id=prow></div></div>`;
 $('mclose').onclick=closeMem;const slots=[...$('mem').querySelectorAll('.slot')],bits=[...$('mem').querySelectorAll('.bit')],at=i=>bits.find(b=>b.dataset.i==i);
 try{ac=ac||new AudioContext();ac.resume();ready1()}catch{}
 const play=async i=>{const me=++turn;if(!sound)return false;return speak(v.t[i],me)};
 // listening also shows which piece is being read, so a child who can't read yet can play too
 $('phear').onclick=async()=>{const me=++turn;try{ac.resume()}catch{}await ready1();if(!sound)return;for(let i=0;i<n;i++){if(me!=turn)break;bits.forEach(b=>b.classList.remove('told'));at(i)?.classList.add('told');slots[i].classList.add('told');const ok=await speak(v.t[i],me);slots[i].classList.remove('told');at(i)?.classList.remove('told');if(!ok)break}};
 bits.forEach(b=>b.onclick=async()=>{if(b.dataset.i!=put){soft();b.classList.remove('shake');b.offsetWidth;b.classList.add('shake');if(++miss>1)at(put).classList.add('told');return}
  miss=0;bits.forEach(x=>x.classList.remove('told'));slots.forEach(x=>x.classList.remove('told'));const i=put++;slots[i].innerHTML=cells(v.lines[i]);slots[i].className='z slot in';b.classList.add('used');b.disabled=true;slots[put]?.classList.add('here');tick();
  const last=put==n;if(last){$('mem').querySelector('.bits').hidden=true;const next=BOOK.verses[BOOK.verses.indexOf(v)+1];$('psay').innerHTML=zy('拼好了！');
   $('prow').innerHTML=`${hard?`<button class="big blue" id=pagain>${ic('loop')}${zy('再拼一次')}</button>`:`<button class="big blue" id=phard>${ic('puzzle')}${zy('難一點')}</button>`}<button class=big id=pnext>${ic(next?'next':'ok')}${zy(next?'下一節':'全部拼完了')}</button>`;
   if($('phard'))$('phard').onclick=()=>{hard=true;puzzle(v)};if($('pagain'))$('pagain').onclick=()=>puzzle(v);$('pnext').onclick=()=>next?puzzle(next):closeMem()}
  const ok=await play(i);if(last&&(ok||!sound)&&!$('mem').hidden){tada();say('good',.9)}})}
// recite from memory: record if this browser allows it, otherwise say it to someone at home
let rec=null,recTimer=null,url=null;const player=new Audio();
const canRec=()=>!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder);
function stopRec(){clearInterval(recTimer);if(rec&&rec.state!='inactive')rec.stop()}
async function recite(v){const all=v=='all',id=all?'all':v.n,old=await voice.get(id);$('mem').hidden=false;$('mem').scrollTop=0;
 $('mem').innerHTML=`${topbar(zy('把經文背出來'))}<div class=page><div class=dots aria-label="最後一步">${'<i class=on></i>'.repeat(ear()?2:4)}</div><svg class=lam viewBox="0 0 190 180"></svg><h2 class=ask>${all?zy(many('五節連起來背')):`${zy('背這一節')}<span class=num>${v.n}</span>`}</h2>
 <button class="big recb" id=recb>${ic('mic')}${zy('開始錄音')}</button><div class=say id=rsay aria-live=polite></div><button class="big blue" id=rplay ${old?'':'hidden'}>${ic('hear')}${zy('聽我背的')}</button>
 <details class=peek><summary>${zy('對一對經文')}</summary>${(all?BOOK.verses:[v]).map(x=>card(x,1)).join('')}</details>
 <button class=big id=rok>${ic('ok')}${zy('家人說背對了')}</button></div>`;
 const src=b=>{if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);player.src=url};if(old)src(old.blob);
 $('mclose').onclick=closeMem;
 const noMic=()=>{$('recb').hidden=true;$('rsay').innerHTML=zy('這裡不能錄音，背給家人聽吧！')};if(!canRec())noMic();
 $('rplay').onclick=()=>{player.currentTime=0;player.play().catch(()=>{$('rsay').innerHTML=zy('放不出來，再錄一次')})};
 $('recb').onclick=async()=>{if(rec&&rec.state=='recording'){stopRec();return}
  player.pause();hush();$('recb').disabled=true;let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){$('recb').disabled=false;noMic();return}
  if($('mem').hidden||!$('recb')){st.getTracks().forEach(t=>t.stop());return}
  const type=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t)),chunks=[],t0=Date.now(),who=voice.id(id);
  rec=new MediaRecorder(st,type?{mimeType:type,audioBitsPerSecond:64000}:{});rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  rec.onstop=async()=>{clearInterval(recTimer);st.getTracks().forEach(t=>t.stop());const blob=new Blob(chunks,{type:rec.mimeType||type||'audio/webm'});rec=null;
   if(blob.size&&Date.now()-t0>1000)await voice.run('readwrite',s=>s.put({blob,date:today()},who));if($('mem').hidden||!$('recb'))return;
   $('recb').classList.remove('live');$('recb').innerHTML=ic('mic')+zy('重新錄一次');if(blob.size&&Date.now()-t0>1000){src(blob);$('rplay').hidden=false;$('rsay').innerHTML=zy('錄好了！聽聽看，再對一對經文')}else $('rsay').innerHTML=zy('太短了，再錄一次')};
  rec.start(1000);$('recb').disabled=false;$('recb').classList.add('live');$('rplay').hidden=true;const show=()=>{const q=Math.floor((Date.now()-t0)/1000);$('recb').innerHTML=`${ic('stop')}${zy('錄好了，停')}<span class=clock>${Math.floor(q/60)}:${pad(q%60)}</span>`;if(q>=(all?240:90))stopRec()};show();recTimer=setInterval(show,500)};
 $('rok').onclick=()=>{stopRec();player.pause();
  if(all){put('kids',kid,{...kids[kid],mem:{...(kids[kid].mem||{}),[BOOK.id]:{...learned(),done:today()}}});draw();glitter();pop(`<h2>${zy('得到金鈴鐺！')}</h2><div class="pic pops">${bell}</div><p>${zy(many('五節經文，都在你心裡了！'))}</p>`,'好喜樂！',()=>{shut();show('learn')});return}
  learn1(v.n,{...(learned()[v.n]||{}),lv:4,ok:today()});draw();tada();say('good',.9);const L=learned(),left=BOOK.verses.filter(x=>!L[x.n]?.ok).length;
  pop(`<svg class=lam viewBox="0 0 190 180"></svg><h2 class=pops>${zy('小羊回家了！')}</h2><p>${zy(many(left?'你把神的話藏在心裡了！':'五隻小羊都回家了！'))}</p>`,many(left?'看看小羊的家':'五節連起來背'),()=>{shut();show('learn');if(!left)recite('all')})}}
// ---------- one sentence: for children who read by themselves. Which verse touched you today? ----------
// Words and voice stay on this device only; they are never sent to the teacher.
const WK=LS+'-words',wordBook=()=>{try{return JSON.parse(localStorage.getItem(WK))||{}}catch{return {}}},keepWords=w=>{try{localStorage.setItem(WK,JSON.stringify(w));return true}catch{return false}};
function oneWord(){V.pause();hush();stopAt=null;let pick=null,clip=null;const who=kid,id=Date.now().toString(36),key2=i=>`${who}|word|${i}`;$('mem').hidden=false;$('mem').scrollTop=0;
 $('mem').innerHTML=`${topbar(zy('哪一句摸著你？'))}<div class="page words"><div class=pickv>${BOOK.verses.map(v=>`<button class=pv data-n=${v.n} aria-pressed=false><b>${v.n}</b><span>${v.lines.flat().map(c=>c[0]).join('')}</span></button>`).join('')}</div>
 <form id=wform hidden><textarea id=wtext rows=3 maxlength=300 aria-label="我想說的話" placeholder="我想對主說、或是想和家人分享……"></textarea><div class=row2w>${canRec()?`<button type=button class=rd id=wrec aria-label="用說的，錄下來">${ic('mic')}</button><button type=button class=rd id=wplay aria-label="聽我說的" hidden>${ic('play')}</button>`:''}<button class="big go" id=wsave>${ic('ok')}${zy('存起來')}</button></div><p id=wsay class=say aria-live=polite></p></form>
 <p class=mine>只存在這台裝置，不會傳給老師。</p><div id=wold></div></div>`;
 const vs=[...$('mem').querySelectorAll('.pv')];vs.forEach(b=>b.onclick=()=>{tick();pick=pick==b.dataset.n?null:b.dataset.n;vs.forEach(x=>{x.hidden=!!pick&&x!=b;x.setAttribute('aria-pressed',!!pick&&x==b)});$('wform').hidden=!pick;$('mem').scrollTop=0});
 const listen=b=>{if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);player.src=url;player.play().catch(()=>{})};
 const old=()=>{const L=wordBook()[who]||[];$('wold').innerHTML=L.length?`<h2>${zy('我寫過的')}</h2>${L.map(x=>`<div class=wd><div><small>${md(x.d)}　${x.n} 節</small>${x.t?`<p>${esc(x.t)}</p>`:`<p class=ql>${esc(x.v)}</p>`}</div>${x.a?`<button class=rd data-a="${x.id}" aria-label="聽我說的">${ic('play')}</button>`:''}<button class=wx data-x="${x.id}" aria-label="刪掉這一句">×</button></div>`).join('')}`:'';
  $('wold').querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{const o=await voice.run('readonly',s=>s.get(key2(b.dataset.a)));if(o)listen(o.blob)});
  $('wold').querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='確定刪掉';return}const w=wordBook();w[who]=(w[who]||[]).filter(x=>x.id!=b.dataset.x);keepWords(w);voice.run('readwrite',s=>s.delete(key2(b.dataset.x)));old()})};old();
 $('mclose').onclick=closeMem;if($('wplay'))$('wplay').onclick=()=>clip&&listen(clip);
 if($('wrec'))$('wrec').onclick=async()=>{const B=$('wrec');if(rec&&rec.state=='recording')return stopRec();player.pause();B.disabled=true;let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch{B.hidden=true;$('wsay').innerHTML=zy('這裡不能錄音，用寫的吧！');return}
  if($('mem').hidden||!B.isConnected){st.getTracks().forEach(t=>t.stop());return}
  const type=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t)),chunks=[],t0=Date.now(),say1=x=>{if($('wsay')&&B.isConnected)$('wsay').innerHTML=x};
  rec=new MediaRecorder(st,type?{mimeType:type,audioBitsPerSecond:64000}:{});rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  rec.onstop=()=>{clearInterval(recTimer);st.getTracks().forEach(t=>t.stop());const b=new Blob(chunks,{type:rec.mimeType||type||'audio/webm'});rec=null;if(!B.isConnected)return;B.classList.remove('live');B.innerHTML=ic('mic');$('wsave').disabled=false;if(b.size&&Date.now()-t0>1000){clip=b;$('wplay').hidden=false;say1(zy('錄好了！'))}else say1(zy('太短了，再錄一次'))};
  rec.start(1000);B.disabled=false;B.classList.add('live');B.innerHTML=ic('stop');$('wsave').disabled=true;const show=()=>{const q=Math.floor((Date.now()-t0)/1000);say1(`<span class=clock>${Math.floor(q/60)}:${pad(q%60)}</span>`);if(q>=90)stopRec()};show();recTimer=setInterval(show,500)};
 $('wform').onsubmit=async e=>{e.preventDefault();if(!pick||$('wsave').disabled)return;$('wsave').disabled=true;player.pause();const t=$('wtext').value.trim(),v=BOOK.verses.find(x=>x.n==pick);let a=0;
  if(clip)a=await voice.run('readwrite',s=>s.put({blob:clip,date:today()},key2(id)))?1:0;
  const w=wordBook();w[who]=[{id,d:today(),n:v.n,v:v.lines.flat().map(c=>c[0]).join(''),t,a},...(w[who]||[])];if(!keepWords(w)||clip&&!a){$('wsave').disabled=false;$('wsay').textContent='這台裝置沒有空間，存不起來。';return}
  if($('mem').hidden)return;chime();oneWord();$('wold').scrollIntoView({block:'start',behavior:quiet?'auto':'smooth'})}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopRec();hush()}});

// ---------- three questions a day ----------
const voices=()=>window.speechSynthesis?.getVoices().filter(v=>/^zh[-_](TW|Hant)/i.test(v.lang))||[];try{voices()}catch{}
const readOut=list=>{try{const v=voices()[0];if(!v)return;speechSynthesis.cancel();list.forEach(([t,el])=>{const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang='zh-TW';u.rate=.85;u.onstart=()=>el?.classList.add('told');u.onend=()=>el?.classList.remove('told');speechSynthesis.speak(u)})}catch{}};
const quietNow=()=>{try{speechSynthesis.cancel()}catch{}};
const dayNo=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const pick=()=>[0,1,2].map(i=>QUIZ[(dayNo()*3+i)%QUIZ.length]);
function quiz(){const i=dayOf().quiz.findIndex(x=>!x);if(i<0){return}const q=pick()[i],s=(dayNo()+i)%3,o=[0,1,2].map(k=>(k+s)%3);
 $('quiz').hidden=false;$('quiz').innerHTML=`<div class=top><span class=stars>${dayOf().quiz.map(star).join('')}</span>${act('qclose','','home','回家')}</div><div class=page><svg class=lam viewBox="0 0 190 180"></svg><div class=ask>${zy(q.q)}${voices().length?`<button class=soft id=qhear aria-label="聽題目">${ic('hear')}</button>`:''}</div><div class=opts>${o.map(k=>`<button class=opt data-k=${k}>${zy(q.a[k])}</button>`).join('')}</div><div class=say id=say aria-live=polite></div></div>`;
 $('qclose').onclick=()=>{quietNow();$('quiz').hidden=true;draw()};const tell=()=>readOut([[q.q],...[...$('quiz').querySelectorAll('.opt')].map(b=>[q.a[b.dataset.k],b])]);if($('qhear'))$('qhear').onclick=tell;if(ear())setTimeout(()=>{if(!$('quiz').hidden)tell()},900);$('quiz').scrollTop=0;
 $('quiz').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{quietNow();
  if(b.dataset.k!='0'){b.classList.add('no');b.disabled=true;soft();say('hmm',.35);$('say').innerHTML=zy('再想想，看看經文：')+'<br>'+zy(q.v);return}
  b.classList.add('ok');$('quiz').querySelectorAll('.opt').forEach(x=>x.disabled=true);const d={...dayOf()};d.quiz=[...d.quiz];d.quiz[i]=1;save(d);draw();d.quiz.every(Boolean)?tada():chime();say('yes',.5);
  const left=d.quiz.some(x=>!x);$('say').innerHTML=`<button class=big id=qn>${zy(left?'答對了！下一題':'三題都答對了！')}</button>`;$('qn').scrollIntoView({block:'nearest'});$('qn').focus({preventScroll:true});$('qn').onclick=()=>{if(left)quiz();else shut()}})}

// ---------- stickers and record ----------
let allSt=false;
function album(){const o=owned(),n=STICKERS.filter(s=>o[s.id]).length;$('album').innerHTML=`<h1 class=ttl>${zy('我的貼紙簿')}<span class=num>${n}／${STICKERS.length}</span></h1>${BOOKS.filter(b=>kids[kid]?.mem?.[b.id]?.done).map(b=>`<div class=bell>${bell}<div><h2>${zy('得到金鈴鐺！')}</h2><p>${zy(b.name)}<span class=num>${b.verses[0].n}–${b.verses.at(-1).n}</span></p></div></div>`).join('')}<div class=album>${(allSt?STICKERS:[...STICKERS.filter(s=>o[s.id]),...STICKERS.filter(s=>!o[s.id]).slice(0,3-n%3)]).map(s=>`<figure class="${o[s.id]?'':'off'}"><svg viewBox="0 0 120 120" aria-hidden="true">${ART.sticker[s.id]}</svg><figcaption>${o[s.id]?zy(s.name):'？'}</figcaption><small>${o[s.id]?esc(s.ref)+(o[s.id]>1?'　×'+o[s.id]:''):'還沒得到'}</small></figure>`).join('')}</div>${allSt||n+3-n%3>=STICKERS.length?'':`<button class=soft id=allst>${zy('看全部')}</button>`}`;if($('allst'))$('allst').onclick=()=>{allSt=true;album()}}
function report(){const BOOK=dueBook();const from=new Date();from.setDate(from.getDate()-6);const a=key(from),w=mine().filter(x=>x.date>=a&&x.date<=today()),L=kids[kid]?.mem?.[BOOK.id]||{},got=BOOK.verses.filter(v=>L[v.n]?.ok).map(v=>v.n);
 return `【兒童讀經詩歌】${kids[kid].name}\n${md(a)}～${md(today())}　詩篇 119:${BOOK.verses[0].n}–${BOOK.verses.at(-1).n}\n讀經：${w.filter(x=>x.reads).length} 天，一共 ${w.reduce((q,x)=>q+x.reads,0)} 遍\n讀滿五遍：${w.filter(x=>x.reads>=5).length} 天\n和家人調和：${w.filter(x=>x.home).length} 天\n答對問答：${w.reduce((q,x)=>q+(x.quiz||[]).filter(Boolean).length,0)} 題\n背起來：${got.length?got.join('、')+' 節':'還在練習'}${L.done?'（整段連背完成）':''}`}
let month=false; // the stamps show this week, Monday to the Sunday it is due; the whole month opens on a tap
function log(){const now=new Date();mon=mon||new Date(now.getFullYear(),now.getMonth(),1);const y=mon.getFullYear(),m=mon.getMonth(),n=new Date(y,m+1,0).getDate(),all=mine(),d=dayOf(),k=kids[kid]||{};
 const cellOf=t=>{const id=key(t),r=dayOf(id).reads,h=dayOf(id).home;return `<div class="${r>=5?'r5':r>=3?'r3':r?'r1':''} ${id==today()?'t':''}">${t.getDate()}${r?seal(r):''}<b>${r?r+'遍':''}${h?'<i class=he role=img aria-label=有調和>♥</i>':''}</b></div>`};
 $('log').innerHTML=`<h1>${zy('我的印章')}</h1>
 <div class=cal>${month?`<header><button id=mp aria-label="上個月">‹</button><span>${y} 年 ${m+1} 月</span><button id=mn aria-label="下個月">›</button></header>`:''}<div class=grid7>${[...(month?'日一二三四五六':'一二三四五六日')].map(c=>`<div class=h>${c}</div>`).join('')}${month?'<div class=x></div>'.repeat(mon.getDay())+Array.from({length:n},(_,i)=>cellOf(new Date(y,m,i+1))).join(''):Array.from({length:7},(_,i)=>cellOf(new Date(now.getFullYear(),now.getMonth(),now.getDate()-(now.getDay()+6)%7+i))).join('')}</div><button class="soft more" id=month>${ic(month?'up':'days')}${zy(month?'看這一週':'看整個月')}</button></div>`;
 $('grown').innerHTML=`<details id=adult><summary>給爸爸媽媽、老師</summary><div class=nums><div><strong>${all.reduce((a,x)=>a+x.reads,0)}</strong>讀過幾遍</div><div><strong>${all.filter(x=>x.reads).length}</strong>蓋章的日子</div><div><strong>${all.filter(x=>x.reads>=5).length}</strong>金色的章</div></div><p>影片播到經文結束，就自動算一遍；「自己讀」要一節一節翻完才算一遍。</p><p>每一段經文有自己的葡萄。印章、寶箱和老師看到的遍數，只算這禮拜的進度。</p>${classBox(k)}<p>背經的錄音只存在這台裝置，不會上傳，每一節只留最新的一次。清除瀏覽資料或換手機，錄音就會不見。</p><h3>傳給老師</h3><p>按一下，把這七天的紀錄做成一段文字，自己選要傳給誰。</p><button class=soft id=rep>傳這七天的紀錄</button><pre id=reptxt hidden></pre><p>如果今天不小心多記了，可以在這裡改。</p><button class=soft id=less ${d.reads?'':'disabled'}>今天少算一遍（現在 ${d.reads} 遍）</button><button class=soft id=del>刪除「${esc(k.name||'')}」的所有紀錄</button><p id=sure></p></details>`;
 $('month').onclick=()=>{tick();month=!month;mon=null;log()};if(month)$('mp').onclick=()=>{mon=new Date(y,m-1,1);log()};if(month)$('mn').onclick=()=>{mon=new Date(y,m+1,1);log()};
 $('rep').onclick=async()=>{const t=report();$('reptxt').textContent=t;$('reptxt').hidden=false;try{if(navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);$('rep').textContent='已經複製，可以貼給老師了'}}catch(e){if(e.name!='AbortError')$('rep').textContent='請長按下面的文字複製'}};
 if($('cleave'))$('cleave').onclick=()=>{leaveClass(kid);const {cls,...r}=kids[kid];put('kids',kid,r);draw();$('adult').open=true};if($('cform'))$('cform').onsubmit=e=>{e.preventDefault();const c=$('ccode').value.trim().toUpperCase();if(/^[A-Z2-9]{6}$/.test(c))joinClass(c);else $('ccode').focus()};
 $('less').onclick=()=>{const x={...dayOf()};x.reads=Math.max(0,x.reads-1);if(x.reads<5)x.sticker=null;save(x);draw();$('adult').open=true};
 $('del').onclick=()=>{$('sure').innerHTML='<button class=soft id=yes>確定刪除，不能復原</button>';$('yes').onclick=()=>{const id=kid;Object.entries(days).forEach(([i,x])=>{if(x.kid==id)drop('days',i)});voice.wipe(id);const w=wordBook();delete w[id];keepWords(w);drop('kids',id);kid=null;people()}}}

// ---------- children ----------
const LAMBS=[['小白','愛笑的小羊'],['花花','戴著花朵的小羊'],['黑黑','臉黑黑的小羊'],['奶茶','愛種花的小羊'],['角角','勇敢的小羊'],['星星','愛看星星的小羊']];
let color=0,which=0,edit=null,how='zy';
const HOW=[['ear','聽讀'],['zy','注音'],['zi','國字']];
const face=(n,c,t=1)=>`<svg viewBox="0 -16 190 198" aria-hidden="true">${ART.lamb(95,172,.8,t,'',COL[c]||COL[0],n)}</svg>`;
function people(){const l=Object.entries(kids);if(!l.length)return choose();edit=null;$('kids').hidden=false;$('kids').scrollTop=0;
 $('kids').innerHTML=`${tuneBtn}<div class=page><h1>${zy('今天誰要讀？')}</h1>${l.map(([id,k])=>`<div class=kidrow><button class=kid data-id="${esc(id)}">${face(k.lamb||0,k.color||0)}<span>${esc(k.name)}</span></button><button class=rd data-e="${esc(id)}" aria-label="幫 ${esc(k.name)} 換小羊或讀法">${ic('pen')}</button></div>`).join('')}<button class="big blue" id=addkid>${ic('plus')}${zy('新的小朋友')}</button></div>`;
 $('kids').querySelectorAll('.kid').forEach(b=>b.onclick=()=>enter(b.dataset.id));
 $('kids').querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>choose(b.dataset.e));$('addkid').onclick=()=>choose();tune()}
// character select: for a new child, or (id) to change an existing one
function choose(id=null,keep=''){edit=id;const k=kids[id];if(k){which=k.lamb||0;color=k.color||0;how=k.read||'zy';keep=k.name}else{how='zy';which=color=0}$('kids').hidden=false;$('kids').scrollTop=0;
 $('kids').innerHTML=`${tuneBtn}<div class="page pick"><h1 id=pt>${zy('選你的小羊')}</h1>
 <div class=stage><svg id=star class=lam viewBox="0 -14 190 194" role=img></svg><div class=plate id=plate aria-live=polite></div></div>
 <div class=six id=six role=group aria-label="小羊角色">${LAMBS.map((_,i)=>`<button type=button data-n=${i} aria-label="${LAMBS[i][0]}"></button>`).join('')}</div>
 <button type=button class="big go" id=goname>${ic('ok')}${zy('選好了')}</button>${Object.keys(kids).length?`<button type=button class=soft id=back>${zy('回上一頁')}</button>`:''}
 <form id=kf hidden><input id=kname maxlength=12 autocomplete=off aria-label="小名" placeholder="寫上你的小名" value="${esc(keep)}">
 <h2>${zy('你想怎麼讀？')}</h2><div class=hows role=group aria-label="怎麼讀">${HOW.map(([i,t])=>`<button type=button data-h=${i}><i>${i=='ear'?ic('hear'):i=='zy'?'ㄅㄆ':'字'}</i>${zy(t)}</button>`).join('')}</div>
 <button class="big go">${ic('ok')}${zy(k?'換好了':'出發讀經')}</button><button type=button class=soft id=back1>${zy('回上一頁')}</button></form></div>`;
 const paint=jump=>{const v=$('star');v.dataset.n=which;v.dataset.c=color;v.setAttribute('aria-label',LAMBS[which][0]);if(quiet)v.innerHTML=ART.lamb(95,172,.8,1,'joy',COL[color],which);
  $('plate').innerHTML=`<strong>${zy(LAMBS[which][0])}</strong><span>${zy(LAMBS[which][1])}</span>`;
  $('kids').querySelectorAll('[data-n]').forEach(b=>{if(b==v)return;b.innerHTML=face(+b.dataset.n,+b.dataset.n);b.setAttribute('aria-pressed',b.dataset.n==which)});
  $('kids').querySelectorAll('[data-h]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.h==how));
  if(jump){v.classList.remove('leap');void v.getBoundingClientRect();v.classList.add('leap');chime([523+which*60,784])}};
 const go=n=>{which=(n+LAMBS.length)%LAMBS.length;paint(1)};
 
 $('kids').querySelectorAll('.six button').forEach(b=>b.onclick=()=>{color=+b.dataset.n;go(+b.dataset.n)});
 $('kids').querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{how=b.dataset.h;paint()});
 const step=n=>{$('pt').innerHTML=zy(n==1?'選你的小羊':'你叫什麼名字？');$('kf').hidden=n==1;$('goname').hidden=$('six').hidden=n==2;if($('back'))$('back').hidden=n==2;$('kids').querySelector('.pick').classList.toggle('two',n==2);$('kids').scrollTop=0};
 $('goname').onclick=()=>{tick();step(2)};$('back1').onclick=()=>step(1);
 if($('back'))$('back').onclick=people;paint();tune();
 $('kf').onsubmit=e=>{e.preventDefault();const name=$('kname').value.trim();if(!name){step(2);$('kname').placeholder='先寫上小名喔';$('kname').focus();return}
  const i=edit||'k'+Date.now().toString(36);put('kids',i,{...(kids[i]||{since:today()}),name,color,lamb:which,read:how});if(!edit){which=0;color=0}edit=null;enter(i)}}
function enter(id){kid=id;useBook(dueBook());greeted=false;greet();remember(id);shown=-1;$('kids').hidden=true;show('home');if(SITE&&invite()&&!asked&&!kids[id].cls){asked=true;joinClass(invite())}}
// ---------- the hymn of the month ----------
// two recordings of each hymn (sung / piano only) that share one set of words; col 2 and 3 of a character are its second in each
let song=null,how2='sing',again=true,tempo=1;try{again=localStorage.getItem(LS+'-again')!='off';tempo=+localStorage.getItem(LS+'-tempo')||1}catch{}
const TEMPO=[['慢慢','slow',.8],['快快','fast',1.15]],beat=()=>{for(const a of Object.values(AU)){a.preservesPitch=a.webkitPreservesPitch=true;a.defaultPlaybackRate=a.playbackRate=tempo}};
const AU={sing:new Audio(),play:new Audio()},got2={};for(const a of Object.values(AU))a.preload='none';
const fetchSong=s=>{for(const m of['sing','play'])if(!got2[s[m]]){got2[s[m]]=s[m];fetch(s[m]).then(r=>r.ok?r.blob():null).then(b=>{if(b){const u=got2[s[m]]=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'})),a=AU[m];if(song==s&&!$('song').hidden&&(a.error||(m!=how2&&a.paused))){const bad=a.error,t=a.currentTime;a.src=u;beat();if(t)a.currentTime=t;if(bad&&m==how2){page=-1;a.play().catch(()=>{})}}}else delete got2[s[m]]}).catch(()=>{delete got2[s[m]]})}};
function sing(){fetchSong(SONGS[0]);const card=(s,i)=>`<div class="task tune1"><svg viewBox="460 366 1000 294" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART.back(5)}${ROAD}${ART.front(1,1.2,COL[kids[kid].color||0],kids[kid].lamb)}</svg><h2>${zy(s.name)}</h2><p>${zy(s.first)}</p><button class="big ${i?'':'go'}" data-s=${i} data-m=sing>${ic('hear')}${zy('聽著唱')}</button><button class="big blue" data-s=${i} data-m=play>${ic('note')}${zy('自己唱')}</button></div>`;
 $('sing').innerHTML=`<h1>${zy('新的詩歌')}</h1>${card(SONGS[0],0)}${SONGS.length>1?`<div class=old>${SONGS.slice(1).map((s,i)=>`<button data-s=${i+1} data-m=sing>${ic('hear')}<span>${zy(s.name)}<small>${zy(s.first)}</small></span></button>`).join('')}</div>`:''}`;
 $('sing').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>openSong(SONGS[b.dataset.s],b.dataset.m))}
const ROAD='<path d="M800 664C900 610 1120 600 1060 556C1010 520 880 530 930 492C950 476 985 470 1000 462L1012 464C1000 476 985 486 985 498C990 520 1170 530 1160 575C1150 615 1080 620 1100 664Z" fill="#fdeccb" stroke="#f3dcae" stroke-width="5"/>';
function openSong(s,m){hush();song=s;how2=m;fetchSong(s);for(const k in AU){AU[k].pause();AU[k].src=got2[s[k]];AU[k].loop=again}beat();page=-1;cam={};FILM.cast(s.film?{pages:s.pages.map(p=>({lines:p.map(l=>l.flat().filter(c=>c.length>2).map(c=>({s:c[2],e:c[2]+.4})))})),title:[],hops:[]}:{pages:[],title:[],hops:[]});
 $('song').innerHTML=`<div class=top><span>${zy(s.name)}</span>${act('songclose','','home','回家')}</div>${s.film?'<svg id=songfilm class=filmbg aria-hidden="true"></svg>':''}<div id=songstage class="stg ${s.film?'clear':''}"><svg id=songbg viewBox="0 0 1920 660" preserveAspectRatio="xMidYMax slice" aria-hidden="true"></svg><svg id=songfg viewBox="0 0 1920 660" preserveAspectRatio="xMidYMax slice" aria-hidden="true"></svg><div class=words><div id=ready class=dots aria-hidden=true><i></i><i></i><i></i></div><div id=lyr class=lyr></div></div></div>
 <div id=songctl class=cbar><div class=thin><i></i></div><div class=trio><div class=gait id=songpace role=group aria-label="速度"></div><button class="rd main" id=songgo></button></div><div class=how2><div class="pace own" id=songhow role=group></div><button class=rd id=songloop aria-label="一直重複"></button></div></div>`;
 $('song').classList.toggle('filmed',!!s.film);$('song').hidden=false;$('songclose').onclick=()=>{AU[how2].pause();$('song').hidden=true;cast(BOOK);cam={}};
 $('songgo').onclick=()=>{const a=AU[how2];a.paused?a.play().catch(()=>{}):a.pause()};
 $('songloop').onclick=()=>{again=!again;for(const k in AU)AU[k].loop=again;try{localStorage.setItem(LS+'-again',again?'on':'off')}catch{}songBtns()};
 songBtns();AU[how2].play().catch(()=>{});words()}
function songBtns(){if(!song)return;const a=AU[how2];$('songgo').innerHTML=ic(a.paused?'play':'pause');$('songgo').setAttribute('aria-label',a.paused?'播放':'暫停');$('songloop').innerHTML=ic('loop');$('songloop').setAttribute('aria-pressed',again);
 $('songhow').innerHTML=[['sing','聽著唱'],['play','自己唱']].map(([i,n])=>`<button data-m=${i} aria-pressed=${i==how2}>${ic(i=='sing'?'hear':'note')}${zy(n)}</button>`).join('');gait($('songpace'),TEMPO,tempo,x=>{tempo=x;beat();try{localStorage.setItem(LS+'-tempo',tempo)}catch{}songBtns()});$('songhow').querySelectorAll('button').forEach(b=>b.onclick=()=>swap2(b.dataset.m))}
// change between the two recordings at the same word
const flat=s=>s.flat||(s.flat=s.pages.flat(3).filter(c=>c.length>2));
function swap2(m){if(m==how2)return;const from=AU[how2],to=AU[m],was=!from.paused,F=flat(song),i=how2=='sing'?2:3,o=5-i,t=from.currentTime;let k=F.findIndex(c=>c[i]>t);const at=k==0?Math.max(0,F[0][o]-(F[0][i]-t)):k<0?F.at(-1)[o]+t-F.at(-1)[i]:F[k-1][o]+(t-F[k-1][i])/(F[k][i]-F[k-1][i])*(F[k][o]-F[k-1][o]);
 from.pause();how2=m;const go=()=>{try{to.currentTime=Math.min(at,(to.duration||1e9)-.3)}catch{}};if(to.readyState)go();else to.addEventListener('loadedmetadata',go,{once:true});beat();if(was)to.play().catch(()=>{});songBtns()}
for(const a of Object.values(AU)){a.onplay=a.onpause=songBtns;a.onended=()=>{songBtns();if(!$('song').hidden)tada()};a.onerror=()=>{if(!$('song').hidden&&a==AU[how2]&&a.src)$('lyr').innerHTML=esc('歌還沒下載好，連上網路再試一次喔。')}}
let page=-1;
function words(){if(!song||$('song').hidden)return;requestAnimationFrame(words);const a=AU[how2],i=how2=='sing'?2:3,t=a.currentTime,P=song.pages;
 const n=pageAt(P,i,t);if(n!=page){page=n;$('lyr').innerHTML=lines(P[n]);if(!song.film)$('songbg').innerHTML=ART.back(song.scene[n])+(song.road.includes(n)?ROAD:'')}
 light($('lyr'),$('ready'),P,n,i,t);
 $('songctl').querySelector('.thin i').style.width=Math.min(100,t/(a.duration||80)*100)+'%';
 const ms=performance.now();if(ms-sf<55)return;sf=ms;if(song.film){const g=$('songstage');return paint($('songfilm'),g.offsetTop+g.offsetHeight,quiet?1:ms/1000,t,undefined,undefined,song.film)}const T=quiet?1:ms/1000,k=kids[kid]||{};
 $('songfg').innerHTML=ART.front(song.scene[n],T,COL[k.color||0],k.lamb)+(a.paused?'':[0,1,2,3].map(j=>{const q=(T*.22+j/4)%1;return `<g transform="translate(${1010+j%2*50+70*q+16*Math.sin(T*2+j)} ${520-210*q}) scale(${.9+.5*q})" opacity="${Math.sin(Math.PI*q).toFixed(2)}" fill="${COL[(j+3)%6]}" stroke="${COL[(j+3)%6]}"><path d="M8 0V-34L22 -28" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="1" cy="1" rx="8" ry="6"/></g>`}).join(''))}
let sf=0;

function show(v){if(v!='album')month=false;view=v;if(v=='log')v=view='album';for(const s of['home','learn','sing','album'])$(s).hidden=s!=v;$('log').hidden=$('grown').hidden=v!='album';draw()}
let on='';
function draw(){if(!kid||!kids[kid])return;on=today();pasture();const k=kids[kid];document.body.classList.toggle('zi',k.read=='zi');$('who').querySelector('span').textContent=k.name;$('who').querySelector('i').innerHTML=face(k.lamb||0,k.color||0);
 $('bank').innerHTML=star(1)+wise();const open=$('adult')?.open;({home,learn,sing,album:()=>{log();album()}})[view]();if(open&&$('adult'))$('adult').open=true;
 $('nav').innerHTML=[['home','讀經','book'],['learn','背經','bell'],['sing','唱詩','note'],['album','獎品','gift']].map(([i,s,p])=>`<button data-v=${i} aria-current=${i==view}>${ic(p)}${zy(s)}</button>`).join('');$('nav').querySelectorAll('button').forEach(b=>b.onclick=()=>{tick();show(b.dataset.v);scrollTo(0,0)})}
$('who').onclick=()=>people();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ready&&kid&&today()!=on){if($('player').hidden&&$('self').hidden&&$('mem').hidden)useBook(dueBook());draw()}});
let ready=false;
$('scene').insertAdjacentHTML('beforeend',tuneBtn);tune();$('bg').innerHTML=ART.back(0);if(quiet){$('fg').innerHTML=ART.front(0,1,COL[0])}else requestAnimationFrame(frame);
$('home').innerHTML=`<h1>${zy('小羊來了，等一下喔')}</h1>`;
const hot=window.claude?.hot;hot?.snapshot(()=>({how,view,name:$('kname')?.value||'',color,which,edit,picking:!!$('kname')&&!$('kids').hidden}));
open().then(()=>{ready=true;classSync(2500);setTimeout(classNames,3000);const h=hot?.data||{};const r=remembered();if(r&&kids[r]){kid=r;show(['learn','sing','album','log'].includes(h.view)?h.view:'home');if(SITE&&invite()&&!kids[r].cls){asked=true;joinClass(invite())}}if(h.picking){const e=kids[h.edit]?h.edit:null;choose(e,h.name);how=h.how||how;which=h.which||0;color=h.color||0;$('kids').querySelector(`.six [data-n="${which}"]`).click();if(h.name){$('goname').click();$('kname').value=h.name}}else if(!kid)people()});
}
