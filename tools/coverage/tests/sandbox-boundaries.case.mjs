import test from 'node:test';
import assert from 'node:assert/strict';
import {pointerFixture} from './three-view.mjs';

test('scene fallback, bounded undo, projection and substep timing preserve valid toys',async()=>{
 const frames=[], handlers={};
 Object.assign(globalThis,{
  performance:{now:()=>100},devicePixelRatio:1,
  requestAnimationFrame:fn=>frames.push(fn),addEventListener:(type,fn)=>{handlers[type]=fn;},
 });
 const {Sandbox}=await import('../../../src/sandbox.ts');
 const box={clientWidth:640,clientHeight:480,append(){}};
 const app=new Sandbox(box);
 const start=structuredClone(app.toys);
 frames.shift()(100);
 assert.deepEqual(app.toys,start);
 frames.shift()(120);
 assert.notDeepEqual(app.toys,start);
 app.loadScene('unknown-fixture');
 assert.equal(app.currentScene.id,'first-crossing');
 app.loadScene('smaller-opening');
 frames.shift()(120);
 const props=pointerFixture.scene.children.find(node=>node.constructor.name==="Group"&&node.children.length===4);
 assert.ok(props,"opening has four visible prop meshes");
 assert.equal(props.children.length,4);
 assert.ok(props.children.every(prop=>prop.rotation.z===0));
 assert.equal(app.toys.length,1);
 app.addToy('tesseract');
 assert.equal(app.toys.at(-1).size,1.8);
 for(let i=0;i<50;i++)app.recoverAll();
 for(let i=0;i<51;i++)app.undo();
 assert.equal(app.toys.length,2,'adding the second toy aged out of the undo history');
 assert.equal(app.toggleProjection(),true);
 assert.ok(pointerFixture.scene.children.some(group=>group.children.some(obj=>obj.constructor.name==='LineSegments')));
 const round={...app.toys[0],id:'round',kind:'hypersphere',position:[0,0,0,0]};
 app.openExperiment({...app.experiment(),sceneId:'legacy-fixture',toys:[round]});
 assert.equal(app.currentScene.id,'workbench');
 assert.deepEqual(app.toys,[round]);
 assert.equal(app.projectionEnabled,true);
 assert.ok(pointerFixture.scene.children.some(obj=>obj.userData.id==='round'));
 assert.equal(pointerFixture.scene.children.find(group=>group.children.some(obj=>obj.constructor.name==='LineSegments')),undefined);
 app.paused=true;
 const paused=structuredClone(app.toys);
 frames.shift()(500);
 assert.deepEqual(app.toys,paused);
});
