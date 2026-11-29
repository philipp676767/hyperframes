# Fallback word timings without Whisper (2026-11-29, #100): when the Whisper
# model cannot be downloaded (Hugging Face blocked), run
#   node scripts/fake-words.mjs && python3 -I scripts/snap-words.py .
# It snaps the estimated words onto the speech segments of assets/voiceover.mp3
# (ffmpeg silencedetect -30 dB, 80 ms; dynamic programming, breaks preferred at
# punctuation). Accurate to roughly ±0.3 s.
import json, re, subprocess, sys
proj = sys.argv[1]
src = open(f"{proj}/assets/words.js").read()
m = re.search(r"window.HF_WORDS = (\[.*?\]);\n", src, re.S)
words = json.loads(m.group(1))
rest = src[m.end():]
log = subprocess.run(["ffmpeg","-v","info","-i",f"{proj}/assets/voiceover.mp3","-af","silencedetect=noise=-30dB:d=0.08","-f","null","-"],capture_output=True,text=True).stderr
ss=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",log)]
se=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",log)]
dur=float(re.search(r"Duration: (\d+):(\d+):([\d.]+)",log).groups()[2])
# speech intervals
segs=[]; cur=0.0
for a,b in zip(ss,se+[None]*(len(ss)-len(se))):
    if a-cur>0.05: segs.append([cur,a])
    cur=b if b is not None else dur
if cur<dur-0.05: segs.append([cur,dur])
if segs[0][0]<0.02 and segs[0][1]-segs[0][0]<0.05: segs.pop(0)
def wt(w):
    s=w["w"]
    if re.fullmatch(r"\d+",s): return 12
    return 1.5+len(s)
raw=open(f"{proj}/script.txt").read()
raw=re.sub(r"\[[^\]\n]*\]"," ",raw)
toks=[t for t in raw.split() if t not in("–",">")]
punct=[bool(re.search(r"[.,:!?]\*?$",t)) for t in toks]
assert len(toks)==len(words),(len(toks),len(words))
W=[wt(w) for w in words]; tot=sum(W)
S=sum(b-a for a,b in segs)
# DP: split words into len(segs) contiguous groups; cost = speech-rate mismatch + non-punctuation break penalty
rate=tot/S
cumw=[0]
for x in W: cumw.append(cumw[-1]+x)
K=len(segs); N=len(words); INF=1e18
D=[[INF]*(N+1) for _ in range(K+1)]; P=[[0]*(N+1) for _ in range(K+1)]
D[0][0]=0
for k in range(1,K+1):
    dk=segs[k-1][1]-segs[k-1][0]
    for j in range(k,N+1):
        pen=0 if (j==N or punct[j-1]) else 3.0
        best=INF;bi=0
        for i in range(k-1,j):
            if D[k-1][i]>=INF: continue
            w=cumw[j]-cumw[i]
            c=D[k-1][i]+((w/rate-dk)**2)/max(dk,0.3)+pen
            if c<best: best=c;bi=i
        D[k][j]=best;P[k][j]=bi
breaks=[N]
for k in range(K,0,-1): breaks.append(P[k][breaks[-1]])
breaks=breaks[::-1]
for k,(a,b) in enumerate(segs):
    i0,i1=breaks[k],breaks[k+1]
    if i1<=i0: continue
    sw=sum(W[i0:i1]); t=a
    for i in range(i0,i1):
        d=(b-a)*W[i]/sw
        words[i]["start"]=round(t,3); words[i]["end"]=round(t+d*0.92,3); t+=d
open(f"{proj}/assets/words.js","w").write("window.HF_WORDS = "+json.dumps(words,ensure_ascii=False)+";\n"+rest)
print(len(segs),"segments; last end",words[-1]["end"]); 
for k in range(len(segs)): print(round(segs[k][0],2),round(segs[k][1],2),round((cumw[breaks[k+1]]-cumw[breaks[k]])/rate,2), " ".join(w["w"] for w in words[breaks[k]:breaks[k+1]]))
