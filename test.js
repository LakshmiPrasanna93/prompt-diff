const test = require('node:test');
const assert = require('node:assert');
const { rules, force, diff, tokens } = require('./engine.js');

test('splits bullets, numbers and sentences into rules, and skips headings', () => {
  assert.deepStrictEqual(rules('# Tone\n- Be brief. Use plain words.\n2) Never guess.'), ['Be brief.', 'Use plain words.', 'Never guess.']);
});
test('the same prompt has no changes', () => {
  const p = '- Never guess.\n- Reply in two sentences.';
  const d = diff(p, p);
  assert.deepStrictEqual(d.counts, { same: 2, changed: 0, lost: 0, added: 0 });
  assert.strictEqual(d.risks, 0);
});
test('moving a rule is not a change', () => {
  const d = diff('- Never guess.\n- Reply in two sentences.', '- Reply in two sentences.\n- Never guess.');
  assert.strictEqual(d.counts.same, 2);
});
test('finds a lost rule and marks firm ones as a risk', () => {
  const d = diff('- Never share account numbers.\n- Greet the customer by name.', '- Greet the customer by name.');
  assert.strictEqual(d.counts.lost, 1);
  assert.strictEqual(d.risks, 1);
});
test('finds an added rule', () => {
  assert.strictEqual(diff('- Be brief.', '- Be brief.\n- Offer a link to the help page.').counts.added, 1);
});
test('notices weaker wording', () => {
  const d = diff('- You must confirm the order number before a refund.', '- Try to confirm the order number before a refund.');
  assert.strictEqual(d.counts.changed, 1);
  assert.ok(d.rows[0].notes.some((n) => n.kind === 'softer' && n.risk));
});
test('notices a flipped meaning', () => {
  const d = diff('- Do not offer refunds over email.', '- Offer refunds over email.');
  assert.ok(d.rows[0].notes.some((n) => n.kind === 'flipped'));
});
test('notices a changed number', () => {
  const d = diff('- Escalate after 2 failed attempts.', '- Escalate after 5 failed attempts.');
  assert.ok(d.rows[0].notes.some((n) => n.kind === 'number' && n.text.includes('2 to 5')));
});
test('soft words beat firm ones', () => {
  assert.strictEqual(force('Always ask, if possible'), 1);
  assert.strictEqual(force('Always ask'), 3);
});
test('a lost rule is shown where it used to be', () => {
  const d = diff('- Greet them.\n- Never guess prices.\n- Close politely.', '- Greet them.\n- Close politely.');
  assert.deepStrictEqual(d.rows.map((r) => r.type), ['same', 'lost', 'same']);
});
test('empty prompts are safe', () => {
  assert.deepStrictEqual(diff('', '').rows, []);
  assert.strictEqual(tokens(''), 0);
});
