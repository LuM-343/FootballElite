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
  if(incoming&&sp>250){
    const chance=cl(.86+(skill-70)*.004+(D.sv-.48)*.42-(sp-430)*.00055-Math.max(0,d-18)*.014,.18,.98);
    if(Math.random()>chance){p.cd=.35;return}
  }
  if(incoming&&b.onTarget){p.record.saves++;sfx.save()}
  touchBall(b,p);
  if(incoming&&(sp>360+skill*1.7||d>26)){
    const dir=G.tm[p.tm].dir;
    b.vx=dir*sp*.31;
    b.vy=(b.y<p.y?-1:1)*sp*.44;
    b.lock=.09;
    p.cd=.32
  }else{
    b.vx=b.vy=0;
    b.lock=.32;
    p.cd=.18;
    p.tx=p.x;p.ty=p.y
  }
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
