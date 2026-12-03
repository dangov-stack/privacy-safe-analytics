const test = require('node:test');
const assert = require('node:assert');
const { redactUrl } = require('../redact-url.js');

test('keeps campaign attribution untouched', () => {
  const u = 'https://example.com/a/?utm_source=linkedin&utm_medium=social&utm_campaign=launch&gclid=ABC123';
  assert.strictEqual(redactUrl(u), u);
});
test('redacts listed keys, any case', () => {
  assert.strictEqual(redactUrl('https://app.example.com/reset?Token=SYNTH-1&utm_campaign=x'),
    'https://app.example.com/reset?Token=(redacted)&utm_campaign=x');
  assert.strictEqual(redactUrl('https://app.example.com/invite?access_code=SYNTH-2&product=analytics'),
    'https://app.example.com/invite?access_code=(redacted)&product=analytics');
});
test('redacts email-looking values under any key, encoded or not', () => {
  assert.strictEqual(redactUrl('https://example.com/?ref=jane.doe%40example.com&utm_medium=email'),
    'https://example.com/?ref=(redacted)&utm_medium=email');
  assert.strictEqual(redactUrl('https://example.com/?email=jane.doe@example.com'),
    'https://example.com/?email=(redacted)');
});
test('drops the fragment and leaves bad input alone', () => {
  assert.strictEqual(redactUrl('https://example.com/p?x=1#token=abc'), 'https://example.com/p?x=1');
  assert.strictEqual(redactUrl('not a url'), 'not a url');
});
test('custom deny-list', () => {
  assert.strictEqual(redactUrl('https://example.com/?promo=SUMMER&code=1', ['promo']),
    'https://example.com/?promo=(redacted)&code=1');
});
