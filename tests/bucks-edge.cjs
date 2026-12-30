const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const ts=require('typescript');
(async()=>{
 const context=await import('../supabase/functions/guide/context.ts');
 const owner='11111111-1111-1111-1111-111111111111',other='22222222-2222-2222-2222-222222222222';
 let activeUser=owner,handler;
 const rows={
  onboarding:[{user_id:owner,adult_confirmed:true,answers:['A safety net','More than 7 years','Not started yet','I have a stable surplus','I could wait if my goal allows'],updated_at:'2026-12-28T00:00:00Z'}],
  bucks_entitlements:[{user_id:owner,enabled:true},{user_id:other,enabled:true}],
  stride_financial_profiles:[],
  manual_holdings:[{id:'holding-1',user_id:owner,payload:{name:'A',invested:100,value:60,asOf:'2026-12-28'},updated_at:'2026-12-28T00:00:00Z'},{id:'holding-2',user_id:owner,payload:{name:'B',invested:100,value:40,asOf:'2026-12-28'},updated_at:'2026-12-28T00:00:00Z'}],
  stride_goals:[],stride_habits:[],bucks_threads:[],bucks_messages:[]
 };
 const createClient=(_url,key)=>({auth:{getUser:async()=>({data:{user:activeUser?{id:activeUser}:null},error:null})},rpc:async()=>({data:true,error:null}),from(table){
  const admin=key==='server';let filters=[],order=null,limit=null,inserted=null;
  const evaluate=()=>{let data;
   if(inserted){data=(Array.isArray(inserted)?inserted:[inserted]).map((row,index)=>({...row,id:row.id||crypto.randomUUID(),sequence:rows[table].length+index+1,created_at:new Date().toISOString()}));rows[table].push(...data)}
   else{data=rows[table].filter(row=>(admin||row.user_id===activeUser)&&filters.every(([field,value])=>row[field]===value));if(order)data.sort((a,b)=>String(a[order.field]||'').localeCompare(String(b[order.field]||''))*(order.ascending?1:-1));if(limit!==null)data=data.slice(0,limit)}
   return {data,error:null};
  };
  const builder={select(){return this},eq(field,value){filters.push([field,value]);return this},order(field,options){order={field,ascending:options?.ascending!==false};return this},limit(value){limit=value;return this},insert(value){inserted=value;return this},async maybeSingle(){const result=evaluate();return {...result,data:result.data[0]||null}},async single(){const result=evaluate();return {...result,data:result.data[0]||null}},then(resolve,reject){return Promise.resolve(evaluate()).then(resolve,reject)}};
  return builder;
 }});
 const code=readFileSync('supabase/functions/guide/index.ts','utf8').replace(/^import .*?;\r?\n/gm,'');
 const js=ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.None}}).outputText;
 new Function('Deno','createClient','fetch','answerBucks','assembleBucksContext',js)({env:{get:key=>({ALLOWED_ORIGINS:'https://example.com',SUPABASE_URL:'https://example.supabase.co',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'server'})[key]},serve:fn=>handler=fn},createClient,async()=>{throw Error('No provider call expected')},context.answerBucks,context.assembleBucksContext);
 const call=async body=>{const response=await handler(new Request('https://example.com/functions/v1/guide',{method:'POST',headers:{origin:'https://example.com',authorization:'Bearer test','content-type':'application/json'},body:JSON.stringify(body)}));return {status:response.status,body:await response.json()}};
 assert.equal((await call({question:'How concentrated are my holdings?'})).status,400);
 const first=await call({question:'How concentrated are my holdings?',consent:true});
 assert.equal(first.status,200);assert.match(first.body.text,/60\.0%/);assert.equal(first.body.mode,'contextual_builtin');
 assert.deepEqual(rows.bucks_messages.find(message=>message.role==='user').source_ids,[]);
 const history=await call({action:'history'});assert.equal(history.status,200);assert.equal(history.body.messages.length,2);assert.equal(history.body.thread_id,first.body.thread_id);
 assert.deepEqual(history.body.messages.find(message=>message.role==='bucks').source_ids,['largest-holding-share']);
 activeUser=other;
 assert.equal((await call({question:'Show my holdings',thread_id:first.body.thread_id})).status,404);
 assert.equal((await call({action:'history'})).body.messages.length,0);
 rows.bucks_entitlements=rows.bucks_entitlements.filter(row=>row.user_id!==other);
 assert.equal((await call({question:'What is next?'})).status,403);
 activeUser=null;assert.equal((await call({question:'What is next?'})).status,401);
 console.log('PASS: Bucks chat, saved history, private-thread isolation, invitation gate and auth guard.');
})().catch(error=>{console.error(error);process.exit(1)});
