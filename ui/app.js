/* ===== UI ===== */
const show=id=> {
  $$('.scr').forEach(e=> {
    const on=e.id===id;
    e.classList.toggle('on',on);
    e.inert=false
  });
  scr=id
};
let scr='title',clubQ='';

function syncInert() {
  const anyExt=$$('.fe-dialog-ov.on').length>0;
  $$('.scr').forEach(s=>{s.inert=anyExt});
}

function closeExtOv(ov) {
  if(!ov)return;
  ov.classList.remove('on');
  save();
  syncInert()
}

document.addEventListener('click',e=> {
  ainit();
  const t=e.target.closest('[data-go],[data-ov],[data-close],#mb');
  if(!t) {
    if(e.target.classList&&e.target.classList.contains('fe-dialog-ov'))closeExtOv(e.target);
    return
  }
  if(t.id==='mb') {
    mus=!mus;
    t.classList.toggle('off',!mus);
    t.setAttribute('aria-pressed',String(!mus));
    const ic=t.querySelector('.material-symbols-outlined');
    if(ic)ic.textContent=mus?'music_note':'music_off';
    avol();
    return
  }
  if(t.dataset.close!==undefined) {
    closeExtOv(t.closest('.ov'));
    return
  }
  if(t.dataset.ov) {
    if(t.dataset.ov==='set')openSet();
    else {
      const ov=$('#'+t.dataset.ov);
      ov.classList.add('on');
      syncInert();
      if(t.dataset.ov==='cred') {
        const r=$('#cred .croll');
        if(r) {
          r.style.animation='none';
          void r.offsetWidth;
          r.style.animation=''
        }
      }
    }
    return
  }
  if(t.dataset.go) {
    if(t.dataset.go==='title')TOUR=null;
    if(t.dataset.go==='modes')tbtn();
    if(G&&scr==='game') {
      G.paused=true;
      chantStop();
      if(G.career)rest()
    }
    G=scr==='game'?null:G;
    show(t.dataset.go);
    if(t.dataset.go==='clubs')initClubs()
  }
});

addEventListener('keydown',e=> {
  if(e.code==='Escape'&&scr!=='game') {
    const open=$$('.fe-dialog-ov.on');
    if(open.length) {
      closeExtOv(open[open.length-1]);
      e.preventDefault()
    }
  }
});

var tmode=0,tsize=8,lastTeam=0,tcup=null;
function resetSel(m) {
  cmode=0;
  tmode=m;
  tcup=null;
  sel=[null,null];
  cur=0;
  lg='Todas';
  clubQ='';
  PK=null;
  $$('.ov').forEach(o=>o.classList.remove('on'));
  syncInert()
}
let sel=[null,null],cur=0,lg='Todas';

function initClubs() {
  clubQ='';
  const si=$('#club-search');
  if(si)si.value='';
  szr();
  buildChips();
  grid()
}

