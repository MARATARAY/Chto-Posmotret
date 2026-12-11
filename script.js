// Подключает только форму обратной связи и скрывает её состояние.
(() => {
  'use strict';

  const form = document.querySelector('#feedback-form');
  const button = document.querySelector('#feedback-submit');
  const status = document.querySelector('#feedback-status');
  const ids = ['feedback-name', 'feedback-email', 'feedback-phone', 'feedback-message'];
  const fields = ids.map(id => document.getElementById(id));
  const phone = document.querySelector('#feedback-phone');
  const prefix = '+7 (';
  const touched = new Set();
  let phoneDigits = '';

  // Проверяет обязательное имя и допустимые разделители между буквами.
  function nameError(value) {
    const name = value.trim();
    if (name.length < 2 || name.length > 50 || !/^[\p{L} -]+$/u.test(name)
      || !/^[\p{Script_Extensions=Latin}\p{Script_Extensions=Cyrillic}]+(?:[ -][\p{Script_Extensions=Latin}\p{Script_Extensions=Cyrillic}]+)*$/u.test(name)) {
      return 'Введите имя от 2 до 50 символов';
    } else {
      return '';
    }
  }

  // Проверяет обязательный адрес с доменом и единственным символом @.
  function emailError(value) {
    const email = value.trim();
    const parts = email.split('@');
    if (email === '' || email.length > 254 || parts.length !== 2
      || !/^[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*$/.test(parts[0])
      || !/^(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(parts[1])) {
      return 'Введите корректный E-mail';
    } else {
      return '';
    }
  }

  // Проверяет полный обязательный телефон в новом формате.
  function phoneError(value) {
    if (!/^\+7 \([0-9]{3}\) [0-9]{7}$/.test(value)) {
      return 'Введите номер в формате +7 (ХХХ) ХХХХХХХ';
    } else {
      return '';
    }
  }

  // Проверяет обязательное сообщение после удаления крайних пробелов.
  function messageError(value) {
    const length = value.trim().length;
    if (length < 5 || length > 300) {
      return 'Введите сообщение от 5 до 300 символов';
    } else {
      return '';
    }
  }

  const validators = [nameError, emailError, phoneError, messageError];

  // Показывает ошибку поля и обновляет его состояние доступности.
  function showError(field, text) {
    const output = document.getElementById(field.id + '-error');
    output.textContent = text;
    output.hidden = text === '';
    field.setAttribute('aria-invalid', String(text !== ''));
  }

  // Пересчитывает кнопку и показывает ошибки только затронутых полей.
  function updateValidity() {
    const errors = fields.map((field, index) => validators[index](field.value));
    fields.forEach((field, index) => {
      if (touched.has(field.id)) showError(field, errors[index]);
    });
    button.disabled = errors.some(error => error !== '');
    return errors;
  }

  // Оставляет десять цифр номера, распознавая вставленный код страны.
  function extractPhoneDigits(value) {
    let digits = value.replace(/[^0-9]/g, '');
    if (/^\s*\+7/.test(value) || (digits.length === 11 && digits.startsWith('7'))) {
      digits = digits.slice(1);
    }
    return digits.slice(0, 10);
  }

  // Преобразует количество цифр слева в позицию каретки в маске.
  function phoneCaret(index) {
    if (index < 3) return prefix.length + index;
    return prefix.length + index + 2;
  }

  // Рисует маску из состояния цифр и восстанавливает каретку.
  function renderPhone(caretIndex) {
    phone.value = prefix + phoneDigits.slice(0, 3);
    if (phoneDigits.length >= 3) phone.value += ') ' + phoneDigits.slice(3);
    if (document.activeElement === phone) {
      const position = phoneCaret(Math.min(caretIndex, phoneDigits.length));
      phone.setSelectionRange(position, position);
    }
  }

  // Считает только цифры абонентского номера до указанной позиции.
  function digitIndex(position) {
    return phone.value.slice(prefix.length, Math.max(prefix.length, position)).replace(/[^0-9]/g, '').length;
  }

  // Меняет выделенные цифры номера, сохраняя префикс и разделители.
  function editPhone(text, deletion = '') {
    let start = digitIndex(phone.selectionStart ?? prefix.length);
    let end = digitIndex(phone.selectionEnd ?? prefix.length);
    if (start === end && deletion === 'backward' && start > 0) start -= 1;
    else if (start === end && deletion === 'forward') end = Math.min(end + 1, phoneDigits.length);
    const inserted = text === '' ? '' : extractPhoneDigits(text);
    if (text === '' || inserted !== '') {
      phoneDigits = (phoneDigits.slice(0, start) + inserted + phoneDigits.slice(end)).slice(0, 10);
    }
    renderPhone(start + inserted.length);
    touched.add(phone.id);
    status.textContent = '';
    updateValidity();
  }

  // Восстанавливает маску после автозаполнения или неподдержанного beforeinput.
  function normalizePhone() {
    const value = phone.value;
    const caret = phone.selectionStart ?? value.length;
    const beforeCaret = value.slice(0, caret);
    const count = extractPhoneDigits(beforeCaret).length;
    phoneDigits = extractPhoneDigits(value);
    renderPhone(count);
  }

  // Возвращает каретку из защищённого префикса в редактируемую часть.
  function protectPhoneCaret() {
    if (phone.selectionStart === phone.selectionEnd && phone.selectionStart < prefix.length) {
      phone.setSelectionRange(prefix.length, prefix.length);
    }
  }

  // Добавляет префикс при первом фокусе без преждевременной ошибки.
  phone.addEventListener('focus', () => {
    phoneDigits = extractPhoneDigits(phone.value);
    renderPhone(phoneDigits.length);
    updateValidity();
  });

  // Перехватывает вставку и удаление, изменяя только цифры номера.
  phone.addEventListener('beforeinput', event => {
    if (event.isComposing || !event.cancelable) return;
    if (event.inputType.startsWith('insert') && event.data !== null) {
      event.preventDefault();
      editPhone(event.data);
    } else if (event.inputType.startsWith('delete')) {
      event.preventDefault();
      editPhone('', event.inputType.includes('Backward') ? 'backward' : 'forward');
    }
  });

  // Форматирует вставленный номер без дублирования кода страны.
  phone.addEventListener('paste', event => {
    if (!event.clipboardData) return;
    event.preventDefault();
    editPhone(event.clipboardData.getData('text'));
  });

  // Вырезает выделенные цифры, оставляя обязательный префикс.
  phone.addEventListener('cut', event => {
    event.preventDefault();
    event.clipboardData?.setData('text/plain', phone.value.slice(phone.selectionStart, phone.selectionEnd));
    if (phone.selectionStart !== phone.selectionEnd) editPhone('');
  });

  phone.addEventListener('click', protectPhoneCaret);
  phone.addEventListener('keyup', protectPhoneCaret);

  // Очищает имя и адрес, форматирует телефон и обновляет ошибки.
  function handleFieldInput(event) {
    if (event.isComposing) return;
    const field = event.currentTarget;
    const caret = field.selectionStart;
    if (field.id === 'feedback-name' || field.id === 'feedback-email') {
      const forbidden = field.id === 'feedback-name'
        ? /[^\p{Script_Extensions=Latin}\p{Script_Extensions=Cyrillic} -]/gu : /[^A-Za-z0-9@._-]/g;
      let beforeCaret = field.value.slice(0, caret ?? field.value.length).replace(forbidden, '');
      let cleaned = field.value.replace(forbidden, '');
      if (field.id === 'feedback-name') {
        beforeCaret = beforeCaret.replace(/[^\p{L} -]/gu, '');
        cleaned = cleaned.replace(/[^\p{L} -]/gu, '');
      }
      if (cleaned !== field.value) {
        field.value = cleaned;
        if (field.type === 'text' && caret !== null) field.setSelectionRange(beforeCaret.length, beforeCaret.length);
      }
    } else if (field === phone) {
      normalizePhone();
    }
    touched.add(field.id);
    status.textContent = '';
    updateValidity();
  }

  for (const field of fields) {
    field.addEventListener('input', handleFieldInput);
    field.addEventListener('change', handleFieldInput);
    field.addEventListener('compositionend', handleFieldInput);
    // Показывает ошибку посещённого поля при выходе из него.
    field.addEventListener('blur', () => {
      touched.add(field.id);
      updateValidity();
    });
  }

  // Сбрасывает ошибки, состояние маски и кнопку после нативного reset.
  function resetFeedbackState() {
    phoneDigits = '';
    touched.clear();
    fields.forEach(field => showError(field, ''));
    button.disabled = true;
    setTimeout(updateValidity, 0);
  }

  form.addEventListener('reset', resetFeedbackState);

  // Повторно проверяет все поля даже при программной отправке формы.
  form.addEventListener('submit', event => {
    event.preventDefault();
    fields.forEach(field => touched.add(field.id));
    status.textContent = '';
    const errors = updateValidity();
    const firstError = errors.findIndex(error => error !== '');
    if (firstError !== -1) {
      fields[firstError].focus();
    } else {
      status.textContent = 'Спасибо, сообщение получено';
      form.reset();
    }
  });

  updateValidity();
})();
