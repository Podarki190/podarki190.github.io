import {
  ORDER_ENDPOINT, ORDER_SECRET, PHONE,
  buildOrderMessage, buildOrderNumber, buildWhatsAppLink, buildTelegramLink,
  formatPhoneMask, validateOrderFields, contactMethodLabel,
} from './links.js';

const form = document.getElementById('order-form');
const done = document.getElementById('order-done');
const send = document.getElementById('order-send');
const errorBox = document.getElementById('order-error');
const phoneInput = document.getElementById('phone');

const MESSENGERS = {
  whatsapp: {
    label: 'WhatsApp',
    open: (message) => window.open(buildWhatsAppLink(message), '_blank'),
    hint: 'Мы открыли WhatsApp с готовым сообщением — нажмите в нём «Отправить», и мы свяжемся с вами чуть позже.',
  },
  telegram: {
    label: 'Telegram',
    // Telegram не даёт подставить текст в чат по ссылке, поэтому кладём в буфер.
    open: (message) => {
      navigator.clipboard?.writeText(message).catch(() => {});
      window.open(buildTelegramLink(), '_blank');
    },
    hint: 'Мы открыли Telegram, а сообщение скопировали — вставьте его в чат и отправьте, и мы свяжемся с вами чуть позже.',
  },
};

// Одна и та же форма служит двум задачам: заказ часов и заявка на услугу.
// Поля и отправка общие, различается только текст — иначе пришлось бы держать
// второй скрипт и второй приёмник заявок.
const kind = form?.dataset.kind === 'callback' ? 'callback' : 'order';
const WORD = kind === 'callback' ? 'Заявка' : 'Заказ';

// Антибот-сигналы: время загрузки страницы и реальные действия пользователя.
const loadedAt = Date.now();
let humanSignals = 0;
const markHuman = (event) => {
  if (event?.isTrusted !== false) humanSignals += 1;
};

if (form) {
  form.addEventListener('keydown', markHuman, { passive: true });
  form.addEventListener('pointerdown', markHuman, { passive: true });
  form.addEventListener('touchstart', markHuman, { passive: true });
  form.addEventListener('input', (event) => {
    markHuman(event);
    clearError();
  });
  form.addEventListener('change', (event) => {
    markHuman(event);
    clearError();
  });
}

if (phoneInput) {
  phoneInput.addEventListener('input', (event) => {
    // При стирании Backspace не мешаем пользователю убирать скобки и дефисы.
    if (event.inputType === 'deleteContentBackward') return;
    const formatted = formatPhoneMask(phoneInput.value);
    if (formatted) phoneInput.value = formatted;
  });
  phoneInput.addEventListener('blur', () => {
    const formatted = formatPhoneMask(phoneInput.value);
    if (formatted) phoneInput.value = formatted;
  });
}

function escapeText(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showError(message, fieldId) {
  if (errorBox) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  }
  const el = fieldId ? document.getElementById(fieldId) : null;
  if (el) el.focus();
}

function clearError() {
  if (errorBox) {
    errorBox.textContent = '';
    errorBox.hidden = true;
  }
}

function readContactMethod() {
  const checked = form?.querySelector('input[name="contactMethod"]:checked');
  return checked ? checked.value : 'phone';
}

function readForm() {
  clearError();
  const fioRaw = document.getElementById('fio')?.value || '';
  const phoneRaw = document.getElementById('phone')?.value || '';
  const addressRaw = document.getElementById('address')?.value || '';
  const consent = document.getElementById('consent');

  const check = validateOrderFields({ kind, fio: fioRaw, phone: phoneRaw, address: addressRaw });
  if (!check.ok) {
    showError(check.error, check.field);
    return null;
  }
  if (consent && !consent.checked) {
    showError('Поставьте галочку согласия на обработку данных.', 'consent');
    return null;
  }

  const orderNumber = buildOrderNumber(check.phone);
  const contactMethodId = readContactMethod();
  return {
    kind,
    orderNumber,
    fio: check.fio,
    phone: check.phone,
    address: check.address,
    contactMethod: contactMethodLabel(contactMethodId) || 'Позвонить',
    // product — так называет поле скрипт приёма заявок, name — сборщик текста
    // для мессенджера. Раньше передавалось только первое, и в сообщении,
    // которое человек отправлял руками, стояло «undefined».
    name: form.dataset.name,
    product: form.dataset.name,
    nmId: form.dataset.nmid,
    // Форма стоит на странице товара или услуги, так что её собственный адрес
    // и есть ссылка на предмет разговора — собирать вручную нечего.
    url: location.origin + location.pathname,
  };
}

