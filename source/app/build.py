import re,json,shutil,subprocess
from pypinyin import pinyin,Style
h=open('../vid/ep2.html').read()
def grab(n):
    m=re.search(r'^const '+n+r'=.*?(?=\n(?:const |function |//|</|let |Object|[a-z]+\(t,p\)))',h,re.S|re.M); assert m,n; return m[0]
art=["// Drawings shared with the videos: every function returns SVG markup.","const ART=(()=>{","const C=(x,a,b)=>Math.min(1,Math.max(0,(x-a)/(b-a))),E=x=>x*x*(3-2*x),sin=Math.sin,D={pages:[],title:[],hops:[]};"]
for n in ['cloud','sun','hills','heart','flowers','tree','hop','sky','bush','talk','lamb','deer','grass','fly','book','petals']: art.append(grab(n))
art.append(r'''
// Characters share one drawing: each recolours wool, outline, face, ears, and may wear something on the head.
const flower=(x,y,k,c)=>`<g transform="translate(${x} ${y}) scale(${k})">${[0,72,144,216,288].map(a=>`<circle cy="-11" r="9" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="7" fill="#ffc02e"/></g>`;
const horn=s=>`<g transform="scale(${s} 1)"><path d="M34-164Q76-182 82-146Q84-116 60-118Q48-122 56-134" fill="none" stroke="#a9794a" stroke-width="19" stroke-linecap="round"/><path d="M34-164Q76-182 82-146Q84-116 60-118Q48-122 56-134" fill="none" stroke="#dcb27c" stroke-width="13" stroke-linecap="round"/><path d="M50-176L54-162M70-170L66-158M88-150L74-146M84-126L73-131" stroke="#a9794a" stroke-width="3" stroke-linecap="round"/></g>`;
const LOOK=[
 {},
 {wool:'#fff3f5',edge:'#f3cdd6',face:'#ffe6dc',ear:'#f9cfc8',hat:flower(-30,-184,1.15,'#ff8fa3')+flower(2,-196,1.3,'#fff')+flower(34,-184,1.15,'#c9a0f0')},
 {wool:'#fffdf8',edge:'#dcd2c6',face:'#6d5a62',ear:'#5d4b53',inner:'#a07a84',dark:1},
 {wool:'#e8c39a',edge:'#cda071',face:'#fbe6d0',ear:'#d9ab7e',hat:'<path d="M-46-172Q-44-222 0-224Q44-222 46-172Q0-190-46-172Z" fill="#4f8f5a"/><path d="M-66-166Q0-196 66-166Q58-154 44-162Q0-178-44-162Q-58-154-66-166Z" fill="#3f7748"/><path d="M-45-180Q0-198 45-180" fill="none" stroke="#ffd45e" stroke-width="7"/>'},
 {wool:'#fff8e6',edge:'#e3cfa2',face:'#fbe3d2',ear:'#efc7a6',hat:horn(1)+horn(-1)},
 {wool:'#dfe9f7',edge:'#b7c8e2',face:'#fdeee6',ear:'#c9d6ec',hat:'<path d="M-52-168Q-34-196 6-224Q40-236 62-206Q44-212 38-198Q48-184 52-168Q0-186-52-168Z" fill="#5a63b8"/><path d="M-20-190l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1ZM16-206l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z" fill="#ffdf6b"/><path d="M-54-166Q0-186 54-166" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round"/><circle cx="64" cy="-203" r="13" fill="#fff"/>'}];
const dye=(s,c,n)=>{const o=LOOK[n]||LOOK[0];
 if(o.dark)s=s.replaceAll('stroke="#5a4a55" stroke-width=5','stroke="#fff" stroke-width=5').replaceAll('stroke="#5a4a55" stroke-width=3.500','stroke="#f3dfe0" stroke-width=3.500').replace(/(<ellipse cx=\S+ cy=\S+) rx=8 ry=\S+ fill="#5a4a55"\/>/g,'$1 rx=12 ry=13 fill="#fff"/>$1 rx=8 ry=9 fill="#2c2228"/>').replace('fill="#5a4a55" stroke="#5a4a55" stroke-width=3 ','fill="#2c2228" stroke="#2c2228" stroke-width=3 ');
 if(o.wool)s=s.replaceAll('#fffdf8',o.wool).replaceAll('#eadfd2',o.edge).replaceAll('#fbe3d2',o.face).replaceAll('#f3cdb8',o.ear);
 if(o.inner)s=s.replaceAll('#f7b3ab',o.inner);
 if(o.hat)s=s.replace('</g><path d="M-24-76',o.hat+'</g><path d="M-24-76');
 return s.replaceAll('#5b9bd0',c)};
const mount=`<path d="M0 430L260 250L470 370L760 210L1040 380L1330 240L1600 380L1920 260V640H0Z" fill="#a9cdc9" stroke="#a9cdc9" stroke-width="20" stroke-linejoin="round"/>`;
const brook=`<path d="M1130 418Q1010 450 1110 490Q1260 530 1090 570Q930 606 1030 670H1400Q1330 610 1390 570Q1480 520 1300 486Q1190 456 1200 418Z" fill="#7cc7e0"/>`;
const rainbow=['#f28b82','#fbbc62','#fde293','#a8dab5','#8ab4f8','#c5a3f0'].map((c,i)=>`<path d="M${560+i*20} 470A${400-i*20} ${360-i*20} 0 0 1 ${1360-i*20} 470" fill="none" stroke="${c}" stroke-width="21" opacity=".8"/>`).join('');
const fruit=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">${[[-50,-120],[-14,-176],[34,-150],[58,-104],[0,-116]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="13" fill="#ef5b4c"/><circle cx="${a-4}" cy="${b-4}" r="4" fill="#ffb3a7"/>`).join('')}</g>`;
// r = readings finished today; the pasture gains something with each one
const back=r=>`${sky('#bfe8f5','#fff3da')}${r>4?rainbow:''}${mount}${hills('#cfe9a6','#a9d98c','#83c674')}${brook}${r>1?tree(690,560,1.15,'#62b36a')+tree(1290,540,1,'#f6b3bd')+tree(330,580,1.4,'#7fc583')+tree(1640,580,1.4,'#62b36a')+tree(480,520,.8,'#f6b3bd'):tree(330,580,1.4,'#7fc583')+tree(1640,580,1.4,'#62b36a')}${r>2?fruit(690,560,1.15)+fruit(1640,580,1.4)+bush(1330,612,.9,'#79bf74','#ffd45e')+bush(600,618,.8):''}`;
const front=(r,t,c,n)=>`${sun(1190,120,54,t)}${cloud(((t*9)%2300)-190,130,.95)}${cloud(((t*7+1150)%2300)-190,170,.75)}${r>0?`<g transform="translate(0 -14)">${flowers(t)}</g>`:''}${grass(t)}${r>3?deer(1190,622,.72,t,{f:-1})+lamb(790,628,.66,t+3,0,'joy')+lamb(1110,640,.56,t+7,0,''):''}${r>2?fly(740,330,t,'#f7a6c0')+fly(1120,300,t,'#ffd45e')+fly(1230,380,t,'#b58be0'):''}${dye(lamb(950,642,1.35,t,0,r>0?'joy':''),c,n)}${r>4?[...Array(8)].map((_,i)=>{const q=(t*.14+i/8)%1;return heart(700+(i*137%520)+14*sin(t+i),420-q*330,.45,sin(Math.PI*q)*.9)}).join(''):''}`;
const g=(s,x=60,y=112,k=.6)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`, leaf=(x,y,a,c='#6bb35f',l=16)=>`<ellipse cx="${x}" cy="${y}" rx="${l}" ry="${l*.45}" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`;
const sticker={
lamb:g(lamb(0,0,1,1,0,'joy').replace(/opacity=\S+/g,m=>m),60,112,.54),
dove:`<g transform="translate(58 72) scale(.44)"><path d="M-20-6C-50-120 20-150 50-130C40-60 30-20 24 0Z" fill="#dfe9f0"/><path d="M-120 16L-60-6Q-10-40 40-28Q66-56 92-38L112-30L92-22Q84 30 20 34Q-40 38-70 20L-126 40Z" fill="#fff" stroke="#c9d8e3" stroke-width="4"/><path d="M-6-4C-60-100-20-150 0-146C24-80 36-30 30 0Z" fill="#fff" stroke="#c9d8e3" stroke-width="4"/><circle cx="82" cy="-34" r="6" fill="#3b3b3b"/><path d="M96-34l22 6l-22 6Z" fill="#f5a623"/><path d="M116-26Q134-8 150-10" stroke="#5a8f4a" stroke-width="6" fill="none"/>${leaf(132,-24,-20,'#79b65c')}${leaf(136,4,30,'#79b65c')}</g>`,
deer:g(deer(0,0,1,1),50,110,.4),
grape:`<path d="M60 14V34" stroke="#8a5a3b" stroke-width="6" stroke-linecap="round"/><path d="M60 30Q30 6 18 30Q24 50 60 34Z" fill="#6bb35f"/><path d="M62 30Q92 8 102 30Q96 48 62 34Z" fill="#7fc583"/>${[[36,48],[56,46],[76,48],[90,54],[28,60],[46,64],[66,64],[82,70],[38,80],[56,82],[74,84],[48,96],[64,98],[56,110]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="11" fill="#8d63b8"/><circle cx="${x-4}" cy="${y-4}" r="3" fill="#cbb0e6"/>`).join('')}`,
lily:`<path d="M60 64Q56 92 60 114" stroke="#5f9a4e" stroke-width="6" fill="none" stroke-linecap="round"/>${leaf(40,98,28,'#6bb35f',22)}${leaf(80,94,-30,'#6bb35f',22)}${[-64,-32,0,32,64].map(a=>`<path d="M60 72Q38 44 60 12Q82 44 60 72Z" fill="#fff" stroke="#e7cfe0" stroke-width="3" transform="rotate(${a} 60 72)"/>`).join('')}${[-14,0,14].map(a=>`<path d="M60 70V40" stroke="#f0a92b" stroke-width="3" transform="rotate(${a} 60 70)"/><circle cx="60" cy="38" r="4" fill="#e8890c" transform="rotate(${a} 60 70)"/>`).join('')}`,
pome:`<path d="M46 28L42 8L54 18L60 6L67 18L79 8L74 28Z" fill="#c23b3b"/><circle cx="60" cy="68" r="43" fill="#e0524c"/><path d="M50 40Q88 40 90 74Q76 100 52 90Q36 62 50 40Z" fill="#ffe3c9"/>${[[58,52],[70,52],[56,64],[68,64],[80,64],[58,76],[70,76],[82,76],[62,87],[74,87]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.5" fill="#d92f4b"/>`).join('')}`,
wheat:[-24,0,24].map(a=>`<g transform="rotate(${a} 60 112)"><path d="M60 114V34" stroke="#c98a2b" stroke-width="4"/>${[30,42,54,66].map(y=>leaf(52,y,55,'#f0b73a',10)+leaf(68,y,-55,'#e5a52a',10)).join('')}${leaf(60,20,90,'#f0b73a',10)}</g>`).join('')+'<path d="M46 92H74" stroke="#ef6f60" stroke-width="9" stroke-linecap="round"/>',
rainbow:`<g transform="translate(0 6)">${['#f28b82','#fbbc62','#fde293','#8fcf9f','#8ab4f8','#c5a3f0'].map((c,i)=>`<path d="M${12+i*7} 84A${48-i*7} ${48-i*7} 0 0 1 ${108-i*7} 84" fill="none" stroke="${c}" stroke-width="7.500"/>`).join('')}${[[24,88],[96,88]].map(([x,y])=>`<circle cx="${x-10}" cy="${y}" r="12" fill="#fff"/><circle cx="${x+10}" cy="${y}" r="12" fill="#fff"/><circle cx="${x}" cy="${y-8}" r="13" fill="#fff"/>`).join('')}</g>`,
fish:`<path d="M30 60L6 38V84Z" fill="#f08a3c"/><path d="M22 60Q56 20 108 60Q56 100 22 60Z" fill="#ffab5c"/><path d="M56 34Q66 16 82 30L74 40Z" fill="#f08a3c"/><path d="M52 46q10 14 0 28M66 44q10 16 0 32" stroke="#f08a3c" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="90" cy="54" r="5" fill="#46352b"/><path d="M92 68q6 0 9-4" stroke="#46352b" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="104" cy="28" r="6" fill="#bfe8f5"/><circle cx="112" cy="14" r="4" fill="#bfe8f5"/>`,
star:`<circle cx="60" cy="60" r="54" fill="#2f3f86"/><circle cx="24" cy="38" r="3" fill="#fff6d0"/><circle cx="92" cy="28" r="3" fill="#fff6d0"/><circle cx="96" cy="84" r="4" fill="#fff6d0"/><circle cx="28" cy="86" r="3" fill="#fff6d0"/><path d="M60 22l11 23 26 4-19 18 5 26-23-13-23 13 5-26-19-18 26-4Z" fill="#ffdf6b" stroke="#ffdf6b" stroke-width="6" stroke-linejoin="round"/>`,
boat:`<path d="M60 14V80" stroke="#8a5a3b" stroke-width="5"/><path d="M65 18Q104 42 100 74H65Z" fill="#fff" stroke="#e3dccb" stroke-width="3"/><path d="M55 26Q26 48 28 74H55Z" fill="#ffb3a7"/><path d="M12 80H108Q100 104 82 104H38Q20 104 12 80Z" fill="#c9713c"/><path d="M4 106q14-9 28 0t28 0t28 0t28 0" fill="none" stroke="#5aa3c6" stroke-width="7" stroke-linecap="round"/>`,
ant:`<ellipse cx="60" cy="108" rx="50" ry="8" fill="#a9dc98"/><path d="M44 78L30 104M58 80L56 106M72 78L84 104" stroke="#5a3a2a" stroke-width="5" stroke-linecap="round"/><ellipse cx="30" cy="68" rx="23" ry="17" fill="#8a4b32"/><circle cx="58" cy="70" r="13" fill="#9c583c"/><circle cx="82" cy="60" r="18" fill="#8a4b32"/><path d="M80 44Q78 28 68 26M90 44Q96 30 106 32" stroke="#5a3a2a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="88" cy="57" r="4" fill="#fff"/><circle cx="89" cy="57" r="2.500" fill="#2b1a12"/><path d="M84 68q6 4 10-1" stroke="#2b1a12" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M40 40Q52 18 66 38Q54 50 40 40Z" fill="#f0b73a"/>`,
honey:`<path d="M26 40H94Q108 70 92 108H28Q12 70 26 40Z" fill="#f5a623"/><path d="M26 40H94Q100 52 99 62Q88 74 78 62Q68 50 60 64Q50 80 40 62Q32 52 21 60Q21 50 26 40Z" fill="#ffd45e"/><rect x="20" y="26" width="80" height="18" rx="9" fill="#c98a4b"/><path d="M60 82l12 7v13l-12 6-12-6V89Z" fill="#fff3c4"/>`};
const apple=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 14C10 6 4 18 6 28C8 40 18 46 24 42C30 46 40 40 42 28C44 18 38 6 24 14Z" fill="#ef5b4c"/><path d="M24 14Q24 6 30 3" stroke="#8a5a3b" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M27 10Q36 2 42 8Q36 16 27 10Z" fill="#6bb35f"/><path d="M12 22Q13 17 17 16" stroke="#ffc4bb" stroke-width="3.500" fill="none" stroke-linecap="round"/></svg>`;
const chest=`<svg viewBox="0 0 240 220" width="100%" height="100%" aria-hidden="true"><ellipse cx="120" cy="204" rx="100" ry="12" fill="#d99a1f"/><path d="M24 104Q24 30 120 30Q216 30 216 104Z" fill="#c98a4b"/><path d="M54 100Q52 48 72 40M186 100Q188 48 168 40" stroke="#ffd45e" stroke-width="14" fill="none"/><rect x="24" y="104" width="192" height="98" rx="12" fill="#a8663a"/><path d="M56 104V202M184 104V202" stroke="#ffd45e" stroke-width="14"/><rect x="18" y="94" width="204" height="20" rx="9" fill="#8a4f2a"/><rect x="96" y="84" width="48" height="56" rx="12" fill="#ffd45e"/><circle cx="120" cy="106" r="8" fill="#8a4f2a"/><path d="M120 108V126" stroke="#8a4f2a" stroke-width="8" stroke-linecap="round"/></svg>`;
return {dye,back,front,lamb:(x,y,k,t,m,c,n)=>dye(lamb(x,y,k,t,0,m),c,n),sticker,apple,chest};
})();''')
open('art.js','w').write('\n'.join(art))
BRK=['詩篇第~一百一十九篇','我比我~所有的師傅','九十三節~到九十八節','九十九節~到一百零五節','求你將~明辨和知識','你對僕人~所說的話','在你的律例上~完全','因我仰望~你的話','勝過千萬的~金銀','七十一節~到七十五節','七十六節~到八十節','八十七節~到九十二節','八十一到~八十六節','我若不是以~你的律法為樂','萬物照你的典章~存到今日'] # where a long line may turn on a narrow screen
def split(l):
    s=''.join(c['c'] for c in l)
    for k in BRK:
        if k.replace('~','')==s: i=k.index('~');return [l[:i],l[i:]]
    assert len(s)<=7,('add a break for',s);return [l]
