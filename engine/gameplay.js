/* Football Elite 2.2 · Match profiles are derived, never written to career saves. */
function matchProfile(p,club,source={}) {
  const base=source.ovr??({G:club.de,D:club.de,M:club.mi,F:club.at}[p.role]);
  let seed=17;
  for(const ch of (source.pid!=null?'career|'+source.pid:club.n+'|'+p.nm))seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
  const offsets={
    G:[-15,-30,-5,-8,0,6], D:[-2,-16,-3,-6,7,-25],
    M:[1,-3,7,4,-3,-28], F:[5,7,-3,4,-18,-30]
  }[source.role||p.role];
  const [pace,shot,pass,control,defense,reflex]=offsets.map(delta=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return cl(Math.round(base+delta+(seed%17)-8),25,99)
  });
  p.skills={pace,shot,pass,control,defense,reflex};
  p.record={tm:p.tm,nm:p.nm,skills:p.skills,goals:0,shots:0,target:0,passes:0,completed:0,saves:0,recoveries:0};
  return p.record
}
function initProfiles(g){
  g.records=g.all.map(p=>matchProfile(p,g.tm[p.tm].t,p))
}
function touchBall(b,p){
  if(b.passFrom && b.passFrom!==p.record && b.passFrom.tm===p.tm)b.passFrom.completed++;
  if(b.last && b.team!==p.tm && p.role!=='G')p.record.recoveries++;
  b.passFrom=null;
  b.onTarget=false;
  b.team=p.tm;
  b.last=p
}
function laneBlocked(p,x,y,opponents){
  const dx=x-p.x,dy=y-p.y,len=dx*dx+dy*dy||1;
  return opponents.some(o=>{
    const t=((o.x-p.x)*dx+(o.y-p.y)*dy)/len;
    return o.role!=='G'&&t>.04&&t<.97&&Math.hypot(o.x-p.x-t*dx,o.y-p.y-t*dy)<23
  })
}
function keeperContact(p,b,d,sp){
  const incoming=b.team!==p.tm;
  if(!incoming&&b.last===p&&sp===0)return;
  const skill=p.skills.reflex,D=p.tm?DF[S.diff]:DF[1];
  // Reflexes affect control and reach. A physical hit always stops or redirects the shot.
  const catchLimit=250+skill*1.65+(D.sv-.48)*100;
  const parry=incoming&&sp>100&&(sp>catchLimit||d>25||p.cd>0);
  if(incoming&&b.onTarget){p.record.saves++;sfx.save()}
  touchBall(b,p);
  if(parry){
    const dir=G.tm[p.tm].dir;
    const side=Math.sign(b.y-p.y)||Math.sign(b.vy)||1;
    const wide=cl(Math.abs(b.y-p.y)/30,0,1);
    b.vx=dir*sp*(.48-.23*wide);
    b.vy=side*sp*(.19+.39*wide);
    b.lock=.09;
    p.cd=.32
  }else{
    // Keep a caught ball within distribution range.
    b.x=p.x+G.tm[p.tm].dir*14;
    b.y=p.y;
    b.vx=b.vy=0;
    b.lock=.32;
    p.cd=.18;
    p.tx=p.x;p.ty=p.y
  }
  return true
}
function matchSheet(g,live){
  const host=$(live?'#liveSheet':'#finalSheet');
  host.replaceChildren();
  const headers=live?['Jugador','Ritmo','Tiro','Pase','Control','Defensa','Reflejos']:
    ['Jugador','Goles','Tiros','A puerta','Pases buenos / total','Recup.','Paradas','Nota'];
  const grade=r=>cl(6+r.goals*1.2+r.target*.18+r.completed*.08+r.recoveries*.15+r.saves*.45-(r.passes-r.completed)*.08,1,10);
  const best=g.records.reduce((a,b)=>grade(a)>=grade(b)?a:b);
  const summary=document.createElement('summary');
  summary.textContent=live?'Atributos de los equipos':'Estadísticas individuales'+(grade(best)>6?' · MVP '+best.nm+' ('+grade(best).toFixed(1)+')':'');
  host.append(summary);
  g.tm.forEach((team,i)=>{
    const table=document.createElement('table');
    table.createCaption().textContent=team.t.n;
    const row=values=>{
      const tr=table.insertRow();
      values.forEach(v=>tr.insertCell().textContent=v)
    };
    row(headers);
    for(const r of live?team.pl.map(p=>p.record):g.records.filter(r=>r.tm===i)){
      const s=r.skills;
      row(live?[r.nm,s.pace,s.shot,s.pass,s.control,s.defense,s.reflex]:
        [r.nm,r.goals,r.shots,r.target,r.completed+' / '+r.passes,r.recoveries,r.saves,grade(r).toFixed(1)])
    }
    host.append(table)
  });
  host.open=false
}

