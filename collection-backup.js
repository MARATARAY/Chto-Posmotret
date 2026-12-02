/* Local, versioned backups. The journal is removed only after both writes succeed. */
((root) => {
  'use strict';
  const monthly = typeof module !== 'undefined' && module.exports ? require('./monthly-summary.js') : root.KadrMonthly;
  const entriesKey = 'kadr.watchlist.v1';
  const favoritesKey = 'kadr.favorites.v1';
  const journalKey = 'kadr.backup-restore.v1';
  const maxBytes = 10 * 1024 * 1024;
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const score = (value, min = 0) => value === null || (typeof value === 'number' && Number.isFinite(value)
    && value >= min && value <= 10 && Math.abs(value * 10 - Math.round(value * 10)) < 1e-8);
  const positiveId = value => Number.isSafeInteger(value) && value > 0;
  function poster(value) {
    if (value === null) return true;
    if (typeof value !== 'string') return false;
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password;
    } catch { return false; }
  }
  const fields = {
    id: value => typeof value === 'string' && value.trim().length > 0,
    title: value => typeof value === 'string' && value.trim().length > 0 && value.length <= 160,
    category: value => ['Фильм', 'Сериал', 'Мультфильм'].includes(value),
    status: value => ['planned', 'watched'].includes(value),
    rating: value => score(value, 1),
    comment: value => typeof value === 'string' && value.length <= 3000,
    createdAt: value => typeof value === 'number' && Number.isFinite(value) && !Number.isNaN(new Date(value).getTime()),
    year: value => value === null || value === '' || (typeof value === 'string' && /^[1-9]\d{3}$/.test(value)),
    duration: value => value === null || (Number.isInteger(value) && value > 0 && value <= 9999),
    durationUnit: value => ['minutes', 'seasons'].includes(value),
    catalogRating: score, kpRating: score, imdbRating: score,
    watchedOn: value => monthly.isWatchedOn(value),
    origin: value => ['user', 'starter', 'builtin'].includes(value),
    ratingProvider: value => ['poiskkino', 'kinopoisk-unofficial'].includes(value),
    ratingSource: value => ['TVmaze', 'Wikidata'].includes(value),
    wikidataId: value => typeof value === 'string' && /^Q[1-9]\d*$/.test(value),
    tvmazeId: positiveId, kinopoiskId: positiveId, poiskkinoId: positiveId,
    posterUrl: poster
  };
  const required = ['id', 'title', 'category', 'status', 'rating', 'comment', 'createdAt'];
  function validate(data) {
    if (!object(data) || data.app !== 'kinomanyak') throw Error('Это не резервная копия КиноМаньяка');
    if (data.version !== 1) throw Error('Версия резервной копии не поддерживается');
    if (typeof data.exportedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(data.exportedAt)
      || !monthly.isCalendarDate(data.exportedAt.slice(0, 10)) || Number.isNaN(Date.parse(data.exportedAt))
      || new Date(data.exportedAt).toISOString() !== data.exportedAt) throw Error('Неверная дата резервной копии');
    if (!Array.isArray(data.entries) || !Array.isArray(data.favoriteIds)) throw Error('В файле нет коллекции или избранного');
    const ids = new Set();
    const entries = data.entries.map((entry, index) => {
      if (!object(entry) || required.some(key => !Object.hasOwn(entry, key))) throw Error(`Карточка ${index + 1}: отсутствуют обязательные поля`);
      const clean = {};
      for (const [key, check] of Object.entries(fields)) {
        if (!Object.hasOwn(entry, key)) continue;
        if (!check(entry[key])) throw Error(`Карточка ${index + 1}: неверное поле «${key}»`);
        clean[key] = entry[key];
      }
      if (ids.has(clean.id)) throw Error('В файле повторяются ID карточек');
      ids.add(clean.id);
      return clean;
    });
    const favorites = new Set();
    for (const id of data.favoriteIds) {
      if (typeof id !== 'string' || !ids.has(id) || favorites.has(id)) throw Error('В файле неверные ссылки избранного');
      favorites.add(id);
    }
    return { app: 'kinomanyak', version: 1, exportedAt: data.exportedAt, entries, favoriteIds: [...favorites] };
  }
  function create(entries, favoriteIds) {
    const ids = new Set(entries.map(entry => entry.id));
    const normalized = entries.map(entry => {
      const copy = { ...entry };
      // Earlier API adapters saved full precision; the backup uses the displayed precision.
      for (const key of ['kpRating', 'imdbRating', 'catalogRating']) {
        if (typeof copy[key] === 'number' && Number.isFinite(copy[key]) && copy[key] >= 0 && copy[key] <= 10) {
          copy[key] = Math.round(copy[key] * 10) / 10;
        }
      }
      return copy;
    });
    return validate({ app: 'kinomanyak', version: 1, exportedAt: new Date().toISOString(), entries: normalized,
      favoriteIds: [...favoriteIds].filter(id => ids.has(id)) });
  }
  function snapshot(storage) {
    return [storage.getItem(entriesKey), storage.getItem(favoritesKey)];
  }
  function assertReady(storage) {
    if (storage.getItem(journalKey) !== null) throw Error('Восстановление не завершено. Обновите страницу');
  }
  function recover(storage) {
    const raw = storage.getItem(journalKey);
    if (raw === null) return;
    const old = JSON.parse(raw);
    if (!Array.isArray(old) || old.length !== 2 || old.some(value => value !== null && typeof value !== 'string')) {
      throw Error('Не удалось прочитать данные восстановления');
    }
    for (const [index, key] of [entriesKey, favoritesKey].entries()) {
      if (old[index] === null) storage.removeItem(key);
      else storage.setItem(key, old[index]);
    }
    storage.removeItem(journalKey);
  }
  function replace(storage, backup, expected) {
    assertReady(storage);
    if (JSON.stringify(snapshot(storage)) !== JSON.stringify(expected)) throw Error('Коллекция изменилась. Выберите файл повторно');
    // A failed journal write leaves both original keys intact.
    storage.setItem(journalKey, JSON.stringify(expected));
    try {
      storage.setItem(entriesKey, JSON.stringify(backup.entries));
      storage.setItem(favoritesKey, JSON.stringify(backup.favoriteIds));
      storage.removeItem(journalKey);
    } catch {
      try { recover(storage); } catch {
        throw Error('Импорт не завершён. Прежние данные сохранены для восстановления. Освободите место и обновите страницу');
      }
      throw Error('Не удалось сохранить импорт. Прежняя коллекция сохранена');
    }
  }
  const api = { maxBytes, entriesKey, favoritesKey, journalKey, validate, create, snapshot, assertReady, recover, replace };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KadrBackup = api;
})(typeof window !== 'undefined' ? window : globalThis);
