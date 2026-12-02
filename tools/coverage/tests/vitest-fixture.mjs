import assert from 'node:assert/strict';
import {it as nodeIt} from 'node:test';
export {describe} from 'node:test';
export const it=Object.assign(nodeIt,{each:rows=>(name,fn)=>rows.forEach(row=>nodeIt(name.replace('%s',String(row)),()=>Array.isArray(row)?fn(...row):fn(row)))});
export const expect=(x)=>({
 toEqual:y=>assert.deepEqual(x,y),
 toBe:y=>assert.equal(x,y),
 toBeNull:()=>assert.equal(x,null),
 toBeUndefined:()=>assert.equal(x,undefined),
 toHaveLength:y=>assert.equal(x.length,y),
 toThrow:y=>assert.throws(x,{message:new RegExp(y)}),
 toBeCloseTo:(y,d=2)=>assert.ok(Math.abs(x-y)<10**(-d)/2,`expected ${x} close to ${y}`),
 toBeLessThan:y=>assert.ok(x<y,`expected ${x} < ${y}`),
 toBeGreaterThan:y=>assert.ok(x>y,`expected ${x} > ${y}`),
 toBeGreaterThanOrEqual:y=>assert.ok(x>=y,`expected ${x} >= ${y}`),
 toContain:y=>assert.ok(x.includes(y),`expected ${x} contains ${y}`)
});
