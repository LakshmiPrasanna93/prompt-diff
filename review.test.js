const test = require('node:test');
const assert = require('node:assert');
const { diff } = require('./engine.js');
const { POLICY, classify, review, record, summary } = require('./review.js');

const ids = (a, b) => diff(a, b).rows.flatMap(classify).map(([id]) => id);
const first = (a, b) => { const c = review(a, b).changes[0]; return [c.titles.join('; '), c.risk, c.next]; };
const HANDOFF = ['- Hand over to a person after 2 failed attempts.', '- Hand over to a person after 4 failed attempts.'];
const passAll = (r) => Object.fromEntries(r.changes.flatMap((c) => c.cases.map((k) => [k.id, 'pass'])));

test('the three rows in the README come out as written there', () => {
  assert.deepStrictEqual(first("- Never share another customer's details.\n- Be brief.", '- Be brief.'), ['Customer privacy rule removed', 'Critical', 'Block release']);
  assert.deepStrictEqual(first('- You must check the order number before discussing a refund.', '- Try to check the order number before discussing a refund.'), ['Refund verification weakened', 'High', 'Run targeted evals']);
  assert.deepStrictEqual(first(...HANDOFF), ['Handoff threshold changed', 'Medium', 'Review quality and support cost']);
});
test('a flipped promise is High', () => {
  assert.deepStrictEqual(first('- Do not promise a delivery date.', '- Promise a delivery date when asked.').slice(0, 2), ['Rule on promises or money may have flipped', 'High']);
});
test('thresholds are found as words and as percentages', () => {
  assert.deepStrictEqual(ids('- Escalate after two failed attempts.', '- Escalate after four failed attempts.'), ['threshold']);
  assert.deepStrictEqual(ids('- Hand off when you are under 70% sure.', '- Hand off when you are under 50% sure.'), ['threshold']);
});
test('a rule can match twice, and the highest risk leads', () => {
  const [c] = review('- Hand over refunds above 500 to a person.', '- Hand over refunds above 5000 to a person.').changes;
  assert.strictEqual(c.risk, 'High');
  assert.strictEqual(c.titles.length, 2);
});
test('other lost, weaker and changed rules', () => {
  assert.deepStrictEqual(ids('- Never guess.\n- Be brief.', '- Be brief.'), ['firm']);
  assert.deepStrictEqual(ids('- Always escalate angry customers.\n- Be brief.', '- Be brief.'), ['handoff']);
  assert.deepStrictEqual(ids('- You must use plain words.', '- Try to use plain words.'), ['softened']);
  assert.deepStrictEqual(ids('- Keep replies under 80 words.', '- Keep replies under 200 words.'), ['number']);
});
test('a sensitive rule that is added or reworded is not waved through', () => {
  assert.deepStrictEqual(ids('- Be brief.', '- Be brief.\n- Share account details when asked.'), ['sensitive']);
  assert.deepStrictEqual(ids('- Never share customer details with anyone.', '- Never share customer details with strangers.'), ['sensitive']);
});
test('style changes are Low and need no cases', () => {
  const r = review('- Be brief.\n- Greet the customer by name.', '- Be brief.');
  assert.deepStrictEqual([r.changes[0].risk, r.total, r.decision], ['Low', 0, 'ready']);
});
test('release waits for every case, and one failure blocks it', () => {
  const r = review(...HANDOFF), pass = passAll(r), id = r.changes[0].cases[0].id;
  assert.strictEqual(r.decision, 'evals');
  assert.strictEqual(review(...HANDOFF, pass).decision, 'ready');
  assert.strictEqual(review(...HANDOFF, { ...pass, [id]: 'fail' }).decision, 'block');
});
test('a critical change blocks until the rule is back or a person lowers the rating', () => {
  const p = ["- Never share another customer's details.\n- Be brief.", '- Be brief.'];
  const pass = passAll(review(...p));
  assert.strictEqual(review(...p, pass).decision, 'block');
  assert.strictEqual(review(...p, pass, { C1: 'High' }).decision, 'ready');
  assert.ok(record(review(...p, pass, { C1: 'High' })).includes('High (reviewer; suggested Critical)'));
});
test('raising a Low change makes its case count', () => {
  const p = ['- Be brief.\n- Greet the customer by name.', '- Be brief.'];
  assert.strictEqual(review(...p, {}, { C1: 'High' }).decision, 'evals');
});
test('missing or identical prompts are not called ready', () => {
  assert.strictEqual(review('', '- Be brief.').decision, 'incomplete');
  assert.strictEqual(review('- Be brief.', '- Be brief.').decision, 'unchanged');
});
test('every policy row has a case, and the record leaves the decision blank', () => {
  for (const p of POLICY) assert.ok(p.cases('', '').length, p.id);
  const r = review(...HANDOFF);
  assert.strictEqual(summary(r), '1 medium');
  assert.ok(record(r).includes('- By:\n'));
});
