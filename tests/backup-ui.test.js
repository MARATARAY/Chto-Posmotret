const { test } = require('node:test');
const assert = require('node:assert/strict');
const { boot } = require('./cards.test.js');
const backup = require('../collection-backup.js');
const film = { id: 'imported', title: '<script>опасный текст</script>', category: 'Фильм', status: 'watched',
  rating: 9, comment: '<img src=x onerror=alert(1)>', watchedOn: '2024-02-29', createdAt: 1000 };
const data = () => backup.create([film], new Set(['imported']));
async function select(app, value = data(), overrides = {}) {
  app.ids['#import-json-file'].files = [{ name: 'copy.json', size: 100, text: async () => JSON.stringify(value), ...overrides }];
  await app.ids['#import-json-file'].handlers.change();
}
test('export includes hidden/filtered records and favorite IDs, with no unrelated data', async () => {
  const app = boot('["b"]'); app.category('Сериал'); app.search('none');
  app.ids['#export-json'].click();
  const output = JSON.parse(await app.document.downloadBlob.text());
  assert.equal(output.entries.length, 3); assert.deepEqual(output.favoriteIds, ['b']);
  assert.equal(output.app, 'kinomanyak'); assert.equal(output.unrelated, undefined);
});
test('preview leaves storage unchanged; cancel, reselect, confirm, repeated and empty import', async () => {
  const app = boot(); const before = app.store.get(backup.entriesKey);
  await select(app);
  assert.equal(app.store.get(backup.entriesKey), before);
  assert.equal(app.ids['#import-dialog'].open, true);
  app.ids['#cancel-import'].click(); assert.equal(app.ids['#import-dialog'].open, false);
  assert.equal(app.store.get(backup.entriesKey), before);
  for (let i = 0; i < 2; i++) {
    await select(app); app.ids['#confirm-import'].click();
    assert.deepEqual(JSON.parse(app.store.get(backup.entriesKey)), [film]);
    assert.deepEqual(JSON.parse(app.store.get(backup.favoritesKey)), ['imported']);
    assert.equal(app.count(), '1'); assert.match(app.ids['#backup-message'].textContent, /Импортировано карточек: 1/);
    assert.equal(app.list.children[0].querySelector('.entry-title').textContent, film.title);
    app.view('best'); assert.equal(app.count(), '1');
  }
  const reloaded = boot(app.store.get(backup.favoritesKey), { entries: JSON.parse(app.store.get(backup.entriesKey)) });
  reloaded.view('favorites'); assert.equal(reloaded.count(), '1');
  await select(app, backup.create([], new Set())); app.ids['#confirm-import'].click();
  assert.equal(app.count(), '0'); assert.equal(app.store.get(backup.entriesKey), '[]');
});
test('invalid, oversized, unreadable and blocked files preserve storage, repeated selection works', async () => {
  const app = boot(); const before = [...app.store.entries()];
  for (const overrides of [
    { size: backup.maxBytes + 1, text: () => { throw Error('must not read'); } },
    { name: 'copy.txt' }, { text: async () => '{broken' }, { text: async () => { throw Error('read denied'); } }
  ]) {
    await select(app, data(), overrides);
    assert.deepEqual([...app.store.entries()], before);
    assert.match(app.ids['#backup-message'].textContent, /Не удалось импортировать/);
    assert.equal(app.ids['#import-json'].disabled, false);
  }
  await select(app, { ...data(), version: 99 });
  assert.deepEqual([...app.store.entries()], before);
  const denied = boot(null, { blockWrite: true }); await select(denied);
  assert.match(denied.ids['#backup-message'].textContent, /Не удалось импортировать/);
  await select(app); app.ids['#confirm-import'].click(); assert.equal(app.count(), '1');
});
test('local edits, storage events and changes during file read invalidate preview', async () => {
  const app = boot(); await select(app); app.favorite(0);
  assert.equal(app.ids['#import-dialog'].open, false);
  app.ids['#confirm-import'].click(); assert.equal(app.count(), '3');
  await select(app); app.store.set(backup.favoritesKey, '["b"]');
  app.events.storage({ key: backup.favoritesKey, newValue: '["b"]' });
  assert.equal(app.ids['#import-dialog'].open, false);
  let resolve; const reading = select(app, data(), { text: () => new Promise(done => { resolve = done; }) });
  app.favorite(0); resolve(JSON.stringify(data())); await reading;
  assert.equal(app.ids['#import-dialog'].open, false);
  assert.match(app.ids['#backup-message'].textContent, /изменилась/);
});
test('write failure shows no success and clears no old data', async () => {
  const options = {}; const app = boot(null, options); const before = app.store.get(backup.entriesKey);
  await select(app); options.failKey = backup.favoritesKey;
  app.ids['#confirm-import'].click();
  assert.doesNotMatch(app.ids['#backup-message'].textContent, /Импортировано/);
  assert.equal(app.store.get(backup.entriesKey), before);
  assert.equal(app.count(), '3');
});
test('Escape cancels, stale storage without an event is rejected, successful import clears deletion undo', async () => {
  const app = boot(); await select(app);
  let prevented = false;
  app.ids['#import-dialog'].handlers.cancel({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true); assert.equal(app.ids['#import-dialog'].open, false);
  assert.equal(app.count(), '3');
  await select(app);
  app.store.set(backup.favoritesKey, '["b"]');
  app.ids['#confirm-import'].click();
  assert.match(app.ids['#backup-message'].textContent, /изменилась/);
  assert.equal(app.count(), '3');
  app.list.children[0].querySelector('.delete-button').click();
  assert.equal(app.ids['#form-message'].children.length, 1);
  await select(app, data(), { size: backup.maxBytes });
  app.ids['#confirm-import'].click();
  assert.equal(app.ids['#form-message'].children.length, 0);
  app.ids['#summary-month'].value = '2024-02';
  app.ids['#summary-month'].handlers.change();
  assert.equal(String(app.ids['#monthly-total'].textContent), '1');
  app.view('favorites'); assert.equal(app.count(), '1');
});
