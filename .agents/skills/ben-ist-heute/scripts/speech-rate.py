import sys, subprocess, numpy as np
def load(f, ss=0, t=None):
    cmd=["ffmpeg","-v","error","-ss",str(ss),"-i",f]+(["-t",str(t)] if t else [])+["-ac","1","-ar","16000","-af","highpass=300,lowpass=3000","-f","s16le","-"]
    return np.frombuffer(subprocess.run(cmd,capture_output=True).stdout,dtype=np.int16).astype(float)
for f in sys.argv[1:]:
    x=load(f, 3, 40)
    hop=160; n=len(x)//hop
    e=np.sqrt(np.array([np.mean(x[i*hop:(i+1)*hop]**2) for i in range(n)])+1)
    db=20*np.log10(e); k=np.ones(5)/5; db=np.convolve(db,k,'same')
    thr=np.percentile(db,35)+6
    peaks=[i for i in range(12,n-5) if db[i]>thr and db[i]==db[i-4:i+5].max() and db[i]-db[max(0,i-12):i].min()>4]
    voiced=np.mean(db>thr)
    print(f.split('/')[-2] if 'an/' in f else 'ours', "syll/s", round(len(peaks)/40,2), "voiced%", round(voiced*100))