def book(f,id,a,film,sound):
    d=json.load(open('../vid/s1/%s.json'%f));V=[]
    for n in sorted({p['v'] for p in d['pages'] if p.get('v')}):
        ls=[l for p in d['pages'] if p['v']==n for l in p['lines']]
        V.append(dict(n=n,s=round(ls[0][0]['s']-.15,2),e=round(ls[-1][-1]['e']+.25,2),lines=[[x for c in l for x in ([[c['c'],c['z']]]+([[c['p'],'']] if 'p' in c else []))] for l in ls],t=[[round(l[0]['s']-.08,2),round(l[-1]['e']+.14,2)] for l in ls]))
    # what the full-screen reading shows: pages of phrases, each character with its start and end
    def one(l):
        out=[]
        for q in split(l):
            cs=[]
            for c in q: cs+=[[c['c'],c['z'],round(c['s'],2),round(c['e'],2)]]+([[c['p'],'']] if 'p' in c else [])
            out.append(cs)
        return out
    show=[[0,[one(d['title']),one(d['title2'])]]]+[[p['v'],[one(l) for l in p['lines']]] for p in d['pages']]
    return dict(show=show,TL=d['TL'],hops=d['hops'],id=id,name='詩篇一百一十九篇',film=film,sound=sound,end=round(V[-1]['e']+.1,2),verses=V)
