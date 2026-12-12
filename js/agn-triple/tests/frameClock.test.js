import test from 'node:test';
import assert from 'node:assert/strict';
import {createFrameClock} from '../src/scene/frameClock.js';

test('Four animations share a 60 fps ceiling on high-refresh displays',()=>{
  for(const hz of [60,90,120,144,165,240]){
    const due=createFrameClock();
    let n=0;
    for(let i=0;i<5*hz;i++)if(due(1000*i/hz,i===0))n++;
    assert.ok(Math.abs(n-300)<=1,`${hz}Hz: ${n} frames`);
  }
});
test('Slow compact viewports back off, recover, and reset after going offscreen',()=>{
  const due=createFrameClock(true);
  for(let i=0;i<81;i++)due(i*25,i===0);
  let slow=0,fast=0;
  for(let i=0;i<1440;i++)if(due(2025+i*1000/120)){
    if(i<120)slow++;
    if(i>=1320)fast++;
  }
  assert.ok(Math.abs(slow-30)<=1);assert.ok(Math.abs(fast-60)<=1);
  assert.equal(due(15000,true),true);
});
