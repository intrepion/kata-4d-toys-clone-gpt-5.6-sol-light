import {registerHooks} from 'node:module';
registerHooks({resolve(s,ctx,next){
 if(ctx.parentURL===file('../../../src/sandbox.ts')&&(s==='three'||s.startsWith('three/addons/')))return next(file('./three-view.mjs'),ctx);
 if(ctx.parentURL===file('../../../src/main.ts')&&s==='./style.css')return next(file('./css.mjs'),ctx);
 return next(s==='vitest'&&tests.has(ctx.parentURL)?file('./vitest-fixture.mjs'):s,ctx);
}});
const file=s=>new URL(s,import.meta.url).href;
const tests=new Set(['geometry4d','physics','storage'].map(n=>file('../../../src/'+n+'.test.ts')));
registerHooks({resolve(s,ctx,next){
 if(ctx.parentURL===file('../../../src/sandbox.ts')&&(s==='three'||s.startsWith('three/addons/')))return next(file('./three-view.mjs'),ctx);
 if(ctx.parentURL===file('../../../src/main.ts')&&s==='./style.css')return next(file('./css.mjs'),ctx);
 return next(s==='vitest'&&tests.has(ctx.parentURL)?file('./vitest-fixture.mjs'):s,ctx);
}});
