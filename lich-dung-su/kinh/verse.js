  // Chú Lăng Nghiêm. Durations are at 1×. Keep progress in fractions of a sentence.
  const verse=(()=>{
    const prefs=read('lang-nghiem.mode');
    let mode=['flow','pages'].includes(prefs.mode)?prefs.mode:'verse';
    let font=limit(Math.round(+prefs.font||15),minFont,maxFont);
    let rate=limit(Math.round((+prefs.rate||1)*10),5,25)/10;
    let ends=[],active=null,ready=false,deadline=0,drag=null,focusY=0;
    const available=()=>book?.id==='lang-nghiem';
    const enabled=()=>!listening&&available()&&mode==='verse';
    const store=()=>write('lang-nghiem.mode',{mode,font,rate});
    const duration=text=>{
      const n=(text.match(/[\p{L}][\p{L}\p{M}]*/gu)||[]).length;
      return n<=5?1500:n<=9?2500:4000;
    };
    const remaining=()=>{
      if(state.done)return 0;
      const i=state.index,used=(ends[i-1]||0)+lines[i].ms*state.fraction;
      return Math.ceil(Math.max(0,ends[ends.length-1]-used)/(rate*1000));
    };
    function init(){
      active=drag=null;ready=false;
      if(!available())return;
      let sum=0;
      ends=lines.map(line=>sum+=(line.ms=duration(line.text)));
      const select=$k('Mode');
      select.value=mode;
      select.onchange=()=>{
        stop();mode=select.value;ready=false;state.done=false;state.fraction=0;
        paged=mode==='pages';store();fit();
      };
      paged=mode==='pages';
      if(enabled()&&read(book.id).reader!=='verse'){
        state.fraction=0;state.done=false;
      }
    }
    function fitView(){
      if(!available())return;
      const on=enabled();
      if(active)active.removeAttribute('aria-current');
      active=drag=null;
      view.classList.toggle('krVerse',on);
      textEl.style.transition='none';
      textEl.querySelectorAll('[data-fit]').forEach(el=>{el.style.fontSize='';el.style.lineHeight='';delete el.dataset.fit;});
      $k('ClockLabel').textContent=on?'Còn lại':'Thời gian tụng';
      Object.assign($k('Rate'),on?{min:'.5',max:'2.5',step:'.1'}:{min:'1',max:'10',step:'1'});
      speedUI();
      if(!on)return;
      view.scrollTop=0;
      focusY=view.clientHeight*.4;
      // Fit a wrapped verse even on a small phone at the largest text setting.
      const room=focusY*2-4;
      if(room>0&&room<lineHeight*5){
        const tall=Array.from(textEl.children).filter(el=>el.offsetHeight>room);
        for(const el of tall){
          const px=Math.max(12,Math.floor((room-8)/Math.ceil((el.offsetHeight-8)/lineHeight)/1.35));
          el.dataset.fit='';el.style.fontSize=Math.min(font,px)+'px';el.style.lineHeight='1.35';
        }
      }
    }
    function align(index,fraction=0,animate=false,offset=0){
      state.index=limit(index,0,rows.length-1);
      state.fraction=fraction;
      const row=rows[state.index],el=textEl.children[state.index];
      if(active!==el){
        if(active)active.removeAttribute('aria-current');
        active=el;active.setAttribute('aria-current','true');
        $k('Go').firstElementChild.textContent='Hội '+(row.group+1)+'/'+book.sections.length+' · Câu '+(state.index+1)+'/'+rows.length;
        view.style.setProperty('--band',row.h+'px');
      }
      textEl.style.transition=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?
        'transform '+Math.min(260,Math.round(230/rate))+'ms ease-out':'none';
      textEl.style.transform='translateY('+(focusY-row.top-row.h/2+offset)+'px)';
      $k('Fill').style.width=100*(state.index+1)/rows.length+'%';
      drawTime();
    }
    function seek(index){
      stop();state.done=false;align(index);playLabel();save();
    }
    function setRate(n){
      rate=limit(Math.round(n*10),5,25)/10;
      store();speedUI();drawTime();
    }
    function rateUI(){
      $k('Rate').value=rate;
      const label=rate.toFixed(1).replace('.',',')+'×';
      $k('Level').textContent=label;
      $k('Rate').setAttribute('aria-valuetext',label);
      $k('Slow').disabled=rate<=.5;$k('Fast').disabled=rate>=2.5;
      $k('Rate').style.setProperty('--rate',50*(rate-.5)+'%');
    }
    function cancel(){
      if(!deadline)return;
      deadline=0;cancelAnimationFrame(anim);$k('Countdown').hidden=true;
    }
    function count(t){
      if(!deadline)return;
      const n=Math.ceil((deadline-t)/1000);
      if(n>0){
        $k('Countdown').textContent=n;
        anim=requestAnimationFrame(count);return;
      }
      const at=deadline;
      cancel();ready=true;begin(at);
    }
    function prepare(){
      if(ready)return false;
      deadline=performance.now()+3000;
      $k('Countdown').hidden=false;playLabel();count(performance.now());return true;
    }
    function step(dt){
      const i=state.index,d=lines[i].ms;
      const elapsed=state.fraction*d+dt*rate;
      if(elapsed+1e-7<d){state.fraction=elapsed/d;return;}
      if(i===lines.length-1){
        state.fraction=1;state.done=true;ready=false;stop();return;
      }
      align(i+1,limit((elapsed-d)/lines[i+1].ms,0,.99),true);
    }
    function down(e){
      if(e.isPrimary===false||e.button!==0)return;
      drag={id:e.pointerId,y:e.clientY,x:e.clientX,first:state.index,moved:false};
      try{view.setPointerCapture(e.pointerId)}catch(_){}
    }
    const center=i=>rows[i].top+rows[i].h/2;
    function move(e){
      if(!drag||drag.id!==e.pointerId)return;
      const dy=drag.y-e.clientY;
      if(!drag.moved){
        if(Math.abs(dy)<8)return;
        drag.moved=true;stop();state.done=false;playLabel();
      }
      const y=limit(center(drag.first)+dy,center(0),center(rows.length-1));
      let i=firstAt(y);
      align(i,0,false,center(i)-y);
    }
    function up(e,cancelled=false){
      if(!drag||drag.id!==e.pointerId)return;
      move(e);
      const {moved,x}=drag;drag=null;
      if(moved){align(state.index,0,true);save();}
      else if(!cancelled&&Math.abs(e.clientX-x)<12)toggle();
    }
    function wheel(e){
      e.preventDefault();
      if(e.deltaY)seek(state.index+Math.sign(e.deltaY)*limit(Math.round(Math.abs(e.deltaY)/65),1,5));
    }
    return {enabled,available,init,fitView,align,remaining,rateUI,setRate,seek,prepare,cancel,step,down,move,up,wheel,
      reset(){ready=false;},waiting:()=>!!deadline,get rate(){return rate},get font(){return font},
      resize(value){font=value;store();}};
  })();
