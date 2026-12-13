;(async()=>{
  const tf=faceapi.tf;
  // Only tensors enter the detector. No DOM media or network APIs in this worker.
  class NoMedia {}
  faceapi.env.setEnv({Canvas:NoMedia,Image:NoMedia,Video:NoMedia});
  let useWasm=false;
  try {
    const src="data:application/octet-stream;base64,"+wasmBinary;
    tf.setWasmPaths({"tfjs-backend-wasm.wasm":src,"tfjs-backend-wasm-simd.wasm":src,"tfjs-backend-wasm-threaded-simd.wasm":src});
    useWasm=await tf.setBackend('wasm');
  }catch(_){ /* CPU fallback on browsers without WebAssembly. */ }
  if(!useWasm)await tf.setBackend('cpu');
  await tf.ready();
  const detector=faceapi.nets.tinyFaceDetector;
  const weights=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
  detector.loadFromWeightMap(tf.io.decodeWeights(weights.buffer,wManifest));
  const options=new faceapi.TinyFaceDetectorOptions({inputSize:useWasm?320:192,scoreThreshold:0.44});
  self.onmessage=async({data})=>{
    const {rgba,width,height}=data;
    let tensor;
    try{
      const rgb=new Uint8Array(width*height*3);
      for(let i=0,j=0;i<rgba.length;i+=4){rgb[j++]=rgba[i];rgb[j++]=rgba[i+1];rgb[j++]=rgba[i+2];}
      tensor=tf.tensor3d(rgb,[height,width,3],'int32');
      const faces=await detector.locateFaces(tensor,options);
      self.postMessage({count:faces.length});
    }catch(e){self.postMessage({error:true});}
    finally{if(tensor)tensor.dispose();}
  };
  self.postMessage({ready:true});
})().catch(e=>{self.postMessage({error:true});});
