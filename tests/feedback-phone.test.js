const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { boot } = require('./cards.test.js');
const message = 'Введите номер в формате + 7 (ХХХ) ХХХ ХХ ХХ';
const fields = ['feedback-name', 'feedback-email', 'feedback-phone', 'feedback-message'];

// Создаёт изолированную форму с настоящим обработчиком приложения.
function feedback() {
  const app = boot();
  for (const id of fields) app.document.querySelector(`#${id}`);
  const form = app.ids['#feedback-form'];
  for (const id of ['name', 'email', 'phone', 'message']) app.document.querySelector(`#feedback-${id}-error`).hidden = true;
  app.ids['#feedback-name'].value = 'Анна';
  app.ids['#feedback-email'].value = 'anna@example.com';
  app.ids['#feedback-message'].value = 'Привет';
  form.reset = () => {
    form.resets = (form.resets || 0) + 1;
    for (const id of fields) app.ids[`#${id}`].value = '';
  };
  return app;
}

for (const value of ['87011234567', '+7 (701) 123-45-67', '+ 7 (701) 123 45',
  '+ 7 (ХХХ) ХХХ ХХ ХХ', '+ 7 (701)  123 45 67', '+ 7 (７01) 123 45 67',
  '+ 7 (701) 123 45 678', '+ 7 (701) 123 45 67\nлишнее']) {
  const app = feedback();
  for (const id of ['feedback-name', 'feedback-message']) app.ids[`#${id}`].value = 'Черновик';
  const phone = app.ids['#feedback-phone'];
  phone.value = value;
  app.ids['#feedback-status'].textContent = 'Спасибо, сообщение получено';
  const before = JSON.stringify([...app.store]);
  let prevented = false;
  app.ids['#feedback-form'].handlers.submit({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(app.ids['#feedback-phone-error'].textContent, message);
  assert.equal(phone.attrs['aria-invalid'], 'true');
  assert.equal(phone.value, value);
  assert.equal(app.document.activeElement, phone);
  assert.equal(app.ids['#feedback-name'].value, 'Черновик');
  assert.equal(app.ids['#feedback-form'].resets, undefined);
  assert.equal(app.ids['#feedback-status'].textContent, '');
  assert.equal(JSON.stringify([...app.store]), before);
  phone.handlers.input();
  assert.equal(app.ids['#feedback-phone-error'].hidden, false);
  phone.value = '+ 7 (701) 123 45 67';
  phone.handlers.input();
  assert.equal(app.ids['#feedback-phone-error'].hidden, true);
  assert.equal(phone.attrs['aria-invalid'], 'false');
}
for (const value of ['', '   ', '+ 7 (701) 123 45 67', '  + 7 (701) 123 45 67  ']) {
  const app = feedback();
  for (const id of ['feedback-name', 'feedback-message']) app.ids[`#${id}`].value = 'Черновик';
  app.ids['#feedback-phone'].value = value;
  const before = JSON.stringify([...app.store]);
  app.ids['#feedback-form'].handlers.submit({ preventDefault() {} });
  assert.equal(app.ids['#feedback-status'].textContent, 'Спасибо, сообщение получено');
  assert.equal(app.ids['#feedback-form'].resets, 1);
  for (const id of fields) assert.equal(app.ids[`#${id}`].value, '');
  assert.equal(JSON.stringify([...app.store]), before);
}
const app = feedback();
app.ids['#feedback-phone'].value = '87011234567';
app.ids['#feedback-form'].handlers.submit({ preventDefault() {} });
app.ids['#feedback-phone'].value = '';
app.ids['#feedback-phone'].handlers.input();
assert.equal(app.ids['#feedback-phone-error'].hidden, true);
app.ids['#feedback-email'].value = 'ТестUser+tag_1@example-site.com!';
app.ids['#feedback-email'].handlers.input();
assert.equal(app.ids['#feedback-email'].value, 'ТестUser+tag_1@example-site.com!');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const phoneTag = html.match(/<input id="feedback-phone"[^>]*>/)[0];
const pattern = new RegExp('^(?:' + phoneTag.match(/pattern="([^"]+)"/)[1] + ')$', 'v');
assert.equal(pattern.test('+ 7 (701) 123 45 67'), true);
assert.equal(pattern.test('+7 (701) 123-45-67'), false);
assert.match(phoneTag, /type="tel"/);
assert.doesNotMatch(phoneTag, /inputmode="numeric"/);
console.log('PASS: strict feedback phone format, exact error, focus, correction, blank number, four-field reset, unchanged storage and email draft preservation.');