// Las coordenadas de los guantes se comparten entre dibujo, repetición y contacto.
function keeperPoints(p){
  const dir=G.tm[p.tm].dir;
  return [-1,1].map(side=>({
    x:p.x+dir*(10+(p.reach||0)),
    y:p.y+side*13+(p.lean||0)
  }))
}
function moveGloves(p,b,dt){
  const dir=G.tm[p.tm].dir,forward=(b.x-p.x)*dir;
  const incoming=!(p.reaction>0)&&b.team!==p.tm&&forward>0&&forward<175&&b.vx*dir<-65;
  const time=incoming?Math.min(.28,forward/Math.abs(b.vx)):0;
  const aim=b.y+b.vy*time-p.y;
  const reflex=p.skills.reflex;
  const blend=1-Math.exp(-dt*(9+reflex*.12));
  const stretch=incoming?cl(1.3-forward/145,0,1):0;
  p.reach=(p.reach||0)*(1-blend)+blend*stretch*(6+reflex*.07);
  p.lean=(p.lean||0)*(1-blend)+blend*stretch*cl(aim*.7,-8-reflex*.09,8+reflex*.09)
}
// Primer contacto de dos círculos en movimiento durante el fotograma.
function sweepTime(a,b,from,to,r){
  const x=a.x-from.x,y=a.y-from.y,u=b.x-to.x-x,v=b.y-to.y-y;
  const d=x*x+y*y-r*r;
  if(d<=0)return 0;
  const dot=x*u+y*v,s=u*u+v*v,disc=dot*dot-s*d;
  if(dot>=0||disc<0||!s)return Infinity;
  const t=d/(-dot+Math.sqrt(disc));
  return t<=1?t:Infinity
}
function keeperHit(p,b,prev){
  const before=p.beforeSave,gloves=keeperPoints(p);
  let t=sweepTime(prev,b,before.body,p,R+7);
  for(let i=0;i<2;i++)t=Math.min(t,sweepTime(prev,b,before.gloves[i],gloves[i],12));
  if(!Number.isFinite(t))return null;
  const x=prev.x+(b.x-prev.x)*t,y=prev.y+(b.y-prev.y)*t;
  return x<0||x>W?null:{x,y}
}
function drawGloves(points,color){
  ctx.save();
  ctx.lineWidth=1.5;
  ctx.strokeStyle='#12202b';
  ctx.fillStyle=color;
  for(const q of points){
    ctx.beginPath();ctx.arc(q.x,q.y,5,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle="#12202b";ctx.fillRect(q.x-2.5,q.y-1,5,2);ctx.fillStyle=color
  }
  ctx.restore()
}
function bumpPlayers(a,b,d){
  if(a.slT>0||b.slT>0||a.role==='G'||b.role==='G')return;
  const nx=(b.x-a.x)/d,ny=(b.y-a.y)/d;
  const speed=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
  if(speed<75||a.bump>0||b.bump>0)return;
  const force=Math.min(4,speed*.016);
  for(const p of [a,b]){
    p.bump=.22;
    p.pushX=nx*force*(p===a?-1:1);
    p.pushY=ny*force*(p===a?-1:1)
  }
}
function discPose(p){
  const celebrating=G.mode==='goal'&&p.tm===G.scT;
  const age=CELEBRATION_SECONDS-G.wait,star=p===G.sc;
  const jump=celebrating?Math.abs(Math.sin(age*(star?8:7)+p.i))*(star?14:7):0;
  const stride=Math.sin(p.ph||0)*Math.min(1,Math.hypot(p.vx,p.vy)/110);
  const u=1-(p.strike||0)/.28,kick=u<1?Math.sin(u*Math.PI*2)*6*(1-u):0;
  const push=Math.sin((p.bump||0)*Math.PI/.22);
  const spin=cl(1-(p.boost||0)/.6,0,1);
  const angle=p.fa+2*Math.PI*spin+(celebrating&&star?age*5:0);
  const fixed=p.slT>0||p.role==='G';
  return [fixed?p.x:p.x+kick*Math.cos(p.shotDir||0)+push*(p.pushX||0),
    fixed?p.y:p.y+stride-jump+kick*Math.sin(p.shotDir||0)+push*(p.pushY||0),
    fixed?p.fa:angle,jump]
}
function paintNets(g){
  ctx.save();
  for(const side of [-1,1]){
    const origin=side===1?W:0;
    const hit=g.netImpact;
    const age=hit?g.motionTime-hit.time:2;
    const wave=hit&&hit.side===side&&age<.75?hit.power*Math.sin(age*20)*Math.exp(-age*5):0;
    const depth=y=>28+(wave?wave*Math.exp(-(((y-hit.y)/32)**2))*Math.min(1,(y-GY0)/12,(GY1-y)/12):0);
    ctx.strokeStyle='#ffffffbc';ctx.lineWidth=1;ctx.beginPath();
    for(let y=GY0;y<=GY1;y+=10){ctx.moveTo(origin,y);ctx.lineTo(origin+side*depth(y),y)}
    for(let j=1;j<=4;j++){
      ctx.moveTo(origin+side*j*7,GY0);
      for(let y=GY0+5;y<=GY1;y+=5)ctx.lineTo(origin+side*depth(y)*j/4,y)
    }
    ctx.stroke();
    ctx.strokeStyle='#fff';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(origin+side*28,GY0);ctx.lineTo(origin,GY0);ctx.lineTo(origin,GY1);ctx.lineTo(origin+side*28,GY1);ctx.stroke()
  }
  ctx.restore()
}

// Guantes con contraste respecto al uniforme y al balón.
function gloveColor(kit){
  const palette=['#ff9a18','#25e8ef','#ff559c','#ffd633','#966aff'];
  return palette.reduce((best,c)=>cd(c,kit)>cd(best,kit)?c:best)
}
function protectGoalKick(g){
  const keeper=g.throw,dir=g.tm[keeper.tm].dir;
  keeper.x=g.ball.x-dir*21;
  keeper.y=g.ball.y;
  keeper.vx=keeper.vy=0;
  keeper.reach=keeper.lean=0;
  // Keep other defenders clear of the keeper and the short passing lane.
  for(const p of g.tm[keeper.tm].pl){
    if(p===keeper||p===g.showMate)continue;
    const dx=(p.x-g.ball.x)*dir,dy=p.y-g.ball.y;
    if(dx<118&&Math.abs(dy)<115){
      p.y=g.ball.y+(dy<0?-130:130);
      p.vy=0
    }
  }
  for(const p of g.tm[1-keeper.tm].pl){
    // Same boundaries as the painted penalty area, with space for the whole disc.
    const x=dir>0?p.x:W-p.x,dy=p.y-H/2;
    if(x>=165+R||Math.abs(dy)>=201+R)continue;
    if(165+R-x<=201+R-Math.abs(dy)){
      p.x=dir>0?165+R:W-165-R;
      p.vx=0
    }else{
      p.y=H/2+Math.sign(dy)*(201+R);
      p.vy=0
    }
  }
}
function startGoalKick(g,keeper){
  g.throw=keeper;
  g.throwKind='goal';
  g.ball.last=null;
  keeper.slT=0;
  if(!keeper.tm)g.ctrl=keeper;
  const dir=g.tm[keeper.tm].dir;
  const mates=g.tm[keeper.tm].pl.filter(q=>q!==keeper);
  const receiver=mates.sort((a,b)=>dist(a,keeper)-dist(b,keeper))[0];
  if(receiver){
    g.showMate=receiver;
    receiver.x=g.ball.x+dir*85;
    receiver.y=H/2+(receiver.y<H/2?-95:95);
    receiver.vx=receiver.vy=receiver.cd=0;
    receiver.sx=receiver.tx=receiver.x;
    receiver.sy=receiver.ty=receiver.y
  }
  protectGoalKick(g)
}
function releaseGoalKick(g,hint,long=false){
  const p=g.throw,team=g.tm[p.tm],rivals=g.tm[1-p.tm].pl;
  let best=-Infinity,mate=null;
  for(const q of team.pl){
    if(q===p||q.out)continue;
    const d=dist(q,g.ball)||1;
    const alignment=hint?((q.x-g.ball.x)*hint.x+(q.y-g.ball.y)*hint.y)/d:0;
    const score=alignment*3-Math.abs(d-(long?365:125))/120
      -(laneBlocked(g.ball,q.x,q.y,rivals)?2:0)+(q===g.showMate&&!hint&&!long?2:0);
    if(score>best){best=score;mate=q}
  }
  if(!mate)return;
  const d=dist(mate,g.ball),lead=Math.min(.42,d/600);
  g.throw=g.throwKind=g.showMate=null;
  g.throwT=0;
  kickTo(p,mate.x+mate.vx*lead,mate.y+mate.vy*lead,Math.min(800,310+d*1.1),0);
  if(!p.tm){g.ctrl=mate;g.msw=.6}
}