BS=[book('d11','ps119-66',66,'','ps119-66.mp3'),book('d9','ps119-71',71,'psalm119.mp4','psalm119.mp3'),book('d10','ps119-76',76,'ps119-76.mp4','ps119-76.mp3'),book('d13','ps119-81',81,'','ps119-81.mp3'),book('d12','ps119-87',87,'','ps119-87.mp3'),book('d14','ps119-93',93,'','ps119-93.mp3'),book('d15','ps119-99',99,'','ps119-99.mp3')]
T={v['n']:''.join(x[0] for l in v['lines'] for x in l) for B in BS for v in B['verses']};B=BS[0]
TASKS=[['第一遍，跟著小羊聽和唸','草原開花了！'],['第二遍，大聲唸出來','草原長出新的樹！'],['第三遍，小小聲唸','樹上結果子，蝴蝶也來了！'],['第四遍，站起來唸','小鹿和朋友來找你了！'],['第五遍，唸給家人聽','天上出現彩虹了！']]
Q=[(72,'你口中的律法，勝過千萬的什麼？',['金銀','玩具','糖果']),(73,'「你的手造作我」，是誰的手？',['神的手','國王的手','小羊的手']),(74,'敬畏神的人看見我，就怎麼樣？',['喜樂','生氣','害怕']),
(71,'我受苦，為要使我學習什麼？',['神的律例','游泳','畫畫']),(73,'求神賜我什麼，可以學習誡命？',['悟性','金銀','新衣服']),(75,'神的判語是怎麼樣的？',['公義的','隨便的','不清楚的']),
(74,'我仰望的是什麼？',['神的話','高高的山','白白的雲']),(71,'「我受苦是與我有」什麼？',['益','水','花']),(75,'「你使我受苦，是以」什麼待我？',['信實','金銀','悟性']),
(None,'我們今天讀的是哪一卷書？',['詩篇','創世記','馬太福音']),(73,'「你的手造作我」，下一句是什麼？',['建立我','忘記我','離開我']),(72,'神口中的律法，與我有什麼？',['有益','有水','有風']),
(None,'我們讀的是詩篇第幾篇？',['一百一十九篇','二十三篇','第一篇']),(73,'有了悟性，可以學習神的什麼？',['誡命','衣服','房子']),(74,'「因我仰望」什麼？',['你的話','你的花','你的書']),
(72,'什麼比千萬的金銀更好？',['神口中的律法','很多玩具','很大的房子']),(75,'「耶和華阿，我知道你的」什麼是公義的？',['判語','金銀','衣服']),(71,'受苦的時候，我可以學習什麼？',['你的律例','你的金銀','你的房子'])]
Q2=[(76,'神以什麼安慰我？',['慈愛','金銀','糖果']),(77,'「願你的」什麼臨到我，使我存活？',['憐恤','雨水','玩具']),(78,'「但我要默想你的」什麼？',['訓辭','金銀','花園']),
(79,'「願敬畏你的人」，下一句是什麼？',['歸向我','忘記我','離開我']),(80,'「願我的」什麼在你的律例上完全？',['心','手','衣服']),(77,'什麼是我的喜樂？',['神的律法','很多糖果','新衣服']),
(76,'「求你照著你對」誰所說的話？',['僕人','國王','小鳥']),(78,'驕傲人以什麼屈枉我？',['謊言','石頭','雨水']),(80,'我的心在神的什麼上完全？',['律例','金銀','玩具']),
(77,'神的憐恤臨到我，使我怎麼樣？',['存活','生病','害怕']),(79,'「他們就知道你的」什麼？',['法度','衣服','房子']),(78,'別人說謊的時候，我要做什麼？',['默想神的話','跟著說謊','生氣']),
(76,'「以慈愛」，下一句是什麼？',['安慰我','忘記我','離開我']),(80,'「使我不至」什麼？',['蒙羞','喜樂','唱歌']),(None,'我們讀的是詩篇第幾篇？',['一百一十九篇','二十三篇','第一篇']),
(77,'「因你的律法是我的」什麼？',['喜樂','玩具','房子']),(79,'什麼人歸向我？',['敬畏神的人','驕傲的人','說謊的人']),(78,'「願驕傲人」怎麼樣？',['蒙羞','喜樂','唱歌'])]
Q3=[(87,'「但我沒有離棄」什麼？',['你的訓辭','你的玩具','你的房子']),(88,'「求你照你的」什麼，將我救活？',['慈愛','金銀','衣服']),(89,'神的話立定在哪裡？',['天','海裡','山洞']),
(90,'神的信實存到多久？',['萬代','一天','一個禮拜']),(91,'萬物都是神的什麼？',['僕役','玩具','房子']),(92,'「我若不是以你的律法為」什麼？',['樂','苦','水']),
(88,'「我就遵守你口中的」什麼？',['法度','糖果','歌聲']),(89,'「你的話立定在天」，下一句是什麼？',['直到永遠','直到明天','直到下雨']),(90,'是誰堅定了地？',['神','國王','小羊']),
(91,'「萬物照你的」什麼存到今日？',['典章','衣服','花園']),(87,'遇見患難的時候，我不離棄什麼？',['神的訓辭','糖果','玩具']),(None,'我們讀的是詩篇第幾篇？',['一百一十九篇','二十三篇','第一篇']),
(90,'「你的」什麼存到萬代？',['信實','金銀','衣服']),(92,'患難的時候，什麼是我的喜樂？',['神的律法','很多糖果','新衣服']),(88,'神用什麼將我救活？',['慈愛','石頭','雨水']),
(89,'什麼直到永遠？',['神的話','花的香味','下雨天']),(90,'「你堅定了地」，下一句是什麼？',['地就長存','地就下雨','地就開花']),(91,'「因為它們都是」什麼？',['你的僕役','你的玩具','你的房子'])]
Q4=[(81,'「我的魂因渴想你的」什麼？',['救恩','金銀','糖果']),(81,'「我仰望」什麼？',['你的話語','你的玩具','你的房子']),(82,'「我說，你幾時纔」怎麼樣？',['安慰我','忘記我','離開我']),
(83,'我好像煙薰的什麼？',['皮袋','衣服','房子']),(83,'「但我不忘記」什麼？',['你的律例','你的玩具','你的糖果']),(84,'「你僕人的」什麼有多少？',['日子','玩具','衣服']),
(85,'誰為我掘了坑？',['驕傲人','小羊','老師']),(86,'「你的誡命盡都」什麼？',['信實','害怕','下雨']),(86,'他們逼迫我的時候，我求神做什麼？',['幫助我','忘記我','離開我']),
(82,'「我的眼因盼望」什麼？',['你的話語','你的花園','你的玩具']),(81,'我的魂渴想什麼？',['神的救恩','很多糖果','新衣服']),(None,'我們讀的是詩篇第幾篇？',['一百一十九篇','二十三篇','第一篇']),
(85,'驕傲人不依從什麼？',['神的律法','小羊的話','小鳥的話']),(84,'神會向逼迫我的人施行什麼？',['公理','玩具','雨水']),(86,'「求你」，下一句是什麼？',['幫助我','忘記我','離開我']),
(83,'難過的時候，我不忘記什麼？',['神的律例','糖果','玩具']),(82,'誰能安慰我？',['神','驕傲人','石頭']),(86,'什麼盡都信實？',['神的誡命','驕傲人的話','雨水'])]
qz=lambda Q:[dict(q=q,a=a,v=T[v] if v else '詩篇第一百一十九篇') for v,q,a in Q]
Q0=[(66,'「求你將明辨和」什麼教訓我？',['知識','金銀','玩具']),(67,'我受苦以先，怎麼樣了？',['走迷了路','睡著了','去玩水']),(68,'「你本為善，所行的也」什麼？',['善','大','遠']),
(69,'誰編造謊言攻擊我？',['驕傲人','小羊','老師']),(70,'「我卻以你的律法為」什麼？',['樂','苦','水']),(66,'我相信神的什麼？',['誡命','金銀','衣服']),
(67,'現在我遵守什麼？',['神的話','驕傲人的話','小鳥的話']),(68,'「求你將你的律例」，下一句是什麼？',['教訓我','忘記我','離開我']),(69,'我要怎麼守神的訓辭？',['全心','隨便','生氣']),
(70,'他們的心遲鈍，像蒙了什麼？',['脂油','白雪','花瓣']),(67,'走迷了路以後，我要做什麼？',['遵守神的話','一直生氣','躲起來']),(None,'我們讀的是詩篇第幾篇？',['一百一十九篇','二十三篇','第一篇']),
(66,'「因我」什麼你的誡命？',['相信','忘記','害怕']),(68,'誰是善的，所行的也善？',['神','國王','驕傲人']),(69,'「我卻要全心守你的」什麼？',['訓辭','玩具','房子']),
(70,'什麼是我的喜樂？',['神的律法','很多糖果','新衣服']),(69,'別人說謊攻擊我，我要做什麼？',['守神的話','跟著說謊','打人']),(66,'求神教訓我什麼？',['明辨和知識','游泳','畫畫'])]
Q5=[(93,'「我永不忘記你的」什麼？',['訓辭','玩具','衣服']),(94,'「我是屬」誰的？',['神的','國王的','小鳥的']),(95,'惡人等待我的時候，我要做什麼？',['揣摩神的法度','一直生氣','跟著做壞事']),
(96,'什麼極其寬廣？',['神的誡命','我的房間','小小的花園']),(97,'「我何等愛你的」什麼？',['律法','糖果','玩具']),(98,'神的誡命使我比仇敵有什麼？',['智慧','金銀','衣服']),
(93,'「因你用這訓辭」，下一句是什麼？',['將我救活','將我忘記','將我趕走']),(94,'「我是屬你的」，下一句是什麼？',['求你救我','求你忘記我','求你離開我']),(97,'「終日不住的」做什麼？',['默想','睡覺','玩耍']),
(96,'「我看一切圓滿的事都有」什麼？',['盡頭','翅膀','顏色']),(98,'「因這些誡命」，下一句是什麼？',['常與我同在','常常不見','離開了我']),(None,'我們讀的是詩篇第幾篇？',['一百一十九篇','二十三篇','第一篇']),
(94,'「因我尋求了你的」什麼？',['訓辭','金銀','花朵']),(95,'「我卻要揣摩你的」什麼？',['法度','房子','畫畫']),(97,'我可以默想神的話多久？',['一整天','一下下','都不要想']),
(93,'神用什麼將我救活？',['祂的訓辭','很多糖果','新衣服']),(96,'「惟有你的誡命」怎麼樣？',['極其寬廣','非常小','很快不見']),(98,'什麼常與我同在？',['神的誡命','仇敵','驕傲人'])]
Q6=[(99,'「因我默想你的」什麼？',['法度','玩具','衣服']),(100,'「因我守了你的」什麼？',['訓辭','糖果','房子']),(101,'我禁止我的腳走什麼路？',['邪路','回家的路','上學的路']),
(102,'「我沒有偏離你的」什麼？',['典章','花園','玩具']),(103,'神的話比什麼更甜？',['蜜','水','石頭']),(105,'「你的話是我腳前的」什麼？',['燈','花','水']),
(105,'「是我路上的」什麼？',['光','車子','石頭']),(104,'「我藉著你的訓辭」，下一句是什麼？',['得以明白','得以忘記','得以睡覺']),(102,'「因為你」做了什麼？',['教訓了我','忘記了我','離開了我']),
(101,'「為要遵守」什麼？',['你的話','你的花','你的歌']),(99,'「我比我所有的師傅更」什麼？',['通達','生氣','害怕']),(None,'我們讀的是詩篇第幾篇？',['一百一十九篇','二十三篇','第一篇']),
(103,'「你的言語在我上膛何等」什麼？',['甘美','苦澀','冰冷']),(105,'走在黑黑的路上，什麼能照亮我？',['神的話','驕傲人的話','虛假的話']),(104,'「所以我恨一切」什麼的行徑？',['虛假','善良','誠實']),
(100,'「我比年老的更」什麼？',['明白','生氣','害怕']),(101,'我的腳要走哪一條路？',['神的話帶領的路','邪路','走迷了的路']),(103,'「在我口中」，下一句是什麼？',['比蜜更甜','比水更冷','比花更香'])]
QS={'ps119-66':qz(Q0),'ps119-71':qz(Q),'ps119-76':qz(Q2),'ps119-81':qz(Q4),'ps119-87':qz(Q3),'ps119-93':qz(Q5),'ps119-99':qz(Q6)};QZ=[x for v in QS.values() for x in v]
ST=[('lamb','小羊','詩篇 23 篇'),('dove','鴿子','創世記 8 章'),('grape','葡萄','約翰福音 15 章'),('deer','小鹿','詩篇 42 篇'),('rainbow','彩虹','創世記 9 章'),('lily','百合花','馬太福音 6 章'),('fish','魚','約翰福音 21 章'),('wheat','麥子','路得記 2 章'),('star','星星','馬太福音 2 章'),('pome','石榴','申命記 8 章'),('boat','小船','馬可福音 4 章'),('honey','蜂蜜','詩篇 19 篇'),('ant','螞蟻','箴言 6 章')]
app=open('app.js').read()
S=[s for s in re.findall(r"'([^'\n]*)'",app) if re.search('[\u4e00-\u9fff]',s) and not re.search(r'[<>${}]',s) and s not in('日一二三四五六','一二三四五六日')]
S+=[re.sub('五(?=節|隻)',k,s) for s in S for k in '六七八' if re.search('五(節|隻)',s)] # weeks have five to eight verses
SONGS=json.load(open('songs.json'))
S+=[s[k] for s in SONGS for k in('name','first')]+[B['name']]+[x for t in TASKS for x in t]+[x for q in QZ for x in [q['q'],q['v']]+q['a']]+[s[1] for s in ST]
OV={'賜':'ㄙˋ','藉':'ㄐㄧㄝˋ','擊':'ㄐㄧˊ','呢':'˙ㄋㄜ','哦':'ㄛ','的':'˙ㄉㄜ','們':'˙ㄇㄣ','了':'˙ㄌㄜ','著':'˙ㄓㄜ','什':'ㄕㄣˊ','麼':'˙ㄇㄜ','和':'ㄏㄜˊ','一':'ㄧ','不':'ㄅㄨˋ','與':'ㄩˇ','阿':'ㄚ','為':'ㄨㄟˋ','樂':'ㄌㄜˋ','得':'ㄉㄜˊ','更':'ㄍㄥˋ','還':'ㄏㄞˊ','應':'ㄧㄥˋ','使':'ㄕˇ','處':'ㄔㄨˋ','哪':'ㄋㄚˇ','幾':'ㄐㄧˇ','誰':'ㄕㄟˊ','喔':'ㄛ','待':'ㄉㄞˋ','長':'ㄓㄤˇ','都':'ㄉㄡ','簿':'ㄅㄨˋ','似':'ㄙˋ','吧':'˙ㄅㄚ','葡':'ㄆㄨˊ','萄':'ㄊㄠˊ','馬':'ㄇㄚˇ','螞':'ㄇㄚˇ','耶':'ㄧㄝ','蜂':'ㄈㄥ','行':'ㄒㄧㄥˊ','看':'ㄎㄢˋ','結':'ㄐㄧㄝ','放':'ㄈㄤˋ','便':'ㄅㄧㄢˋ','紀':'ㄐㄧˋ','句':'ㄐㄩˋ','氣':'ㄑㄧˋ','白':'ㄅㄞˊ','喜':'ㄒㄧˇ','蝴':'ㄏㄨˊ','蝶':'ㄉㄧㄝˊ','朵':'ㄉㄨㄛˇ','角':'ㄐㄧㄠˇ','帽':'ㄇㄠˋ','隻':'ㄓ','換':'ㄏㄨㄢˋ','選':'ㄒㄩㄢˇ','茶':'ㄔㄚˊ','奶':'ㄋㄞˇ','晚':'ㄨㄢˇ','勇':'ㄩㄥˇ','背':'ㄅㄟˋ','遮':'ㄓㄜ','藏':'ㄘㄤˊ','鐺':'ㄉㄤ','鈴':'ㄌㄧㄥˊ','頭':'ㄊㄡˊ','拜':'ㄅㄞˋ','間':'ㄐㄧㄢ'}
OV.update({'識':'ㄕˋ','纔':'ㄘㄞˊ','煙':'ㄧㄢ','薰':'ㄒㄩㄣ','掘':'ㄐㄩㄝˊ','迫':'ㄆㄛˋ','逼':'ㄅㄧ','坑':'ㄎㄥ','子':'˙ㄗ','僕':'ㄆㄨˊ','憐':'ㄌㄧㄢˊ','恤':'ㄒㄩˋ','臨':'ㄌㄧㄣˊ','枉':'ㄨㄤˇ','屈':'ㄑㄩ','蒙':'ㄇㄥˊ','訓':'ㄒㄩㄣˋ','辭':'ㄘˊ','至':'ㄓˋ','度':'ㄉㄨˋ','說':'ㄕㄨㄛ','謊':'ㄏㄨㄤˇ','驕':'ㄐㄧㄠ','別':'ㄅㄧㄝˊ','要':'ㄧㄠˋ'})
FIX=[('睡覺',1,'ㄐㄧㄠˋ'),('睡著',1,'ㄓㄠˊ'),('患難',1,'ㄋㄢˋ'),('盡都',0,'ㄐㄧㄣˋ'),('法為',1,'ㄨㄟˊ'),('本為',1,'ㄨㄟˊ'),('調和',0,'ㄊㄧㄠˊ'),('果子',1,'˙ㄗ'),('麥子',1,'˙ㄗ'),('鴿子',1,'˙ㄗ'),('房子',1,'˙ㄗ'),('衣服',1,'˙ㄈㄨ'),('名字',1,'˙ㄗ'),('時候',1,'˙ㄏㄡ'),('朋友',1,'˙ㄧㄡ'),('星星',1,'˙ㄒㄧㄥ'),('怎麼',1,'˙ㄇㄜ')]
PU='，。；：、？！「」 '
def zz(s):
    m=re.search(r'\d+',s) # numbers stay as numbers
    if m: return (zz(s[:m.start()]) if m.start() else [])+[[m[0],'']]+(zz(s[m.end():]) if s[m.end():] else [])
    p=re.sub('[%s]'%PU,'',s); z=[OV.get(c,q[0]) for c,q in zip(p,pinyin(p,style=Style.BOPOMOFO))]; assert len(z)==len(p),(s,z)
    for ph,i,v in FIX:
        for m in re.finditer(ph,p): z[m.start()+i]=v
    it=iter(z); return [[c,''] if c in PU else [c,next(it)] for c in s]
