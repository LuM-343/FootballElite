// Run from the project root with node tests/gameplay.cjs. No browser dependencies.
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
const devicePixelRatio=1,innerWidth=1280,innerHeight=800;
let depth=0;
const canvas=new Proxy({measureText:t=>({width:t.length*6}),save(){depth++},restore(){assert(depth-->0)}},{
  get:(obj,key)=>obj[key]??((...args)=>{for(const v of args)if(typeof v==='number')assert(Number.isFinite(v),String(key))})
});
const noop=()=>{},el={getContext:()=>canvas,querySelector:()=>el,classList:{add:noop,remove:noop},style:{},dataset:{},replaceChildren:noop,append:noop,insertRow:()=>el,insertCell:()=>el,createCaption:()=>el};
const document={body:el,querySelector:s=>s.endsWith(".on")?null:el,querySelectorAll:()=>[],createElement:()=>el};
const sfx=new Proxy({},{get:()=>noop});
const S={mins:1,diff:1,speed:1,keys:{run:'Shift'},rep:1},TOUR=null;
let seed=22;
const Math=Object.create(global.Math);
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const ainit=noop,chantStop=noop,checkChants=noop,show=noop,addEventListener=noop,kn=noop,crest=noop,teamName=(t,j)=>t.n+j;
let lastTeam;
let scr='game';
const getComputedStyle=()=>({visibility:'visible'});
let reads=0;
const gamepad={index:0,axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
const navigator={getGamepads(){reads++;return [gamepad]}};
const setTimeout=noop;
const engine=read('engine/match.js').split('let last=performance.now()')[0];
eval([read('data/clubs.js').split('const cd=')[0].replace('initTeamNames(T);','')+read('data/clubs.js').match(/const cd=.*;/)[0],read('engine/gameplay.js'),read('ui/gamepad.js'),engine,`
sprite=buildBG=noop;
makeFans=()=>[];
bgPat=true;
if(process.argv.includes('--balance')){
  // Full quick matches. Normal AI pilots the selected player, no career simulation.
  human=dt=>{if(G.pen===G.ctrl)act("shoot");else ai(G.ctrl,dt)};
  S.mins=2;
  const pairs=[['RMA','BAR'],['CMS','MUN2'],['LIV','ARS'],['SEV','VAL']];
  for(let level=0;level<4;level++){
    S.diff=level;
    const totals=[0,1].map(()=>({shots:0,sot:0,saves:0,goals:0}));
    let scoreless=0;
    for(let n=0;n<24;n++){
      seed=220+n;
      const ids=pairs[n%4].map(a=>T.findIndex(t=>t.a===a));
      assert(!ids.includes(-1));
      startMatch(...(n%8<4?ids:ids.reverse()));
      for(let f=0;f<36000&&!G.done;f++){
        if(G.throw?.tm===0&&G.throwT>.8)act('pass');
        step(1/60);
      }
      assert(G.done);
      if(!G.tm.some(t=>t.score))scoreless++;
      for(const [j,t] of G.tm.entries()){
        const v=totals[j];v.shots+=t.shots;v.sot+=t.sot;v.goals+=t.score;
        v.saves+=G.records.filter(r=>r.tm===1-j).reduce((a,b)=>a+b.saves,0)
      }
    }
    console.log(JSON.stringify({level,scoreless,totals}))
  }
}else{
assert.equal(sweepTime({x:0,y:0},{x:80,y:0},{x:32,y:0},{x:32,y:0},12),.25);
assert.equal(sweepTime({x:0,y:0},{x:80,y:0},{x:32,y:13},{x:32,y:13},12),Infinity);
assert.equal(sweepTime({x:0,y:0},{x:0,y:0},{x:22,y:0},{x:2,y:0},12),.5);
startMatch(0,1);
const [a,b]=G.tm[0].pl;
for(const team of G.tm){
  const p=team.pl[0],dir=team.dir;
  p.beforeSave={body:{x:p.x,y:p.y},gloves:keeperPoints(p)};
  const shotAt=y=>keeperHit(p,{x:p.x,y:p.y+y},{x:p.x+60*dir,y:p.y+y});
  assert(shotAt(23));assert(shotAt(-23));assert(!shotAt(26));
  // A second shot during recovery must still bounce off either glove.
  for(const side of [-1,1]){
    const y=p.y+side*23;
    p.cd=.2;
    Object.assign(G.ball,{x:p.x,y,team:1-p.tm,vx:-dir*800,vy:0,onTarget:true});
    contacts(1/30,{x:p.x+dir*60,y});
    assert(G.ball.vx*dir>0);
    assert(G.ball.vy*side>0);
    assert.equal(G.ball.last,p)
  }
}
kickTo(a,b.x,b.y,300,0,false);
touchBall(G.ball,b);
touchBall(G.ball,b);
assert.equal(a.record.completed,1);
const old=b.record;
G.records.push(matchProfile(b,T[0],{ovr:89,pid:7}));
assert.notEqual(old,b.record);
assert.equal(G.records.length,15);
for(const ti of [0,1])for(const dir of [1,-1])for(const manual of ti?[false]:[false,true]){
  startMatch(0,1);
  const team=G.tm[ti],foes=G.tm[1-ti],x=dir===1?45:W-45;
  team.dir=dir;foes.dir=-dir;
  const tk=restart(ti,x,H/2,true),target=G.showMate;
  assert.equal(tk.role,'G');
  assert(cd(team.glove,team.gk)>150&&cd(team.glove,'#fff')>100);
  const intruder=foes.pl[2];
  if(ti)G.ctrl=intruder;
  for(let frame=0;frame<310&&G.throw;frame++){
    if(G.mode==='play'){
      intruder.x=x;intruder.y=H/2;intruder.vx=-dir*180;
      if(ti)act('shoot');
    }
    step(1/60);
    if(G.throw){
      assert.equal(G.ball.x,x);assert.equal(G.ball.y,H/2);
      assert.equal(G.ball.team,ti);
      assert(foes.pl.every(q=>(dir===1?q.x:W-q.x)>=165+R||Math.abs(q.y-H/2)>=201+R));
      if(manual&&G.throwT>.3)act('pass')
    }
  }
  assert(!G.throw);assert.equal(team.ps,1);
  assert.equal(G.ball.last,tk);
  assert(G.ball.vx*dir>0);
  if(!ti)assert.equal(G.ctrl,target);
  for(let i=0;i<35&&G.ball.last===tk;i++)step(1/60);
  assert(G.ball.last===target,'Short goal kick should reach the marked teammate')
}
let shots=0,goals=0,saves=0;
for(let i=0;i<16;i++){
  S.diff=i%4;
  startMatch(0,1);
  pauseUI();
  for(let f=0;f<9000&&!G.done;f++){
    if(f%37===0&&G.mode==='play')act(f%2?'pass':'shoot');
    step(1/60);
    if(f%30===0){draw();assert.equal(depth,0)}
    assert(Number.isFinite(G.ball.x+G.ball.y));
  }
  assert(G.done);
  for(const [j,t] of G.tm.entries()){
    const sum=k=>G.records.filter(r=>r.tm===j).reduce((v,r)=>v+r[k],0);
    assert.equal(sum('shots'),t.shots);
    assert.equal(sum('target'),t.sot);
    assert.equal(sum('passes'),t.ps);
    assert(sum('completed')<=t.ps);
    saves+=sum('saves');
  }
  shots+=G.tm[1].shots;
  goals+=G.tm[1].score;
}
console.log({matches:16,shots,goals,saves});
assert(shots>0&&saves>0);
for(const fps of [30,60])for(const side of [-1,1]){
  startMatch(0,1);
  const dt=1/fps,team=side===1?0:1,line=side===1?W:0;
  G.mode='play';
  G.motionTime=1;
  for(let i=0;i<fps;i++){
    G.ball.x=line-side*(fps-i)*4;
    captureReplay(G,G.rec);
    G.motionTime+=dt
  }
  Object.assign(G.ball,{x:line+side*2,y:H/2,vx:side*550,vy:0,last:G.tm[team].pl[5]});
  bounds();
  const crossing=G.motionTime;
  assert.equal(G.mode,'goal');
  while(G.mode==='goal')step(dt);
  assert.equal(G.mode,'rep');
  const [first,secondFrame]=G.rep;
  G.rept=(secondFrame.motionTime-first.motionTime)/2;
  const middle=replayFrame(G);
  assert(Math.abs(middle.bx-(first.bx+secondFrame.bx)/2)<1e-6);
  assert.deepEqual(middle.p.map(p=>p[5]),G.all.map(p=>p.n));
  const outlines=[],numbers=[];
  canvas.strokeText=n=>outlines.push(n);
  canvas.fillText=n=>numbers.push(n);
  draw();
  delete canvas.strokeText;
  delete canvas.fillText;
  assert.deepEqual(outlines,G.all.map(p=>p.n));
  assert.deepEqual(numbers.slice(0,outlines.length),outlines);
  G.rept=0;
  assert(G.rep.some(f=>f.motionTime===crossing&&(f.bx-line)*side>0));
  assert(G.rep.some(f=>f.netImpact?.side===side));
  const tail=G.rep.at(-1).motionTime-crossing;
  assert(tail>1.62&&tail<=1.701);
  let lastFrame;
  while(G.mode==='rep'){
    lastFrame=G.rep[G.repi];
    draw();step(1/60)
  }
  assert.equal(lastFrame.motionTime-crossing,tail);
  assert.equal(G.mode,'kick')
}
console.log('Replay: OK');
startMatch(0,1);
G.mode='play';
const controlled=G.ctrl;
gamepad.axes[0]=.6;
gamepad.buttons[4].pressed=true;
for(let f=0;f<120;f++){
  controller.poll(f*16);
  inDir();isRun();
  if(!f)assert(controlled.slT>0);else assert.equal(controlled.slT,0);
  controlled.slT=controlled.slC=0
}
assert.equal(reads,120);
assert.equal(controller.pad.x>0&&controller.pad.x<.6,true);
assert(!G.paused);
gamepad.buttons[4].pressed=false;
gamepad.axes[0]=.1;
controller.poll(2000);
assert.equal(controller.pad.x,0);
gamepad.buttons[4].pressed=true;
controller.poll(2016);
assert(controlled.slT>0);
for(const i of [0,1,2,3,5,6]){
  gamepad.buttons[i].pressed=true;
  controller.poll(2100+i*16)
}
assert.equal(reads,128);
gamepad.buttons.forEach(b=>b.pressed=false);
G.mode='rep';G.concede=1;
controller.poll(2300);
gamepad.buttons[0].pressed=true;
controller.poll(2316);
assert.equal(G.mode,'kick');
gamepad.buttons[0].pressed=false;
scr='res';
const sheet={open:false,scrollLeft:0};
const summary={...el,isConnected:true,getClientRects:()=>[1],scrollIntoView:noop,
  matches:s=>s.includes('summary'),click(){sheet.open=!sheet.open}};
const result={id:'res',scrollTop:0,clientHeight:600,querySelectorAll:()=>[summary]};
document.querySelector=s=>({'.scr.on':result,'#pad-help':el,'#finalSheet':sheet,'#finalSheet summary':summary}[s]);
let now=2400;controller.poll(now);
function tap(i){
  gamepad.buttons[i].pressed=true;controller.poll(now+=400);
  gamepad.buttons[i].pressed=false;controller.poll(now+=16)
}
tap(0);assert(sheet.open);
tap(13);assert(result.scrollTop>0);
tap(15);assert(sheet.scrollLeft>0);
tap(12);assert.equal(result.scrollTop,0);
gamepad.axes[3]=1;controller.poll(now+=16);assert(result.scrollTop>0);
tap(1);assert(!sheet.open);
console.log('Gamepad: OK')
}
`].join('\n'));
