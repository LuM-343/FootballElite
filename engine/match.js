/* ===== JUEGO ===== */
const W=1050,H=680,GY0=275,GY1=405,R=13,PS=165,BM=320,SPN=32,SPH=16,SC=SPN/28,cv=$('#cv'),ctx=cv.getContext('2d');
let G=null,bg,bgKey='',bgCols=['#e6e6e6','#9aa3ab','#2f3b46'],held={};
const DF=[{r:.4,s:.84,e:2.4,sh:.3,sv:.35,tk:.45},{r:.26,s:.9,e:1.5,sh:.42,sv:.48,tk:.55},{r:.15,s:.97,e:.9,sh:.55,sv:.62,tk:.7},{r:.08,s:1.03,e:.55,sh:.7,sv:.78,tk:.85}];
const FM=[[.03,.5,'G',1],[.2,.3,'D',4],[.2,.7,'D',5],[.4,.3,'M',8],[.4,.7,'M',6],[.62,.35,'F',10],[.62,.65,'F',9]];
const FMS= {
  '2-2-2':FM,'3-2-1':[[.03,.5,'G',1],[.2,.25,'D',4],[.2,.5,'D',5],[.2,.75,'D',3],[.42,.33,'M',8],[.42,.67,'M',6],[.64,.5,'F',9]],'2-3-1':[[.03,.5,'G',1],[.2,.32,'D',4],[.2,.68,'D',5],[.4,.22,'M',7],[.42,.5,'M',8],[.4,.78,'M',6],[.64,.5,'F',9]],'3-1-2':[[.03,.5,'G',1],[.2,.22,'D',4],[.2,.5,'D',5],[.2,.78,'D',3],[.42,.5,'M',6],[.64,.33,'F',10],[.64,.67,'F',9]],'1-3-2':[[.03,.5,'G',1],[.19,.5,'D',5],[.38,.22,'M',7],[.4,.5,'M',8],[.38,.78,'M',6],[.64,.34,'F',10],[.64,.66,'F',9]],'2-1-3':[[.03,.5,'G',1],[.2,.32,'D',4],[.2,.68,'D',5],[.42,.5,'M',8],[.64,.22,'F',7],[.66,.5,'F',9],[.64,.78,'F',11]]
};
const TACN=['Defensivo','Equilibrado','Ofensivo'];
const PN=(t,j)=>teamName(t,j);
const SK=['#f0c9a0','#c68642','#8d5524','#ffdbac'];
const crowdN=()=>{const c=S.crowd??1;return c===0?{st:2200,a1:550,a2:150}:c===2?{st:12000,a1:1800,a2:1600}:{st:8000,a1:1300,a2:1000}};
function sprite(k,gk) {
  const c=document.createElement('canvas');
  c.width=c.height=SPN;
  const x=c.getContext('2d');
  x.scale(SC,SC);
  x.beginPath();
  x.arc(14,14,12,0,7);
  x.clip();
  const a=gk?gk:k.a,b=gk?'#111':k.b,p=gk?0:k.p;
  x.fillStyle=a;
  x.fillRect(0,0,28,28);
  x.fillStyle=b;
  if(p==1)for(let i=0;i<5;i++)x.fillRect(2+i*6,0,3,28);
  if(p==2) {
    x.translate(14,14);
    x.rotate(-.6);
    x.fillRect(-20,-3.5,40,7)
  }
  if(p==3)x.fillRect(14,0,14,28);
  if(p==4)x.fillRect(0,10,28,8);
  if(p==5)x.fillRect(10.5,0,7,28);
  const o=document.createElement('canvas');
  o.width=o.height=SPN;
  const y=o.getContext('2d');
  y.drawImage(c,0,0);
  y.scale(SC,SC);
  y.strokeStyle='#000a';
  y.lineWidth=2;
  y.beginPath();
  y.arc(14,14,12,0,7);
  y.stroke();
  return o
}
function makeFans(fc) {
  const fan=(x,y)=>({x,y,c:fc[Math.random()*6|0],p:Math.random()*6.28,f:false,fl:Math.random()<.12,ft:Math.random()<.5?0:1,sk:SK[Math.random()*4|0],sc:Math.random()<.25}),CN=crowdN(),a=[];
  for(let i=0;i<CN.a1;i++) {
    const s=Math.random()*4|0,d=62+Math.random()*52,u=Math.random();let x,y;if(s<2) {
      x=-90+u*(W+180);y=s?H+d:-d
    }else {
      y=-60+u*(H+120);x=s==2?-d:W+d
    }const f=fan(x,y);f.f=f.fl||Math.random()<.1;a.push(f)
  }
  for(let i=0;i<CN.a2;i++) {
    let x,y;do {
      x=-300+Math.random()*(W+600);y=-300+Math.random()*(H+600)
    }while(x>-60&&x<W+60&&y>-60&&y<H+60);
    const f=fan(x,y);f.f=f.fl||Math.random()<.08;a.push(f)
  }
  return a
}
function applyCrowd() {
  if(!G)return;
  G.fans=makeFans(G.fc||['#ddd','#888']);
  const bk=(S.crowd??1)+'|'+bgCols.slice(0,4).join('');
  bg=buildBG();
  bgKey=bk
}
function startMatch(u,r,train=0) {
  ainit();
  chantStop();
  lastTeam=u;
  const A=T[u],B=T[r];
  let ka=A.h,kb=B.h;
  if(cd(ka.a,kb.a)<110) {
    kb=B.w;
    if(cd(ka.a,kb.a)<110)ka=A.w
  }
  const g=G= {
    ids:[u,r],tm:[],ball:{x:W/2,y:H/2,vx:0,vy:0,team:0,last:null,lock:0},L:S.mins,t:0,half:1,mode:'kick',wait:1,paused:false,goals:[],ch:[[],[]],sw:0,ko:0,fx:[],rec:[],fm0:S.fm||'2-2-2',tac0:S.tac??1,train
  };
  const gp=['#ff9f1c','#c77dff','#1fe0a0','#ff4d8d','#38d9ff','#9aff3d','#f5f5f5','#2b2b2b'],pg=(k,o,ex)=>gp.filter(c=>c!==ex).map(c=>[Math.min(cd(c,k.a),cd(c,k.b),cd(c,o.a)),c]).sort((p,q)=>q[0]-p[0])[0][1],gk1=pg(ka,kb),gk2=pg(kb,ka,gk1);
  [[A,ka,1,gk1],[B,kb,-1,gk2]].forEach(([t,k,dir,gk],i)=> {
    const o= {
      t,k,dir,gk,glove:gloveColor(gk),score:0,poss:0,shots:0,sot:0,corners:0,fouls:0,yc:0,rc:0,off:0,subs:0,ps:0,sp:[sprite(k),sprite(k,gk)],pl:[]
    }; (i?FMS[Object.keys(FMS)[Math.random()*6|0]]:FMS[S.fm||'2-2-2']).forEach(([fx,fy,role,n],j)=>o.pl.push( {
      tm:i,i:j,role,fx,fy,n,nm:PN(t,j),yc:0,x:0,y:0,vx:0,vy:0,fa:dir>0?0:Math.PI,cd:0,boost:0,th:Math.random()*.2,st:1,tx:0,ty:0,run:false
    }));g.tm.push(o)
  });
  g.all=[...g.tm[0].pl,...g.tm[1].pl];
  initProfiles(g);
  const fc=[ka.a,kb.a,ka.b,kb.b,'#ddd','#888'];
  g.fc=fc;
  g.fans=makeFans(fc);
  $('#h0').innerHTML=crest(A,ka)+A.a;
  $('#h1').innerHTML=crest(B,kb)+B.a;
  const cc=S.crowd??1;
  bgCols=[ka.a,kb.a,ka.b,kb.b,'#ececec','#9aa3ab','#2f3b46','#c9c2b6'];
  const bk=cc+'|'+bgCols.slice(0,4).join('');
  if(!bg||bgKey!==bk){bg=buildBG();bgKey=bk}
  kickoff(0);
  show('game');
  const intro=$('#matchIntro');
  intro.hidden=!!train;
  if(!train){
    g.wait=2.6;
    intro.querySelector('small').textContent=TOUR?(TOUR.rounds[TOUR.ri].length===1?'FINAL':'ELIMINATORIA'):'PARTIDO RÁPIDO';
    intro.querySelector('strong').textContent=A.n+'  ·  '+B.n;
    intro.querySelector('span').textContent=g.fm0+'   /   '+TACN[g.tac0]+'   /   '+g.L+' min';
  }
  $$('.ov').forEach(o=>o.classList.remove('on'));
  $('#bn').classList.remove('on');
  $('#hint').textContent=`${kn(S.keys.up)}${kn(S.keys.left)}${kn(S.keys.down)}${kn(S.keys.right)} mover · ${kn(S.keys.pass)} pase · ${kn(S.keys.shoot)} disparo · ${kn(S.keys.long)} pase largo · ${kn(S.keys.drib)} regate · ${kn(S.keys.slide)} barrida · ${kn(S.keys.run)} correr · ${kn(S.keys.swap)} cambiar · ${kn(S.keys.tac)} táctica · ESC pausa`;
  checkChants(g,true)
}
function kickoff(ti) {
  G.ball.assist=null;G.ball.passFrom=null;G.ball.onTarget=false;
  const g=G,b=g.ball;
  g.tm.forEach(T=> {
    const mg=T.dir>0?0:W;T.pl.forEach(p=> {
      p.x=mg+T.dir*p.fx*W*.5;p.y=p.fy*H;p.vx=p.vy=0;p.cd=0;p.fa=T.dir>0?0:Math.PI;p.sx=undefined
    })
  });
  const f=g.tm[ti].pl.find(p=>p.role==='F')||g.tm[ti].pl[1];
  f.x=W/2-g.tm[ti].dir*14;
  f.y=H/2;
  Object.assign(b,{x:W/2,y:H/2,vx:0,vy:0,team:ti,last:null,lock:0});
  g.ctrl=g.tm[0].pl.filter(p=>p.role==='F')[ti==0?0:1]||g.tm[0].pl[1];
  g.pen=0;
  g.fk=0;
  g.adv=null;
  g.rec=[];
  g.mode='kick';
  g.wait=1.3;
  g.ko=ti;
  g.throw=null;
  g.throwT=0;
  g.throwKind=null;
  g.showMate=null;
  sfx.whistle()
}
function second() {
  const g=G;
  $('#ht').classList.remove('on');
  g.half=2;
  g.tm.forEach(t=>t.dir*=-1);
  kickoff(1-0)
}
const minute=()=>Math.min(90,Math.floor(G.t/(G.L*60)*90)+1);
function pickMate(p,hint,long) {
  const g=G,T=g.tm[p.tm],O=g.tm[1-p.tm];
  let best=null,bs=-1e9;
  for(const q of T.pl) {
    if(q===p||(q.role==='G'&&p.role!=='D'))continue;
    const d=dist(p,q);
    if(d<60)continue;
    let od=1e9;
    for(const o of O.pl)od=Math.min(od,dist(o,q));
    let s=(hint?((q.x-p.x)*hint.x+(q.y-p.y)*hint.y)/d*1.6:(q.x-p.x)*T.dir/W*1.35)+Math.min(od,160)/140-d/(long?-600:600);
    if(g.showMate===q&&g.throwKind==='sidel')s+=.65;
    if(p.tm===0&&g.tac0===2)s+=(q.x-p.x)*T.dir/W*.35;
    if(p.tm===1){
      if(laneBlocked(p,q.x,q.y,O.pl))s-=1.35;
      s+=cl((q.x-p.x)*T.dir/320,-.65,.8);
      if((q.x-p.x)*T.dir>5&&(q.x-W/2)*T.dir>0&&O.pl.filter(o=>(o.x-q.x)*T.dir>=0).length<2)s-=4
    }
    if(q.role==='G')s-=1;
    if(s>bs) {
      bs=s;
      best=q
    }
  }
  return best
}
function kickTo(p,tx,ty,pw,err,shot) {
  const g=G,b=g.ball,a=Math.atan2(ty-b.y,tx-b.x)+(Math.random()*2-1)*err;
  b.vx=Math.cos(a)*pw;
  b.vy=Math.sin(a)*pw;
  touchBall(b,p);
  if(shot){
    p.record.shots++;
    p.strike=.28;
    p.shotDir=a;
    const keeper=g.tm[1-p.tm].pl.find(q=>q.role==='G');
    if(keeper){
      const level=keeper.tm?DF[S.diff]:DF[1];
      keeper.reaction=cl(.38-keeper.skills.reflex*.0025-(level.sv-.48)*.18,.08,.32)
    }
  }
  else {p.record.passes++;b.passFrom=p.record}
  b.lock=.25;
  p.cd=.45;
  g.pen=0;
  g.fk=0;
  if(g.train)g.tr.kicked=1;
  if(shot) {
    const Tm=g.tm[p.tm];
    Tm.shots++;
    const og=Tm.dir>0?W:0;
    if(b.vx*Tm.dir>0) {
      const yl=b.y+(og-b.x)*b.vy/b.vx;
      if(yl>GY0&&yl<GY1){Tm.sot++;p.record.target++;b.onTarget=true}
    }
    sfx.shot()
  }else {
    g.tm[p.tm].ps++;
    sfx.pass()
  }
}
function doPass(p,D,hint,long) {
  const q=pickMate(p,hint,long);
  if(!q)return;
  const d=dist(p,q),T=G.tm[p.tm],O=G.tm[1-p.tm],dr=T.dir,xs=O.pl.map(o=>o.x*dr).sort((a,c)=>c-a),offs=(q.x-W/2)*dr>0&&q.x*dr>xs[1]&&q.x*dr>p.x*dr+5;
  kickTo(p,q.x+q.vx*.4,q.y+q.vy*.4,Math.min(long?720:600,(long?300:230)+d*1.15),.01+(100-p.skills.pass)*.0016*D.e);
  G.off=offs?{q,t:p.tm}:null;
  return q
}
function throwMate(p,hint) {
  const g=G,sh=g.showMate&&g.showMate!==p?g.showMate:null;
  if(!hint&&sh)return sh;
  if(sh) {
    const dx=sh.x-p.x,dy=sh.y-p.y,d=Math.hypot(dx,dy)||1;
    if((dx*hint.x+dy*hint.y)/d>.45)return sh
  }
  const q=pickMate(p,hint,false);
  if(q)return q;
  return g.tm[p.tm].pl.filter(x=>x!==p).sort((a,c)=>dist(p,a)-dist(p,c))[0]||null
}
function throwShow(tk) {
  const g=G,T=g.tm[tk.tm],b=g.ball,iy=b.y<H/2?1:-1,fw=T.dir;
  const sx=cl(b.x+fw*50,50,W-50),sy=cl(b.y+iy*82,50,H-50);
  let best=null,bs=1e9;
  for(const q of T.pl) {
    if(q===tk||q.role==='G')continue;
    let od=1e9;
    for(const o of g.tm[1-tk.tm].pl)od=Math.min(od,dist(o,q));
    const s=Math.hypot(q.x-sx,q.y-sy)-Math.min(od,100)*.7;
    if(s<bs) {
      bs=s;
      best=q
    }
  }
  if(!best)return null;
  g.showMate=best;
  best.hx=best.tx=best.sx=sx;
  best.hy=best.ty=best.sy=sy;
  best.run=true;
  return best
}
function throwIn(p,hint) {
  const g=G,sh=g.showMate;
  let q=!hint&&sh&&sh!==p?sh:throwMate(p,hint);
  if(!q&&sh&&sh!==p)q=sh;
  g.throw=null;
  g.throwT=0;
  g.throwKind=null;
  g.showMate=null;
  if(!q)return null;
  const d=dist(p,q);
  kickTo(p,q.x+q.vx*.4,q.y+q.vy*.4,Math.min(560,260+d*1.05),.012);
  if(p.tm===0)g.ctrl=q;
  return q
}
function cornerSetup(ti,tk) {
  const g=G,T=g.tm[ti],og=T.dir>0?W:0,d=T.dir;
  const spots=[[110,H/2],[40,H/2-58],[40,H/2+58],[78,H/2-112],[78,H/2+112],[145,H/2-40],[145,H/2+40]];
  T.pl.filter(p=>p!==tk&&p.role!=='G').forEach((p,i)=> {
    const [off,y]=spots[i%spots.length];
    p.x=cl(og-d*off,4,W-4);
    p.y=cl(y,4,H-4);
    p.vx=p.vy=0;
    p.cd=0;
    p.fa=d>0?0:Math.PI
  })
}
function doShoot(p,D,ty,err) {
  const g=G,T=g.tm[p.tm],kp=g.tm[1-p.tm].pl[0],og=T.dir>0?W:0;
  if(ty==null)ty=(kp.y>H/2?GY0+16:GY1-16)+(Math.random()-.5)*16;
  kickTo(p,og,ty,565+p.skills.shot*1.7+Math.random()*65,err??.02+(100-p.skills.shot)*.0025*D.e,true)
}
function ai(p,dt) {
  const g=G,D=p.tm?DF[S.diff]:DF[1];
  p.th-=dt;
  if(p.th<=0) {
    p.th=D.r*(p.role==='G'?.3:1)*(.7+Math.random()*.6);
    think(p,D)
  }
  const kk=(p.role==='G'?14:5)*dt;
  p.sx=p.sx===undefined?p.tx:p.sx+(p.tx-p.sx)*Math.min(1,kk);
  p.sy=p.sy===undefined?p.ty:p.sy+(p.ty-p.sy)*Math.min(1,kk);
  const dx=p.sx-p.x,dy=p.sy-p.y,d=Math.hypot(dx,dy),sp=PS*(.79+p.skills.pace*.003)*D.s*(p.run?1.15:1)*(p.role==='G'?1.5:1)*(p.boost>0?1.25:1)*(.7+.3*p.st),k=d>3?Math.min(1,d/45):0;
  accel(p,d?dx/d*sp*k:0,d?dy/d*sp*k:0,dt,p.role==='G'?12:7)
}
function think(p,D) {
  const g=G,b=g.ball,T=g.tm[p.tm],O=g.tm[1-p.tm],dir=T.dir,og=dir>0?W:0,mg=dir>0?0:W,d=dist(p,b),has=d<24&&p===g.holder&&!(b.lock>0&&b.team!==p.tm)&&Math.hypot(b.vx,b.vy)<290,tac=p.tm===0?(g.tac0??1):minute()>70?1+Math.sign(O.score-T.score):1,tSh=(tac-1)*.065;
  p.run=false;
  if(p.role==='G') {
    if(has&&b.last===p&&p.cd<=0) {
      doPass(p,D);
      return
    }
    if(g.pen&&!g.fk) {
      p.tx=mg+dir*8;
      p.ty=cl(H/2+Math.sin(g.t*3.2)*32,GY0+16,GY1-16);
      return
    }
    const inBox=Math.abs(b.x-mg)<190&&Math.abs(b.y-H/2)<210,toward=b.vx*dir<-40;
    if(inBox&&b.team!==p.tm&&Math.hypot(b.vx,b.vy)<180&&d<145&&
       O.pl.every(q=>dist(q,b)>d*.82)) {
      p.tx=b.x;
      p.ty=b.y;
      p.run=true;
      return
    }
    const db=Math.max(40,Math.abs(b.x-mg));
    let y=H/2+(b.y-H/2)*cl(110/db,.25,.55);
    if(toward&&!(p.reaction>0)&&Math.abs((mg-b.x)/b.vx)<1.15) {
      y=b.y+b.vy*(mg+dir*14-b.x)/b.vx;
      p.run=true
    }
    p.tx=mg+dir*(toward?14:inBox&&b.team!==p.tm?cl(db*.35,16,58):24);
    p.ty=cl(y,GY0-8,GY1+8);
    return
  }
  if(has&&p.cd<=.08) {
    let od=1e9;
    for(const q of O.pl)od=Math.min(od,dist(q,p));
    const dg=Math.hypot(og-p.x,H/2-p.y);
    const forward=Math.abs(og-p.x),angle=forward/dg;
    const clear=!laneBlocked(p,og,H/2,O.pl);
    const range=205+D.sh*120+(p.skills.shot-65)*1.4+(tac-1)*35;
    if(dg<range&&angle>.48&&(clear||dg<132||od<36)){
      doShoot(p,D);
      return
    }
    const mate=pickMate(p);
    if(mate){
      const gain=(mate.x-p.x)*dir,open=!laneBlocked(p,mate.x,mate.y,O.pl);
      const cutback=forward<130&&Math.abs(mate.y-H/2)<Math.abs(p.y-H/2);
      if((open&&(gain>95||od<60||cutback))||od<31){
        doPass(p,D);
        return
      }
    }
    let ty=H/2;
    for(const q of O.pl)if(Math.abs(q.x-p.x)<120&&Math.abs(q.x-og)<Math.abs(p.x-og))ty=p.y+(p.y>q.y?1:-1)*90;
    p.tx=og;
    p.ty=cl(ty,40,H-40);
    p.run=true;
    return
  }
  const h=g.holder,isCh=g.ch[p.tm][0]===p,is2=g.ch[p.tm][1]===p,mh=h&&h.tm===p.tm;
  if(isCh&&p.tm===1&&h&&h.tm!==p.tm&&d<42&&!(p.slC>0)&&p.role!=='F'&&Math.random()<D.tk*.06) {
    p.fa=Math.atan2(b.y-p.y,b.x-p.x);
    slide(p);
    return
  }
  const lv=p.tm?S.diff:1,hm=Math.hypot(b.x-(mg+dir*p.fx*W*.9),b.y-p.fy*H),ok=p.role==='D'?hm<260-lv*40+(tac===0?40:0):p.role==='M'?hm<400:true;
  if(!mh&&ok&&(isCh||(is2&&h&&h.tm!==p.tm&&(p.role!=='F'||tac===2)))) {
    p.tx=b.x+b.vx*.3;
    p.ty=b.y+b.vy*.3;
    p.run=true;
    return
  }
  const prog=(b.x-mg)*dir/W,own=b.team===p.tm,kf={D:.14,M:.5,F:.7}[p.role];
  let x=mg+dir*((p.fx+tSh)*W*.9+(prog-.4)*W*kf+(own?(p.role==='F'?70:30):-20)),y=p.fy*H+(b.y-H/2)*.3;
  if(mh&&h!==p) {
    if(p.role==='M') {
      x=h.x+dir*(tac===2?105:80);
      y=h.y+(p.fy<.5?-1:1)*125
    }else if(p.role==='F') {
      x=cl(h.x+dir*(tac===2?250:220),40,W-40);
      const line=O.pl.map(q=>dir*q.x).sort((a,b)=>b-a)[1]??W;
      x=dir*Math.min(x*dir,Math.max(h.x*dir,line-14));
      y=H/2+(p.fy-.5)*cl(Math.abs(og-x)*2,340,H)+Math.sin(g.t*.8+p.i)*42
    }
  }
  else if(!own&&p.role==='D') {
    const mk=O.pl.filter(q=>q.role!=='G'&&Math.abs(q.x-mg)<330).sort((a,c)=>dist(a,p)-dist(c,p))[0];
    if(mk&&dist(mk,p)<190) {
      x=mk.x-dir*30;
      y=mk.y+(b.y-mk.y)*.2
    }else {
      x=mg+(b.x-mg)*.55;
      y=H/2+(b.y-H/2)*.65
    }
  }
  for(const q of T.pl)if(q!==p&&q.role!=='G'&&Math.hypot(x-q.x,y-q.y)<56) {
    y+=(y>=q.y?1:-1)*34
  }
  if(p.role==='D')x=mg+dir*Math.min((x-mg)*dir,W*(.4+.04*lv+(tac-1)*.04));
  if(own&&p.role==='F'&&!has) {
    const ln=Math.max(-1e4,...O.pl.filter(q=>q.role!=='G').map(q=>q.x*dir));
    x=dir*Math.min(x*dir,ln-6)
  }
  p.tx=cl(x,25,W-25);
  p.ty=cl(y,30,H-30);
  p.run=!own&&Math.hypot(p.tx-p.x,p.ty-p.y)>150
}
function slide(p) {
  p.vx=Math.cos(p.fa)*PS*2.3;
  p.vy=Math.sin(p.fa)*PS*2.3;
  p.slT=.45;
  p.slC=1.6;
  p.slHit=0;
  p.st=Math.max(0,p.st-.08)
}
function slideCheck() {
  const g=G,b=g.ball;
  if(g.throw)return false;
  for(const p of g.all) {
    if(!(p.slT>0)||p.slHit)continue;
    const v=g.tm[1-p.tm].pl.find(q=>dist(q,p)<28&&dist(q,b)<34);
    if(dist(p,b)<30&&b.team!==p.tm) {
      p.slHit=1;
      if(Math.random()<.34+p.skills.defense*.004) {
        b.vx=Math.cos(p.fa)*260;
        b.vy=Math.sin(p.fa)*260;
        touchBall(b,p);
        b.lock=.35;
        p.slT=Math.min(p.slT,.15);
        sfx.pass()
      }else if(v) {
        foul(p,v);
        return true
      }
    }else if(v&&b.team!==p.tm) {
      p.slHit=1;
      foul(p,v);
      return true
    }
  }
  return false
}
function accel(p,tx,ty,dt,k) {
  if(p.slT>0) {
    const e=Math.exp(-2.5*dt);
    p.vx*=e;
    p.vy*=e;
    p.x+=p.vx*dt;
    p.y+=p.vy*dt;
    return
  }
  const f=Math.min(1,k*dt);
  p.vx+=(tx-p.vx)*f;
  p.vy+=(ty-p.vy)*f;
  p.x+=p.vx*dt;
  p.y+=p.vy*dt
}
const isRun=()=> {
  return held[S.keys.run]||(S.keys.run.startsWith('Shift')&&(held.ShiftLeft||held.ShiftRight))||controller.pad.run
};
const inDir=()=> {
  let dx=(held[S.keys.right]||held.ArrowRight?1:0)-(held[S.keys.left]||held.ArrowLeft?1:0),dy=(held[S.keys.down]||held.ArrowDown?1:0)-(held[S.keys.up]||held.ArrowUp?1:0);
  if(!dx&&!dy){
    dx=controller.pad.x;dy=controller.pad.y;
    const length=Math.hypot(dx,dy);
    if(length)return {x:dx/length,y:dy/length,power:Math.min(1,length)}
  }
  const m=Math.hypot(dx,dy);
  return m?{x:dx/m,y:dy/m}:{x:0,y:0}
};
function human(dt) {
  const p=G.ctrl,d=inDir();
  if((d.x||d.y)&&!(p.slT>0))p.fa=Math.atan2(d.y,d.x);
  const ms=PS*(d.power??1)*(.79+p.skills.pace*.003)*(isRun()?1.22:1)*(p.boost>0?1.3:1)*(.7+.3*p.st);
  accel(p,d.x*ms,d.y*ms,dt,9)
}
function act(n) {
  const g=G,p=g.ctrl,b=g.ball;
  if(!g||g.mode!=='play'||g.paused)return;
  const T=g.tm[0],D={e:.5},near=dist(p,b)<44;
  if(g.throwKind==='goal'&&g.throw.tm===1&&n!=='swap')return;
  if(g.throwKind==='goal'&&g.throw.tm===0){
    if(n==='pass'||n==='long'){
      const d=inDir();
      releaseGoalKick(g,d.x||d.y?d:null,n==='long')
    }
    return
  }
  if(g.throw===p) {
    if(n==='pass'||n==='long') {
      const d=inDir();
      throwIn(p,(d.x||d.y)?d:{x:Math.cos(p.fa),y:Math.sin(p.fa)})
    }
    return
  }
  if(n==='swap') {
    const q=T.pl.filter(q=>q!==p&&q.role!=='G').sort((a,c)=>dist(a,b)-dist(c,b))[0];
    if(q) {
      g.ctrl=q;
      g.msw=1.5
    }
    return
  }
  if(n==='drib') {
    if(g.pen)return;
    p.boost=.6;
    if(dist(p,b)<44) {
      const d=inDir(),a=(d.x||d.y)?Math.atan2(d.y,d.x):p.fa;
      b.vx=Math.cos(a)*300+p.vx*.3;
      b.vy=Math.sin(a)*300+p.vy*.3;
      touchBall(b,p);
      b.lock=.45;
      p.cd=.12
    }
    return
  }
  if(n==='slide') {
    if(!(p.slC>0)&&p.role!=='G') {
      const d=inDir();
      if(d.x||d.y)p.fa=Math.atan2(d.y,d.x);
      slide(p)
    }
    return
  }
  if(!near)return;
  const d=inDir(),hint=(d.x||d.y)?d:{x:Math.cos(p.fa),y:Math.sin(p.fa)};
  if(n==='pass'||n==='long') {
    const q=doPass(p,D,hint,n==='long');
    if(q)g.ctrl=q
  }
  if(n==='shoot'){
    // A slight tilt while running straight should not lock the shot to a corner.
    const aim=Math.abs(d.y)>.32?(d.y<0?GY0+14:GY1-14):null;
    doShoot(p,D,aim,.02+(100-p.skills.shot)*.0012)
  }
}
function contacts(dt,prev) {
  const g=G,b=g.ball,T=g.tm;
  for(const p of g.all) {
    const incomingKeeper=p.role==='G'&&b.team!==p.tm;
    if((p.cd>0&&!incomingKeeper)||(g.pen&&p.role!=='G'))continue;
    if(g.throw&&p!==g.throw)continue;
    const d=dist(p,b),gk=p.role==='G';
    const hit=gk?keeperHit(p,b,prev):null;
    if(gk?!hit:d>(p===g.ctrl?R+7:R+2))continue;
    if(g.off) {
      if(p===g.off.q) {
        const o=g.off;
        g.off=null;
        g.tm[o.t].off++;
        msg('Fuera de juego · '+g.tm[o.t].t.a);
        sfx.whistle();
        freekick(1-o.t,p.x,p.y);
        return
      }
      g.off=null
    }
    const sp=Math.hypot(b.vx,b.vy);
    if(gk) {
      Object.assign(b,hit);
      keeperContact(p,b,dist(p,b),sp);
      return
    }
    if(b.lock>0&&b.team!==p.tm)continue;
    if(b.team!==p.tm&&b.last&&b.last.tm!==p.tm&&b.lock<=0&&dist(b.last,b)<24&&Math.random()<.06) {
      foul(p,b.last);
      return
    }
    if(p.tm===1&&b.last&&b.last.tm===0&&dist(b.last,b)<22&&Math.random()>DF[S.diff].tk+(p.skills.defense-70)*.004) {
      p.cd=.3;
      continue
    }
    if(sp>220+p.skills.control*1.25) {
      const rebound=.62-p.skills.control*.004;
      b.vx*=rebound;
      b.vy*=rebound;
      touchBall(b,p);
      p.cd=.15;
      continue
    }
    const n=d?[(b.x-p.x)/d,(b.y-p.y)/d]:[1,0];
    b.x=p.x+n[0]*(R+1);
    b.y=p.y+n[1]*(R+1);
    const hu=p===g.ctrl;
    b.vx=p.vx*1.02+Math.cos(p.fa)*18;
    b.vy=p.vy*1.02+Math.sin(p.fa)*18;
    touchBall(b,p);
    b.lock=hu?.4:.18;
    p.cd=hu?.04:.07
  }
}
function ballMove(dt,net) {
  const b=G.ball;
  b.x+=b.vx*dt;
  b.y+=b.vy*dt;
  // Rolling resistance plus speed-dependent drag, in pitch units per second.
  const speed=Math.hypot(b.vx,b.vy);
  const f=speed?Math.max(0,1-dt*(38/speed+.38+.00052*speed)):0;
  b.vx*=f;
  b.vy*=f;
  if(Math.hypot(b.vx,b.vy)<6)b.vx=b.vy=0;
  if(net) {
    if((b.x<-26||b.x>W+26)&&!G.netImpact){
      G.netImpact={side:b.x<0?-1:1,y:b.y,power:cl(Math.abs(b.vx)/23,6,18),time:G.motionTime}
    }
    if(b.x<-26) {
      b.x=-26;
      b.vx*=-.2
    }
    if(b.x>W+26) {
      b.x=W+26;
      b.vx*=-.2
    }
    b.y=cl(b.y,GY0+3,GY1-3)
  }
}
const rf=(v,lo,hi)=>v<lo?cl(2*lo-v,lo,hi):v>hi?cl(2*hi-v,lo,hi):v;
function restart(ti,x,y,gk,sidel,corner) {
  G.ball.assist=null;G.ball.passFrom=null;G.ball.onTarget=false;
  const g=G,b=g.ball,Tm=g.tm[ti],tk=gk?Tm.pl[0]:Tm.pl.slice(1).sort((a,c)=>dist(a,{x,y})-dist(c,{x,y}))[0];
  if(!gk) {
    x=cl(x,18,W-18);
    y=cl(y,18,H-18)
  }
  let dx=W/2-x,dy=H/2-y;
  if(!gk&&(y<=18||y>=H-18)&&x>18&&x<W-18)dx=0;
  const m=Math.hypot(dx,dy)||1;
  dx/=m;
  dy/=m;
  Object.assign(b,{x,y,vx:0,vy:0,team:ti,lock:0});
  const o=gk?10:-12;
  g.off=null;
  g.adv=null;
  tk.x=x+dx*o;
  tk.y=y+dy*o;
  tk.vx=tk.vy=0;
  tk.cd=0;
  tk.fa=Math.atan2(dy,dx);
  for(const q of g.tm[1-ti].pl) {
    const d=dist(q,b);
    if(d<100&&q.role!=='G') {
      q.x=rf(b.x+(q.x-b.x)/(d||1)*100,4,W-4);
      q.y=rf(b.y+(q.y-b.y)/(d||1)*100,4,H-4)
    }
  }
  if(ti===0&&!gk)g.ctrl=tk;
  g.throw=null;
  g.throwT=0;
  g.throwKind=null;
  g.showMate=null;
  if(gk)startGoalKick(g,tk);
  else if(sidel||corner) {
    g.throw=tk;
    g.throwKind=corner?'corner':'sidel';
    if(corner)cornerSetup(ti,tk);
    else throwShow(tk);
    msg(corner?'Córner · debes pasar':'Saque lateral · debes pasar')
  }
  g.mode='rs';
  g.wait=corner?1.1:.8;
  sfx.whistle();
  return tk
}
function freekick(ti,x,y) {
  G.ball.assist=null;G.ball.passFrom=null;G.ball.onTarget=false;
  const g=G,tk=restart(ti,x,y),T=g.tm[ti],O=g.tm[1-ti],og=T.dir>0?W:0,b=g.ball,dg=Math.hypot(og-b.x,H/2-b.y);
  if(dg<420&&dg>120) {
    const a=Math.atan2(H/2-b.y,og-b.x);
    O.pl.filter(q=>q.role!=='G').sort((p,q)=>dist(p,b)-dist(q,b)).slice(0,3).forEach((q,i)=> {
      q.x=rf(b.x+Math.cos(a)*90-Math.sin(a)*(i-1)*20,4,W-4);q.y=rf(b.y+Math.sin(a)*90+Math.cos(a)*(i-1)*20,4,H-4);q.vx=q.vy=0
    })
  }
  g.pen=tk;
  g.fk=1;
  g.wait=1.6;
  msg('Tiro libre · '+T.t.a)
}
const CELEBRATION_SECONDS=3.4;
const REPLAY_INTERVAL=1/60,REPLAY_SPEED=.70;
function drawNumber(n,x,y){
  ctx.font='bold 9px sans-serif';
  ctx.textAlign='center';
  ctx.lineWidth=2.5;
  ctx.strokeStyle='#101722';
  ctx.strokeText(n,x,y+3);
  ctx.fillStyle='#fff';
  ctx.fillText(n,x,y+3)
}

