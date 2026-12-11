const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { feedback } = require('./feedback-harness.js');
for (const value of ['', '   ', 'Ок', 'я'.repeat(4), 'я'.repeat(301)]) {
  const app = feedback(); app.fill(); app.input('message', value);
  const event = app.submit();
  assert.equal(event.defaultPrevented, true);
  assert.equal(app.element('feedback-message-error').textContent, 'Введите сообщение от 5 до 300 символов');
  assert.equal(app.element('feedback-message').value, value);
  assert.equal(app.element('feedback-name').value, 'Анна');
  assert.equal(app.document.activeElement.id, 'feedback-message');
  assert.equal(app.element('feedback-submit').disabled, true);
  assert.equal(app.element('feedback-form').resets, undefined);
}
for (const value of ['я'.repeat(5), 'я'.repeat(300), '  Привет  ', '<b>текст</b>']) {
  const app = feedback(); app.fill(); app.input('message', value);
  assert.equal(app.element('feedback-submit').disabled, false);
  app.submit();
  assert.equal(app.element('feedback-status').textContent, 'Спасибо, сообщение получено');
  for (const id of ['name', 'email', 'phone', 'message']) {
    assert.equal(app.element('feedback-' + id).value, '');
    assert.equal(app.element('feedback-' + id + '-error').hidden, true);
  }
  assert.equal(app.element('feedback-submit').disabled, true);
  app.submit();
  assert.equal(app.element('feedback-status').textContent, '');
  assert.equal(app.document.activeElement.id, 'feedback-name');
}
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
assert.match(html, /<script src="script.js" defer><\/script>/);
assert.match(html, /<button id="feedback-submit"[^>]*disabled/);
assert.match(html, /<form id="feedback-form"[^>]*novalidate/);
const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
assert.doesNotMatch(source, /feedback-form|validateFeedback/);
const tag = html.match(/<input id="feedback-phone"[^>]*>/)[0];
const pattern = new RegExp('^(?:' + tag.match(/pattern="([^"]+)"/)[1] + ')$', 'v');
assert.equal(pattern.test('+7 (701) 1234567'), true);
assert.equal(pattern.test('+ 7 (701) 123 45 67'), false);
console.log('PASS feedback message: boundaries, submit guard, native reset, disabled state, isolated script and matching HTML pattern.');
