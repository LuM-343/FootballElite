/* ===== TORNEO ===== */
let TOUR=null;
const poi=l=> {
  let k=0,p=1;
  const L=Math.exp(-l);
  do {
    k++;
    p*=Math.random()
  }
  while(p>L);
  return k-1
};
const RN=n=>({1:'Final',2:'Semifinales',4:'Cuartos de final',8:'Octavos de final',16:'Dieciseisavos'})[n];
const CUPS= {
  eu:{n:'Copa Europea',a:'RMA,BAR,ATM,MCI,LIV,ARS,BAY,BVB,PSG,INT,MIL,JUV,NAP,BEN,POR,AJX'.split(',')},sa:{n:'Copa Libertadores',a:'BOC,RIV,FLA,PAL,SAN,SAO,COR,FLU,CAM,GRE,PEN,NAC,COL,ANA,LDU,OLI'.split(',')},ca:{n:'Central American Cup',a:'ATG,MIX,MUN2,XEL,OLI2,MOT,MRT,ALZ,FAS,LAF,DIR,RLE,LDA,CTG,HER,SAP,PAZ,ALP,UME'.split(',')}
};
const cupSet=k=>new Set(T.filter(t=>CUPS[k].a.includes(t.a)).map(t=>t.id));
const pairs=ids=> {
  const r=[];
  for(let i=0;i<ids.length;i+=2)r.push({a:ids[i],b:ids[i+1],sa:null,sb:null,w:null,pk:0});
  return r
};
function sim(m) {
  const A=T[m.a],B=T[m.b];
  m.sa=poi(Math.max(.3,1.3+(A.at-B.de)/30));
  m.sb=poi(Math.max(.3,1.3+(B.at-A.de)/30));
  if(m.sa==m.sb) {
    m.w=Math.random()<cl(.5+(A.ov-B.ov)/80,.25,.75)?m.a:m.b;
    m.pk=1
  }else m.w=m.sa>m.sb?m.a:m.b
}
function tourNew(n,u,cup) {
  const ids=(cup?[...cupSet(cup)]:T.map(t=>t.id)).filter(i=>i!==u).sort(()=>Math.random()-.5).slice(0,n-1);
  ids.push(u);
  ids.sort(()=>Math.random()-.5);
  TOUR={n,u,cup:cup||null,rounds:[pairs(ids)],ri:0,out:false,champ:null};
  showBrk()
}
function nextRound() {
  const ws=TOUR.rounds[TOUR.ri].map(m=>m.w);
  if(ws.length==1) {
    TOUR.champ=ws[0];
    return
  }
  TOUR.rounds.push(pairs(ws));
  TOUR.ri++
}
const isU=m=>m.a==TOUR.u||m.b==TOUR.u;
function tourDone(sa,sb,pw) {
  const r=TOUR.rounds[TOUR.ri],m=r.find(x=>x.w==null&&isU(x)),u=m.a==TOUR.u;
  m.sa=u?sa:sb;
  m.sb=u?sb:sa;
  if(sa==sb) {
    m.w=pw==0?TOUR.u:(u?m.b:m.a);
    m.pk=1
  }else m.w=sa>sb?TOUR.u:(u?m.b:m.a);
  r.forEach(x=>{if(x.w==null)sim(x)});
  nextRound();
  if(TOUR.champ==null&&!TOUR.rounds[TOUR.ri].some(isU)) {
    TOUR.out=true;
    while(TOUR.champ==null) {
      TOUR.rounds[TOUR.ri].forEach(x=>sim(x));
      nextRound()
    }
  }else if(TOUR.champ!=null&&TOUR.champ!=TOUR.u)TOUR.out=true
}
function showBrk() {
  const t=TOUR,cu=t.rounds[t.ri],um=cu.find(x=>x.w==null&&isU(x));
  $('#bt').textContent=t.champ!=null?(t.champ==t.u?'¡CAMPEÓN DEL TORNEO!':'ELIMINADO · CAMPEÓN: '+T[t.champ].n):(t.cup?CUPS[t.cup].n:'Torneo')+' · '+RN(cu.length);
  const rem=[];
  for(let n=cu.length>>1;n>=1;n>>=1)rem.push(n);
  const tmh=(i,sc,w)=>`<div class="tm ${w==i?'win':w!=null?'lose':''}">${crest(T[i])}<span>${T[i].a}</span><b>${sc==null?'—':sc}</b></div>`;
  const sl=(c,i,z)=>`<div class="sl ${i%2?'b':'a'} ${z?'z':''}">${c}${i%2?'':'<i class=jn></i>'}</div>`;
  const ph='<div class="mt ph"><div class=tm><span>Por definir</span><b>—</b></div><div class=tm><span>Por definir</span><b>—</b></div></div>';
  const cols=t.rounds.map((r,k)=>( {
    n:r.length,cur:k==t.ri&&t.champ==null,cs:r.map(m=>`<div class="mt ${isU(m)?'u':''}">${tmh(m.a,m.sa,m.w)}${tmh(m.b,m.sb,m.w)}${m.pk?'<span class=pk>Penales</span>':''}</div>`)
  })).concat(rem.map(n=>({n,cur:0,cs:Array(n).fill(ph)})));
  $('#bb').innerHTML=cols.map(c=>`<div class="rd ${c.cur?'cur':''}"><small>${RN(c.n)}</small><div class=rb>${c.cs.map((x,i)=>sl(x,i,c.n==1)).join('')}</div></div>`).join('');
  if(t.champ!=null) {
    try{localStorage.removeItem('feT')}catch(e){}
    if(t.champ==t.u)$('#bb').insertAdjacentHTML('afterbegin','<div style="display:flex;align-items:center;justify-content:center;padding:0 12px"><span class="material-symbols-outlined" style="font-size:72px;color:var(--secondary)" aria-hidden="true">emoji_events</span></div>')
  }else{
    try{localStorage.feT=JSON.stringify(t)}catch(e){}
  }
  $('#bp').style.display=um&&t.champ==null?'':'none';
  const bpl=$('#bp-lbl');
  if(bpl)bpl.textContent='JUGAR '+RN(cu.length).toUpperCase();
  $('#bs').innerHTML=t.champ!=null
    ?'<div class=fe-brk-next><span class=fe-brk-next-tag>RESUMEN DE TU RECORRIDO</span><div style="font-family:var(--font-mono);font-size:12px;color:var(--on-surface-variant);line-height:1.7">'+t.rounds.map(r=> {
      const m=r.find(isU);return m&&m.w!=null?RN(r.length)+': '+T[m.a].a+' '+m.sa+'-'+m.sb+' '+T[m.b].a+(m.pk?' (pen.)':''):''
    }).filter(Boolean).join('<br>')+'</div></div>'
    :(um?nxt(t,um):'');
  if(t.champ==t.u)confetti();
  show('brk');
  const cc=$('#bb .rd.cur');
  if(cc)cc.scrollIntoView({inline:'center',block:'nearest'})
}
function nxt(t,m) {
  const pm=t.ri?t.rounds[t.ri-1].find(isU):null;
  return`<div class=fe-brk-next><span class=fe-brk-next-tag>TU PRÓXIMO PARTIDO</span>${pm?`<small class=tabular style="font-size:11px;color:var(--on-surface-variant)">Avanzaste: ${T[pm.a].a} ${pm.sa}-${pm.sb} ${T[pm.b].a}${pm.pk?' (pen.)':''}</small>`:''}<div class=fe-brk-next-row><div class=fe-brk-team>${crest(T[m.a])}<span>${T[m.a].a}</span></div><span class=fe-brk-vs>VS</span><div class=fe-brk-team><span>${T[m.b].a}</span>${crest(T[m.b])}</div></div></div>`
}
function confetti() {
  for(let i=0;i<70;i++) {
    const d=document.createElement('i');
    d.style.cssText='position:fixed;top:-20px;left:'+Math.random()*100+'vw;width:8px;height:14px;z-index:40;pointer-events:none;background:hsl('+Math.random()*360+',90%,60%);animation:fall '+(3+Math.random()*3)+'s linear forwards';
    document.body.appendChild(d);
    setTimeout(()=>d.remove(),6500)
  }
}
$('#bp').onclick=()=> {
  const t=TOUR,m=t.rounds[t.ri].find(x=>x.w==null&&isU(x));
  startMatch(t.u,m.a==t.u?m.b:m.a)
};
const tbtn=()=> {
  let s=null;
  try{s=localStorage.feT}catch(e){}
  $('#tc').style.display=s?'':'none'
};
$('#tc').onclick=()=> {
  try {
    TOUR=JSON.parse(localStorage.feT);
    showBrk()
  }catch(e){}
};
$('#rn').onclick=()=> {
  if(G&&G.career) {
    carHub();
    return
  }
  tourDone(G.tm[0].score,G.tm[1].score,G.pkw);
  showBrk()
};
