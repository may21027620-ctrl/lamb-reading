import json,re,os
from pypinyin import pinyin,Style
T=json.load(open('song119/al.json'))['both']
V=["主是賜|生命者，/賜我生命；","當每一次|我呼喊祂，/祂就釋放我靈。","主是賜|生命者，/住在我裡；","祂不僅是|一個名字，/乃是我的實際。"]
PG=V+V;PU='，。；：！『』';W=re.sub('[|/%s]'%PU,'',''.join(PG));assert len(W)==len(T)
if os.path.exists('song119/VOICE.wav'): # a phrase begins where the voice really begins, after a breath
    import soundfile as sf,numpy as np
    v,sr=sf.read('song119/VOICE.wav');v=v.mean(1);h=sr//50;e=10*np.log10((v[:len(v)//h*h].reshape(-1,h)**2).mean(1)+1e-9);i=0
    on=[k/50 for k in range(15,len(e)-8) if e[k]>-33 and e[k:k+8].mean()>-32 and (e[k-13:k-1]<-37).mean()>.8]
    for pg in PG:
        c=[x for x in on if T[i]-1<=x<=T[i]+.05 and (i==0 or x>T[i-1]+.3)]
        if c and abs(c[0]+.08-T[i])>.12: print(W[i:i+3],T[i],'->',c[0]);T[i]=c[0]+.08
        i+=len(re.sub('[|/%s]'%PU,'',pg))
k=[i for i,c in enumerate(W) if W[i-1:i+2]=='喊祂祂'][1];T[k]=55.86 # second time round
OV=dict(zip('我祂的賜者為個喊裡當',['ㄨㄛˇ','ㄊㄚ','˙ㄉㄜ','ㄙˋ','ㄓㄜˇ','ㄨㄟˊ','ㄍㄜˋ','ㄏㄢˇ','ㄌㄧˇ','ㄉㄤ']))
Z=[OV.get(c,q[0]) for c,q in zip(W,pinyin(W,style=Style.BOPOMOFO))];s=[round(x-.08,2) for x in T];assert all(b>a for a,b in zip(s,s[1:])),[(i,a,b) for i,(a,b) in enumerate(zip(s,s[1:])) if b<=a]
i=0;pages=[]
for pg in PG:
    L=[]
    for ln in pg.split('/'):
        R=[]
        for ph in ln.split('|'):
            cs=[]
            for c in ph:
                if c in PU:cs.append([c,''])
                else:cs.append([c,Z[i],s[i],s[i]]);i+=1
            R.append(cs)
        L.append(R)
    pages.append(L)
st=[next(c[2] for c in p[0][0] if len(c)>2) for p in pages];b=lambda k:round(st[k]-.45,2)
film=[[n,b(i) if i else 0,b(i+1) if i<7 else 79] for i,n in enumerate(['qlife','kfree','khome','kreal']*2)]
song=dict(id='s119',name='補充本詩歌119首',first='主是賜生命者',sing='song119-sing.mp3',play='song119-piano.mp3',pages=pages,film=film)
a=[x for x in json.load(open('app/songs.json')) if x['id']!='s119'];json.dump(a[:1]+[song]+a[1:],open('app/songs.json','w'),ensure_ascii=False)
print(' '.join(c+z for c,z in dict(zip(W,Z)).items()));print(film);print(st)
