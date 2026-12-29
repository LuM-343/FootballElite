// Run from the repository root with node tests/career.cjs.
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
const localStorage={},nodes={},noop=()=>{},el={style:{},classList:{add:noop,remove:noop},getContext:noop,querySelector:()=>el};
const document={querySelectorAll:()=>[],querySelector:s=>nodes[s]??={...el}},S={fm:'2-2-2',mins:1,diff:1,keys:{}},crest=()=>'',show=noop;
const checkChants=noop,kn=noop,ainit=noop,chantStop=noop,setTimeout=noop,addEventListener=noop,sfx=new Proxy({},{get:()=>noop});
let lastTeam;
let seed=23;
const Math=Object.create(global.Math);
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
eval([read('modes/tournament.js').split('const RN=')[0],read('data/names.js'),read('data/clubs.js').split('const cd=')[0],
  read('data/clubs.js').match(/const cd=.*;/)[0],read('engine/gameplay.js'),
  read('engine/match.js').split('let last=performance.now()')[0],
  read('modes/career.js').split("$('#cb').onclick")[0],`
carNew(0,0,'Test');
sprite=buildBG=noop;
makeFans=()=>[];
carPlay();
const first=G.tm[0].pl[1],starter=findP(first.pid);
G.t=40;
subOut=1;subIn=G.tm[0].bench.findIndex(x=>x.role!=='G');
$('#subp').onclick({target:{closest:()=>({id:'sbok'})}});
const incoming=findP(first.pid);
assert.notEqual(incoming,starter);
G.t=50;
const passer=G.tm[0].pl[3],sentOff=G.tm[0].pl[4];
kickTo(passer,first.x,first.y,300,0);
touchBall(G.ball,first);
goal(0);
expel(sentOff);
G.ev=[{t:0,pid:sentOff.pid,c:2}];
G.t=60;
carDone(G);carDone(G);
assert.equal(starter.stats.liga.min,60);
assert.equal(incoming.stats.liga.min,30);
assert.equal(incoming.stats.liga.gl,1);
assert.equal(findP(passer.pid).stats.liga.assists,1);
assert.equal(findP(sentOff.pid).stats.liga.min,75);
assert.equal(findP(sentOff.pid).sus,1);
assert.equal(C.md,1);
carNew(0,0,'Test');
for(const fm of Object.keys(FMS)){
  S.fm=fm;
  C.lu=null;
  const original=luGet(),tired=original[1];
  tired.fit=55;
  assert.equal(luGet()[1],tired);
  cact({a:'lauto'});
  assert(cload(0).autoLineup);
  const fresh=luGet();
  assert(!fresh.includes(tired));
  fresh[2].sus=1;
  const rotated=luGet();
  assert.equal(new Set(rotated).size,7);
  assert(rotated.every((x,i)=>!x.sus&&x.pos===luPos()[i]));
  cact({a:'lauto'});
  assert(!C.autoLineup);
  assert.deepEqual(luGet(),rotated);
  fresh[2].sus=0;tired.fit=100
}
S.fm='2-2-2';C.lu=null;
assert.equal(fitnessAfter({fit:75},'liga'),93);
assert.equal(fitnessAfter({fit:75},'cup'),85);
assert.equal(fitnessAfter({fit:97},'int'),100);
assert(fitnessAfter({fit:80},'liga',30)>fitnessAfter({fit:80},'liga',90));
const squad=C.sq[0],team=lineup(0),p=team[1],sub=squad.find(x=>!team.includes(x)&&x.pos==='D');
p.pj=4;p.gl=3;p.fit=sub.fit=80;
const L=[team,lineup(1)];
const mock={career:{L,cup:{}},t:60,L:1,tm:[{score:1},{score:0}],records:[
  {tm:0,pid:p.id,start:0,end:40,goals:0,assists:1},
  {tm:0,pid:sub.id,start:40,goals:1,shots:2}
]};
carCred(mock);
assert.equal(p.stats.cup.min,60);
assert.equal(sub.stats.cup.min,30);
assert.equal(sub.stats.cup.gl,1);
assert.equal(p.stats.legacy.gl,3);
assert.equal(p.gl,3);
assert(p.fit<sub.fit);
assert(!VIEW.liga().includes(sub.nm));
creditSim('liga',0,1,3,0);
const count=(key,field)=>squad.reduce((sum,x)=>sum+(x.stats?.[key]?.[field]||0),0);
assert.equal(count('liga','gl'),3);
assert.equal(count('liga','min'),630);
assert.equal(count('cup','gl'),1);
creditSim('po',0,1,2,1);
assert.equal(count('po','gl'),2);
creditSim('int',0,1,5,3);
assert.equal(count('int','gl'),5);
C.ui.breakdown=true;
assert(VIEW.plantilla().includes('Sin desglose (2.2)'));
assert(VIEW.plantilla().includes('Internacional'));
csave();C=cload(0);
assert.equal(findP(p.id).stats.cup.min,60);
for(const league of ['LaLiga','Liga Nacional GUA','Segunda']){
  carNew(T.find(t=>t.lg===league).id,0,'Test');
  for(let year=1;year<=10;year++){
    assert(C.objl.every(o=>objLive(o).state==='Pendiente'));
    assert.equal(evalObjectives().bonus,0);
    assert(VIEW.inicio().includes('0/'+C.objl.length+' objetivos'));
    let n=0;
    while(C.md<mds()||poDue()||cupDue()||intDue()){
      assert(++n<100);
      const calendar=VIEW.cal();
      if(intDue()){
        const [comp,match]=intMatch();
        assert(calendar.includes('class="cr me" data-international="'+comp.ev+'"'));
        assert(calendar.includes(T[match.h].n+' - '+T[match.a].n));
        assert.equal(calendar.match(/class="cr me"/g).length,1)
      }
      carSim()
    }
    const rank=stand().indexOf(C.uid)+1;
    assert.equal(objLive(C.obj).state,rank<=C.obj.max?'Cumplido':'Fallido');
    const rival=C.objl.find(o=>o.kind==='rival');
    if(rival)assert.equal(objLive(rival).ok,rank<stand().indexOf(rival.rival)+1);
    const q=C.sq[C.uid];
    assert.equal(q.reduce((sum,x)=>sum+(x.stats?.liga?.min||0),0),630*mds());
    assert.equal(q.reduce((sum,x)=>sum+(x.stats?.liga?.gl||0),0),C.tab[C.uid].gf);
    assert(q.every(x=>x.fit>=55&&x.fit<=100));
    const [out,keep]=q;
    out.age=keep.age=22;out.con=keep.con=1;C.B[C.uid]=1000;
    assert(expiryNotice().includes(out.nm));
    cact({a:'renp',id:keep.id});
    const salary=keep.sal;
    carEnd();
    assert(C.free.includes(out));
    assert.equal(out.club,null);
    assert.equal(keep.con,3);
    assert.equal(keep.sal,salary);
    assert(keep.hs.at(-1).stats);
    carNext();
    assert.equal(lineup(C.uid).length,7);
    assert(findP(out.id));
    C=cload(0);
    assert(C)
  }
  assert(C.done);
  console.log(league,'10 seasons OK',localStorage.feC0.length)
}
`].join('\n'));
