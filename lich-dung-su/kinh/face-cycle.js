// Only one uninterrupted face -> absence -> return can advance a page.
// Times refer to fresh video frames, never the number of callbacks.
function createBowGate(){
  let last=-1,seen=null,lost=null,back=null,ready=false,quiet=0;
  function reset(){ready=false;seen=lost=back=null;}
  return function sample(t,n){
    if(t<=last)return 'LOOK';
    if(last>=0 && t-last>900)reset();
    last=t;
    if(n!==0 && n!==1){reset();return n>1?'MANY':'UNKNOWN';}
    if(lost!==null && t-lost>45000)reset();
    if(t<quiet){reset();return 'LOOK';}
    if(!ready){
      if(!n){seen=null;return 'LOOK';}
      if(seen===null)seen=t;
      if(t-seen<900)return 'LOOK';
      ready=true;return 'READY';
    }
    if(!n){
      back=null;
      if(lost===null)lost=t;
      return t-lost>=1200?'DOWN':'MISSING';
    }
    if(lost===null)return 'READY';
    if(t-lost<1200){lost=null;return 'READY';}
    if(back===null)back=t;
    if(t-back<700)return 'RETURNING';
    reset();quiet=t+1500;return 'BOW';
  };
}