function szr() {
  const showTour=tmode&&!cmode;
  $('#sz').style.display=showTour?'flex':'none';
  $('#sz-inline').style.display=showTour?'flex':'none';
  $('#s1').style.display=tmode?'none':'';
  $('#vs .vs-sep').style.display=tmode?'none':'';
  $('#cmeta').style.display=cmode?'flex':'none';

  if(cmode) {
    const oc=cload(CSLOT);
    $('#cmeta').innerHTML=`<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span class="frow-lbl">Nombre</span><input id=cname maxlength=28 placeholder="Nombre de la carrera" value="${CNAME.replace(/"/g,'&quot;')}"></div><div class=chips>${[0,1,2].map(i=>{const s=cload(i);return`<button type="button" class="chip ${i===CSLOT?'on':''}" data-sl=${i}>Ranura ${i+1}${s?' ('+s.name+')':''}</button>`}).join('')}</div><small class="fe-mono-sub" style="color:${oc?'var(--secondary)':'var(--on-surface-variant)'}">${oc?'Reemplazará a «'+oc.name+'» en la Ranura '+(CSLOT+1):'Se guardará en la Ranura '+(CSLOT+1)+' (vacía)'}</small>`
  }

  $('#sz').innerHTML='<div class=fmts>'+[
    [null,'Torneo libre','Elige 4, 8, 16 o 32 clubes al azar.','public'],
    ['eu','Copa Europea','16 grandes de Europa.','emoji_events'],
    ['sa','Copa Libertadores','16 grandes de Sudamérica.','emoji_events'],
    ['ca','Central American Cup','16 clubes de Centroamérica.','emoji_events']
  ].map(([k,n,d,ic])=> {
    const on=k==tcup;
    return`<button type="button" class="fmt ${on?'on':''}" data-c="${k}"><div class=fmt-body><div class=fmt-title-row><b>${n}</b>${on?'<span class=fmt-active-badge>ACTIVO</span>':''}</div><small>${d}</small></div><span class="material-symbols-outlined" style="font-size:24px;color:${on?'var(--primary)':'var(--secondary)'}" aria-hidden="true">${ic}</span></button>`
  }).join('')+'</div>';

  $('#sz-inline').innerHTML=tcup
    ?'<span class=frow-note>Eliminatoria directa · 16 participantes</span>'
    :'<span class=frow-lbl>Equipos:</span><div class=chips role=group aria-label="Equipos del torneo">'+[4,8,16,32].map(n=>`<button type="button" class="chip tabular ${n==tsize?'on':''}" data-n=${n}>${n}</button>`).join('')+'</div>'
}

$('#cmeta').onclick=e=>{
  const el=e.target.closest('[data-sl]');
  if(el){
    CNAME=($('#cname')?$('#cname').value:CNAME);
    CSLOT=+el.dataset.sl;
    szr()
  }
};
$('#cmeta').oninput=e=>{if(e.target.id==='cname')CNAME=e.target.value};

function handleTourPick(e) {
  const el=e.target.closest('[data-c],[data-n]'),d=el?el.dataset:{};
  if(d.c!==undefined){
    tcup=d.c==='null'?null:d.c;
    sel=[null,null];
    szr();
    buildChips();
    grid()
  }else if(d.n){
    tsize=+d.n;
    szr()
  }
}
$('#sz').onclick=handleTourPick;
$('#sz-inline').onclick=handleTourPick;

const MAIN_LGS=['LaLiga','Premier','Serie A','Bundesliga','Ligue 1','Liga Arg.'];

function buildChips() {
  const hideLg=tmode&&tcup;
  $('#chips').style.display=hideLg?'none':'flex';
  if(hideLg) {
    lg='Todas';
    $('#more-lg').style.display='none';
    return
  }
  const avail=[...new Set(T.filter(t=>!cmode||ALL_CL.includes(t.lg)).map(t=>t.lg))];
  const primary=MAIN_LGS.filter(l=>avail.includes(l));
  const extra=avail.filter(l=>!primary.includes(l));

  $('#chips').innerHTML=['Todas',...primary].map(l=>`<button type="button" class="chip ${l==lg?'on':''}" data-l="${l}">${l}</button>`).join('');

  const ml=$('#more-lg');
  if(extra.length) {
    ml.style.display='';
    ml.classList.toggle('on',extra.includes(lg));
    ml.innerHTML=`<option value="">Más ligas (${extra.length})</option>`+extra.map(l=>`<option value="${l}" ${l===lg?'selected':''}>${l}</option>`).join('')
  }else {
    ml.style.display='none'
  }
}

$('#chips').onclick=e=>{
  const b=e.target.closest('[data-l]');
  if(b){
    lg=b.dataset.l;
    buildChips();
    grid()
  }
};

$('#more-lg').onchange=e=>{
  lg=e.target.value||'Todas';
  buildChips();
  grid()
};

