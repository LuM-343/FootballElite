/* ===== MODO CARRERA ===== */
const CL=['Premier','LaLiga','Serie A','Bundesliga','Ligue 1','Brasileirão','Liga Arg.'],ALL_CL=[...CL,'Championship','Segunda','Serie B','2. Bundesliga','Ligue 2','Série B Brasil','Primera Nac.','Liga Nacional GUA','Liga Nacional HON','Liga Primera ESA','Liga Primera NCA','Liga FPD CRC','LPF PAN'],CV=1,POS= {
  G:'<i class=pb data-p=G>POR</i>',D:'<i class=pb data-p=D>DEF</i>',M:'<i class=pb data-p=M>MED</i>',F:'<i class=pb data-p=F>DEL</i>'
};
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.round(rnd(a,b)),pick=a=>a[Math.random()*a.length|0],f1=v=>(+v).toFixed(1),shuf=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
let C=null,PID=0,NAME_USED=new Set();
function nameInit() {
  NAME_USED=new Set(NAME_RESERVED);
  if(C) {
    Object.values(C.sq||{}).forEach(q=>q.forEach(p=>NAME_USED.add(p.nm)));
    (C.free||[]).forEach(p=>NAME_USED.add(p.nm))
  }
}
T.forEach(t=>t.b0=[t.at,t.mi,t.de]);
const rest=()=>T.forEach(t=> {
  t.at=t.b0[0];t.mi=t.b0[1];t.de=t.b0[2]
});
const valOf=(o,a)=>+(Math.pow(1.09,o-55)*3.6*(a<24?1.5:a>31?.5:1)).toFixed(1),salOf=v=>+(v*.07+.05).toFixed(2);
function mkP(pos,base,age,club,nat,used,name) {
  const o=cl(Math.round(base+rnd(-7,7)),42,96);
  age=age||ri(18,35);
  const v=valOf(o,age);
  nat=nat||pick(NAME_COUNTRIES);
  const set=used||NAME_USED,n=name||newPlayerName(nat,set);
  set.add(n);
  if(name)NAME_USED.add(n);
  return {
    id:'p'+(++PID),nm:n,age,nat,pos,ovr:o,pot:cl(o+(age<24?ri(3,12):age<28?ri(0,4):0),o,97),fit:100,mor:70,val:v,sal:salOf(v),con:ri(1,4),pj:0,gl:0,yc:0,rc:0,sus:0,frm:0,hs:[],club
  }
}
const genSq=id=> {
  const t=T[id],u=new Set();
  let j=0;
  return[['G',3,t.de],['D',5,t.de],['M',5,t.mi],['F',4,t.at]].flatMap(([pos,n,b])=>Array.from({length:n},()=>mkP(pos,b-3,0,id,t.c,u,teamName(t,j++))))
};
const sval=id=>C.sq[id].reduce((s,p)=>s+p.val,0),wages=id=>C.sq[id].reduce((s,p)=>s+p.sal,0),pts=t=>t.w*3+t.d;
function selectionScore(p) {
  // Preserve quality when fresh, then progressively favor a rested replacement.
  const fatigue=(100-p.fit)*.18+Math.max(0,90-p.fit)*.9;
  return p.ovr+(p.frm||0)*.6-fatigue
}
function lineup(id) {
  const manual=id===C.uid&&!C.autoLineup,slots=luPos();
  const pool=C.sq[id].filter(p=>!p.sus).sort((a,b)=>selectionScore(b)-selectionScore(a));
  const team=slots.map((pos,i)=>{
    const saved=manual&&C.lu?.[i];
    if(saved&&C.lu.indexOf(saved)===i)return pool.find(p=>p.id===saved&&p.pos===pos)
  });
  // Fill natural positions before considering emergency outfield cover.
  for(const strict of [true,false])slots.forEach((pos,i)=>{
    if(!team[i])team[i]=pool.find(p=>!team.includes(p)&&(strict?p.pos===pos:pos!=='G'&&p.pos!=='G'))
  });
  // Keep the manual starter's slot during a one-match suspension.
  if(manual)C.lu=team.map((p,i)=>{
    const saved=C.lu?.[i];
    return C.sq[id].some(x=>x.id===saved&&x.sus&&x.pos===slots[i])?saved:p?.id
  });
  return team.filter(Boolean)
}
function rate(id) {
  const L=lineup(id),a=ps=> {
    const l=L.filter(p=>p.pos===ps);
    return l.length?l.reduce((s,p)=>s+p.ovr+(p.frm||0)*.6-(100-p.fit)*.1,0)/l.length:50
  };
  return {
    at:Math.round((a('F')*2+a('M'))/3),mi:Math.round((2*a('M')+a('F')+a('D'))/4),de:Math.round((2*a('D')+a('G'))/3)
  }
}
function rr(ids) {
  const n=ids.length,a=ids.slice(),R=[];
  for(let r=0;r<n-1;r++) {
    const m=[];
    for(let i=0;i<n/2;i++) {
      const h=a[i],b=a[n-1-i];
      m.push(r%2?[b,h]:[h,b])
    }
    R.push(m);
    a.splice(1,0,a.pop())
  }
  return[...R,...R.map(r=>r.map(([h,b])=>[b,h]))].map(r=>r.map(([h,a])=>({h,a,sh:null,sa:null})))
}
const stand=()=>Object.keys(C.tab).map(Number).sort((a,b)=> {
  const x=C.tab[a],y=C.tab[b];return pts(y)-pts(x)||(y.gf-y.ga)-(x.gf-x.ga)||y.gf-x.gf
});
const mds=()=>C&&C.fx&&C.fx.length?C.fx.length:38;
const win=()=> {
  const M=mds(),w1=M>30?4:3,w2=M>30?19:10,w3=M>30?24:14;
  return C.md<w1?'Verano':(C.md>=w2&&C.md<w3?'Invierno':null)
};
/* ---- objetivos de temporada: se adaptan a la plantilla y a la campaña anterior ---- */
function clubExpect() {
  const ids=Object.keys(C.sq).map(Number),n=ids.length,order=ids.slice().sort((a,b)=>sval(b)-sval(a)),rank=order.indexOf(C.uid)+1;
  const recent=(C.hist||[]).filter(h=>h.tier==null||h.tier===C.tier).slice(-3).map(h=>h.pos);
  let exp=rank;
  if(recent.length) {
    const w=Math.min(.45,.15*recent.length);
    exp=rank*(1-w)+recent.reduce((a,b)=>a+b,0)/recent.length*w
  }
  exp=Math.round(exp)+(C.expBias||0);
  return{n,rank,exp:cl(exp,1,n),recent}
}
function cupReach() {
  const c=C.cup;
  if(!c||!c.r)return-1;
  if(c.champ===C.uid)return c.r.length-1;
  let last=-1;
  c.r.forEach((R,i)=>{if(R.some(t=>(t.a===C.uid||t.b===C.uid)))last=i});
  return last
}
function intReach(c) {
  if(!c)return-1;
  const totalKO=c.id==='cc'?3:4;
  if(c.champ===C.uid)return totalKO+1;
  if(c.pre) {
    const t=c.pre.find(t=>t.a===C.uid||t.b===C.uid);
    if(t&&t.w!==C.uid)return-1
  }
  if(!(c.g||[]).some(g=>g.includes(C.uid)))return-1;
  let last=-1;
  (c.ko||[]).forEach((rd,i)=>{if(rd.ties.some(t=>t.a===C.uid||t.b===C.uid))last=i});
  return last<0?0:1+last
}
function leagueObj(info) {
  const{n,exp}=info,{c1,q1,c2,q2}=intQuotas(C.lg0||C.lg),rel=!!TOP2[C.lg0];
  if(C.tier===2) {
    if(exp<=1)return{kind:'league',max:1,txt:'Ganar el ascenso directo (1.º)',bonus:22};
    if(exp<=3)return{kind:'league',max:3,txt:'Ascender de forma directa (top 3)',bonus:18};
    if(exp<=5)return{kind:'league',max:5,txt:'Jugar el playoff de ascenso (top 5)',bonus:12};
    const half=Math.ceil(n*.55);
    if(exp<=half)return{kind:'league',max:half,txt:'Terminar en la mitad superior (top '+half+')',bonus:8};
    return{kind:'league',max:Math.max(2,n-3),txt:'Evitar el fondo de la tabla (top '+Math.max(2,n-3)+')',bonus:6}
  }
  if(exp<=2)return{kind:'league',max:1,txt:'Salir campeón de '+C.lg,bonus:30};
  if(q1&&exp<=q1)return{kind:'league',max:q1,txt:'Clasificar a '+(c1?c1.n:'la copa continental')+' (top '+q1+')',bonus:20};
  if(q1+q2&&exp<=q1+q2)return{kind:'league',max:q1+q2,txt:'Clasificar a '+(c2?c2.n:'la copa continental')+' (top '+(q1+q2)+')',bonus:14};
  const half=Math.ceil(n*.5);
  if(exp<=half)return{kind:'league',max:half,txt:'Terminar en la mitad de tabla o mejor (top '+half+')',bonus:10};
  const safe=Math.max(1,n-2),calm=Math.min(safe,Math.max(half+1,n-5));
  if(rel) {
    if(exp<=calm)return{kind:'league',max:calm,txt:'Terminar en la zona tranquila (top '+calm+')',bonus:8};
    return{kind:'league',max:safe,txt:'Evitar el descenso (top '+safe+')',bonus:10}
  }
  return{kind:'league',max:Math.max(2,n-2),txt:'Terminar entre los '+Math.max(2,n-2)+' primeros',bonus:8}
}
function cupObj(info) {
  const c=C.cup,rds=c?c.r.length:5,{n,exp}=info;
  if(!c)return{kind:'cup',win:true,txt:'Ganar la copa nacional',bonus:12};
  const name=c.n,stage=t=>t<=0?(c.pre?'Superar la fase previa de '+name:'Llegar a la final de '+name):'Llegar a '+cupRn(c,t).toLowerCase()+' de '+name;
  if(rds<=2)return{kind:'cup',win:true,txt:'Salir campeón de '+name,bonus:exp<=3?16:10};
  if(C.tier===2) {
    const t=cl(rds-(exp<=3?4:5),1,rds-1);
    return{kind:'cup',target:t,txt:stage(t),bonus:exp<=3?8:5}
  }
  if(exp<=3)return{kind:'cup',win:true,txt:'Salir campeón de '+name,bonus:16};
  if(exp<=Math.max(4,Math.ceil(n*.25))) {
    const t=Math.max(1,rds-2);
    return{kind:'cup',target:t,txt:stage(t),bonus:11}
  }
  if(exp<=Math.ceil(n*.6)) {
    const t=Math.max(1,rds-3);
    return{kind:'cup',target:t,txt:stage(t),bonus:7}
  }
  const t=Math.max(1,rds-4);
  return{kind:'cup',target:t,txt:stage(t),bonus:5}
}
function intObj(info) {
  const I=C.int,c=I&&I.u>=0?I.comps[I.u]:null;
  if(!c)return null;
  const{exp}=info,totalKO=c.id==='cc'?3:4;
  if(exp<=2)return{kind:'int',win:true,txt:'Salir campeón de '+c.n,bonus:24};
  if(exp<=4)return{kind:'int',target:totalKO-1,txt:'Llegar a semifinales de '+c.n,bonus:15};
  if(exp<=8)return{kind:'int',target:totalKO-2,txt:'Llegar a cuartos de final de '+c.n,bonus:10};
  return{kind:'int',target:1,txt:'Superar la fase de grupos de '+c.n,bonus:6}
}
function rivalObj() {
  const order=Object.keys(C.sq).map(Number).sort((a,b)=>sval(b)-sval(a)),i=order.indexOf(C.uid),near=order.filter((id,k)=>id!==C.uid&&Math.abs(k-i)<=2),rival=near.length?pick(near):order.find(id=>id!==C.uid);
  return rival==null?null:{kind:'rival',rival,txt:'Terminar por delante de '+T[rival].n,bonus:6}
}
function clubObj() {
  const q=C.sq[C.uid]||[],young=q.filter(p=>p.age<=21).length;
  if(young>=4)return{kind:'youth',n:5,txt:'Que un sub-21 dispute al menos 5 partidos',bonus:6};
  return null
}
function objOf() {
  const info=clubExpect(),list=[leagueObj(info),cupObj(info)],io=intObj(info),ro=rivalObj();
  if(io)list.push(io);
  if(ro)list.push(ro);
  if(list.length<4) {
    const co=clubObj();
    if(co)list.push(co)
  }
  list.forEach((o,i)=>o.id=o.kind+'_'+i);
  C.objl=list;
  C.objSeason=C.season;
  C.obj={...list[0],exp:info.exp,rank:info.rank};
  return C.obj
}
function objectiveResult(o) {
  const pending='Pendiente',done='Cumplido',failed='Fallido';
  const result=(state,detail)=>({ok:state===done,failed:state===failed,state,detail});
  const seasonOver=C.sum?.s===C.season;
  const saved=seasonOver&&C.sum.objs?.find(x=>x.kind===o.kind);
  if(saved)return result(saved.ok?done:failed,'Temporada cerrada');
  if(o.kind==='league'||o.kind==='rival'){
    const left=mds()-C.md,st=stand(),pos=st.indexOf(C.uid)+1;
    if(!C.md)return result(pending,'Sin jornadas disputadas');
    const rivals=o.kind==='league'?st.filter(i=>i!==C.uid):[o.rival];
    const limit=o.kind==='league'?o.max:1;
    const detail=(o.kind==='league'?pos:st.indexOf(o.rival)+1)+'º';
    const points=pts(C.tab[C.uid]),gap=3*left;
    // A tie on points can still be decided by goal difference.
    if(!left)return result(rivals.filter(id=>st.indexOf(id)<pos-1).length<limit?done:failed,detail);
    if(rivals.filter(id=>pts(C.tab[id])+gap>=points).length<limit)return result(done,detail);
    if(rivals.filter(id=>pts(C.tab[id])>points+gap).length>=limit)return result(failed,detail);
    return result(pending,detail)
  }
  if(o.kind==='youth'){
    const best=Math.max(o.best||0,...C.sq[C.uid].filter(p=>p.age<=21).map(p=>p.pj));
    return result(best>=o.n?done:pending,best+' PJ')
  }
  if(o.kind==='cup'||o.kind==='int'){
    const domestic=o.kind==='cup',c=domestic?C.cup:C.int?.comps[C.int.u];
    if(!c)return result(pending,'—');
    const detail=domestic?cupSt():intSt(c);
    const reached=domestic?cupReach():intReach(c);
    if(c.champ===C.uid||(!o.win&&reached>=o.target))return result(done,detail);
    return result(c.champ!=null||detail==='Eliminado'?failed:pending,detail)
  }
  return result(pending,'—')
}
function evalObjectives() {
  const list=(C.objl||[C.obj]).map(o=>({...o,...objectiveResult(o)}));
  return{list,bonus:list.reduce((s,o)=>s+(o.ok?o.bonus:0),0),primary:list[0]||{ok:false}}
}
function objLive(o) {
  const r=objectiveResult(o);
  return {...r,color:r.ok?'var(--primary)':r.failed?'var(--error)':'var(--on-surface-variant)'}
}
function ensureObj() {
  if(!C.obj||!C.objl||C.objSeason!==C.season)C.obj=objOf();
  else if(C.objl.some(o=>o.kind==='fin'))C.objl=C.objl.filter(o=>o.kind!=='fin')
}
function goalTag(id,order) {
  const n=order.length,rank=order.indexOf(id)+1,{q1,q2}=intQuotas(C.lg0||C.lg),half=Math.ceil(n*.5);
  if(id===C.uid&&C.obj&&C.obj.kind==='league') {
    const o=C.obj;
    if(C.tier===2)return o.max<=3?'ASCENSO':o.max===5?'PLAYOFF':'TOP '+o.max;
    return o.max===1?'TÍTULO':(o.txt.includes('descenso')?'PERMANENCIA':'TOP '+o.max)
  }
  if(C.tier===2) {
    if(rank<=1)return'TÍTULO';
    if(rank<=5)return'PLAYOFF';
    const h=Math.ceil(n*.55);
    return rank<=h?'TOP '+h:'TOP '+Math.max(2,n-3)
  }
  if(rank<=2)return'TÍTULO';
  const t1=q1||Math.max(1,Math.ceil(n*.25));
  if(rank<=t1)return'TOP '+t1;
  if(q2&&rank<=t1+q2)return'TOP '+(t1+q2);
  if(rank<=half)return'TOP '+half;
  const calm=Math.min(Math.max(1,n-2),Math.max(half+1,n-5));
  if(rank<=calm)return'TOP '+calm;
  return TOP2[C.lg0]?'PERMANENCIA':'TOP '+Math.max(2,n-2)
}
function newTab() {
  C.tab={};
  Object.keys(C.sq).forEach(i=>C.tab[i]={w:0,d:0,l:0,gf:0,ga:0})
}
let CSLOT=0,CNAME='',CREN=-1,CDEL=-1;
const ckey=i=>'feC'+i;
function cmigrate() {
  try {
    if(localStorage.feC&&!localStorage.feC0) {
      localStorage.feC0=localStorage.feC;
      localStorage.removeItem('feC')
    }
  }catch(e){}
}
function carNew(uid,slot=CSLOT,name=CNAME) {
  PID=0;
  CSLOT=slot;
  const lg=T[uid].lg,t2=Object.keys(TOP2).find(k=>TOP2[k]===lg),lg0=t2||lg,tier=t2?2:1,ids=T.filter(t=>t.lg===lg).map(t=>t.id);
  C= {
    v:CV,slot,name:(name||'').trim()||T[uid].n,uid,lg,season:1,md:0,fx:[],tab:{},sq:{},B:{},free:[],off:[],log:[],hist:[],inn:[],out:[],ui:{tab:'inicio'},done:false,sum:null,po:null
  };
  C.lg0=lg0;
  C.tier=tier;
  C.topIds=T.filter(t=>t.lg===lg0).map(t=>t.id);
  C.oth=tier===2?C.topIds.slice():(TOP2[lg0]?T.filter(t=>t.lg===TOP2[lg0]).map(t=>t.id):null);
  nameInit();
  ids.forEach(i=>C.sq[i]=genSq(i));
  newTab();
  ids.forEach(i=>C.B[i]=Math.round(sval(i)*.18));
  C.fx=rr(shuf(ids));
  genFree(true);
  aiMarket();
  makeOffers();
  cupNew();
  intNew();
  C.obj=objOf();
  csave();
  carHub()
}
function regen(pos,id,ref) {
  const t=id==null?{ov:76,c:pick(NAME_COUNTRIES)}:T[id];
  let pot=ref?cl(Math.max(ref.pot,ref.ovr)+ri(-6,4),62,97):cl(Math.round(t.ov+rnd(-12,6)),60,97);
  if(!ref&&Math.random()<.05)pot=ri(85,94);
  const age=ri(16,19),o=cl(pot-ri(14,26),42,80),p=mkP(pos,o,age,id,t.c,NAME_USED);
  p.ovr=o;
  p.pot=pot;
  p.val=valOf(o,age);
  p.sal=salOf(p.val);
  p.con=ri(3,5);
  return p
}
function genFree(fresh) {
  const keep=fresh?[]:C.free.filter(p=>p.released===C.season-1).concat(C.free.filter(p=>p.released!==C.season-1&&p.ovr>=62).slice(0,8));
  C.free=keep;
  for(let i=0;i<20;i++)C.free.push(mkP(pick(['G','D','D','M','M','F']),rnd(58,80),ri(19,34),null,0,NAME_USED));
  for(let i=0;i<4;i++)C.free.push(regen(pick(['G','D','M','M','F','F']),null))
}
function findP(id) {
  for(const p of C.free)if(p.id===id)return p;
  for(const k in C.sq) {
    const p=C.sq[k].find(z=>z.id===id);
    if(p)return p
  }
}
function move(p,to,fee) {
  if(p.club==null)C.free.splice(C.free.indexOf(p),1);
  else {
    C.sq[p.club].splice(C.sq[p.club].indexOf(p),1);
    C.B[p.club]=+(C.B[p.club]+fee).toFixed(1)
  }
  if(to!=null) {
    C.B[to]=+(C.B[to]-fee).toFixed(1);
    C.sq[to].push(p)
  }
  if(to!=null){
    delete p.released;
    if(to!==C.uid){p.con=ri(2,4);p.sal=salOf(p.val)}
  }
  p.club=to
}
const lockLeft=p=>p.lk==null?0:Math.max(0,Math.round(mds()*.5)-((C.season-1)*50+C.md-p.lk)),MAXSQ=26,MINSQ=13,PN2={G:'porteros',D:'defensas',M:'mediocampistas',F:'delanteros'},minPos=p=>p==='G'?2:p==='F'?3:4,minAI=p=>p==='G'?1:p==='F'?2:3,closedMsg=()=>'Mercado cerrado: abre '+(C.md<Math.floor(mds()/2)?'en la jornada '+(Math.floor(mds()/2)+1)+' (invierno).':'en el próximo verano.'),log=s=> {
  C.log.unshift(`T${C.season} J${C.md}: ${s}`);
  C.log=C.log.slice(0,40)
};
function aiMarket() {
  const ids=Object.keys(C.sq).map(Number).filter(i=>i!==C.uid);
  for(const id of ids) {
    const q=C.sq[id];
    for(let k=0;k<2;k++) {
      const w=q.slice().sort((a,b)=>a.ovr-b.ovr)[k];
      if(!w||Math.random()>.55)continue;
      const c=C.free.filter(f=>f.pos===w.pos&&f.ovr>w.ovr+1&&f.sal<C.B[id]*.08).sort((a,b)=>b.ovr-a.ovr)[0];
      if(c&&q.length<=MAXSQ) {
        move(w,null,0);
        C.free.push(w);
        w.con=0;
        move(c,id,0);
      }
    }
    if(Math.random()<.45) {
      const others=ids.filter(x=>x!==id),o=others.length?pick(others):null,pl=o?C.sq[o].filter(p=>p.val*1.15<=C.B[id]*.38&&C.sq[o].filter(z=>z.pos===p.pos).length>minAI(p.pos)+1&&p.ovr>q.filter(z=>z.pos===p.pos).reduce((m,z)=>Math.min(m,z.ovr),99)+2&&q.length<MAXSQ):[];
      if(pl.length) {
        const p=pick(pl);
        move(p,id,+(p.val*1.15).toFixed(1))
      }
    }
  }
}
function makeOffers() {
  C.off=[];
  if(!win())return;
  const q=C.sq[C.uid],ids=Object.keys(C.sq).map(Number).filter(i=>i!==C.uid);
  for(let i=0;i<2;i++) {
    const qq=q.filter(z=>lockLeft(z)===0).sort((a,b)=>(b.ovr+(b.frm||0)*2)-(a.ovr+(a.frm||0)*2));
    if(!qq.length)break;
    const p=pick(qq.slice(0,Math.max(3,Math.ceil(qq.length/2)))),b=pick(ids),fee=+(p.val*rnd(.95,1.3)*((p.frm||0)>0?1.08:1)).toFixed(1);
    if(C.B[b]>=fee&&!C.off.some(o=>o.pid===p.id))C.off.push({pid:p.id,from:b,fee})
  }
}
function fin(m,sh,sa) {
  m.sh=sh;
  m.sa=sa;
  const H=C.tab[m.h],A=C.tab[m.a];
  H.gf+=sh;
  H.ga+=sa;
  A.gf+=sa;
  A.ga+=sh;
  if(sh>sa) {
    H.w++;
    A.l++
  }else if(sh<sa) {
    A.w++;
    H.l++
  }else {
    H.d++;
    A.d++
  }
}
function simRound(skip) {
  for(const m of C.fx[C.md]) {
    if(m===skip)continue;
    const a=rate(m.h),b=rate(m.a),g=(x,y,h)=>poi(Math.max(.25,(h?1.45:1.15)*(1+(x.at-y.de)/70+(x.mi-y.mi)/200)));
    const sh=g(a,b,1),sa=g(b,a,0);
    fin(m,sh,sa);
    creditSim('liga',m.h,m.a,sh,sa);
  }
}
function clin() {
  if(C.md<1)return false;
  const R=mds()-C.md,P=pts(C.tab[C.uid]);
  if(R===0)return stand()[0]===C.uid;
  return Object.keys(C.tab).every(i=>+i===C.uid||pts(C.tab[i])+3*R<P)
}
function endRound() {
  C.md++;
  cupStep();
  intStep();
  if(!C.clinched&&clin())C.clinched=true;
  if(C.md===Math.floor(mds()/2)) {
    aiMarket();
    makeOffers()
  }
  if(C.md>=mds()&&C.tier===2&&!C.po)poInit()
}
function carPlay() {
  if(poDue()) {
    carPo();
    return
  }
  if(intDue()) {
    carInt();
    return
  }
  if(cupDue()) {
    carCup();
    return
  }
  if(C.md>=mds())return;
  const x=C.fx[C.md].find(m=>m.h===C.uid||m.a===C.uid);
  if(!x||x.sh!=null)return;
  const ru=x.h===C.uid?x.a:x.h,L=[lineup(C.uid),lineup(ru)];
  [C.uid,ru].forEach(id=>Object.assign(T[id],rate(id)));
  TOUR=null;
  startMatch(C.uid,ru);
  const g=G;
  g.career={md:C.md,L,x};
  asg(g,L)
}
// Keep season totals for objectives and legacy saves, split new appearances by competition.
function seasonStats(p) {
  return p.stats??(p.pj||p.gl?{legacy:{pj:p.pj,gl:p.gl}}:{})
}
const restGain=comp=>comp==='liga'?18:10;
function fitnessAfter(p,comp,min=0,effort=0) {
  const league=comp==='liga',recovery=restGain(comp);
  const cost=p.pos==='G'?12:league?19.5:15.5;
  return cl(Math.round(p.fit+recovery-cost*min/90-effort),55,100)
}
function creditTeam(id,comp,entries,df) {
  const squad=C.sq[id];
  if(!squad)return;
  const byId=new Map(entries.map(r=>[r.pid,r]));
  for(const p of squad) {
    const r=byId.get(p.id);
    if(p.sus>0)p.sus--;
    p.fit=fitnessAfter(p,comp,r?.min,r?.effort);
    if(!r)continue;
    const stats=p.stats??=seasonStats(p);
    const line=stats[comp]??={pj:0,gl:0,min:0};
    line.pj++;p.pj++;
    if(id===C.uid&&p.age<=21){
      const youth=C.objl?.find(o=>o.kind==='youth');
      if(youth)youth.best=Math.max(youth.best||0,p.pj)
    }
    line.gl+=r.goals;p.gl+=r.goals;
    line.min+=r.min;
    for(const k of ['played','starts','assists','shots','target','passes','completed','recoveries','saves','yellow','red'])
      if(r[k])line[k]=(line[k]||0)+r[k];
    p.frm=cl((p.frm||0)+df,-2,2)
  }
}
function creditSim(comp,a,b,sh,sa) {
  for(const [id,n,against] of [[a,sh,sa],[b,sa,sh]]) {
    if(!C.sq[id])continue;
    const team=lineup(id),weights=team.map(p=>({F:4,M:2,D:.5,G:0})[p.pos]);
    const entries=team.map(p=>({pid:p.id,min:90,starts:1,goals:0}));
    for(let i=0;i<n;i++){
      let x=Math.random()*weights.reduce((sum,w)=>sum+w,0),k=0;
      while(k<weights.length-1&&(x-=weights[k])>0)k++;
      entries[k].goals++;
      const mates=entries.filter((r,j)=>j!==k&&team[j].pos!=='G');
      if(mates.length&&Math.random()<.72){
        const passer=pick(mates);
        passer.assists=(passer.assists||0)+1
      }
    }
    creditTeam(id,comp,entries,Math.sign(n-against))
  }
  return [sh,sa]
}
function carCred(g) {
  const {L,po,int,cup}=g.career,comp=po?'po':int?'int':cup?'cup':'liga';
  const minutes=t=>cl(Math.round(t*1.5/g.L),0,120);
  for(const i of [0,1]){
    const id=L[i][0].club,events=(g.ev||[]).filter(e=>e.t===i);
    const entries=g.records.filter(r=>r.tm===i).map(r=>{
      const cards=events.filter(e=>e.pid===r.pid);
      return {...r,played:1,min:minutes(r.end??g.t)-minutes(r.start),starts:+L[i].some(p=>p.id===r.pid),
        yellow:cards.filter(e=>e.c===1).length,red:cards.filter(e=>e.c===2).length}
    });
    creditTeam(id,comp,entries,Math.sign(g.tm[i].score-g.tm[1-i].score))
  }
  for(const e of g.ev||[]){
    const p=C.sq[L[e.t][0].club]?.find(p=>p.id===e.pid);
    if(!p)continue;
    if(e.c===1)p.yc++;
    if(e.c===2)p.rc++;
    if(e.c===2||p.yc>=5){
      if(p.yc>=5)p.yc=0;
      p.sus=1;
      if(!e.t)log(p.nm+' sancionado 1 partido ('+(e.c===2?'roja':'5 amarillas')+')')
    }
  }
}
function carDone(g) {
  if(g.cdone||!g.career||!C||g.career.md!==C.md)return;
  g.cdone=1;
  carCred(g);
  rest();
  if(g.career.po) {
    const t=g.career.po.t,uh=t.a===C.uid,[a,b]=g.tm,s0=uh?a.score:b.score,s1=uh?b.score:a.score;
    cres(t,s0,s1);
    if(s0===s1&&g.pkw!=null) {
      t.w=g.pkw===0?C.uid:(t.a===C.uid?t.b:t.a);
      t.pk=1
    }

    poStep();
    csave();
    return
  }
  if(g.career.int) {
    const c=C.int&&C.int.comps.find(x=>x.id===g.career.int.c),m=g.career.int.m,uh=m.h===C.uid,[a,b]=g.tm;
    m.sh=uh?a.score:b.score;
    m.sa=uh?b.score:a.score;
    if(c&&g.pkw!=null) {
      let t=null;
      if(c.pre&&c.ev===0)t=c.pre.find(x=>x.m.includes(m));
      else if(c.ev>=6+(c.pre?1:0)) {
        const rel=c.ev-(6+(c.pre?1:0));
        t=c.ko[Math.floor(rel/2)].ties.find(x=>x.m.includes(m))
      }
      if(t) {
        t.w=g.pkw===0?C.uid:(t.a===C.uid?t.b:t.a);
        t.pk=1
      }
    }

    intStep();
    csave();
    return
  }
  if(g.career.cup) {
    const t=g.career.cup,uh=t.a===C.uid,[a,b]=g.tm;
    const s0=uh?a.score:b.score,s1=uh?b.score:a.score;
    cres(t,s0,s1);
    if(s0===s1&&g.pkw!=null) {
      t.w=g.pkw===0?C.uid:(t.a===C.uid?t.b:t.a);
      t.pk=1
    }

    cupStep();
    csave();
    return
  }
  const{L,x}=g.career,uh=x.h===C.uid,[a,b]=g.tm,s0=uh?a.score:b.score,s1=uh?b.score:a.score;
  fin(x,s0,s1);

  simRound(x);
  endRound();
  csave()
}
function evol(p) {
  p.hs.push({s:C.season,pj:p.pj,gl:p.gl,stats:seasonStats(p)});
  p.stats={};
  let d=p.age<=22?ri(2,5):p.age<=26?ri(0,3):p.age<=30?ri(-1,1):p.age<=33?-ri(0,2):-ri(1,3);
  if(d>0&&p.age<=24&&p.pj>=12&&Math.random()<.5)d++;
  p.age++;
  p.ovr=d>0?Math.min(Math.max(p.pot,p.ovr),p.ovr+d):cl(p.ovr+d,40,99);
  if(p.age>=27)p.pot=Math.max(p.ovr,Math.min(p.pot,p.ovr+1));
  p.val=valOf(p.ovr,p.age);
  if(p.club==null)p.sal=salOf(p.val);
  p.con=Math.max(0,p.con-1);
  p.pj=p.gl=p.yc=p.rc=p.sus=p.frm=0;
  p.fit=100
}
function expiryNotice(){
  const names=C.sq[C.uid].filter(p=>p.con===1).map(p=>p.nm);
  return names.length?'<p>Al ver el resumen quedarán libres los jugadores sin renovar. Revisa Plantilla antes de continuar.</p><p>'+names.join(', ')+'</p>':''
}
function carEnd() {
  if(C.sum&&C.sum.s===C.season) {
    C.ui.tab='resumen';
    return
  }
  if(C.tier===2&&!C.po)poInit();
  if(C.po&&!C.po.done) {
    poSimAll();
    C.po.done=true
  }
  ensureObj();
  cupFinish();
  intFinish();
  const st=stand(),pos=st.indexOf(C.uid)+1,t=C.tab[C.uid],q=C.sq[C.uid],top=q.slice().sort((a,b)=>b.gl-a.gl)[0],best=q.slice().sort((a,b)=>(b.gl*2+b.pj/3+b.ovr/10)-(a.gl*2+a.pj/3+a.ovr/10))[0];
  st.forEach((id,i)=>{C.B[id]=+(C.B[id]+sval(id)*.085+Math.max(2,30-i*1.5)-wages(id)).toFixed(1)});
  const ev=evalObjectives(),ok=!!(ev.primary&&ev.primary.ok);
  if(ev.bonus)C.B[C.uid]=+(C.B[C.uid]+ev.bonus).toFixed(1);
  const prevExp=(C.obj&&C.obj.exp)||pos,diff=prevExp-pos;
  C.expBias=cl((C.expBias||0)+(diff>=5?-1:diff<=-5?1:0),-3,3);
  const uc=C.int&&C.int.u>=0?C.int.comps[C.int.u]:null;
  C.sum= {
    s:C.season,tier:C.tier,pos,pts:pts(t),w:t.w,d:t.d,l:t.l,gf:t.gf,ga:t.ga,champ:pos===1,top:top.nm+' ('+top.gl+')',best:best.nm+' ('+best.ovr+')',obj:C.obj.txt,ok,objs:ev.list.map(o=>({txt:o.txt,ok:o.ok,bonus:o.bonus,kind:o.kind})),objBonus:ev.bonus,bud:C.B[C.uid],inn:C.inn.slice(),out:C.out.slice(),champion:T[st[0]].n,cup:cupSt(),cupW:!!(C.cup&&C.cup.done&&C.cup.champ===C.uid),intN:uc?uc.n:null,intSt:uc?intSt(uc):null,intW:!!(uc&&uc.champ===C.uid)
  };
  C.hist.push(C.sum);
  tierPlan(st);
  const canN=[],expired=[];
  for(const id in C.sq) {
    const q=C.sq[id];
    q.forEach(evol);
    const keep=q.filter(p=>!(p.age>=36||(p.age>=34&&Math.random()<.4))),gone=q.filter(p=>!keep.includes(p));
    if(+id===C.uid){
      C.sq[id]=keep.filter(p=>p.con>0);
      for(const p of keep.filter(p=>!p.con)){
        p.club=null;p.sal=salOf(p.val);p.released=C.season;
        expired.push(p);C.sum.out.push(p.nm+' (fin de contrato)')
      }
    }else{
      C.sq[id]=keep;
      for(const p of keep)if(!p.con){p.con=ri(2,4);p.sal=salOf(p.val)}
    }
    const add=r=> {
      C.sq[id].push(r);
      if(+id===C.uid)canN.push(r.nm+' ('+r.pos+' '+r.ovr+'/'+r.pot+')')
    };
    gone.forEach(g=>{if(C.sq[id].length<MAXSQ)add(regen(g.pos,+id,g))});
    if(Math.random()<.6&&C.sq[id].length<MAXSQ-1)add(regen(pick(['D','M','M','F']),+id));
    for(const[ps,n]of[['G',3],['D',5],['M',5],['F',4]])while(C.sq[id].filter(p=>p.pos===ps).length<n)add(regen(ps,+id))
  }
  C.sum.can=canN;
  C.free.forEach(evol);
  C.free=expired.concat(C.free.filter(p=>p.age<35));
  C.ui.neg=null;
  C.ui.breakdown=false;
  C.md=mds();
  C.ui.tab='resumen';
  csave()
}
const hfLoad=()=>{try{return JSON.parse(localStorage.feHF||'[]')}catch(e){return[]}},hfSave=()=> {
  if(!C||!C.hist.length)return;
  const a=hfLoad(),entry= {
    id:C.slot+'_'+C.uid+'_'+(C.name||T[C.uid].n),club:T[C.uid].n,name:C.name||T[C.uid].n,lg:C.lg,lgT:C.hist.filter(h=>h.champ).length,cupT:C.hist.filter(h=>h.cupW).length,intT:C.hist.filter(h=>h.intW).length,best:Math.min(...C.hist.map(h=>h.pos)),s:C.hist.length
  };
  const idx=a.findIndex(x=>x.id===entry.id);
  if(idx>=0)a[idx]=entry;
  else a.unshift(entry);
  try{localStorage.feHF=JSON.stringify(a.slice(0,12))}catch(e){}
};
function carNext() {
  if(C.done)return;
  if(C.season>=10) {
    C.done=true;
    C.ui.tab='final';
    hfSave();
    csave();
    return
  }
  C.season++;
  C.md=0;
  C.clinched=false;
  C.cer=0;
  C.po=null;
  C.inn=[];
  C.out=[];
  tierApply();
  newTab();
  C.fx=rr(shuf(Object.keys(C.sq).map(Number)));
  genFree();
  C.sum=null;
  aiMarket();
  makeOffers();
  cupNew();
  intNew();
  C.obj=objOf();
  const uc=C.int&&C.int.u>=0?C.int.comps[C.int.u]:null;
  C.ui.tab='inicio';
  C.ui.res= {
    k:uc?'w':'d',txt:`Temporada ${C.season} · ${uc?'Clasificado a '+uc.n:'Sin competición internacional'} · ${C.lg}`
  };
  csave()
}
function csave() {
  if(!C)return;
  try {
    C.slot=C.slot??CSLOT;
    C.t=Date.now();
    localStorage[ckey(C.slot)]=JSON.stringify(C)
  }catch(e){}
}
function cload(i=CSLOT) {
  cmigrate();
  try {
    const j=JSON.parse(localStorage[ckey(i)]);
    if(!j||j.v!==CV||!Array.isArray(j.fx)||!j.sq||!j.sq[j.uid]||!j.tab||!j.B)return null;
    let m=0;
    for(const k in j.sq)j.sq[k].forEach(p=>{m=Math.max(m,+p.id.slice(1)||0)});
    j.free.forEach(p=>{m=Math.max(m,+p.id.slice(1)||0)});
    j.hist=(j.hist||[]).filter((h,idx,a)=>a.findIndex(x=>x.s===h.s)===idx);
    if(j.cup&&typeof j.cup.pre!=='boolean')j.cup=null;
    j.slot=i;
    j.name=j.name||T[j.uid].n;
    PID=m;
    return j
  }catch(e) {
    return null
  }
}
/* ---- copa nacional y alineación ---- */
const CUPN= {
  Premier:'Copa de Inglaterra',LaLiga:'Copa de España','Serie A':'Copa de Italia',Bundesliga:'Copa de Alemania','Ligue 1':'Copa de Francia','Brasileirão':'Copa de Brasil','Liga Arg.':'Copa Argentina','Liga Nacional GUA':'Copa de Guatemala','Liga Nacional HON':'Copa de Honduras','Liga Primera ESA':'Copa de El Salvador','Liga Primera NCA':'Copa de Nicaragua','Liga FPD CRC':'Copa de Costa Rica','LPF PAN':'Copa de Panamá'
};
const cupWds=()=> {
  const M=mds(),n=C.cup&&C.cup.r?C.cup.r.length:5;
  const D=M>30?{1:[30],2:[14,30],3:[8,17,27],4:[6,13,21,30],5:[5,11,18,25,33],6:[4,9,15,21,27,33]}
              :{1:[15],2:[8,16],3:[4,9,15],4:[3,7,11,16],5:[2,6,9,13,17],6:[2,5,8,11,14,17]};
  return D[n]||D[5]
};
const cupRn=(c,i)=> {
  const n=c&&c.r?c.r.length:5;
  if(c&&c.pre&&i===0)return'Fase previa';
  const RN=['Final','Semifinales','Cuartos de final','Octavos de final','Dieciseisavos de final','Treintaidosavos de final'];
  return RN[n-1-i]||'Ronda'
};
function luPos() {
  const[d,m,f]=(S.fm||'2-2-2').split('-').map(Number);
  return['G',...'D'.repeat(d),...'M'.repeat(m),...'F'.repeat(f)]
}
function luGet() {
  return lineup(C.uid)
}
function csim(a,b,comp='cup') {
  const x=crate(a),y=crate(b),g=(p,q)=>poi(Math.max(.25,1.3*(1+(p.at-q.de)/70+(p.mi-q.mi)/200)));
  return creditSim(comp,a,b,g(x,y),g(y,x))
}
function cres(t,a,b) {
  t.sa=a;
  t.sb=b;
  const k=pw(t.a),l=pw(t.b);
  t.pk=a===b?1:0;
  t.w=a>b?t.a:b>a?t.b:(Math.random()<cl(.5+(k-l)/80,.25,.75)?t.a:t.b)
}
function cupNew() {
  const pool=[...new Set([...Object.keys(C.sq).map(Number),...(C.oth||[])])],
        ids=pool.slice().sort((a,b)=>pw(b)-pw(a)),
        N=ids.length,
        B=N<=2?2:N<=4?4:N<=8?8:N<=16?16:N<=32?32:64,
        byN=Math.max(0,B-N),
        pre=byN>0,
        by=pre?ids.slice(0,byN):[],
        pl=shuf(pre?ids.slice(byN):ids),
        g0=[];
  for(let i=0;i<pl.length;i+=2)g0.push({a:pl[i],b:pl[i+1],sa:null,sb:null,w:null,pk:0});
  C.cup= {
    n:CUPN[C.lg0||C.lg]||'Copa nacional',ri:0,done:false,champ:null,pre,by,r:Array.from({length:Math.round(Math.log2(B))},(_,k)=>k===0?g0:[])
  }
}
function cupAdv() {
  const c=C.cup,w=c.r[c.ri].map(t=>t.w);
  c.ri++;
  if(c.ri>=c.r.length) {
    c.done=true;
    c.champ=w[0];
    if(c.champ===C.uid) {
      C.B[C.uid]=+(C.B[C.uid]+10).toFixed(1);
      log('¡Campeón de '+c.n+'!')
    }
    return
  }
  let nx;
  if(c.ri===1&&c.pre) {
    const nb=c.by.slice(),nw=w.slice();
    nx=[];
    while(nb.length&&nw.length)nx.push({a:nb.shift(),b:nw.shift()});
    const rest=[...nb,...nw];
    for(let i=0;i<rest.length;i+=2)nx.push({a:rest[i],b:rest[i+1]});
  }else nx=w.reduce((q,x,i)=>i%2?q:[...q,{a:x,b:w[i+1]}],[]);
  c.r[c.ri]=nx.map(t=>({...t,sa:null,sb:null,w:null,pk:0}))
}
function cupStep() {
  const c=C.cup;
  if(!c)return;
  const Wd=cupWds();
  while(!c.done&&C.md>=Wd[c.ri]) {
    let pend=false;
    for(const t of c.r[c.ri]) {
      if(t.w!=null)continue;
      if(t.a===C.uid||t.b===C.uid) {
        pend=true;
        continue
      }
      const[x,y]=csim(t.a,t.b);
      cres(t,x,y)
    }
    if(pend)break;
    cupAdv()
  }
}
function cupFinish() {
  const c=C.cup;
  let g=0;
  while(c&&!c.done&&g++<9) {
    c.r[c.ri].forEach(t=> {
      if(t.w==null) {
        const[x,y]=csim(t.a,t.b);cres(t,x,y)
      }
    });
    cupAdv()
  }
}
function cupDue() {
  const c=C.cup;
  return!!c&&!c.done&&C.md>=cupWds()[c.ri]&&c.r[c.ri].some(t=>t.w==null&&(t.a===C.uid||t.b===C.uid))
}
function cupSt() {
  const c=C.cup;
  if(!c)return'—';
  if(c.done)return c.champ===C.uid?'¡Campeón!':'Campeón: '+T[c.champ].n;
  const lost=c.r.some(R=>R.some(t=>t.w!=null&&(t.a===C.uid||t.b===C.uid)&&t.w!==C.uid));
  return lost?'Eliminado':cupRn(c,c.ri)+(c.ri===0&&c.by.includes(C.uid)?' (exento)':'')
}
function cupCard() {
  if(!cupDue())return'';
  const c=C.cup,t=c.r[c.ri].find(x=>x.w==null&&(x.a===C.uid||x.b===C.uid));
  return`<div class=kc style="border-color:var(--primary)"><h4>${c.n} · ${cupRn(c,c.ri)}</h4><b>${T[t.a].n} vs ${T[t.b].n}</b><button type=button class="fe-btn fe-btn-pri fe-btn-sm" data-a=play><span><span>Jugar partido de copa</span></span></button></div>`
}
function asg(g,L) {
  g.tm.forEach((tm,i)=> {
    const q=L[i].slice(),take=pos=> {
      const k=q.findIndex(p=>p.pos===pos);return k<0?q.shift():q.splice(k,1)[0]
    };tm.pl.forEach((p,j)=> {
      const c=take(p.role);if(c) {
        p.nm=c.nm;p.pid=c.id;p.n=j+1;p.ovr=c.ovr;p.st=c.fit/100
      }
    })
  });
  initProfiles(g);
  $('#matchIntro small').textContent=g.career.int?'COPA INTERNACIONAL':g.career.cup?'COPA NACIONAL':g.career.po?'PLAYOFF':C.lg+' · Jornada '+(C.md+1);
  if(C&&C.sq[C.uid]) {
    const used=new Set(L[0].map(p=>p.id)),res=C.sq[C.uid].filter(p=>!used.has(p.id)&&!p.sus).sort((a,b)=>b.ovr-a.ovr),gk=res.find(p=>p.pos==='G'),out=res.filter(p=>p.pos!=='G').slice(0,6);
    g.tm[0].bench=[...(gk?[gk]:[]),...out].map((p,i)=>({pid:p.id,ovr:p.ovr,role:p.pos,n:12+i,nm:p.nm,st:p.fit/100}))
  }
}
function carCup() {
  const c=C.cup,t=c.r[c.ri].find(x=>x.w==null&&(x.a===C.uid||x.b===C.uid));
  if(!t)return;
  const ru=t.a===C.uid?t.b:t.a,tmp=!C.sq[ru];
  if(tmp)C.sq[ru]=genSq(ru);
  const L=[lineup(C.uid),lineup(ru)];
  [C.uid,ru].forEach(id=>Object.assign(T[id],rate(id)));
  if(tmp)delete C.sq[ru];
  TOUR=null;
  startMatch(C.uid,ru);
  const g=G;
  g.career={md:C.md,L,cup:t};
  g.needW=1;
  asg(g,L)
}
function poSimArray(st) {
  const sf=[{a:st[1],b:st[4],sa:0,sb:0,w:null,pk:0},{a:st[2],b:st[3],sa:0,sb:0,w:null,pk:0}];
  sf.forEach(t=> {
    const[x,y]=csim(t.a,t.b,'po');cres(t,x,y)
  });
  const fn={a:sf[0].w,b:sf[1].w,sa:0,sb:0,w:null,pk:0};
  const[x,y]=csim(fn.a,fn.b,'po');
  cres(fn,x,y);
  return fn.w
}
function poInit() {
  const st=stand(),pos=st.indexOf(C.uid)+1;
  C.po= {
    sf:[{a:st[1],b:st[4],sa:null,sb:null,w:null,pk:0},{a:st[2],b:st[3],sa:null,sb:null,w:null,pk:0}],fn:null,champ:null,done:false,inPO:pos>=2&&pos<=5
  };
  if(!C.po.inPO) {
    poSimAll();
    C.po.done=true
  }
}
function poSimAll() {
  const p=C.po;
  if(!p)return;
  p.sf.forEach(t=> {
    if(t.w==null) {
      const[x,y]=csim(t.a,t.b,'po');cres(t,x,y)
    }
  });
  if(!p.fn)p.fn={a:p.sf[0].w,b:p.sf[1].w,sa:null,sb:null,w:null,pk:0};
  if(p.fn.w==null) {
    const[x,y]=csim(p.fn.a,p.fn.b,'po');
    cres(p.fn,x,y)
  }
  p.champ=p.fn.w;
  p.done=true
}
function poMatch() {
  const p=C.po;
  if(!p||p.done)return null;
  if(!p.fn) {
    const m=p.sf.find(t=>t.w==null&&(t.a===C.uid||t.b===C.uid));
    if(m)return['Semifinal · Playoff de ascenso',m]
  }else if(p.fn.w==null&&(p.fn.a===C.uid||p.fn.b===C.uid))return['Final · Playoff de ascenso',p.fn];
  return null
}
const poDue=()=>!!poMatch();
function poStep() {
  const p=C.po;
  if(!p||p.done)return;
  if(!p.fn) {
    p.sf.forEach(t=> {
      if(t.w==null) {
        const[x,y]=csim(t.a,t.b,'po');cres(t,x,y)
      }
    });
    p.fn={a:p.sf[0].w,b:p.sf[1].w,sa:null,sb:null,w:null,pk:0};
    if(p.fn.a!==C.uid&&p.fn.b!==C.uid) {
      const[x,y]=csim(p.fn.a,p.fn.b,'po');
      cres(p.fn,x,y);
      p.champ=p.fn.w;
      p.done=true
    }
  }else if(p.fn.w!=null) {
    p.champ=p.fn.w;
    p.done=true
  }
}
function carPo() {
  const r=poMatch();
  if(!r)return;
  const[lbl,t]=r,ru=t.a===C.uid?t.b:t.a,L=[lineup(C.uid),lineup(ru)];
  [C.uid,ru].forEach(id=>Object.assign(T[id],rate(id)));
  TOUR=null;
  startMatch(C.uid,ru);
  const g=G;
  g.career={md:C.md,L,po:{lbl,t}};
  g.needW=1;
  asg(g,L)
}
function wp(u,rv,home) {
  const A=crate(u),B=crate(rv),l=(x,y,h)=>Math.max(.25,(h?1.45:1.15)*(1+(x.at-y.de)/70+(x.mi-y.mi)/200)),a=l(A,B,home),b=l(B,A,!home);
  let w=0,d=0;
  for(let i=0;i<1200;i++) {
    const x=poi(a),y=poi(b);
    x>y?w++:x===y&&d++
  }
  const W=Math.round(w/12),D=Math.round(d/12);
  return{w:W,d:D,l:Math.max(0,100-W-D)}
}
function carSim() {
  if(poDue()) {
    const[lbl,t]=poMatch(),[a,b]=csim(t.a,t.b,'po');
    cres(t,a,b);
    const u=t.w===C.uid;
    C.ui.res= {
      k:a===b?(u?'w':'l'):a>b===(t.a===C.uid)?'w':'l',txt:`${lbl} · ${T[t.a].a} ${a}-${b} ${T[t.b].a}${t.pk?' (penaltis: '+T[t.w].a+')':''}${u?' · ¡Victoria!':' · Eliminado del playoff'}`
    };
    poStep();
    return
  }
  if(intDue()) {
    const[c,m]=intMatch();
    [m.sh,m.sa]=isim(m.h,m.a);
    const u=m.h===C.uid,g=u?m.sh:m.sa,o=u?m.sa:m.sh;
    C.ui.res={k:g>o?'w':g<o?'l':'d',txt:`${c.n} · ${T[m.h].a} ${m.sh}-${m.sa} ${T[m.a].a}`};
    intStep();
    return
  }
  if(cupDue()) {
    const t=C.cup.r[C.cup.ri].find(x=>x.w==null&&(x.a===C.uid||x.b===C.uid)),[a,b]=csim(t.a,t.b);
    cres(t,a,b);
    const u=t.w===C.uid;
    C.ui.res= {
      k:a===b?(u?'w':'l'):a>b===(t.a===C.uid)?'w':'l',txt:`Copa · ${T[t.a].a} ${a}-${b} ${T[t.b].a}${t.pk?' (penaltis: '+T[t.w].a+')':''}${u?' · Avanzas de ronda':' · Eliminado de la copa'}`
    };
    cupStep();
    return
  }
  if(C.md>=mds())return;
  const x=C.fx[C.md].find(m=>m.h===C.uid||m.a===C.uid);
  if(!x||x.sh!=null)return;
  simRound(null);
  const g=x.h===C.uid?x.sh:x.sa,o=x.h===C.uid?x.sa:x.sh;
  C.ui.res={k:g>o?'w':g<o?'l':'d',txt:`Jornada ${C.md+1} · ${T[x.h].a} ${x.sh}-${x.sa} ${T[x.a].a}`};
  endRound()
}
/* ---- ascensos/descensos y competiciones internacionales ---- */
const TOP2= {
  Premier:'Championship',LaLiga:'Segunda','Serie A':'Serie B',Bundesliga:'2. Bundesliga','Ligue 1':'Ligue 2','Brasileirão':'Série B Brasil','Liga Arg.':'Primera Nac.'
};
const crate=id=>C.sq[id]?rate(id):{at:T[id].at,mi:T[id].mi,de:T[id].de},pw=id=> {
  const r=crate(id);
  return(r.at+r.mi+r.de)/3
};
function intQuotas(lg0) {
  const cs=ICOMP.filter(c=>c.r.includes(lg0));
  return{c1:cs[0],q1:cs[0]?cs[0].s[lg0]||0:0,c2:cs[1],q2:cs[1]?cs[1].s[lg0]||0:0}
}
function tierPlan(st) {
  C.lastTop=C.tier===1?st.slice():null;
  const{c1,q1,c2,q2}=intQuotas(C.lg0||C.lg),pos=st.indexOf(C.uid)+1;
  if(!C.oth) {
    C.sum.rel=[];
    C.sum.pro=[];
    C.sum.nextInt=pos<=q1?c1.n:pos<=q1+q2?c2.n:'No clasificado';
    return
  }
  const so=C.oth.map(i=>[i,pw(i)*rnd(.93,1.07)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]),t1=C.tier===1,rel=t1?st.slice(-2):so.slice(-2),pro=t1?[so[0],poSimArray(so)]:[st[0],C.po&&C.po.champ!=null?C.po.champ:poSimArray(st)],TP=t1?st:C.oth,D2=t1?C.oth:st,nm=a=>a.map(i=>T[i].n).join(', '),up=t1?rel.includes(C.uid):pro.includes(C.uid);
  C.pend={top:TP.filter(i=>!rel.includes(i)).concat(pro),d2:D2.filter(i=>!pro.includes(i)).concat(rel)};
  C.sum.rel=rel;
  C.sum.pro=pro;
  C.sum.nextInt=t1?(rel.includes(C.uid)?'Descenso a '+TOP2[C.lg0]:pos<=q1?c1.n:pos<=q1+q2?c2.n:'No clasificado'):(pro.includes(C.uid)?'¡Ascenso a '+C.lg0+'!'+(C.uid===pro[1]?' (vía Playoffs)':' (1.º directo)'):'Permanece en '+C.lg);
  C.sum.mv=(up?(t1?'⬇ Has descendido a '+TOP2[C.lg0]+'. ':'⬆ ¡Has ascendido a '+C.lg0+'! '):'')+'Descienden: '+nm(rel)+' · Ascienden: '+T[pro[0]].n+' (1.º) y '+T[pro[1]].n+' (PO)'
}
function tierApply() {
  const p=C.pend;
  if(!p)return;
  C.pend=null;
  const top=p.top.includes(C.uid),set=top?p.top:p.d2;
  if((top?1:2)!==C.tier)C.expBias=0;
  C.tier=top?1:2;
  C.topIds=p.top.slice();
  C.oth=(top?p.d2:p.top).slice();
  C.lg=top?C.lg0:TOP2[C.lg0];
  Object.keys(C.sq).forEach(i=>{if(!set.includes(+i))delete C.sq[i]});
  set.forEach(i=> {
    if(!C.sq[i]) {
      C.sq[i]=genSq(i);C.B[i]=Math.round(sval(i)*.18)
    }
  })
}
const EU=['Premier','LaLiga','Serie A','Bundesliga','Ligue 1','Eredivisie','Primeira','Jupiler Pro','Premiership','Süper Lig'],SAL=['Brasileirão','Liga Arg.','Liga Uru.','Liga Chi.','Liga Col.','Liga Ecu.','Liga Par.','Liga Per.','Liga Bol.','Liga Ven.'],CAM=['Liga Nacional GUA','Liga Nacional HON','Liga Primera ESA','Liga Primera NCA','Liga FPD CRC','LPF PAN'];
const CAM26='ATG,MIX,MUN2,XEL,OLI2,MOT,MRT,ALZ,FAS,LAF,DIR,RLE,LDA,CTG,HER,SAP,PAZ,ALP,UME'.split(',');
const ICOMP=[ {
  id:'cl',n:'Champions League',ab:'CL',r:EU,s: {
    Premier:4,LaLiga:4,'Serie A':4,Bundesliga:4,'Ligue 1':3,Eredivisie:3,Primeira:3,'Jupiler Pro':3,Premiership:2,'Süper Lig':2
  }
}, {
  id:'el',n:'Europa League',ab:'EL',r:EU,s:{Premier:2,LaLiga:2,'Serie A':2,Bundesliga:2,'Ligue 1':2,Eredivisie:2,Primeira:2,Premiership:1,'Süper Lig':1}
}, {
  id:'lb',n:'Copa Libertadores',ab:'LIB',r:SAL,s: {
    'Brasileirão':6,'Liga Arg.':6,'Liga Uru.':3,'Liga Col.':3,'Liga Chi.':3,'Liga Ecu.':3,'Liga Par.':3,'Liga Per.':3,'Liga Bol.':1,'Liga Ven.':1
  }
}, {
  id:'su',n:'Copa Sudamericana',ab:'SUD',r:SAL,s: {
    'Brasileirão':4,'Liga Arg.':4,'Liga Uru.':1,'Liga Col.':1,'Liga Chi.':1,'Liga Ecu.':1,'Liga Par.':1,'Liga Per.':1,'Liga Bol.':1,'Liga Ven.':1
  }
}, {
  id:'cc',n:'Central American Cup',ab:'CAC',r:CAM,s: {
    'Liga FPD CRC':4,'Liga Nacional GUA':4,'Liga Primera ESA':3,'Liga Nacional HON':3,'LPF PAN':3,'Liga Primera NCA':2
  }
}
];
const iab=c=>c&&(c.ab||{cl:'CL',el:'EL',lb:'LIB',su:'SUD',cc:'CAC'}[c.id]||'INT');
const intEvs=c=> {
  const M=mds();
  if(c.pre)return M>30?[2,5,8,11,14,17,20,23,26,28,31,34]:[1,2,4,5,7,8,10,11,13,14,16,17];
  if(c.g.length===8)return M>30?[2,5,8,11,14,17,20,22,25,27,30,32,36]:[1,2,4,5,7,8,10,11,13,14,16,17,20];
  return M>30?[2,5,8,11,14,17,22,25,28,31,35]:[1,3,5,7,10,12,14,15,17,18,20]
};
const intMaxEv=c=>(c.g.length===8?13:11)+(c.pre?1:0);
const topOf=lg=>lg===C.lg0?C.topIds:T.filter(t=>t.lg===lg).map(t=>t.id);
function ordOf(lg) {
  const ids=topOf(lg);
  if(lg===C.lg0&&C.lastTop)return C.lastTop.filter(i=>ids.includes(i)).concat(ids.filter(i=>!C.lastTop.includes(i)));
  return ids.map(i=>[i,pw(i)*rnd(.92,1.08)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])
}
function mkGroups(c,ids) {
  const ng=Math.max(1,Math.floor(ids.length/4)),tot=ng*4,s=ids.slice(0,tot).sort((a,b)=>pw(b)-pw(a)),pots=[0,1,2,3].map(k=>shuf(s.slice(k*ng,(k+1)*ng))),g=Array.from({length:ng},(_,k)=>pots.map(p=>p[k])),gm=[];
  g.forEach((q,gi)=> {
    const[a,b,d,e]=q;[[[a,b],[d,e]],[[a,d],[b,e]],[[a,e],[b,d]]].forEach((R,i)=>R.forEach(([x,y])=> {
      gm.push({r:i,g:gi,h:x,a:y,sh:null,sa:null});gm.push({r:i+3,g:gi,h:y,a:x,sh:null,sa:null})
    }))
  });
  c.g=g;c.gm=gm;c.ng=ng;
}
function mkInt(cm,ids) {
  if(cm.id==='cc') {
    const s=ids.slice().sort((a,b)=>pw(b)-pw(a)),preN=Math.max(0,s.length-16),preTeams=s.splice(s.length-preN*2,preN*2),pre=[];
    for(let i=0;i<preTeams.length;i+=2)pre.push(mkTie(preTeams[i],preTeams[i+1],true));
    const c={id:cm.id,n:cm.n,ab:cm.ab,t:ids.slice(),s,pre:pre.length?pre:null,byes:s.slice(),g:[],gm:[],ng:4,ev:0,ko:[],champ:null};
    if(!c.pre)mkGroups(c,s);
    return c
  }
  const ng=Math.max(1,Math.floor(ids.length/4)),tot=ng*4,s=ids.slice(0,tot).sort((a,b)=>pw(b)-pw(a)),pots=[0,1,2,3].map(k=>shuf(s.slice(k*ng,(k+1)*ng))),g=Array.from({length:ng},(_,k)=>pots.map(p=>p[k])),gm=[];
  g.forEach((q,gi)=> {
    const[a,b,c,d]=q;[[[a,b],[c,d]],[[a,c],[b,d]],[[a,d],[b,c]]].forEach((R,i)=>R.forEach(([x,y])=> {
      gm.push({r:i,g:gi,h:x,a:y,sh:null,sa:null});gm.push({r:i+3,g:gi,h:y,a:x,sh:null,sa:null})
    }))
  });
  return{id:cm.id,n:cm.n,ab:cm.ab,t:s,g,gm,ng,ev:0,ko:[],champ:null}
}
function intNew() {
  const used=new Set(),O={},cs=ICOMP.map(cm=> {
    cm.r.forEach(l=>O[l]=O[l]||ordOf(l));
    const seeded=cm.id==='cc'&&C.season===1?CAM26.map(a=>{const t=T.find(x=>x.a===a);return t?t.id:null}).filter(i=>i!=null&&!used.has(i)):null;
    let ids=[];
    if(seeded)ids=seeded;
    else {
      const tgt=Object.values(cm.s).reduce((a,b)=>a+b,0);
      cm.r.forEach(l=>ids.push(...O[l].filter(i=>!used.has(i)).slice(0,cm.s[l]||0)));
      ids.forEach(i=>used.add(i));
      const rest=cm.r.flatMap(l=>O[l].filter(i=>!used.has(i))).sort((a,b)=>pw(b)-pw(a));
      while(ids.length<tgt&&rest.length) {
        const i=rest.shift();ids.push(i);used.add(i)
      }
    }
    ids.forEach(i=>used.add(i));
    return mkInt(cm,ids)
  });
  C.int={comps:cs,u:cs.findIndex(c=>c.t.includes(C.uid))}
}
const evMs=(c,e)=> {
  const off=c.pre?1:0;
  if(c.pre&&e===0)return c.pre.flatMap(t=>t.m);
  if(e<6+off)return c.gm.filter(m=>m.r===e-off);
  const rel=e-(6+off);
  return c.ko[Math.floor(rel/2)].ties.map(t=>t.m[e===intMaxEv(c)-1?0:rel%2])
};
function grpTab(c,gi) {
  const t={};
  c.g[gi].forEach(i=>t[i]={i,p:0,gf:0,ga:0,pj:0});
  c.gm.filter(m=>m.g===gi&&m.sh!=null).forEach(m=> {
    const A=t[m.h],B=t[m.a];A.pj++;B.pj++;A.gf+=m.sh;A.ga+=m.sa;B.gf+=m.sa;B.ga+=m.sh;if(m.sh>m.sa)A.p+=3;else if(m.sh<m.sa)B.p+=3;else {
      A.p++;B.p++
    }
  });
  return Object.values(t).sort((x,y)=>y.p-x.p||(y.gf-y.ga)-(x.gf-x.ga)||y.gf-x.gf)
}
const mkTie=(a,b,one)=>({a,b,w:null,pk:0,m:one?[{h:a,a:b,sh:null,sa:null}]:[{h:a,a:b,sh:null,sa:null},{h:b,a:a,sh:null,sa:null}]});
function tieRes(t) {
  if(t.w!=null)return;
  const g=x=>t.m.reduce((s,m)=>s+(m.h===x?m.sh:m.sa),0),A=g(t.a),B=g(t.b);
  if(A!==B)t.w=A>B?t.a:t.b;
  else {
    t.pk=1;
    t.w=Math.random()<.5+(pw(t.a)-pw(t.b))/200?t.a:t.b
  }
}
function intAfter(c) {
  c.ev++;
  const off=c.pre?1:0,mx=intMaxEv(c);
  if(off&&c.ev===1) {
    c.pre.forEach(tieRes);
    mkGroups(c,[...c.byes,...c.pre.map(t=>t.w)])
  }else if(c.ev===6+off) {
    const G=c.g.map((_,i)=>grpTab(c,i)),W=G.map(x=>x[0].i),R=G.map(x=>x[1].i),ts=[];
    for(let i=0;i<G.length;i+=2)ts.push(mkTie(W[i],R[i+1]),mkTie(W[i+1],R[i]));
    c.ko=[{ties:ts}]
  }else if(c.ev>6+off&&c.ev<mx&&(c.ev-(6+off))%2===0) {
    const ts=c.ko[c.ko.length-1].ties;
    ts.forEach(tieRes);
    const w=ts.map(t=>t.w),nx=[];
    for(let i=0;i<w.length;i+=2)nx.push(mkTie(w[i],w[i+1],c.ev===mx-1));
    c.ko.push({ties:nx})
  }else if(c.ev===mx) {
    const t=c.ko[c.ko.length-1].ties[0];
    tieRes(t);
    c.champ=t.w
  }
}
function isim(a,b) {
  const x=crate(a),y=crate(b),g=(p,q,h)=>poi(Math.max(.25,h*1.3*(1+(p.at-q.de)/70+(p.mi-q.mi)/200)));
  return creditSim('int',a,b,g(x,y,1.12),g(y,x,.95))
}
function intStep() {
  const I=C.int;
  if(!I)return;
  I.comps.forEach(c=> {
    const mx=intMaxEv(c),EV=intEvs(c);while(c.ev<mx&&C.md>=EV[c.ev]) {
      let pend=false;for(const m of evMs(c,c.ev)) {
        if(m.sh!=null)continue;if(m.h===C.uid||m.a===C.uid) {
          pend=true;continue
        }[m.sh,m.sa]=isim(m.h,m.a)
      }if(pend)break;intAfter(c)
    }
  })
}
function intFinish() {
  const I=C.int;
  if(!I)return;
  I.comps.forEach(c=> {
    const mx=intMaxEv(c);let g=0;while(c.ev<mx&&g++<25) {
      for(const m of evMs(c,c.ev))if(m.sh==null)[m.sh,m.sa]=isim(m.h,m.a);intAfter(c)
    }
  })
}
function intMatch() {
  const c=C.int&&C.int.comps[C.int.u];
  if(!c)return null;
  const mx=intMaxEv(c),EV=intEvs(c);
  if(c.ev>=mx||C.md<EV[c.ev])return null;
  const m=evMs(c,c.ev).find(m=>m.sh==null&&(m.h===C.uid||m.a===C.uid));
  return m?[c,m]:null
}
const intDue=()=>!!intMatch();
function intRound(c) {
  if(c.pre&&c.ev===0)return'Ronda preliminar';
  const off=c.pre?1:0,mx=intMaxEv(c);
  if(c.ev<6+off)return'Grupos, jornada '+(c.ev-off+1);
  if(c.ev===mx-1)return'Final';
  const rel=c.ev-(6+off),st=c.g.length===8?['Octavos','Cuartos','Semifinales']:['Cuartos','Semifinales'];
  return st[Math.floor(rel/2)]+' '+(rel%2===0?'(ida)':'(vuelta)')
}
const intTie=()=> {
  const[c,m]=intMatch();
  return{a:m.h,b:m.a,int:c.n+' · '+intRound(c)}
};
function intSt(c) {
  if(c.champ!=null)return c.champ===C.uid?'¡Campeón!':'Eliminado';
  const off=c.pre?1:0;
  if(c.ev<6+off) {
    if(c.pre&&c.ev===0)return c.byes.includes(C.uid)?'Fase de grupos':'Ronda preliminar';
    return c.g.some(g=>g.includes(C.uid))?'Fase de grupos':'Eliminado'
  }
  const alive=c.ko[c.ko.length-1].ties.some(t=>t.a===C.uid||t.b===C.uid);
  return alive?intRound(c).split(' (')[0]:'Eliminado'
}
function carInt() {
  const[c,m]=intMatch(),ru=m.h===C.uid?m.a:m.h,tmp=!C.sq[ru];
  if(tmp)C.sq[ru]=genSq(ru);
  const L=[lineup(C.uid),lineup(ru)];
  [C.uid,ru].forEach(id=>Object.assign(T[id],rate(id)));
  if(tmp)delete C.sq[ru];
  TOUR=null;
  startMatch(C.uid,ru);
  const g=G;
  g.career={md:C.md,L,int:{c:c.id,m}};
  const mx=intMaxEv(c),off=c.pre?1:0;
  if((c.pre&&c.ev===0)||c.ev===mx-1)g.needW=1;
  else if(c.ev>=6+off&&(c.ev-(6+off))%2===1) {
    const t=c.ko[Math.floor((c.ev-(6+off))/2)].ties.find(x=>x.m.includes(m));
    if(t) {
      const l1=t.m[0],u1=l1.h===C.uid?l1.sh:l1.sa,r1=l1.h===C.uid?l1.sa:l1.sh;
      g.needW=1;
      g.agg=u1-r1
    }
  }
  asg(g,L)
}
function intKO(c) {
  const ph='<div class="mt ph"><div class=tm><span>Por definir</span><b>—</b></div><div class=tm><span>Por definir</span><b>—</b></div></div>',sc=(t,i)=>t.m.reduce((s,m)=>s+(m.sh==null?0:m.h===i?m.sh:m.sa),0),row1=(t,i)=>`<div class="tm ${t.w===i?'win':t.w!=null?'lose':''}">${crest(T[i])}<span>${T[i].a}</span><b>${t.m.some(m=>m.sh!=null)?sc(t,i):'—'}</b></div>`,tie=t=>`<div class="mt ${t.a===C.uid||t.b===C.uid?'u':''}">${row1(t,t.a)}${row1(t,t.b)}${t.pk?'<span class=pk>Penales</span>':''}</div>`,st=c.g.length===8?[['Octavos (ida y vuelta)',8],['Cuartos (ida y vuelta)',4],['Semifinales (ida y vuelta)',2],['Final',1]]:[['Cuartos (ida y vuelta)',4],['Semifinales (ida y vuelta)',2],['Final',1]];
  return'<div class=fe-brk-box><div id=bb style="max-height:none">'+st.map(([n,cnt],i)=> {
    const ts=c.ko[i]?c.ko[i].ties:Array(cnt).fill(null);return`<div class=rd><small>${n}</small><div class=rb>${ts.map((t,j)=>`<div class="sl ${j%2?'b':'a'} ${i===st.length-1?'z':''}">${t?tie(t):ph}${j%2?'':'<i class=jn></i>'}</div>`).join('')}</div></div>`
  }).join('')+'</div></div>'
}
const tbl=(h,r,lbl='')=>`<div class=fe-table-wrap><div class=fe-table-scroll tabindex=0 role=region aria-label="${lbl||'Tabla de datos'}"><table class=tb><thead><tr>`+h.map(x=>`<th scope=col>${x}</th>`).join('')+'</tr></thead><tbody>'+r.join('')+'</tbody></table></div></div>',row=(c,cls)=>`<tr class="${cls||''}">`+c.map(x=>`<td>${x}</td>`).join('')+'</tr>';
function squadBreakdown(squad){
  const names={liga:'Liga',cup:'Copa',int:'Internacional',po:'Playoff',legacy:'Sin desglose (2.2)'};
  const rows=[];
  for(const p of squad){
    for(const [key,name] of Object.entries(names)){
      const r=seasonStats(p)[key];
      if(!r)continue;
      const detail=k=>r.played?r[k]||0:'—';
      rows.push(row([p.nm,name,r.pj,r.starts??(key==='legacy'?'—':0),r.min??'—',r.gl,
        key==='legacy'?'—':r.assists||0,detail('shots'),detail('target'),detail('completed'),detail('passes'),
        detail('recoveries'),detail('saves'),detail('yellow'),detail('red')]))
    }
  }
  if(!rows.length)return '';
  const button='<button type=button class="fe-flat-btn" data-a=breakdown aria-expanded="'+!!C.ui.breakdown+'">'+(C.ui.breakdown?'Ocultar':'Ver')+' estadísticas por competición</button>';
  if(!C.ui.breakdown)return button;
  return button+tbl(['Jugador','Competición','PJ','Tit.','Min','G','Asist.','Tiros','A puerta','Pases buenos','Pases','Recup.','Paradas','TA','TR'],rows,'Estadísticas por competición')
    +'<small class=fe-mono-count>Los partidos simulados cuentan para PJ, titularidades, minutos, goles y asistencias. Las demás columnas solo incluyen partidos jugados. Los registros de la 2.2 se conservan sin asignar competición.</small>'
}
const VIEW= {
  int() {
    const I=C.int;
    if(!I)return'<p class=fe-mono-sub>Sin competiciones.</p>';
    const k=C.ui.ic!=null?C.ui.ic:(I.u>=0?I.u:0),c=I.comps[k];
    const off=c.pre?1:0,ng=c.ng||c.g.length;
    const stTxt=c.champ!=null?'Campeón: '+T[c.champ].n:(c.pre&&c.ev===0?'Ronda preliminar':c.ev<6+off?'Fase de grupos · jornada '+(c.ev-off+1)+' de 6':'Fase final · '+intRound(c));
    const preBlock=c.pre&&c.ev===0?`<div class=fe-page-head><span style="font-family:var(--font-display);font-size:15px;font-weight:700;text-transform:uppercase">RONDA PRELIMINAR</span><span class=fe-mono-count>${c.pre.length} LLAVES · PARTIDO ÚNICO</span></div>`+tbl(['Partido','Resultado'],c.pre.map(t=>{const m=t.m[0];return row([`${T[t.a].n} - ${T[t.b].n}`,m.sh==null?'Por jugar':`<span class=tabular>${m.sh} - ${m.sa}${t.pk?' (pen. '+T[t.w].a+')':''}</span>`],t.a===C.uid||t.b===C.uid?'me':'')}),'Ronda preliminar')+`<p><small>Los ${c.pre.length} ganadores completan los ${ng} grupos junto a los ${c.byes.length} clubes exentos.</small></p>`:'';
    return`<div class=chips style="justify-content:center">${I.comps.map((x,i)=>`<button type=button class="chip ${i===k?'on':''}" data-a=ic data-i=${i}>${i===I.u?'<span class="material-symbols-outlined" style="font-size:15px" aria-hidden="true">star</span>':''}<span>${x.n}</span></button>`).join('')}</div>`
      +`<div class=fe-page-head><span class=fe-brand-crumb style="color:var(--on-surface);font-size:14px;font-family:var(--font-display);font-weight:700;text-transform:uppercase">${c.n} · ${stTxt}${I.u===k?'':' · No participas'}</span><span class=fe-mono-count>${ng} GRUPOS · CLASIFICAN 1.º Y 2.º</span></div>`
      +preBlock
      +(c.ko.length?intKO(c):'')
      +(c.g.length?`<div class=fe-page-head><span style="font-family:var(--font-display);font-size:15px;font-weight:700;text-transform:uppercase">FASE DE GRUPOS</span></div>`
      +`<div class="kg cols-3">`+c.g.map((_,gi)=>`<div class=fe-table-wrap><div style="background:var(--surface-low);border-bottom:1px solid var(--outline-variant);padding:8px 14px;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.6px">Grupo ${'ABCDEFGH'[gi]}</div><table class=tb><thead><tr><th scope=col>Equipo</th><th scope=col class=num>PJ</th><th scope=col class=num>DG</th><th scope=col class=num>PTS</th></tr></thead><tbody>`+grpTab(c,gi).map(x=>`<tr class="${x.i===C.uid?'me':''}"><td>${T[x.i].n}</td><td class=num>${x.pj}</td><td class=num>${x.gf-x.ga}</td><td class=num><b style="color:${x.i===C.uid?'var(--primary)':'var(--on-surface)'}">${x.p}</b></td></tr>`).join('')+'</tbody></table></div>').join('')+'</div>':'')
  }, alin() {
    const comp=poDue()?'po':intDue()?'int':cupDue()?'cup':'liga';
    const restFit=p=>fitnessAfter(p,comp)+'%';
    const m=luGet(),ps=luPos(),rows={F:[],M:[],D:[],G:[]},sl=C.ui.sl;
    m.forEach((p,i)=>rows[ps[i]].push([p,i]));
    const cand=sl!=null?C.sq[C.uid].filter(p=>p.pos===ps[sl]).sort((a,b)=>b.ovr-a.ovr):[];
    return`<div class=fe-tactics-bar><div class=chips role=group aria-label=Formación><span class=frow-lbl style="padding:0 6px">Formación</span>${Object.keys(FMS).map(f=>`<button type=button class="chip tabular ${(S.fm||'2-2-2')===f?'on':''}" data-a=fm data-f=${f}>${f}</button>`).join('')}<button type=button class="chip ${C.autoLineup?'on':''}" data-a=lauto aria-pressed="${!!C.autoLineup}">Automática · ${C.autoLineup?'Sí':'No'}</button></div><div class=chips role=group aria-label=Mentalidad><span class=frow-lbl style="padding:0 6px">Táctica</span>${TACN.map((t,i)=>`<button type=button class="chip ${(S.tac??1)===i?'on':''}" data-a=tac data-i=${i}>${t}</button>`).join('')}</div></div>`
      +`<div class=lu><div class=pitch aria-label="Cancha táctica"><div class=pitch-stripes><div></div><div></div><div></div><div></div></div><svg viewBox="0 0 300 400" preserveAspectRatio="none" class=pitch-svg aria-hidden="true"><rect x="8" y="8" width="284" height="384" fill="none" stroke="#2E5440" stroke-width="2"></rect><line x1="8" y1="200" x2="292" y2="200" stroke="#2E5440" stroke-width="2"></line><circle cx="150" cy="200" r="36" fill="none" stroke="#2E5440" stroke-width="2"></circle><rect x="88" y="8" width="124" height="48" fill="none" stroke="#2E5440" stroke-width="2"></rect><rect x="88" y="344" width="124" height="48" fill="none" stroke="#2E5440" stroke-width="2"></rect></svg>`
      +['F','M','D','G'].map(k=>`<div class=prow>${rows[k].map(([p,i])=>`<button type=button class="slot2 ${sl===i?'on':''}" data-a=slot data-i=${i}><b>${p.ovr}</b><small>${p.nm.split('. ')[1]||p.nm}</small>${p.sus>0?'<em>SANC</em>':p.fit<85?'<em>'+p.fit+'%</em>':''}</button>`).join('')}</div>`).join('')
      +`</div><div style="display:flex;flex-direction:column;gap:12px">`
      +`<div class=kc><h4>Recuperación · ${comp==='liga'?'Liga':comp==='int'?'Internacional':comp==='po'?'Playoff':'Copa'}</h4><div class=kv><span>Si descansa el próximo partido</span><b style="color:var(--primary)">+${restGain(comp)} pts · máx. 100 %</b></div><small>${C.autoLineup?'Rotación activa por posición y físico. Elegir un suplente desactiva la rotación.':'Alineación manual. Activa Automática para rotar antes de cada partido.'}</small></div>`
      +(sl!=null
        ?`<div class=fe-table-wrap><div style="padding:10px 14px;background:var(--surface-low);border-bottom:1px solid var(--outline-variant);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span style="font-weight:600">Elige quién juega de</span>${POS[ps[sl]]}<span style="color:var(--on-surface-variant)">(sustituye a ${m[sl].nm})</span></div><span class=fe-mono-count>${cand.length} DISPONIBLES</span></div><div class=fe-table-scroll><table class=tb><thead><tr><th scope=col>Nombre</th><th scope=col class=num>Edad</th><th scope=col class=num>Media</th><th scope=col class=num>Fís.</th><th scope=col class=num>Si descansa</th><th scope=col class=center>Est.</th><th scope=col class=right>Acción</th></tr></thead><tbody>`+cand.map(p=>row([`<b>${p.nm}</b>`,`<span class=tabular>${p.age}</span>`,`<span class=tabular style="color:${m.includes(p)?'var(--primary)':'var(--on-surface)'}">${p.ovr}</span>`,`<span class=tabular>${p.fit}%</span>`,`<span class=tabular style="color:var(--primary)">${restFit(p)}</span>`,p.sus>0?'<span style="color:var(--error)">Sanc.</span>':p.frm>0?'<span style="color:var(--primary)">▲</span>':'—',m.includes(p)?'<span class=tabular style="color:var(--primary)">TITULAR</span>':p.sus>0?'<span style="color:var(--error)">Sancionado</span>':`<button type=button class=fe-flat-btn data-a=lset data-id=${p.id}>Poner</button>`],m.includes(p)?'me':'')).join('')+'</tbody></table></div></div>'
        :'<div class=kc><h4>Selector de posición</h4><p style="margin:0;color:var(--on-surface-variant)">Toca un jugador de la cancha táctica para cambiarlo. Los indicadores muestran baja forma física o sanción.</p></div>')
      +`<div class=kc><h4>Reservas</h4><p style="margin:0;font-size:13px;color:var(--on-surface-variant);line-height:1.8">${C.sq[C.uid].filter(p=>!m.includes(p)).sort((a,b)=>b.ovr-a.ovr).map(p=>POS[p.pos]+' '+p.nm+' <span class=tabular>('+p.ovr+(p.sus>0?' SANC':'')+')</span>').join(' · ')}</p></div>`
      +'</div></div>'
  }, copa() {
    const c=C.cup;
    if(!c)return'<p class=fe-mono-sub>Sin copa.</p>';
    const uMatch=c.r[c.ri]?c.r[c.ri].find(t=>t.w==null&&(t.a===C.uid||t.b===C.uid)):null;
    const rnPills=c.r.map((_,i)=>`<span style="font-size:11px;font-weight:600;padding:4px 10px;border-radius:2px;text-transform:uppercase;${i===c.ri&&!c.done?'background:var(--primary);color:var(--on-primary)':'background:var(--surface);color:var(--outline);border:1px solid var(--outline-variant)'}">${cupRn(c,i)}</span>`).join('');
    return(c.done&&c.champ===C.uid?`<div class=trbn>¡Campeón de ${c.n}!</div>`:'')
      +`<div class=fe-page-head><div style="display:flex;align-items:center;gap:10px"><span style="font-family:var(--font-display);font-size:16px;font-weight:700;text-transform:uppercase">${c.n} · CUADRO</span><span class=fe-mono-count>${cupSt()}</span></div><div style="display:flex;flex-wrap:wrap;gap:6px">${rnPills}</div></div>`
      +`<div class=fe-copa-grid>`
      +tbl(['Ronda','Partido','Resultado'],c.r.flatMap((R,i)=>R.map(t=>row([cupRn(c,i),T[t.a].n+' - '+T[t.b].n,t.w==null?'Por jugar':`<span class=tabular>${t.sa} - ${t.sb}${t.pk?' (pen. '+T[t.w].a+')':''}</span>`],t.a===C.uid||t.b===C.uid?'me':''))),'Cuadro de '+c.n)
      +`<aside class=kc style="justify-content:space-between"><div style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;border-bottom:1px solid var(--outline-variant)"><span style="font-family:var(--font-display);font-size:14px;font-weight:700;text-transform:uppercase">TU RECORRIDO</span><span class=tabular style="font-size:11px;color:var(--primary)">${c.ri===0&&c.by.includes(C.uid)?'CABEZA DE SERIE':cupSt().toUpperCase()}</span></div><div style="background:rgba(46,84,64,0.35);border:1px solid var(--pitch-line);border-radius:2px;padding:12px"><span style="font-size:11px;font-weight:600;color:var(--primary);text-transform:uppercase">${cupRn(c,Math.min(c.ri,c.r.length-1))}</span><p style="margin:4px 0 0;font-weight:600">${cupSt()}</p><small style="color:var(--on-surface-variant);display:block;margin-top:4px">${c.pre?`Los ${c.by.length} clubes más fuertes están exentos de la fase previa.`:'Todos los clubes entran en la ronda inicial.'}</small></div><div><div class=kv><span>Próximo rival</span><b>${uMatch?T[uMatch.a===C.uid?uMatch.b:uMatch.a].n:'Por definir'}</b></div><div class=kv><span>Formato</span><b>Partido único</b></div><div class=kv><span>Desempate</span><b>Penales directos</b></div></div></div><div style="border-top:1px solid var(--outline-variant);padding-top:10px;display:flex;justify-content:space-between;font-size:11px"><span style="color:var(--outline);font-weight:600">PREMIO CAMPEÓN</span><b class=tabular style="color:var(--secondary)">+10.0 M€</b></div></aside></div>`
  }, inicio() {
    if(C.done)return VIEW.final();
    const po=poMatch();
    if(!po&&!intDue()&&!cupDue()&&C.md>=mds())return'<div class=kc><h4>Temporada terminada</h4>'+expiryNotice()+'<button type=button class="fe-btn fe-btn-pri" data-a=end><span><span>Ver resumen de temporada</span></span></button></div>';
    const cup=po?{a:po[1].a,b:po[1].b,po:po[0]}:intDue()?intTie():cupDue()?C.cup.r[C.cup.ri].find(t=>t.w==null&&(t.a===C.uid||t.b===C.uid)):null,x=C.md<mds()?C.fx[C.md].find(m=>m.h===C.uid||m.a===C.uid):null,h=cup?cup.a:x.h,a=cup?cup.b:x.a,ru=h===C.uid?a:h,A=rate(C.uid),B=crate(ru),P=wp(C.uid,ru,h===C.uid),st=stand(),pos=st.indexOf(C.uid)+1,N=st.length||20,objl=C.objl||[C.obj],objDone=objl.filter(o=>objLive(o).ok).length,tt=C.tab[C.uid],cm=(k,n)=>`<span class="${A[k]>=B[k]?'g':''}">${A[k]}</span><b>${n}</b><span class="${B[k]>=A[k]?'g':''}">${B[k]}</span>`, fm=C.fx.slice(0,C.md).map(r=>r.find(m=>m.h===C.uid||m.a===C.uid)).filter(m=>m.sh!=null).slice(-5).map(m=> {
      const g=m.h===C.uid?m.sh:m.sa,o=m.h===C.uid?m.sa:m.sh;return`<b class="${g>o?'w':g<o?'l':'d'}" title="${T[m.h].a} ${m.sh}-${m.sa} ${T[m.a].a}">${g>o?'V':g<o?'D':'E'}</b>`
    }).join('');
    const hLabel=cup?(cup.po?cup.po:cup.int?cup.int:C.cup.n+' · '+cupRn(C.cup,C.cup.ri)):'PRÓXIMO PARTIDO · JORNADA '+(C.md+1)+' DE '+mds();
    const resIcon=C.ui.res?(C.ui.res.k==='w'?'check_circle':C.ui.res.k==='d'?'remove':'cancel'):'';
    return(C.ui.res?`<div class="rbn ${C.ui.res.k}"><span class="material-symbols-outlined" style="font-size:18px" aria-hidden="true">${resIcon}</span><span>${C.ui.res.k==='w'?'Victoria':C.ui.res.k==='d'?'Empate':'Derrota'} · ${C.ui.res.txt}</span></div>`:'')
      +`<div class="kg cols-3" style="align-items:start"><div class="kc hero"><div class=kc-hero-head><span>${hLabel}</span><span style="display:inline-flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:flex-end"><button type=button class=chip data-a=tab data-t=objetivos style="padding:3px 9px;font-size:11px" title="Ver objetivos de temporada"><span class="material-symbols-outlined" style="font-size:14px" aria-hidden="true">flag</span>${objDone}/${objl.length} objetivos</button>${C.lg} · ${h===C.uid?'ESTADIO LOCAL':'ESTADIO VISITANTE'}</span></div>`
      +`<div class=vs><div class=vs-side>${crest(T[h])}<b>${T[h].n}</b><small>Local</small></div><div class=vs-mid><span>VS</span><div class=cmp>${cm('at','Ataque')}${cm('mi','Medio')}${cm('de','Defensa')}</div></div><div class=vs-side>${crest(T[a])}<b>${T[a].n}</b><small>Visitante</small></div></div>`
      +`<div style="display:flex;flex-direction:column;gap:6px"><div class=wp><i class=w style="flex:${P.w}">${P.w}%</i><i class=d style="flex:${P.d}">${P.d}%</i><i class=l style="flex:${P.l}">${P.l}%</i></div><small class=fe-mono-count>Probabilidad: victoria · empate · derrota</small></div>`
      +`<div class=hb><button type=button class="fe-btn fe-btn-pri" data-a=play><span><span class="material-symbols-outlined" aria-hidden="true">play_arrow</span><span>JUGAR PARTIDO</span></span></button><button type=button class="fe-btn fe-btn-sec" data-a=sim><span><span class="material-symbols-outlined" style="color:var(--primary)" aria-hidden="true">fast_forward</span><span>SIMULAR PARTIDO</span></span></button></div></div>`
      +`<div class=kc><h4>Finanzas</h4><div><div class=kv><span>Presupuesto</span><b>${f1(C.B[C.uid])} M€</b></div><div class=kv><span>Masa salarial</span><b>${f1(wages(C.uid))} M€/año</b></div><div class=kv><span>Valor de plantilla</span><b>${f1(sval(C.uid))} M€</b></div></div></div>`
      +`<div class=kc><h4>Competiciones</h4><div><div class=kv><span>${C.lg}</span><b style="color:var(--primary)">${pos}º · ${pts(tt)} pts</b></div><div class=kv><span>${C.cup?C.cup.n:'Copa'}</span><b>${C.cup?cupSt():'—'}</b></div><div class=kv><span>${C.int&&C.int.u>=0?C.int.comps[C.int.u].n:'Internacional'}</span><b>${C.int&&C.int.u>=0?intSt(C.int.comps[C.int.u]):'No clasificado'}</b></div></div></div>`
      +`<div class=kc><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><h4>Forma reciente</h4><div class=form>${fm||'<small style="color:var(--outline)">—</small>'}</div></div><div><div class=kv><span>Balance</span><b>${tt.w}V ${tt.d}E ${tt.l}D · ${tt.gf}-${tt.ga}</b></div><div class=kv><span>Sistema</span><b>${S.fm||'2-2-2'} · ${TACN[S.tac??1]}</b></div>${(()=>{const sq=C.sq[C.uid],su=sq.filter(p=>p.sus>0).length,ex=sq.filter(p=>p.con<=1).length;return(su||ex)?`<div class=kv><span>Avisos</span><b style="color:var(--secondary)">${su?su+' sanc. ':''}${ex?ex+' contratos vencen al finalizar la temporada':''}</b></div>`:''})()}</div></div></div>`
  }, objetivos() {
    const N=stand().length||20,objl=C.objl||[C.obj],
      live=objl.map(o=>({o,L:objLive(o)})),done=live.filter(x=>x.L.ok).length,failed=live.filter(x=>x.L.failed).length,
      total=objl.reduce((s,o)=>s+o.bonus,0),secured=live.filter(x=>x.L.ok).reduce((s,x)=>s+x.o.bonus,0),
      pc=Math.round(done/objl.length*100),
      recent=(C.hist||[]).slice(-3).reverse(),exp=C.obj.exp??'—',rank=C.obj.rank??'—';
    return`<div class=fe-page-head><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span style="font-family:var(--font-display);font-size:16px;font-weight:700;text-transform:uppercase">OBJETIVOS DE TEMPORADA</span><span class=fe-mono-count>TEMPORADA ${C.season}/10 · ${C.lg}</span></div><span class=bdg>${done}/${objl.length} cumplidos</span></div>`
      +`<div class=kc><div style="display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><h4>Exigencia de la directiva</h4><div style="margin-top:6px;font-family:var(--font-mono);font-size:12px;color:var(--on-surface-variant)">La directiva espera un puesto <b style="color:var(--on-surface)">${exp}º</b> · plantilla <b style="color:var(--on-surface)">${rank}ª de ${N}</b></div></div><div style="text-align:right;font-family:var(--font-mono);font-size:12px;color:var(--on-surface-variant)">Bono total<br><b style="font-size:16px;color:var(--secondary)">${total} M€</b></div></div><div class=pbar style="margin:2px 0"><i style="width:${pc}%"></i></div><div class=obj-grid>${live.map(({o,L})=>`<div class=obj-tile style="border-color:${L.ok?'rgba(90,240,179,.4)':'var(--outline-variant)'}"><span style="color:${L.color}" aria-hidden="true">●</span><div class=obj-main><div class=obj-txt>${o.txt}</div><div class=obj-detail><strong style="color:${L.color}">${L.state}</strong> · ${o.kind==='rival'?'Rival: ':o.kind==='youth'?'Mejor sub-21: ':'Ahora: '}${L.detail||'—'}</div></div><b class=obj-bonus style="color:${L.ok?'var(--primary)':'var(--secondary)'}">${o.bonus} M€</b></div>`).join('')}</div><small class=fe-mono-count>Los objetivos cambian cada temporada según la plantilla y la campaña anterior; la directiva ajusta la exigencia con tu rendimiento.</small></div>`
      +`<div class="kg cols-2"><div class=kc><h4>Últimas campañas</h4><div>${recent.length?recent.map(h=>`<div class=kv><span>Temporada ${h.s}${h.tier!=null&&h.tier!==C.tier?' · D'+h.tier:''}</span><b>${h.pos}º${h.champ?' · campeón':''}</b></div>`).join(''):'<div class=kv><span>Primera temporada</span><b>—</b></div>'}</div><small class=fe-mono-count>La exigencia sube si rindes por encima de lo esperado y se relaja si rindes por debajo.</small></div>`
      +`<div class=kc><h4>Bonificaciones</h4><div><div class=kv><span>Por cumplir todos</span><b style="color:var(--secondary)">${total} M€</b></div><div class=kv><span>Ya asegurado</span><b style="color:${secured?'var(--primary)':'var(--on-surface)'}">${secured} M€</b></div><div class=kv><span>Objetivos pendientes</span><b>${objl.length-done-failed}</b></div><div class=kv><span>Objetivos fallidos</span><b>${failed}</b></div></div><small class=fe-mono-count>El bono se suma al presupuesto al cerrar la temporada; también aparece en el resumen de campaña.</small></div></div>`
  }, plantilla() {
    const ls=new Set(lineup(C.uid)),o={G:0,D:1,M:2,F:3},sq=C.sq[C.uid],avgO=Math.round(sq.reduce((s,p)=>s+p.ovr,0)/sq.length),avgA=f1(sq.reduce((s,p)=>s+p.age,0)/sq.length),su=sq.filter(p=>p.sus>0).length,ex=sq.filter(p=>p.con<=1).length;
    return`<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px"><div class=kp><span>Plantilla <b>${sq.length}/${MAXSQ}</b></span><span class=kp-pos>Media <b>${avgO}</b></span><span>Edad media <b>${avgA}</b></span><span>Sancionados <b>${su}</b></span><span class=kp-lvl>Por renovar <b>${ex}</b></span></div><div style="display:inline-flex;align-items:center;gap:6px;font-family:var(--font-mono);font-size:12px;color:var(--on-surface-variant)"><span class="material-symbols-outlined" style="font-size:16px;color:var(--primary)" aria-hidden="true">star</span><span>Titular</span></div></div>`
      +(C.ui.msg?`<div class="rbn d">${C.ui.msg}</div>`:'')
      +tbl(['Nombre','Pos','Edad','Nac.','Media','Pot.','Fís.','Forma','Valor','Sal.','Cont.','PJ','G','Gestión'],sq.slice().sort((a,b)=>o[a.pos]-o[b.pos]||b.ovr-a.ovr).map(p=>row([`<div style="display:flex;align-items:center;gap:6px">${ls.has(p)?'<span class="material-symbols-outlined" style="font-size:15px;color:var(--primary)" aria-hidden="true">star</span>':'<span style="width:15px;display:inline-block"></span>'}<b>${p.nm}</b>${p.sus>0?'<span class=fe-flat-btn style="padding:1px 5px;border-color:var(--error);color:var(--error);cursor:default">ROJA</span>':p.yc?`<span class=fe-flat-btn style="padding:1px 5px;border-color:var(--secondary);color:var(--secondary);cursor:default">${p.yc}A</span>`:''}</div>`,POS[p.pos],`<span class=tabular>${p.age}</span>`,p.nat,`<b class=tabular style="color:${ls.has(p)?'var(--primary)':'var(--on-surface)'}">${p.ovr}</b>`,`<span class=tabular>${p.pot}</span>`,`<span class=tabular>${p.fit}</span>`,(p.frm||0)>0?'<span style="color:var(--primary)">▲</span>':(p.frm||0)<0?'<span style="color:var(--error)">▼</span>':'—',`<span class=tabular>${f1(p.val)}</span>`,`<span class=tabular>${f1(p.sal)}</span>`,p.con<=1?`<span style="display:inline-flex;align-items:center;gap:4px;color:var(--secondary)" class=tabular>${p.con}<span class="material-symbols-outlined" style="font-size:15px" aria-label="Contrato por vencer">warning</span></span>`:`<span class=tabular>${p.con}</span>`,`<span class=tabular>${p.pj}</span>`,`<span class=tabular>${p.gl}</span>`,`<div style="display:inline-flex;gap:4px">${p.con<=1?`<button type=button class="fe-flat-btn gold" data-a=renp data-id=${p.id}>Renovar</button>`:''}<button type=button class="fe-flat-btn danger" data-a=sell data-id=${p.id}>Vender</button></div>`],ls.has(p)?'me':'')),'Plantilla del club')
      +'<small class=fe-mono-count>Estrella = titular · Amarillas acumuladas (5 = 1 partido) · ▲/▼ = racha de forma</small>'
      +squadBreakdown(sq)
  }, liga() {
    const{c1,q1,c2,q2}=intQuotas(C.lg0||C.lg),has2=!!c2,rel=TOP2[C.lg0],st=stand(),t1=C.tier===1,go=Object.keys(C.sq).map(Number).sort((a,b)=>sval(b)-sval(a)),scorers=Object.keys(C.sq).flatMap(id=>C.sq[id].map(p=>({p:{nm:p.nm,...p.stats?.liga},id:+id}))).filter(x=>x.p.gl>0).sort((a,b)=>b.p.gl-a.p.gl||a.p.pj-b.p.pj).slice(0,8);
    const legend=t1
      ?`${c1?`<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:6px;height:14px;background:var(--zone-champions);border-radius:2px"></span>${c1.n} (1.º–${q1}.º)</span>`:''}${has2?`<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:6px;height:14px;background:var(--secondary-container);border-radius:2px"></span>${c2.n} (${q1+1}.º–${q1+q2}.º)</span>`:''}${rel?`<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:6px;height:14px;background:var(--error-container);border-radius:2px"></span>Descenso</span>`:''}`
      :`<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:6px;height:14px;background:var(--primary);border-radius:2px"></span>Ascenso directo (1.º)</span><span style="display:inline-flex;align-items:center;gap:6px"><span style="width:6px;height:14px;background:var(--secondary-container);border-radius:2px"></span>Playoff ascenso (2.º–5.º)</span>`;
    return`<div class=fe-page-head><div style="display:flex;align-items:center;gap:10px"><span style="font-family:var(--font-display);font-size:16px;font-weight:700;text-transform:uppercase">${C.lg} · CLASIFICACIÓN</span><span class=fe-mono-count>${st.length} CLUBES</span></div><div style="display:flex;flex-wrap:wrap;gap:14px;font-family:var(--font-mono);font-size:12px;color:var(--on-surface-variant)">${legend}</div></div>`
      +tbl(['#','Club','Objetivo','PJ','PG','PE','PP','GF','GC','DG','PTS'],st.map((id,i)=> {
      const t=C.tab[id],zc=t1?(i<q1?'zcl':has2&&i<q1+q2?'zel':rel&&i>=st.length-2?'zdn':''):(i===0?'zup':i<=4?'zel':''),bd=t1?(i<q1?`<span class="zb cl">${iab(c1)}</span>`:has2&&i<q1+q2?`<span class="zb el">${iab(c2)}</span>`:rel&&i>=st.length-2?'<span class="zb dn">DESC</span>':''):(i===0?'<span class="zb up">ASC</span>':i<=4?'<span class="zb el">PO</span>':'');
      return row([`<span class=tabular>${i+1}</span>`,`<div style="display:flex;align-items:center;gap:8px">${crest(T[id]).replace('class=crest','class=crest style="width:16px;height:18px"')}<span>${T[id].n}</span>${id===C.uid?'<span class=tabular style="font-size:11px;color:var(--primary)">TU CLUB</span>':''}${bd}</div>`,`<span style="font-family:var(--font-mono);font-size:11px;white-space:nowrap;color:${id===C.uid?'var(--primary)':'var(--on-surface-variant)'}">${goalTag(id,go)}</span>`,`<span class=tabular>${t.w+t.d+t.l}</span>`,`<span class=tabular>${t.w}</span>`,`<span class=tabular>${t.d}</span>`,`<span class=tabular>${t.l}</span>`,`<span class=tabular>${t.gf}</span>`,`<span class=tabular>${t.ga}</span>`,`<span class=tabular>${t.gf-t.ga}</span>`,`<b class=tabular style="color:${id===C.uid?'var(--primary)':'var(--on-surface)'}">${pts(t)}</b>`],(id===C.uid?'me ':'')+zc)
    }),'Clasificación de '+C.lg)
      +(scorers.length?`<div class=kc><h4>Máximos goleadores · ${C.lg}</h4>`+tbl(['#','Jugador','Club','PJ','Goles'],scorers.map((x,i)=>row([`<span class=tabular>${i+1}</span>`,x.p.nm,`<span class=tabular>${T[x.id].a}</span>`,`<span class=tabular>${x.p.pj}</span>`,`<b class=tabular>${x.p.gl}</b>`],x.id===C.uid?'me':'')),'Máximos goleadores')+'</div>':'')
  }, cal() {
    const rs=[],Wd=cupWds(),rsb=x=> {
      if(x.sh==null)return'<span class=fe-mono-count>Por jugar</span>';
      const u=x.h===C.uid,g=u?x.sh:x.sa,o=u?x.sa:x.sh;
      return`<b class="rbx ${g>o?'w':g<o?'l':'d'}">${x.sh} - ${x.sa}</b>`
    };
    const comp=C.int?.comps[C.int.u],next=intMatch()?.[1];
    const dates=comp?intEvs(comp):[];
    for(let i=0;i<=Math.max(C.fx.length-1,...dates);i++){
      const e=dates.indexOf(i);
      if(e>=0){
        const off=comp.pre?1:0,leg=e-6-off;
        const ties=e===0&&off?comp.pre:comp.ko[Math.floor(leg/2)]?.ties;
        const m=(leg<0||ties)&&evMs(comp,e).find(x=>x.h===C.uid||x.a===C.uid);
        if(m){
          const tie=ties?.find(t=>t.m.includes(m));
          const pk=tie?.pk&&tie.m.at(-1)===m?' · Pen. '+T[tie.w].a:'';
          rs.push(`<div class="cr ${m===next&&!poDue()?'me':''}" data-international="${e}"><div class=cr-left><span class=lb style="color:var(--primary)">${intRound({...comp,ev:e}).replace('Grupos, jornada ','Grupos · J')}</span><span class=nm>${crest(T[m.h])}${T[m.h].n} - ${T[m.a].n}</span></div><div class=cr-right><small>${comp.n} · ${m.h===C.uid?'Local':'Visit.'}</small>${rsb(m)}${pk}</div></div>`)
        }
      }
      const r=C.fx[i];
      if(!r)continue;
      const cr=Wd.indexOf(i);if(cr>=0&&C.cup) {
        const t=(C.cup.r[cr]||[]).find(z=>z.a===C.uid||z.b===C.uid);
        rs.push(`<div class="cr ${!next&&!poDue()&&cupDue()&&C.cup.ri===cr?'me':''}"><div class=cr-left><span class=lb style="color:var(--secondary)"><span class="material-symbols-outlined" style="font-size:15px" aria-hidden="true">emoji_events</span>${cupRn(C.cup,cr)}</span><span class=nm>${t?crest(T[t.a])+T[t.a].n+' - '+T[t.b].n:(cr===0&&C.cup.by.includes(C.uid)?'Exento (cabeza de serie)':'Por definir')}</span></div><div class=cr-right><small>${C.cup.n}</small>${t&&t.w!=null?`<b class="rbx ${t.w===C.uid?'w':'l'}">${t.sa} - ${t.sb}${t.pk?' p':''}</b>`:''}</div></div>`)
      }
      const m=r.find(z=>z.h===C.uid||z.a===C.uid);
      rs.push(`<div class="cr ${i===C.md&&!next&&!cupDue()&&!poDue()?'me':''}"><div class=cr-left><span class=lb>Jornada ${i+1}</span><span class=nm>${crest(T[m.h])}${T[m.h].n} - ${T[m.a].n}</span></div><div class=cr-right><small>${m.h===C.uid?'Local':'Visit.'}</small>${rsb(m)}</div></div>`)
    }
    return`<div class=fe-page-head><div style="display:flex;align-items:center;gap:10px"><span style="font-family:var(--font-display);font-size:16px;font-weight:700;text-transform:uppercase">CALENDARIO · TEMPORADA ${C.season}/10</span><span class=fe-mono-count>${comp?'LIGA, COPA E INTERNACIONAL':'LIGA Y COPA'}</span></div><div style="display:flex;gap:14px;font-family:var(--font-mono);font-size:12px;color:var(--on-surface-variant)"><span style="display:inline-flex;align-items:center;gap:5px"><span class=fe-dot></span>Victoria</span><span style="display:inline-flex;align-items:center;gap:5px"><span class=fe-dot style="background:var(--surface-bright)"></span>Empate</span><span style="display:inline-flex;align-items:center;gap:5px"><span class=fe-dot style="background:var(--error-container)"></span>Derrota</span></div></div><div class=cr-list>${rs.join('')}</div>`
  }, mkt() {
    const w=win(),P=C.ui.p||'',S_=C.ui.s||'ovr',F=C.ui.f||{},all=[...C.free,...Object.keys(C.sq).filter(i=>i!=C.uid).flatMap(i=>C.sq[i])].filter(p=>(!P||p.pos===P)&&(!F.free||p.club==null)&&(!F.u23||p.age<=23)&&(!F.aff||p.val<=C.B[C.uid])&&(!F.wl||(C.wl||[]).includes(p.id))).sort((a,b)=>S_==='age'?a.age-b.age:b[S_]-a[S_]).slice(0,40);
    let h=`<div class=fe-page-head><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span style="font-family:var(--font-display);font-size:16px;font-weight:700;text-transform:uppercase">MERCADO DE FICHAJES</span><span class=tabular style="font-size:12px;color:${w?'var(--primary)':'var(--outline)'}">${w?w+' abierto':'Cerrado (libres disponibles)'}</span></div><span class=fe-mono-count>Presupuesto ${f1(C.B[C.uid])} M€ · Plantilla ${C.sq[C.uid].length}/${MAXSQ} (mín. ${MINSQ})</span></div>`;
    if(C.ui.msg)h+=`<div class="rbn d">${C.ui.msg}</div>`;
    h+='<div class=chips style="justify-content:center">'+[['','Todos'],['G','POR'],['D','DEF'],['M','MED'],['F','DEL']].map(([k,n])=>`<button type=button class="chip ${P===k?'on':''}" data-a=pos data-p="${k}">${n}</button>`).join('')+'</div>';
    h+='<div class=chips style="justify-content:center">'+[['ovr','Media'],['pot','Potencial'],['val','Valor'],['age','Edad']].map(([k,n])=>`<button type=button class="chip ${S_===k?'on':''}" data-a=sort data-s=${k}><span class="material-symbols-outlined" style="font-size:15px" aria-hidden="true">south</span><span>${n}</span></button>`).join('')+[['free','Libres'],['u23','Sub-23'],['aff','Asequibles'],['wl','Seguimiento']].map(([k,n])=>`<button type=button class="chip ${F[k]?'on':''}" data-a=flt data-f=${k}>${k==='wl'?'<span class="material-symbols-outlined" style="font-size:15px;color:var(--secondary)" aria-hidden="true">star</span>':''}<span>${n}</span></button>`).join('')+'</div>';
    if(C.off.length)h+=`<div class=kc><h4>Ofertas recibidas</h4>`+C.off.map((o,i)=> {
      const p=findP(o.pid);return p?`<div class=kv><span>${T[o.from].n} ofrece <b class=tabular>${f1(o.fee)} M€</b> por <b>${p.nm}</b> (${p.ovr})</span><div style="display:inline-flex;gap:6px;flex-wrap:wrap"><button type=button class="fe-flat-btn pri" data-a=acc data-i=${i}>Aceptar</button><button type=button class="fe-flat-btn gold" data-a=cnt data-i=${i}>+15% (${f1(o.fee*1.15)})</button><button type=button class="fe-flat-btn danger" data-a=rej data-i=${i}>Rechazar</button></div></div>`:''
    }).join('')+'</div>';
    if(C.ui.o) {
      const p=findP(C.ui.o);
      if(p)h+=`<div class=kc style="border-color:var(--primary)"><h4>Negociar traspaso</h4><div class=kv><span>Ofertar por <b>${p.nm}</b> (${p.club==null?'Libre':T[p.club].n}) — valor ${f1(p.val)} M€</span><div style="display:inline-flex;gap:6px;flex-wrap:wrap">${p.club==null?'<button type=button class="fe-flat-btn pri" data-a=bid data-m=1>Negociar</button>':[.9,1,1.15].map(m=>`<button type=button class=fe-flat-btn data-a=bid data-m=${m}>${Math.round(m*100)}% (${f1(p.val*m)} M€)</button>`).join('')}</div></div></div>`
    }
    if(C.ui.neg) {
      const p=findP(C.ui.neg.id);
      if(p)h+=`<div class=kc style="border-color:var(--secondary)"><h4>Contrato del jugador</h4><div class=kv><span><b>${p.nm}</b>: salario ${f1(salOf(p.val)*1.1)} M€/año · 3 años · traspaso ${f1(C.ui.neg.fee)} M€</span><div style="display:inline-flex;gap:6px"><button type=button class="fe-flat-btn pri" data-a=sign>Firmar</button><button type=button class=fe-flat-btn data-a=nosign>Cancelar</button></div></div></div>`
    }
    return h+tbl(['Seg.','Nombre','Club','Pos','Edad','Nac.','Media','Pot.','Valor','Sal.','Acción'],all.map(p=>row([`<button type=button class=fe-flat-btn data-a=wl data-id=${p.id} aria-label="Seguimiento"><span class="material-symbols-outlined" style="font-size:15px;color:${(C.wl||[]).includes(p.id)?'var(--secondary)':'var(--outline)'}" aria-hidden="true">star</span></button>`,`<b>${p.nm}</b>`,p.club==null?'<span class=tabular style="color:var(--primary)">LIBRE</span>':`<span class=tabular>${T[p.club].a}</span>`,POS[p.pos],`<span class=tabular>${p.age}</span>`,p.nat,`<b class=tabular style="color:var(--primary)">${p.ovr}</b>`,`<span class=tabular style="color:${p.pot>p.ovr+4?'var(--primary)':'var(--on-surface)'}">${p.pot}${p.pot>p.ovr+4?' ↑':''}</span>`,`<span class=tabular>${f1(p.val)}</span>`,`<span class=tabular>${f1(p.sal)}</span>`,`<button type=button class=fe-flat-btn data-a=offer data-id=${p.id}>Ofertar</button>`])),'Mercado de fichajes')
  }, hist() {
    const t=C.hist.filter(h=>h.champ).length,ic=C.hist.filter(h=>h.intW).length;
    return`<div class=fe-table-wrap><div style="background:var(--surface-low);border-bottom:1px solid var(--outline-variant);padding:8px 16px;display:flex;align-items:center;gap:8px"><span class="material-symbols-outlined" style="font-size:18px;color:var(--secondary)" aria-hidden="true">emoji_events</span><span style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.6px">Palmarés</span></div><div style="padding:6px 16px"><div class=kv><span>Títulos de liga</span><b style="color:var(--secondary)">${t}</b></div><div class=kv><span>Copas nacionales</span><b>${C.hist.filter(h=>h.cupW).length}</b></div><div class=kv><span>Copas internacionales</span><b>${ic}</b></div><div class=kv><span>Temporadas completadas</span><b>${C.hist.length}/10</b></div></div></div>`
      +`<div class=fe-page-head><span style="font-family:var(--font-display);font-size:16px;font-weight:700;text-transform:uppercase">HISTORIAL DE TEMPORADAS</span><span class=fe-mono-count>${C.hist.length} DE 10 COMPLETADAS</span></div>`
      +`<div class=hs>`+C.hist.map(h=>`<article class="kc ${h.champ||h.cupW||h.intW?'gold':''}"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap"><span style="font-size:12px;font-weight:600;color:var(--outline);text-transform:uppercase;letter-spacing:.6px">TEMPORADA ${h.s}</span><div style="display:flex;gap:4px;flex-wrap:wrap">${h.champ?'<span class=bdg>LIGA</span>':''}${h.cupW?'<span class=bdg>COPA</span>':''}${h.intW?'<span class=bdg>INTER</span>':''}</div></div><div style="display:flex;align-items:center;gap:10px"><span class=big>${h.pos}º</span>${h.champ?'<span class="material-symbols-outlined" style="font-size:28px;color:var(--secondary)" aria-hidden="true">emoji_events</span>':''}</div><div><div class=kv><span>Puntos</span><b>${h.pts}</b></div><div class=kv><span>G-E-P</span><b>${h.w}-${h.d}-${h.l}</b></div><div class=kv><span>Goles</span><b>${h.gf}-${h.ga}</b></div><div class=kv><span>Campeón</span><b>${h.champion}</b></div><div class="kv ${h.cupW?'gl':''}"><span>Copa</span><b>${h.cupW?'¡Campeón!':h.cup||'—'}</b></div>${h.intN?`<div class="kv ${h.intW?'gl':''}"><span>${h.intN}</span><b>${h.intW?'¡Campeón!':h.intSt||'—'}</b></div>`:''}<div class=kv><span>Goleador</span><b>${h.top}</b></div><div class=kv><span>Objetivos</span><b title="${(h.objs||[]).map(o=>(o.ok?'✔ ':'✖ ')+o.txt).join(' · ')}" style="color:${h.objs?(h.objs.every(o=>o.ok)?'var(--primary)':h.objs.some(o=>o.ok)?'var(--secondary)':'var(--error)'):(h.ok?'var(--primary)':'var(--error)')}">${h.objs?h.objs.filter(o=>o.ok).length+'/'+h.objs.length:(h.ok?'1/1':'0/1')}</b></div></div></article>`).join('')+'</div>'
  }, resumen() {
    const s=C.sum;
    if(!s)return VIEW.inicio();
    const objs=s.objs||[{txt:s.obj,ok:s.ok,bonus:s.objBonus||0}],obOk=objs.filter(o=>o.ok).length;
    const clist=a=>(a||[]).map(i=>`<span style="display:inline-flex;align-items:center;gap:5px;margin-right:10px">${crest(T[i]).replace('class=crest','class=crest style="width:16px;height:18px"')}${T[i].n}</span>`).join('')||'—';
    return`<div class=fe-page-head><span style="font-family:var(--font-display);font-size:20px;font-weight:700;text-transform:uppercase">RESUMEN DE LA TEMPORADA ${s.s}</span></div>`
      +(s.mv?`<div class="rbn ${s.mv[0]==='⬇'?'l':s.mv[0]==='⬆'?'w':'d'}">${s.mv}</div>`:'')
      +(s.champ||s.cupW||s.intW?`<div class=trbn>${[s.champ?'¡Campeón de liga!':'',s.cupW?'¡Campeón de copa!':'',s.intW?'¡Campeón de '+s.intN+'!':''].filter(Boolean).join(' + ')}</div>`:'')
      +`<div class="kg cols-2"><div class=kc><h4>Clasificación próxima temporada</h4><b style="font-size:16px">${s.nextInt||'—'}</b><div class=kv><span>Posición final</span><b>${s.pos}º (${s.pts} pts)</b></div><div class=kv><span>Balance</span><b>${s.w}G ${s.d}E ${s.l}P · GF ${s.gf} / GC ${s.ga}</b></div></div><div class=kc><h4>Ascensos y descensos</h4><div class=kv><span>Descienden</span><b>${clist(s.rel)}</b></div><div class=kv><span>Ascienden</span><b>${clist(s.pro)}</b></div></div></div>`
      +`<div class=kc><h4>Informe de campaña</h4><div class=kv><span>Campeón de liga</span><b>${s.champion}</b></div><div class=kv><span>Máximo goleador</span><b>${s.top}</b></div><div class=kv><span>Mejor rendimiento</span><b>${s.best}</b></div><div class=kv><span>Objetivos cumplidos</span><b style="color:${obOk===objs.length?'var(--primary)':obOk?'var(--secondary)':'var(--error)'}">${obOk}/${objs.length} · ${f1(s.objBonus||0)} M€</b></div>${objs.map(o=>`<div class=kv><span style="color:${o.ok?'var(--primary)':'var(--error)'}">${o.ok?'✔':'✖'} ${o.txt}</span><b style="color:${o.ok?'var(--primary)':'var(--outline)'}">${o.ok?o.bonus+' M€':'—'}</b></div>`).join('')}<div class=kv><span>Presupuesto final</span><b>${f1(s.bud)} M€</b></div><div class=kv><span>Copa</span><b>${s.cup}</b></div>${s.intN?`<div class=kv><span>${s.intN}</span><b>${s.intW?'¡Campeón!':s.intSt}</b></div>`:''}<div class=kv><span>Cantera y regens</span><b>${(s.can||[]).join(', ')||'—'}</b></div><div class=kv><span>Llegadas</span><b>${s.inn.join(', ')||'—'}</b></div><div class=kv><span>Salidas</span><b>${s.out.join(', ')||'—'}</b></div></div>`
      +`<div class=fe-actions-center><button type=button class="fe-btn fe-btn-pri" data-a=next><span><span>${C.season>=10?'Ver resumen final de la carrera':'Comenzar temporada '+(C.season+1)}</span></span></button></div>`
  }, final() {
    const t=C.hist.filter(h=>h.champ).length,cp=C.hist.filter(h=>h.cupW).length,ic=C.hist.filter(h=>h.intW).length,tot=t+cp+ic,rk=tot>=8?'Leyenda':tot>=4?'Élite':tot>=1?'Notable':'En formación',topP=C.sq[C.uid].map(p=>({nm:p.nm,g:p.gl+(p.hs||[]).reduce((s,x)=>s+x.gl,0)})).sort((a,b)=>b.g-a.g)[0],allObjs=C.hist.flatMap(h=>h.objs||[{txt:h.obj,ok:h.ok}]),obOk=allObjs.filter(o=>o.ok).length;
    return`<div class=fe-page-head><span style="font-family:var(--font-display);font-size:20px;font-weight:700;text-transform:uppercase">RESUMEN FINAL DE LA CARRERA · ${T[C.uid].n}</span></div>`
      +`<div class=kc style="border-color:var(--secondary)"><h4>Balance de mánager</h4><div class=kv><span>Rango alcanzado</span><b style="color:var(--secondary)">${rk}</b></div><div class=kv><span>Títulos totales</span><b>${tot} (${t} ligas · ${cp} copas · ${ic} inter.)</b></div><div class=kv><span>Objetivos cumplidos</span><b>${obOk}/${allObjs.length} (${Math.round(obOk/Math.max(1,allObjs.length)*100)}%)</b></div><div class=kv><span>Mejor puesto</span><b>${Math.min(...C.hist.map(h=>h.pos))}º</b></div><div class=kv><span>Máximo goleador histórico</span><b>${topP?topP.nm+' ('+topP.g+')':'—'}</b></div></div>`
      +VIEW.hist()
  }
};
function carHub() {
  rest();
  ensureObj();
  const t=T[C.uid],r=rate(C.uid),M=mds();
  show('car');
  $('#chd').innerHTML=`<div class=hd><div class=hd-left>${crest(t)}<div><div class=nm>${t.n}</div><div class=hd-sub>Ranura ${(C.slot??0)+1} · ${C.name||t.n} · ${C.lg} · Temporada ${C.season}/10</div></div></div><div class=kp><span>Jornada <b>${Math.min(C.md+1,M)}/${M}</b></span><span class=kp-pos>Posición <b>${stand().indexOf(C.uid)+1}º</b></span><span>Presupuesto <b>${f1(C.B[C.uid])} M€</b></span><span class=kp-lvl>Nivel <b>${Math.round((r.at+r.mi+r.de)/3)}</b></span>${win()?'<span class=kp-mkt>Mercado <b>'+win()+'</b></span>':''}${C.clinched?'<span class=bdg>Campeón de liga</span>':''}</div></div>`;
  const tabs=[
    ['inicio','Inicio','home'],
    ['objetivos','Objetivos','flag'],
    ['plantilla','Plantilla','groups'],
    ['alin','Alineación','assignment'],
    ['liga','Liga','leaderboard'],
    ['copa','Copa','emoji_events'],
    ['int','Internacional','public'],
    ['cal','Calendario','calendar_month'],
    ['mkt','Fichajes','payments'],
    ['hist','Historial','history']
  ];
  $('#cnav').innerHTML=tabs.map(([k,n,ic])=>`<button type=button class="chip ${C.ui.tab===k?'on':''}" data-t=${k} aria-current="${C.ui.tab===k?'page':'false'}"><span class="material-symbols-outlined" aria-hidden="true">${ic}</span><span>${n}</span></button>`).join('');
  $('#cb').innerHTML=(VIEW[C.ui.tab]||VIEW.inicio)()
}
function cact(d) {
  const q=C.sq[C.uid],M=s=>C.ui.msg=s;
  C.ui.msg='';
  if(d.a!=='sim')C.ui.res=null;
  if(d.t) {
    C.ui.tab=d.t
  }
  else if(d.a==='play') {
    carPlay();
    return
  }
  else if(d.a==='sim') {
    carSim()
  }
  else if(d.a==='end') {
    carEnd()
  }
  else if(d.a==='next') {
    carNext()
  }
  else if(d.a==='pos') {
    C.ui.p=d.p
  }
  else if(d.a==='ic') {
    C.ui.ic=+d.i
  }
  else if(d.a==='sort') {
    C.ui.s=d.s
  }
  else if(d.a==='flt') {
    C.ui.f=C.ui.f||{};
    C.ui.f[d.f]=!C.ui.f[d.f]
  }
  else if(d.a==='wl') {
    C.wl=C.wl||[];
    const i=C.wl.indexOf(d.id);
    i<0?C.wl.push(d.id):C.wl.splice(i,1)
  }
  else if(d.a==='slot') {
    C.ui.sl=+d.i
  }
  else if(d.a==='lset') {
    const m=luGet(),i=C.ui.sl,j=m.findIndex(p=>p.id===d.id),p=q.find(z=>z.id===d.id);
    if(p&&p.sus>0) {
      M(p.nm+' está sancionado.');
      return
    }
    if(!p||p.pos!==luPos()[i])return;
    C.autoLineup=false;
    C.lu=m.map(x=>x.id);
    if(j>=0&&j!==i)C.lu[j]=C.lu[i];
    C.lu[i]=d.id
  }
  else if(d.a==='lauto') {
    C.lu=C.autoLineup?luGet().map(p=>p.id):null;
    C.autoLineup=!C.autoLineup;
    C.ui.sl=null
  }
  else if(d.a==='fm') {
    S.fm=d.f;
    save();
    C.lu=null;
    C.ui.sl=null
  }
  else if(d.a==='tac') {
    S.tac=+d.i;
    save()
  }
  else if(d.a==='breakdown')C.ui.breakdown=!C.ui.breakdown;
  else if(d.a==='renp') {
    const p=q.find(z=>z.id===d.id);
    if(p&&p.con===1&&!C.sum) {
      const bon=+(p.sal*.5).toFixed(1);
      if(C.B[C.uid]<bon)M('Presupuesto insuficiente para prima de renovación ('+f1(bon)+' M€).');
      else {
        C.B[C.uid]=+(C.B[C.uid]-bon).toFixed(1);
        p.con+=3;
        p.sal=+(p.sal*1.08).toFixed(2);
        log('renovación de '+p.nm+' (+3 años)');
        M('Contrato renovado para '+p.nm+' (+3 años, prima '+f1(bon)+' M€).')
      }
    }
  }
  else if(d.a==='offer') {
    C.ui.o=d.id;
    C.ui.neg=null
  }
  else if(d.a==='nosign') {
    C.ui.neg=null
  }
  else if(d.a==='bid') {
    const p=findP(C.ui.o),m=+d.m;
    if(p) {
      const fr=p.club==null,fee=fr?+Math.max(.5,p.val*.3).toFixed(1):+(p.val*m).toFixed(1);
      if(!fr&&!win())M(closedMsg());
      else if(!fr&&C.sq[p.club].filter(z=>z.pos===p.pos).length<=minAI(p.pos))M(T[p.club].n+' no puede venderte a '+p.nm+': se quedaría con muy pocos '+PN2[p.pos]+'.');
      else if(!(fr||m>=1.15||(m>=1&&Math.random()<.7)||(m>=.9&&Math.random()<.25)))M(T[p.club].n+' rechaza '+f1(fee)+' M€.');
      else if(fee>C.B[C.uid])M('Presupuesto insuficiente.');
      else {
        C.ui.neg={id:p.id,fee};
        C.ui.o=null;
        M('Oferta aceptada ('+f1(fee)+' M€). Falta cerrar el contrato.')
      }
    }
  }
  else if(d.a==='sign') {
    const n=C.ui.neg,p=n&&findP(n.id);
    if(p) {
      if(q.length>=MAXSQ)M('Plantilla completa ('+MAXSQ+'). Vende a algún jugador para hacer sitio.');
      else if(n.fee>C.B[C.uid])M('Presupuesto insuficiente.');
      else {
        move(p,C.uid,n.fee);
        p.lk=(C.season-1)*50+C.md;
        p.con=3;
        p.sal=+(salOf(p.val)*1.1).toFixed(2);
        C.inn.push(p.nm);
        log('fichaje de '+p.nm+' ('+p.ovr+') por '+f1(n.fee)+' M€');
        C.ui.neg=null;
        M('Fichaje completado.')
      }
    }
  }
  else if(d.a==='sell'||d.a==='acc') {
    const o=d.a==='acc'?C.off[+d.i]:null,p=o?findP(o.pid):q.find(z=>z.id===d.id);
    if(p) {
      if(!win())M(closedMsg());
      else if(lockLeft(p)>0)M(p.nm+' fue fichado hace poco: no se puede vender hasta dentro de '+lockLeft(p)+' jornadas.');
      else if(q.length<=MINSQ)M('No puedes vender: la plantilla mínima es de '+MINSQ+' jugadores (tienes '+q.length+').');
      else if(q.filter(z=>z.pos===p.pos).length<=minPos(p.pos))M('No puedes vender a '+p.nm+': necesitas al menos '+minPos(p.pos)+' '+PN2[p.pos]+' (tienes '+q.filter(z=>z.pos===p.pos).length+'). Ficha antes a otro.');
      else {
        const ids=Object.keys(C.sq).map(Number).filter(i=>i!==C.uid&&C.sq[i].length<MAXSQ),full=ids.filter(i=>C.B[i]>=p.val*.8);
        let b=o?o.from:pick(full),fee=o?o.fee:+(p.val*rnd(.8,1.1)).toFixed(1),cut=false;
        if(!o&&b==null) {
          b=ids.filter(i=>C.B[i]>=p.val*.25).sort((x,y)=>C.B[y]-C.B[x])[0];
          if(b!=null) {
            fee=+Math.min(fee,C.B[b]*.95).toFixed(1);
            cut=true
          }
        }
        if(b==null||C.B[b]<fee)M('Ningún club puede pagar ni el 25% de lo que vale '+p.nm+' ('+f1(p.val)+' M€). Espera a recibir ofertas o prueba más adelante.');
        else {
          move(p,b,fee);
          C.out.push(p.nm);
          log('venta de '+p.nm+' a '+T[b].a+' por '+f1(fee)+' M€');
          if(o)C.off.splice(+d.i,1);
          M('Venta cerrada por '+f1(fee)+' M€.'+(cut?' (precio rebajado: ningún club podía pagar el valor completo)':''))
        }
      }
    }
  }
  else if(d.a==='cnt') {
    const o=C.off[+d.i],p=o&&findP(o.pid);
    if(o&&p) {
      const nf=+(o.fee*1.15).toFixed(1);
      if(C.B[o.from]>=nf&&Math.random()<.62) {
        o.fee=nf;
        M(T[o.from].n+' acepta subir su oferta a '+f1(nf)+' M€.')
      }else {
        C.off.splice(+d.i,1);
        M(T[o.from].n+' rechaza la contraoferta de '+f1(nf)+' M€ y se retira.')
      }
    }
  }
  else if(d.a==='rej') {
    C.off.splice(+d.i,1)
  }
  csave();
  carHub()
}
$('#cb').onclick=e=> {
  const b=e.target.closest('[data-a]');
  if(b)cact(b.dataset)
};
$('#cnav').onclick=e=> {
  const b=e.target.closest('[data-t]');
  if(b)cact({t:b.dataset.t})
};
function carOpen() {
  $('#cslots').innerHTML=[0,1,2].map(i=> {
    const j=cload(i);
    if(!j)return`<div class=cslot><div><h4>Ranura ${i+1}</h4><p style="color:var(--outline);margin:6px 0 0;font-size:13px">Ranura vacía</p></div><button type=button class="fe-btn fe-btn-pri fe-btn-sm" data-cs=new data-i=${i}><span><span class="material-symbols-outlined" aria-hidden="true">add_circle</span><span>Nueva carrera aquí</span></span></button></div>`;
    const t=T[j.uid],M=(j.fx&&j.fx.length)||38;
    return`<div class="cslot on"><div class=hd-left>${crest(t)}<div><b>${j.name}</b><small style="display:block;color:var(--on-surface-variant);font-family:var(--font-mono);font-size:11px">Ranura ${i+1} · ${t.n}</small></div></div><small style="color:var(--outline);font-family:var(--font-mono);font-size:11px">${j.lg} · Temp. ${j.season}/10 · ${j.done?'Completada':'Jornada '+Math.min(j.md+1,M)+'/'+M}</small>${CREN===i?`<input id=crin maxlength=28 value="${j.name.replace(/"/g,'&quot;')}"><div class=hb><button type=button class="fe-btn fe-btn-pri fe-btn-sm" data-cs=rensave data-i=${i}><span><span>Guardar</span></span></button><button type=button class="fe-btn fe-btn-sec fe-btn-sm" data-cs=rencan><span><span>Cancelar</span></span></button></div>`:`<div class=hb><button type=button class="fe-btn fe-btn-pri fe-btn-sm" data-cs=cont data-i=${i}><span><span>Continuar</span></span></button><button type=button class="fe-btn fe-btn-sec fe-btn-sm" data-cs=ren data-i=${i}><span><span>Renombrar</span></span></button></div><div class=hb><button type=button class="fe-btn fe-btn-muted fe-btn-sm" data-cs=new data-i=${i}><span><span>Reemplazar</span></span></button><button type=button class="fe-btn fe-btn-muted fe-btn-sm" data-cs=del data-i=${i}><span><span>${CDEL===i?'¿Seguro? Borrar':'Eliminar'}</span></span></button></div>`}</div>`
  }).join('');
  const hf=hfLoad();
  $('#chf').innerHTML=hf.length?`<div class=kc><h4>Salón de la Fama</h4>`+tbl(['Mánager','Club','Liga','Temp.','Ligas','Copas','Inter.','Mejor'],hf.slice(0,5).map(x=>row([`<b>${x.name}</b>`,x.club,x.lg,`<span class=tabular>${x.s}</span>`,`<b class=tabular style="color:var(--secondary)">${x.lgT}</b>`,`<span class=tabular>${x.cupT}</span>`,`<span class=tabular>${x.intT}</span>`,`<span class=tabular>${x.best}º</span>`])),'Salón de la Fama')+'</div>':''
}
$('#cexp').onclick=()=>{const d={v:1,slots:[0,1,2].map(i=>cload(i)),hf:hfLoad()};const bl=new Blob([JSON.stringify(d)],{type:'application/json'}),u=URL.createObjectURL(bl),a=document.createElement('a');a.href=u;a.download='football-elite-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
$('#cimp').onclick=()=>$('#cfile').click();
$('#cfile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(Array.isArray(d.slots))d.slots.slice(0,3).forEach((s,i)=>{if(s&&s.v===CV)localStorage[ckey(i)]=JSON.stringify(s)});if(Array.isArray(d.hf))localStorage.feHF=JSON.stringify(d.hf);carOpen()}catch(err){}};r.readAsText(f);e.target.value=''};
$('#cslots').onclick=e=>{const b=e.target.closest('[data-cs]');if(!b)return;const a=b.dataset.cs,i=+b.dataset.i;
if(a==='cont'){const j=cload(i);if(!j)return;CSLOT=i;C=j;nameInit();rest();C.lg0=C.lg0||C.lg;C.tier=C.tier||1;C.topIds=C.topIds||(C.tier===1?Object.keys(C.sq).map(Number):T.filter(t=>t.lg===C.lg0).map(t=>t.id));if(!C.oth&&TOP2[C.lg0])C.oth=C.tier===2?C.topIds.slice():T.filter(t=>t.lg===TOP2[C.lg0]).map(t=>t.id);if(!C.cup)cupNew();if(!C.int)intNew();carHub()}
else if(a==='new'){CSLOT=i;CNAME='';CREN=-1;CDEL=-1;cmode=1;tmode=1;tcup=null;sel=[null,null];cur=0;lg='Todas';show('clubs');initClubs()}
else if(a==='ren'){CREN=i;CDEL=-1;carOpen()}
else if(a==='rencan'){CREN=-1;carOpen()}
else if(a==='rensave'){const j=cload(i);if(j){const v=($('#crin')?$('#crin').value:'').trim();if(v)j.name=v;try{localStorage[ckey(i)]=JSON.stringify(j)}catch(err){}}CREN=-1;carOpen()}
else if(a==='del'){if(CDEL!==i){CDEL=i;carOpen();return}try{localStorage.removeItem(ckey(i))}catch(err){}if(C&&C.slot===i)C=null;CDEL=-1;carOpen()}};
$('#cx').onclick=()=>{C=null;show('modes')};
var cmode=0;

function careerTrophy(g){const k=g.career;if(!k||!C)return null;if(k.po){return C.po&&C.po.done&&C.po.champ===C.uid?{h:'¡ASCENSO!',p:C.lg0+' · Temporada '+C.season}:null}if(k.int){const c=C.int&&C.int.comps.find(x=>x.id===k.int.c);return c&&c.champ===C.uid?{h:'¡CAMPEONES!',p:c.n+' · Temporada '+C.season}:null}if(k.cup){const c=C.cup;return c&&c.done&&c.champ===C.uid?{h:'¡CAMPEONES DE COPA!',p:c.n+' · Temporada '+C.season}:null}if(C.clinched&&!C.cer){C.cer=1;csave();return{h:'¡CAMPEONES DE LIGA!',p:C.lg+' · Temporada '+C.season}}return null}
function trophyStart(g,tr){g.trophy=tr;g.mode='trophy';g.twait=7.5;g.cheerUntil=performance.now()/1000+9;const A=g.tm[0].pl,B=g.tm[1].pl;A.forEach((p,i)=>{const a=Math.PI*2*i/A.length-Math.PI/2;p.tx2=W/2+Math.cos(a)*135;p.ty2=H/2+Math.sin(a)*95});B.forEach((p,j)=>{p.tx2=60;p.ty2=H*(j+1)/(B.length+1)});g.ball.x=-300;g.ball.vx=g.ball.vy=0;$('#bn h1').textContent=tr.h;$('#bn h1').style.fontSize='clamp(34px,6vw,84px)';$('#bn p').textContent=tr.p;$('#bn').classList.add('on');sfx.goal();sfx.end()}
function trophyTick(g,dt){g.twait-=dt;for(const p of g.all){if(p.out)continue;const dx=p.tx2-p.x,dy=p.ty2-p.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/40);accel(p,dx/d*170*k,dy/d*170*k,dt,6);p.fa=Math.atan2(H/2-p.y,W/2-p.x)}for(let i=0;i<3;i++)g.fx.push({x:Math.random()*W,y:-10,vx:(Math.random()-.5)*2,vy:1+Math.random()*2,l:150,c:['#f5c518','#fff',g.tm[0].k.a,g.tm[0].k.b][Math.random()*4|0]});
if(g.twait<=0){$('#bn').classList.remove('on');$('#bn h1').style.fontSize='';g.mode='ft';g.done=1;results()}}
function drawTrophy(g,tt){const x=W/2,y=H/2+Math.sin(tt*3)*5,r=ctx.createRadialGradient(x,y,5,x,y,170);r.addColorStop(0,'rgba(245,197,24,.55)');r.addColorStop(1,'rgba(245,197,24,0)');ctx.fillStyle=r;ctx.fillRect(x-170,y-170,340,340);
ctx.save();ctx.translate(x,y);ctx.scale(1.35,1.35);ctx.fillStyle='#8a6508';ctx.fillRect(-18,28,36,9);ctx.fillRect(-26,36,52,8);ctx.fillStyle='#c99a0a';ctx.fillRect(-5,12,10,18);ctx.strokeStyle='#f5c518';ctx.lineWidth=5;ctx.beginPath();ctx.arc(-24,-12,11,Math.PI*.5,Math.PI*1.5);ctx.stroke();ctx.beginPath();ctx.arc(24,-12,11,-Math.PI*.5,Math.PI*.5);ctx.stroke();
ctx.fillStyle='#f5c518';ctx.beginPath();ctx.moveTo(-24,-30);ctx.lineTo(24,-30);ctx.quadraticCurveTo(24,10,0,16);ctx.quadraticCurveTo(-24,10,-24,-30);ctx.fill();ctx.fillStyle='#fff8';ctx.fillRect(-16,-27,5,26);ctx.restore();
ctx.strokeStyle='#f0c9a0';ctx.lineWidth=2.5;g.tm[0].pl.forEach((p,i)=>{if(p.out)return;const w=Math.sin(tt*8+i)*4;ctx.beginPath();ctx.moveTo(p.x-8,p.y-4);ctx.lineTo(p.x-12-w,p.y-20);ctx.moveTo(p.x+8,p.y-4);ctx.lineTo(p.x+12+w,p.y-20);ctx.stroke()})}
