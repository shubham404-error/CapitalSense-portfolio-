const {readFileSync}=require('node:fs');
const ts=require('typescript');
const assert=require('node:assert/strict');
const source=readFileSync('lib/cas-import.ts','utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText.replaceAll('import.meta.url',JSON.stringify('file:///cas-import.ts'));
const moduleBox={exports:{}};
new Function('module','exports','require',compiled)(moduleBox,moduleBox.exports,require);
const {parseCasText,CasError}=moduleBox.exports;
const detailed=parseCasText(`Consolidated Account Statement as on 15-Nov-2026
Folio No: 12345678 / 90 PAN: ABCDE1234F
HINFG - HDFC Infrastructure Fund - Direct Plan - Growth (Non-Demat) - ISIN: INF179K01GF8 Registrar : CAMS
Closing Unit Balance: 50.166
NAV on 15-Nov-2026: INR 112.1222
Total Cost Value: INR 4,700.00
Market Value on 15-Nov-2026: INR 5,624.71`);
assert.equal(detailed.provider,'CAMS');assert.equal(detailed.asOf,'2026-11-15');assert.equal(detailed.funds.length,1);assert.equal(detailed.funds[0].invested,4700);assert.equal(detailed.funds[0].value,5624.71);assert(!JSON.stringify(detailed).includes('ABCDE1234F'));assert(!JSON.stringify(detailed).includes('12345678'));
const summary=parseCasText(`Statement as on 15-Nov-2026
51069177701/0 INF966L01986 166TPDGG - quant ELSS Tax Saver Fund - Direct Plan (Non Demat) 2,041.600 5.290 13-Nov-2026 474.2027 2,508.53 KFINTECH
51070168713/0 INF966L01986 166TPDGG - quant ELSS Tax Saver Fund - Direct Plan (Non Demat) 2,500.000 5.644 13-Nov-2026 474.2027 2,676.40 KFINTECH`);
assert.equal(summary.funds.length,1);assert.equal(summary.funds[0].value,5184.93);assert.equal(summary.funds[0].invested,4541.6);assert.equal(summary.funds[0].asOf,'2026-11-13');assert(summary.warnings.some(w=>w.includes('Multiple folios')));
assert.throws(()=>parseCasText('no valuation rows'),CasError);
console.log('PASS: Paisaan CAMS/KFintech extraction, folio merge, identifiers discarded, unsupported input.');