ZH={s:zz(s) for s in dict.fromkeys(S)}
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
open('data.js','w').write('// The passage, the daily tasks, the question bank (a[0] is the right answer) and the stickers.\nconst BOOKS='+J(BS)+';\n// the hymns, this month first; each character: [text, zhuyin, second in the sung file, second in the piano file]\nconst SONGS='+J(SONGS)+';\nconst TASKS='+J(TASKS)+';\nconst QUIZZES={\n'+',\n'.join(J(k)+':[\n'+',\n'.join(map(J,v))+'\n]' for k,v in QS.items())+'\n};\nconst STICKERS='+J([dict(id=a,name=b,ref=c) for a,b,c in ST])+';\n// text -> [character, zhuyin]\nconst ZH={\n'+',\n'.join(J(k)+':'+J(v) for k,v in ZH.items())+'\n};\n')
m={}
for v in ZH.values():
    for c,z in v:
        if z: m.setdefault(c,[]); (z in m[c]) or m[c].append(z)
print(' '.join(c+'/'.join(z) for c,z in sorted(m.items())))
shutil.copy('src.html','index.html')
txt=set(open('src.html').read()+app+open('data.js').read()+''.join(c for c in map(chr,range(32,127)))+'ˊˇˋ˙ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄧㄨㄩㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦ')
names='小大安恩心宇晴子妤涵芯婷軒哲瑋翔傑凱文明華美玲芳雅慧欣怡君佳宜家豪志偉俊賢建國英雄光榮平和樂喜悅愛寶貝弟妹哥姐姊真善信望主得永生天地山水雨雪星月日花草木林森樺樹葉果米粒豆糖甜圓亮晨曦昕妍可朵彤筠蓁語詩詠歌頌讚謙遜忠誠仁義約書亞撒母耳但以理路加提摩太彼保羅雅各翰拿單彌迦馬利亞撒拉利百加結底波喬希承佑睿彥廷柏毅品澤浩辰奕丞宥勳祐儒謹瑞祥福'
open('g.txt','w').write(''.join(txt)+names)
subprocess.run(['pyftsubset','../vid/iansui.ttf','--text-file=g.txt','--flavor=woff2','--output-file=kai.woff2'],check=True)

