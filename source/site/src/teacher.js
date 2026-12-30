import {auth,db} from './fb.js';
import {GoogleAuthProvider,signInWithPopup,signInWithCredential,onAuthStateChanged,signOut} from 'firebase/auth';
import {doc,collection,query,where,getDocs,getDoc,onSnapshot,writeBatch,updateDoc,arrayUnion,serverTimestamp} from 'firebase/firestore';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0'),key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,at=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)},plus=(s,n)=>{const d=at(s);d.setDate(d.getDate()+n);return key(d)},md=s=>+s.slice(5,7)+'/'+ +s.slice(8);
const PLAN=window.PLAN,today=()=>key(new Date());
let classes=[],cur=null,kids=[],stop=null,week=null,sort='name';
const thisWeek=()=>{const i=PLAN.findIndex(p=>p[0]>=today());return i<0?PLAN.length-1:i};
const msg=(t,bad)=>{$('msg').textContent=t||'';$('msg').className=bad?'bad':''};
const why=e=>({'permission-denied':'這個信箱沒有權限。如果您是新老師，請先請開班的老師把您加進來。','auth/popup-closed-by-user':'登入視窗關掉了，請再試一次。','auth/popup-blocked':'瀏覽器擋住了登入視窗，請允許彈出視窗後再試。','auth/unauthorized-domain':'這個網址還沒有加到 Firebase 的授權網域。','unavailable':'連不上網路，請稍後再試。'}[e.code]||'出了一點問題，請再試一次。（'+(e.code||e.message)+'）');
const run=async f=>{try{msg('');await f()}catch(e){msg(why(e),1)}};

$('login').onclick=()=>run(()=>signInWithPopup(auth,new GoogleAuthProvider()));
$('logout').onclick=()=>signOut(auth);
if(window.SITE.emulator&&location.hostname=='127.0.0.1')window.devSignIn=email=>signInWithCredential(auth,GoogleAuthProvider.credential(JSON.stringify({sub:email,email,email_verified:true})));
onAuthStateChanged(auth,async u=>{stop?.();stop=null;cur=null;kids=[];const ok=u&&!u.isAnonymous;$('out').hidden=!!ok;$('in').hidden=!ok;if(ok){$('mail').textContent=u.email;await run(load)}});
async function load(pickId){const q=await getDocs(query(collection(db,'staff'),where('teachers','array-contains',auth.currentUser.email)));
 classes=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.name.localeCompare(b.name,'zh-Hant'));
 $('tabs').innerHTML=classes.map(c=>`<button data-c="${c.id}">${esc(c.name)}</button>`).join('')+'<button id=new>＋ 開新班級</button>';
 $('tabs').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>openClass(b.dataset.c));$('new').onclick=()=>$('make').showModal();
 const id=pickId||cur||classes[0]?.id;$('board').hidden=!id;$('none').hidden=!!id;if(id)openClass(id)}
$('mkform').onsubmit=e=>{if(e.submitter?.value=='no')return;e.preventDefault();const name=$('mkname').value.trim();if(!name)return;run(async()=>{
 const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',id=[...crypto.getRandomValues(new Uint8Array(6))].map(x=>A[x%32]).join('');
 const b=writeBatch(db);b.set(doc(db,'staff',id),{name,teachers:[auth.currentUser.email]});b.set(doc(db,'classes',id),{name});await b.commit();$('mkname').value='';await load(id)}).then(()=>$('make').close())};
function openClass(id){cur=id;week??=thisWeek();const c=classes.find(x=>x.id==id);$('tabs').querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c==id));
 const link=new URL('./?openExternalBrowser=1&v=3#class='+id,location.href.replace(/[^/]*$/,'')).href;$('code').textContent=id;$('link').textContent=link;
 $('copy').onclick=()=>run(async()=>{const t=`【兒童讀經詩歌】${c.name}\n請家長用 Safari 或 Chrome 打開，陪孩子選小羊、寫小名，再按「家長同意，加入」：\n${link}`;if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text:t})}catch{}}else{await navigator.clipboard.writeText(t);msg('已經複製，可以貼到 LINE 群組了。')}});
 $('cname').textContent=c.name;$('ren').onclick=()=>{$('rnname').value=c.name;$('rn').showModal()};
 $('rnform').onsubmit=e=>{if(e.submitter?.value=='no')return;e.preventDefault();const name=$('rnname').value.trim();if(!name)return;run(async()=>{const w=writeBatch(db);w.update(doc(db,'staff',id),{name});w.set(doc(db,'classes',id),{name});await w.commit();await load(id);msg('已經改成「'+name+'」。')}).then(()=>$('rn').close())};
 $('staff').innerHTML=c.teachers.map(t=>`<li>${esc(t)}</li>`).join('');
 $('addt').onsubmit=e=>{e.preventDefault();const m=$('tmail').value.trim().toLowerCase();if(!m)return;run(async()=>{await updateDoc(doc(db,'staff',id),{teachers:arrayUnion(m)});$('tmail').value='';await load(id);msg('已經加入 '+m+'，請對方用這個 Google 信箱登入。')})};
 stop?.();kids=null;draw();stop=onSnapshot(collection(db,'classes',id,'kids'),s=>{kids=s.docs.map(d=>({id:d.id,...d.data()}));draw()},e=>msg(why(e),1))}
