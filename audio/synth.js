/* ===== AUDIO ===== */
let AC,mg,sg,mus=true,nb,fm,sh,chAu=null,chT=null,chOn=false,chRt=null;
function distCurve(k=14) {
  const n=256,c=new Float32Array(n);
  for(let i=0;i<n;i++) {
    const x=i*2/n-1;
    c[i]=((3+k)*x*20*(Math.PI/180))/(Math.PI+k*Math.abs(x))
  }
  return c
}
function chantStop() {
  clearTimeout(chT);
  chT=null;
  chOn=false;
  if(chRt) {
    chRt.onaudioprocess=null;
    try{chRt.disconnect()}catch(e){}
    chRt=null
  }
  if(chAu) {
    try {
      chAu.ontimeupdate=null;
      chAu.pause();
      chAu.src=''
    }catch(e){}chAu=null
  }
}
function retroNode(ac) {
  const sp=ac.createScriptProcessor(2048,1,1);
  let hold=0,cnt=0;
  sp.onaudioprocess=e=>{
    const inp=e.inputBuffer.getChannelData(0),out=e.outputBuffer.getChannelData(0);
    for(let i=0;i<inp.length;i++) {
      if((cnt++&7)===0)hold=Math.round(inp[i]*10)/10;
      out[i]=hold
    }
  };
  return sp
}
function playChant(src,maxSec,startSec=0) {
  chantStop();
  if(typeof Audio==='undefined')return;
  try {
    const au=new Audio(src);
    chAu=au;
    chOn=true;
    let wired=false,cg=null;
    if(AC&&typeof location==='object'&&location.protocol!=='file:') {
      try {
        const ms=AC.createMediaElementSource(au),hp=AC.createBiquadFilter(),lp=AC.createBiquadFilter(),ws=AC.createWaveShaper(),rt=chRt=retroNode(AC);
        hp.type='highpass';
        hp.frequency.value=450;
        lp.type='lowpass';
        lp.frequency.value=1500;
        lp.Q.value=.9;
        ws.curve=distCurve(16);
        ws.oversample='2x';
        cg=AC.createGain();
        cg.gain.setValueAtTime(0,AC.currentTime);
        cg.gain.linearRampToValueAtTime(.42,AC.currentTime+.4);
        ms.connect(hp);
        hp.connect(lp);
        lp.connect(rt);
        rt.connect(ws);
        ws.connect(cg);
        cg.connect(mg);
        au.volume=1;
        wired=true
      }catch(e){}
    }
    const baseVol=()=>mus?cl(S.music*.55,0,1):0;
    if(!wired)au.volume=0;
    au._wired=wired;
    au.onended=chantStop;
    if(startSec>0) {
      au.addEventListener('loadedmetadata',()=>{try{au.currentTime=startSec}catch(e){}},{once:true})
    }
    const fadeSec=2.5,endAt=maxSec?startSec+maxSec:0;
    let faded=false;
    if(endAt) {
      au.ontimeupdate=()=>{
        const t=au.currentTime;
        if(t>=endAt){chantStop();return}
        const elapsed=t-startSec;
        if(!wired) {
          const fin=cl(elapsed/.4,0,1),fout=t>=endAt-fadeSec?cl((endAt-t)/fadeSec,0,1):1;
          au.volume=baseVol()*fin*fout
        }else if(cg&&!faded&&t>=endAt-fadeSec) {
          faded=true;
          cg.gain.cancelScheduledValues(AC.currentTime);
          cg.gain.setValueAtTime(cg.gain.value,AC.currentTime);
          cg.gain.linearRampToValueAtTime(0,AC.currentTime+Math.max(.1,endAt-t))
        }
      };
      chT=setTimeout(chantStop,maxSec*1000+300)
    }else if(!wired) {
      au.ontimeupdate=()=>{au.volume=baseVol()*cl((au.currentTime-startSec)/.4,0,1)}
    }
    au.play().catch(()=>chantStop())
  }catch(e) {
    chantStop()
  }
}
function checkChants(g,onStart) {
  if(!g||g.train)return;
  const t0=T[g.ids[0]],t1=T[g.ids[1]];
  if(onStart) {
    const hasBoca=t0.n==='Boca Juniors'||t1.n==='Boca Juniors';
    const hasRiver=t0.n==='River Plate'||t1.n==='River Plate';
    if(hasBoca&&hasRiver) {
      if(Math.random()<.9) {
        if(Math.random()<.5)playChant('audio/chants/boca.mp3',20,0);
        else playChant('audio/chants/river.mp3',20,7)
      }
    }else if(hasBoca&&Math.random()<.9)playChant('audio/chants/boca.mp3',20,0);
    else if(hasRiver&&Math.random()<.9)playChant('audio/chants/river.mp3',20,7)
  }else if(!g.ch67&&minute()>=67&&minute()<=69&&(t0.lg==='Liga Arg.'||t1.lg==='Liga Arg.')) {
    g.ch67=1;
    if(Math.random()<.2)playChant('audio/chants/arg67.mp3',12)
  }
}
function ainit() {
  if(AC) {
    if(AC.state!=='running')AC.resume();
    avol();
    return
  }
  try {
    AC=new(window.AudioContext||window.webkitAudioContext)();
    if(AC.state!=='running')AC.resume();
    mg=AC.createGain();
    sg=AC.createGain();
    mg.connect(AC.destination);
    sg.connect(AC.destination);
    nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);
    const d=nb.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const s=AC.createBufferSource();
    s.buffer=nb;
    s.loop=true;
    const f=AC.createBiquadFilter();
    f.frequency.value=500;
    const g=AC.createGain();
    g.gain.value=.06;
    s.connect(f);
    f.connect(g);
    g.connect(sg);
    s.start();
    avol();
    sh=AC.createWaveShaper();
    sh.curve=distCurve(4);
    sh.oversample='2x';
    sh.connect(mg);
    fm=AC.createBiquadFilter();
    fm.type='lowpass';
    fm.frequency.value=1400;
    fm.Q.value=.7;
    fm.connect(sh);
    let ti=0,ci=0;
    setInterval(()=> {
      if(AC.state!=='running')AC.resume();ti++;
      if(scr!=='game')$('#cred').classList.contains('on')?credits(ti):menu(ti)
    },230);
    setInterval(()=> {
      if(AC.state!=='running')AC.resume();ci++;
      if(scr==='game'&&(!G||!G.paused))crowd(ci)
    },165);
  }catch(e) {
    AC=null
  }
}
document.addEventListener('pointerdown',ainit,true);
document.addEventListener('keydown',ainit,true);
const CH=[
  // 1. Seven Nation Army ("Po-po-po-po-po-po-pooo")
  {n:[165,0,0,0,165,0,196,0,165,0,147,0,131,0,0,0,123,0,0,0,0,0,0,0,165,0,0,0,165,0,196,0],k:[0,4,8,12,16,20,24,28],c:[4,12,20,28],w:'sawtooth',d:.34},
  // 2. Ole Ole Ole
  {n:[392,0,392,0,440,0,392,0,330,0,0,0,262,0,0,0,294,0,294,0,330,0,294,0,247,0,0,0,196,0,0,0],k:[0,4,8,12,16,20,24,28],c:[2,6,10,14,18,22,26,30],w:'triangle',d:.32},
  // 3. Muchachos (Cancha Argentina)
  {n:[330,0,330,330,349,0,330,294,262,0,294,0,330,0,0,0,262,0,262,262,294,0,262,247,220,0,0,0,0,0,0,0],k:[0,3,6,8,11,14,16,19,22,24,27,30],c:[4,7,12,15,20,23,28,31],w:'triangle',d:.28},
  // 4. Bella Ciao
  {n:[330,0,440,0,494,0,523,0,440,0,0,0,330,0,440,0,494,0,523,0,440,0,0,0,330,0,440,0,494,0,523,0],k:[0,4,8,12,16,20,24,28],c:[4,12,20,28],w:'triangle',d:.3},
  // 5. Freed from Desire ("Na-na-na-na-na...")
  {n:[294,0,349,0,440,0,440,0,440,392,349,392,440,0,0,0,349,392,440,0,392,349,330,0,294,0,0,0,0,0,0,0],k:[0,4,8,12,16,20,24,28],c:[2,6,10,14,18,22,26,30],w:'sawtooth',d:.26},
  // 6. Dale Campeon (Murga / Trompeta)
  {n:[392,0,392,440,392,0,330,0,0,0,392,0,392,440,392,0,294,0,0,0,349,0,349,392,349,0,294,330,262,0,0,0],k:[0,3,6,8,11,14,16,19,22,24,27,30],c:[4,12,20,28],w:'triangle',d:.28},
  // 7. We Will Rock You ("Boom boom clap!")
  {n:[0,0,0,0,0,0,0,0,587,0,523,0,494,0,440,0,494,0,494,0,0,0,0,0,0,0,0,0,0,0,0,0],k:[0,2,8,10,16,18,24,26],c:[4,12,20,28],w:'sawtooth',d:.3},
  // 8. Vamos Vamos Argentina
  {n:[262,330,392,0,392,440,392,330,262,0,294,330,349,330,294,0,294,349,440,0,440,494,440,349,294,0,330,349,392,330,262,0],k:[0,3,6,8,11,14,16,19,22,24,27,30],c:[2,6,10,14,18,22,26,30],w:'triangle',d:.26}
];
function crowd(i) {
  const duck=chOn?.18:1,c=(G&&(G.cheerUntil||0)>performance.now()/1000?1.7:1)*duck,step32=i&31,ch=CH[(i>>6)%CH.length],n=ch.n[step32];
  if(n) {
    tone(n,ch.d,ch.w,.26*c,0,fm);
    tone(n*1.006,ch.d,'triangle',.2*c,0,fm);
    tone(n/2,ch.d+.04,'sine',.15*c,0,fm)
  }
  if(ch.k.includes(step32)) {
    tone(64,.16,'sine',.62*c,0,mg);
    tone(108,.08,'triangle',.2*c,0,mg)
  }
  if(ch.c.includes(step32))noise(.07,.24*c,2000)
}
const MT=[{rt:[220,174.6,261.6,196],ar:[1,1.5,2,3,2,1.5,2,3],ld:[1,1.25,1.5,2,1.5,1.25,1,.75]},{rt:[246.9,196,220,164.8],ar:[1,1.5,2,2.5,3,2.5,2,1.5],ld:[1.5,1.25,1,1.5,2,1.5,1.25,1]},{rt:[261.6,293.7,220,196],ar:[1,1.25,1.5,2,1.5,2,2.5,3],ld:[1,1.5,2,1.5,1.25,1.5,2,1]}];
function menu(i) {
  const m=MT[(i>>6)%MT.length],r=m.rt[(i>>3)&3];
  tone(r*m.ar[i&7],.32,'triangle',.14,0,mg);
  if(i%4==0) {
    tone(r/2,.5,'sine',.35,0,mg);
    tone(55,.15,'sine',.5,0,mg)
  }
  if(i%2==1)noise(.04,.12,6000);
  if(i%8==0)tone(r*2*m.ld[(i>>3)&7],1.4,'sawtooth',.05,0,mg)
}
const CR=[261.6,220,174.6,196];
function credits(i) {
  const r=CR[(i>>3)&3];
  tone(r*[1,1.25,1.5,2,2.5,2,1.5,1.25][i&7],.42,'triangle',.16,0,mg);
  if(i%4==0) {
    tone(r/2,.75,'sine',.32,0,mg);
    tone(r*2,.55,'sine',.09,0,mg)
  }
  if(i%8==0)tone(r*1.5,1.6,'sawtooth',.045,0,mg)
}
const avol=()=> {
  if(AC) {
    mg.gain.value=mus?S.music*.9:0;
    sg.gain.value=S.sfx
  }
  if(chAu&&!chAu._wired)chAu.volume=mus?cl(S.music*.85,0,1):0
};
function tone(f,d,ty='sine',v=.2,t0=0,dst) {
  if(!AC)return;
  const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+t0;
  o.type=ty;
  o.frequency.value=f;
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(v,t+.02);
  g.gain.linearRampToValueAtTime(0,t+d);
  o.connect(g);
  g.connect(dst||sg);
  o.start(t);
  o.stop(t+d+.05)
}
function noise(d,v,f,t0=0) {
  if(!AC)return;
  const s=AC.createBufferSource();
  s.buffer=nb;
  const fl=AC.createBiquadFilter();
  fl.frequency.value=f;
  const g=AC.createGain(),t=AC.currentTime+t0;
  g.gain.setValueAtTime(v,t);
  g.gain.linearRampToValueAtTime(0,t+d);
  s.connect(fl);
  fl.connect(g);
  g.connect(sg);
  s.start(t,Math.random());
  s.stop(t+d)
}
const whi=(t=0,d=.4)=> {
  tone(2700,d,'square',.08,t);
  tone(2950,d,'square',.07,t)
};
const sfx= {
  whistle:()=>whi(),pass:()=>noise(.08,.3,700),shot:()=> {
    noise(.15,.7,500);
    tone(90,.15,'sine',.4)
  },half:()=> {
    whi();
    whi(.5);
    whi(1)
  },end:()=> {
    whi();
    whi(.5);
    whi(1,.8)
  },goal:()=> {
    noise(2.5,.5,1200);
    [262,330,392,523].forEach((f,i)=>tone(f,.8,'triangle',.2,i*.12));
    whi(.1)
  },save:()=> {
    noise(.14,.55,340);
    tone(130,.12,'triangle',.2)
  },post:()=> {
    tone(620,.28,'triangle',.32);
    tone(930,.22,'sine',.22,.02)
  },card:()=> {
    whi(0,.18);
    tone(480,.15,'sawtooth',.12,.04)
  }
};
