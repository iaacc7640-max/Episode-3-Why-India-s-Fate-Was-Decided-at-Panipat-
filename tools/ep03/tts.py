import json, re, sys, numpy as np, soundfile as sf, os
from kokoro_onnx import Kokoro
T='/tmp/claude-0/tts/'
k=Kokoro(T+"kokoro-v1.0.onnx",T+"voices-v1.0.bin")
d=json.load(open('script.json')); pron=json.load(open('pron.json'))
keys=sorted([x for x in pron if not x.startswith('_')],key=len,reverse=True)
def tts_text(s):
  s=s.replace('—',',').replace('–',' to ')
  for kk in keys:
    s=re.sub(r'(?<![\w-])'+re.escape(kk)+r'(?![\w-])',pron[kk],s)
  s=s.replace('235','two hundred and thirty-five').replace('1526','fifteen twenty-six').replace('1556','fifteen fifty-six')
  s=re.sub(r'\b17(\d\d)\b',lambda m:'seventeen '+({'07':'oh seven'}.get(m.group(1),m.group(1))),s)
  s=s.replace('14 January','the fourteenth of January')
  return s
OUT='/tmp/claude-0/ep03/voice/'; os.makedirs(OUT,exist_ok=True)
SPEED=float(sys.argv[1]) if len(sys.argv)>1 else 0.97
sr=24000; t=0.12; timing={"voice":"bm_george","speed":SPEED,"beats":[],"lines":[]}
full=[]
STAR={"The Mughals knew danger","But the Marathas were on their way","On 14 January 1761, the two"}
for bi,b in enumerate(d['beats']):
  if bi>0: t+=0.55
  bstart=t; timing['beats'].append({"id":b['id'],"name":b['name'],"chip":b['chip'],"start":round(t,3)})
  for li,l in enumerate(b['lines']):
    star=any(l.startswith(s) for s in STAR)
    if star: t+=0.25
    txt=tts_text(l)
    s,_=k.create(txt,voice="bm_george",speed=SPEED,lang="en-gb")
    s=s.astype(np.float32); a=np.abs(s); th=0.01
    idx=np.where(a>th)[0]; s=s[max(0,idx[0]-240):idx[-1]+1200]
    fn=f"{b['id']}_{li:02d}.wav"; sf.write(OUT+fn,s,sr)
    dur=len(s)/sr
    timing['lines'].append({"id":f"{b['id']}_{li:02d}","beat":b['id'],"text":l,"tts":txt,"start":round(t,3),"dur":round(dur,3),"star":star,"file":fn})
    full.append((t,s)); t+=dur+ (0.9 if star else (0.15 if b['id']=='C0' else 0.32))
  timing['beats'][-1]['end']=round(t,3)
total=t+1.0; timing['total']=round(total,3)
buf=np.zeros(int(total*sr)+sr,np.float32)
for st,s in full: i=int(st*sr); buf[i:i+len(s)]+=s
sf.write('/tmp/claude-0/ep03/narration.wav',buf[:int(total*sr)],sr)
json.dump(timing,open('timing.json','w'),indent=1,ensure_ascii=False)
print('TOTAL',total); [print(b['id'],b['start'],b['end']) for b in timing['beats']]
