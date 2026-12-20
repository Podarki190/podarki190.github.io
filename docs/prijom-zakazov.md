# Автоматический приём заказов

Цель: покупатель жмёт «Оформить заказ» → видит «Заказ принят» → заказ сам падает
продавцу. Никаких мессенджеров, копирований и «вставьте сообщение».

## Почему именно так

Сайт статический, своего сервера нет. Значит, отправлять заказ должен кто-то на
стороне. Варианты, которые рассматривались:

| вариант | почему не он |
|---|---|
| Бот Telegram прямо из браузера | Токен бота попадёт в код сайта, а код открыт всем. Любой сможет писать от имени бота. |
| Formspree и подобные | Ещё один платный сервис и чужое хранилище с телефонами покупателей. |
| Своя функция на Cloudflare/Vercel | Работает, но это ещё один аккаунт и ещё одно место, где что-то ломается. |
| **Google Apps Script** | **Выбран.** Аккаунт уже есть, скрипт уже используется для карточек. Заказы падают в гугл-таблицу — это и есть готовая панель заказов. Токен бота лежит на стороне Google, в браузер не попадает. |

## Что нужно сделать один раз

### 1. Таблица заказов
Создать гугл-таблицу «Заказы с сайта», первая строка — заголовки:
`Дата | Номер заказа | Товар | Артикул WB | ФИО | Телефон | Адрес / задача | Способ связи | Страница`