$('#club-search').oninput=e=>{
  clubQ=(e.target.value||'').trim().toLowerCase();
  grid()
};

function grid() {
  $('#ch').textContent=cmode?'Elige tu club · Modo carrera':tmode?(tcup?'Elige tu club · '+CUPS[tcup].n:'Elige tu club para el torneo'):cur?'Elige al rival':'Elige tu club';
  $('#club-sub').textContent=cmode
    ?'MODO CARRERA · LIGAS DE 13 PAÍSES Y COPAS CONTINENTALES'
    :tmode
      ?'ELIMINATORIA DIRECTA · SELECCIONA FORMATO Y PARTICIPANTE'
      :`PARTIDO RÁPIDO · ${T.length} CLUBES EN ${new Set(T.map(x=>x.lg)).size} LIGAS`;

  const pool=T.filter(t=>(cmode?ALL_CL.includes(t.lg):1)&&(tmode&&tcup?cupSet(tcup).has(t.id):1));
  const list=pool.filter(t=>(lg=='Todas'||t.lg==lg)&&(!clubQ||t.n.toLowerCase().includes(clubQ)||t.a.toLowerCase().includes(clubQ)||t.c.toLowerCase().includes(clubQ)||t.lg.toLowerCase().includes(clubQ)));

  $('#club-count').textContent=`MOSTRANDO ${list.length} DE ${pool.length}`;

  $('#grid').innerHTML=list.length?list.map(t=> {
    const isU=sel[0]===t.id,isR=!tmode&&sel[1]===t.id;
    const cls=isU?'sel-user':isR?'sel-rival':'';
    const badge=isU?'<span class="card-status user">TU CLUB</span>':isR?'<span class="card-status rival">RIVAL</span>':`<span class="card-status">${tmode?'ELEGIR':'DISPONIBLE'}</span>`;
    return`<button type="button" class="card ${cls}" data-id=${t.id}><div class=h><div class=card-club-id>${crest(t)}<div><b>${t.n}</b><small>${t.c} · ${t.lg}</small></div></div><span class=ovr>${t.ov}</span></div><div class=st>${[['ATA',t.at],['MED',t.mi],['DEF',t.de]].map(([n,v])=>`<div class=st-col><div class=st-head><span>${n}</span><span>${v}</span></div><i><s style="width:${cl((v-50)*2,6,100)}%"></s></i></div>`).join('')}</div><div class=card-foot>${badge}<div class=kits><span class=kit style="background:${kcss(t.h)}"></span><span class=kit style="background:${kcss(t.w)}"></span></div></div></button>`
  }).join(''):`<div style="grid-column:1/-1;text-align:center;padding:32px;color:var(--outline);font-family:var(--font-mono)">No se encontraron clubes con «${clubQ.replace(/</g,'&lt;')}».</div>`;

  for(let i=0;i<2;i++) {
    const t=T[sel[i]];
    const tag=i?'RIVAL':'TU CLUB';
    $('#s'+i).innerHTML=t
      ?`${crest(t)}<span class=slot-tag>${tag}</span><span class=slot-name>${t.n}</span><span class=slot-ovr>${t.ov}</span>`
      :`<span class=slot-tag>${tag}</span><span class=slot-name style="color:var(--outline)">Sin seleccionar</span>`;
    $('#s'+i).classList.toggle('on',cur==i)
  }

  $('#go').disabled=tmode?sel[0]==null:(sel[0]==null||sel[1]==null||sel[0]==sel[1]);
  const goTxt=cmode?'INICIAR CARRERA':tmode?'COMENZAR TORNEO':'COMENZAR';
  const goLbl=$('#go > span > span:last-child');
  if(goLbl)goLbl.textContent=goTxt
}

