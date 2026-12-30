const assert = require('node:assert/strict');
(async()=>{
 const {assembleBucksContext,answerBucks}=await import('../supabase/functions/guide/context.ts');
 const base={today:'2026-12-28',onboarding:{answers:['A safety net','More than 7 years','Not started yet','I have a stable surplus','I could wait if my goal allows'],updated_at:'2026-12-28T10:00:00Z'},profile:{monthly_income:100000,essentials:40000,debt_emi:10000,liquid_savings:120000,updated_at:'2026-12-28T10:00:00Z'},holdings:[{id:'holding-1',payload:{name:'Example A',invested:50000,value:60000,asOf:'2026-12-24'},updated_at:'2026-12-28T10:00:00Z'},{id:'holding-2',payload:{name:'Example B',invested:30000,value:40000,asOf:'2026-12-24'},updated_at:'2026-12-28T10:00:00Z'}],goals:[{id:'goal-1',name:'Home',target:1000000,current_savings:100000,deadline:'2032-01-01',status:'active',updated_at:'2026-12-28T10:00:00Z'}],habits:[{id:'habit-1',name:'Review',next_check_in:'2026-12-27',last_completed_at:null,status:'active',updated_at:'2026-12-28T10:00:00Z'}]};
 const context=assembleBucksContext(base);
 assert.equal(context.schema_version,1);
 assert.equal(context.observations.find(x=>x.id==='largest-holding-share').value,60);
 assert.equal(context.observations.find(x=>x.id==='buffer-months').value,3);
 assert.equal(context.observations.find(x=>x.id==='reported-monthly-room').value,50000);
 assert.match(answerBucks('How concentrated is my portfolio?',context).text,/60\.0%/);
 assert.match(answerBucks('Should I sell this fund?',context).text,/can’t choose a fund/);
 assert.match(answerBucks('How is my emergency buffer?',context).text,/3\.0 months/);
 assert.match(answerBucks('What habit is due?',context).text,/1 have a check-in/);
 const partial=assembleBucksContext({...base,holdings:base.holdings.map((h,i)=>i?{...h,payload:{...h.payload,value:null}}:h)});
 assert.equal(partial.observations.some(x=>x.id==='largest-holding-share'),false);
 assert.match(answerBucks('Is my portfolio concentrated?',partial).text,/calculate a reliable concentration/);
 console.log('PASS: structured context, deterministic observations, missing-value restraint, and contextual answers.');
})().catch(e=>{console.error(e);process.exit(1)});
