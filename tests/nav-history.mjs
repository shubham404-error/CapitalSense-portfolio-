import {test} from 'node:test';
import assert from 'node:assert/strict';
import {navHistory} from '../cloudflare/nav-history.mjs';
const funds = [{schemeCode:'101762'}];
const request = new Request('https://example.com/stride/api/mf/101762/?external=ignored');
test('only forwards known schemes and GETs',async()=>{
  const fail = () => {throw Error('unexpected upstream call')};
  for(const code of ['123456','../search','101762/extra']){
    assert.equal((await navHistory(request,code,funds,fail)).status,404);
  }
  assert.equal((await navHistory(new Request(request,{method:'POST'}),'101762',funds,fail)).status,405);
});
test('fixed upstream and matching scheme required',async()=>{
  const result = await navHistory(request,'101762',funds,async url => {
    assert.equal(url,'https://api.mfapi.in/mf/101762');
    return Response.json({meta:{scheme_code:101762},data:[{date:'01-12-2026',nav:'20'}]});
  });
  assert.equal(result.status,200);
  const mismatch = await navHistory(request,'101762',funds,async()=>Response.json({meta:{scheme_code:1234},data:[{}]}));
  assert.equal(mismatch.status,502);
  assert.equal(mismatch.headers.get('Cache-Control'),'no-store');
  assert.equal((await navHistory(request,'101762',funds,async()=>new Response('',{status:429}))).status,429);
  assert.equal((await navHistory(request,'101762',funds,async()=>{throw Error()})).status,503);
});

test('a provider outage returns a marked, uncached local backup only for a mapped fund', async () => {
  const {default:worker}=await import('../cloudflare/worker.mjs');
  const original = globalThis.fetch;
  try {
    globalThis.fetch=async()=>new Response('offline',{status:503});
    const env={ASSETS:{fetch:async url=>{
      assert.equal(url.pathname,'/nav-backup/101762.json');
      return Response.json({backup:true});
    }}};
    const r=await worker.fetch(request,env);
    assert.equal(r.headers.get('X-NAV-Source'),'backup');
    assert.equal(r.headers.get('Cache-Control'),'no-store');
    assert.equal((await r.json()).backup,true);
    assert.equal((await worker.fetch(new Request('https://example.com/stride/api/mf/123456/'),env)).status,404);
  } finally {globalThis.fetch=original;}
});
