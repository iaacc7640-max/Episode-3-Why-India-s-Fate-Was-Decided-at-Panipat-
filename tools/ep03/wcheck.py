import json, numpy as np, soundfile as sf, re
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
m=WhisperModel('small.en',device='cpu',compute_type='int8')
tm=json.load(open('timing.json')); res=[]
names=["Panipat","Abdali","Durrani","Sadashivrao","Bhau","Vishwasrao","Najib","Shuja","Raghunath","Hemu","Ibrahim","Lodi","Babur","Akbar","Nadir","Alamgir","Bakhshi","Rohilla","Awadh","Madhavrao","Mahadji","Shinde","Peshwa","Pune","Kabul","Plassey","Mughal","Maratha","Bairam","Khyber","Sher Shah","Haryana","Lahore","Ahir","Delhi","Indus","Punjab","Kandahar"]
for L in tm['lines']:
  a,sr=sf.read('/tmp/claude-0/ep03/voice/'+L['file']); a=resample_poly(a.astype(np.float32),16000,sr).astype(np.float32)
  h=' '.join(x.text for x in m.transcribe(a,beam_size=5)[0]).strip()
  miss=[n for n in names if n.lower() in L['text'].lower() and n.lower() not in h.lower()]
  res.append({"id":L['id'],"heard":h,"missing":miss})
  if miss: print(L['id'],miss,'|',h)
json.dump(res,open('whisper-check.json','w'),indent=1)
print([ (l['id'],l['start'],l['dur']) for l in tm['lines'] if l['beat']=='C0'])
