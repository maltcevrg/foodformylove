const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'..');
const data=fs.readFileSync(path.join(root,'data.js'),'utf8');
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
function pins(saved){
  const code=app.slice(app.indexOf('let pinned=load'),app.indexOf('let state=plan.restore'));
  return vm.runInNewContext(data+`;const byId=Object.fromEntries(recipes.map(r=>[r.id,r]));const load=()=>${JSON.stringify(saved)??'null'};`+code+';({pinned,pinnedFirst,recipes,breakfastIds,generalRecipes})');
}
test('ватрушки — только в завтраках, закреплены по умолчанию',()=>{
  const result=pins(null);
  assert.ok(result.breakfastIds.has('i28178'));
  assert.ok(!result.generalRecipes.some(r=>r.id==='i28178'));
  assert.deepEqual([...result.pinned],['i28178']);
  assert.equal(result.pinnedFirst(result.recipes)[0].id,'i28178');
});
test('открепление сохраняется; неверные ID отбрасываются; сортировка не меняет каталог',()=>{
  assert.equal(pins([]).pinned.length,0);
  const result=pins(['oat','unknown','oat']);
  assert.deepEqual([...result.pinned],['oat']);
  const before=result.recipes.map(r=>r.id).join();
  result.pinnedFirst(result.recipes);
  assert.equal(result.recipes.map(r=>r.id).join(),before);
});
