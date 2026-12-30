import json,re,os
from pypinyin import pinyin,Style
T=json.load(open('song234/al.json'))['both']
V=["『哦，|主耶穌！』/喊祂名，","使我終日|運用靈；","不斷呼喊|祂的名，","祂就來|充滿我靈。"];C=["喊：『哦，|主耶穌！』"]*3+["終日喊|主耶穌！"]
PG=V+C+V+C;PU='，。；：！『』';W=re.sub('[|/%s]'%PU,'',''.join(PG));assert len(W)==len(T)
if os.path.exists('song234/VOICE.wav'): # a phrase begins where the voice really begins, after a breath
    import soundfile as sf,numpy as np
    v,sr=sf.read('song234/VOICE.wav');v=v.mean(1);h=sr//50;e=10*np.log10((v[:len(v)//h*h].reshape(-1,h)**2).mean(1)+1e-9);i=0
    on=[k/50 for k in range(15,len(e)-8) if e[k]>-33 and e[k:k+8].mean()>-32 and (e[k-13:k-1]<-37).mean()>.8]
    for pg in PG:
        c=[x for x in on if T[i]-1<=x<=T[i]+.05 and (i==0 or x>T[i-1]+.3)]
        if c and abs(c[0]+.08-T[i])>.12: print(W[i:i+3],T[i],'->',c[0]);T[i]=c[0]+.08
        i+=len(re.sub('[|/%s]'%PU,'',pg))
T[W.index('的')]=19.04
OV=dict(zip('我祂的使哦耶穌喊',['ㄨㄛˇ','ㄊㄚ','˙ㄉㄜ','ㄕˇ','ㄛ','ㄧㄝ','ㄙㄨ','ㄏㄢˇ']))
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
film=[['jcall',0,b(1)],['jspring',b(1),b(4)],['jring',b(4),b(7)],['jday',b(7),b(8)],['jcall',b(8),b(9)],['jspring',b(9),b(12)],['jring',b(12),b(15)],['jday',b(15),83]]
song=dict(id='s234',name='補充本詩歌234首',first='哦，主耶穌！喊祂名',sing='song234-sing.mp3',play='song234-piano.mp3',pages=pages,film=film)
a=[x for x in json.load(open('app/songs.json')) if x['id']!='s234'];json.dump(a[:1]+[song]+a[1:],open('app/songs.json','w'),ensure_ascii=False)
print(' '.join(c+z for c,z in dict(zip(W,Z)).items()));print(film);print(st)