### 2. Бот в Telegram (чтобы заказ прилетал уведомлением)
1. Написать [@BotFather](https://t.me/BotFather) → `/newbot` → получить токен.
2. Написать своему новому боту любое сообщение (иначе он не сможет вам ответить).
3. Открыть `https://api.telegram.org/bot<ТОКЕН>/getUpdates` и найти там `"chat":{"id":123456789}` — это ваш ID.

### 3. Скрипт (с защитой от ботов и аккуратными уведомлениями)
В таблице: Расширения → Apps Script, вставить код ниже, заменить три строки
вверху. Затем Развернуть → Управление развёртываниями → изменить (или Новое развёртывание) → тип «Веб-приложение»,
доступ «Все».

> **Если обновляете существующий скрипт:** выбирайте **Развернуть → Управление развёртываниями → значок карандаша → Версия: Новая версия → Развернуть**. Тогда адрес `…/exec` не изменится, и на сайте ничего менять не придётся.

```js
const SECRET = 'придумайте_длинную_строку';   // тот же секрет пропишем на сайте
const TG_TOKEN = '';                          // токен бота из BotFather
const TG_CHAT = '';                           // ваш ID из getUpdates

function normalizeRuPhone(raw) {
  let digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 10 && /^[3-9]/.test(digits)) digits = '7' + digits;
  if (digits.length === 11 && digits.startsWith('8')) digits = '7' + digits.slice(1);
  if (!/^7[3-9]\d{9}$/.test(digits)) return null;
  if (/^7(\d)\1{9}$/.test(digits)) return null;
  return '+' + digits;
}

function isSpam(data) {
  // 1. Ловушка honeypot (скрытое поле, которое заполняют боты).
  if (data.hp && String(data.hp).trim() !== '') return true;
  // 2. Слишком быстрая отправка (< 2 секунд с загрузки страницы).
  if (typeof data.elapsedMs === 'number' && data.elapsedMs < 2000) return true;
  return false;
}

function validateData(data) {
  const fio = String(data.fio || '').trim();
  const fioLetters = fio.match(/[а-яёa-z]/gi) || [];
  if (fio.length < 2 || fioLetters.length < 2 || /\d/.test(fio) || /https?:\/\/|www\./i.test(fio)) {
    return { ok: false, userError: 'Укажите корректное имя (без цифр и ссылок).' };
  }

  const phone = normalizeRuPhone(data.phone);
  if (!phone) {
    return { ok: false, userError: 'Укажите корректный российский номер телефона.' };
  }

  const address = String(data.address || '').trim();
  const addrLetters = address.match(/[а-яёa-z]/gi) || [];
  // Отсекает мусор вроде «1» или «123» от ботов.
  if (address.length < 5 || addrLetters.length < 3) {
    return { ok: false, userError: 'Опишите задачу или адрес чуть подробнее (хотя бы пару слов).' };
  }

  return { ok: true, fio, phone, address };
}

function checkRateLimit(phoneDigits) {
  const cache = CacheService.getScriptCache();
  // Не более 1 заявки с одного номера за 5 минут.
  const phoneKey = 'p_' + phoneDigits;
  if (cache.get(phoneKey)) return 'С этого номера заявка уже приходила недавно. Подождите пару минут.';
  // Общий предохранитель от массового флуда: не более 12 заявок за 10 минут.
  const globalCount = Number(cache.get('global_cnt') || '0');
  if (globalCount >= 12) return 'Слишком много обращений. Пожалуйста, напишите нам в Telegram или WhatsApp.';

  cache.put(phoneKey, '1', 300);
  cache.put('global_cnt', String(globalCount + 1), 600);
  return null;
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.secret !== SECRET) return reply({ ok: false, error: 'нет доступа' });

    // Ботам молча отвечаем «успех», не засоряя таблицу и Telegram.
    if (isSpam(data)) return reply({ ok: true });

    const valid = validateData(data);
    if (!valid.ok) return reply({ ok: false, userError: valid.userError });

    const phoneDigits = valid.phone.replace(/\D/g, '');
    const limitErr = checkRateLimit(phoneDigits);
    if (limitErr) return reply({ ok: false, userError: limitErr });

    const isCallback = data.kind === 'callback';
    const contactMethod = String(data.contactMethod || 'Позвонить').trim();
    const url = String(data.url || '').trim();

    SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow([
      new Date(), data.orderNumber, data.product, data.nmId || '',
      valid.fio, valid.phone, valid.address, contactMethod, url,
    ]);

    if (TG_TOKEN && TG_CHAT) {
      const lines = isCallback
        ? [
            '📩 Заявка на расчёт № ' + data.orderNumber,
            'Услуга: ' + data.product,
            'Имя: ' + valid.fio,
            'Телефон: ' + valid.phone,
            'Как ответить: ' + contactMethod,
            'Задача: ' + valid.address,
          ]
        : [
            '🛒 Новый заказ № ' + data.orderNumber,
            'Товар: ' + data.product + (data.nmId ? ' (арт. ' + data.nmId + ')' : ''),
            'ФИО: ' + valid.fio,
            'Телефон: ' + valid.phone,
            'Как ответить: ' + contactMethod,
            'Адрес: ' + valid.address,
          ];

      if (url) lines.push('Страница: ' + url);
      lines.push('Быстрый ответ: https://t.me/' + valid.phone + ' | https://wa.me/' + phoneDigits);

      UrlFetchApp.fetch('https://api.telegram.org/bot' + TG_TOKEN + '/sendMessage', {
        method: 'post',
        payload: {
          chat_id: TG_CHAT,
          text: lines.join('\n'),
          disable_web_page_preview: 'true',
        },
        muteHttpExceptions: true,
      });
    }

    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  }
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
```

### 4. Прислать мне
- адрес веб-приложения (…/exec)
- придуманный секрет

Я пропишу их в `src/links.js` и включу автоматическую отправку.

## Что получится

- Покупатель заполняет форму, выбирает удобный способ связи и жмёт кнопку — видит «Заявка принята».
- Боты с пустыми полями (`Адрес: 1`), автозаполнением скрытых полей и мгновенной отправкой отсеиваются автоматически.
- Строка появляется в таблице, компактное уведомление без огромного превью приходит в Telegram сразу со ссылками для быстрого ответа.
- Кнопки WhatsApp и Telegram остаются как запасной путь (и для отправки фото/макета).