# --- one macaron palette: every drawing colour is moved into six soft families; the lamb's own colours and dark lines stay ---
import re,colorsys
KEEP={'e8c39a','cda071','fbe6d0','d9ab7e','fdeee6','ffe6dc','f9cfc8','fff3f5','f3cdd6','efc7a6','fffdf8','eadfd2','fbe3d2','f3cdb8','f7b3ab','5a4a55','5b9bd0','ff9d94','6d5a62','5d4b53','a07a84'}
# mountains lavender, brook clear blue, three candy greens, a sunny sun
FIX={'26336e':'#8fa0dc','4a4a8f':'#b9aee6','a9cdc9':'#cfc3ec','7cc7e0':'#8fd0f2','cfe9a6':'#d3f0bd','a9d98c':'#b4e6b0','83c674':'#9bdcaa','bfe8f5':'#c4e8fa','fff3da':'#fff1d6'}
def mac(m):
    x=m.group(1).lower()
    if x in KEEP: return '#'+x
    h,l,s=colorsys.rgb_to_hls(*[int(x[i:i+2],16)/255 for i in(0,2,4)]);h*=360
    if x in FIX: return FIX[x]
    if l<.24 or l>.955 or s<.08: return '#'+x
    if 12<=h<48 and l<.56 and s<.62: h,s,l=24,.32,.60+.22*l           # wood: soft cocoa
    else:
        fam=(349,.86) if h<16 or h>=325 else (44,.96) if h<66 else (140,.50) if h<168 else (203,.74) if h<238 else (264,.66)
        h=fam[0];s=fam[1];l=.58+.33*l
    return '#%02x%02x%02x'%tuple(round(255*v) for v in colorsys.hls_to_rgb(h/360,min(l,.95),s))
