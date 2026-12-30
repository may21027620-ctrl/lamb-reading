import json,re,glob,numpy as np,soundfile as sf,sherpa_onnx,subprocess
from pypinyin import pinyin,lazy_pinyin,Style
src=open('build.py').read(); ns={}; exec(src[src.index("OV={"):src.index("SP={")],ns); OV=ns['OV']; OV.update({'阿':'ㄚ','使':'ㄕˇ','僕':'ㄆㄨˊ','臨':'ㄌㄧㄣˊ','憐':'ㄌㄧㄢˊ','恤':'ㄒㄩˋ','屈':'ㄑㄩ','枉':'ㄨㄤˇ','驕':'ㄐㄧㄠ','傲':'ㄠˋ','蒙':'ㄇㄥˊ','訓':'ㄒㄩㄣˋ','辭':'ㄘˊ','歸':'ㄍㄨㄟ','向':'ㄒㄧㄤˋ','度':'ㄉㄨˋ','說':'ㄕㄨㄛ','但':'ㄉㄢˋ','要':'ㄧㄠˋ','謊':'ㄏㄨㄤˇ','至':'ㄓˋ','辨':'ㄅㄧㄢˋ','迷':'ㄇㄧˊ','編':'ㄅㄧㄢ','攻':'ㄍㄨㄥ','擊':'ㄐㄧˊ','遲':'ㄔˊ','鈍':'ㄉㄨㄣˋ','脂':'ㄓ','油':'ㄧㄡˊ','樂':'ㄌㄜˋ','行':'ㄒㄧㄥˊ','惡':'ㄜˋ','揣':'ㄔㄨㄞˇ','摩':'ㄇㄛˊ','頭':'ㄊㄡˊ','惟':'ㄨㄟˊ','極':'ㄐㄧˊ','何':'ㄏㄜˊ','等':'ㄉㄥˇ','住':'ㄓㄨˋ','比':'ㄅㄧˇ','傅':'ㄈㄨˋ','更':'ㄍㄥˋ','腳':'ㄐㄧㄠˇ','上':'ㄕㄤˋ','膛':'ㄊㄤˊ','藉':'ㄐㄧㄝˋ','假':'ㄐㄧㄚˇ','徑':'ㄐㄧㄥˋ','得':'ㄉㄜˊ','光':'ㄍㄨㄤ','零':'ㄌㄧㄥˊ','邪':'ㄒㄧㄝˊ','活':'ㄏㄨㄛˊ','識':'ㄕˋ','魂':'ㄏㄨㄣˊ','渴':'ㄎㄜˇ','致':'ㄓˋ','衰':'ㄕㄨㄞ','竭':'ㄐㄧㄝˊ','矇':'ㄇㄥˊ','昏':'ㄏㄨㄣ','纔':'ㄘㄞˊ','薰':'ㄒㄩㄣ','煙':'ㄧㄢ','袋':'ㄉㄞˋ','逼':'ㄅㄧ','迫':'ㄆㄛˋ','施':'ㄕ','呢':'˙ㄋㄜ','依':'ㄧ','掘':'ㄐㄩㄝˊ','坑':'ㄎㄥ','盡':'ㄐㄧㄣˋ','詭':'ㄍㄨㄟˇ','詐':'ㄓㄚˋ','幫':'ㄅㄤ','助':'ㄓㄨˋ','好':'ㄏㄠˇ','想':'ㄒㄧㄤˇ','子':'ㄗˇ','少':'ㄕㄠˇ','盼':'ㄆㄢˋ','望':'ㄨㄤˋ','幾':'ㄐㄧˇ','乎':'ㄏㄨ','滅':'ㄇㄧㄝˋ','絕':'ㄐㄩㄝˊ','離':'ㄌㄧˊ','棄':'ㄑㄧˋ','長':'ㄔㄤˊ','萬':'ㄨㄢˋ','役':'ㄧˋ','難':'ㄋㄢˋ','中':'ㄓㄨㄥ','都':'ㄉㄡ','它':'ㄊㄚ','華':'ㄏㄨㄚˊ','立':'ㄌㄧˋ','定':'ㄉㄧㄥˋ','若':'ㄖㄨㄛˋ','典':'ㄉㄧㄢˇ','章':'ㄓㄤ','沒':'ㄇㄟˊ','把':'ㄅㄚˇ','從':'ㄘㄨㄥˊ','僕':'ㄆㄨˊ','教':'ㄐㄧㄠˋ','將':'ㄐㄧㄤ','相':'ㄒㄧㄤ','卻':'ㄑㄩㄝˋ','為':'ㄨㄟˋ'})
t=open('ps/p119.txt').read(); V={n:re.sub('[a-zA-Z0-9]','',re.search(r'\n119:%d\n([^\n]+)'%n,t)[1]) for n in range(99,106)}
TX=[(99, '我比我所有的師傅|更通達，/因我默想|你的法度。'), (100, '我比年老的|更明白，/因我守了|你的訓辭。'), (101, '我禁止我的腳|走一切的邪路，/為要遵守|你的話。'), (102, '我沒有偏離|你的典章，/因為你|教訓了我。'), (103, '你的言語|在我上膛|何等甘美！/在我口中|比蜜更甜！'), (104, '我藉著|你的訓辭，|得以明白；/所以我恨一切|虛假的行徑。'), (105, '你的話|是我腳前的燈，/是我路上的光。')]
for n,x in TX: assert re.sub('[|/]','',x)==V[n],(n,V[n])
T0="詩篇第一百一十九篇";T1="九十九節到一百零五節"; full=T0+T1+''.join(re.sub('[|/，。；：、？！]','',x) for _,x in TX)
z=[OV.get(c,q[0]) for c,q in zip(full,pinyin(full,style=Style.BOPOMOFO))]
d=glob.glob('../model/*/')[0];r=sherpa_onnx.OfflineRecognizer.from_sense_voice(model=d+'model.int8.onnx',tokens=d+'tokens.txt',use_itn=False,num_threads=2)
a,sr=sf.read('p99/d.wav',dtype='float32');h=160;e=10*np.log10((a[:len(a)//h*h].reshape(-1,h)**2).mean(1)+1e-12);q=e<-50;G=[];i=0
while i<len(q):
    j=i
    while j<len(q) and q[j]:j+=1
    if j-i>=20:G.append((i/100,j/100))
    i=max(j,i+1)
on=0;H=[]
for p,qq in G+[(len(a)/sr,0)]:
    if p-on>.15:
        o=max(on-.1,0);s=r.create_stream();s.accept_waveform(sr,a[int(o*sr):int((p+.1)*sr)]);r.decode_stream(s)
        k=[(x,o+u) for x,u in zip(s.result.tokens,s.result.timestamps) if re.match('[\u4e00-\u9fff]',x)]
        H+=[(x,u,k[n+1][1] if n+1<len(k) else p) for n,(x,u) in enumerate(k)]
    on=qq
import difflib
N=lambda s:re.sub(r'^(zh|ch|sh)',lambda m:m[0][0],s).replace('ng','n').replace('l','n')
A=[N(x) for x in lazy_pinyin(full)];Bq=[N(x) for x in lazy_pinyin([x[0] for x in H])]; TT=[None]*len(full)
for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,A,Bq,False).get_opcodes():
    if i2-i1==j2-j1:
        for k in range(i2-i1): TT[i1+k]=H[j1+k]
    elif i2>i1:   # characters the recogniser dropped: share the time of the previous character's span
        print('補時間',full[i1:i2],[x[0] for x in H[j1:j2]])
        lo,hi=(H[j1][1],H[j2-1][2]) if j2>j1 else (TT[i1-1][1],TT[i1-1][2]); m=i2-i1+(j2==j1); w=(hi-lo)/m
        if j2==j1: TT[i1-1]=(TT[i1-1][0],lo,lo+w); lo+=w
        for k in range(i2-i1): TT[i1+k]=(full[i1+k],lo+k*w,lo+(k+1)*w)
H=TT; assert all(H)
I=7.8; C=[dict(c=c,z=zz,s=round(x[1]+I,2),e=round(x[2]+I,2)) for c,zz,x in zip(full,z,H)]
def fx(ph,ts):   # times read off the waveform where the recogniser was unsure
    k=full.index(ph);assert len(ts)==len(ph)
    for q,(x,y) in enumerate(ts): C[k+q].update(s=x,e=y)


for k in range(1,len(C)):
    if C[k-1]['e']>C[k]['s']: C[k-1]['e']=C[k]['s']
print(' '.join(f"{c['c']}{c['z']}{c['s']:.2f}-{c['e']:.2f}" for c in C))
fx('訓辭我禁止',[(23.92,24.18),(24.18,24.52),(25.23,25.59),(25.59,25.71),(25.71,25.95)]);fx('訓辭得以',[(44.36,44.6),(44.6,45.15),(45.33,45.56),(45.56,45.83)]);fx('的行徑',[(48.78,49.0),(49.0,49.3),(49.3,49.65)])
it=iter(C); title=[next(it) for _ in T0]; title2=[next(it) for _ in T1]; pages=[]
for n,x in TX:
    for pg in x.split('/'):
        L=[]
        for ln in pg.split('|'):
            cs=[]
            for c in ln:
                if c in '，。；：、？！': cs[-1]['p']=c
                else: cs.append(next(it))
            L.append(cs)
        pages.append(dict(v=n,lines=L))
f={n:[p for p in pages if p['v']==n] for n,_ in TX}; st={n:f[n][0]['lines'][0][0]['s'] for n in f}; en={n:f[n][-1]['lines'][-1][-1]['e'] for n in f}; end=en[105]
B=[0]+[round((en[n-1]+st[n])/2,2) for n in range(100,106)]+[round(end+2.6,2),99]
TL=[[s,B[i],B[i+1]] for i,s in enumerate(['wlearn', 'wold', 'wfork', 'wstep', 'whoney', 'wclear', 'wlamp', 'pnight'])]
D0=json.load(open('data.json')); hops=[round((pages[i]['lines'][-1][-1]['e']+pages[i+1]['lines'][0][0]['s'])/2,2) for i in range(len(pages)-1)]+[round(end+.7,2)]
json.dump(dict(pages=pages,title=title,title2=title2,end=D0['end'],TL=TL,hops=hops,sub='詩篇 第一一九篇 99–105 節',tsub=''),open('s1/d15.json','w'),ensure_ascii=False)
v,s2=sf.read('p99/v2.wav');v=v if v.ndim==1 else v[:,0];p,_=sf.read('../p2.wav');p=p[:int(76.6*s2)]*10**(6.4/20)
g=lambda f:float(re.search(r'I:\s+(-[\d.]+)',subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128=framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[1])[1])
gain=-16.2-g('p99/v2.wav'); t=np.arange(len(p))/s2;S=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
p=p*(10**(-15*(S((t-5.6)/2.2)-S((t-end-.3)/3))/20))[:,None]; i=int(I*s2); assert i+len(v)<len(p); p[i:i+len(v)]+=v[:,None]*10**(gain/20)
sf.write('s1/a15.wav',p,s2,subtype='FLOAT'); print('gain',round(gain,1),'end',end,'outro',76.6-end,TL)
