// Store dated public history in the build only. Never estimate a missing NAV.
import {mkdir,writeFile} from 'node:fs/promises';
import mapping from '../config/fund-mfapi-map.json' with {type:'json'};
import {navHistory} from '../cloudflare/nav-history.mjs';

const dest = 'out/nav-backup';
await mkdir(dest,{recursive:true});
let count=0;
for (const {schemeCode} of mapping.funds) {
  const response=await navHistory(new Request('https://localhost/'),schemeCode,mapping.funds);
  if(!response.ok) continue;
  const data=await response.json();
  if(!/\bregular\b.*\bgrowth\b/i.test(data.meta.scheme_name)||/\bdirect\b/i.test(data.meta.scheme_name)) continue;
  await writeFile(dest+'/'+schemeCode+'.json',JSON.stringify({...data,backup:true}));
  count++;
}
console.log('Prepared dated fund histories:',count,'of',mapping.funds.length);
if(count!==mapping.funds.length) process.exitCode=1;
