const { test } = require('node:test');
const assert = require('node:assert/strict');
const { boot } = require('./cards.test.js');

const entry = (id, createdAt, extra = {}) => ({
  id, title: `Тайтл ${id}`, createdAt, category: 'Фильм',
  status: 'planned', rating: null, comment: '', ...extra
});
const examples = [
  entry('a', 1000, { year: '2024', kpRating: 8.4, imdbRating: 7.2, duration: 120, durationUnit: 'minutes' }),
  entry('b', 2000, { year: '2020', kpRating: 7.9, imdbRating: 8.6, duration: 90, durationUnit: 'minutes' }),
  entry('c', 3000, { year: '2024', kpRating: 8.4, duration: 2, durationUnit: 'seasons' }),
  entry('d', 4000, { imdbRating: 0 })
];
const ids = app => app.list.children.map(card => card.dataset.id);
function sort(app, mode) {
  app.ids['#catalog-sort'].value = mode;
  app.ids['#catalog-sort'].handlers.change();
}

test('five modes match specification, preserve storage, count and selector focus', () => {
  const app = boot(null, { entries: examples });
  const before = [...app.store.entries()];
  assert.deepEqual(ids(app), ['d', 'c', 'b', 'a']);
  app.ids['#catalog-sort'].focus();
  for (let repeat = 0; repeat < 2; repeat++) {
    for (const [mode, expected] of [
      ['year', ['c', 'a', 'b', 'd']], ['kp', ['c', 'a', 'b', 'd']],
      ['imdb', ['b', 'a', 'd', 'c']], ['duration', ['b', 'a', 'c', 'd']],
      ['newest', ['d', 'c', 'b', 'a']]
    ]) {
      sort(app, mode);
      assert.deepEqual(ids(app), expected);
      assert.equal(app.count(), '4');
      assert.equal(app.document.activeElement, app.ids['#catalog-sort']);
      assert.equal(app.ids['#catalog-sort-hint'].hidden, mode !== 'duration');
    }
  }
  assert.deepEqual([...app.store.entries()], before);
  assert.equal(app.ids['.sort-note'].hidden, true);
  sort(app, 'imdb');
  const reloaded = boot(null, { entries: app.saved() });
  assert.equal(reloaded.ids['#catalog-sort'].value, 'newest');
  assert.deepEqual(ids(reloaded), ['d', 'c', 'b', 'a']);
});

test('numeric duration groups, invalid values, missing metadata and stable ties', () => {
  const app = boot(null, { entries: [
    entry('first-tie', 1000, { duration: 9, durationUnit: 'minutes', kpRating: 8 }),
    entry('second-tie', 1000, { duration: 9, durationUnit: 'minutes', kpRating: 8 }),
    entry('long', 2000, { duration: 120, durationUnit: 'minutes', kpRating: 10 }),
    entry('seasons', 3000, { duration: 3, durationUnit: 'seasons', kpRating: 0 }),
    entry('short-series', 4000, { category: 'Сериал', duration: 2, durationUnit: 'seasons' }),
    entry('unknown-unit', 5000, { duration: 1, durationUnit: 'hours', kpRating: '9.9' }),
    entry('invalid', 6000, { duration: -1, durationUnit: 'minutes', kpRating: 11 }),
    entry('missing', 7000)
  ] });
  for (let repeat = 0; repeat < 2; repeat++) {
    sort(app, 'duration');
    assert.deepEqual(ids(app), ['first-tie', 'second-tie', 'long', 'short-series', 'seasons', 'missing', 'invalid', 'unknown-unit']);
    sort(app, 'kp');
    assert.deepEqual(ids(app), ['long', 'first-tie', 'second-tie', 'seasons', 'missing', 'invalid', 'unknown-unit', 'short-series']);
    sort(app, 'year'); // All values missing: date descending, ties keep source order.
    assert.deepEqual(ids(app), ['missing', 'invalid', 'unknown-unit', 'short-series', 'seasons', 'long', 'first-tie', 'second-tie']);
  }
});

test('sorting composes with search, category and status without changing other views', () => {
  const app = boot('["a","b","c"]', { entries: examples.map(e => ({ ...e, status: 'watched', rating: e.id === 'a' ? 9 : 8 })) });
  sort(app, 'imdb');
  app.view('favorites');
  assert.deepEqual(ids(app), ['c', 'b', 'a']);
  assert.equal(app.ids['#catalog-sort-controls'].hidden, true);
  app.view('best');
  assert.deepEqual(ids(app), ['a', 'd', 'c', 'b']);
  app.view('catalog');
  assert.deepEqual(ids(app), ['b', 'a', 'd', 'c']);
  assert.equal(app.ids['#catalog-sort'].value, 'imdb');
  app.category('Фильм'); app.search('ТАЙТЛ');
  app.ids['#status-filter'].handlers.change({ target: { value: 'watched' } });
  sort(app, 'year');
  assert.deepEqual(ids(app), ['c', 'a', 'b', 'd']);
  app.search('нет совпадений'); sort(app, 'duration');
  assert.deepEqual(ids(app), []); assert.equal(app.count(), '0');
  app.search('Тайтл a');
  assert.deepEqual(ids(app), ['a']); assert.equal(app.count(), '1');
  app.ids['#status-filter'].handlers.change({ target: { value: 'planned' } });
  assert.deepEqual(ids(app), []);
  assert.equal(app.ids['#catalog-sort'].value, 'duration');
});
