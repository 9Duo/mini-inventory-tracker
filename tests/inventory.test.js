import test from 'node:test';
import assert from 'node:assert/strict';
import { validateItem, filterItems, readItems, createItem, updateItem, deleteItem } from '../api.js';
const valid = { name: ' Laptop ', category: ' IT ', quantity: '0', status: 'Out of Stock' };
const item = { id: 7, ...validateItem(valid) };

test('validation accepts zero and trims text', () => {
  assert.deepEqual(validateItem(valid), { name: 'Laptop', category: 'IT', quantity: 0, status: 'Out of Stock' });
});
test('validation rejects blank fields, negative, fractional, missing and oversized quantities, and invalid status', () => {
  for (const change of [{name:'  '},{category:''},{quantity:-1},{quantity:1.5},{quantity:''},{quantity:'abc'},{quantity:2147483648},{status:'Other'}]) {
    assert.throws(() => validateItem({...valid,...change}));
  }
});
test('search and status filter are combined and case insensitive', () => {
  const records = [item, {id:8,name:'Laptop bag',status:'In Stock'}, {id:9,name:'Mouse',status:'Out of Stock'}];
  assert.deepEqual(filterItems(records,' LAP ','Out of Stock'), [item]);
  assert.equal(filterItems(records,'','').length, 3);
  assert.equal(filterItems(records,'missing','').length, 0);
});
test('CRUD maps to correctly scoped HTTP requests', async t => {
  const calls = [];
  t.mock.method(globalThis,'fetch',async (url, options) => {
    calls.push({url,options});
    return new Response(JSON.stringify([item]),{status:200});
  });
  assert.deepEqual(await readItems(),[item]);
  assert.deepEqual(await createItem(valid),item);
  await updateItem(7,valid);
  await deleteItem(7);
  assert.deepEqual(calls.map(c=>c.options.method),['GET','POST','PATCH','DELETE']);
  assert.equal(calls[0].url.searchParams.get('order'),'id.asc');
  assert.equal(calls[2].url.searchParams.get('id'),'eq.7');
  assert.equal(calls[3].url.searchParams.get('id'),'eq.7');
  assert.equal(calls[1].options.headers.Prefer,'return=representation');
  assert.ok(calls[0].options.headers.apikey.startsWith('sb_publishable_'));
  assert.equal(JSON.parse(calls[1].options.body).quantity,0);
  await assert.rejects(deleteItem('7'),/Invalid item ID/);
});
test('read retrieves multiple pages', async t => {
  let calls=0;
  t.mock.method(globalThis,'fetch',async (url)=>{
    calls++;
    const offset=Number(url.searchParams.get('offset'));
    const rows=offset===0 ? Array.from({length:100},(_,i)=>({id:i+1})) : [{id:101}];
    return new Response(JSON.stringify(rows),{status:200});
  });
  assert.equal((await readItems()).length,101);
  assert.equal(calls,2);
});
test('API errors, absent records and network errors are handled', async t => {
  const mocked=t.mock.method(globalThis,'fetch',async()=>new Response(JSON.stringify({message:'Permission denied'}),{status:403}));
  await assert.rejects(readItems(),/Permission denied/);
  mocked.mock.mockImplementation(async()=>new Response('[]',{status:200}));
  await assert.rejects(deleteItem(7),/could not be saved or found/);
  mocked.mock.mockImplementation(async()=>{throw new Error('offline');});
  await assert.rejects(readItems(),/Could not reach/);
});
