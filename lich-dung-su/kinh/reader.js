const chant = (() => {
  "use strict";
  const books=/*BOOKS*/;
  const $k=id=>document.getElementById("kr"+id);
  const findBook=id=>[bow,baoSam,...books].find(b=>b.id===id);
  const fmt=t=>[Math.floor(t/3600),Math.floor(t/60)%60,Math.floor(t)%60].map(n=>String(n).padStart(2,"0")).join(":");
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const svg=path=>'<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">'+path+'</svg>';
  const left=svg('<path d="m14.5 5-7 7 7 7"/>'),right=svg('<path d="m9.5 5 7 7-7 7"/>'),
    play=svg('<path fill="currentColor" stroke="none" d="M6 3.5a1 1 0 0 1 1.55-.85l12 8.5a1 1 0 0 1 0 1.7l-12 8.5A1 1 0 0 1 6 20.5Z"/>'),
    pauseIcon=svg('<path stroke-width="5" d="M8 5v14M16 5v14"/>'),
    scrollIcon=svg('<path d="M4 5h8M4 10h8M4 15h5M18 5v14m-4-4 4 4 4-4"/>'),
    pagesIcon=svg('<path d="M12 6C10 4 5 4 2 4.7v14C5 18 9 18 12 20c3-2 7-2 10-1.3v-14C19 4 14 4 12 6Zm0 0v14"/>'),
    lotus=svg('<path d="M12 19C5 12 11 5 12 3c1 2 7 9 0 16Zm0 0C5 19 2 14 2 8q5 1 7 5m3 6c7 0 10-5 10-11q-5 1-7 5M3 18q9 7 18 0"/>'),
    beads=svg('<circle cx="12" cy="11" r="8" stroke-width="3.3" stroke-dasharray="0.25 4.775"/><path d="M12 19v3m-2 0 2-3 2 3"/>'),
    minus=svg('<path d="M5 12h14"/>'),plus=svg('<path d="M5 12h14M12 5v14"/>'),
    gear=svg('<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.3"/><circle cx="15" cy="17" r="2.3"/>');
  const key="lds.ke.v1", cache={};
  function read(k){try{return JSON.parse(localStorage.getItem(key+k))||cache[k]||{};}catch(_){return cache[k]||{}}}
  function write(k,obj){cache[k]=obj;try{localStorage.setItem(key+k,JSON.stringify(obj))}catch(_){}}
  const limit=(v,l,h)=>Math.max(l,Math.min(h,v));
  const total=b=>b.sections.reduce((n,g)=>n+g.lines.length,0);
  function load(b){
    let o=read(b.id);
    return {time:o.perRound===true?Math.max(0,Number(o.time)||0):0,count:Math.max(0,Math.floor(+o.count||0)),
      index:limit(Math.floor(+o.index||0),0,total(b)-1),fraction:limit(+o.fraction||0,0,.999),done:!!o.done};
  }
  const pref=read('prefs');
  const minFont=15, maxFont=30, scrollMultiplier=1.5;
  let size=limit(Math.round(+pref.size||23),minFont,maxFont), speed=limit(+pref.speed||4,1,10), paged=!!pref.paged;
  const savePrefs=()=>write("prefs",{size,speed,paged:verse.available()?!!read('prefs').paged:paged});
  const fontSize=()=>verse.enabled()?verse.font:size;
  const sizestr=()=>fontSize()+' px';
  const meta=b=>b.unit?(b.id==='phap-cu'?'26 phẩm · 423 bài kệ':b.id==='duoc-su'?'12 đại nguyện · 17 phần':b.sections.length+' '+b.unit):b.sections.length>1?b.sections.length+' hội · '+total(b)+' câu':(b.type==='Thần chú'?total(b)+' câu · Hán Việt':b.id==='tam-kinh'?'Hán Việt':'Diễn nghĩa tiếng Việt');
  function library(){
    const cards=books.map((b,n)=>{
      const o=load(b),seen=o.index>0||o.time>0||o.count>0;
      const desc=seen?(o.index?'Đọc tiếp từ '+(b.id==='phap-cu'?'kệ ':b.type==='Thần chú'?'câu ':'dòng ')+(o.index+1):o.time?'Đang tụng · '+fmt(o.time/1000):'Đã tụng')+' · '+o.count+' biến':meta(b);
      return '<button data-chant="'+b.id+'" class="krCard"><i>'+[lotus,beads,pagesIcon,lotus,pagesIcon,beads][n%6]+'</i><span><strong>'+esc(b.title)+'</strong><small>'+desc+'</small></span>'+right+'</button>';
    });
    cards.splice(1,0,bow.card(),baoSam.card());
    return '<div class="krLib"><div class="krCover"><div><div class="krEyebrow">'+lotus+' TỦ KINH</div><h1>Kinh Phật</h1><p>Chọn bài để bắt đầu tụng</p></div></div><div class="krTitle"><h2>Kinh và chú</h2><span>'+cards.length+' bài</span></div><div class="krBooks">'+cards.join('')+'</div></div>';
  }
  let book=null,state,rows,starts,lines,view,textEl,pagesList=[],cursor=0,lineHeight=0;
  let startTime=null,anim=0,lastFrame=0,phase=0,tail=0,savedAt=0,fitId=0,lock=null;
  let backEl=null,sheetFrom=null,swipe=null;
  const elapsed=()=>state.time+(startTime===null?0:performance.now()-startTime);
  const button=(id,txt,label,cls='')=>'<button type="button" id="kr'+id+'" class="'+cls+'" aria-label="'+label+'" title="'+label+'">'+txt+'</button>';
  /*BOWS*/
  /*LISTEN*/
  /*VERSE*/
  // Personal dedications are kept separate from the text and line counts of each reading.
  const intentions={
    'phap-cu':[
      'Cúi xin Đức Phật từ bi gia hộ cho con biết lắng lòng khi đọc từng bài kệ, thấy rõ những điều lành nên làm và những điều bất thiện cần tránh.',
      'Nguyện cho con biết giữ gìn tâm ý, nói lời chân thật và đem lời Phật dạy thực hành trong cuộc sống hằng ngày.'
    ],
    'kinh-lang-nghiem':[
      'Cúi xin mười phương chư Phật, chư Đại Bồ-tát từ bi gia hộ cho con lắng lòng nghe pháp, nhận rõ những vọng tưởng khởi lên trong tâm.',
      'Nguyện cho con giữ gìn giới hạnh, siêng tu định tuệ, từng bước thấu hiểu và thực hành lời Phật dạy.'
    ],
    'duoc-su':[
      'Cúi xin Đức Dược Sư Lưu Ly Quang Vương Phật từ bi gia hộ cho con cùng gia đình được thân tâm an lạc, đầy đủ duyên lành để tu tập.',
      'Nguyện đem công đức tụng kinh này hồi hướng đến những người đang đau bệnh. Nguyện cho con biết lắng nghe, chăm sóc và giúp người vơi bớt khổ đau.'
    ],
    'dia-tang':[
      'Cúi xin Đức Địa Tạng Vương Bồ-tát từ bi gia hộ cho con luôn ghi nhớ công ơn sinh thành dưỡng dục, hết lòng hiếu kính và phụng dưỡng cha mẹ.',
      'Nguyện đem công đức tụng kinh này hồi hướng đến ông bà, cha mẹ hiện đời và nhiều đời, cùng tất cả chúng sinh, nguyện đều được lìa khổ, an vui.'
    ],
    'lang-nghiem':[
      'Cúi xin mười phương chư Phật, chư Đại Bồ-tát từ bi gia hộ cho con giữ vững chánh niệm, tâm được an định, trí tuệ sáng suốt.',
      'Nguyện mỗi khi vọng niệm khởi lên, con biết quay về với câu chú, giữ gìn giới hạnh và bền lòng tu tập.'
    ],
    'dai-bi':[
      'Cúi xin Đức Quán Thế Âm Bồ-tát từ bi gia hộ cho con biết lắng nghe nỗi khổ của người, biết nói lời dịu dàng và sẵn lòng giúp đỡ.',
      'Nguyện đem công đức trì chú này hồi hướng đến tất cả chúng sinh, cầu cho muôn loài được lìa khổ, an vui.'
    ],
    'tam-kinh':[
      'Cúi xin mười phương chư Phật, chư Đại Bồ-tát từ bi gia hộ cho con từng bước thấu hiểu lời kinh, soi sáng thân tâm bằng trí tuệ Bát Nhã.',
      'Nguyện cho con biết buông dần chấp trước, vượt qua sợ hãi và giữ lòng từ bi trước những đổi thay của cuộc đời.'
    ],
    'tu-bi':[
      'Nguyện cho tất cả chúng sinh, dù mạnh hay yếu, ở gần hay xa, đều được bình an, không còn sợ hãi.',
      'Nguyện cho con nuôi dưỡng lòng từ trong từng ý nghĩ, lời nói và việc làm. Khi có người làm con phiền lòng, nguyện con biết cảm thông, không nuôi oán giận.'
    ],
    'phuoc-duc':[
      'Nguyện cho con biết hiếu kính cha mẹ, chăm lo gia đình, gần gũi bạn lành, siêng năng học hỏi và sống ngay thẳng.',
      'Nguyện cho con luôn biết ơn những người đã nâng đỡ con. Mỗi ngày, nguyện con làm điều lành và sẻ chia với người gặp khó khăn.'
    ],
    'vang-sanh':[
      'Cúi xin Đức Phật A Di Đà từ bi gia hộ cho con một lòng niệm Phật. Nguyện khi lâm chung, con được vãng sanh về cõi Tây Phương Cực Lạc.',
      'Nguyện đem công đức trì chú này hồi hướng đến ông bà, cha mẹ nhiều đời và tất cả chúng sinh, đồng được vãng sanh Tịnh Độ.'
    ]
  };
  const praying=()=>!!$k('Pledge')&&!$k('Pledge').hidden;
  function showPrayer(){
    const heading=$k('Heading'),intro=$k('Pledge');
    heading.className='hdHead';
    intro.prepend(heading);
    $k('Reader').hidden=true;
    intro.hidden=false;
    const el=id=>document.getElementById('hd'+id);
    el('Opening').hidden=false;
    el('Paper').scrollTop=0;
    const resume=state.index>0||state.fraction>0;
    const label=state.done&&!paged?'Xong 1 biến':resume?'Tiếp tục tụng':'Bắt đầu tụng';
    el('Begin').innerHTML=play+'<span>'+label+'</span>';
    el('Begin').onclick=()=>enterReading(true);
    el('ViewNames').onclick=()=>enterReading(false);
    el('VowTitle').focus({preventScroll:true});
  }
  function enterReading(start){
    if(!praying()||!$k('Mask').hidden)return;
    clearPrayerNames();
    const heading=$k('Heading');
    heading.className='krTop';
    $k('Countdown').before(heading);
    $k('Pledge').hidden=true;
    $k('Reader').hidden=false;
    fit();
    $k('Play').focus({preventScroll:true});
    if(start)toggle();
  }
  function markup(){
    const lang=verse.available();
    const modes=lang?'<div class="krSelect"><select id="krMode" aria-label="Chế độ đọc"><option value="verse">Trôi theo câu</option><option value="flow">Tự cuộn</option><option value="pages">Lật trang</option></select></div>':
      '<div class="krSegment">'+button('Auto',scrollIcon+'Tự cuộn','Tự cuộn')+button('Page',pagesIcon+'Lật trang','Lật trang')+'</div>';
    const verb=book.type==='Thần chú'?'trì':'tụng';
    return '<section class="hdPage hdPraying" id="krPledge" hidden>'+
      prayerMarkup(verb,book.title,intentions[book.id],'Xem bài tụng')+'</section>'+
      '<section id="krReader" class="krRead'+(lang?' krLang':book.unit?' krLong':'')+'" aria-label="Tụng kinh"><div class="krArt"><div class="krPortrait" role="img" aria-label="Đức Phật Thích Ca ngồi trên đài sen"></div>'+
      '<div id="krHeading" class="krTop">'+button('Back',left,'Về danh sách kinh')+'<h2>'+esc(book.title)+'</h2>'+button('Listen',speaker,'Nghe đọc')+button('Gear',gear,'Cài đặt tụng kinh')+'</div><div id="krCountdown" role="status" hidden></div></div>'+
      '<div class="krPaper"><div class="krModes">'+button("Go",'<span></span><b>⌄</b>',"Chọn vị trí đọc")+
      modes+button('Self','Tự tụng','Tắt giọng đọc')+'</div>'+
      '<div class="krTrack"><div id="krFill"></div></div>'+
      '<div id="krView" tabindex="0" aria-label="Nội dung bài tụng"><div id="krText"></div></div>'+
      '<div class="krBar" id="krSpeed"><label for="krRate">Tốc độ</label>'+button('Slow',minus,'Cuộn chậm hơn')+'<input id="krRate" aria-label="Tốc độ cuộn" type="range" min="1" max="10" step="1" value="'+speed+'">'+button('Fast',plus,'Cuộn nhanh hơn')+'<output id="krLevel" for="krRate"></output></div>'+
      '<div class="krBar" id="krSteps">'+button('Prev',left+'Trước','Trang trước')+'<span id="krNum"></span>'+button('Next','Tiếp'+right,'Trang sau')+'</div>'+
      '<div class="krBar" id="krVoiceBar">'+button('Earlier',left,'Dòng trước')+button('VoiceSettings','Giọng đọc','Chọn giọng và tốc độ đọc')+button('Later',right,'Dòng sau')+'</div>'+
      '<div class="krBottom"><div class="krClock"><span id="krClockLabel">Thời gian tụng</span><strong id="krTimer"></strong><small id="krRemaining" hidden></small></div>'+
      button('Play','', 'Bắt đầu')+button('Count','<span>Số biến</span><strong><b id="krTotal"></b>'+plus+'</strong>','Ghi nhận thêm một biến')+'</div></div></section>'+
      '<div id="krMask" hidden><div id="krSheet" role="dialog" aria-modal="true" aria-labelledby="krCaption"><div class="krSheetHead"><h3 id="krCaption"></h3>'+button('Dismiss','×','Đóng bảng')+'</div><div id="krOptions"></div></div></div>';
  }
  function drawTime(){
    const val=fmt(elapsed()/1000);
    const left=$k('Remaining'),show=verse.enabled();
    if(left.hidden===show)left.hidden=!show;
    if(show){
      const rest='Còn '+fmt(verse.remaining()).replace(/^00:/,'');
      if(left.textContent!==rest)left.textContent=rest;
    }
    if($k("Timer").textContent!==val)$k("Timer").textContent=val;
    if($k("Total").textContent!==String(state.count))$k("Total").textContent=state.count;
  }
  function save(){
    if(!book||book?.isBow||praying())return;
    write(book.id,{...state,perRound:true,time:elapsed(),reader:listening?'audio':verse.enabled()?'verse':paged?'pages':'flow'});
  }
  function awake(flag){
    if(typeof CalendarData.chanting==="function")CalendarData.chanting(flag);
    else if(!flag){if(lock){lock.release().catch(()=>{});lock=null}}
    else if(navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{if(startTime===null)l.release().catch(()=>{});else lock=l}).catch(()=>{});
  }
  function playLabel(){
    const running=startTime!==null||verse.waiting();
    const done=state.done&&!paged;
    const label=running?'Tạm dừng':done?'Xong 1 biến':listening?'Nghe tiếp':state.time>0?'Tiếp tục':'Bắt đầu';
    if(verse.enabled())view.classList.toggle('krHint',!running&&!done&&!state.index&&state.time===0);
    $k("Play").innerHTML=(running?pauseIcon:done?'':play)+'<span>'+label+'</span>';
    $k('Play').setAttribute('aria-label',label);$k('Play').title=label;
  }
  function stop(){
    if(book?.isBow){book.pause();return;}
    if(!book||praying())return;
    verse.cancel();
    if(listening)endSpeech();
    if(startTime!==null){
      state.time=elapsed();startTime=null;cancelAnimationFrame(anim);awake(false);
    }
    drawTime();playLabel();save();
  }
  function tick(t){
    if(!book||startTime===null)return;
    const dt=Math.max(0,Math.min(verse.enabled()?500:150,t-lastFrame));lastFrame=t;
    if(verse.enabled()){
      verse.step(dt);
      if(startTime===null)return;
    }else if(!paged){
      const end=view.scrollHeight-view.clientHeight;
      // Fractional accumulator prevents slow speeds from stalling on integer scrollTop.
      const pps=lineHeight*speed*scrollMultiplier/16;
      if(phase<end){
        phase=Math.min(end,phase+pps*dt/1000);view.scrollTop=phase;position();
      }else{
        tail+=dt;
        if(tail>=1000*Math.min(view.clientHeight,textEl.offsetHeight)/pps) {
          state.done=true;stop();return;
        }
      }
    }
    if(t-savedAt>3000){save();savedAt=t;}
    drawTime();anim=requestAnimationFrame(tick);
  }
  function toggle(){
    if(praying())return;
    if(startTime!==null||verse.waiting()){stop();return;}
    if(!paged && state.done){confirmCount();return;}
    if(listening){beginSpeech();return;}
    if(verse.enabled()&&verse.prepare())return;
    begin(performance.now());
  }
  function begin(at){
    phase=view.scrollTop;startTime=lastFrame=at;awake(true);
    playLabel();anim=requestAnimationFrame(tick);
  }
  const firstAt=top=>{
    let lo=0,hi=rows.length;
    while(lo+1<hi){let mid=(lo+hi)>>1;if(rows[mid].top<=top+.3)lo=mid;else hi=mid;}
    return lo;
  };
  function position(){
    if(!rows || !rows.length)return;
    const y=paged?pagesList[cursor]:view.scrollTop;
    state.index=firstAt(y);
    const item=rows[state.index];
    if(verse.available()&&!paged)markLine(state.index);
    state.fraction=limit((y-item.top)/item.h,0,.999);
    const g=book.sections[item.group];
    const label=book.sections.length>1?g.title:(book.type==='Thần chú'?'Câu ':'Dòng ')+(state.index+1)+'/'+rows.length;
    const title=$k('Go').firstElementChild;
    if(title.textContent!==label) title.textContent=label;
    $k('Fill').style.width=(100*Math.min(1,(y+view.clientHeight)/Math.max(1,textEl.offsetHeight)))+'%';
  }
  function pageAt(y){
    let i=0;
    while(i+1<pagesList.length && pagesList[i+1]<=y+.2)i++;
    return i;
  }
  function turn(i){
    if(i<0||i>=pagesList.length)return;
    cursor=i;
    const top=pagesList[i], bottom=pagesList[i+1]||textEl.offsetHeight;
    view.scrollTop=0;
    textEl.style.transform='translateY(-'+top+'px)';
    textEl.style.clipPath='inset('+top+'px 0 '+Math.max(0,textEl.offsetHeight-bottom)+'px 0)';
    $k("Prev").disabled=i===0;
    const last=i===pagesList.length-1;
    $k("Next").innerHTML=last?'Xong 1 biến':'Tiếp'+right;
    $k("Next").setAttribute('aria-label',last?'Xong 1 biến':'Trang sau');
    $k('Next').title=$k("Next").getAttribute('aria-label');
    $k("Num").textContent='Trang '+(i+1)+' / '+pagesList.length;
    position();save();
  }
  function locate(i,portion=0){
    if(listening){focusSpeech(i);save();return;}
    if(verse.enabled()){verse.align(i,portion);save();return;}
    const r=rows[limit(i,0,rows.length-1)];
    const y=r.top+portion*r.h;
    tail=0;
    if(paged)turn(pageAt(y));
    else{view.scrollTop=y;phase=view.scrollTop;position();save();}
  }
  function fit(){
    if(!book||book?.isBow||praying())return;
    const idx=state.index,portion=state.fraction;
    if(!verse.available()){
      $k("Auto").setAttribute("aria-pressed",String(!paged));
      $k("Page").setAttribute("aria-pressed",String(paged));
    }
    $k("Steps").hidden=!paged||listening;$k("Speed").hidden=paged||listening;
    $k('Listen').setAttribute('aria-pressed',String(listening));
    $k('Reader').classList.toggle('krSpeaking',listening);
    const follow=listening||verse.available()&&!verse.enabled()&&!paged;
    markLine(-1);view.classList.toggle('krReadingBand',follow);
    if(!verse.available())$k('ClockLabel').textContent='Thời gian tụng';
    view.classList.toggle("isPages",paged);
    textEl.style.transform="none";textEl.style.clipPath="none";
    textEl.style.fontSize=fontSize()+"px";
    lineHeight=Math.round(fontSize()*1.57);
    textEl.style.lineHeight=lineHeight+'px';
    drawTime(); // Size the clock before measuring the focus band.
    verse.fitView();
    const height=view.clientHeight;
    if(!height)return;
    const pad=follow?Math.max(0,Math.round(height*.4-lineHeight/2)):0;
    textEl.style.paddingTop=pad+'px';
    textEl.style.paddingBottom=follow?Math.max(0,height-pad-lineHeight)+'px':'';
    rows=Array.from(textEl.children,(el,i)=>({top:el.offsetTop-pad,h:el.offsetHeight,group:lines[i].group}));
    if(listening){focusSpeech(idx);return;}
    if(verse.enabled()){locate(idx,portion);playLabel();return;}
    // Keep a verse on one page whenever possible. Split exceptionally long verses at line boundaries.
    pagesList=[0];
    const fitH=Math.max(lineHeight,Math.floor((height-1)/lineHeight)*lineHeight);
    let top=0;
    for(let i=0;i<rows.length;i++){
      const r=rows[i];
      if((starts.includes(i)||r.top+r.h-top>fitH)&&r.top>top){top=r.top;pagesList.push(top);}
      while(r.top+r.h-top>fitH){top+=fitH;pagesList.push(top);}
    }
    locate(idx,portion);
    phase=view.scrollTop;playLabel();drawTime();
  }
  function speedUI(){
    if(verse.enabled()){verse.rateUI();return;}
    $k('Rate').removeAttribute('aria-valuetext');
    $k('Rate').value=speed;$k("Level").textContent=speed+'/10';
    $k('Slow').disabled=speed===1;$k('Fast').disabled=speed===10;
    $k('Rate').style.setProperty('--rate',100*(speed-1)/9+'%');
  }
  function speedTo(n){speed=limit(+n,1,10);speedUI();savePrefs();}
  function mode(v){
    if(paged===v)return;
    stop();state.done=false;paged=v;tail=0;fit();savePrefs();
  }
  function closeSheet(){
    if(book?.isBow)book.endMeasure();
    $k("Mask").hidden=true;$k("Options").replaceChildren();
    if(sheetFrom && sheetFrom.isConnected)sheetFrom.focus({preventScroll:true});
  }
  function sheet(title,html){
    stop();if($k("Mask").hidden)sheetFrom=document.activeElement;
    $k("Caption").textContent=title;$k("Options").innerHTML=html;$k("Mask").hidden=false;
    $k("Sheet").scrollTop=0;$k("Dismiss").focus({preventScroll:true});
  }
  function confirmCount(){
    stop();
    sheet("Ghi nhận một biến?",'<p>Thời gian tụng lần này <b>'+fmt(state.time/1000)+'</b></p><p>Chọn Hoàn thành để ghi nhận biến thứ <b>'+(state.count+1)+'</b>. Bài sẽ trở về đầu và đồng hồ về 00:00:00.</p>'+button('Complete','Hoàn thành','Hoàn thành','krPrimary')+button('Cancel','Chưa xong','Chưa xong','krSecondary'));
    $k('Complete').onclick=finish;$k('Cancel').onclick=closeSheet;
  }
  function finish(){
    stop();if(!$k('Mask').hidden)closeSheet();
    state.count++;beginNewRound();tell('Đã tụng '+state.count+' biến');
  }
  function beginNewRound(){
    verse.reset();state.time=0;state.done=false;tail=0;
    locate(0);drawTime();playLabel();save();
  }
  function choose(){
    const word=book.id==='phap-cu'?'Kệ':book.type==='Thần chú'?'Câu':'Dòng';
    const hub=book.sections.length<2?'':book.sections.map((g,i)=>'<button class="krJump" data-section="'+i+'">'+esc(g.title)+'<small>'+word+' '+(starts[i]+1)+' – '+(starts[i]+g.lines.length)+'</small>'+right+'</button>').join("");
    sheet("Chọn vị trí đọc",hub+'<label class="krGoto">'+word+' (1 – '+lines.length+')<input id="krWhich" type="number" inputmode="numeric" min="1" max="'+lines.length+'" value="'+(state.index+1)+'"></label>'+button("Jump","Đi đến","Đi đến","krPrimary")+button('Beginning','Về đầu bài','Về đầu bài','krSecondary'));
    const go=i=>{closeSheet();state.done=false;locate(i);playLabel();};
    $k('Options').querySelectorAll('[data-section]').forEach((el,i)=>el.onclick=()=>go(starts[i]));
    $k('Beginning').onclick=()=>go(0);
    $k("Jump").onclick=()=>{const n=$k('Which').valueAsNumber;if(Number.isInteger(n)&&n>=1&&n<=lines.length)go(n-1);else{$k('Which').setCustomValidity('Nhập số từ 1 đến '+lines.length);$k('Which').reportValidity();}};
    $k('Which').oninput=()=>{ $k('Which').setCustomValidity('') };
    $k('Which').onkeydown=e=>{if(e.key==='Enter')$k('Jump').click()};
  }
  function settings(){
    const intro=verse.enabled()?'Câu đang tụng nằm trong dải vàng. Chạm vào chữ để bắt đầu, tạm dừng hoặc tiếp tục. Vuốt dọc để tìm câu rồi chạm để đọc tiếp. Khi bắt đầu, máy đếm ngược 3 giây. Ở tốc độ 1×, câu 1–5 tiếng có 1,5 giây, 6–9 tiếng có 2,5 giây và từ 10 tiếng có 4 giây. Thời gian tụng lần này là '+fmt(elapsed()/1000)+'.':paged?'Bấm Bắt đầu để tính giờ. Vuốt ngang hoặc bấm Trước và Tiếp để lật trang.':'Bấm Bắt đầu để chạy đồng hồ và tự cuộn. Chạm vào chữ để tạm dừng. Kéo thanh tốc độ để điều chỉnh.';
    sheet('Cài đặt tụng kinh',button('VoiceOpen',speaker+'Nghe đọc · '+describeRate(),'Giọng đọc và tốc độ','krSecondary')+'<div class="krFont"><b>Cỡ chữ</b>'+button('Down','A−','Giảm cỡ chữ')+'<span id="krSize" aria-live="polite">'+sizestr()+'</span>'+button('Up','A+','Tăng cỡ chữ')+'</div><p>Cỡ chữ từ '+minFont+' đến '+maxFont+' px. '+intro+' Đọc hết bài, chọn <b>Xong 1 biến</b> hoặc dấu <b>+</b>, rồi bấm <b>Hoàn thành</b>.</p><p>Số biến, thời gian và vị trí đọc được lưu riêng cho từng bài trên thiết bị này. Tạm dừng rồi tiếp tục sẽ giữ thời gian. Chọn “Đọc từ đầu bài” để tính giờ lại và giữ số biến đã tụng.</p><details><summary>Bản đọc và nguồn tham khảo</summary><p>'+esc(book.note)+'</p><a href="'+esc(book.url)+'" rel="noopener noreferrer">'+esc(book.ref)+' ↗</a></details>'+
      (praying()?'':button('Pray','Đọc lời phát nguyện','Đọc lời phát nguyện','krSecondary')+
      button('Home','Đọc từ đầu bài','Đọc từ đầu bài','krSecondary')+button('Clear','Xóa số biến và tiến độ','Xóa số biến và tiến độ','krSecondary')));
    const adjust=n=>{
      const value=limit(fontSize()+n,minFont,maxFont);
      if(n){
        if(verse.enabled())verse.resize(value);else{size=value;savePrefs();}
        fit();
      }
      $k("Size").textContent=sizestr();$k('Down').disabled=value<=minFont;$k('Up').disabled=value>=maxFont;
    };
    $k('VoiceOpen').onclick=()=>{closeSheet();soundOptions();};
    adjust(0);$k('Down').onclick=()=>adjust(-1);$k('Up').onclick=()=>adjust(1);
    if(praying())return;
    $k('Pray').onclick=()=>{closeSheet();showPrayer();};
    $k('Home').onclick=()=>{closeSheet();beginNewRound();};
    $k('Clear').onclick=()=>{
      sheet("Xóa số biến và tiến độ?",'<p>Đưa thời gian, số biến và vị trí đọc của <b>'+esc(book.title)+'</b> về ban đầu. Các bài khác được giữ nguyên.</p>'+button('Reset','Đặt lại','Đặt lại','krPrimary')+button('No','Hủy','Hủy','krSecondary'));
      $k('No').onclick=closeSheet;
      $k('Reset').onclick=()=>{closeSheet();verse.reset();state={count:0,time:0,index:0,fraction:0,done:false};fit();save();};
    };
  }
  function open(b){
    if(book)hide();
    listening=false;focusRow=null;book=b;state=b.isBow?null:load(b);tail=0;
    backEl=document.querySelector('[data-chant="'+book.id+'"]');
    const panel=document.createElement("div");panel.id="krRoot";panel.setAttribute('role','dialog');
    panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',book.title);panel.innerHTML=b.isBow?b.markup():markup();
    document.body.append(panel);document.body.classList.add('chanting');
    document.querySelector('.shell').setAttribute('inert','');
    if(b.isBow){b.open();return;}
    view=$k("View");textEl=$k("Text");
    $k('Listen').onclick=$k('VoiceSettings').onclick=soundOptions;
    $k('Self').onclick=manualRead;
    $k('Earlier').onclick=()=>jumpSpeech(state.index-1);
    $k('Later').onclick=()=>jumpSpeech(state.index+1);
    lines=[];starts=[];rows=[];
    book.sections.forEach((sec,i)=>{
      starts.push(lines.length);sec.lines.forEach(v=>lines.push({group:i,text:v}));
    });
    textEl.innerHTML=lines.map((l,i)=>'<div class="krLine'+(starts.includes(i)?' krFirst':'')+'"><em aria-hidden="true">'+(i+1)+'</em><span>'+esc(l.text)+'</span></div>').join("");
    $k('Back').onclick=back;$k('Go').onclick=choose;$k("Gear").onclick=settings;
    $k('Dismiss').onclick=closeSheet;$k('Mask').onclick=e=>{if(e.target===$k('Mask'))closeSheet()};
    const subject={'duoc-su':'Đức Phật Dược Sư','dia-tang':'Địa Tạng Vương Bồ Tát','dai-bi':'Quán Thế Âm Bồ Tát Thiên Thủ Thiên Nhãn'}[book.id];
    if(subject){
      panel.querySelector('.krArt').dataset.portrait=book.id;
      panel.querySelector('.krPortrait').setAttribute('aria-label',subject);
    }
    verse.init();
    if(!verse.available()){$k('Auto').onclick=()=>mode(false);$k('Page').onclick=()=>mode(true);}
    $k('Play').onclick=toggle;$k('Count').onclick=confirmCount;
    $k('Prev').onclick=()=>turn(cursor-1);
    $k('Next').onclick=()=>cursor+1<pagesList.length?turn(cursor+1):confirmCount();
    const adjustSpeed=by=>verse.enabled()?verse.setRate(verse.rate+by/10):speedTo(speed+by);
    $k('Fast').onclick=()=>adjustSpeed(1);$k('Slow').onclick=()=>adjustSpeed(-1);
    $k("Rate").oninput=e=>verse.enabled()?verse.setRate(+e.target.value):speedTo(e.target.value);
    view.onscroll=()=>{
      if(!book||praying()||listening||verse.enabled()||paged||!rows.length||startTime!==null)return;
      if(state.done && view.scrollTop+view.clientHeight<view.scrollHeight-2){state.done=false;playLabel();}
      position();tail=0;
    };
    view.onpointerdown=e=>{
      if(listening)return;
      if(verse.enabled()){verse.down(e);return;}
      if(paged)swipe=[e.clientX,e.clientY];
      else if(startTime!==null)stop();
    };
    view.onclick=e=>{
      if(listening){
        const el=e.target.closest('.krLine');
        if(el)jumpSpeech(Number(el.querySelector('em').textContent)-1,true);
        return;
      }
      if(verse.enabled()&&e.detail===0)toggle();
    };
    view.onpointermove=e=>{if(verse.enabled())verse.move(e);};
    view.onpointerup=e=>{
      if(verse.enabled()){verse.up(e);return;}
      if(!paged||!swipe)return;
      const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];swipe=null;
      if(Math.abs(dx)>36 && Math.abs(dx)>Math.abs(dy)*1.3)turn(cursor+(dx<0?1:-1));
    };
    view.onpointercancel=e=>{swipe=null;if(verse.enabled())verse.up(e,true);};
    view.onwheel=e=>{if(verse.enabled()){verse.wheel(e);return;}if(!paged&&startTime!==null)stop();};
    view.addEventListener('scrollend',()=>{if(book&&!book.isBow&&!paged&&startTime===null)save()});
    if(!verse.available())speedUI();
    showPrayer();
  }
  function hide(){
    if(!book)return;
    stop();cancelAnimationFrame(fitId);
    if(book?.isBow)book.dispose();else clearPrayerNames();
    if(listening){paged=beforeListen;listening=false;}
    focusRow=null;
    if(verse.available())paged=!!read("prefs").paged;
    book=null;swipe=null;rows=[];textEl=null;view=null;
    $k('Root').remove();document.body.classList.remove('chanting');
    document.querySelector('.shell').removeAttribute('inert');
    if(page===4){
      const y=window.scrollY;render();window.scrollTo(0,y);
      const f=document.querySelector('[data-chant="'+backEl?.dataset.chant+'"]');if(f)f.focus({preventScroll:true});
    }
  }
  function addr(id='',push=false){
    try {
      history[push?'pushState':'replaceState']({kr:!!id},'',location.pathname+location.search+(id?'#'+id:''));
    } catch(_){}
  }
  function visit(){
    if(page!==4){page=4;vajra=false;render();topScroll();}
    if(location.hash!=='#kinh-phat')addr('kinh-phat',true);
  }
  function exit(){
    if(book)hide();
    if(location.hash.startsWith('#kinh-phat'))addr();
  }
  function back(){
    if(!book)return false;
    if(!$k("Mask").hidden){closeSheet();return true;}
    hide();
    if(history.state?.kr==='reading')history.back();else addr('kinh-phat');
    return true;
  }
  function handleLocation(){
    let val=location.hash.slice(1).split('/');
    if(val[0]==='kinh-phat'){
      const b=findBook(val[1]);
      if(book&&book!==b)hide();
      if(page!==4){page=4;vajra=false;render();topScroll();}
      if(b&&!book)open(b);
    }else if(page===4){if(book)hide();page=0;render();topScroll();}
  }
  function initialize(){
    document.addEventListener("click",e=>{
      const btn=e.target.closest('[data-chant]');if(!btn||book)return;
      const b=findBook(btn.dataset.chant);if(!b)return;
      try{history.pushState({kr:'reading'},'',location.pathname+location.search+'#kinh-phat/'+b.id)}catch(_){}
      open(b);
    });
    document.addEventListener("keydown",e=>{
      if(!book){if(page===4&&!popup.open&&e.key==='Escape'){exit();page=0;render();topScroll();}return;}
      if(e.key==="Escape"){e.preventDefault();back();return;}
      if(!$k('Mask').hidden){
        if(e.key==='Tab'){
          const items=[...$k('Sheet').querySelectorAll('button:not(:disabled),input,summary,a')].filter(el=>el.offsetHeight);
          if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items[items.length-1].focus()}
          else if(!e.shiftKey&&document.activeElement===items[items.length-1]){e.preventDefault();items[0].focus()}
        }return;
      }
      if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select'))return;
      if(book?.isBow){book.keyboard(e);return;}
      if(praying())return;
      if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle();return;}
      if(['ArrowLeft','PageUp','ArrowRight','PageDown','Home','End','ArrowUp','ArrowDown'].includes(e.key)){
        e.preventDefault();const dir=['ArrowLeft','PageUp','ArrowUp'].includes(e.key)?-1:1;
        if(listening){jumpSpeech(e.key==='Home'?0:e.key==='End'?rows.length-1:state.index+dir);return;}
        if(verse.enabled()){
          const jump=e.key.startsWith('Page')?Math.max(1,Math.floor(view.clientHeight/(lineHeight+8))):1;
          verse.seek(e.key==='Home'?0:e.key==='End'?rows.length-1:state.index+dir*jump);
        }else if(paged)turn(e.key==='Home'?0:e.key==='End'?pagesList.length-1:cursor+dir);
        else{stop();view.scrollTop=e.key==='Home'?0:e.key==='End'?view.scrollHeight:view.scrollTop+dir*(e.key.startsWith('Arrow')?lineHeight:view.clientHeight-lineHeight);}
      }
    },true);
    const refit=()=>{if(book&&!book.isBow){cancelAnimationFrame(fitId);fitId=requestAnimationFrame(fit);}};
    window.addEventListener('resize',refit);
    if(document.fonts)document.fonts.ready.then(refit);
    window.addEventListener("pagehide",stop);
    window.addEventListener('popstate',handleLocation);
    window.addEventListener('hashchange',handleLocation);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
    window.kinhPause=stop;
    handleLocation();
  }
  return {library,visit,back,exit,initialize};
})();
