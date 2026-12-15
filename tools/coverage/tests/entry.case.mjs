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
test('entry wires discovery, scene selection, per-step controls, history, and save/open to live sandbox state',async()=>{
 await import('../../../src/main.ts');
 const click=id=>el(id).click(), read=()=>JSON.parse(data.get('elseplane:saved-experiment'));
 assert.equal(el('intro-dialog').open,true);
 el('muted').checked=true;el('muted').fire('change');
 click('start-intro');assert.equal(el('intro-dialog').open,false);assert.equal(el('scene-name').textContent,'Paper Window');
 click('open');assert.match(el('toast').textContent,/No saved experiment/);
 el('slice').value='1';el('slice').fire('input');
 assert.match(el('w-readout').textContent,/1\.00/);assert.equal(el('journal-count').textContent,'1');assert.match(el('journal-pages').innerHTML,/Paper Window/);
 click('reset');assert.equal(el('slice').value,'1');confirmation=true;click('reset');assert.equal(el('slice').value,'0');
 click('gallery');assert.ok(el('gallery-dialog').open);choice.click();assert.equal(el('gallery-dialog').open,false);assert.notEqual(el('scene-name').textContent,'Paper Window');
 click('save');const original=read();toy.click();click('save');const edited=read();assert.equal(edited.toys.length,original.toys.length+1);
 keys.keydown({key:'z',ctrlKey:true,preventDefault(){}});click('save');assert.equal(read().toys.length,original.toys.length);
 keys.keydown({key:'z',ctrlKey:true,shiftKey:true,preventDefault(){}});click('save');assert.equal(read().toys.length,edited.toys.length);
 click('step');assert.equal(el('pause').textContent,'Play');click('save');assert.notDeepEqual(read().toys,edited.toys);
 click('projection');assert.equal(el('projection').textContent,'Hide projection');click('projection');assert.equal(el('projection').textContent,'Projection');
 for(const speed of ['0.5×','0.25×','1×']){click('slower');assert.equal(el('slower').textContent,speed);}
 click('save');const saved=read();click('recover');click('open');assert.match(el('toast').textContent,/opened/);click('save');assert.deepEqual(read().toys,saved.toys);
});
test('pointer selection and drag feed throw velocity into experiment save, and import rejects incomplete experiments',async()=>{
 const click=id=>el(id).click(), read=()=>JSON.parse(data.get('elseplane:saved-experiment'));
 confirmation=true;click('reset');
 const evt={clientX:150,clientY:140,pointerId:7};
 pointerFixture.handlers.pointerdown(evt);
 assert.equal(pointerFixture.captured,undefined);
 pointerFixture.hit=true;pointerFixture.handlers.pointerdown(evt);
 assert.equal(pointerFixture.captured,7);assert.match(el('selection').textContent,/· W/);
 click('save');const original=read().toys[0];
 keys.pointermove(evt);click('save');assert.deepEqual(read().toys[0].position,original.position);
 pointerFixture.point=[1,2,3];keys.pointermove(evt);click('save');
 assert.deepEqual(read().toys[0].position,original.position.map((v,i)=>v+([1,2,3,0][i])));
 assert.deepEqual(read().toys[0].velocity,[18,36,54,0]);
 keys.pointerup();pointerFixture.point=[3,3,3];keys.pointermove(evt);click('save');
 assert.deepEqual(read().toys[0].velocity,[18,36,54,0]);
 click('shrink');click('save');assert.ok(read().toys[0].size<original.size);
 click('grow');click('recolor');click('save');assert.notEqual(read().toys[0].color,original.color);
 const imported={...read(),sliceW:2.125};
 el('import').files=[{text:async()=>JSON.stringify(imported)}];await el('import').fire('change');assert.match(el('toast').textContent,/imported/);assert.match(el('w-readout').textContent,/2\.13/);
 el('import').files=[{text:async()=>JSON.stringify({version:1})}];await el('import').fire('change');assert.match(el('toast').textContent,/incomplete/);assert.match(el('w-readout').textContent,/2\.13/);
 el('import').files=[];await el('import').fire('change');assert.match(el('toast').textContent,/incomplete/);
});
test('scene geometry swaps with slice state, settings persist, and malformed saved experiments do not replace state',()=>{
 const click=id=>el(id).click(), read=()=>JSON.parse(data.get('elseplane:saved-experiment'));
 const key=k=>keys.keydown({key:k,preventDefault(){}});
 click('help');assert.ok(el('guide').open);click('journal');assert.ok(el('journal-dialog').open);click('settings');assert.ok(el('settings-dialog').open);
 for(const pref of ['reduced-motion','high-contrast']){el(pref).checked=true;el(pref).fire('change');assert.ok(document.documentElement.classes.has(pref));}
 assert.equal(JSON.parse(data.get('elseplane:preferences')).highContrast,true);
 choice.dataset.scene='weightless-garden';choice.click();
 const scene=pointerFixture.scene;
 const shapes=()=>scene.children.filter(o=>o.userData.id).map(o=>o.geometry.constructor.name);
 assert.ok(shapes().includes('CylinderGeometry'));assert.ok(shapes().includes('ConvexGeometry'));
 el('slice').value='4';el('slice').fire('input');assert.deepEqual(shapes(),[]);
 key('ArrowRight');assert.equal(el('slice').value,'4');key('ArrowLeft');assert.equal(el('slice').value,'3.9');
 choice.dataset.scene='unlinked';choice.click();assert.deepEqual(shapes(),['TorusGeometry','TorusGeometry']);
 el('xw').value='0.1';el('xw').fire('input');el('yw').value='0.6';el('yw').fire('input');
 assert.match(el('journal-pages').innerHTML,/Unlinked/);
 click('save');const good=read();
 data.set('elseplane:saved-experiment','null');click('open');assert.match(el('toast').textContent,/not an Elseplane/);
 click('save');assert.deepEqual(read().toys,good.toys);
});

test('revisiting a discovery, a recoverable toy and a failed import keep the journal and experiment consistent',async()=>{
 const click=id=>el(id).click();
 choice.dataset.scene='smaller-opening';choice.click();
 const beforeCount=el('journal-count').textContent;
 toy.click();
 assert.equal(el('journal-count').textContent,beforeCount,'adding a second toy is not a four-toy discovery');
 el('slice').value='1';el('slice').fire('input');
 const firstCount=Number(el('journal-count').textContent);
 assert.equal(firstCount,Number(beforeCount)+1);
 el('slice').value='1.2';el('slice').fire('input');
 assert.equal(Number(el('journal-count').textContent),firstCount,'revisiting the same slice does not add a duplicate');
 click('save');const saved=JSON.parse(data.get('elseplane:saved-experiment'));
 saved.toys[0].position[3]=6;
 data.set('elseplane:saved-experiment',JSON.stringify(saved));click('open');
 assert.match(el('selection').textContent,/1 recoverable/);
 click('recover');assert.equal(el('selection').textContent,'No toy selected');
 el('import').files=[{text:async()=>{throw 'Unavailable file';}}];
 await el('import').fire('change');
 assert.equal(el('toast').textContent,'Could not import experiment');
 assert.equal(el('scene-name').textContent,'The Smaller Opening');
});