$('#grid').onclick=e=>{
  const c=e.target.closest('.card');
  if(!c)return;
  sel[cur]=+c.dataset.id;
  if(sel[0]!=null&&cur==0&&!tmode)cur=1;
  grid()
};
$('#s0').onclick=()=>{cur=0;grid()};
$('#s1').onclick=()=>{cur=1;grid()};
$('#go').onclick=()=>cmode?carNew(sel[0],CSLOT,($('#cname')?$('#cname').value:CNAME)):tmode?tourNew(tcup?16:tsize,sel[0],tcup):(TOUR=null,startMatch(sel[0],sel[1]));

function syncSliderLabels() {
  const mv=$('#smv'),xv=$('#sxv');
  if(mv)mv.textContent=Math.round(S.music*100)+'%';
  if(xv)xv.textContent=Math.round(S.sfx*100)+'%'
}

function openSet() {
  $('#sm').value=S.music;
  $('#sx').value=S.sfx;
  $('#sd').value=S.diff;
  $('#sn').value=S.mins;
  $('#sv').value=S.speed;
  $('#sf').value=S.fm||'2-2-2';
  $('#stac').value=S.tac??1;
  $('#srep').value=S.rep??1;
  $('#sfx').value=S.fx??1;
  $('#scrowd').value=S.crowd??1;
  syncSliderLabels();
  keyList();
  $('#set').classList.add('on');
  syncInert()
}

$('#sm').oninput=e=>{S.music=+e.target.value;syncSliderLabels();avol()};
$('#sx').oninput=e=>{S.sfx=+e.target.value;syncSliderLabels();avol()};
$('#sd').onchange=e=>S.diff=+e.target.value;
$('#sn').onchange=e=>S.mins=+e.target.value;
$('#sv').onchange=e=>S.speed=+e.target.value;
$('#sf').onchange=e=>S.fm=e.target.value;
$('#stac').onchange=e=>S.tac=+e.target.value;
$('#srep').onchange=e=>S.rep=+e.target.value;
$('#sfx').onchange=e=>S.fx=+e.target.value;
$('#scrowd').onchange=e=>{S.crowd=+e.target.value;if(typeof applyCrowd==='function')applyCrowd()};

let rb=null;
const kn=c=>c.replace('Key','').replace('Left','').replace('Right','').replace('Space','Espacio');
const SEC_KEYS=new Set(['run','swap','slide','tac']);
const KEY_ORDER=['up','pass','left','shoot','down','long','right','drib','run','swap','slide','tac'];

function keyList() {
  $('#kl').innerHTML=KEY_ORDER.map(k=>`<button type="button" class=kb-row data-k=${k}><span>${KN[k]}</span><kbd class="kb ${SEC_KEYS.has(k)?'sec':''}">${rb==k?'…':kn(S.keys[k])}</kbd></button>`).join('')
}

$('#kl').onclick=e=>{
  const b=e.target.closest('[data-k]');
  if(b){
    rb=b.dataset.k;
    keyList()
  }
};

function resetKeys() {
  S.keys={...DK};
  keyList()
}

/* Sync active club info when Training modal opens */
function syncTrnClub() {
  const el=$('#trn-club');
  if(!el||typeof T==='undefined')return;
  const t=T[lastTeam]||T[0];
  if(!t)return;
  el.innerHTML=`<div class=fe-trn-club-left>${crest(t)}<span style="font-size:11px;font-weight:600;color:var(--outline);text-transform:uppercase">CLUB:</span><b style="font-family:var(--font-display);font-size:15px">${t.n}</b></div><span class=tabular style="font-size:12px;color:var(--primary)">MEDIA ${t.ov}</span>`
}
new MutationObserver(()=>{
  if($('#trn').classList.contains('on')){
    syncTrnClub();
    syncInert()
  }
}).observe($('#trn'),{attributes:true,attributeFilter:['class']});
new MutationObserver(()=>{
  if(!$('#set').classList.contains('on')&&!$('#cred').classList.contains('on')&&!$('#trn').classList.contains('on'))syncInert()
}).observe($('#set'),{attributes:true,attributeFilter:['class']});
