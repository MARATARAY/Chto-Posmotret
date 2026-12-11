const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Создаёт изолированный DOM формы без сети и постоянного хранилища.
function feedback() {
  const elements = new Map();
  const pending = [];
  const document = { activeElement: null, getElementById: element, querySelector: selector => element(selector.slice(1)) };
  // Создаёт элемент с событиями, фокусом и выделением текста.
  function element(id) {
    if (!elements.has(id)) {
      const handlers = {};
      const field = {
        id, value: '', textContent: '', hidden: id.endsWith('-error'), disabled: false,
        type: id === 'feedback-email' ? 'email' : id === 'feedback-phone' ? 'tel' : 'text',
        selectionStart: 0, selectionEnd: 0, attrs: {}, handlers,
        // Запоминает обработчик без замены уже подключённых событий.
        addEventListener(type, handler) { (handlers[type] ||= []).push(handler); },
        // Устанавливает атрибут состояния доступности.
        setAttribute(name, value) { this.attrs[name] = value; },
        // Задаёт выделение в строке ввода.
        setSelectionRange(start, end) { this.selectionStart = start; this.selectionEnd = end; },
        // Переводит фокус с вызовом соответствующего события.
        focus() { document.activeElement = this; dispatch(id, 'focus'); },
      };
      elements.set(id, field);
    }
    return elements.get(id);
  }
  // Запускает событие и затем отложенные действия браузера.
  function dispatch(id, type, extra = {}) {
    const field = element(id);
    const event = { currentTarget: field, target: field, cancelable: true, defaultPrevented: false,
      // Отмечает отмену действия браузера.
      preventDefault() { this.defaultPrevented = true; }, ...extra };
    for (const handler of field.handlers[type] || []) handler(event);
    return event;
  }
  const ids = ['name', 'email', 'phone', 'message'];
  const form = element('feedback-form');
  // Воспроизводит порядок нативного reset: событие, сброс значений, таймеры.
  form.reset = () => {
    dispatch(form.id, 'reset');
    for (const id of ids) element('feedback-' + id).value = '';
    form.resets = (form.resets || 0) + 1;
    while (pending.length) pending.shift()();
  };
  // Останавливает проверку, если обработчик обратился к сети или хранилищу.
  function forbidden() { throw new Error('Unexpected network/storage access'); }
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'script.js'), 'utf8'), {
    document, setTimeout: handler => pending.push(handler), fetch: forbidden,
    localStorage: { getItem: forbidden, setItem: forbidden, removeItem: forbidden },
  });
  return { element, document, dispatch,
    // Вводит значение и вызывает пользовательское событие ввода.
    input(id, value, type = 'input') {
      const field = element('feedback-' + id);
      field.value = value; field.selectionStart = field.selectionEnd = value.length;
      dispatch(field.id, type);
    },
    // Заполняет все четыре поля допустимыми значениями.
    fill() {
      this.input('name', 'Анна'); this.input('email', 'anna@example.com');
      this.input('phone', '7011234567'); this.input('message', 'Привет');
    },
    // Отправляет событие независимо от disabled для проверки защитного условия.
    submit() { return dispatch(form.id, 'submit'); },
  };
}
module.exports = { feedback };