// Sample at display time, without modifying the recorded poses or live physics.
function replayFrame(g){
  const a=g.rep[g.repi],b=g.rep[g.repi+1];
  if(!b)return a;
  const motionTime=g.rep[0].motionTime+g.rept;
  const t=cl((motionTime-a.motionTime)/(b.motionTime-a.motionTime||1),0,1);
  if(!t)return a;
  const mix=(x,y)=>x+(y-x)*t;
  // Restarts and substitutions can teleport a player or the ball.
  if(b.motionTime-a.motionTime>.1||Math.hypot(a.bx-b.bx,a.by-b.by)>85)return a;
  const p=a.p.map((pose,i)=>{
    const [x,y,angle,team,role,n,slide,gloves,jump,slot]=pose,q=b.p[i];
    if(!q||team!==q[3]||slot!==q[9]||n!==q[5]||Math.hypot(x-q[0],y-q[1])>42)return pose;
    const delta=q[2]-angle;
    const facing=angle+t*Math.atan2(Math.sin(delta),Math.cos(delta));
    const hands=gloves&&q[7]?gloves.map((v,j)=>({
      x:mix(v.x,q[7][j].x),y:mix(v.y,q[7][j].y)
    })):gloves;
    return [mix(x,q[0]),mix(y,q[1]),facing,team,role,n,slide,hands,mix(jump,q[8]),slot]
  });
  return {motionTime,netImpact:a.netImpact,bx:mix(a.bx,b.bx),by:mix(a.by,b.by),p}
}
function captureReplay(g,frames,force=false){
  const last=frames[frames.length-1];
  if(last&&!force&&g.motionTime-last.motionTime<REPLAY_INTERVAL-1e-6)return;
  frames.push({
    motionTime:g.motionTime,netImpact:g.netImpact,
    bx:g.ball.x,by:g.ball.y,
    p:g.all.map(q=>{
      const [x,y,a,jump]=discPose(q);
      return [x,y,a,q.tm,q.role,q.n,q.slT>0?1:0,q.role==='G'?keeperPoints(q):null,jump,q.i]
    })
  })
}
function goal(ti) {
  const g=G,T=g.tm[ti];
  if(g.train) {
    g.tr.g++;
    sfx.goal();
    g.cheerUntil=performance.now()/1000+2;
    g.netImpact={side:1,y:g.ball.y,power:13,time:g.motionTime};
    trNext('¡GOL!');
    return
  }
  g.netImpact=null;
  T.score++;
  g.cheerUntil=performance.now()/1000+4;
  const l=g.ball.last,sc=l&&l.tm===ti?l:null;
  g.goals.push({t:ti,m:minute(),n:sc?sc.n:null,nm:sc?sc.nm:null,pid:sc?sc.pid||null:null});
  if(sc) {
    sc.record.goals++;
    if(g.ball.assist?.to===sc.record)g.ball.assist.from.assists=(g.ball.assist.from.assists||0)+1;
  }
  g.sc=sc;
  g.scT=ti;
  g.celeb=Math.random()*4|0;
  // Preserve the approach and explicitly record the crossing before the celebration.
  g.rep=S.rep!==0?g.rec:null;
  if(g.rep)captureReplay(g,g.rep,true);
  g.rec=[];
  const fn=S.fx===0?25:90;
  for(let i=0;i<fn;i++)g.fx.push({x:g.ball.x,y:g.ball.y,vx:(Math.random()-.5)*10,vy:-Math.random()*8,l:70+Math.random()*40,c:i%2?T.k.a:T.k.b});
  g.mode='goal';
  g.wait=CELEBRATION_SECONDS;
  g.concede=1-ti;
  $('#bn h1').textContent='¡GOL!';
  $('#bn p').textContent=T.t.n+(sc?' · '+sc.nm:' · en propia puerta')+' · '+minute()+"'";
  $('#bn').classList.add('on');
  sfx.goal()
}
function bounds() {
  const g=G,b=g.ball;
  if(g.train) {
    if(b.x>W&&b.y>GY0&&b.y<GY1)goal(0);
    else if(b.x<0||b.x>W||b.y<0||b.y>H)trNext('Fuera');
    return
  }
  if(b.x<0||b.x>W) {
    if((Math.abs(b.y-GY0)<5||Math.abs(b.y-GY1)<5)&&((b.x<0&&b.vx<0)||(b.x>W&&b.vx>0))) {
      b.x=cl(b.x,1,W-1);
      b.vx*=-.55;
      b.vy+=(Math.random()-.5)*140;
      sfx.post();
      msg('¡Al palo!');
      return
    }
    if(b.y>GY0&&b.y<GY1) {
      const right=b.x>W;
      goal(right===(g.tm[0].dir>0)?0:1);
      return
    }
    const def=(b.x<0)===(g.tm[0].dir>0)?0:1,lt=b.last?b.last.tm:b.team;
    if(lt===def) {
      g.tm[1-def].corners++;
      restart(1-def,b.x<0?8:W-8,b.y<H/2?8:H-8,false,false,true)
    }else restart(def,b.x<0?45:W-45,H/2,true);
    return
  }
  if(b.y<0||b.y>H) {
    const lt=b.last?b.last.tm:b.team;
    restart(1-lt,cl(b.x,25,W-25),b.y<0?6:H-6,false,true)
  }
}
function msg(t) {
  const e=$('#ev');
  e.textContent=t;
  e.classList.add('on');
  clearTimeout(msg.t);
  msg.t=setTimeout(()=>e.classList.remove('on'),2400)
}
function expel(p) {
  const g=G,T=g.tm[p.tm];
  p.record.end=g.t;
  T.pl=T.pl.filter(q=>q!==p);
  g.all=g.all.filter(q=>q!==p);
  if(g.ctrl===p)g.ctrl=T.pl.filter(q=>q.role!=='G').sort((a,c)=>dist(a,g.ball)-dist(c,g.ball))[0]||T.pl[0]
}
function foul(p,v) {
  const g=G,T=g.tm[p.tm],mg=T.dir>0?0:W,r=Math.random();
  T.fouls++;
  const bh=Math.cos(v.fa-Math.atan2(p.y-v.y,p.x-v.x))>.5;
  let c=bh?(r<.06?2:r<.5?1:0):(r<.015?2:r<.16?1:0);
  if(c==1&&p.yc)c=2;
  if(c==2&&p.role==='G')c=1;
  if(c==1) {
    p.yc=1;
    T.yc++
  }else if(c==2)T.rc++;
  if(c)(g.ev=g.ev||[]).push({t:p.tm,m:minute(),n:p.nm,pid:p.pid||null,c});
  msg('Falta de '+p.nm+(bh?' por detrás':'')+(c==1?' 🟨':c==2?' 🟥 Expulsado':''));
  if(c)sfx.card();
  else sfx.whistle();
  if(c==2)expel(p);
  if(Math.abs(v.x-mg)<165&&Math.abs(v.y-H/2)<201)penalty(1-p.tm);
  else if(c<2&&!g.adv&&g.ball.team===1-p.tm&&Math.hypot(g.ball.vx,g.ball.vy)>60&&(v.x-W/2)*g.tm[1-p.tm].dir>0) {
    g.adv={t:1-p.tm,l:3,x:v.x,y:v.y};
    msg('¡Ventaja!')
  }else freekick(1-p.tm,v.x,v.y)
}
function penalty(ti) {
  G.ball.assist=null;G.ball.passFrom=null;G.ball.onTarget=false;
  const g=G,T=g.tm[ti],O=g.tm[1-ti],og=T.dir>0?W:0,d=T.dir,b=g.ball,tk=T.pl.find(p=>p.role==='F')||T.pl[1],gk=O.pl[0];
  Object.assign(b,{x:og-d*110,y:H/2,vx:0,vy:0,team:ti,lock:0,last:null});
  tk.x=b.x-d*26;
  tk.y=H/2;
  tk.vx=tk.vy=0;
  tk.cd=0;
  tk.fa=d>0?0:Math.PI;
  gk.x=og-d*8;
  gk.y=H/2;
  gk.vx=gk.vy=0;
  g.all.forEach(p=> {
    if(p!==tk&&p!==gk) {
      p.x=og-d*(230+Math.random()*60);p.y=60+Math.random()*(H-120);p.vx=p.vy=0
    }
  });
  g.pen=tk;
  g.ctrl=ti===0?tk:g.tm[0].pl[0];
  g.off=null;
  g.adv=null;
  g.throw=null;
  g.throwT=0;
  g.throwKind=null;
  g.showMate=null;
  g.mode='rs';
  g.wait=1.6;
  msg('¡PENAL!')
}
let PK=null;
function pkStart(cb) {
  PK={ur:[],rr:[],turn:0,cb,busy:0,m:''};
  pkUI()
}
function pkUI() {
  const p=PK,w=a=>a.map(x=>x?'⚽':'✖').join(' ')||'—',n=k=>p[k].filter(Boolean).length;
  $('#pkb').textContent=`${T[G.ids[0]].a} ${n('ur')} - ${n('rr')} ${T[G.ids[1]].a}`;
  $('#pkt').innerHTML=`<p>${w(p.ur)}<br>${w(p.rr)}</p><p>${p.m}</p><b>${p.turn?'Rival dispara: elige hacia dónde te lanzas':'Tu disparo: elige dirección'}</b>`;
  $('#pks').classList.add('on')
}
function pkKick(d) {
  const p=PK,o=Math.random()*3|0,s=p.turn?o:d,k=p.turn?d:o,r=Math.random(),goal=s!==k?r>.1:r>.88;
  sfx.shot();
  const L=$('#pkl'),K=$('#pkk'),X=[16,50,84];
  L.style.transition=K.style.transition='none';
  L.style.left=K.style.left='50%';
  L.style.bottom='0px';
  K.style.transform='none';
  void L.offsetWidth;
  L.style.transition=K.style.transition='';
  requestAnimationFrame(()=> {
    K.style.left=X[k]+'%';K.style.transform='rotate('+(k-1)*35+'deg)';L.style.left=X[s]+'%';L.style.bottom=(s==k?45:goal?35:150)+'px'
  });
  (p.turn?p.rr:p.ur).push(goal);
  p.m=goal?'¡GOL!':(s==k?'¡Parado!':'Fuera');
  const ug=p.ur.filter(Boolean).length,rg=p.rr.filter(Boolean).length,ul=p.ur.length,rl=p.rr.length,done=ul<=5&&rl<=5?(ug>rg+5-rl||rg>ug+5-ul):(ul==rl&&ug!=rg);
  p.turn^=1;
  pkUI();
  if(done) {
    p.busy=1;
    $('#pkt').innerHTML+='<p>Fin de la tanda</p>';
    setTimeout(()=> {
      $('#pks').classList.remove('on');p.cb(ug>rg?0:1,ug,rg)
    },1600)
  }
}
$('#pks').onclick=e=>{if(e.target.dataset.d!=null&&PK&&!PK.busy)pkKick(+e.target.dataset.d)};
function step(dt) {
  const g=G,b=g.ball,m=g.mode;
  g.motionTime=(g.motionTime||0)+dt;
  for(const p of g.all){
    p.bump=Math.max(0,(p.bump||0)-dt);
    p.strike=Math.max(0,(p.strike||0)-dt);
    if(p.role==='G'){
      p.beforeSave={body:{x:p.x,y:p.y},gloves:keeperPoints(p)};
      p.reaction=b.onTarget?Math.max(0,(p.reaction||0)-dt):0;
      moveGloves(p,b,dt)
    }
  }
  if(m==='kick'||m==='rs') {
    g.wait-=dt;
    if(g.wait<=0){g.mode='play';$('#matchIntro').hidden=true}
    return
  }
  if(m==='ht') {
    g.wait-=dt;
    if(g.wait<=0)second();
    return
  }
  if(m==='pk')return;
  if(m==='ft') {
    g.wait-=dt;
    if(g.wait<=0&&!g.done) {
      if(g.career&&!g.tp) {
        g.tp=1;
        carDone(g);
        const tr=careerTrophy(g);
        if(tr) {
          trophyStart(g,tr);
          return
        }
      }
      g.done=1;
      results()
    }
    return
  }
  if(m==='trophy') {
    trophyTick(g,dt);
    return
  }
  if(m==='rep') {
    g.rept=(g.rept||0)+dt*REPLAY_SPEED;
    const time=(g.rep?.[0]?.motionTime||0)+g.rept;
    while(g.rep?.[g.repi+1]?.motionTime<=time)g.repi++;
    if(!g.rep||time>=g.rep[g.rep.length-1].motionTime+REPLAY_INTERVAL) {
      g.rep=null;
      if(g.half===3) {
        g.mode='ft';
        g.wait=.2
      }else kickoff(g.concede)
    }
    return
  }
  if(m==='goal') {
    g.wait-=dt;
    if(g.wait<1.8)$('#bn').classList.remove('on');
    ballMove(dt,true);
    if(g.sc) {
      const cb=g.celeb||0,cx=cb===3?g.sc.x:(g.sc.x<W/2?24:W-24),cy=cb===3?(g.sc.y<H/2?14:H-14):(g.sc.y<H/2?28:H-28),tx=cb===1?cl(g.sc.x,140,W-140):cx,ty=cb===1?cl(g.sc.y,110,H-110):cy,d=dist(g.sc,{x:tx,y:ty});
      if(cb===2) {
        g.sc.fa+=dt*14;
        if(Math.random()<.28)g.fx.push( {
          x:g.sc.x,y:g.sc.y,vx:(Math.random()-.5)*6,vy:-Math.random()*5,l:35,c:Math.random()<.5?g.tm[g.scT].k.a:'#ffd54a'
        })
      }else if(d>14) {
        accel(g.sc,(tx-g.sc.x)/d*200,(ty-g.sc.y)/d*200,dt,5);
        g.sc.fa=Math.atan2(ty-g.sc.y,tx-g.sc.x)
      }else if(cb===0&&!g.sc._sl) {
        g.sc._sl=1;
        g.sc.slT=.55
      }else if(cb===3) {
        g.sc.fa=cy<H/2?-Math.PI/2:Math.PI/2
      }
      g.sc.slT-=dt
    }
    if(Math.random()<.08) {
      const bx=Math.random()*W,by=Math.random()*H*.6,k=g.tm[g.scT].k;
      for(let i=0;i<24;i++) {
        const a=i/24*6.28;
        g.fx.push({x:bx,y:by,vx:Math.cos(a)*4,vy:Math.sin(a)*4-1,l:50,c:i%2?k.a:'#ffd54a'})
      }
    }
    if(g.sc)for(const p of g.tm[g.scT].pl) {
      const d=dist(p,g.sc);
      if(p!==g.sc&&d>32) {
        accel(p,(g.sc.x-p.x)/d*135,(g.sc.y-p.y)/d*135,dt,4);
        p.fa=Math.atan2(g.sc.y-p.y,g.sc.x-p.x)
      }
    }
    if(g.rep&&g.wait>=CELEBRATION_SECONDS/2)captureReplay(g,g.rep);
    if(g.wait<=0) {
      $('#bn').classList.remove('on');
      if(g.sc)delete g.sc._sl;
      if(g.rep&&g.rep.length>8) {
        g.mode='rep';
        g.rept=0;
        g.repi=0
      }else if(g.half===3) {
        g.mode='ft';
        g.wait=.2
      }else kickoff(g.concede)
    }
    return
  }
  g.t+=dt;
  g.tm[b.team].poss+=dt;
  checkChants(g,false);
  for(const p of g.all) {
    p.cd-=dt;
    p.boost-=dt;
    const sv=Math.hypot(p.vx,p.vy);
    p.ph=(p.ph||0)+dt*sv*.05;
    p.slT-=dt;
    p.slC-=dt;
    p.ent-=dt;
    if(g.career&&sv>PS*1.05)p.record.effort=(p.record.effort||0)+4*dt/(g.L*60);
    p.st=cl(p.st-(sv>PS*1.05?dt*.02:sv>40?dt*.004:-dt*.03),0,1)
  }
  b.lock-=dt;
  if(g.gh) {
    g.gh.forEach(q=> {
      const d=Math.hypot(q.bx-q.x,q.by-q.y)||1;q.x+=(q.bx-q.x)/d*170*dt;q.y+=(q.by-q.y)/d*170*dt;q.l-=dt
    });
    g.gh=g.gh.filter(q=>q.l>0)
  }
  if(g.train&&g.mode==='play') {
    const q=g.tr,mv=q.kicked||(g.train==='shoot'&&b.last!=null);
    if(mv) {
      q.t=(q.t||0)+dt;
      q.idle=Math.hypot(b.vx,b.vy)<8?(q.idle||0)+dt:0;
      if(q.idle>1.6||q.t>10)trNext(b.team===1?'¡Parada!':'Fallo')
    }else {
      q.wt=(q.wt||0)+dt;
      if(q.wt>25)trNext('Fallo')
    }
  }
  if(g.mode==='play'&&slideCheck())return;
  if(g.adv) {
    g.adv.l-=dt;
    if(b.team!==g.adv.t&&b.lock<=0) {
      const a=g.adv;
      g.adv=null;
      freekick(a.t,a.x,a.y);
      return
    }
    if(g.adv.l<=0)g.adv=null
  }
  g.holder=null;
  let hd=22;
  for(const p of g.all) {
    const d=dist(p,b);
    if(d<hd) {
      hd=d;
      g.holder=p
    }
  }
  for(let i=0;i<2;i++) {
    const c=g.tm[i].pl.filter(p=>p.role!=='G'&&p!==g.ctrl).sort((a,c)=>dist(a,b)-dist(c,b)),pv=g.ch[i]&&g.ch[i][0];
    g.ch[i]=(pv&&c.length>1&&c[0]!==pv&&c.includes(pv)&&dist(pv,b)<dist(c[0],b)+45)?[pv,c.find(q=>q!==pv)]:c.slice(0,2)
  }
  g.sw-=dt;
  g.msw=(g.msw||0)-dt;
  if(g.sw<=0) {
    g.sw=.4;
    if(b.team===1&&g.msw<=0&&!g.pen) {
      const q=g.tm[0].pl.filter(p=>p.role!=='G').sort((a,c)=>dist(a,b)-dist(c,b))[0];
      if(q&&q!==g.ctrl&&dist(q,b)<dist(g.ctrl,b)-30)g.ctrl=q
    }
  }
  if(g.pen) {
    g.pt=(g.pt||0)+dt;
    if(g.pt>9) {
      g.pen=0;
      g.fk=0
    }
  }else g.pt=0;
  if(g.throw) {
    const tk=g.throw,th=g.throwT=(g.throwT||0)+dt;
    b.lock=Math.max(b.lock,.4);
    tk.vx=tk.vy=0;
    if(g.throwKind==='corner')for(const q of g.tm[tk.tm].pl)if(q!==tk&&q.role!=='G')q.vx=q.vy=0;
    if(g.throwKind==='goal'){
      protectGoalKick(g);
      if(th>(tk.tm?1:4))releaseGoalKick(g)
    }else if(tk.tm===0) {
      const d=inDir();
      if(d.x||d.y)tk.fa=Math.atan2(d.y,d.x);
      if(th>4)throwIn(tk)
    }else if(th>.7)throwIn(tk)
  }
  if(g.ctrl&&g.ctrl!==g.throw)human(dt);
  if(g.pen&&g.pen.tm===1) {
    const k=g.pen,og=g.tm[1].dir>0?W:0;
    g.fk&&Math.abs(k.x-og)>360?doPass(k,DF[S.diff]):doShoot(k,DF[S.diff],null,g.fk?.06:undefined)
  }
  const restartTeam=g.throw&&(g.throwKind==='corner'||g.throwKind==='goal')?g.tm[g.throw.tm]:null;
  for(const p of g.all)if(p!==g.ctrl&&p!==g.throw&&!(restartTeam===g.tm[p.tm]&&p.role!=='G')&&!(g.pen&&p!==g.pen&&p.role!=='G'))ai(p,dt);
  if(g.throw&&g.throwKind==='corner') {
    const tk=g.throw,mz=90;
    for(const q of g.tm[1-tk.tm].pl) {
      if(q.role==='G')continue;
      const qx=q.x-tk.x,qy=q.y-tk.y,qd=Math.hypot(qx,qy);
      if(qd<mz) {
        q.x=tk.x+(qd>.01?qx/qd:1)*mz;
        q.y=tk.y+(qd>.01?qy/qd:0)*mz;
        q.vx=q.vy=0
      }
    }
  }
  if(g.throw&&g.throwKind==='sidel') {
    const tk=g.throw,sh=g.showMate,iy=tk.y<H/2?1:-1,mz=64;
    if(sh) {
      sh.tx=sh.hx;
      sh.ty=sh.hy;
      sh.sx=sh.hx;
      sh.sy=sh.hy;
      sh.run=true
    }
    for(const q of g.all) {
      if(q===tk)continue;
      const qx=q.x-tk.x,qy=q.y-tk.y,qd=Math.hypot(qx,qy);
      if(qd<mz) {
        q.x=cl(tk.x+(qd>.01?qx/qd:0)*mz,4,W-4);
        q.y=cl(tk.y+(qd>.01?qy/qd:iy)*mz,4,H-4);
        q.vx=q.vy=0
      }
    }
  }
  const N=g.all.length;
  for(let i=0;i<N;i++)for(let j=i+1;j<N;j++) {
    const a=g.all[i],c=g.all[j],d=dist(a,c);
    if(d<2*R-2&&d>0) {
      bumpPlayers(a,c,d);
      const k=(2*R-2-d)/2/d;
      a.x-=(c.x-a.x)*k;
      a.y-=(c.y-a.y)*k;
      c.x+=(c.x-a.x)*k;
      c.y+=(c.y-a.y)*k
    }
  }
  for(const p of g.all) {
    const T=g.tm[p.tm],mg=T.dir>0?0:W;
    p.x=cl(p.x,4,W-4);
    p.y=p.ent>0?cl(p.y,4,H+40):cl(p.y,4,H-4);
    if(p.role==='G'&&!(p.ent>0)) {
      if(g.pen&&!g.fk) {
        p.x=mg+T.dir*8;
        p.y=cl(p.y,GY0+10,GY1-10)
      }else {
        p.x=cl(p.x,Math.min(mg,mg+T.dir*200),Math.max(mg,mg+T.dir*200));
        p.y=cl(p.y,150,H-150)
      }
    }
    if(g.pen&&!g.fk&&p===g.ctrl&&p===g.pen) {
      const d=dist(p,b);
      if(d>34) {
        p.x=b.x+(p.x-b.x)/d*34;
        p.y=b.y+(p.y-b.y)/d*34
      }
    }
    if(p.vx||p.vy)if(Math.hypot(p.vx,p.vy)>35&&p!==g.ctrl&&!(p.slT>0)) {
      let dd=Math.atan2(p.vy,p.vx)-p.fa;
      dd=Math.atan2(Math.sin(dd),Math.cos(dd));
      p.fa+=dd*.2
    }
  }
  if(g.throwKind==="goal"){protectGoalKick(g);return}
  const prev={x:b.x,y:b.y};
  ballMove(dt);
  contacts(dt,prev);
  if(!g.train&&S.rep!==0){
    if(b.x>=0&&b.x<=W)captureReplay(g,g.rec);
    while(g.rec.length&&g.motionTime-g.rec[0].motionTime>2.6)g.rec.shift()
  }
  bounds();
  if(g.mode!=='play')return;
  if(g.half===1&&g.t>=g.L*30) {
    g.mode='ht';
    g.wait=4.5;
    $('#hb').innerHTML=`${g.tm[0].t.a} ${g.tm[0].score} - ${g.tm[1].score} ${g.tm[1].t.a}`;
    $('#hb').innerHTML+='<div style="font:15px system-ui;color:var(--m)">Posesión '+Math.round(g.tm[0].poss/((g.tm[0].poss+g.tm[1].poss)||1)*100)+'% · Remates '+g.tm[0].shots+'-'+g.tm[1].shots+' · Faltas '+g.tm[0].fouls+'-'+g.tm[1].fouls+'</div>';
    $('#ht').classList.add('on');
    sfx.half()
  }
  else if(g.half===2&&g.t>=g.L*60) {
    const tied=g.agg!=null?(g.tm[0].score-g.tm[1].score+g.agg)===0:g.tm[0].score==g.tm[1].score;
    if((TOUR||g.needW)&&tied) {
      g.half=3;
      g.otEnd=g.t+g.L*20;
      $('#bn h1').textContent='PRÓRROGA';
      $('#bn p').textContent='Gol de oro';
      $('#bn').classList.add('on');
      setTimeout(()=>{if(G===g&&g.mode!=='goal')$('#bn').classList.remove('on')},2200);
      kickoff(1);
      sfx.half()
    }else {
      g.mode='ft';
      g.wait=2;
      g.t=g.L*60;
      sfx.end()
    }
  }else if(g.half===3&&g.t>=g.otEnd) {
    g.mode='pk';
    sfx.end();
    pkStart((w,u,r)=> {
      g.pkw=w;g.pks=u+'-'+r;g.mode='ft';g.wait=1
    })
  }
}
function results() {
  chantStop();
  const g=G,[a,c]=g.tm,tp=a.poss+c.poss||1;
  $('#rb').innerHTML=`${crest(a.t,a.k)}<span>${a.score} - ${c.score}</span>${crest(c.t,c.k)}`;
  const gl=i=>g.goals.filter(x=>x.t==i).map(x=>`${x.nm||'Propia puerta'} ${x.m}'`).join('<br>')||'—';
  $('#rg').innerHTML=`<div><b>${a.t.n}</b><br>${gl(0)}</div><div style="text-align:right"><b>${c.t.n}</b><br>${gl(1)}</div>`;
  const row=(n,x,y,pc)=> {
    const s=(x+y)||1;
    return`<b>${pc?Math.round(x/s*100)+'%':x}</b><div class=bar><i style="width:${x/s*100}%"></i><u style="width:${y/s*100}%"></u></div><b>${pc?Math.round(y/s*100)+'%':y}</b><span style="grid-column:1/4;color:var(--m);font-size:12px;margin-top:-8px">${n}</span>`
  };
  $('#rs').innerHTML=row('Posesión',a.poss,c.poss,1)+row('Remates',a.shots,c.shots)+row('Remates a puerta',a.sot,c.sot)+row('Córneres',a.corners,c.corners)+row('Faltas',a.fouls,c.fouls)+row('Amarillas',a.yc,c.yc)+row('Rojas',a.rc,c.rc)+row('Fuera de juego',a.off,c.off)+row('Pases',a.ps,c.ps)+row('Cambios',a.subs,c.subs);
  if(g.pkw!=null)$('#rb').insertAdjacentHTML('beforeend','<small style="font-size:16px;color:var(--m)">Penales '+g.pks+'</small>');
  const cr=!!g.career;
  if(cr)carDone(g);
  $('#ra').style.display=$('#rc').style.display=TOUR||cr?'none':'';
  $('#rn').style.display=TOUR||cr?'':'none';
  $('#rn').textContent=cr?'Volver al centro de gestión':'Continuar torneo';
  const ev=(g.ev||[]).map(e=>(e.c==2?'🟥':'🟨')+' '+e.n+' ('+g.tm[e.t].t.a+') '+e.m+"'").join(' · '),acc=(x,y)=>y?Math.round(x/y*100)+'%':'—';
  matchSheet(g);
  $('#rx').innerHTML=''+(a.shots||c.shots?'Puntería: '+a.t.a+' '+acc(a.sot,a.shots)+' · '+c.t.a+' '+acc(c.sot,c.shots)+'<br>':'')+(ev?'Tarjetas: '+ev+'<br>':'')+(g.half===3?'Resuelto en prórroga/penales':'');
  show('res');
  $('#res').scrollTop=0;
  $('#finalSheet').scrollLeft=0
}
$('#ra').onclick=()=>startMatch(...G.ids);
$('#rc').onclick=()=> {
  resetSel(0);
  show('clubs');
  initClubs()
};
let subOut=null,subIn=null;
const RL={G:'POR',D:'DEF',M:'MED',F:'DEL'};
function benchOf(T) {
  if(!T.bench)T.bench=[['G',12],['D',13],['D',2],['M',14],['F',15]].map(([role,n],i)=>({role,n,nm:PN(T.t,7+i),st:1}));
  return T.bench
}
function drawBench() {
  const g=G;
  [0,1].forEach(i=> {
    const T=g.tm[i],top=i===1,y0=top?-36:H+2,n=i?5:benchOf(T).length;ctx.fillStyle='#0b1118';ctx.fillRect(W/2-165,y0,330,34);ctx.fillStyle='rgba(120,170,220,.25)';ctx.fillRect(W/2-165,y0,330,34);ctx.fillStyle='#2a3a4d';ctx.fillRect(W/2-165,top?y0+30:y0,330,4);ctx.fillStyle='#5b4636';ctx.fillRect(W/2-155,top?y0+10:y0+18,310,6);for(let k=0;k<n;k++) {
      const x=W/2-(n-1)*26+k*52,y=top?y0+11:y0+19;ctx.fillStyle=T.k.a;ctx.fillRect(x-6,y-4,12,14);ctx.fillStyle='#f0c9a0';ctx.beginPath();ctx.arc(x,y-8,4.5,0,7);ctx.fill()
    }
  });
  (g.gh||[]).forEach(q=> {
    ctx.globalAlpha=Math.min(1,q.l);ctx.drawImage(g.tm[0].sp[0],q.x-SPH,q.y-SPH);ctx.globalAlpha=1
  })
}
function renderSub() {
  const T=G.tm[0],B=benchOf(T),o=T.pl[subOut],b=B[subIn],ok=o&&b&&T.subs<3&&(o.role==='G')===(b.role==='G');
  $('#subp').innerHTML='<div class=sbc><div><small>SALE</small>'+T.pl.map((p,i)=>`<div class="sbi ${subOut===i?'on':''}" data-o=${i}>${RL[p.role]} · ${p.nm} ${p.yc?'🟨':''}<i><s style="width:${p.st*100}%"></s></i></div>`).join('')+'</div><div><small>ENTRA (banquillo)</small>'+(B.length?B.map((x,i)=>`<div class="sbi ${subIn===i?'on':''}" data-i=${i}>${RL[x.role]} · ${x.nm}</div>`).join(''):'<div class=sbi>Sin jugadores</div>')+'</div></div><button class="btn pri" id=sbok '+(ok?'':'disabled')+'>Confirmar cambio ('+T.subs+'/3)</button>'+(o&&b&&(o.role==='G')!==(b.role==='G')?'<small style="color:var(--m)">El portero solo puede cambiarse por otro portero.</small>':'')
}
function pauseUI() {
  const T=G.tm[0];
  $('#pf').value=G.fm0;
  $('#ptac').value=G.tac0??1;
  subOut=subIn=null;
  $('#subp').style.display='none';
  $('#psb').textContent='Sustituciones ('+T.subs+'/3)';
  $('#psb').disabled=T.subs>=3
}
$('#pf').onchange=e=> {
  G.fm0=e.target.value;
  const f=FMS[G.fm0];
  G.tm[0].pl.forEach(p=> {
    const q=f[p.i];if(q)Object.assign(p,{fx:q[0],fy:q[1],role:q[2],n:p.sub?p.n:q[3]})
  })
};
$('#ptac').onchange=e=> {
  G.tac0=+e.target.value;
  msg('Táctica: '+TACN[G.tac0])
};
$('#psb').onclick=()=> {
  const v=$('#subp').style.display==='none';
  $('#subp').style.display=v?'block':'none';
  if(v) {
    subOut=subIn=null;
    renderSub()
  }
};
$('#subp').onclick=e=> {
  const el=e.target.closest('[data-o],[data-i],#sbok');
  if(!el||el.disabled)return;
  if(el.id==='sbok') {
    const T=G.tm[0],B=benchOf(T),p=T.pl[subOut],b=B[subIn];
    if(!p||!b||T.subs>=3)return;
    const old=p.nm;
    B.splice(subIn,1);
    (G.gh=G.gh||[]).push({x:p.x,y:p.y,bx:W/2-100,by:H+24,l:4});
    p.x=W/2-70;
    p.y=H+16;
    p.vx=p.vy=0;
    p.sx=undefined;
    p.ent=1.6;
    p.nm=b.nm;
    p.n=b.n;
    if(b.pid) {
      p.pid=b.pid;
    }
    p.record.end=G.t;
    G.records.push(matchProfile(p,T.t,b));
    p.record.start=G.t;
    p.sub=1;
    p.st=b.st??1;
    p.yc=0;
    T.subs++;
    msg('Cambio: entra '+p.nm+' por '+old);
    pauseUI();
    return
  }
  if(el.dataset.o!==undefined)subOut=+el.dataset.o;
  else subIn=+el.dataset.i;
  renderSub()
};
$('#pc').onclick=()=> {
  G.paused=false;
  $('#pause').classList.remove('on');
  if(chAu&&chOn)chAu.play().catch(()=>{})
};
$('#pr').onclick=()=> {
  chantStop();
  if(G.train)startTrain(G.train);
  else if(G.career) {
    rest();
    G.career.po?carPo():G.career.int?carInt():G.career.cup?carCup():carPlay()
  }else startMatch(...G.ids)
};
$('#pq').onclick=()=> {
  chantStop();
  if(G&&G.career)rest();
  G=null;
  TOUR=null;
  $('#pause').classList.remove('on');
  show('title')
};
addEventListener('keydown',e=> {
  if(rb) {
    if(e.code!=='Escape') {
      const o=Object.keys(S.keys).find(k=>k!==rb&&S.keys[k]===e.code);if(o)S.keys[o]=S.keys[rb];S.keys[rb]=e.code
    }rb=null;keyList();e.preventDefault();return
  }held[e.code]=true; if(scr!=='game'||!G)return;if(G.mode==='rep'&&(e.code==='Space'||e.code==='Escape')) {
    G.rep=null;if(G.half===3) {
      G.mode='ft';G.wait=.2
    }else kickoff(G.concede);e.preventDefault();return
  }if(e.code==='Escape'&&$('#set').classList.contains('on')) {
    $('#set').classList.remove('on');save();return
  }if(e.code==='Escape'&&G.mode!=='ft'&&G.mode!=='pk') {
    G.paused=!G.paused;$('#pause').classList.toggle('on',G.paused);if(chAu&&chOn) {
      if(G.paused)chAu.pause();else chAu.play().catch(()=>{})
    }if(G.paused)pauseUI();return
  } if(['Tab','Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.repeat||G.paused)return;if(S.keys.tac===e.code&&G.mode==='play') {
    G.tac0=((G.tac0??1)+1)%3;msg('Táctica: '+TACN[G.tac0]);return
  }for(const k of['pass','shoot','long','drib','swap','slide'])if(S.keys[k]===e.code)act(k)
});
addEventListener('keyup',e=>held[e.code]=false);
addEventListener('blur',()=>held={});
function trainOpen() {
  ainit();
  $('#trn').classList.add('on')
}
$('#trn').onclick=e=> {
  const k=e.target.dataset.t;
  if(k) {
    TOUR=null;
    startTrain(k)
  }
};
function startTrain(k) {
  startMatch(lastTeam,lastTeam===1?0:1,k);
  const g=G;
  g.L=1e5;
  g.tr={g:0,n:0};
  g.tm[0].pl=[g.tm[0].pl[0],g.tm[0].pl.find(p=>p.role==='F')];
  g.tm[1].pl=g.tm[1].pl.filter((p,i)=>i==0||(k==='fk'&&i>=3&&i<6));
  g.all=[...g.tm[0].pl,...g.tm[1].pl];
  g.ctrl=g.tm[0].pl[1];
  trSet()
}
function trSet() {
  G.ball.assist=null;G.ball.passFrom=null;G.ball.onTarget=false;
  const g=G,b=g.ball,t=g.tm[0].pl[1],gk=g.tm[1].pl[0];
  g.tr.t=g.tr.idle=g.tr.kicked=g.tr.wt=0;
  g.pen=0;
  g.fk=0;
  gk.vx=gk.vy=0;
  gk.x=W-24;
  gk.y=H/2;
  if(g.train==='pen')penalty(0);
  else if(g.train==='fk')freekick(0,W-(230+Math.random()*130),110+Math.random()*(H-220));
  else {
    Object.assign(b,{x:W*.55+Math.random()*W*.2,y:120+Math.random()*(H-240),vx:0,vy:0,team:0,lock:0,last:null});
    t.x=b.x-24;
    t.y=b.y;
    t.vx=t.vy=0;
    t.cd=0;
    t.fa=0;
    g.ctrl=t;
    g.mode='rs';
    g.wait=1;
    g.throw=null;
    g.throwT=0;
    g.throwKind=null;
    g.showMate=null
  }
}
function trNext(m) {
  G.tr.n++;
  msg(m);
  trSet()
}
/* ===== RENDER ===== */
function buildBG() {
  const c=document.createElement('canvas');
  c.width=W+BM*2;
  c.height=H+BM*2;
  const x=c.getContext('2d');
  x.translate(BM,BM);
  x.fillStyle='#090d12';
  x.fillRect(-BM,-BM,W+BM*2,H+BM*2);
  let sd=7;
  const r=()=>(sd=sd*16807%2147483647)/2147483647;
  for(let i=0;i<18000;i++) {
    const px=r()*(W+BM*2)-BM,py=r()*(H+BM*2)-BM;
    if(px>-54&&px<W+54&&py>-54&&py<H+54)continue;
    x.fillStyle=`hsl(${r()*360|0},${22+r()*32|0}%,${20+r()*28|0}%)`;
    x.fillRect(px,py,5,5)
  }
  const cn=crowdN().st;
  for(let i=0,n=0;i<cn*2&&n<cn;i++) {
    const px=r()*(W+BM*2)-BM,py=r()*(H+BM*2)-BM;
    if(px>-54&&px<W+54&&py>-54&&py<H+54)continue;
    x.fillStyle=bgCols[(r()*bgCols.length)|0];
    x.fillRect(px-2,py-3,4,6);
    x.fillStyle=SK[r()*4|0];
    x.fillRect(px-1.5,py-6,3,3);
    if(r()<.14) {
      x.fillStyle='#ddd';
      x.fillRect(px+3,py-13,1,9);
      x.fillStyle=r()<.2?'#fff':bgCols[(r()*4)|0];
      x.beginPath();
      x.moveTo(px+4,py-13);
      x.lineTo(px+11,py-11);
      x.lineTo(px+4,py-8);
      x.fill()
    }else if(r()<.18) {
      x.fillStyle=SK[r()*4|0];
      x.fillRect(px+2,py-9,1.5,6)
    }
    if(r()<.22) {
      x.fillStyle='rgba(255,255,255,.75)';
      x.fillRect(px-2,py-3,4,1.5)
    }
    n++
  }
  for(let k=0;k<44;k++) {
    x.strokeStyle=k%2?'rgba(255,255,255,.08)':'rgba(0,0,0,.22)';
    x.lineWidth=2;
    x.strokeRect(-58-k*5,-58-k*5,W+116+k*10,H+116+k*10)
  }
  x.fillStyle='#0009';
  for(let i=-90;i<W+90;i+=72) {
    x.fillRect(i,-118,4,64);
    x.fillRect(i,H+54,4,64)
  }
  for(let j=-80;j<H+80;j+=72) {
    x.fillRect(-118,j,64,4);
    x.fillRect(W+54,j,64,4)
  }
  x.fillStyle='#131b24';
  x.fillRect(-52,-52,W+104,H+104);
  x.fillStyle='#0b1118';
  x.fillRect(-52,-52,W+104,11);
  x.fillRect(-52,H+41,W+104,11);
  x.fillRect(-52,-52,11,H+104);
  x.fillRect(W+41,-52,11,H+104);
  x.fillStyle='#2ee66b';
  x.font='bold 7px sans-serif';
  const ads=['FOOTBALL ELITE','ELITE CUP','FAIR PLAY'];
  for(let i=0;i<W;i+=140) {
    x.fillText(ads[(i/140|0)%3],i+12,-44);
    x.fillText(ads[((i/140|0)+1)%3],i+32,H+49)
  }
  x.fillStyle='#2ee66b66';
  x.fillRect(-46,-45,W+92,2.5);
  x.fillRect(-46,H+42.5,W+92,2.5);
  for(let i=0;i<16;i++) {
    x.fillStyle=i%2?'#2c8c3d':'#268034';
    x.fillRect(-40+i*(W+80)/16,-40,(W+80)/16+1,H+80)
  }
  x.fillStyle='rgba(0,0,0,.06)';
  x.fillRect(-40,-40,W+80,8);
  x.fillRect(-40,H+32,W+80,8);
  x.fillStyle='#fff';
  for(let i=0;i<1800;i++) {
    x.globalAlpha=.05;
    x.fillRect(r()*(W+80)-40,r()*(H+80)-40,2,2)
  }
  x.globalAlpha=1;
  x.strokeStyle='#ffffffdd';
  x.lineWidth=3;
  const L=(a,b,c,d)=> {
    x.beginPath();
    x.moveTo(a,b);
    x.lineTo(c,d);
    x.stroke()
  },A=(a,b,rr,s,e)=> {
    x.beginPath();
    x.arc(a,b,rr,s,e);
    x.stroke()
  };
  x.strokeRect(0,0,W,H);
  L(W/2,0,W/2,H);
  A(W/2,H/2,91.5,0,7);
  x.fillStyle='#fff';
  x.beginPath();
  x.arc(W/2,H/2,4,0,7);
  x.fill();
  for(const s of[0,1]) {
    const f=s?-1:1,o=s?W:0;
    x.strokeRect(s?W-165:0,H/2-201,165,402);
    x.strokeRect(s?W-55:0,H/2-91,55,182);
    x.beginPath();
    x.arc(o+f*110,H/2,4,0,7);
    x.fill();
    A(o+f*110,H/2,91.5,s?Math.PI-.93:-.93,s?Math.PI+.93:.93);
    x.fillStyle='#0005';
    x.fillRect(s?W:-28,GY0+3,28,GY1-GY0-6);
    x.fillStyle='#ffffff30';
    x.fillRect(s?W:-28,GY0,28,GY1-GY0);
    x.lineWidth=3;
    x.strokeStyle='#ffffffdd'
  }
  for(const[cx,cy,a]of[[0,0,0],[W,0,1.57],[W,H,3.14],[0,H,4.71]])A(cx,cy,10,a,a+1.57);
  x.globalCompositeOperation='lighter';
  for(const[cx,cy]of[[-80,-80],[W+80,-80],[W+80,H+80],[-80,H+80]]) {
    const g=x.createRadialGradient(cx,cy,0,cx,cy,540);
    g.addColorStop(0,'rgba(255,255,225,.38)');
    g.addColorStop(1,'rgba(255,255,225,0)');
    x.fillStyle=g;
    x.fillRect(-BM,-BM,W+BM*2,H+BM*2)
  }
  x.globalCompositeOperation='source-over';
  for(const[cx,cy]of[[-96,-96],[W+96,-96],[W+96,H+96],[-96,H+96]]) {
    x.fillStyle='#1c242e';
    x.fillRect(cx-15,cy-15,30,30);
    x.strokeStyle='#3a4a5e';
    x.lineWidth=1.5;
    x.strokeRect(cx-15,cy-15,30,30);
    for(let i=0;i<9;i++) {
      x.fillStyle='#fffbe0';
      x.beginPath();
      x.arc(cx-8+i%3*8,cy-8+(i/3|0)*8,2.6,0,7);
      x.fill()
    }
  }
  return c
}
let bgPat=null;
function crowdTile() {
  const c=document.createElement('canvas');
  c.width=c.height=160;
  const x=c.getContext('2d');
  x.fillStyle='#090d12';
  x.fillRect(0,0,160,160);
  for(let i=0;i<480;i++) {
    x.fillStyle=`hsl(${Math.random()*360|0},${18+Math.random()*32|0}%,${16+Math.random()*26|0}%)`;
    x.fillRect(Math.random()*156,Math.random()*156,4,4)
  }
  return c
}
function draw() {
  const dpr=Math.min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight;
  if(cv.width!==w*dpr||cv.height!==h*dpr) {
    cv.width=w*dpr;
    cv.height=h*dpr
  }
  ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle='#050709';
  ctx.fillRect(0,0,cv.width,cv.height);
  const s=Math.min(w/(W+108),(h-64)/(H+76)),ox=(w-W*s)/2,oy=64+(h-64-H*s)/2;
  ctx.setTransform(s*dpr,0,0,s*dpr,ox*dpr,oy*dpr);
  if(!bgPat)bgPat=ctx.createPattern(crowdTile(),'repeat');
  ctx.fillStyle=bgPat;
  ctx.fillRect((0-ox)/s-2,(0-oy)/s-2,w/s+4,h/s+4);
  ctx.drawImage(bg,-BM,-BM);
  const replay=G.mode==='rep'&&G.rep?replayFrame(G):null;
  paintNets(replay||G);
  drawBench();
  const g=G,b=g.ball,tt=performance.now()/1000,ch=(g.cheerUntil||0)>tt?1:0,vx0=(0-ox)/s-16,vx1=(w-ox)/s+16,vy0=(0-oy)/s-16,vy1=(h-oy)/s+16;
  for(const f of g.fans) {
    if(f.x<vx0||f.x>vx1||f.y<vy0||f.y>vy1)continue;
    const o=Math.sin(tt*(4+ch*4)+f.p)*(1.5+ch*4);
    ctx.fillStyle=f.c;
    ctx.fillRect(f.x-2,f.y-3-o,4,6);
    ctx.fillStyle=f.sk;
    ctx.fillRect(f.x-1.5,f.y-6-o,3,3);
    if(f.sc) {
      ctx.fillStyle='#fffd';
      ctx.fillRect(f.x-2,f.y-3-o,4,1.5)
    }
    if(f.f||(ch&&f.p>3)) {
      ctx.fillStyle=f.sk;
      ctx.fillRect(f.x+2,f.y-9-o,1.5,6)
    }
    if(f.fl||(ch&&f.p>5)) {
      const wv=Math.sin(tt*7+f.p)*1.3,k=g.tm[f.ft].k;
      ctx.fillStyle='#e8e8e8';
      ctx.fillRect(f.x+3,f.y-16-o,1,11);
      ctx.fillStyle=k.a;
      ctx.beginPath();
      ctx.moveTo(f.x+4,f.y-16-o);
      ctx.lineTo(f.x+12+wv,f.y-13.5-o);
      ctx.lineTo(f.x+4,f.y-10.5-o);
      ctx.fill();
      ctx.fillStyle=k.b;
      ctx.fillRect(f.x+4,f.y-14.2-o,3.5,1)
    }
  }
  for(let i=0;i<8;i++) {
    const k=g.tm[i&1].k,x0=60+i*125,w=Math.sin(tt*2+i)*3;
    for(const y0 of[-80,H+62]) {
      ctx.fillStyle=k.a;
      ctx.fillRect(x0,y0+w,90,14);
      ctx.fillStyle=k.b;
      ctx.fillRect(x0,y0+7+w,90,4)
    }
  }
  for(const[cx,cy]of[[0,0],[W,0],[W,H],[0,H]]) {
    const wv=Math.sin(tt*5+cx+cy)*2;
    ctx.fillStyle='#f5c518';
    ctx.fillRect(cx-1,cy-16,2,16);
    ctx.fillStyle='#e22';
    ctx.beginPath();
    ctx.moveTo(cx+1,cy-16);
    ctx.lineTo(cx+11,cy-13+wv);
    ctx.lineTo(cx+1,cy-10);
    ctx.fill()
  }
  if(g.mode==='rep'&&g.rep) {
    const rf=replay;
    if(rf&&rf.p) {
      for(const[px,py,pfa,ptm,prole,pn,psl,gloves,jump]of rf.p) {
        ctx.fillStyle='rgba(0,0,0,.3)';
        ctx.beginPath();
        ctx.ellipse(px+3+jump*.25,py+4+jump,14-jump*.18,9-jump*.13,0,0,7);
        ctx.fill();
        if(gloves)drawGloves(gloves,g.tm[ptm].glove);
        if(psl) {
          ctx.save();
          ctx.translate(px,py);
          ctx.rotate(pfa);
          ctx.scale(1.35,.7);
          ctx.drawImage(g.tm[ptm].sp[prole==='G'?1:0],-SPH,-SPH);
          ctx.restore()
        }else ctx.drawImage(g.tm[ptm].sp[prole==='G'?1:0],px-SPH,py-SPH);
        drawNumber(pn,px,py);
        ctx.fillStyle='#f0c9a0';
        ctx.beginPath();
        ctx.arc(px+Math.cos(pfa)*8,py+Math.sin(pfa)*8,3.5,0,7);
        ctx.fill()
      }
      ctx.fillStyle='#ffd54a';
      ctx.beginPath();
      ctx.arc(rf.bx,rf.by,10,0,7);
      ctx.globalAlpha=.35;
      ctx.fill();
      ctx.globalAlpha=1;
      ctx.fillStyle='#fff';
      ctx.strokeStyle='#222';
      ctx.lineWidth=1.5;
      ctx.beginPath();
      ctx.arc(rf.bx,rf.by,7,0,7);
      ctx.fill();
      ctx.stroke()
    }
    ctx.fillStyle='#0b1118cc';
    ctx.fillRect(14,14,224,26);
    ctx.strokeStyle='#2ee66b';
    ctx.lineWidth=1.5;
    ctx.strokeRect(14,14,224,26);
    ctx.fillStyle='#2ee66b';
    ctx.font='bold 12px sans-serif';
    ctx.textAlign='left';
    ctx.fillText(controller.active?'↺ REPETICIÓN · ✕ / A saltar':'↺ REPETICIÓN · Espacio saltar',24,31);
    return
  }
  for(const p of g.all) {
    const [px,py,angle,jump]=discPose(p);
    ctx.save();
    ctx.fillStyle='rgba(0,0,0,'+(.3-jump*.01)+')';
    ctx.beginPath();
    ctx.ellipse(p.x+3+jump*.25,p.y+4,14-jump*.18,9-jump*.13,0,0,7);
    ctx.fill();
    if(p.role==='G')drawGloves(keeperPoints(p),g.tm[p.tm].glove);
    ctx.translate(px-p.x,py-p.y);
    if(p.slT>0) {
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(p.fa);
      ctx.scale(1.35,.7);
      ctx.drawImage(g.tm[p.tm].sp[p.role==='G'?1:0],-SPH,-SPH);
      ctx.restore()
    }else ctx.drawImage(g.tm[p.tm].sp[p.role==='G'?1:0],p.x-SPH,p.y-SPH);
    drawNumber(p.n,p.x,p.y);
    if(p.yc) {
      ctx.fillStyle='#fd0';
      ctx.fillRect(p.x+10,p.y-17,4,6)
    }
    ctx.fillStyle='#f0c9a0';
    ctx.beginPath();
    const reach=8+4*Math.sin(Math.PI*cl((p.boost||0)/.6,0,1));
    ctx.arc(p.x+Math.cos(angle)*reach,p.y+Math.sin(angle)*reach,3.5,0,7);
    if(reach>8){ctx.strokeStyle='#302118';ctx.lineWidth=1.2;ctx.stroke()}
    ctx.fill();
    ctx.restore()
  }
  const c=g.ctrl;
  if(c) {
    const [x,y]=discPose(c);
    ctx.save();
    ctx.translate(x-c.x,y-c.y);
    ctx.strokeStyle='#2ee66b';
    ctx.lineWidth=3;
    ctx.beginPath();
    ctx.arc(c.x,c.y,19,0,7);
    ctx.stroke();
    ctx.fillStyle='#fff';
    ctx.font='bold 12px sans-serif';
    ctx.textAlign='center';
    ctx.fillText(c.nm,c.x,c.y+34);
    ctx.fillStyle='#000a';
    ctx.fillRect(c.x-14,c.y+38,28,3);
    ctx.fillStyle=c.st>.3?'#2ee66b':'#f33';
    ctx.fillRect(c.x-14,c.y+38,28*c.st,3);
    ctx.fillStyle='#2ee66b';
    ctx.beginPath();
    ctx.moveTo(c.x,c.y-28);
    ctx.lineTo(c.x-7,c.y-38);
    ctx.lineTo(c.x+7,c.y-38);
    ctx.fill();
    ctx.restore()
  }
  if(g.throw) {
    const tk=g.throw,txt=g.throwKind==='goal'?(tk.tm?'SAQUE DE PORTERÍA':'SAQUE DE PORTERÍA · PASA '+Math.ceil(4-g.throwT)+' s'):g.throwKind==='corner'?(tk.tm===0?'CÓRNER · PASA':'CÓRNER'):(tk.tm===0?'SAQUE LATERAL · PASA':'SAQUE LATERAL');
    ctx.font='bold 10px sans-serif';
    ctx.textAlign='center';
    const tw=ctx.measureText(txt).width+18;
    const cx=cl(tk.x,tw/2,W-tw/2);
    ctx.fillStyle='#0b1118e6';
    ctx.fillRect(cx-tw/2,tk.y-64,tw,18);
    ctx.strokeStyle='#ffd54a';
    ctx.lineWidth=1.5;
    ctx.strokeRect(cx-tw/2,tk.y-64,tw,18);
    ctx.fillStyle='#ffd54a';
    ctx.fillText(txt,cx,tk.y-51);
    if(g.showMate&&tk.tm===0) {
      const q=g.showMate,pu=1+Math.sin(tt*6)*.1;
      ctx.strokeStyle='#ffd54a';
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(q.x,q.y,20*pu,0,7);
      ctx.stroke();
      ctx.fillStyle='#ffd54a';
      ctx.beginPath();
      ctx.moveTo(q.x,q.y-27);
      ctx.lineTo(q.x-6,q.y-37);
      ctx.lineTo(q.x+6,q.y-37);
      ctx.fill()
    }
  }
  ctx.fillStyle='rgba(0,0,0,.35)';
  ctx.beginPath();
  ctx.ellipse(b.x+2,b.y+3,7,4.5,0,0,7);
  ctx.fill();
  ctx.fillStyle='#fff';
  ctx.strokeStyle='#222';
  ctx.lineWidth=1.5;
  ctx.beginPath();
  ctx.arc(b.x,b.y,7,0,7);
  ctx.fill();
  ctx.stroke();
  if(g.mode==='trophy')drawTrophy(g,tt);
  for(let i=g.fx.length-1;i>=0;i--) {
    const f=g.fx[i];
    f.x+=f.vx;
    f.y+=f.vy;
    f.vy+=.2;
    if(--f.l<0) {
      g.fx.splice(i,1);
      continue
    }
    ctx.fillStyle=f.c;
    ctx.fillRect(f.x,f.y,4,4)
  }
  $('#g0').textContent=g.tm[0].score;
  $('#g1').textContent=g.tm[1].score;
  const gm=Math.min(90,g.t/(g.L*60)*90);
  $('#clk').textContent=String(gm|0).padStart(2,'0')+':'+String((gm%1)*60|0).padStart(2,'0');
  if(g.train)$('#clk').textContent='🎯 '+g.tr.g+'/'+g.tr.n;
  const ht=$('#htac');
  if(ht)ht.textContent=TACN[g.tac0??1]||'Equilibrado'
}
let last=performance.now();
(function loop(n) {
  const dt=Math.min(.033,(n-last)/1000)*(G?.mode==='rep'?1:S.speed);last=n;controller.poll(n);if(G&&scr==='game') {
    if(!G.paused)step(dt);draw()
  }requestAnimationFrame(loop)
})(last);
addEventListener('beforeunload',save);