const facts=k=>{const [due,a,b]=PLAN[week],from=plus(due,-6),ds=[...Array(6)].map((_,i)=>plus(from,i)),r=ds.map(d=>k.days?.[d]?.[0]||0),m=k.mem?.['ps119-'+a]||{};
 return {ds,r,sum:r.reduce((x,y)=>x+y,0),read:r.filter(Boolean).length,full:r.filter(x=>x>=5).length,home:ds.map(d=>k.days?.[d]?.[2]?1:0),quiz:ds.reduce((x,d)=>x+(k.days?.[d]?.[1]||0),0),ok:(m.ok||[]).length,of:b-a+1,done:!!m.done}};
function draw(){const [due,a,b]=PLAN[week],from=plus(due,-6);$('wk').innerHTML=`詩篇 119:${a}–${b}<small>${md(from)}～${md(plus(due,-1))}（週一到週六）　${md(due)} 主日背完${week==thisWeek()?'　這禮拜':''}</small>`;$('prev').disabled=week==0;$('next').disabled=week==PLAN.length-1;
 if(!kids){$('sum').innerHTML='';$('list').innerHTML='<p>正在讀取…</p>';return}
 const F=kids.map(k=>({k,f:facts(k)}));F.sort((x,y)=>(sort=='reads'?y.f.sum-x.f.sum:sort=='mem'?y.f.ok-x.f.ok:0)||x.k.name.localeCompare(y.k.name,'zh-Hant'));
 const t=today(),isNow=t>=from&&t<due,n=F.length;
 $('sum').innerHTML=!n?'':[['孩子',n],isNow?['今天讀了',F.filter(x=>x.k.days?.[t]?.[0]).length]:['有讀經',F.filter(x=>x.f.read).length],isNow?['今天調和了',F.filter(x=>x.k.days?.[t]?.[2]).length]:['有調和',F.filter(x=>x.f.home.some(Boolean)).length],['一共讀了',F.reduce((q,x)=>q+x.f.sum,0)+' 遍'],['全部背完',F.filter(x=>x.f.ok>=x.f.of).length]].map(([l,v])=>`<div><strong>${v}</strong>${l}</div>`).join('');
 $('list').innerHTML=!n?'<p>還沒有孩子加入。把上面的連結傳給家長，孩子加入後就會出現在這裡。</p>':`<div class=scroll><table><thead><tr><th>孩子</th>${F[0].f.ds.map(d=>`<th class="${d==t?'t':''}">${'日一二三四五六'[at(d).getDay()]}<small>${md(d)}</small></th>`).join('')}<th>合計</th><th>調和</th><th>問答</th><th>背經</th><th></th></tr></thead><tbody>${F.map(({k,f})=>`<tr><th scope=row>${esc(k.name)}</th>${f.r.map((x,i)=>`<td class="${f.ds[i]>t?'fut':x>=5?'r5':x?'r1':'r0'}">${f.ds[i]>t?'':(x||'–')+(f.home[i]?'<i class=he role=img aria-label=有調和>♥</i>':'')}</td>`).join('')}<td>${f.sum}</td><td>${f.home.filter(Boolean).length}／6</td><td>${f.quiz}</td><td>${f.ok}／${f.of}${f.done?' <span class=bell>連背完成</span>':''}</td><td><button class=del data-k="${esc(k.id)}" aria-label="移出 ${esc(k.name)}">移出</button></td></tr>`).join('')}</tbody></table></div>`;
 $('list').querySelectorAll('.del').forEach(b=>b.onclick=()=>{const k=kids.find(x=>x.id==b.dataset.k);$('rmname').textContent=k.name;$('rmform').onsubmit=e=>{if(e.submitter?.value=='no')return;run(async()=>{const w=writeBatch(db);w.delete(doc(db,'classes',cur,'kids',k.id));w.set(doc(db,'classes',cur,'removed',k.id),{at:serverTimestamp()});await w.commit()})};$('rm').showModal()})}
$('prev').onclick=()=>{week--;draw()};$('next').onclick=()=>{week++;draw()};$('sort').onchange=e=>{sort=e.target.value;if(kids)draw()};
$('csv').onclick=()=>{if(!kids?.length)return;const q=s=>{s=String(s);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'},F=kids.map(k=>[k,facts(k)]),rows=[['孩子',...F[0][1].ds.map(md),'合計（遍）','讀滿五遍（天）','調和（天）','答對問答','背起（節）','本週節數','整段連背'],...F.map(([k,f])=>[k.name,...f.r,f.sum,f.full,f.home.filter(Boolean).length,f.quiz,f.ok,f.of,f.done?'完成':''])];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'}));a.download=`讀經報告_${classes.find(c=>c.id==cur).name}_${PLAN[week][0]}.csv`;document.body.append(a);a.click();a.remove()};
