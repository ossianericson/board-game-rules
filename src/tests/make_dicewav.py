# Makes src/js/t6_dicewav.js: short knocks cut out of real recordings of dice. Only needed if other knocks are wanted.
# The recordings are "Casino Audio" by Kenney (kenney.nl/assets/casino-audio), Creative Commons Zero: free to use and change, no credit needed.
# Run: python3 make_dicewav.py <folder with diceThrow1.ogg and the others>      Needs ffmpeg, numpy and scipy
import sys,os,subprocess,base64,numpy as np
from scipy.signal import butter,sosfilt,resample_poly
RATE=24000
# file, second where the knock begins. First dice on a table, then die against die
T=[('diceThrow1',.161),('diceThrow2',.080),('diceThrow2',.223),('diceThrow2',.355),('diceThrow3',.078),('diceThrow4',.127)]
C=[('dieShuffle1',.434),('dieShuffle1',.890),('dieShuffle2',.882),('dieShuffle2',1.161),('dieShuffle3',.912),('dieShuffle3',.997),('dieShuffle3',1.289)]
def cut(f,t,ms,low):
    a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',os.path.join(sys.argv[1],f+'.ogg'),'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
    a=sosfilt(butter(2,low,'high',fs=48000,output='sos'),a)
    # a small loudspeaker gives nothing of the deep notes: less of those, and more of the click
    if low<300:a=a+sosfilt(butter(1,1100,'high',fs=48000,output='sos'),a)
    a=resample_poly(a,1,2);n=int(ms*RATE/1000);p=int(t*RATE);w=int(.006*RATE)
    # begin just before the first sample that is a tenth as loud as the knock
    s=np.abs(a[p-w:p+w]);i=p-w+int(np.argmax(s>s.max()*.1))-6;x=a[i:i+n].copy()
    x[:6]*=np.linspace(0,1,6);k=int(n*.45);x[-k:]*=np.cos(np.linspace(0,np.pi/2,k))**2;return x
def mu(x): # 8 bits a sample, finer near zero (mu-law)
    y=np.sign(x)*np.log1p(255*np.abs(x))/np.log(256);return base64.b64encode((np.round(y*127)+128).astype(np.uint8).tobytes()).decode()
def even(L): # equally loud from a phone, the loudest peak at 0.98
    g=[1/np.sqrt((sosfilt(butter(4,350,'high',fs=RATE,output='sos'),x)**2).sum()) for x in L];m=max(np.abs(x*k).max() for x,k in zip(L,g));return [x*k*.98/m for x,k in zip(L,g)]
if __name__=='__main__':
    q=[[mu(x) for x in even([cut(f,t,ms,low) for f,t in L])] for L,ms,low in((T,80,220),(C,36,400))]
    o="/* Knocks from real dice for t6_sound.js, made by src/tests/make_dicewav.py from \"Casino Audio\" by Kenney (kenney.nl, Creative Commons Zero).\n   24,000 samples a second, 8 bits (mu-law). First dice on a table, then die against die */\nvar DWV=["+',\n'.join('['+',\n'.join("'"+s+"'" for s in L)+']' for L in q)+'];\n'
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../js/t6_dicewav.js'),'w').write(o);print(len(o),'bytes',[[len(s)*3//4 for s in L] for L in q])
