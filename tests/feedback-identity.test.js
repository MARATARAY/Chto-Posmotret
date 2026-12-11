const assert = require('node:assert/strict');
const { feedback } = require('./feedback-harness.js');
const app = feedback();
assert.equal(app.element('feedback-submit').disabled, true);
for (const id of ['name', 'email', 'phone', 'message']) assert.equal(app.element('feedback-' + id + '-error').hidden, true);
for (const [input, expected] of [['Иван123!', 'Иван'], ['Арай Әлия', 'Арай Әлия'], ['John-Smith', 'John-Smith'], ['Анна🙂中123', 'Анна']]) {
  app.input('name', input); assert.equal(app.element('feedback-name').value, expected);
}
for (const [input, expected] of [['Тестuser+tag@domain.com', 'usertag@domain.com'], ['a b@example.com', 'ab@example.com'], ['a_1-2@example.com', 'a_1-2@example.com']]) {
  app.input('email', input); assert.equal(app.element('feedback-email').value, expected);
}
for (const value of ['', ' ', 'А', 'я'.repeat(51), 'Анна--Мария']) {
  app.fill(); app.input('name', value);
  assert.equal(app.element('feedback-name-error').textContent, 'Введите имя от 2 до 50 символов');
  assert.equal(app.element('feedback-submit').disabled, true);
}
for (const value of ['test@', 'user.mail.ru', 'a@@b.co', '.a@b.co', 'a..b@c.co', 'a@-b.co', 'a'.repeat(243) + '@example.com']) {
  app.fill(); app.input('email', value);
  assert.equal(app.element('feedback-email-error').textContent, 'Введите корректный E-mail');
  assert.equal(app.element('feedback-submit').disabled, true);
}
for (const name of ['Ан', 'я'.repeat(50), '  Арай Әлия  ']) {
  app.fill(); app.input('name', name);
  assert.equal(app.element('feedback-submit').disabled, false);
}
app.input('email', 'a'.repeat(242) + '@example.com');
assert.equal(app.element('feedback-submit').disabled, false);
app.input('name', 'А'); app.input('email', 'test@');
app.input('name', 'Анна');
assert.equal(app.element('feedback-name-error').hidden, true);
assert.equal(app.element('feedback-email-error').hidden, false);
app.submit(); assert.equal(app.document.activeElement.id, 'feedback-email');
app.input('email', 'anna@example.com', 'change');
assert.equal(app.element('feedback-submit').disabled, false);
console.log('PASS feedback identity: sanitization, Cyrillic/Latin, boundaries, validation, independent errors, change/autofill and disabled.');
