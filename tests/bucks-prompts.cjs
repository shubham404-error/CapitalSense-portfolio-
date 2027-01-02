const assert = require('node:assert/strict');
(async () => {
  const { bucksPrompts } = await import('../lib/bucks-prompts.ts');
  const turns = (question, answer = 'Saved context reviewed.') => [{ role: 'user', content: question }, { role: 'bucks', content: answer }];
  for (const [question, expected] of [
    ['How do my goals and habits connect?', /goal|habit|buffer/i],
    ['How concentrated are my holdings?', /holdings|goal|buffer/i],
    ['What does my emergency buffer show?', /buffer|monthly|goal/i],
    ['Which habit is due?', /habit|goal|buffer/i],
  ]) {
    const result = bucksPrompts(turns(question));
    assert.equal(result.length, 3);
    assert.equal(new Set(result).size, 3);
    assert(result.every(prompt => expected.test(prompt)), question);
    assert(!result.includes(question), 'immediate follow-up should not repeat the question');
  }
  assert.equal(bucksPrompts([]).length, 3);
  assert.equal(bucksPrompts(turns('Which saved goal has the nearest deadline?'))[0], 'How do my habits connect to my goals?');
  console.log('PASS: Bucks offers three distinct rule-backed follow-ups for goals, habits, holdings and foundation, without repeating the latest question.');
})().catch(error => { console.error(error); process.exit(1); });
