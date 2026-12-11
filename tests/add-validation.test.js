const assert = require('node:assert/strict');
const { boot } = require('./cards.test.js');
const valid = { title: 'Начало', category: 'Фильм', year: '2026', duration: '120', comment: '' };
const titleError = 'Введите название фильма или сериала';
const yearError = 'Укажите корректный год с 1895 по 2026';
const commentError = 'Заметка не должна превышать 200 символов';

for (const [field, input, message] of [
  ['title', '', titleError], ['title', '   ', titleError], ['title', 'я'.repeat(101), titleError],
  ['category', '', 'Выберите категорию'], ['category', 'Другое', 'Выберите категорию'],
  ['year', '1800', yearError], ['year', '2099', yearError], ['year', 'абв', yearError],
  ['year', '2020.5', yearError], ['year', '-1', yearError], ['year', 'Infinity', yearError],
  ['comment', 'я'.repeat(205), commentError], ['comment', 'я'.repeat(201), commentError],
]) {
  const app = boot();
  const before = app.store.get('kadr.watchlist.v1');
  app.submit({ ...valid, [field]: input });
  const id = field === 'title' ? 'movie-query' : field;
  assert.equal(app.store.get('kadr.watchlist.v1'), before);
  assert.equal(app.ids[`#${id}-error`].textContent, message);
  assert.equal(app.ids[`#${id}-error`].hidden, false);
  assert.equal(app.document.activeElement, app.ids[`#${id}`]);
  assert.equal(app.ids['#title-form'].values[field], input);
}

for (const year of ['', '   ', '1895', '2026']) {
  for (const length of [1, 100]) {
    const app = boot();
    app.submit({ ...valid, title: '  ' + 'я'.repeat(length) + '  ', year, comment: '  ' + 'з'.repeat(200) + '  ' });
    assert.equal(app.saved()[0].title.length, length);
    assert.equal(app.saved()[0].comment.length, 200);
    assert.equal(app.saved()[0].year, year.trim());
    assert.equal(app.count(), '4');
  }
}

const badNumber = boot();
badNumber.ids['#year'].validity = { badInput: true };
badNumber.submit({ ...valid, year: '' });
assert.equal(badNumber.ids['#year-error'].textContent, yearError);
assert.equal(badNumber.count(), '3');
badNumber.ids['#year'].validity.badInput = false;
badNumber.ids['#year'].handlers.input();
assert.equal(badNumber.ids['#year-error'].hidden, true);

const multiple = boot();
multiple.submit({ ...valid, title: ' ', category: '', year: '1800', comment: 'з'.repeat(205) });
assert.equal(multiple.document.activeElement, multiple.ids['#movie-query']);
multiple.ids['#movie-query'].value = '   ';
multiple.ids['#movie-query'].handlers.input();
assert.equal(multiple.ids['#movie-query-error'].hidden, false);
for (const [id, value, event] of [
  ['movie-query', 'Начало', 'input'], ['category', 'Сериал', 'change'],
  ['year', '1895', 'input'], ['comment', 'Заметка', 'input'],
]) {
  multiple.ids[`#${id}`].value = value;
  multiple.ids[`#${id}`].handlers[event]();
  assert.equal(multiple.ids[`#${id}-error`].hidden, true);
  assert.equal(multiple.ids[`#${id}`].attrs['aria-invalid'], 'false');
  if (id === 'movie-query') assert.equal(multiple.ids['#year-error'].hidden, false);
}
multiple.submit(valid);
assert.equal(multiple.count(), '4');
assert.equal(multiple.ids['#title-form'].resets, 1);
const reloaded = boot(null, { entries: multiple.saved() });
assert.equal(reloaded.saved()[0].title, valid.title);
console.log('PASS: add validation, exact errors, boundaries, trim, badInput, field correction, focus, storage and reload.');