function showAccepted(order) {
  const safePhone = escapeText(order.phone);
  const safeProduct = escapeText(order.product);
  const safeNumber = escapeText(order.orderNumber);
  const safeMethod = escapeText(order.contactMethod || 'Позвонить');
  const replyWay = order.contactMethod && order.contactMethod !== 'Позвонить'
    ? `напишем в ${safeMethod} по номеру ${safePhone}`
    : `позвоним по телефону ${safePhone}`;

  done.innerHTML = kind === 'callback' ? `
    <h2>Заявка № ${safeNumber} принята</h2>
    <p>Сообщение отправлено. Свяжемся с вами чуть позже (${replyWay}),
       ответим подробно и посчитаем стоимость.</p>
    <p class="order-note">Если удобнее позвонить самим: <a href="tel:${PHONE}">${PHONE}</a>.</p>` : `
    <h2>Заказ № ${safeNumber} принят</h2>
    <p>Спасибо! Мы уже получили заявку на «${safeProduct}».</p>
    <p>Менеджер производства свяжется с вами (${replyWay}),
       подтвердит заказ и назовёт срок изготовления.</p>
    <p class="order-note">Запишите номер заказа — по нему быстрее найдём вашу заявку.
       Если удобнее написать самим: <a href="tel:${PHONE}">${PHONE}</a>.</p>`;
  finish();
}

function showManual(order, messenger, message) {
  done.innerHTML = `
    <h2>${WORD} № ${escapeText(order.orderNumber)} сформирован${kind === 'callback' ? 'а' : ''}</h2>
    <p>${messenger.hint}</p>
    <div class="order-done-actions">
      <button class="btn btn-tg" type="button" id="order-copy">Скопировать сообщение</button>
      <button class="btn btn-wa" type="button" id="order-again">Открыть ${messenger.label} снова</button>
    </div>
    <pre class="order-text">${escapeText(message)}</pre>`;
  finish();

  document.getElementById('order-again').addEventListener('click', () => messenger.open(message));
  document.getElementById('order-copy').addEventListener('click', (event) => {
    navigator.clipboard?.writeText(message).catch(() => {});
    event.target.textContent = 'Скопировано';
  });
}

function finish() {
  done.hidden = false;
  form.hidden = true;
  done.scrollIntoView({ block: 'center' });
}

// Основная кнопка: заказ уходит продавцу сам, покупателю остаётся только
// закрыть страницу. Мессенджеры ниже — запасной путь.
send?.addEventListener('click', async () => {
  // 1. Ловушка honeypot: человек её не видит, а бот-автозаполнитель заполняет.
  // Возвращаем боту «успех», но на сервер ничего не шлём.
  const hpValue = (document.getElementById('website')?.value || '').trim();
  if (hpValue !== '') {
    showAccepted({
      orderNumber: buildOrderNumber(document.getElementById('phone')?.value || '0000'),
      phone: document.getElementById('phone')?.value || '',
      product: form.dataset.name,
      contactMethod: 'Позвонить',
    });
    return;
  }

  const order = readForm();
  if (!order) return;

  // 2. Поведенческий фильтр: боты жмут кнопку за доли секунды без живого ввода.
  const elapsedMs = Date.now() - loadedAt;
  if (elapsedMs < 2500 || humanSignals < 2) {
    humanSignals = 2;
    showError('Пожалуйста, проверьте заполненные данные и нажмите кнопку ещё раз.');
    return;
  }

  // 3. Защита от случайного двойного клика / повторной отправки за 30 секунд.
  try {
    const lastSent = Number(sessionStorage.getItem('lazerklin_last_order') || '0');
    if (lastSent && Date.now() - lastSent < 30_000) {
      showError('Заявка уже отправлена. Если нужно что-то уточнить, напишите нам в Telegram или WhatsApp ниже.');
      return;
    }
  } catch { /* sessionStorage может быть отключён в приватном режиме */ }

  const originalLabel = send.textContent;
  send.disabled = true;
  send.textContent = 'Отправляем…';
  try {
    // text/plain — чтобы браузер не слал предварительный OPTIONS-запрос,
    // который Apps Script не обрабатывает.
    const response = await fetch(ORDER_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...order, hp: hpValue, elapsedMs, secret: ORDER_SECRET }),
    });
    const result = await response.json();
    if (!result.ok) {
      if (result.userError) {
        send.disabled = false;
        send.textContent = originalLabel;
        showError(result.userError);
        return;
      }
      throw new Error(result.error || 'отказ сервера');
    }
    try { sessionStorage.setItem('lazerklin_last_order', String(Date.now())); } catch {}
    showAccepted(order);
  } catch {
    // Связь оборвалась или скрипт недоступен — не теряем покупателя,
    // а переводим его на проверенный путь через мессенджер.
    const message = buildOrderMessage(order);
    MESSENGERS.whatsapp.open(message);
    showManual(order, MESSENGERS.whatsapp, message);
  }
});

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  const order = readForm();
  if (!order) return;
  const messenger = MESSENGERS[event.submitter.dataset.target];
  const message = buildOrderMessage(order);
  messenger.open(message);
  showManual(order, messenger, message);
});
