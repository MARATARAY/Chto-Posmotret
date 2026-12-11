const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { boot } = require('./cards.test.js');
const fields = ['name', 'email', 'phone', 'message'];
const error = 'Введите сообщение от 5 до 300 символов';

// Готовит форму с корректными остальными полями и моделью сброса.
function feedback() {
  const app = boot();
  for (const id of fields) app.document.querySelector(`#feedback-${id}-error`).hidden = true;
  app.ids['#feedback-name'].value = 'Анна';
  app.ids['#feedback-email'].value = 'anna@example.com';
  // Очищает четыре поля, как нативный form.reset().
  app.ids['#feedback-form'].reset = () => {
    app.ids['#feedback-form'].resets = (app.ids['#feedback-form'].resets || 0) + 1;
    for (const id of fields) app.ids[`#feedback-${id}`].value = '';
  };
  return app;
}
for (const value of ['', '   ', 'Ок', 'я'.repeat(4), 'я'.repeat(301)]) {
  const app = feedback();
  const message = app.ids['#feedback-message'];
  message.value = value;
  const before = JSON.stringify([...app.store]);
  app.ids['#feedback-form'].handlers.submit({ preventDefault() {} });
  assert.equal(app.ids['#feedback-message-error'].textContent, error);
  assert.equal(app.ids['#feedback-message-error'].hidden, false);
  assert.equal(message.attrs['aria-invalid'], 'true');
  assert.equal(message.value, value);
  assert.equal(app.ids['#feedback-name'].value, 'Анна');
  assert.equal(app.document.activeElement, message);
  assert.equal(app.ids['#feedback-form'].resets, undefined);
  assert.equal(app.ids['#feedback-status'].textContent, '');
  assert.equal(JSON.stringify([...app.store]), before);
  message.value = 'Ок';
  message.handlers.input();
  assert.equal(app.ids['#feedback-message-error'].hidden, false);
  message.value = 'Привет';
  message.handlers.input();
  assert.equal(app.ids['#feedback-message-error'].hidden, true);
  assert.equal(message.attrs['aria-invalid'], 'false');
}
for (const value of ['я'.repeat(5), 'я'.repeat(300), '   Привет   ', 'Первая\nВторая', '<b>текст</b>']) {
  for (const phone of ['', '+ 7 (701) 123 45 67']) {
    const app = feedback();
    app.ids['#feedback-message'].value = value;
    app.ids['#feedback-phone'].value = phone;
    const before = JSON.stringify([...app.store]);
    app.ids['#feedback-form'].handlers.submit({ preventDefault() {} });
    assert.equal(app.ids['#feedback-status'].textContent, 'Спасибо, сообщение получено');
    assert.equal(app.ids['#feedback-form'].resets, 1);
    for (const id of fields) {
      assert.equal(app.ids[`#feedback-${id}`].value, '');
      assert.equal(app.ids[`#feedback-${id}-error`].hidden, true);
      assert.equal(app.ids[`#feedback-${id}`].attrs['aria-invalid'], 'false');
    }
    assert.equal(JSON.stringify([...app.store]), before);
    app.ids['#feedback-form'].handlers.submit({ preventDefault() {} });
    assert.equal(app.ids['#feedback-status'].textContent, '');
    assert.equal(app.document.activeElement, app.ids['#feedback-name']);
    assert.equal(app.ids['#feedback-phone-error'].hidden, true);
  }
}
const app = feedback();
app.ids['#feedback-email'].value = 'user@ mail.ru';
app.ids['#feedback-email'].handlers.input();
assert.equal(app.ids['#feedback-email'].value, 'user@ mail.ru');
app.ids['#feedback-message'].value = 'Привет';
app.ids['#feedback-form'].handlers.submit({ preventDefault() {} });
assert.equal(app.ids['#feedback-email-error'].textContent, 'Введите корректный E-mail');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
assert.match(html, /<form id="feedback-form"[^>]*novalidate/);
assert.match(html, /<textarea id="feedback-message"[^>]*aria-describedby="feedback-message-error"/);
console.log('PASS: feedback message mandatory/5–300, exact error, correction, optional phone, four-field reset, empty resubmit, preserved email spaces and storage.');
