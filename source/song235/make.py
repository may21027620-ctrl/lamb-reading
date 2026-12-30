import json,re
from pypinyin import pinyin,Style
T=json.load(open('song235/al.json'))['both']
A="我時刻|呼喊主名，/當我往前行，";PG=["我時刻|呼喊主名，/當我往前行，","我時刻|呼喊主名，/祂使我歡騰；","雖然黑雲|籠罩天空，/遮蔽我路程，","我只要|呼喊主名，/祂必顯權能。","祂是我朋友，/最信實忠誠，","我可倚靠祂，/直走完路程。","雖然黑雲|籠罩天空，/遮蔽我路程，","我只要|呼喊主名，/祂必顯權能。"]
W=re.sub('[|/，。；]','',''.join(PG));assert len(W)==len(T)
OV=dict(zip('我祂只當行路為雖朋友',['ㄨㄛˇ','ㄊㄚ','ㄓˇ','ㄉㄤ','ㄒㄧㄥˊ','ㄌㄨˋ','ㄨㄟˊ','ㄙㄨㄟ','ㄆㄥˊ','ㄧㄡˇ']));OV['籠']='ㄌㄨㄥˇ'
Z=[OV.get(c,q[0]) for c,q in zip(W,pinyin(W,style=Style.BOPOMOFO))];s=[round(x-.08,2) for x in T];assert all(b>a for a,b in zip(s,s[1:]))
i=0;pages=[]
for pg in PG:
    L=[]
    for ln in pg.split('/'):
        R=[]
        for ph in ln.split('|'):
            cs=[]
            for c in ph:
                if c in '，。；':cs.append([c,''])
                else:cs.append([c,Z[i],s[i],s[i]]);i+=1
            R.append(cs)
        L.append(R)
    pages.append(L)
st=[p[0][0][0][2] for p in pages];B=[0]+[round(x-.5,2) for x in st[1:]]+[999]
sc=['hwalk','hglad','hdark','hshine','hfriend','hroad','hdark','hshine']
song=dict(id='s235',name='補充本詩歌235首',first='我時刻呼喊主名',sing='song235-sing.mp3',play='song235-piano.mp3',pages=pages,film=[[n,B[k],B[k+1] if k<7 else 75] for k,n in enumerate(sc)])
a=[x for x in json.load(open('app/songs.json')) if x['id']!='s235'];json.dump(a[:1]+[song]+a[1:],open('app/songs.json','w'),ensure_ascii=False)
print(' '.join(c+z for c,z in dict(zip(W,Z)).items()));print(song['film'])
