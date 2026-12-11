const assert = require('node:assert/strict');
const { boot } = require('./cards.test.js');
const fields = ['name', 'email', 'phone', 'message'];
const nameError = 'Введите имя от 2 до 50 символов';
const emailError = 'Введите корректный E-mail';

// Готовит отдельную форму с корректными обязательными полями.
function feedback() {
  const app = boot();
  for (const id of fields) app.document.querySelector(`#feedback-${id}`);
  for (const id of ['name', 'email', 'phone', 'message']) app.document.querySelector(`#feedback-${id}-error`).hidden = true;
  app.ids['#feedback-name'].value = 'Анна-Мария Иванова';
  app.ids['#feedback-email'].value = 'User+tag_1@example-site.com';
  app.ids['#feedback-message'].value = 'Черновик';
  // Моделирует нативный сброс четырёх полей.
  app.ids['#feedback-form'].reset = () => {
    app.ids['#feedback-form'].resets = (app.ids['#feedback-form'].resets || 0) + 1;
    for (const id of fields) app.ids[`#feedback-${id}`].value = '';
  };
  return app;
}

for (const [field, value, error] of [
  ['name', '', nameError], ['name', '   ', nameError], ['name', 'А', nameError],
  ...['Иван2', 'Анна!', '-Анна', 'Анна-', 'Анна--Мария', 'Анна  Иванова', 'Анна -Мария', "O'Neil", '🙂', 'я'.repeat(51)].map(value => ['name', value, nameError]),
  ['email', '', emailError], ['email', '   ', emailError],
  ...['name', '@example.com', 'name@', 'a@@example.com', '.a@example.com', 'a.@example.com', 'a..b@example.com', 'a@-example.com', 'a@example-.com', 'a@example', 'a@ex..com', 'a@ex_ample.com', 'a b@example.com', 'кино@example.com', 'a@пример.com', 'a\nb@example.com'].map(value => ['email', value, emailError]),
  ['email', 'a'.repeat(243) + '@example.com', emailError],
]) {
  const app = feedback();
  const input = app.ids[`#feedback-${field}`];
  input.value = value;
  app.ids['#feedback-status'].textContent = 'Спасибо, сообщение получено';
  const before = JSON.stringify([...app.store]);
  let prevented = false;
  app.ids['#feedback-form'].handlers.submit({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(app.ids[`#feedback-${field}-error`].textContent, error);
  assert.equal(input.attrs['aria-invalid'], 'true');
  assert.equal(input.value, value);
  assert.equal(app.document.activeElement, input);
  assert.equal(app.ids['#feedback-form'].resets, undefined);
  assert.equal(app.ids['#feedback-message'].value, 'Черновик');
  assert.equal(app.ids['#feedback-status'].textContent, '');
  assert.equal(JSON.stringify([...app.store]), before);
}
for (const name of ['Ан', 'я'.repeat(50), '  Анна-Мария Иванова  ', 'Арай Әлия', 'John Smith']) {
  for (const email of ['  a@b.co  ', 'User+tag_1@example-site.com', 'a'.repeat(242) + '@example.com']) {
    const app = feedback();
    app.ids['#feedback-name'].value = name;
    app.ids['#feedback-email'].value = email;
    const before = JSON.stringify([...app.store]);
    app.ids['#feedback-form'].handlers.submit({ preventDefault() {} });
    assert.equal(app.ids['#feedback-status'].textContent, 'Спасибо, сообщение получено');
    assert.equal(app.ids['#feedback-form'].resets, 1);
    for (const id of fields) assert.equal(app.ids[`#feedback-${id}`].value, '');
    assert.equal(JSON.stringify([...app.store]), before);
  }
}
const app = feedback();
app.ids['#feedback-name'].value = '';
app.ids['#feedback-email'].value = '';
app.ids['#feedback-phone'].value = '87011234567';
app.ids['#feedback-message'].value = 'Ок';
app.ids['#feedback-form'].handlers.submit({ preventDefault() {} });
assert.equal(app.document.activeElement, app.ids['#feedback-name']);
for (const id of ['name', 'email', 'phone', 'message']) assert.equal(app.ids[`#feedback-${id}-error`].hidden, false);
app.ids['#feedback-name'].value = 'Иван2';
app.ids['#feedback-name'].handlers.input();
assert.equal(app.ids['#feedback-name-error'].hidden, false);
app.ids['#feedback-name'].value = 'Иван';
app.ids['#feedback-name'].handlers.input();
assert.equal(app.ids['#feedback-name-error'].hidden, true);
assert.equal(app.ids['#feedback-email-error'].hidden, false);
app.ids['#feedback-form'].handlers.submit({ preventDefault() {} });
assert.equal(app.document.activeElement, app.ids['#feedback-email']);
app.ids['#feedback-email'].value = 'a@@b.co';
app.ids['#feedback-email'].handlers.input();
assert.equal(app.ids['#feedback-email-error'].hidden, false);
app.ids['#feedback-email'].value = 'ТестUser+tag_1@example-site.com!';
app.ids['#feedback-email'].handlers.input();
assert.equal(app.ids['#feedback-email'].value, 'ТестUser+tag_1@example-site.com!');
assert.equal(app.ids['#feedback-email-error'].hidden, false);
app.ids['#feedback-email'].value = 'User+tag_1@example-site.com';
app.ids['#feedback-email'].handlers.input();
assert.equal(app.ids['#feedback-email-error'].hidden, true);
app.ids['#feedback-form'].handlers.submit({ preventDefault() {} });
assert.equal(app.document.activeElement, app.ids['#feedback-phone']);
app.ids['#feedback-phone'].value = '';
app.ids['#feedback-phone'].handlers.input();
app.ids['#feedback-form'].handlers.submit({ preventDefault() {} });
assert.equal(app.document.activeElement, app.ids['#feedback-message']);
app.ids['#feedback-message'].value = 'Привет';
app.ids['#feedback-message'].handlers.input();
assert.equal(app.ids['#feedback-message-error'].hidden, true);
app.ids['#feedback-form'].handlers.submit({ preventDefault() {} });
assert.equal(app.ids['#feedback-status'].textContent, 'Спасибо, сообщение получено');
console.log('PASS: feedback name/email rules, 2/50/51 and 254/255 boundaries, exact errors, focus order, correction, draft preservation, reset, unchanged storage.');
