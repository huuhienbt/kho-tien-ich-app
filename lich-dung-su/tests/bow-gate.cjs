// Run from the project root with: node tests/bow-gate.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const create=vm.runInNewContext(fs.readFileSync('kinh/face-cycle.js','utf8')+'; createBowGate');
let sample=create(),t=0,bows=0;
function hold(n,ms){
  let last;
  for(let i=0;i<ms;i+=100){
    last=sample(t,n);t+=100;
    if(last==='BOW')bows++;
  }
  return last;
}
assert.equal(hold(0,3000),'LOOK');
assert.equal(hold(1,1000),'READY');
hold(0,1100);hold(1,3000);
assert.equal(bows,0);
for(let n=1;n<=35;n++){
  assert.equal(hold(1,3000),'READY');
  assert.equal(hold(0,2000),'DOWN');
  assert.equal(bows,n-1);
  hold(1,1300);
  assert.equal(bows,n);
}
for(const fault of [2,-1,'gap','timeout']){
  hold(1,3200);hold(0,2200);
  if(fault==='gap')t+=1300;
  else if(fault==='timeout')hold(0,46000);
  else hold(fault,400);
  hold(1,2500);assert.equal(bows,35);
}
console.log('PASS 35 bows, brief absence, multiple people, interrupted and stale signals');
