/* ===== UI ===== */
const show=id=> {
  $$('.scr').forEach(e=>e.classList.toggle('on',e.id===id));
  scr=id
};
let scr='title';
document.addEventListener('click',e=> {
  ainit();const t=e.target.closest('[data-go],[data-ov],[data-close],#mb');if(!t)return; if(t.id==='mb') {
    mus=!mus;t.classList.toggle('off',!mus);avol();return
  } if(t.dataset.close!==undefined) {
    t.closest('.ov').classList.remove('on');save();return
  } if(t.dataset.ov) {
    if(t.dataset.ov==='set')openSet();else {
      $('#'+t.dataset.ov).classList.add('on');if(t.dataset.ov==='cred') {
        const r=$('#cred .croll');if(r) {
          r.style.animation='none';void r.offsetWidth;r.style.animation=''
        }
      }
    }return
  } if(t.dataset.go) {
    if(t.dataset.go==='title')TOUR=null;if(t.dataset.go==='modes')tbtn();if(G&&scr==='game') {
      G.paused=true;chantStop();if(G.career)rest()
    }G=scr==='game'?null:G;show(t.dataset.go);if(t.dataset.go==='clubs')initClubs()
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
  PK=null;
  $$('.ov').forEach(o=>o.classList.remove('on'))
}
let sel=[null,null],cur=0,lg='Todas';
function initClubs() {
  buildChips();
  szr();
  grid()
}
function szr() {
  $('#sz').style.display=tmode&&!cmode?'flex':'none';
  $('#s1').style.display=tmode?'none':'';
  $('#vs b').style.display=tmode?'none':'';
  $('#cmeta').style.display=cmode?'flex':'none';
  if(cmode) {
    const oc=cload(CSLOT);
    $('#cmeta').innerHTML=`<span>Nombre:</span><input id=cname maxlength=28 placeholder="Nombre de la carrera" value="${CNAME.replace(/"/g,'&quot;')}"><div class=chips>${[0,1,2].map(i=>{const s=cload(i);return`<span class="chip ${i===CSLOT?'on':''}" data-sl=${i}>Ranura ${i+1}${s?' ('+s.name+')':''}</span>`}).join('')}</div>${oc?'<small style="color:#f5c518">⚠ Reemplazará a «'+oc.name+'» en la Ranura '+(CSLOT+1)+'</small>':'<small style="color:var(--m)">Se guardará en la Ranura '+(CSLOT+1)+' (vacía)</small>'}`}$('#sz').innerHTML='<div class=fmts>'+[[null,'Torneo libre','Elige 4, 8, 16 o 32 clubes al azar'],['eu','Copa Europea','16 grandes de Europa'],['sa','Copa Libertadores','16 grandes de Sudamérica']].map(([k,n,d])=>`<div class="fmt ${k==tcup?'on':''}" data-c="${k}"><b>${n}</b><small>${d}</small></div>`).join('')+'</div>'+(tcup?'<div class=frow><span>Eliminatoria directa desde octavos · elige tu club entre los 16 participantes</span></div>':'<div class=frow><span>Equipos del torneo</span>'+[4,8,16,32].map(n=>`<span class="chip ${n==tsize?'on':''}" data-n=${n}>${n}</span>`).join('')+'</div>')}
$('#cmeta').onclick=e=>{const el=e.target.closest('[data-sl]');if(el){CNAME=($('#cname')?$('#cname').value:CNAME);CSLOT=+el.dataset.sl;szr()}};
$('#cmeta').oninput=e=>{if(e.target.id==='cname')CNAME=e.target.value};
$('#sz').onclick=e=>{const el=e.target.closest('[data-c],[data-n]'),d=el?el.dataset:{};if(d.c!==undefined){tcup=d.c==='null'?null:d.c;sel=[null,null];szr();buildChips();grid()}else if(d.n){tsize=+d.n;szr()}};
function buildChips(){$('#chips').style.display=tmode&&tcup?'none':'';if(tmode&&tcup)lg='Todas';$('#chips').innerHTML=['Todas',...new Set(T.filter(t=>!cmode||ALL_CL.includes(t.lg)).map(t=>t.lg))].map(l=>`<span class="chip ${l==lg?'on':''}" data-l="${l}">${l}</span>`).join('')}
$('#chips').onclick=e=>{if(e.target.dataset.l){lg=e.target.dataset.l;buildChips();grid()}};
function grid(){$('#ch').textContent=cmode?'Elige tu club · Modo carrera':tmode?(tcup?'Elige tu club · '+CUPS[tcup].n:'Elige tu club para el torneo'):cur?'Elige al rival':'Elige tu club';
$('#grid').innerHTML=T.filter(t=>(cmode?ALL_CL.includes(t.lg):1)&&(tmode&&tcup?cupSet(tcup).has(t.id):1)&&(lg=='Todas'||t.lg==lg)).map(t=>`<div class="card ${sel.includes(t.id)?'sel':''}" data-id=${t.id}><div class=h>${crest(t)}<div><b>${t.n}</b><small>${t.c} · ${t.lg}</small></div><span class=ovr>${t.ov}</span></div><div class=st>${[['ATA',t.at],['MED',t.mi],['DEF',t.de]].map(([n,v])=>`<span>${n}</span><i><s style="width:${(v-50)*2}%"></s></i>`).join('')}</div><div class=kits><span class=kit style="background:${kcss(t.h)}"></span><span class=kit style="background:${kcss(t.w)}"></span></div></div>`).join('');
for(let i=0;i<2;i++){const t=T[sel[i]];$('#s'+i).innerHTML=t?crest(t)+' '+t.a:(i?'Rival':'Tu club');$('#s'+i).classList.toggle('on',cur==i)}
$('#go').disabled=tmode?sel[0]==null:(sel[0]==null||sel[1]==null||sel[0]==sel[1]);$('#go').textContent=cmode?'Iniciar carrera':tmode?'Comenzar torneo':'Comenzar'}
$('#grid').onclick=e=>{const c=e.target.closest('.card');if(!c)return;sel[cur]=+c.dataset.id;if(sel[0]!=null&&cur==0&&!tmode)cur=1;grid()};
$('#s0').onclick=()=>{cur=0;grid()};$('#s1').onclick=()=>{cur=1;grid()};
$('#go').onclick=()=>cmode?carNew(sel[0],CSLOT,($('#cname')?$('#cname').value:CNAME)):tmode?tourNew(tcup?16:tsize,sel[0],tcup):(TOUR=null,startMatch(sel[0],sel[1]));
function openSet(){$('#sm').value=S.music;$('#sx').value=S.sfx;$('#sd').value=S.diff;$('#sn').value=S.mins;$('#sv').value=S.speed;$('#sf').value=S.fm||'2-2-2';$('#stac').value=S.tac??1;$('#srep').value=S.rep??1;$('#sfx').value=S.fx??1;keyList();$('#set').classList.add('on')}
$('#sm').oninput=e=>{S.music=+e.target.value;avol()};$('#sx').oninput=e=>{S.sfx=+e.target.value;avol()};$('#sd').onchange=e=>S.diff=+e.target.value;$('#sn').onchange=e=>S.mins=+e.target.value;$('#sv').onchange=e=>S.speed=+e.target.value;$('#sf').onchange=e=>S.fm=e.target.value;$('#stac').onchange=e=>S.tac=+e.target.value;$('#srep').onchange=e=>S.rep=+e.target.value;$('#sfx').onchange=e=>S.fx=+e.target.value;
let rb=null;const kn=c=>c.replace('Key','').replace('Left','').replace('Right','').replace('Space','Espacio');
function keyList(){$('#kl').innerHTML=Object.keys(KN).map(k=>`<div class=row>${KN[k]}<button class=kb data-k=${k}>${rb==k?'…':kn(S.keys[k])}</button></div>`).join('')}
$('#kl').onclick=e=>{if(e.target.dataset.k){rb=e.target.dataset.k;keyList()}};
function resetKeys(){S.keys={...DK};keyList()}
