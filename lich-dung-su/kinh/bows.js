  // One page per invocation. Scheduled turns or optional on-device face detection.
  function prayerMarkup(action,title,paragraphs,preview){
      return '<section id="hdOpening" aria-labelledby="hdVowTitle" hidden>'+
        '<div id="hdPaper" tabindex="0" aria-label="Nội dung lời phát nguyện"><div class="hdPrayer">'+
        '<div class="hdLotus" aria-hidden="true">'+lotus+'</div>'+
        '<h1 id="hdVowTitle" tabindex="-1">Lời phát nguyện</h1>'+
        '<p class="hdPraise">Nam-mô A Di Đà Phật</p>'+
        '<div class="hdWho">'+
          '<label>Đệ tử con tên là: <input id="hdLayName" type="text" maxlength="80" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="....." aria-label="Tên của con"></label>'+
          '<label>Pháp danh: <input id="hdDharmaName" type="text" maxlength="80" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="....." aria-label="Pháp danh"></label>'+
        '</div>'+
        '<p>Hôm nay chí thành '+esc(action)+' <strong>'+esc(title)+'</strong>.</p>'+
        '<div class="hdDivider" aria-hidden="true"></div>'+
        paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+
        '</div></div>'+
        '<div class="hdStartBar"><button type="button" id="hdViewNames">'+esc(preview)+'</button>'+
        '<button type="button" id="hdBegin"></button></div></section>';
  }
  function clearPrayerNames(){
    document.getElementById('hdLayName').value='';
    document.getElementById('hdDharmaName').value='';
  }
  let prayerToken=0;
  const source88='<p class="hdSource">Tranh do Phật tử Thành Phương phục chế, đăng trong <a href="https://www.facebook.com/media/set?vanity=thichquangtinh.edu.vn&amp;set=a.4459523694112086" target="_blank" rel="noopener noreferrer">album của Thích Quảng Tịnh ↗</a>. Danh hiệu theo <a href="https://hieugiang.net/HinhPhatGiao/88ViPhat_01.php" target="_blank" rel="noopener noreferrer">Hiếu Giang Ni Tự ↗</a>. Một số danh hiệu có cách phiên âm khác trên tranh. Tranh Dược Sư do người dùng cung cấp. Hai trang cuối không tính thêm lượt.</p>';
  const bow=createBows('hong-danh-35','Hồng Danh Sám Hối 35 Vị Phật',35,/*NAMES*/);
  const baoSam=createBows('hong-danh-88','Hồng Danh Bảo Sám 88 Vị Phật',88,/*BAOSAM*/);
  function createBows(id,title,count,names){
    const full=count===88;
    const standard=names.map((name,i)=>({page:i+1,name,place:'Nam Mô',vow:''}));
    let pages=standard;
    // Each portrait follows its printed Vietnamese title in the new album.
    const portraits=/*PORTRAITS*/;
    const artAt=i=>full?'./bao-sam/'+portraits[i]:
      pages[i].art?'data:image/webp;base64,'+pages[i].art:'';
    const H=k=>document.getElementById("hd"+k);
    const clockIcon=svg('<circle cx="12" cy="13" r="8"/><path d="M12 8v5l3 2M9 2h6M12 2v3"/>');
    const listIcon=svg('<path d="M9 6h11M9 12h11M9 18h11M4 6h.5M4 12h.5M4 18h.5"/>');
    const prefs=id+'.preferences',local=read(prefs);
    const inherited=full?read('hong-danh-35.preferences'):{};
    const pref={...inherited,...local,extras:full?(local.tail121===true?local.extras:true):local.extras};
    const opt={pace:limit(Math.round(+pref.pace||15),5,60),bell:pref.bell!==false,
      voice:!!pref.voice,extras:!!pref.extras,tail121:true};
    const max=()=>opt.extras?pages.length:count;
    const pad=n=>String(n).padStart(2,'0');
    const label=i=>i<count?'Vị '+pad(i+1)+' / '+count:'Phụ lục '+(i-count+1)+' / '+(pages.length-count);
    const span=()=>opt.pace*1000;
    const number=x=>Math.max(0,Math.floor(+x||0));
    const session=()=>{
      const o=read(id);
      const oldEnd=full&&opt.extras&&o.finished&&number(o.idx)<count+1;
      const idx=oldEnd?number(o.idx)+1:limit(number(o.idx),0,max()-1);
      if(oldEnd){o.cued=false;o.used=0;o.finished=false;}
      return {idx,cued:!!o.cued,covered:limit(number(o.covered),0,count),total:number(o.total),time:o.perRound===true?number(o.time):0,
        used:limit(number(o.used),0,span()-1),finished:!!o.finished&&idx===max()-1};
    };
    let s,loop=0,mark=0,prep=0,saveAt=0,measuring=null,meter=0;
    let audio=null,tts=null,voiceError=false,preload=null;
    /*CAMERA*/
    function card(){
      const o=session();
      const hint=o.finished?'Đã hết bài':o.idx||o.used?'Tiếp tục · '+label(o.idx):(camSupport?'Theo khuôn mặt':'Hẹn giờ');
      return '<button class="krCard hdCard" data-chant="'+id+'"><i>'+lotus+'</i><span><strong>'+title+'</strong><small>'+hint+' · '+(o.total?o.total+' lượt':count+' vị')+'</small></span>'+right+'</button>';
    }
    // This page precedes the numbered portraits. It has no timer, speech or camera.
    let opening=false;
    function vowMarkup(){
      const dedication=full?'88 vị Phật (Hồng Danh Bảo Sám)':'35 vị Phật (Hồng Danh Sám Hối)';
      return prayerMarkup('đảnh lễ',dedication,[
        'Cúi xin mười phương chư Phật, chư Đại Bồ-tát từ bi gia hộ cho đệ tử thân tâm an lạc, nghiệp chướng tiêu trừ, tội căn tiêu diệt, phước huệ tăng trưởng.',
        'Nguyện cho con được mạnh khỏe, có đủ duyên lành để tinh tấn tu tập theo lời Phật dạy.'
      ],'Xem danh hiệu');
    }
    function vowPage(){
      opening=true;
      H('Opening').hidden=false;
      H('Opening').parentElement.classList.add('hdPraying');
      H('Paper').scrollTop=0;
      const resume=!s.finished&&(s.idx>0||s.used||s.cued);
      H('Begin').innerHTML=play+'<span>'+(resume?'Tiếp tục lễ':'Bắt đầu lễ')+'</span>';
      H('VowTitle').focus({preventScroll:true});
    }
    function enterRite(start){
      if(!opening||book!==bow||!$k('Mask').hidden)return;
      clearPrayerNames();opening=false;
      H('Opening').hidden=true;
      H('Opening').parentElement.classList.remove('hdPraying');
      H('Play').focus({preventScroll:true});
      if(start){
        if(s.finished)restart();
        toggle();
      }
    }
    function markup(){
      return '<section class="hdPage'+(full?' hdBaoSam':'')+'" aria-label="'+title+'">'+
        '<header class="hdHead">'+button('Back',left,'Về danh sách kinh')+'<h2>'+(full?'Hồng Danh Bảo Sám':'Hồng Danh Sám Hối')+'</h2>'+button('Gear',gear,'Cài đặt lễ lạy')+'</header>'+
        vowMarkup()+
        '<div class="hdBody" id="hdBody"><div class="hdArt"><div class="hdHalo"></div><img id="hdImage" alt="" draggable="false"></div>'+
        '<div class="hdCall"><button id="hdIndex" aria-label="Chọn vị Phật">'+listIcon+'<span id="hdPage"></span></button>'+
        '<div aria-live="polite" aria-atomic="true"><div id="hdPlace"></div><h1 id="hdName"></h1></div>'+
        '<div id="hdCaption"><div class="hdLine">Quy y Ngài</div><div id="hdVow"></div></div></div></div>'+
        '<div class="hdControls"><div class="hdTrack"><div id="hdFill"></div></div>'+
        '<div class="hdInfo"><button id="hdPace" aria-label="Chỉnh thời gian mỗi vị">'+clockIcon+'<span id="hdSeconds"></span><span aria-hidden="true" class="hdCaret"></span></button><b id="hdState" role="status"></b></div>'+
        '<div class="hdActions"><button id="hdPrev" aria-label="Vị trước">'+left+'<span>Trước</span></button>'+
        '<button id="hdPlay"></button><button id="hdNext" aria-label="Vị sau"><span>Tiếp</span>'+right+'</button></div>'+
        '<div class="hdTotals"><span>Thời gian lễ <b id="hdTime"></b></span><span>Đủ '+count+' vị <b id="hdTotal"></b></span></div></div></section>'+
        '<div id="krMask" hidden><div id="krSheet" role="dialog" aria-modal="true" aria-labelledby="krCaption"><div class="krSheetHead"><h3 id="krCaption"></h3>'+button('Dismiss','×','Đóng bảng')+'</div><div id="krOptions"></div></div></div>';
    }
    const isPlaying=()=>startTime!==null;
    function saveProgress(){write(id,{...s,perRound:true});}
    function saveOptions(){write(prefs,{...opt});}
    function put(k,v){if(H(k).textContent!==v)H(k).textContent=v;}
    function update(){
      const seconds=Math.ceil((span()-s.used)/1000);
      let status;
      if(s.finished)status=s.covered===count?'Đã hoàn tất '+count+' vị':'Đã hết bài';
      else if(speaking)status='Đang đọc danh hiệu';
      else if(byFace)status=cues[phase]||cues.LOOK;
      else if(!isPlaying())status=s.used?'Còn '+seconds+' giây':'Tự chuyển trang';
      else if(prep>0)status='Chuẩn bị · '+Math.ceil(prep/1000)+' giây';
      else status=(s.idx===max()-1?'Kết thúc sau ':'Chuyển sau ')+seconds+' giây';
      put('State',status);put('Seconds',byFace?'Khuôn mặt':opt.pace+' giây/vị');
      H('State').dataset.face=byFace?phase:'';
      $k('Root').classList.toggle('cameraMode',byFace);
      put('Time',fmt(s.time/1000));put('Total',s.total+' lượt');
      H('Fill').style.width=(s.finished?100:byFace?100*s.idx/max():prep>0?0:100*s.used/span())+'%';
    }
    function controls(){
      H('Pace').firstElementChild.outerHTML=byFace?cameraIcon:clockIcon;
      H('Pace').setAttribute('aria-label','Chọn hẹn giờ hoặc theo khuôn mặt');
      const text=isPlaying()?'Tạm dừng':s.finished?'Lạy lại':s.used||s.idx?'Tiếp tục':'Bắt đầu';
      H('Play').innerHTML=(isPlaying()?pauseIcon:play)+'<span>'+text+'</span>';
      H('Play').setAttribute('aria-label',text);
      H('Prev').disabled=!s.idx;H('Next').disabled=s.idx>=max()-1;
      update();
    }
    function show(){
      const p=pages[s.idx];
      const img=H('Image'),art=artAt(s.idx);
      img.onerror=()=>{
        if(book!==bow||img.getAttribute('src')!==art)return;
        img.hidden=true;
        img.parentNode.classList.add('commonArt');
        if(full)tell('Chưa tải được ảnh của vị này. Đang dùng hình minh họa chung.');
      };
      img.hidden=!art;
      img.parentNode.classList.toggle('commonArt',!art);
      if(art){img.alt=p.name;img.src=art;}else img.removeAttribute('src');
      put('Page',label(s.idx));put('Place',p.place);put('Name',p.name);put('Vow',p.vow);
      H('Caption').hidden=!p.vow;
      H('Body').scrollTop=0;
      H('Index').parentNode.scrollTop=0;
      H('Index').setAttribute('aria-label',label(s.idx)+' · Chọn vị Phật');
      preload=null;
      if(art&&s.idx+1<max()){preload=new Image();preload.src=artAt(s.idx+1);}
      controls();
    }
    // Decode the bundled recording once, on a user gesture. No network requests.
    const recording='/*BELL*/';
    let decoded=null,loading=null,strike=null,bellRequest=0;
    function prepareBell(){
      if(!opt.bell)return;
      try{
        if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
        if(audio.state==='suspended')audio.resume().catch(()=>{});
        if(!decoded&&!loading){
          const ctx=audio,bytes=Uint8Array.from(atob(recording),c=>c.charCodeAt(0));
          loading=ctx.decodeAudioData(bytes.buffer).then(buffer=>{
            if(ctx===audio)decoded=buffer;
          }).catch(()=>{if(ctx===audio)loading=null;});
        }
      }catch(_){}
    }
    function silence(){
      ++bellRequest;
      if(strike){try{strike.stop()}catch(_){} strike=null;}
      ringUntil=0;
    }
    function bell(){
      if(!opt.bell||!audio)return;
      silence();
      const request=bellRequest;
      const playStrike=()=>{
        if(request!==bellRequest||!audio||!opt.bell||book!==bow||document.hidden)return;
        if(!decoded){ringUntil=0;tell('Không mở được tiếng chuông trên thiết bị này.');return;}
        try{
          const note=audio.createBufferSource();
          note.buffer=decoded;note.connect(audio.destination);
          note.onended=()=>{if(strike===note)strike=null;note.disconnect();};
          note.start();strike=note;
          ringUntil=performance.now()+decoded.duration*1000;
        }catch(_){ringUntil=0;}
      };
      if(!decoded&&loading){
        ringUntil=performance.now()+4200;
        loading.then(playStrike);
      }else playStrike();
    }
    const nativeTTS=()=>typeof CalendarData.preparePrayerVoice==='function';
    let speaking=0,watchdog=0,ringUntil=0,bowWaiting=false;
    function prepareVoice(){
      if(!opt.voice)return;
      try{if(nativeTTS())CalendarData.preparePrayerVoice();else window.speechSynthesis?.getVoices();}catch(_){}
    }
    function stopVoice(){
      // Invalidate first. A cancelled engine may dispatch a completion asynchronously.
      speaking=0;clearTimeout(watchdog);watchdog=0;
      try{
        if(nativeTTS())CalendarData.stopPrayerVoice();
        else if(tts){tts.onerror=tts.onend=null;window.speechSynthesis?.cancel();}
      }catch(_){}
      tts=null;
    }
    function spoken(token,ok){
      if(!token||token!==speaking||book!==bow||!isPlaying())return;
      if(document.hidden){pause();return;}
      clearTimeout(watchdog);watchdog=0;speaking=0;
      if(tts)tts.onend=tts.onerror=null;
      tts=null;
      if(ok){
        s.cued=true;saveProgress();bell();
      }else if(!voiceError){
        voiceError=true;tell('Không đọc được danh hiệu. Thầy có thể tự đọc theo từng trang.');
      }
      update();
    }
    function announce(){
      if(s.cued||!opt.voice||speaking||voiceError)return;
      const token=++prayerToken;
      speaking=token;
      const p=pages[s.idx],words=p.place+(p.place==='Nam Mô'?' ':', ')+p.name+'.';
      // Recover from a missing callback without treating it as completed speech.
      watchdog=setTimeout(()=>{
        if(speaking!==token)return;
        spoken(token,false);
        try{if(nativeTTS())CalendarData.stopPrayerVoice();else window.speechSynthesis?.cancel();}catch(_){}
      },30000);
      try{
        if(nativeTTS()){useNativeVoice();CalendarData.readPrayer(words,token);return;}
        const syn=window.speechSynthesis;
        const voice=browserVoice();
        if(!voice){spoken(token,false);return;}
        tts=new SpeechSynthesisUtterance(words);tts.lang='vi-VN';tts.voice=voice;tts.rate=voiceRate;
        tts.onend=()=>spoken(token,true);
        tts.onerror=()=>spoken(token,false);
        syn.speak(tts);
      }catch(_){spoken(token,false);}
    }
    function halt(){
      bowWaiting=false;stopCamera();clearInterval(loop);loop=0;prep=0;
      if(isPlaying()){startTime=null;awake(false);}
      stopVoice();controls();saveProgress();
    }
    function pause(){
      silence();endMeasure();
      if(isPlaying()){
        const t=performance.now(),dt=byFace||speaking||prep>0?0:Math.max(0,Math.min(t-mark,span()-s.used-1));
        s.used+=dt;s.time+=dt;
      }
      halt();
    }
    function advance(){
      // If a bow finishes during speech, retain one page turn until the bell decays.
      if(byFace&&(speaking||(s.cued&&performance.now()<ringUntil))){bowWaiting=true;return;}
      bowWaiting=false;
      if(!s.cued)bell();
      // Only a full pass through all numbered pages can count.
      if(s.idx===s.covered && s.idx<count){
        s.covered++;
        if(s.covered===count)s.total++;
      }
      s.used=0;
      if(s.idx===max()-1){
        s.finished=true;halt();return;
      }
      s.idx++;s.cued=false;show();saveProgress();announce();
    }
    function tick(){
      if(!isPlaying()||book!==bow)return;
      if(document.hidden){pause();return;}
      const now=performance.now();
      let dt=Math.max(0,now-mark);mark=now;
      if(byFace){
        if(firstReady)s.time+=dt;
        if(bowWaiting&&!speaking&&now>=ringUntil){advance();return;}
        if(now-saveAt>=2000){saveProgress();saveAt=now;}
        update();return;
      }
      if(prep>0){
        prep=Math.max(0,prep-dt);
        if(!prep)announce();
        update();return;
      }
      // A long name must finish before the allotted bow time starts.
      if(speaking){s.time+=dt;update();return;}
      // Do not skip unseen pages on a delayed animation frame.
      dt=Math.min(dt,span()-s.used);s.used+=dt;s.time+=dt;
      if(s.used>=span()){advance();return;}
      if(now-saveAt>=2000){saveProgress();saveAt=now;}
      update();
    }
    function restart(){
      s.time=0;s.idx=0;s.covered=0;s.used=0;s.cued=false;s.finished=false;show();saveProgress();
    }
    function toggle(){
      if(opening)return;
      if(s.finished){vowPage();return;}
      if(isPlaying()){pause();return;}
      if(byFace&&!camSupport){settings();return;}
      prepareBell();prepareVoice();voiceError=false;
      prep=byFace||s.used||s.cued?0:3000;
      startTime=mark=saveAt=performance.now();awake(true);controls();
      loop=setInterval(tick,100);
      if(byFace){startCamera();update();}
      else if(!prep)announce();
    }
    function go(idx){
      if(idx<0||idx>=max())return;
      pause();
      // The two closing pages belong to the same round.
      if(s.finished||(s.covered===count&&idx<count)){s.time=0;s.covered=0;}
      else s.covered=Math.min(s.covered,idx);
      s.idx=idx;s.finished=false;s.used=0;s.cued=false;
      show();saveProgress();
    }
    function choose(){
      const list=pages.slice(0,max()).map((p,i)=>'<button class="hdJump" data-buddha="'+i+'" aria-current="'+(i===s.idx?'page':'false')+'"><b>'+(i<count?pad(i+1):'+'+(i-count+1))+'</b><span>'+esc(p.name)+'</span>'+right+'</button>').join('');
      sheet('Chọn vị Phật','<p>Chọn một vị để xem. Muốn ghi đủ một lượt, hãy lễ theo thứ tự từ vị đầu đến hết vị thứ '+count+'.</p>'+list);
      $k('Options').querySelectorAll('[data-buddha]').forEach((b,i)=>b.onclick=()=>{closeSheet();go(i);});
    }
    function endMeasure(){
      clearInterval(meter);meter=0;measuring=null;
      if(H('Measure'))H('Measure').textContent='Đo thời gian một lạy';
    }
    function settings(){
      function toggleRow(key,name,sub){
        return '<label class="hdCheck"><span><b>'+name+'</b><small>'+sub+'</small></span><input type="checkbox" id="hd'+key+'"'+(opt[key]?' checked':'')+'></label>';
      }
      sheet('Cài đặt lễ lạy',cameraSettings()+'<div id="hdTimed">'+
        '<div class="hdSpeed"><b>Mỗi vị</b><button id="hdMinus" aria-label="Giảm một giây">'+minus+'</button><output id="hdVal" for="hdSlider"></output><button id="hdPlus" aria-label="Tăng một giây">'+plus+'</button></div>'+
        '<input id="hdSlider" aria-label="Số giây mỗi vị" type="range" min="5" max="60" step="1">'+
        '<button class="krSecondary" id="hdMeasure">Đo thời gian một lạy</button>'+
        '<p>Bấm đo, đọc danh hiệu và lạy một lần, rồi bấm khi xong. Ứng dụng sẽ dùng thời gian đó cho mỗi vị (5–60 giây).</p></div>'+
        toggleRow('bell','Chuông sau mỗi vị','Một tiếng chuông sau khi máy đọc hết danh hiệu. Khi tự đọc, chuông báo lúc hết giờ hoặc khi lạy xong.')+
        toggleRow('voice','Đọc danh hiệu','Dùng giọng Việt trên máy. Thời gian lạy tính sau khi đọc xong.')+
        '<div id="hdVoices">'+voicePanel()+'</div>'+
        (full?toggleRow('extras','Hai trang sau 88 vị','Pháp Giới Tạng Thân A Di Đà Phật và Dược Sư Lưu Ly Quang Vương Phật. Không cộng thêm lượt.'):
          toggleRow('extras','Thêm hai trang cuối','Phật A Di Đà và Phật Dược Sư sau 35 vị.'))+
        '<p id="hdEstimate"></p><p id="hdHow">Lễ đủ '+count+' vị theo thứ tự sẽ ghi một lượt trên máy. Tạm dừng giữ thời gian của lượt này. Chọn “Về vị đầu tiên” để tính giờ lại.</p>'+
        button('Apply','Xong','Xong','krPrimary')+
        (opening?'':button('Pray','Đọc lời phát nguyện','Đọc lời phát nguyện','krSecondary'))+button('Again','Về vị đầu tiên','Về vị đầu tiên','krSecondary')+
        (full?source88:albumOptions()));
      if(!full)bindAlbum();
      H('Voices').hidden=!opt.voice;
      if(opt.voice)bindVoices();
      const refresh=()=>{
        put('Val',opt.pace+' giây');H('Slider').value=opt.pace;
        H('Minus').disabled=opt.pace===5;H('Plus').disabled=opt.pace===60;
        put('Estimate','Thời gian dự kiến '+fmt(max()*opt.pace+3)+', gồm 3 giây chuẩn bị'+(opt.voice?', chưa tính lúc máy đọc.':'.'));
        update();saveOptions();saveProgress();
      };
      function pace(n){
        endMeasure();
        const fraction=s.used/span();
        opt.pace=limit(Math.round(n),5,60);
        s.used=Math.min(span()-1,Math.round(span()*fraction));
        refresh();
      }
      H('Face').onclick=()=>{
        endMeasure();byFace=camSupport;phase=camSupport?'OFF':'UNSUPPORTED';
        refreshCameraSettings();controls();
      };
      H('Timer').onclick=()=>{
        byFace=false;phase='OFF';refreshCameraSettings();controls();
      };
      refreshCameraSettings();
      H('Slider').oninput=e=>pace(+e.target.value);
      H('Minus').onclick=()=>pace(opt.pace-1);H('Plus').onclick=()=>pace(opt.pace+1);
      H('Measure').onclick=()=>{
        if(measuring!==null){pace(Math.ceil((performance.now()-measuring)/1000));return;}
        measuring=performance.now();
        const showTime=()=>{
          const t=Math.floor((performance.now()-measuring)/1000);
          if(t>=60){pace(60);return;}
          put('Measure','Đã lạy xong · '+t+' giây');
        };
        showTime();meter=setInterval(showTime,150);
      };
      for(const key of ['bell','voice','extras'])H(key).onchange=e=>{
        opt[key]=e.target.checked;
        if(key==='bell'&&opt.bell)prepareBell();
        if(key==='voice'){H('Voices').hidden=!opt.voice;if(opt.voice){prepareVoice();bindVoices();}}
        if(key==='extras'){
          if(s.idx>=max()){s.idx=count-1;s.used=0;s.cued=false;s.finished=s.covered===count;}
          if(s.finished&&opt.extras&&s.idx===count-1){s.finished=false;s.idx=count;s.used=0;s.cued=false;}
          show();
        }
        refresh();
      };
      $k('Apply').onclick=()=>{if(measuring!==null)pace(Math.ceil((performance.now()-measuring)/1000));closeSheet();};
      if(!opening)$k('Pray').onclick=()=>{closeSheet();vowPage();};
      $k('Again').onclick=()=>{closeSheet();restart();if(opening)vowPage();};
      refresh();
    }
    function keyboard(e){
      if(opening)return;
      const keys={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1};
      if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle();}
      else if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:max()-1);}
      else if(keys[e.key]){e.preventDefault();go(s.idx+keys[e.key]);}
    }
    function open(){
      s=session();startTime=null;
      byFace=camSupport;phase='OFF';
      $k('Root').classList.add('hdRoot');
      $k('Back').onclick=back;$k('Gear').onclick=settings;H('Pace').onclick=settings;
      $k('Dismiss').onclick=closeSheet;
      $k('Mask').onclick=e=>{if(e.target===$k('Mask'))closeSheet();};
      H('Begin').onclick=()=>enterRite(true);
      H('ViewNames').onclick=()=>enterRite(false);
      H('Play').onclick=toggle;H('Index').onclick=choose;
      H('Prev').onclick=()=>go(s.idx-1);H('Next').onclick=()=>go(s.idx+1);
      let point=null;
      H('Body').onpointerdown=e=>{point=[e.clientX,e.clientY];};
      H('Body').onpointercancel=()=>point=null;
      H('Body').onpointerup=e=>{
        if(!point)return;
        const dx=e.clientX-point[0],dy=e.clientY-point[1];point=null;
        if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)go(s.idx+Math.sign(-dx));
      };

      show();vowPage();if(!full)restoreAlbum();
    }
    function dispose(){
      clearPrayerNames();opening=false;endMeasure();clearInterval(loop);preload=null;

      stopCamera();byFace=false;albumGeneration++;
      silence();loading=null;
      if(audio){try{audio.close().catch(()=>{});}catch(_){}audio=null;}
    }
    const bow={id,title,isBow:true,card,markup,open,pause,keyboard,dispose,endMeasure};
    return bow;
  }
