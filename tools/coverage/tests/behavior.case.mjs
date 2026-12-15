import test from "node:test";
import assert from "node:assert/strict";
import {rotate4D,sliceShape,projectShape} from "../../../src/geometry4d.ts";
import {isRecoverable,stepToy} from "../../../src/physics.ts";
test("four-dimensional rotation preserves length while slices distinguish a hit and a miss",()=>{
 const input=[1,2,3,0], output=rotate4D(input,[Math.PI/2,0,0]);
 const norm=vec=>vec.reduce((sum,n)=>sum+n*n,0);
 assert.ok(Math.abs(norm(output)-norm(input))<1e-12);
 assert.ok(Math.abs(output[0])<1e-12);assert.ok(Math.abs(output[3]-1)<1e-12);
 assert.equal(projectShape('tesseract',2,[.2,0,0]).length,32);
 assert.equal(sliceShape('tesseract',2,[0,0,0],0).points.length,8);
 assert.equal(sliceShape('tesseract',2,[0,0,0],1.1).points.length,0);
 const inside=sliceShape('hypersphere',2,[0,0,0],1.2);
 assert.ok(Math.abs(inside.radius-1.6)<1e-10);
 assert.equal(sliceShape('hypersphere',2,[0,0,0],2.1).radius,undefined);
});
test("bounded physics bounces without mutating the input, and tracks loss beyond W",()=>{
 const toy={id:'test',kind:'tesseract',size:1,color:0xffffff,position:[0,-3,0,0],velocity:[1,-2,0,0],rotation:[0,0,0]};
 const copy=structuredClone(toy),next=stepToy(toy,1/60);
 assert.ok(next.position[0]>0);assert.ok(next.velocity[1]>0);
 assert.deepEqual(toy,copy);assert.equal(isRecoverable(next),false);
 assert.equal(isRecoverable({...next,position:[0,0,0,5.9]}),true);
});
test('low vertical contact settles while X, Z and W boundaries reflect outward drift',()=>{
 const t={id:'edge',kind:'tesseract',size:1,color:0,position:[5.99,-1.90,-5.99,5.99],velocity:[2,-0.05,-2,2],rotation:[0,0,0]};
 const next=stepToy(t,0.1,0);
 assert.deepEqual([next.position[0],next.position[2],next.position[3]],[6,-6,6]);
 assert.equal(next.position[1],-2.35+t.size*.45);assert.equal(next.velocity[1],0);
 assert.ok(next.velocity[0]<0&&next.velocity[2]>0&&next.velocity[3]<0);
 assert.equal(isRecoverable(next),true);
});

test('round shapes need no polytope vertices and invalid slices are empty', async()=>{
 const {shapeVertices}=await import('../../../src/geometry4d.ts');
 for(const kind of ['hypersphere','duocylinder','hypertorus'])assert.deepEqual(shapeVertices(kind,2,[0,0,0]),[]);
 for(const [size,rotation,plane] of [[0,[0,0,0],0],[2,[0,0,0],Infinity],[2,[NaN,0,0],0]]){
  assert.deepEqual(sliceShape('tesseract',size,rotation,plane),{points:[]});
 }
 const boundary=sliceShape('tesseract',2,[0,0,0],1).points;
 assert.equal(boundary.length,8);
 assert.equal(new Set(boundary.map(JSON.stringify)).size,8);
});

test('a corrupt or unavailable preferences store is recoverable without sharing defaults',async()=>{
 const {defaultPreferences,loadPreferences}=await import('../../../src/storage.ts');
 const saved=globalThis.localStorage;
 try{
  for(const storage of [{getItem:()=>'{broken'},{getItem:()=>{throw new Error('Storage unavailable');}}]){
   globalThis.localStorage=storage;
   assert.deepEqual(loadPreferences(),defaultPreferences);
   assert.notEqual(loadPreferences(),defaultPreferences);
  }
 }finally{globalThis.localStorage=saved;}
});
