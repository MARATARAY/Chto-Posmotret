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

test('KP and IMDb sort full API precision numerically without changing saved ratings', () => {
  for (const [mode, field, otherField] of [
    ['kp', 'kpRating', 'imdbRating'], ['imdb', 'imdbRating', 'kpRating']
  ]) {
    const app = boot(null, { entries: [
      entry('precise-old', 1000, { [field]: 8.723, [otherField]: 10, poiskkinoId: 1 }),
      entry('precise-new', 2000, { [field]: 8.723, [otherField]: 0, poiskkinoId: 2 }),
      entry('higher', 500, { [field]: 8.724, [otherField]: 1, poiskkinoId: 3 }),
      entry('lower', 3000, { [field]: 7.1 }),
      entry('zero', 4000, { [field]: 0 }),
      entry('missing', 5000),
      entry('null', 6000, { [field]: null }),
      entry('text', 7000, { [field]: '9.9' }),
      entry('negative', 8000, { [field]: -0.1 }),
      entry('over', 9000, { [field]: 10.1 })
    ] });
    const before = [...app.store.entries()];
    for (let repeat = 0; repeat < 2; repeat++) {
      sort(app, mode);
      assert.deepEqual(ids(app), [
        'higher', 'precise-new', 'precise-old', 'lower', 'zero',
        'over', 'negative', 'text', 'null', 'missing'
      ]);
      assert.equal(app.count(), '10');
      for (const card of app.list.children.slice(0, 3)) {
        const badge = card.querySelector('.entry-source-ratings').children[mode === 'kp' ? 0 : 1];
        assert.equal(badge.textContent, `${mode === 'kp' ? 'КП' : 'IMDb'}: 8.7`);
      }
      assert.deepEqual([...app.store.entries()], before);
      sort(app, 'newest');
    }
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

function filterOut(app) {
  app.category('Сериал');
  app.ids['#status-filter'].value = 'watched';
  app.ids['#status-filter'].handlers.change({ target: { value: 'watched' } });
  app.search('нет совпадений');
  sort(app, 'duration');
}
function assertReset(app, expected) {
  assert.deepEqual(ids(app), expected);
  assert.equal(app.count(), String(expected.length));
  assert.equal(app.ids['#catalog-search'].value, '');
  assert.equal(app.ids['#status-filter'].value, 'all');
  assert.equal(app.ids['#catalog-sort'].value, 'newest');
  assert.equal(app.ids['#catalog-sort-hint'].hidden, true);
  assert.deepEqual(app.cats.map(button => button.attrs['aria-pressed']), ['true', 'false', 'false', 'false']);
}

test('reset clears all catalog settings, keeps draft/data/focus and is repeatable even when empty', () => {
  for (const entries of [examples, []]) {
    const app = boot('["a"]', { entries });
    const before = [...app.store.entries()];
    app.ids['#movie-query'].value = 'Черновик';
    filterOut(app);
    assert.equal(app.count(), '0');
    app.ids['#reset-catalog-filters'].focus();
    for (let repeat = 0; repeat < 2; repeat++) {
      app.ids['#reset-catalog-filters'].click();
      assertReset(app, entries.length ? ['d', 'c', 'b', 'a'] : []);
      assert.equal(app.document.activeElement, app.ids['#reset-catalog-filters']);
      assert.equal(app.ids['#movie-query'].value, 'Черновик');
      assert.deepEqual([...app.store.entries()], before);
    }
  }
  const app = boot(null, { entries: examples });
  filterOut(app);
  app.ids['#first-title-button'].click();
  assertReset(app, ['d', 'c', 'b', 'a']);
});

test('successful add resets sorting and filters; failed save preserves them', () => {
  for (const blockWrite of [false, true]) {
    const app = boot(null, { entries: examples, blockWrite });
    filterOut(app);
    app.view('favorites');
    app.submit({ title: 'Новый фильм', category: 'Фильм', year: '2024', duration: '120', status: 'planned' });
    if (blockWrite) {
      assert.equal(app.ids['#catalog-sort'].value, 'duration');
      assert.equal(app.ids['#catalog-search'].value, 'нет совпадений');
      assert.equal(app.views[1].attrs['aria-pressed'], 'true');
    } else {
      const addedId = app.saved()[0].id;
      assertReset(app, [addedId, 'd', 'c', 'b', 'a']);
      assert.equal(app.views[0].attrs['aria-pressed'], 'true');
    }
  }
});

test('import resets only on confirmation and success, including an empty collection', async () => {
  const backup = require('../collection-backup.js');
  const imported = [entry('import-a', 1000, { year: '2024' }), entry('import-b', 2000, { year: '2000' })];
  for (const entries of [imported, []]) {
    const app = boot(null, { entries: examples });
    const data = backup.create(entries, new Set());
    async function preview() {
      app.ids['#import-json-file'].files = [{ name: 'copy.json', size: 100, text: async () => JSON.stringify(data) }];
      await app.ids['#import-json-file'].handlers.change();
    }
    filterOut(app); app.view('best');
    await preview();
    assert.equal(app.ids['#catalog-sort'].value, 'duration');
    app.ids['#cancel-import'].click();
    assert.equal(app.ids['#catalog-sort'].value, 'duration');
    await preview();
    app.ids['#confirm-import'].click();
    assertReset(app, entries.length ? ['import-b', 'import-a'] : []);
    assert.equal(app.views[0].attrs['aria-pressed'], 'true');
  }
});

test('favorite, status, delete/undo, storage updates and view switches keep selected sort', () => {
  const app = boot(null, { entries: examples });
  sort(app, 'imdb');
  app.favorite(0);
  assert.deepEqual(ids(app), ['b', 'a', 'd', 'c']);
  app.list.children[0].querySelector('.entry-status').click();
  assert.equal(app.ids['#catalog-sort'].value, 'imdb');
  app.list.children[0].querySelector('.delete-button').click();
  assert.deepEqual(ids(app), ['a', 'd', 'c']);
  app.ids['#form-message'].children[0].click();
  assert.deepEqual(ids(app), ['b', 'a', 'd', 'c']);
  app.events.storage({ key: 'kadr.watchlist.v1', newValue: JSON.stringify(app.saved()) });
  assert.deepEqual(ids(app), ['b', 'a', 'd', 'c']);
  app.view('favorites');
  assert.deepEqual(ids(app), ['b']);
  app.view('best'); app.view('catalog');
  assert.equal(app.ids['#catalog-sort'].value, 'imdb');
  assert.deepEqual(ids(app), ['b', 'a', 'd', 'c']);
});