# the scenes of the reading, drawn live: the helpers and only the scenes that some passage uses
lines=h[:h.index('let TL=[]')].split('\n');sc={};hp=[];cur=None;mode=0
for l in lines:
    if re.match(r'(const SC=\{|Object\.assign\(SC,\{)',l): mode=1;continue
    if mode and re.match(r'\s*\}\)?;',l): mode=0;continue
    if mode:
        m=re.match(r'(\w+)\(t,p\)\{',l)
        if m: cur=m[1];sc[cur]=[]
        sc[cur].append(l)
    elif re.match(r'const (?!C=|tone|SC)\w+=',l): hp.append([l]);cur=None
    elif hp and l[:1]==' ': hp[-1].append(l)
use=list(dict.fromkeys([x[0] for B in BS for x in B['TL']]+[x[0] for s in SONGS for x in s.get('film',[])]+['night']))
hp='\n'.join('\n'.join(x) for x in hp);assert hp.count('const lamb=')==1;hp=hp.replace('const lamb=','const lamb0=')
open('scenes.js','w').write('''// Scenes of the reading, the same drawings as in the videos (made by build.py from vid/ep2.html).
const FILM=(()=>{
const C=(x,a,b)=>Math.min(1,Math.max(0,(x-a)/(b-a))),E=x=>x*x*(3-2*x),sin=Math.sin;let D={pages:[],title:[],hops:[]},best;
// the biggest lamb of a scene is the child's own, and the picture follows it
const lamb=(x,y,k,...a)=>{const s=lamb0(x,y,k,...a);if(!best||k>best.k)best={x,k,s};return s};
'''+hp+'\nconst SC={\n'+'\n'.join('\n'.join(sc[n]).rstrip().rstrip(',')+',' for n in use)+'''\n};
return {cast:d=>{D=d},draw:(n,t,p,c,look)=>{best=null;let s=SC[n](t,p);if(best)s=s.replace(best.s,()=>ART.dye(best.s,c,look));
 // the sky and the ground go on past the frame
 return {x:best?best.x:960,svg:s.replace(/<rect width=1920 height=1080/g,'<rect y=-3000 width=1920 height=6000').replace(/V1080H0Z/g,'V3000H0Z')}}};
})();''')
t=open('scenes.js').read();open('scenes.js','w').write(re.sub(r'#([0-9a-fA-F]{6})\b',mac,t))
t=open('art.js').read();open('art.js','w').write(re.sub(r'#([0-9a-fA-F]{6})\b',mac,t))
