const { test } = require('node:test');
const assert = require('node:assert/strict');
const backup = require('../collection-backup.js');
const film = { id: 'a', title: 'Начало', category: 'Фильм', status: 'watched', rating: 9,
  comment: '<img src=x onerror=alert(1)>', createdAt: 1700000000000, year: '2010', duration: 148,
  durationUnit: 'minutes', watchedOn: '2024-02-29', origin: 'user', kpRating: 8.7, imdbRating: null,
  ratingProvider: 'poiskkino', poiskkinoId: 301, posterUrl: 'https://example.com/poster.jpg' };
const fixture = () => backup.create([film, { ...film, id: 'b', year: '2024' }], new Set(['b']));
function storage() {
  const map = new Map([[backup.entriesKey, '["old"]'], [backup.favoritesKey, '["favorite"]'], ['unrelated', 'keep']]);
  let fault = () => false;
  return { map, fail(fn) { fault = fn; }, getItem(key) { return map.get(key) ?? null; },
    setItem(key, value) { if (fault('set', key)) throw Error('quota'); map.set(key, value); },
    removeItem(key) { if (fault('remove', key)) throw Error('blocked'); map.delete(key); } };
}
test('round trip preserves known fields, distinct IDs, favorites and missing/null semantics', () => {
  const data = fixture();
  assert.deepEqual(backup.validate(JSON.parse(JSON.stringify(data))), data);
  assert.deepEqual(data.entries[0], film);
  assert.deepEqual(data.favoriteIds, ['b']);
  const legacy = { id: 'old', title: 'Старый фильм', category: 'Фильм', status: 'planned', rating: null, comment: '', createdAt: 0 };
  const copy = backup.create([legacy], new Set(['missing']));
  assert.deepEqual(copy.entries[0], legacy);
  assert.deepEqual(copy.favoriteIds, []);
  assert.deepEqual(backup.create([], new Set()).entries, []);
});
test('only whitelisted fields exported; legacy API precision normalized in copy', () => {
  const entry = { ...film, kpRating: 8.741, apiKey: 'secret', unexpected: 'private' };
  const copy = backup.create([entry], new Set()).entries[0];
  assert.equal(copy.kpRating, 8.7);
  assert.equal(entry.kpRating, 8.741);
  assert.equal('apiKey' in copy, false);
  assert.equal('unexpected' in copy, false);
  const input = JSON.parse(JSON.stringify(fixture()));
  Object.assign(input.entries[0], JSON.parse('{"__proto__":{"polluted":true}}'));
  assert.equal(Object.hasOwn(backup.validate(input).entries[0], '__proto__'), false);
  assert.equal({}.polluted, undefined);
});
test('reject malformed envelope, dates, IDs, categories and values without skipping entries', () => {
  for (const mutate of [
    data => { data.app = 'other'; }, data => { data.version = 99; },
    data => { data.exportedAt = '2024-02-30T00:00:00.000Z'; },
    data => { data.exportedAt = '2024-01-01T25:00:00.000Z'; },
    data => { data.entries = {}; }, data => { data.favoriteIds = null; },
    data => { data.entries[1].id = 'a'; }, data => { data.favoriteIds = ['a', 'a']; },
    data => { data.favoriteIds = ['missing']; }, data => { delete data.entries[0].title; },
    data => { data.entries.push(null); }
  ]) {
    const data = fixture(); mutate(data); assert.throws(() => backup.validate(data));
  }
  for (const [key, values] of Object.entries({
    id: ['', '  ', 3], title: ['', ' '.repeat(4), 10], category: ['Другое', 'Film'], status: ['yes'],
    year: ['24', '2024.0', 2024], duration: [0, -1, 1.2, '120'], durationUnit: ['hours'],
    rating: [0, 10.1, 8.45, '9.0'], kpRating: [-1, 11, 8.45, '8.0'],
    createdAt: ['2024', null, Infinity], watchedOn: ['2024-02-30', '9999-01-01', null],
    poiskkinoId: ['301', -1], wikidataId: ['javascript:alert(1)'], comment: [null, 'a'.repeat(3001)],
    posterUrl: ['http://example.com/a', 'javascript:alert(1)', 'data:image/png,x', '/local.jpg', 'https://user:pass@example.com/a']
  })) {
    for (const value of values) {
      const data = fixture(); data.entries[0][key] = value;
      assert.throws(() => backup.validate(data), undefined, `${key}: ${value}`);
    }
  }
});
test('replacement commits both arrays, repeat import and empty collection; unrelated keys untouched', () => {
  const store = storage();
  for (const data of [fixture(), fixture(), backup.create([], new Set())]) {
    backup.replace(store, data, backup.snapshot(store));
    assert.deepEqual(JSON.parse(store.getItem(backup.entriesKey)), data.entries);
    assert.deepEqual(JSON.parse(store.getItem(backup.favoritesKey)), data.favoriteIds);
    assert.equal(store.getItem(backup.journalKey), null);
  }
  assert.equal(store.getItem('unrelated'), 'keep');
});
test('stale preview and failure before journal do not change original keys', () => {
  const store = storage(); const before = backup.snapshot(store);
  assert.throws(() => backup.replace(store, fixture(), ['changed', null]), /изменилась/);
  store.fail((op, key) => key === backup.journalKey);
  assert.throws(() => backup.replace(store, fixture(), before));
  assert.deepEqual(backup.snapshot(store), before);
});
test('failure on either write rolls back; failed rollback stays journalled and recovers on reopen', () => {
  for (const failingKey of [backup.entriesKey, backup.favoritesKey]) {
    const store = storage(); const before = backup.snapshot(store); let once = true;
    store.fail((op, key) => { if (once && key === failingKey) { once = false; return true; } return false; });
    assert.throws(() => backup.replace(store, fixture(), before), /Прежняя коллекция сохранена/);
    assert.deepEqual(backup.snapshot(store), before);
    assert.equal(store.getItem(backup.journalKey), null);
  }
  const store = storage(); const before = backup.snapshot(store);
  store.fail((op, key) => key === backup.favoritesKey);
  assert.throws(() => backup.replace(store, fixture(), before), /восстановления/);
  assert.throws(() => backup.assertReady(store));
  store.fail(() => false); backup.recover(store);
  assert.deepEqual(backup.snapshot(store), before);
});
test('interruption at each transaction boundary restores exact old values including absent keys', () => {
  for (const writes of [0, 1, 2]) {
    const store = storage(); store.removeItem(backup.favoritesKey);
    const before = backup.snapshot(store);
    store.setItem(backup.journalKey, JSON.stringify(before));
    if (writes > 0) store.setItem(backup.entriesKey, JSON.stringify(fixture().entries));
    if (writes > 1) store.setItem(backup.favoritesKey, '["a"]');
    backup.recover(store);
    assert.deepEqual(backup.snapshot(store), before);
    assert.equal(store.getItem(backup.journalKey), null);
  }
});
test('failed commit marker removal rolls back; corrupt recovery data blocks further writes', () => {
  const store = storage(); const before = backup.snapshot(store); let once = true;
  store.fail((op, key) => {
    if (once && op === 'remove' && key === backup.journalKey) { once = false; return true; }
    return false;
  });
  assert.throws(() => backup.replace(store, fixture(), before), /Прежняя коллекция сохранена/);
  assert.deepEqual(backup.snapshot(store), before);
  store.fail(() => false);
  store.setItem(backup.journalKey, '{}');
  assert.throws(() => backup.recover(store));
  assert.throws(() => backup.replace(store, fixture(), before));
  assert.deepEqual(backup.snapshot(store), before);
});
