    // No permission request until the reader is in camera mode and the user presses play.
    const camSupport=!!(window.isSecureContext && navigator.mediaDevices?.getUserMedia &&
      window.Worker && location.protocol!=='file:');
    const cameraIcon=svg('<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M8 6l2-3h4l2 3"/><circle cx="12" cy="13" r="4"/>');
    let byFace=false,phase='OFF',firstReady=false,activeCam=null;
    const cues={
      OFF:'Chờ bắt đầu',START:'Đang mở camera…',LOADING:'Đang chuẩn bị…',LOOK:'Nhìn vào máy',
      READY:'Sẵn sàng lạy',MISSING:'Đang chờ…',DOWN:'Chờ ngẩng lên',RETURNING:'Giữ mặt ổn định',
      BOW:'Đã nhận một lạy',MANY:'Chỉ một người',UNKNOWN:'Chờ tín hiệu',DENIED:'Chưa cấp quyền',
      UNSUPPORTED:'Chưa hỗ trợ',UNAVAILABLE:'Camera gián đoạn',NOTFOUND:'Không có camera',
      TIMEOUT:'Chưa thấy mặt',FAILED:'Chưa tải được bộ phát hiện'
    };
    const warnings={
      DENIED:'Trình duyệt chưa cho phép dùng camera. Mở quyền camera cho trang này rồi thử lại, hoặc chọn Hẹn giờ.',
      UNSUPPORTED:'Hãy mở trang lịch trực tuyến bằng trình duyệt có hỗ trợ camera, hoặc chọn Hẹn giờ.',
      UNAVAILABLE:'Không nhận được hình từ camera. Đóng ứng dụng khác đang dùng camera rồi thử lại, hoặc chọn Hẹn giờ.',
      NOTFOUND:'Chưa tìm thấy camera. Hãy kết nối webcam hoặc chọn Hẹn giờ.',
      TIMEOUT:'Đã tắt camera sau một phút không thấy đúng một khuôn mặt. Có thể bấm Tiếp tục để thử lại.',
      FAILED:'Chưa tải được bộ phát hiện khuôn mặt. Kiểm tra kết nối rồi thử lại, hoặc chọn Hẹn giờ.'
    };
    function cameraSettings(){
      return '<div id="hdModes" role="group" aria-label="Cách chuyển vị">'+
        '<button id="hdTimer">'+clockIcon+'Hẹn giờ</button><button id="hdFace">'+cameraIcon+'Theo khuôn mặt</button></div>'+
        '<p id="hdCamHelp">Khi bấm Bắt đầu, hãy cho phép trang dùng camera. Hình ảnh được xử lý ngay trên máy, không lưu hay gửi đi.</p>'+
        '<p id="hdCamMsg" role="status" hidden></p>';
    }
    function refreshCameraSettings(){
      H('Timer').setAttribute('aria-pressed',String(!byFace));
      H('Face').setAttribute('aria-pressed',String(byFace));
      H('Timed').hidden=byFace;H('CamHelp').hidden=!byFace;
      H('Estimate').hidden=byFace;
      H('CamMsg').hidden=!byFace&&!warnings[phase];
      H('CamMsg').classList.toggle('warning',!!warnings[phase]);
      put('CamMsg',warnings[phase]||'Đặt máy ngang tầm mặt, ở nơi đủ sáng. Chờ “Sẵn sàng lạy”. Cúi khuất mặt ít nhất 1,2 giây, rồi ngẩng lên nhìn máy để chuyển vị.');
      put('How',byFace?'Chỉ một người trong khung hình. Quay đi lâu có thể tính nhầm một lạy. Bấm Tạm dừng để tắt camera.':'Lễ đủ '+count+' vị theo thứ tự sẽ ghi một lượt trên máy. Tạm dừng giữ thời gian của lượt này. Chọn “Về vị đầu tiên” để tính giờ lại.');
    }
    function stopCamera(){
      const run=activeCam;
      if(!run)return;
      activeCam=null;firstReady=false;
      clearTimeout(run.next);clearInterval(run.watch);
      if(run.frame!=null)run.video.cancelVideoFrameCallback?.(run.frame);
      run.worker?.terminate();
      run.stream?.getTracks().forEach(t=>t.stop());
      run.video.pause();run.video.srcObject=null;run.video.remove();
      run.canvas.width=run.canvas.height=0;
      if(!warnings[phase])phase='OFF';
    }
    function startCamera(){
      const video=document.createElement('video'),canvas=document.createElement('canvas');
      const run={video,canvas};
      activeCam=run;firstReady=false;phase='START';
      const sample=createBowGate(),init=performance.now();
      let ready=false,playing=false,sent=0,lastOk=0,lastFace=0,lastFrame=-1;
      const current=()=>activeCam===run && byFace && book===bow && isPlaying();
      function fail(code){
        if(!current())return;
        phase=code;halt();settings();
      }
      const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
      if(!ctx){fail('UNSUPPORTED');return;}
      function readFrame(){
        if(!current())return;
        if(document.hidden){pause();return;}
        if(video.readyState<2||!video.videoWidth||video.paused||video.currentTime===lastFrame){
          schedule();return;
        }
        try{
          lastFrame=video.currentTime;
          const ratio=320/Math.max(video.videoWidth,video.videoHeight);
          const width=Math.max(1,Math.round(video.videoWidth*ratio));
          const height=Math.max(1,Math.round(video.videoHeight*ratio));
          if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
          ctx.drawImage(video,0,0,width,height);
          const rgba=ctx.getImageData(0,0,width,height).data;
          sent=performance.now();
          // One in-flight frame at a time. Transfer its buffer to a local worker.
          run.worker.postMessage({rgba,width,height},[rgba.buffer]);
        }catch(_){fail('UNAVAILABLE');}
      }
      function schedule(){
        if(!current()||!ready||!playing)return;
        clearTimeout(run.next);
        run.next=setTimeout(()=>{
          if(!current())return;
          if(video.requestVideoFrameCallback)run.frame=video.requestVideoFrameCallback(readFrame);
          else readFrame();
        },Math.max(20,180-(performance.now()-sent)));
      }
      video.id='hdCamVideo';video.muted=true;video.playsInline=true;
      video.setAttribute('playsinline','');video.setAttribute('aria-hidden','true');
      $k('Root').append(video);
      try{
        run.worker=new Worker('./le-lay-116.js');
      }catch(_){fail('FAILED');return;}
      run.worker.onerror=()=>fail('FAILED');
      run.worker.onmessageerror=()=>fail('FAILED');
      run.worker.onmessage=({data})=>{
        if(!current())return;
        if(document.hidden){pause();return;}
        if(data.error){fail('FAILED');return;}
        if(data.ready){ready=true;lastOk=performance.now();phase=playing?'LOOK':'START';schedule();return;}
        const now=performance.now();
        if(!Number.isInteger(data.count)||data.count<0){fail('FAILED');return;}
        if(now-sent>1800){fail('UNAVAILABLE');return;}
        lastOk=now;
        if(data.count===1)lastFace=now;
        phase=sample(sent,data.count);
        if(phase==='READY'&&!firstReady){firstReady=true;mark=now;announce();}
        if(phase==='BOW'&&firstReady)advance();
        else update();
        schedule();
      };
      run.watch=setInterval(()=>{
        if(!current())return;
        if(document.hidden){pause();return;}
        const t=performance.now();
        if(!ready&&t-init>25000)fail('FAILED');
        else if(!playing&&t-init>60000)fail('DENIED');
        else if(playing&&ready&&t-lastOk>7000)fail('UNAVAILABLE');
        else if(playing&&t-lastFace>60000)fail('TIMEOUT');
      },750);
      (async()=>{
        try{
          const stream=await navigator.mediaDevices.getUserMedia({
            video:{facingMode:{ideal:'user'},width:{ideal:640},height:{ideal:480},frameRate:{ideal:15}},
            audio:false
          });
          if(!current()||document.hidden){
            stream.getTracks().forEach(t=>t.stop());
            if(current())pause();
            return;
          }
          run.stream=stream;
          const track=stream.getVideoTracks()[0];
          if(!track||track.readyState==='ended'){fail('NOTFOUND');return;}
          track.onended=()=>fail('UNAVAILABLE');
          track.onmute=()=>{if(playing)fail('UNAVAILABLE');};
          video.srcObject=stream;
          await video.play();
          if(!current())return;
          playing=true;lastOk=lastFace=performance.now();
          phase=ready?'LOOK':'LOADING';schedule();
        }catch(e){
          if(['NotAllowedError','SecurityError'].includes(e.name))fail('DENIED');
          else if(e.name==='NotFoundError')fail('NOTFOUND');
          else fail('UNAVAILABLE');
        }
      })();
    }
