import test from 'node:test';
import assert from 'node:assert/strict';
import {pointerFixture} from './three-view.mjs';
class El{
 handlers={};nodes=[];value='0';clientWidth=640;clientHeight=480;classes=new Set();
 classList={toggle:(s,on)=>on?this.classes.add(s):this.classes.delete(s),add:s=>this.classes.add(s),remove:s=>this.classes.delete(s)};
 addEventListener(n,f){this.handlers[n]=f}
 append(...nodes){this.nodes.push(...nodes)}
 fire(n,e={}){return this.handlers[n]?.({target:this,...e})}
 click(){return this.fire('click')} showModal(){this.open=true} close(){this.open=false}
}
const nodes=new Map(),el=id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)};
const frames=[],keys={},data=new Map(),choice=new El(),toy=new El();
choice.dataset={scene:'beyond-ramp'};toy.dataset={kind:'hypersphere'};
let confirmation=false;
Object.assign(globalThis,{
 document:{documentElement:new El(),querySelector:s=>el(s.slice(1)),querySelectorAll:s=>s==='.scene-choice'?[choice]:s==='.toy-add'?[toy]:[],createElement:()=>new El()},
 localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},
 window:{setTimeout(){}},requestAnimationFrame:f=>frames.push(f),devicePixelRatio:1,addEventListener:(n,f)=>keys[n]=f,confirm:()=>confirmation,
});
test('returning players keep the journal, and keyboard controls preserve saved settings', async () => {
 const tones = [];
 window.webkitAudioContext = class {
   currentTime = 1;
   destination = {};
   createOscillator() { return {frequency:{value:0},connect(node){return node;},start(){tones.push(this.frequency.value);},stop(){}}; }
   createGain() { return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(node){return node;}}; }
 };
 const close = new El();
 close.closest = () => el('guide');
 const queryAll = document.querySelectorAll;
 document.querySelectorAll = s => s === '[data-close]' ? [close] : queryAll(s);
 data.set('elseplane:preferences', JSON.stringify({introductionComplete:true,discoveries:['paper-window']}));
 await import('../../../src/main.ts');
 const click = id => el(id).click();
 const key = key => keys.keydown({key,preventDefault(){}});
 const read = () => JSON.parse(data.get('elseplane:saved-experiment'));
 assert.equal(el('intro-dialog').open, undefined);
 assert.equal(el('journal-count').textContent,'2');
 assert.match(el('journal-pages').innerHTML,/Paper Window/);
 assert.deepEqual(tones, [620]);
 el('slice').value = '0.1';
 el('slice').fire('input');
 assert.equal(el('journal-count').textContent,'2');
 key(' ');assert.equal(el('pause').textContent,'Play');
 click('pause');assert.equal(el('pause').textContent,'Pause');
 confirmation=true;
 key('R');assert.equal(el('slice').value,'0');
 click('help');assert.equal(el('guide').open,true);
 close.click();assert.equal(el('guide').open,false);
 click('undo');click('redo');click('grow');click('recolor');
 click('save');const before=read();
 assert.equal(tones.at(-1),480);
 el('muted').checked=true;
 el('muted').fire('change');
 const toneCount=tones.length;
 click('save');assert.equal(tones.length,toneCount);
 const after = read();
 assert.ok(Number.isFinite(Date.parse(after.savedAt)));
 assert.deepEqual({...after,savedAt:before.savedAt},before);
});
