  // Speech uses only the text of the current reading. Names entered on the prayer page never enter the voice engine.
  const speaker=svg('<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>');
  const voicePrefs=read('giọng-đọc');
  let voiceName=String(voicePrefs.name||''),voiceRate=limit(+voicePrefs.rate||.9,.5,2);
  let listening=false,beforeListen=false,focusRow=null,readingToken=0,narration=null;
  let voiceWatch=0,voiceClock=0,voiceList=[],nativeReady=false;
  const hasBridge=()=>typeof CalendarData.preparePrayerVoice==='function';
  const vietVoices=()=>Array.from(window.speechSynthesis?.getVoices()||[]).filter(v=>/^vi([-_]|$)/i.test(v.lang));
  const voiceKey=v=>v.voiceURI||v.name||'vi';
  const browserVoice=()=>vietVoices().find(v=>voiceKey(v)===voiceName)||vietVoices().find(v=>v.localService!==false);
  function useNativeVoice(){
    if(!nativeReady)CalendarData.preparePrayerVoice();
    if(typeof CalendarData.selectPrayerVoice==='function')CalendarData.selectPrayerVoice(voiceName,voiceRate);
  }
  function describeRate(){return voiceRate.toFixed(1).replace('.',',')+'×';}
  function voicePanel(){
    return '<div class="krVoicePanel"><label for="krSpeakers">Giọng đọc tiếng Việt</label>'+
      '<select id="krSpeakers" aria-label="Chọn giọng đọc"></select>'+
      '<div id="krVoiceInfo" role="status"></div><div class="krVoiceSpeed"><label for="krVoiceRate">Tốc độ đọc</label>'+
      '<output id="krVoiceValue" for="krVoiceRate"></output></div>'+
      '<div class="krScale"><span>0,5×</span><input type="range" id="krVoiceRate" min="0.5" max="2" step="0.1"><span>2×</span></div></div>';
  }
  function updateVoices(){
    const list=$k('Speakers');
    if(!list)return;
    const voices=hasBridge()?voiceList.map(name=>({name,id:name})):vietVoices().map(v=>({name:v.name||'Tiếng Việt',id:voiceKey(v),remote:v.localService===false}));
    const local=voices.some(v=>!v.remote);
    list.replaceChildren(new Option(local?'Tự chọn trên thiết bị':'Chọn giọng tiếng Việt',''));
    for(const v of voices)list.add(new Option(v.name+(v.remote?' · trực tuyến':''),v.id));
    const selected=voices.find(v=>v.id===voiceName);
    list.value=selected?voiceName:'';
    const pending=hasBridge()&&!nativeReady;
    let info=pending?'Đang tìm giọng đọc…':!voices.length?
      (hasBridge()?'Chưa có giọng Việt. Hãy tải dữ liệu tiếng Việt trong cài đặt Chuyển văn bản thành giọng nói của máy rồi mở lại ứng dụng.':'Trình duyệt chưa có giọng Việt. Hãy cài giọng tiếng Việt trên thiết bị hoặc mở bằng trình duyệt có giọng Việt.'):
      selected?.remote?'Giọng trực tuyến dùng Internet. Văn bản bài tụng sẽ được dịch vụ giọng nói xử lý.':
      !selected&&!local?'Chọn một giọng trực tuyến để đọc qua Internet.':voices.length===1?'Thiết bị có một giọng tiếng Việt.':'Ứng dụng dùng giọng Việt có trên thiết bị.';
    $k('VoiceInfo').textContent=info;
    if($k('Hear'))$k('Hear').disabled=!selected&&!local&&!pending;
  }
  function bindVoices(){
    function change(){
      voiceName=$k('Speakers').value;
      voiceRate=limit(+$k('VoiceRate').value,.5,2);
      write('giọng-đọc',{rate:voiceRate,name:voiceName});
      $k('VoiceValue').textContent=describeRate();
      if($k('VoiceSettings'))$k('VoiceSettings').textContent='Giọng đọc · '+describeRate();
    }
    $k('VoiceRate').value=voiceRate;
    $k('VoiceValue').textContent=describeRate();
    $k('VoiceRate').oninput=change;
    $k('Speakers').onchange=()=>{change();updateVoices();};
    if(hasBridge())CalendarData.preparePrayerVoice();
    updateVoices();
  }
  window.kinhVoices=names=>{
    nativeReady=true;voiceList=Array.isArray(names)?names.filter(x=>typeof x==='string'):[];
    updateVoices();
  };
  if(!hasBridge())window.speechSynthesis?.addEventListener?.('voiceschanged',updateVoices);
  function soundOptions(){
    if(!book||book.isBow)return;
    sheet('Nghe đọc',voicePanel()+button('Hear',speaker+(state.index?'Nghe tiếp':'Bắt đầu nghe'),'Nghe bài tụng','krPrimary')+
      (listening?button('Manual','Tự tụng','Tự tụng','krSecondary'):'')+
      '<p>Máy đọc từ dòng đang chọn. Chạm vào một dòng để nghe từ đó. Đọc xong cả bài, hãy xác nhận để ghi một biến.</p>');
    bindVoices();
    $k('Hear').onclick=()=>{
      closeSheet();
      if(praying())enterReading(false);
      if(!listening){beforeListen=paged;paged=false;listening=true;}
      if(state.done){state.done=false;state.index=0;state.time=0;}
      state.fraction=0;
      fit();toggle();
    };
    if($k('Manual'))$k('Manual').onclick=()=>{closeSheet();manualRead();};
  }
  function manualRead(){
    if(!listening)return;
    stop();listening=false;paged=beforeListen;verse.reset();fit();
  }
  function markLine(i){
    const el=textEl.children[i];
    if(focusRow===el)return;
    if(focusRow)focusRow.removeAttribute('aria-current');
    focusRow=el||null;if(el)el.setAttribute('aria-current','true');
  }
  function focusSpeech(i){
    state.index=limit(i,0,rows.length-1);state.fraction=0;
    const row=rows[state.index],sec=book.sections[row.group];
    markLine(state.index);view.scrollTop=row.top;
    $k('Go').firstElementChild.textContent=book.sections.length>1?sec.title:'Dòng '+(state.index+1)+'/'+rows.length;
    $k('Fill').style.width=(100*(state.index+1)/rows.length)+'%';
    $k('Earlier').disabled=!state.index;$k('Later').disabled=state.index===rows.length-1;
    $k('VoiceSettings').textContent='Giọng đọc · '+describeRate();
    $k('ClockLabel').textContent='Thời gian tụng';
    playLabel();drawTime();
  }
  function endSpeech(){
    readingToken=0;clearTimeout(voiceWatch);clearInterval(voiceClock);
    if(narration){narration.onend=narration.onerror=narration.onboundary=null;narration=null;}
    try{if(hasBridge())CalendarData.stopPrayerVoice();else window.speechSynthesis?.cancel();}catch(_){}
    delete window.kinhPrayerResult;delete window.kinhRange;
  }
  function speechFinished(token,ok){
    if(!listening||!token||token!==readingToken||startTime===null||book?.isBow)return;
    readingToken=0;clearTimeout(voiceWatch);
    if(document.hidden){stop();return;}
    if(!ok){stop();soundOptions();$k('VoiceInfo').textContent='Không phát được giọng Việt. Hãy kiểm tra cài đặt giọng đọc hoặc chọn giọng khác.';return;}
    if(state.index===rows.length-1){state.done=true;stop();return;}
    state.index++;readLine();
  }
  function readLine(){
    if(!listening||startTime===null||document.hidden){stop();return;}
    const i=state.index,t=++prayerToken,words=lines[i].text.replace(/\s+/g,' ').trim();
    focusSpeech(i);save();readingToken=t;
    voiceWatch=setTimeout(()=>speechFinished(t,false),Math.max(30000,words.length*320/voiceRate));
    try{
      if(hasBridge()){
        window.kinhPrayerResult=speechFinished;
        window.kinhRange=(token,start)=>{
          if(token===readingToken&&rows[i].h>view.clientHeight*.6&&start>0)
            view.scrollTop=rows[i].top+rows[i].h*start/words.length;
        };
        useNativeVoice();CalendarData.readPrayer(words,t);return;
      }
      const voice=browserVoice();
      if(!voice){speechFinished(t,false);return;}
      const u=narration=new SpeechSynthesisUtterance(words);
      u.voice=voice;u.lang='vi-VN';u.rate=voiceRate;
      u.onboundary=e=>{
        if(readingToken===t&&rows[i].h>view.clientHeight*.6&&e.charIndex>0)
          view.scrollTop=rows[i].top+rows[i].h*e.charIndex/words.length;
      };
      u.onend=()=>speechFinished(t,true);
      u.onerror=()=>speechFinished(t,false);
      window.speechSynthesis.speak(u);
    }catch(_){speechFinished(t,false);}
  }
  function beginSpeech(){
    startTime=performance.now();awake(true);
    voiceClock=setInterval(()=>{if(document.hidden){stop();return;}drawTime();},500);
    readLine();
  }
  function jumpSpeech(i,playNow){
    if(!listening||i<0||i>=rows.length)return;
    const resume=playNow||startTime!==null;stop();state.done=false;
    focusSpeech(i);save();if(resume)beginSpeech();
  }
