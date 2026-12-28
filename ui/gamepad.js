/* Standard Gamepad API. Input is sampled once, before dispatching actions. */
const controller=(()=>{
  let previous=[],index=null,active=false,focus=null,scope=undefined,repeat='',next=0;
  const pad={x:0,y:0,run:false};
  const menuHint='Cruceta / stick · A / ✕ elegir · B / ○ volver · LB / RB recorrer';
  const gameHint='A / ✕ pase · B / ○ tiro · X / □ largo · Y / △ cambiar · L1 barrida · R1 regate · R2 correr · L2 táctica · Start pausa';
  const hints={
    res:'✕ / A ver estadísticas · ↑ ↓ desplazar · ← → columnas · L1 / R1 botones · ○ / B volver',
    clubs:'A / ✕ elegir · LB / RB ligas · Y / △ cambiar lado · Start comenzar · B / ○ volver',
    set:'↑ ↓ navegar · ← → ajustar · A / ✕ siguiente valor · B / ○ guardar y cerrar',
    pause:'↑ ↓ navegar · ← → ajustar · A / ✕ elegir · B / ○ continuar',
    pks:'← → dirección · A / ✕ confirmar',
    trn:menuHint
  };
  function clearFocus(){
    focus?.classList.remove('pad-focus');
    focus=null
  }
  function hide(){
    active=false;scope=undefined;repeat='';
    clearFocus();
    document.body.classList.remove('pad-active')
  }
  for(const event of ['pointerdown','keydown'])addEventListener(event,hide);
  function menu(){
    return $('.fe-dialog-ov.on')||$('#pause.on')||$('#pks.on')||(scr==='game'?null:$('.scr.on'))
  }
  const visible=e=>e&&!e.disabled&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
  function items(root){
    return [...root.querySelectorAll('button:not([data-k]),select,input[type=range],summary,[data-a],[data-t],[data-o],[data-i]')].filter(visible)
  }
  function mark(e){
    if(!e)return;
    clearFocus();focus=e;e.classList.add('pad-focus');
    e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
  }
  function sync(){
    const root=menu();
    if(root===scope&&(!root||focus?.isConnected))return root;
    scope=root;repeat='';clearFocus();
    if(root){
      const list=items(root);
      const preferred={clubs:'#grid .card',pause:'#pc',trn:'[data-t]',pks:'[data-d="1"]',brk:'#bp',set:'#sm',res:'#finalSheet summary',cstart:'[data-cs]'};
      mark(list.find(e=>e.matches(preferred[root.id]||'.pad-default'))||list[0])
      if(root.id==='res')root.scrollTop=0
    }
    const bar=$('#pad-help');
    bar.textContent=root?(hints[root.id]||menuHint):gameHint;

    return root
  }
  function adjust(e,step){
    if(e.matches('select')){
      const n=e.options.length;
      if(n)e.selectedIndex=(e.selectedIndex+step+n)%n;
      e.dispatchEvent(new Event('change',{bubbles:true}))
    }else{
      if(step>0)e.stepUp();else e.stepDown();
      e.dispatchEvent(new Event('input',{bubbles:true}))
    }
  }
  function move(root,dx,dy){
    if(!focus)return;
    if(root.id==='res'&&focus.matches('summary')){
      const sheet=$('#finalSheet');
      if(dx&&sheet.open){sheet.scrollLeft+=dx*90;return}
      if(dy){
        const before=root.scrollTop;
        root.scrollTop+=dy*Math.max(64,root.clientHeight*.23);
        if(root.scrollTop!==before||dy<0)return
      }
    }
    if(dx&&focus.matches('select,input[type=range]'))return adjust(focus,dx);
    const list=items(root),i=list.indexOf(focus);
    if(root.id==='set'||(root.id==='pause'&&!focus.closest('#subp'))){
      if(dy)return mark(list[cl(i+dy,0,list.length-1)])
    }
    const a=focus.getBoundingClientRect();
    let best=null,min=Infinity;
    for(const el of list){
      if(el===focus)continue;
      const b=el.getBoundingClientRect();
      const x=b.left-a.left+(b.width-a.width)/2,y=b.top-a.top+(b.height-a.height)/2;
      const forward=x*dx+y*dy,side=Math.abs(x*dy-y*dx);
      if(forward<3)continue;
      const score=forward+side*2.5;
      if(score<min){best=el;min=score}
    }
    mark(best)
  }
  function back(root){
    if(root.id==='res'&&$('#finalSheet').open){
      $('#finalSheet').open=false;
      mark($('#finalSheet summary'));
      return
    }
    if(root.classList.contains('fe-dialog-ov')){rb=null;closeExtOv(root);return}
    if(root.id==='pause'){
      if($('#subp').style.display!=='none'){$('#psb').click();mark($('#psb'));return}
      if($('#liveSheet').open){$('#liveSheet').open=false;return}
      $('#pc').click();return
    }
    const selector={car:'#cx',res:'#rn,[data-go="title"]',modes:'[data-go="title"]',clubs:'[data-go="modes"]',cstart:'[data-go="modes"]',brk:'[data-go="title"]'}[root.id];
    if(selector)items(root).find(e=>e.matches(selector))?.click()
  }
  function navigate(root,hit,dir,now){
    if(hit(1))return back(root);
    if(root.id==='pause'&&hit(9))return $('#pc').click();
    if(root.id==='clubs'){
      if(hit(9)&&!$('#go').disabled)return $('#go').click();
      if(hit(3)&&!tmode){
        const side=1-cur;
        $('#s'+side).click();
        mark($('#grid [data-id="'+sel[side]+'"]')||$('#grid .card'));
        return
      }
      if(hit(4)||hit(5)){
        const filters=[...$$('#chips [data-l]')].map(e=>e.dataset.l);
        if(visible($('#more-lg')))for(const opt of $('#more-lg').options)if(opt.value)filters.push(opt.value);
        if(filters.length){
          lg=filters[(filters.indexOf(lg)+(hit(5)?1:-1)+filters.length)%filters.length];
          buildChips();grid();mark($('#grid .card'))
        }
        return
      }
    }
    if(!focus)return;
    if(hit(4)||hit(5)){
      const list=items(root);
      mark(list[(list.indexOf(focus)+(hit(5)?1:-1)+list.length)%list.length]);return
    }
    if(hit(0)){
      if(focus.matches('select,input[type=range]'))return adjust(focus,1);
      const old=focus,id=old.dataset.id,idx=items(root).indexOf(old);
      old.click();
      if(menu()!==root)return;
      if(root.id==='res'&&old.matches('summary')){
        $('#finalSheet').scrollLeft=0;
        old.scrollIntoView({block:'start',behavior:'instant'});
        return
      }
      if(id!==undefined&&root.id==='clubs'){
        mark(!$('#go').disabled?$('#go'):$('#grid [data-id="'+id+'"]'));return
      }
      if(old.matches('[data-l]'))return mark($('#grid .card'));
      if(!visible(old)){
        const list=items(root);
        mark(list[idx]||list[0])
      }
      return
    }
    if(!dir){repeat='';return}
    if(dir===repeat&&now<next)return;
    next=now+(dir===repeat?135:360);repeat=dir;
    move(root,dir==='r'?1:dir==='l'?-1:0,dir==='d'?1:dir==='u'?-1:0)
  }
  function pause(){
    if(!G||scr!=='game'||['ft','pk','trophy'].includes(G.mode))return;
    if(G.paused)return $('#pc').click();
    G.paused=true;$('#pause').classList.add('on');pauseUI();
    if(chAu&&chOn)chAu.pause()
  }
  function poll(now){
    let pads;
    try{pads=typeof navigator!=='undefined'&&navigator.getGamepads?.()}catch{}
    const gp=pads&&(pads[index]||Array.from(pads).find(Boolean));
    if(!gp){
      if(index!==null){
        if(active&&G&&!G.paused)pause();
        index=null;previous=[];pad.x=pad.y=0;pad.run=false;hide()
      }
      return
    }
    index=gp.index;
    const buttons=Array.from(gp.buttons,b=>!!b?.pressed||b?.value>.5);
    // Snapshot first: act() may read the stick, but must never dispatch buttons again.
    const prev=previous;previous=buttons;
    const hit=i=>buttons[i]&&!prev[i];
    const x=gp.axes[0]||0,y=gp.axes[1]||0,m=Math.hypot(x,y);
    const strength=cl((m-.19)/.81,0,1);
    const dx=+!!buttons[15]-!!buttons[14],dy=+!!buttons[13]-!!buttons[12];
    pad.x=dx||dy?dx:x*strength/(m||1);pad.y=dx||dy?dy:y*strength/(m||1);
    pad.run=buttons[7]||gp.buttons[7]?.value>.25;
    const dir=dx||dy||m>.55?(Math.abs(pad.x)>Math.abs(pad.y)?(pad.x>0?'r':'l'):(pad.y>0?'d':'u')):'';
    const scroll=scr==='res'&&Math.abs(gp.axes[3])>.3?gp.axes[3]:0;
    const changed=buttons.some((v,i)=>hit(i));
    if(!active){
      if(!changed&&!dir&&!scroll&&!(scr==='game'&&strength))return;
      active=true;document.body.classList.add('pad-active')
    }
    const root=sync();
    if(root){
      if(root.id==='res'&&scroll)root.scrollTop+=scroll*10;
      if(changed||dir||repeat){navigate(root,hit,dir,now);sync()}
      return
    }
    if(!G||scr!=='game')return;
    if(hit(9)){pause();sync();return}
    if(G.paused)return;
    if(G.mode==='rep'&&hit(0)){
      G.rep=null;
      if(G.half===3){G.mode='ft';G.wait=.2}else kickoff(G.concede);
      return
    }
    if(G.mode!=='play')return;
    if(hit(6)){G.tac0=(G.tac0+1)%3;msg('Táctica: '+TACN[G.tac0])}
    const actions=['pass','shoot','long','swap','slide','drib'];
    for(let i=0;i<actions.length;i++)if(hit(i)){act(actions[i]);break}
  }
  return {poll,pad,get active(){return active}}
})();
