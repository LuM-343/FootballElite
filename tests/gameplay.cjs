// Run from the project root with node tests/gameplay.cjs. No browser dependencies.
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
const noop=()=>{},el={getContext:noop,querySelector:()=>el,classList:{add:noop,remove:noop},style:{},replaceChildren:noop,append:noop,insertRow:()=>el,insertCell:()=>el,createCaption:()=>el};
const document={querySelector:()=>el,querySelectorAll:()=>[],createElement:()=>el};
const sfx=new Proxy({},{get:()=>noop});
const S={mins:1,diff:1,speed:1,keys:{run:'Shift'},rep:1},TOUR=null;
const T=['Local','Rival'].map(n=>({n,a:n,at:75,mi:75,de:75,h:{a:'#fff',b:'#000'}}));
let seed=22;
const Math=Object.create(global.Math);
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const ainit=noop,chantStop=noop,checkChants=noop,show=noop,addEventListener=noop,kn=noop,crest=noop,cd=()=>200,teamName=(t,j)=>t.n+j;
let lastTeam;
const setTimeout=noop;
const engine=read('engine/match.js').split('let last=performance.now()')[0];
eval([read('data/clubs.js').split('\n')[0],read('engine/gameplay.js'),engine,`
sprite=makeFans=buildBG=noop;
startMatch(0,1);
const [a,b]=G.tm[0].pl;
kickTo(a,b.x,b.y,300,0,false);
touchBall(G.ball,b);
touchBall(G.ball,b);
assert.equal(a.record.completed,1);
const old=b.record;
G.records.push(matchProfile(b,T[0],{ovr:89,pid:7}));
assert.notEqual(old,b.record);
assert.equal(G.records.length,15);
let shots=0,goals=0,saves=0;
for(let i=0;i<16;i++){
  S.diff=i%4;
  startMatch(0,1);
  pauseUI();
  for(let f=0;f<9000&&!G.done;f++){
    if(f%37===0&&G.mode==='play')act(f%2?'pass':'shoot');
    step(1/60);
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
assert(shots>0&&saves>0)
`].join('\n'));
