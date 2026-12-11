// Инициализирует приложение и скрывает его переменные от глобальной области.
(() => {
  'use strict';

  const feedbackForm = document.querySelector('#feedback-form');
  const feedbackStatus = document.querySelector('#feedback-status');
  const feedbackEmail = document.querySelector('#feedback-email');
  const feedbackPhone = document.querySelector('#feedback-phone');
  const feedbackPhoneError = document.querySelector('#feedback-phone-error');
  const feedbackName = document.querySelector('#feedback-name');
  const feedbackMessage = document.querySelector('#feedback-message');

  // Проверяет обязательное имя и показывает ошибку под полем.
  function validateFeedbackName() {
    const name = feedbackName.value.trim();
    let error = '';
    if (name.length < 2 || name.length > 50 || !/^\p{L}+(?:[ -]\p{L}+)*$/u.test(name)) {
      error = 'Введите имя от 2 до 50 символов';
    }
    setFieldError('feedback-name', error);
    return error === '';
  }

  // Проверяет обязательный адрес после удаления крайних пробелов.
  function validateFeedbackEmail() {
    const email = feedbackEmail.value.trim();
    const parts = email.split('@');
    let error = '';
    if (email === '' || email.length > 254 || parts.length !== 2
      || !/^[A-Za-z0-9_+-]+(?:\.[A-Za-z0-9_+-]+)*$/.test(parts[0])
      || !/^(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(parts[1])) {
      error = 'Введите корректный E-mail';
    }
    setFieldError('feedback-email', error);
    return error === '';
  }

  // Снимает ошибку имени только после корректного исправления.
  feedbackName.addEventListener('input', () => {
    if (!document.querySelector('#feedback-name-error').hidden) validateFeedbackName();
  });

  // Повторно проверяет адрес, сохраняя неверное значение для исправления.
  feedbackEmail.addEventListener('input', () => {
    if (!document.querySelector('#feedback-email-error').hidden) validateFeedbackEmail();
  });

  // Проверяет обязательное сообщение длиной от 5 до 300 символов.
  function validateFeedbackMessage() {
    const message = feedbackMessage.value.trim();
    let error = '';
    if (message.length < 5 || message.length > 300) {
      error = 'Введите сообщение от 5 до 300 символов';
    }
    setFieldError('feedback-message', error);
    return error === '';
  }

  // Снимает ошибку сообщения только после корректного исправления.
  feedbackMessage.addEventListener('input', () => {
    if (!document.querySelector('#feedback-message-error').hidden) validateFeedbackMessage();
  });

  // Проверяет необязательный телефон по полному шаблону и обновляет ошибку.
  function validateFeedbackPhone() {
    const phone = feedbackPhone.value.trim();
    if (phone !== '' && !/^\+ 7 \([0-9]{3}\) [0-9]{3} [0-9]{2} [0-9]{2}$/.test(phone)) {
      feedbackPhoneError.textContent = 'Введите номер в формате + 7 (ХХХ) ХХХ ХХ ХХ';
      feedbackPhoneError.hidden = false;
      feedbackPhone.setAttribute('aria-invalid', 'true');
      return false;
    } else {
      feedbackPhoneError.textContent = '';
      feedbackPhoneError.hidden = true;
      feedbackPhone.setAttribute('aria-invalid', 'false');
      return true;
    }
  }

  // Повторно проверяет номер после появления ошибки, сохраняя введённый текст.
  feedbackPhone.addEventListener('input', () => {
    if (!feedbackPhoneError.hidden) validateFeedbackPhone();
  });

  // Проверяет все поля обратной связи и фокусирует первую ошибку.
  feedbackForm.addEventListener("submit", (event) => {
    event.preventDefault();
    feedbackStatus.textContent = '';
    const validName = validateFeedbackName();
    const validEmail = validateFeedbackEmail();
    const validPhone = validateFeedbackPhone();
    const validMessage = validateFeedbackMessage();
    if (!validName) {
      feedbackName.focus();
    } else if (!validEmail) {
      feedbackEmail.focus();
    } else if (!validPhone) {
      feedbackPhone.focus();
    } else if (!validMessage) {
      feedbackMessage.focus();
    } else {
      feedbackStatus.textContent = 'Спасибо, сообщение получено';
      feedbackForm.reset();
    }
  });

  const tips = [
    'Для уютного вечера выберите знакомый любимый фильм.',
    'Если времени мало, посмотрите одну серию короткого сериала.',
    'Посмотри фильм после тяжёлого дня, расслабься!',
    'Попробуйте сегодня фильм в непривычном жанре.',
    'Загляните в избранное — там уже ждёт идея на вечер.'
  ];
  let tipIndex = 0;

  // Показывает приветствие по времени суток и случайный совет дня.
  function showGreeting() {
    const hour = new Date().getHours();
    let greeting;

    if (hour < 12) {
      greeting = 'Доброе утро';
    } else if (hour < 18) {
      greeting = 'Добрый день';
    } else {
      greeting = 'Добрый вечер';
    }

    tipIndex = Math.floor(Math.random() * tips.length);

    document.querySelector('#greeting').textContent = greeting;
    document.querySelector('#daily-tip').textContent = 'Совет дня: ' + tips[tipIndex];
  }

  // Показывает следующий совет и возвращается к первому после последнего.
  function showNextTip() {
    tipIndex = tipIndex + 1;
    if (tipIndex >= tips.length) {
      tipIndex = 0;
    }
    document.querySelector('#daily-tip').textContent = 'Совет дня: ' + tips[tipIndex];
  }

  showGreeting();
  document.querySelector('#next-tip').addEventListener("click", showNextTip);

  const aboutContent = document.querySelector('#about-content');
  const aboutToggle = document.querySelector('#about-toggle');

  // Сворачивает или разворачивает содержимое раздела «О проекте».
  function toggleAboutSection() {
    if (aboutContent.hidden) {
      aboutContent.hidden = false;
      aboutToggle.textContent = 'Свернуть';
      aboutToggle.setAttribute('aria-expanded', 'true');
    } else {
      aboutContent.hidden = true;
      aboutToggle.textContent = 'Развернуть';
      aboutToggle.setAttribute('aria-expanded', 'false');
    }
  }

  aboutToggle.addEventListener("click", toggleAboutSection);

  const cinemaScene = document.querySelector('.cinema-scene');
  const motionToggle = document.querySelector('#motion-toggle');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let motionRunning = !reducedMotion.matches;

  // Обновляет анимацию сцены и подпись кнопки.
  function updateMotion() {
    cinemaScene.classList.toggle('is-paused', !motionRunning);
    cinemaScene.classList.toggle('motion-enabled', motionRunning);
    motionToggle.textContent = motionRunning ? 'Остановить анимацию' : 'Включить анимацию';
  }

  motionToggle.hidden = false;
  // Переключает анимацию по нажатию кнопки.
  motionToggle.addEventListener('click', () => {
    motionRunning = !motionRunning;
    updateMotion();
  });
  // Учитывает изменение системной настройки уменьшения движения.
  reducedMotion.addEventListener('change', () => {
    motionRunning = !reducedMotion.matches;
    updateMotion();
  });
  updateMotion();

  const LOCAL_POSTERS = {
    'матрица': { year: '1999', file: 'matrix.jpeg' },
    'начало': { year: '2010', file: 'inception.jpg' },
    'лабиринт фавна': { year: '2006', file: 'pans-labyrinth.jpg' },
    'интерстеллар': { year: '2014', file: 'interstellar.jpg' }
  };
  const STORAGE_KEY = 'kadr.watchlist.v1';
  const FAVORITES_KEY = 'kadr.favorites.v1';
  const backup = window.KadrBackup;
  let recoveryBlocked = false;
  const favoritesMessage = document.querySelector('#favorites-message');
  const searchInput = document.querySelector('#catalog-search');
  let favoriteIds = new Set();
  let view = 'catalog';
  let searchQuery = '';
  const categories = ['Фильм', 'Сериал', 'Мультфильм', 'Другое'];
  const form = document.querySelector('#title-form');
  const list = document.querySelector('#collection-list');
  const empty = document.querySelector('#empty-state');
  const message = document.querySelector('#form-message');
  let entries = [];
  let categoryFilter = 'all';
  let statusFilter = 'all';
  let catalogSort = 'newest';
  const sortInput = document.querySelector('#catalog-sort');
  const catalogSortModes = ['newest', 'year', 'kp', 'imdb', 'duration'];
  let storageAvailable = true;
  let editingId = null;
  const reviewDrafts = new Map();
  const dateDrafts = new Map();
  const monthly = window.KadrMonthly;
  const summaryMonth = document.querySelector('#summary-month');
  let selectedMonth = monthly.today().slice(0, 7);
  let reportText = '';
  let reportVersion = 0;

  const WATCH_ACTIONS = {
    kinogo: 'https://kino-go.bi/index.php?do=search',
    kinogoTV: 'https://tv.kinogo.mu/index.php?do=search',
    baskino: 'https://baskino.my/index.php?do=search'
  };
  // Открывает поиск по названию на выбранной площадке и сообщает об ошибке.
  function sendSiteSearch(provider, name, error) {
    error.textContent = '';
    if (!Object.hasOwn(WATCH_ACTIONS, provider) || !name.trim()) return;
    let temporary;
    try {
      temporary = document.createElement('form');
      temporary.method = 'POST';
      temporary.action = WATCH_ACTIONS[provider];
      temporary.target = '_blank';
      temporary.acceptCharset = 'UTF-8';
      temporary.enctype = 'application/x-www-form-urlencoded';
      temporary.setAttribute('rel', 'noopener noreferrer');
      temporary.hidden = true;
      for (const [field, value] of [['do', 'search'], ['subaction', 'search'], ['story', name.trim()]]) {
        const input = document.createElement('input');
        input.type = 'hidden'; input.name = field; input.value = value;
        temporary.append(input);
      }
      document.body.append(temporary);
      temporary.submit();
    } catch {
      error.textContent = 'Не удалось открыть площадку. Попробуйте ещё раз';
    } finally {
      temporary?.remove();
    }
  }
  // Добавляет кнопки площадок для просмотра и ссылку на YouTube.
  function populateWatchPlatforms(host, getName, error) {
    host.replaceChildren();
    for (const [provider, label] of [['kinogo', 'KinoGo (kino-go.bi)'], ['kinogoTV', 'KinoGo TV (tv.kinogo.mu)'], ['baskino', 'Baskino (baskino.my)']]) {
      const button = document.createElement('button');
      button.type = 'button'; button.textContent = label;
      // Запускает поиск на площадке с текущим названием.
      button.addEventListener('click', () => sendSiteSearch(provider, getName(), error));
      host.append(button);
    }
    const youtube = document.createElement('a');
    youtube.textContent = 'YouTube'; youtube.href = 'https://youtube.com';
    youtube.target = '_blank'; youtube.rel = 'noopener noreferrer';
    host.append(youtube);
  }
  const watchTitle = document.querySelector('#movie-query');
  const titleCounter = document.querySelector('#title-counter');

  // Показывает число введённых символов и допустимую длину названия.
  function updateTitleCounter() {
    titleCounter.textContent = watchTitle.value.trim().length + ' / 100';
  }

  // Обновляет счётчик после того, как браузер сбросит поля формы.
  function updateTitleCounterAfterReset() {
    setTimeout(updateTitleCounter, 0);
  }

  watchTitle.addEventListener("input", updateTitleCounter);
  watchTitle.addEventListener("change", updateTitleCounter);
  form.addEventListener("reset", updateTitleCounterAfterReset);
  updateTitleCounter();

  const watchButton = document.querySelector('#watch-button');
  const watchLinks = document.querySelector('#watch-links');
  const watchError = document.querySelector('#watch-error');
  const watchSiteError = document.querySelector('#watch-site-error');
  // Передаёт площадкам текущее название из поля поиска.
  populateWatchPlatforms(document.querySelector('#watch-platforms'), () => watchTitle.value, watchSiteError);
  // Скрывает площадки просмотра и очищает сообщения об ошибках.
  function resetWatchLinks() {
    watchLinks.hidden = true;
    watchButton.setAttribute('aria-expanded', 'false');
    watchError.hidden = true; watchError.textContent = ''; watchSiteError.textContent = '';
  }
  // Показывает площадки для введённого названия и проверяет пустой ввод.
  function updateWatchLinks(showEmptyError = false) {
    resetWatchLinks();
    const name = watchTitle.value.trim();
    if (!name) {
      if (showEmptyError) {
        watchError.textContent = 'Введите название фильма';
        watchError.hidden = false; watchTitle.focus();
      }
      return;
    }
    document.querySelector('#watch-heading').textContent = 'Где смотреть: ' + name;
    watchLinks.hidden = false;
    watchButton.setAttribute('aria-expanded', 'true');
  }
  // Открывает площадки по кнопке с проверкой названия.
  watchButton.addEventListener('click', () => updateWatchLinks(true));
  // Обновляет площадки при вводе названия.
  watchTitle.addEventListener('input', () => updateWatchLinks());
  // Обновляет площадки после изменения названия.
  watchTitle.addEventListener('change', () => updateWatchLinks());
  form.addEventListener('reset', resetWatchLinks);

  // Проверяет основные поля записи перед загрузкой в каталог.
  function isEntry(entry) {
    return entry && typeof entry.id === 'string' && typeof entry.title === 'string'
      && entry.title.trim().length > 0 && categories.includes(entry.category)
      && ['planned', 'watched'].includes(entry.status)
      && (entry.rating === null || isPersonalRating(entry.rating))
      && typeof entry.comment === 'string' && Number.isFinite(entry.createdAt)
      && !Number.isNaN(new Date(entry.createdAt).getTime());
  }

  try {
    backup.recover(localStorage);
  } catch {
    recoveryBlocked = true;
    document.querySelector('#backup-message').textContent = 'Не удалось восстановить коллекцию. Проверьте хранилище браузера и обновите страницу';
  }

  try {
    if (recoveryBlocked) throw Error('Recovery pending');
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      // Seed only a new catalog; an explicitly saved empty list stays empty.
      entries = [
        ['inception', 'Начало', 'Фильм', '2010', 8.7, 148],
        ['interstellar', 'Интерстеллар', 'Фильм', '2014', 8.6, 169],
        ['sherlock', 'Шерлок', 'Сериал', '2010', 8.9, 4],
        ['planet-earth', 'Планета Земля', 'Сериал', '2006', 9.4, 1],
        ['coco', 'Тайна Коко', 'Мультфильм', '2017', 8.6, 105],
        ['ratatouille', 'Рататуй', 'Мультфильм', '2007', 8.1, 111]
      // Преобразует исходные данные в стартовые карточки каталога.
      ].map(([id, title, category, year, catalogRating, duration], index) => ({
        id: `starter-${id}`, title, category, year, catalogRating, duration,
        durationUnit: category === 'Сериал' ? 'seasons' : 'minutes',
        status: 'planned', rating: null, comment: '', origin: 'starter',
        createdAt: Date.UTC(2026, 0, 1) - index
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } else {
      const saved = JSON.parse(raw);
      // Упорядочивает загруженные записи от новых к старым.
      if (Array.isArray(saved)) entries = saved.filter(isEntry).sort((a, b) => b.createdAt - a.createdAt);
    }
  } catch {
    storageAvailable = false;
  }

  // Показывает сообщение формы и выделяет ошибку.
  function showMessage(text, error = false) {
    message.textContent = text;
    message.classList.toggle('error', error);
    message.hidden = false;
  }

  // Сохраняет коллекцию в localStorage и обновляет состояние при успехе.
  function persist(nextEntries = entries, errorText = 'Не удалось сохранить список в браузере. Попробуйте ещё раз.') {
    try {
      backup.assertReady(localStorage);
      if (recoveryBlocked) throw Error('Recovery pending');
      cancelPendingImport();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextEntries));
      entries = nextEntries;
      storageAvailable = true;
      return true;
    } catch {
      storageAvailable = false;
      showMessage(errorText, true);
      return false;
    }
  }

  // Читает избранное из JSON, оставляя только строковые идентификаторы.
  function parseFavorites(value) {
    try {
      const saved = JSON.parse(value || '[]');
      // Отбирает строковые идентификаторы избранных записей.
      return new Set(Array.isArray(saved) ? saved.filter(id => typeof id === 'string') : []);
    } catch {
      return new Set();
    }
  }

  // Предупреждает, что изменения избранного не удалось сохранить.
  function favoritesWarning() {
    favoritesMessage.textContent = 'Не удалось сохранить избранное. Изменения доступны до закрытия страницы';
    favoritesMessage.hidden = false;
  }

  try {
    if (recoveryBlocked) throw Error('Recovery pending');
    favoriteIds = parseFavorites(localStorage.getItem(FAVORITES_KEY));
  } catch {
    favoritesWarning();
  }

  // Сохраняет идентификаторы избранного в localStorage.
  function persistFavorites() {
    try {
      backup.assertReady(localStorage);
      if (recoveryBlocked) throw Error('Recovery pending');
      cancelPendingImport();
      localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favoriteIds]));
      favoritesMessage.hidden = true;
    } catch {
      favoritesWarning();
    }
  }

  const exportButton = document.querySelector('#export-json');
  const importButton = document.querySelector('#import-json');
  const importFile = document.querySelector('#import-json-file');
  const importDialog = document.querySelector('#import-dialog');
  const backupMessage = document.querySelector('#backup-message');
  let pendingImport = null;
  let importBusy = false;
  let importVersion = 0;
  // Показывает результат операции с резервной копией.
  function backupNotice(text, error = false) {
    backupMessage.textContent = text;
    backupMessage.classList.toggle('error', error);
  }
  // Завершает импорт, закрывает диалог и освобождает элементы формы.
  function finishImport() {
    pendingImport = null;
    importBusy = false;
    importButton.disabled = false;
    importFile.value = '';
    if (importDialog.open) importDialog.close();
    importButton.focus();
  }
  // Отменяет ожидающий импорт при изменении коллекции.
  function cancelPendingImport() {
    if (!pendingImport && !importBusy) return;
    importVersion++;
    finishImport();
    backupNotice('Коллекция изменилась. Выберите файл повторно', true);
  }
  // Создаёт снимок коллекции и избранного для проверки изменений.
  const memorySnapshot = () => JSON.stringify([entries, [...favoriteIds]]);
  // Готовит резервную копию коллекции и избранного для скачивания.
  exportButton.addEventListener('click', () => {
    let url;
    try {
      if (recoveryBlocked) throw Error('Сначала восстановите хранилище и обновите страницу');
      backup.assertReady(localStorage);
      const content = JSON.stringify(backup.create(entries, favoriteIds), null, 2);
      const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
      if (blob.size > backup.maxBytes) throw Error('Резервная копия превышает 10 МиБ');
      url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `kinomanyak-backup-${monthly.today()}.json`;
      document.body.append(link);
      link.click(); link.remove();
      backupNotice('Файл резервной копии подготовлен для скачивания');
    } catch (error) {
      backupNotice(`Не удалось экспортировать JSON. ${error.message}`, true);
    } finally {
      // Освобождает временный адрес файла после скачивания.
      if (url) setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  });
  // Открывает выбор файла резервной копии, если импорт не занят.
  importButton.addEventListener('click', () => {
    if (importBusy) return;
    importFile.value = '';
    importFile.click();
  });
  // Возвращает фокус на кнопку импорта после отмены выбора файла.
  importFile.addEventListener('cancel', () => importButton.focus());
  // Проверяет выбранный JSON и готовит предварительный просмотр импорта.
  importFile.addEventListener('change', async () => {
    const file = importFile.files?.[0];
    if (!file || importBusy) return;
    const version = ++importVersion;
    importBusy = true;
    importButton.disabled = true;
    backupNotice('Проверяем файл…');
    try {
      if (file.size > backup.maxBytes) throw Error('Файл больше 10 МиБ');
      if (!/\.json$/i.test(file.name)) throw Error('Выберите файл .json');
      if (recoveryBlocked) throw Error('Сначала восстановите хранилище и обновите страницу');
      backup.assertReady(localStorage);
      const stored = backup.snapshot(localStorage);
      const memory = memorySnapshot();
      // Probe availability without changing collection or preference keys.
      const probe = `kadr.backup-probe.${Date.now()}-${Math.random()}`;
      try { localStorage.setItem(probe, '1'); } finally { localStorage.removeItem(probe); }
      const text = await file.text();
      if (version !== importVersion) return;
      let parsed;
      try { parsed = JSON.parse(text.replace(/^\uFEFF/, '')); } catch { throw Error('Файл содержит повреждённый JSON'); }
      const data = backup.validate(parsed);
      if (memory !== memorySnapshot() || JSON.stringify(stored) !== JSON.stringify(backup.snapshot(localStorage))) {
        throw Error('Коллекция изменилась. Выберите файл повторно');
      }
      pendingImport = { data, stored, memory };
      document.querySelector('#import-preview').textContent = `Карточек: ${data.entries.length}. В избранном: ${data.favoriteIds.length}.`;
      importDialog.showModal();
      document.querySelector('#cancel-import').focus();
      backupNotice('Файл проверен. Подтвердите замену коллекции');
    } catch (error) {
      if (version !== importVersion) return;
      finishImport();
      backupNotice(`Не удалось импортировать JSON. ${error.message}`, true);
    }
  });
  // Отменяет импорт и показывает сообщение об отмене.
  function dismissImport() {
    importVersion++;
    finishImport();
    backupNotice('Импорт отменён');
  }
  document.querySelector('#cancel-import').addEventListener('click', dismissImport);
  // Обрабатывает закрытие диалога как отмену импорта.
  importDialog.addEventListener('cancel', event => { event.preventDefault(); dismissImport(); });
  // Заменяет коллекцию проверенными данными после подтверждения импорта.
  document.querySelector('#confirm-import').addEventListener('click', () => {
    if (!pendingImport) return;
    const { data, stored, memory } = pendingImport;
    try {
      if (memory !== memorySnapshot()) throw Error('Коллекция изменилась. Выберите файл повторно');
      backup.replace(localStorage, data, stored);
      // Упорядочивает импортированные записи от новых к старым.
      entries = data.entries.sort((a, b) => b.createdAt - a.createdAt);
      favoriteIds = new Set(data.favoriteIds);
      storageAvailable = true;
      favoritesMessage.hidden = true;
      editingId = null; reviewDrafts.clear(); dateDrafts.clear();
      message.replaceChildren(); message.hidden = true;
      setView('catalog');
      resetFilters();
      finishImport();
      backupNotice(`Импортировано карточек: ${entries.length}`);
    } catch (error) {
      finishImport();
      backupNotice(error.message, true);
    }
  });

  // Проверяет оценку от 1 до 10 с точностью до одной цифры после точки.
  function isPersonalRating(value) {
    return Number.isFinite(value) && value >= 1 && value <= 10
      && Math.abs(value * 10 - Math.round(value * 10)) < 1e-8;
  }

  // Разбирает введённую оценку, разрешая пустое поле и десятичную запятую.
  function parsePersonalRating(raw) {
    const text = raw.trim().replace(',', '.');
    if (!text) return { value: null, error: '' };
    if (!/^\d{1,2}(?:\.\d)?$/.test(text) || !isPersonalRating(Number(text))) {
      return { value: null, error: 'Введите оценку от 1.0 до 10.0, не больше одной цифры после точки' };
    }
    return { value: Number(text), error: '' };
  }

  // Отбирает просмотренные записи с личной оценкой не ниже 8.
  function isBest(entry) {
    return entry.status === 'watched' && isPersonalRating(entry.rating) && entry.rating >= 8;
  }

  // Сравнивает даты добавления, помещая записи без корректной даты в конец.
  function compareAddedDates(a, b) {
    // Проверяет, что число задаёт допустимую дату.
    const valid = value => Number.isFinite(value) && !Number.isNaN(new Date(value).getTime());
    const hasA = valid(a.createdAt), hasB = valid(b.createdAt);
    if (hasA !== hasB) return hasA ? -1 : 1;
    return hasA ? b.createdAt - a.createdAt : 0;
  }

  // Возвращает проверенное значение для выбранного способа сортировки.
  function catalogSortValue(entry) {
    if (catalogSort === 'year') {
      return /^[1-9]\d{3}$/.test(String(entry.year ?? '')) ? [0, Number(entry.year)] : null;
    }
    if (catalogSort === 'kp' || catalogSort === 'imdb') {
      const value = catalogSort === 'kp' ? entry.kpRating : entry.imdbRating;
      return Number.isFinite(value) && value >= 0 && value <= 10 ? [0, value] : null;
    }
    if (catalogSort === 'duration') {
      return Number.isInteger(entry.duration) && entry.duration > 0 && entry.duration <= 9999
        && ['minutes', 'seasons'].includes(entry.durationUnit)
        ? [entry.durationUnit === 'minutes' ? 0 : 1, entry.duration] : null;
    }
    return null;
  }

  // Сравнивает карточки по выбранному полю, затем по дате добавления.
  function compareCatalogEntries(a, b) {
    if (catalogSort === 'newest') return compareAddedDates(a, b);
    const valueA = catalogSortValue(a), valueB = catalogSortValue(b);
    if (Boolean(valueA) !== Boolean(valueB)) return valueA ? -1 : 1;
    if (!valueA) return compareAddedDates(a, b);
    return valueA[0] - valueB[0]
      || (catalogSort === 'duration' ? valueA[1] - valueB[1] : valueB[1] - valueA[1])
      || compareAddedDates(a, b);
  }

  // Перерисовывает каталог с учётом фильтров, сортировки и текущего фокуса.
  function render() {
    const focusedButton = document.activeElement?.closest('.entry-favorite, .delete-button, .entry-review-toggle, .entry-status, .watched-date-save');
    const focusSelector = ['delete-button', 'entry-review-toggle', 'entry-status', 'watched-date-save']
      // Определяет действие кнопки для восстановления фокуса.
      .find(name => focusedButton?.classList.contains(name));
    const focusAction = focusSelector ? `.${focusSelector}` : '.entry-favorite';
    const oldCards = [...list.children];
    const focusedCard = focusedButton?.closest('.entry');
    const focusedId = focusedCard?.dataset.id;
    const focusedIndex = oldCards.indexOf(focusedCard);
    list.replaceChildren();
    // Отбирает записи по разделу, категории, статусу и поисковому запросу.
    const visible = entries.filter(entry => (view === 'catalog' || (view === 'favorites' ? favoriteIds.has(entry.id) : isBest(entry)))
      && (categoryFilter === 'all' || entry.category === categoryFilter)
      && (statusFilter === 'all' || entry.status === statusFilter)
      && entry.title.toLocaleLowerCase('ru-RU').includes(searchQuery));
    if (view === 'catalog') visible.sort(compareCatalogEntries);
    // Располагает лучшие записи по убыванию личной оценки.
    if (view === 'best') visible.sort((a, b) => b.rating - a.rating);
    document.querySelector('#best-description').hidden = view !== 'best';
    document.querySelector('#catalog-sort-controls').hidden = view !== 'catalog';
    sortInput.value = catalogSort;
    document.querySelector('#catalog-sort-hint').hidden = catalogSort !== 'duration';
    document.querySelector('.sort-note').hidden = view === 'catalog';
    document.querySelector('.sort-note').textContent = view === 'best' ? 'Сначала лучшие' : 'Сначала новые';
    document.querySelector('#total-count').textContent = String(visible.length);
    empty.hidden = visible.length > 0;
    // Проверяет наличие избранных записей для пустого состояния.
    const noFavorites = view === 'favorites' && !entries.some(entry => favoriteIds.has(entry.id));
    const noBest = view === 'best' && !entries.some(isBest);
    const noEntries = entries.length === 0 && view === 'catalog';
    empty.querySelector('h3').textContent = noBest ? 'В лучшем пока пусто'
      : noFavorites ? 'В избранном пока пусто'
      : noEntries ? 'Здесь начнётся ваша история' : 'Ничего не найдено';
    empty.querySelector('p').textContent = noBest ? 'Отметьте просмотренное и поставьте личную оценку от 8.0'
      : noFavorites ? 'Добавляйте карточки кнопкой «В избранное»'
      : noEntries ? 'Добавьте первый тайтл — фильм на вечер, сериал на выходные или любимый мультфильм.'
      : statusFilter === 'all' ? 'Измените название или выберите другую категорию'
      : 'Измените название, категорию или статус.';
    const emptyButton = document.querySelector('#first-title-button');
    emptyButton.textContent = noFavorites || noBest ? 'Открыть каталог' : noEntries ? 'Добавить первый тайтл ↑' : 'Сбросить фильтры ↗';

    const fragment = document.createDocumentFragment();
    for (const [cardIndex, entry] of visible.entries()) {
      const card = document.querySelector('#entry-template').content.firstElementChild.cloneNode(true);
      card.dataset.category = entry.category;
      card.dataset.id = entry.id;
      card.querySelector('.entry-title').textContent = entry.title;
      card.querySelector('.entry-category').textContent = entry.category;
      card.querySelector('.entry-date').textContent = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(entry.createdAt);
      const hasWikidata = typeof entry.wikidataId === 'string' && /^Q[1-9]\d*$/.test(entry.wikidataId);
      const hasTVmaze = Number.isSafeInteger(entry.tvmazeId) && entry.tvmazeId > 0;
      const hasPoiskkino = (!entry.ratingProvider || entry.ratingProvider === 'poiskkino')
        && Number.isSafeInteger(entry.poiskkinoId) && entry.poiskkinoId > 0;
      const hasUnofficial = entry.ratingProvider === 'kinopoisk-unofficial'
        && Number.isSafeInteger(entry.kinopoiskId) && entry.kinopoiskId > 0;
      const hasExternalRatings = hasPoiskkino || hasUnofficial;
      const hasSource = hasExternalRatings || hasWikidata || hasTVmaze;
      const ratingLabel = !hasWikidata && hasTVmaze && entry.ratingSource === 'TVmaze' ? 'Рейтинг TVmaze' : 'Рейтинг';
      const details = [];
      if (/^[1-9]\d{3}$/.test(String(entry.year ?? ''))) details.push(String(entry.year));
      if (Number.isFinite(entry.catalogRating) && entry.catalogRating >= 0 && entry.catalogRating <= 10) details.push(`${ratingLabel} ${entry.catalogRating.toFixed(1)}`);
      if (Number.isInteger(entry.duration) && entry.duration > 0 && entry.duration <= 9999) {
        details.push(entry.durationUnit === 'seasons' ? seasonLabel(entry.duration) : `${entry.duration} мин`);
      }
      const detailLine = card.querySelector('.entry-details');
      detailLine.textContent = details.join(' · ');
      detailLine.hidden = details.length === 0;
      const externalScores = card.querySelector('.entry-source-ratings');
      externalScores.hidden = !hasExternalRatings;
      if (hasExternalRatings) {
        for (const [label, value] of [['КП', entry.kpRating], ['IMDb', entry.imdbRating]]) {
          const badge = document.createElement('span'); badge.className = 'rating-badge';
          badge.textContent = `${label}: ${typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= 10 ? value.toFixed(1) : '—'}`;
          externalScores.append(badge);
        }
      }
      const sourceLink = card.querySelector('.entry-source');
      sourceLink.hidden = !hasSource;
      sourceLink.textContent = hasUnofficial ? 'Данные Kinopoisk Unofficial' : hasPoiskkino ? 'Данные ПоискКино' : hasWikidata ? 'Данные Wikidata' : 'Данные TVmaze';
      if (hasSource) sourceLink.href = hasUnofficial ? 'https://kinopoiskapiunofficial.tech' : hasPoiskkino ? 'https://poiskkino.dev' : hasWikidata ? `https://www.wikidata.org/wiki/${entry.wikidataId}` : `https://www.tvmaze.com/shows/${entry.tvmazeId}`;
      card.querySelector('.entry-comment').textContent = entry.comment;
      card.querySelector('.entry-comment').hidden = !entry.comment;
      card.querySelector('.entry-art > span').textContent = { 'Фильм': '▶', 'Сериал': '▤', 'Мультфильм': '✳', 'Другое': '◈' }[entry.category];
      card.querySelector('.entry-art > small').textContent = 'КАДР';
      const posterKey = entry.title.trim().toLocaleLowerCase('ru-RU').replace(/\s+/g, ' ');
      const localPoster = Object.hasOwn(LOCAL_POSTERS, posterKey) ? LOCAL_POSTERS[posterKey] : null;
      const posterMatch = entry.category === 'Фильм' && localPoster
        && (entry.year === undefined || entry.year === null || entry.year === '' || String(entry.year) === localPoster.year);
      const poster = card.querySelector('.entry-poster');
      poster.alt = 'Постер: ' + entry.title;
      const art = card.querySelector('.entry-art');
      const hasSavedPoster = Object.hasOwn(entry, 'posterUrl');
      const posterSrc = hasSavedPoster ? window.KadrMovieAPI.safePosterURL(entry.posterUrl)
        : posterMatch ? 'assets/posters/' + localPoster.file : null;
      art.classList.toggle('poster-frame', hasSavedPoster || !!posterSrc);
      if (hasSavedPoster) {
        card.querySelector('.entry-art > span').textContent = '🎬';
        card.querySelector('.entry-art > small').textContent = 'Нет постера';
      }
      // Переключает видимость постера и его заглушки.
      const showPoster = visible => {
        poster.hidden = !visible;
        art.classList.toggle('has-poster', visible);
        card.querySelector('.entry-art > span').hidden = visible;
        card.querySelector('.entry-art > small').hidden = visible;
      };
      showPoster(!!posterSrc);
      if (posterSrc) {
        // Показывает заглушку при ошибке загрузки постера.
        poster.addEventListener('error', () => showPoster(false));
        poster.src = posterSrc;
      }
      const entryWatch = card.querySelector('.entry-watch');
      const entryPanel = card.querySelector('.entry-watch-panel');
      const panelId = 'entry-watch-' + cardIndex;
      entryPanel.id = panelId;
      entryWatch.setAttribute('aria-controls', panelId);
      entryWatch.setAttribute('aria-expanded', 'false');
      entryWatch.setAttribute('aria-label', 'Смотреть: ' + entry.title);
      entryPanel.hidden = true;
      const panelHeading = card.querySelector('.entry-watch-heading');
      panelHeading.id = panelId + '-heading';
      panelHeading.textContent = 'Где смотреть: ' + entry.title;
      entryPanel.setAttribute('aria-labelledby', panelHeading.id);
      populateWatchPlatforms(card.querySelector('.entry-watch-platforms'),
        // Возвращает актуальное название карточки, находя запись по идентификатору.
        () => entries.find(item => item.id === entry.id)?.title || '', card.querySelector('.entry-watch-error'));
      // Открывает панель площадок просмотра в карточке.
      entryWatch.addEventListener('click', () => {
        entryPanel.hidden = false;
        entryWatch.setAttribute('aria-expanded', 'true');
      });
      const score = card.querySelector('.entry-rating');
      score.hidden = entry.rating === null;
      if (entry.rating !== null) {
        score.textContent = `Ваша оценка ${entry.rating.toFixed(1)}`;
        const denominator = document.createElement('small');
        denominator.textContent = ' / 10';
        score.append(denominator);
        score.setAttribute('aria-label', `Ваша оценка ${entry.rating.toFixed(1)} из 10`);
      }
      const statusButton = card.querySelector('.entry-status');
      statusButton.dataset.status = entry.status;
      statusButton.textContent = entry.status === 'watched' ? '✓ Посмотрел' : '◷ Хочу посмотреть';
      statusButton.title = entry.status === 'watched' ? 'Переместить в «Хочу посмотреть»' : 'Отметить как просмотренное';
      // Переключает статус просмотра и сохраняет коллекцию.
      statusButton.addEventListener('click', () => {
        statusButton.focus();
        // Обновляет статус выбранной записи и при необходимости дату просмотра.
        const nextEntries = entries.map(item => {
          if (item.id !== entry.id) return item;
          const status = item.status === 'watched' ? 'planned' : 'watched';
          const watchedOn = status === 'watched' && !monthly.isWatchedOn(item.watchedOn)
            ? monthly.today() : item.watchedOn;
          return { ...item, status, ...(watchedOn !== undefined ? { watchedOn } : {}) };
        });
        if (persist(nextEntries)) render();
      });
      const favoriteButton = card.querySelector('.entry-favorite');
      const isFavorite = favoriteIds.has(entry.id);
      favoriteButton.textContent = isFavorite ? 'Убрать из избранного' : 'В избранное';
      favoriteButton.setAttribute('aria-pressed', String(isFavorite));
      favoriteButton.setAttribute('aria-label', `${favoriteButton.textContent}: ${entry.title}`);
      // Добавляет запись в избранное или убирает её и сохраняет результат.
      favoriteButton.addEventListener('click', () => {
        // Keep focus even in browsers that do not focus buttons on mouse clicks.
        favoriteButton.focus();
        if (favoriteIds.has(entry.id)) favoriteIds.delete(entry.id);
        else favoriteIds.add(entry.id);
        persistFavorites();
        render();
      });
      attachReviewEditor(card, entry);
      attachWatchedDate(card, entry);
      const deleteButton = card.querySelector('.delete-button');
      deleteButton.setAttribute('aria-label', `Удалить карточку «${entry.title}»`);
      deleteButton.hidden = entry.origin === 'builtin';
      // Удаляет карточку и предлагает отменить удаление.
      deleteButton.addEventListener('click', () => {
        deleteButton.focus();
        // Исключает удаляемую запись из коллекции.
        const nextEntries = entries.filter(item => item.id !== entry.id);
        const saved = persist(nextEntries, 'Не удалось удалить карточку из сохранённого каталога');
        if (!saved) return;
        if (editingId === entry.id) editingId = null;
        reviewDrafts.delete(entry.id);
        dateDrafts.delete(entry.id);
        render();
        showMessage(`«${entry.title}» удалён из каталога. `);
        const undo = document.createElement('button');
        undo.type = 'button';
        undo.className = 'text-button';
        undo.style.marginTop = '0';
        undo.textContent = 'Отменить удаление';
        // Восстанавливает удалённую карточку без дублирования.
        undo.addEventListener('click', () => {
          // Проверяет, есть ли восстанавливаемая запись в коллекции.
          const nextEntries = entries.some(item => item.id === entry.id) ? entries
            // Возвращает восстановленную запись на место по дате добавления.
            : [...entries, entry].sort((a, b) => b.createdAt - a.createdAt);
          if (persist(nextEntries, 'Не удалось восстановить карточку. Попробуйте ещё раз.')) {
            render();
            showMessage(`«${entry.title}» восстановлен.`);
          }
        });
        message.append(undo);
      });
      fragment.append(card);
    }
    list.append(fragment);
    if (focusedId !== undefined) {
      const cards = [...list.children];
      // Находит карточку для восстановления фокуса по идентификатору.
      const nextCard = cards.find(card => card.dataset.id === focusedId)
        || cards[Math.min(focusedIndex, cards.length - 1)];
      if (nextCard) nextCard.querySelector(focusAction).focus();
      else document.querySelector(`[data-view="${view}"]`).focus();
    }
    renderMonthlySummary();
  }

  // Добавляет редактор даты просмотра с проверкой и сохранением.
  function attachWatchedDate(card, entry) {
    const editor = document.querySelector('#watched-date-template').content.firstElementChild.cloneNode(true);
    const input = editor.querySelector('.watched-date-input');
    const hint = editor.querySelector('.watched-date-hint');
    const error = editor.querySelector('.watched-date-error');
    const save = editor.querySelector('.watched-date-save');
    const valid = monthly.isWatchedOn(entry.watchedOn);
    const id = `watched-date-${entry.id}`;
    editor.hidden = entry.status !== 'watched';
    input.id = id;
    input.max = monthly.today();
    input.value = dateDrafts.get(entry.id) ?? (valid ? entry.watchedOn : '');
    hint.id = `${id}-hint`;
    error.id = `${id}-error`;
    editor.querySelector('.watched-date-label').setAttribute('for', id);
    input.setAttribute('aria-describedby', `${hint.id} ${error.id}`);
    save.setAttribute('aria-label', `Сохранить дату просмотра: ${entry.title}`);
    hint.textContent = valid ? `Учтено: ${entry.watchedOn.split('-').reverse().join('.')}`
      : 'Дата просмотра не указана. Запись не включена в итоги за месяц.';
    // Запоминает черновик даты и снимает прежнюю ошибку поля.
    input.addEventListener('input', () => {
      dateDrafts.set(entry.id, input.value);
      input.setAttribute('aria-invalid', 'false');
      error.hidden = true;
    });
    // Проверяет дату просмотра и сохраняет её в коллекции.
    editor.addEventListener('submit', event => {
      event.preventDefault();
      dateDrafts.set(entry.id, input.value);
      if (!monthly.isWatchedOn(input.value)) {
        error.textContent = 'Укажите существующую дату не позже сегодняшнего дня';
        error.hidden = false;
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      // Находит актуальную запись перед сохранением даты.
      const current = entries.find(item => item.id === entry.id);
      if (!current || current.status !== 'watched') return;
      // Заменяет дату просмотра только у выбранной записи.
      const nextEntries = entries.map(item => item.id === entry.id ? { ...item, watchedOn: input.value } : item);
      const errorText = 'Не удалось сохранить дату просмотра. Попробуйте ещё раз.';
      if (!persist(nextEntries, errorText)) {
        error.textContent = errorText;
        error.hidden = false;
        return;
      }
      dateDrafts.delete(entry.id);
      save.focus();
      render();
      showMessage('Дата просмотра сохранена');
    });
    card.querySelector('.entry-body').append(editor);
  }

  // Обновляет итоги выбранного месяца и текст отчёта.
  function renderMonthlySummary() {
    const today = monthly.today();
    summaryMonth.max = today.slice(0, 7);
    const summary = monthly.summarize(entries, selectedMonth, today);
    document.querySelector('#monthly-period-title').textContent = summary.title;
    document.querySelector('#monthly-total').textContent = String(summary.total);
    document.querySelector('#monthly-films').textContent = String(summary.counts['Фильм']);
    document.querySelector('#monthly-series').textContent = String(summary.counts['Сериал']);
    document.querySelector('#monthly-cartoons').textContent = String(summary.counts['Мультфильм']);
    document.querySelector('#monthly-empty').hidden = summary.total !== 0;
    document.querySelector('#monthly-top-empty').hidden = summary.top.length !== 0;
    const top = document.querySelector('#monthly-top');
    top.replaceChildren();
    for (const item of summary.top) {
      const row = document.createElement('li');
      row.textContent = `${item.label} — ${item.count}`;
      top.append(row);
    }
    const delta = monthly.comparison(summary.difference, summary.previousTotal);
    document.querySelector('#monthly-previous').textContent = `${summary.previousTitle}: ${summary.previousTotal}`;
    document.querySelector('#monthly-comparison').textContent = delta;
    document.querySelector('#monthly-current').hidden = !summary.current;
    const warning = document.querySelector('#monthly-undated');
    warning.hidden = summary.undated === 0;
    warning.textContent = `Просмотренных без корректной даты: ${summary.undated}. Во всём каталоге; эти записи не включены в итоги и сравнение.`;
    const nextReport = monthly.report(summary);
    if (nextReport !== reportText) {
      reportText = nextReport;
      reportVersion++;
      document.querySelector('#monthly-copy-status').textContent = '';
      document.querySelector('#monthly-copy-fallback').hidden = true;
      document.querySelector('#monthly-report').value = reportText;
      document.querySelector('#monthly-announcement').textContent = `${summary.title}. Всего просмотрено: ${summary.total}. ${delta}. Без корректной даты: ${summary.undated}.`;
    }
  }

  // Добавляет редактор личной оценки и заметки с проверкой ввода.
  function attachReviewEditor(card, entry) {
    const toggle = card.querySelector('.entry-review-toggle');
    const editor = document.querySelector('#review-template').content.firstElementChild.cloneNode(true);
    const ratingInput = editor.querySelector('.review-rating-input');
    const noteInput = editor.querySelector('.review-note-input');
    const ratingError = editor.querySelector('.review-rating-error');
    const noteError = editor.querySelector('.review-note-error');
    const saveError = editor.querySelector('.review-save-error');
    const editorId = `review-${entry.id}`;
    editor.id = editorId;
    ratingInput.id = `${editorId}-rating`;
    noteInput.id = `${editorId}-note`;
    ratingError.id = `${editorId}-rating-error`;
    noteError.id = `${editorId}-note-error`;
    const hint = editor.querySelector('.review-hint');
    hint.id = `${editorId}-hint`;
    editor.querySelector('.review-rating-label').setAttribute('for', ratingInput.id);
    editor.querySelector('.review-note-label').setAttribute('for', noteInput.id);
    ratingInput.setAttribute('aria-describedby', `${hint.id} ${ratingError.id}`);
    noteInput.setAttribute('aria-describedby', noteError.id);
    toggle.setAttribute('aria-controls', editorId);
    toggle.setAttribute('aria-label', `Оценка и заметка: ${entry.title}`);
    const open = editingId === entry.id;
    toggle.setAttribute('aria-expanded', String(open));
    editor.hidden = !open;
    const draft = reviewDrafts.get(entry.id) || {
      ratingText: entry.rating === null ? '' : entry.rating.toFixed(1),
      noteText: entry.comment,
    };
    ratingInput.value = draft.ratingText;
    noteInput.value = draft.noteText;
    ratingInput.disabled = entry.status !== 'watched';
    hint.textContent = ratingInput.disabled ? 'Чтобы оценить, отметьте как просмотренное'
      : 'От 1.0 до 10.0; пустое поле снимает оценку';

    // Запоминает черновик оценки и заметки для текущей карточки.
    function rememberDraft() {
      reviewDrafts.set(entry.id, { ratingText: ratingInput.value, noteText: noteInput.value });
    }
    // Открывает или закрывает редактор оценки и заметки.
    toggle.addEventListener('click', () => {
      toggle.focus();
      if (editingId === entry.id) {
        editingId = null;
        reviewDrafts.delete(entry.id);
      } else {
        editingId = entry.id;
        rememberDraft();
      }
      render();
      if (editingId === entry.id) {
        // Находит перерисованную карточку для переноса фокуса в редактор.
        const rendered = [...list.children].find(item => item.dataset.id === entry.id);
        rendered?.querySelector(entry.status === 'watched' ? '.review-rating-input' : '.review-note-input').focus();
      }
    });
    // Запоминает оценку и снимает прежнюю ошибку поля.
    ratingInput.addEventListener('input', () => {
      rememberDraft();
      ratingInput.setAttribute('aria-invalid', 'false');
      ratingError.hidden = true;
    });
    // Запоминает заметку и снимает прежнюю ошибку поля.
    noteInput.addEventListener('input', () => {
      rememberDraft();
      noteInput.setAttribute('aria-invalid', 'false');
      noteError.hidden = true;
    });
    // Закрывает редактор и удаляет несохранённый черновик.
    editor.querySelector('.review-cancel').addEventListener('click', () => {
      toggle.focus();
      editingId = null;
      reviewDrafts.delete(entry.id);
      render();
    });
    // Проверяет оценку и длину заметки, затем сохраняет их.
    editor.addEventListener('submit', event => {
      event.preventDefault();
      rememberDraft();
      // Находит актуальную запись перед сохранением оценки и заметки.
      const current = entries.find(item => item.id === entry.id);
      if (!current) return;
      const personal = current.status === 'watched' ? parsePersonalRating(ratingInput.value)
        : { value: current.rating, error: '' };
      const noteTooLong = noteInput.value.length > 3000;
      ratingError.textContent = personal.error;
      ratingError.hidden = !personal.error;
      ratingInput.setAttribute('aria-invalid', String(Boolean(personal.error)));
      noteError.textContent = noteTooLong ? 'Заметка должна быть не длиннее 3000 символов' : '';
      noteError.hidden = !noteTooLong;
      noteInput.setAttribute('aria-invalid', String(noteTooLong));
      saveError.hidden = true;
      if (personal.error || noteTooLong) {
        (personal.error ? ratingInput : noteInput).focus();
        return;
      }
      // Обновляет оценку и заметку только у выбранной записи.
      const nextEntries = entries.map(item => item.id === entry.id
        ? { ...item, rating: personal.value, comment: noteInput.value.trim() } : item);
      const errorText = 'Не удалось сохранить оценку и заметку. Проверьте доступность хранилища браузера';
      if (!persist(nextEntries, errorText)) {
        saveError.textContent = errorText;
        saveError.hidden = false;
        return;
      }
      toggle.focus();
      editingId = null;
      reviewDrafts.delete(entry.id);
      render();
      showMessage('Оценка и заметка сохранены');
    });
    card.querySelector('.entry-body').append(editor);
  }

  // Подбирает окончание слова «сезон» для указанного количества.
  function seasonLabel(count) {
    const lastTwo = count % 100;
    const last = count % 10;
    const word = lastTwo >= 11 && lastTwo <= 14 ? 'сезонов'
      : last === 1 ? 'сезон' : last >= 2 && last <= 4 ? 'сезона' : 'сезонов';
    return `${count} ${word}`;
  }

  const validatedFields = ['movie-query', 'category', 'year', 'duration', 'personal-rating', 'comment'];

  // Обновляет текст ошибки поля и его атрибут доступности.
  function setFieldError(id, text = '') {
    const input = document.querySelector(`#${id}`);
    const error = document.querySelector(`#${id}-error`);
    input.setAttribute('aria-invalid', String(Boolean(text)));
    error.textContent = text;
    error.hidden = !text;
  }

  // Проверяет обязательное название после удаления крайних пробелов.
  function validateTitle(value) {
    const title = value.trim();
    if (title.length < 1 || title.length > 100) {
      return 'Введите название фильма или сериала';
    } else {
      return '';
    }
  }

  // Проверяет принадлежность категории разрешённому списку.
  function validateCategory(value) {
    if (!['Фильм', 'Сериал', 'Мультфильм'].includes(value.trim())) {
      return 'Выберите категорию';
    } else {
      return '';
    }
  }

  // Проверяет необязательный год и неверный ввод числового поля.
  function validateYear(value, badInput = false) {
    const text = value.trim();
    const year = Number(text);
    if (badInput) {
      return 'Укажите корректный год с 1895 по 2026';
    } else if (text === '') {
      return '';
    } else if (Number.isNaN(year) || !Number.isInteger(year) || year < 1895 || year > 2026 || !/^[0-9]{4}$/.test(text)) {
      return 'Укажите корректный год с 1895 по 2026';
    } else {
      return '';
    }
  }

  // Проверяет длину необязательной заметки после удаления крайних пробелов.
  function validateComment(value) {
    if (value.trim().length > 200) {
      return 'Заметка не должна превышать 200 символов';
    } else {
      return '';
    }
  }

  const createValidators = {
    'movie-query': validateTitle,
    category: validateCategory,
    year: validateYear,
    comment: validateComment,
  };

  const durationUnitSelect = document.querySelector('#duration-unit-select');
  let automaticDurationUnit = true;
  // Обновляет единицу длительности, подсказку и проверяет введённое число.
  function updateDurationUnit() {
    const seasons = durationUnitSelect.value === 'seasons';
    document.querySelector('#duration-unit').textContent = seasons ? 'В сезонах' : 'В минутах';
    document.querySelector('#duration').placeholder = seasons ? '2' : '120';
    const value = document.querySelector('#duration').value.trim();
    if (value) setFieldError('duration', /^[1-9]\d{0,3}$/.test(value) ? '' : 'Введите целое число от 1 до 9999');
  }
  // Подбирает единицу длительности по категории, пока включён автовыбор.
  document.querySelector('#category').addEventListener('change', () => {
    if (automaticDurationUnit) durationUnitSelect.value = document.querySelector('#category').value === 'Сериал' ? 'seasons' : 'minutes';
    updateDurationUnit();
  });
  // Запоминает ручной выбор единицы длительности и обновляет поле.
  durationUnitSelect.addEventListener('change', () => { automaticDurationUnit = false; updateDurationUnit(); });
  // Включает автоматический выбор единицы длительности после сброса формы.
  form.addEventListener('reset', () => { automaticDurationUnit = true; });
  for (const id of validatedFields) {
    const input = document.querySelector(`#${id}`);
    // Повторно проверяет исправляемое поле, сохраняя ошибки остальных полей.
    input.addEventListener(id === 'category' ? 'change' : 'input', () => {
      if (createValidators[id]) {
        if (document.querySelector(`#${id}-error`).textContent) {
          setFieldError(id, createValidators[id](input.value, input.validity?.badInput));
        }
      } else {
        setFieldError(id);
      }
    });
  }
  updateDurationUnit();

  // Разрешает личную оценку только для просмотренных записей.
  function updateCreateRating() {
    const watched = new FormData(form).get('status') === 'watched';
    document.querySelector('#personal-rating').disabled = !watched;
    document.querySelector('#personal-rating-hint').textContent = watched
      ? 'От 1.0 до 10.0; пустое поле — без оценки' : 'Чтобы оценить, отметьте как просмотренное';
    if (!watched) setFieldError('personal-rating');
  }
  form.addEventListener('change', updateCreateRating);
  updateCreateRating();

  // Проверяет поля формы, сохраняет новую карточку и сбрасывает фильтры.
  form.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(form);
    const title = String(values.get('movieQuery') || '').trim();
    const category = String(values.get('category') || '').trim();
    const year = String(values.get('year') || '').trim();
    const rawDuration = String(values.get('duration') || '').trim();
    const status = String(values.get('status') || 'planned');
    const personal = status === 'watched' ? parsePersonalRating(String(values.get('personalRating') || '')) : { value: null, error: '' };
    const comment = String(values.get('comment') || '').trim();
    const errors = {
      'personal-rating': personal.error,
      comment: validateComment(comment),
      'movie-query': validateTitle(title),
      category: validateCategory(category),
      year: validateYear(year, document.querySelector('#year').validity?.badInput),
      duration: /^[1-9]\d{0,3}$/.test(rawDuration) ? '' : 'Введите целое число от 1 до 9999',
    };
    for (const id of validatedFields) setFieldError(id, errors[id]);
    // Находит первое поле с ошибкой для переноса фокуса.
    const firstError = validatedFields.find(id => errors[id]);
    if (firstError) {
      showMessage('Проверьте отмеченные поля.', true);
      document.querySelector(`#${firstError}`).focus();
      return;
    }
    const entry = {
      id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      title, category, year,
      catalogRating: null,
      posterUrl: null,
      duration: Number(rawDuration),
      durationUnit: ['seasons', 'minutes'].includes(values.get('durationUnit')) ? values.get('durationUnit') : category === 'Сериал' ? 'seasons' : 'minutes',
      origin: 'user',
      status,
      ...(status === 'watched' ? { watchedOn: monthly.today() } : {}),
      rating: personal.value,
      comment,
      createdAt: Date.now(),
      ...(window.KadrOnlineSearch?.getMetadata?.() || {}),
    };
    if (!persist([entry, ...entries], 'Не удалось сохранить карточку. Проверьте доступность хранилища браузера')) return;
    form.reset();
    updateCreateRating();
    updateDurationUnit();
    setView('catalog');
    resetFilters();
    showMessage('Карточка добавлена');
  });

  // Сбрасывает поиск, фильтры и сортировку каталога.
  function resetFilters() {
    categoryFilter = 'all';
    statusFilter = 'all';
    catalogSort = 'newest';
    searchQuery = '';
    searchInput.value = '';
    document.querySelector('#status-filter').value = 'all';
    updateCategoryButtons();
    render();
  }

  // Обновляет выделение кнопок категорий и их атрибуты доступности.
  function updateCategoryButtons() {
    for (const button of document.querySelectorAll('[data-category].filter-chip')) {
      const active = button.dataset.category === categoryFilter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    }
  }

  // Выбирает категорию по нажатой кнопке и обновляет каталог.
  document.querySelector('#category-filters').addEventListener('click', event => {
    const button = event.target.closest('button[data-category]');
    if (!button) return;
    categoryFilter = button.dataset.category;
    updateCategoryButtons();
    render();
  });
  // Применяет выбранный статус просмотра к каталогу.
  document.querySelector('#status-filter').addEventListener('change', event => {
    statusFilter = event.target.value;
    render();
  });
  // Проверяет выбранный режим сортировки и обновляет каталог.
  sortInput.addEventListener('change', () => {
    catalogSort = catalogSortModes.includes(sortInput.value) ? sortInput.value : 'newest';
    render();
  });
  document.querySelector('#reset-catalog-filters').addEventListener('click', resetFilters);
  // Переключает раздел коллекции и выделение кнопок навигации.
  function setView(nextView) {
    view = nextView;
    for (const button of document.querySelectorAll('[data-view]')) {
      const active = button.dataset.view === view;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    }
  }

  // Открывает выбранный раздел коллекции и перерисовывает карточки.
  document.querySelector('#collection-views').addEventListener('click', event => {
    const button = event.target.closest('button[data-view]');
    if (!button) return;
    setView(button.dataset.view);
    render();
  });
  // Обновляет поисковый запрос без учёта регистра и фильтрует каталог.
  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value.trim().toLocaleLowerCase('ru-RU');
    render();
  });
  // Открывает каталог, сбрасывает фильтры или переводит фокус к добавлению.
  document.querySelector('#first-title-button').addEventListener('click', () => {
    // Проверяет наличие избранных записей перед переходом к каталогу.
    if ((view === 'favorites' && !entries.some(entry => favoriteIds.has(entry.id)))
      || (view === 'best' && !entries.some(isBest))) {
      setView('catalog');
      render();
    } else if (entries.length > 0) resetFilters();
    else document.querySelector('#movie-query').focus();
  });
  // Синхронизирует коллекцию и избранное с изменениями в другой вкладке.
  window.addEventListener('storage', event => {
    if (![STORAGE_KEY, FAVORITES_KEY, backup.journalKey, null].includes(event.key)) return;
    cancelPendingImport();
    try {
      // Ignore intermediate journalled writes; the commit/removal event reloads both keys.
      backup.assertReady(localStorage);
      let [rawEntries, rawFavorites] = backup.snapshot(localStorage);
      if (event.key === null) { rawEntries = null; rawFavorites = null; }
      else if (event.key === STORAGE_KEY) rawEntries = event.newValue;
      else if (event.key === FAVORITES_KEY) rawFavorites = event.newValue;
      const saved = JSON.parse(rawEntries || '[]');
      if (Array.isArray(saved)) {
        // Располагает синхронизированные записи от новых к старым.
        entries = saved.filter(isEntry).sort((a, b) => b.createdAt - a.createdAt);
        favoriteIds = parseFavorites(rawFavorites);
        if (event.key === backup.journalKey) {
          message.replaceChildren();
          message.hidden = true;
          editingId = null;
          reviewDrafts.clear(); dateDrafts.clear();
        }
        render();
      }
    } catch { /* Keep the consistent in-memory list while another tab imports. */ }
  });

  summaryMonth.value = selectedMonth;
  // Проверяет выбранный месяц и обновляет месячный отчёт.
  summaryMonth.addEventListener('change', () => {
    const value = summaryMonth.value;
    const error = document.querySelector('#summary-month-error');
    if (!monthly.isMonth(value) || value > monthly.today().slice(0, 7)) {
      error.textContent = 'Выберите текущий или прошедший месяц с годом из четырёх цифр';
      error.hidden = false;
      summaryMonth.setAttribute('aria-invalid', 'true');
      return;
    }
    selectedMonth = value;
    error.hidden = true;
    summaryMonth.setAttribute('aria-invalid', 'false');
    renderMonthlySummary();
  });
  // Копирует отчёт и предлагает ручное копирование при ошибке.
  document.querySelector('#copy-monthly-report').addEventListener('click', async () => {
    // Snapshot the report at the click, including when clipboard permission takes time.
    const text = reportText;
    const version = reportVersion;
    const button = document.querySelector('#copy-monthly-report');
    const status = document.querySelector('#monthly-copy-status');
    button.disabled = true;
    status.textContent = '';
    try {
      const clipboard = window.navigator?.clipboard;
      if (!clipboard?.writeText) throw new Error('Clipboard unavailable');
      await clipboard.writeText(text);
      if (version === reportVersion) {
        document.querySelector('#monthly-copy-fallback').hidden = true;
        status.textContent = 'Отчёт скопирован';
      }
    } catch {
      if (version === reportVersion) {
        const output = document.querySelector('#monthly-report');
        output.value = text;
        document.querySelector('#monthly-copy-fallback').hidden = false;
        status.textContent = 'Скопируйте текст вручную: Ctrl+C или Command+C. На телефоне выделите текст и выберите «Скопировать».';
        output.focus();
        output.select();
      }
    } finally {
      button.disabled = false;
    }
  });

  render();
  if (!storageAvailable) showMessage('Не удалось прочитать сохранённый список. Проверьте, разрешено ли браузеру хранение данных.', true);
})();
