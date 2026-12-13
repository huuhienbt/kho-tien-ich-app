    // An optional illustration pack stays in this browser's IndexedDB.
    // The site has no upload endpoint. Text is written using textContent.
    let albumGeneration=0;
    function albumOptions(){
      return '<section id="hdAlbum"><h4>Ảnh và lời lễ riêng</h4>'+
        '<p id="hdAlbumHint"></p><input type="file" accept=".json,application/json" id="hdChooseFile" hidden>'+
        '<button id="hdImport" class="krSecondary">Mở gói ảnh và lời lễ</button>'+
        '<button id="hdForget" class="krSecondary" hidden>Dùng lại ảnh chung</button>'+
        '<p role="status" id="hdFeedback"></p></section>';
    }
    function albumStatus(message=''){
      if(!H('Album'))return;
      const basic=pages===standard;
      H('Forget').hidden=basic;
      put('AlbumHint',basic?'Đang dùng ảnh Phật chung. Nếu có gói JSON 37 trang, thầy có thể mở và lưu riêng trong trình duyệt này.':'Đang dùng ảnh và lời lễ riêng cho 35 vị cùng 2 trang phụ lục. Dùng lại ảnh chung sẽ gỡ gói đã lưu trên trình duyệt này.');
      put('Import',basic?'Mở gói ảnh và lời lễ':'Đổi gói ảnh và lời lễ');
      put('Feedback',message);
    }
    function checkAlbum(pack){
      if(pack?.format!=='le-lay-1'||!Array.isArray(pack.pages)||pack.pages.length!==names.length)throw Error('format');
      return pack.pages.map((p,i)=>{
        if(p?.page!==i+1||p.name!==names[i]||typeof p.place!=='string'||p.place.length>240||
           typeof p.vow!=='string'||p.vow.length>500||typeof p.art!=='string'||p.art.length<50||
           p.art.length>360000||!/^UklGR[A-Za-z0-9+/]+={0,2}$/.test(p.art)||
           atob(p.art.slice(0,16)).slice(8,12)!=='WEBP')throw Error('invalid page');
        return {page:i+1,name:names[i],place:p.place,vow:p.vow,art:p.art};
      });
    }
    function albumStore(op,value){
      return new Promise((resolve,reject)=>{
        const request=indexedDB.open('lds-bai-le',1);
        request.onupgradeneeded=()=>request.result.createObjectStore('album');
        request.onblocked=request.onerror=()=>reject(Error('open'));
        request.onsuccess=()=>{
          const db=request.result;
          try{
            const tx=db.transaction('album',op==='get'?'readonly':'readwrite'),store=tx.objectStore('album');
            const job=op==='get'?store.get(id):op==='put'?store.put(value,id):store.delete(id);
            tx.oncomplete=()=>{db.close();resolve(job.result);};
            tx.onerror=tx.onabort=()=>{db.close();reject(Error('store'));};
          }catch(e){db.close();reject(e);}
        };
      });
    }
    async function restoreAlbum(){
      const stamp=++albumGeneration;
      try{
        const pack=await albumStore('get');
        if(stamp!==albumGeneration||book!==bow||!pack)return;
        pages=checkAlbum(pack);show();albumStatus();
      }catch(_){ /* Storage can be unavailable in private windows. */ }
    }
    function bindAlbum(){
      albumStatus();
      const chooser=H('ChooseFile');
      H('Import').onclick=()=>chooser.click();
      chooser.onchange=async()=>{
        const file=chooser.files[0];if(!file)return;
        chooser.value='';
        const stamp=++albumGeneration;
        let entries;
        try{
          if(file.size>7500000)throw Error('size');
          entries=checkAlbum(JSON.parse(await file.text()));
        }catch(_){
          if(stamp===albumGeneration)albumStatus('Không mở được gói. Hãy chọn đúng tệp JSON của bài 35 vị.');
          return;
        }
        if(stamp!==albumGeneration||book!==bow)return;
        pages=entries;show();
        let message='Đã lưu 37 trang trên trình duyệt này.';
        try{await albumStore('put',{format:'le-lay-1',pages:entries});}
        catch(_){message='Đã mở gói cho lần này. Trình duyệt không cho lưu lâu dài.';}
        if(stamp===albumGeneration)albumStatus(message);
      };
      H('Forget').onclick=async()=>{
        const stamp=++albumGeneration;
        pages=standard;show();
        let message='Đã chuyển sang ảnh chung.';
        try{await albumStore('delete');}
        catch(_){message='Đã đổi ảnh cho lần này. Không thể cập nhật bộ nhớ trình duyệt.';}
        if(stamp===albumGeneration)albumStatus(message);
      };
    }
