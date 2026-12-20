export const PHONE = '+79266642121';        // основной, он же WhatsApp
export const PHONE_EXTRA = '+79032203355';  // второй для звонков
export const PHONES = [PHONE, PHONE_EXTRA];

// +79266642121 → 8 (926) 664-21-21: в вёрстке телефон должен читаться так,
// как его привыкли видеть, а в ссылке tel: — строго цифрами.
export function formatPhone(phone) {
  const d = String(phone).replace(/\D/g, '');
  return `8 (${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7, 9)}-${d.slice(9, 11)}`;
}
// Свой адрес целиком. Нужен там, где относительной ссылки мало: Open Graph
// требует абсолютных адресов, иначе соцсеть не найдёт картинку превью.
// Отсюда же берётся домен для файла CNAME при сборке.
export const SITE_URL = 'https://lazerklin.ru';

export const TELEGRAM = 'Podarki190';
// Личный аккаунт выше — для связи, канал ниже — для соцсетей. Это разные вещи:
// в личку пишут заказ, на канал подписываются. Канал ещё и кормит Дзен через
// zen_sync_bot, поэтому подменять его личкой нельзя.
export const TELEGRAM_CHANNEL = 'lazerklin_ru';

// Дзен и Одноклассники наполняются сами: пост из Telegram уезжает в Дзен
// кросспостингом, а Дзен переносит его в свою группу в ОК. Аккаунт в ОК для
// этого не нужен — только чтобы отвечать на комментарии.
export const DZEN_LINK = 'https://dzen.ru/id/6a8b685408d24016851e3e2c';
export const OK_LINK = 'https://ok.ru/group/70000055512925';
// Подтверждение прав на сайт в вебмастерах и счётчик Метрики. Пусто — значит
// ничего лишнего в страницы не попадает; заполняется после регистрации.
export const YANDEX_VERIFICATION = '647c4b8adf060779';
export const GOOGLE_VERIFICATION = '';
export const METRIKA_ID = '111720390';

// Короткий адрес группы вместо club106929053: он читается человеком, его не
// стыдно продиктовать по телефону, и ведёт он в ту же группу 106929053.
export const VK_LINK = 'https://vk.com/gravirovka_v_klinu';
export const VK_GROUP_ID = 106929053;  // отсюда встраиваются видео из группы
export const MAX_LINK = 'https://max.ru/u/f9LHodD0cOIwDNpcDynH4_xDC6TdIuhSz9-8MWjGfbh0a3fZCqQ0JKwlGV8';
export const ORIGINAL_PRICE = 7000;
export const SALE_PRICE = 1890;
// Двухслойные дороже: другая работа, другая цена.
// У кружки своя пара цен: 7000 ₽ от часов на товаре за 749 выглядели бы обманом.
export const MUG_ORIGINAL_PRICE = 1500;
export const MUG_PRICE = 749;
export const LAYERED_PRICE = 2690;
// Ёлочные шары с именами (24.10.2026): на Озоне 299 при зачёркнутой 500, у себя — 149.
export const SHAR_ORIGINAL_PRICE = 500;
export const SHAR_PRICE = 149;
export const SHIPPING_TEXT = 'Доставка по всей России Бесплатная';

// Куда уходит заказ с сайта: веб-приложение Apps Script пишет строку в
// гугл-таблицу заказов и шлёт уведомление в Telegram. Секрет здесь не пароль
// от чего-либо, а простой заслон от чужих запросов: он и так виден в коде
// сайта. Токен бота лежит на стороне Google и сюда не попадает.
// Настройка и код скрипта — docs/prijom-zakazov.md.
export const ORDER_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxo905W1Rw6mIJGCe1csVLNjwrz1KlFdWQV6aVVBm_4pgXl9rqzb1HMzyQH_snSNrmY/exec';
export const ORDER_SECRET = 'fwen1MfDfaEzBpHkT9Fyo_PpRYkaUm8k';

export function buildTelLink(phone = PHONE) {
  return `tel:${phone}`;
}

export function buildWhatsAppLink(message) {
  return `https://wa.me/${PHONE.replace('+', '')}?text=${encodeURIComponent(message)}`;
}

export function buildTelegramLink() {
  return `https://t.me/${TELEGRAM}`;
}

export function buildMaxLink() {
  return MAX_LINK;
}

export function buildWbLink(nmId) {
  return `https://www.wildberries.ru/catalog/${nmId}/detail.aspx`;
}

export function buildOzonLink(sku) {
  return `https://www.ozon.ru/product/${sku}/`;
}

export function buildCardWhatsAppMessage(name, nmId) {
  // Нейтрально: в каталоге кроме часов есть кружки, и «интересуют часы»
  // под кружкой выглядело бы опечаткой.
  return `Здравствуйте! Интересует товар «${name}» (арт. ${nmId})`;
}

// Номер заказа — последние 4 цифры телефона и дата. Покупатель узнаёт свой
// номер с одного взгляда, а у продавца два заказа с одного телефона в один
// день не сольются в один: к ним добавляется буква.
export function buildOrderNumber(phone, date = new Date()) {
  const digits = String(phone).replace(/\D/g, '');
  const tail = digits.slice(-4).padStart(4, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${tail}-${day}${month}`;
}

export const CONTACT_METHODS = [
  { id: 'phone', label: 'Позвонить' },
  { id: 'telegram', label: 'Telegram' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'max', label: 'Макс' },
];

export function contactMethodLabel(id) {
  return CONTACT_METHODS.find(m => m.id === id)?.label || '';
}

// Форматирует вводимый номер на лету в привычный вид +7 (999) 123-45-67.
export function formatPhoneMask(raw) {
  let digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('8')) digits = '7' + digits.slice(1);
  else if (!digits.startsWith('7') && digits.length <= 10) digits = '7' + digits;
  digits = digits.slice(0, 11);
  const rest = digits.slice(1);
  let out = '+7';
  if (rest.length > 0) out += ' (' + rest.slice(0, 3);
  if (rest.length >= 3) out += ')';
  if (rest.length > 3) out += ' ' + rest.slice(3, 6);
  if (rest.length > 6) out += '-' + rest.slice(6, 8);
  if (rest.length > 8) out += '-' + rest.slice(8, 10);
  return out;
}

// Приводит российский номер к формату +7XXXXXXXXXX или возвращает null, если
// это не похоже на настоящий номер (не 11 цифр, неверный код, 10 одинаковых цифр).
export function normalizeRuPhone(raw) {
  let digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 10 && /^[3-9]/.test(digits)) digits = '7' + digits;
  if (digits.length === 11 && digits.startsWith('8')) digits = '7' + digits.slice(1);
  if (!/^7[3-9]\d{9}$/.test(digits)) return null;
  if (/^7(\d)\1{9}$/.test(digits)) return null;
  return '+' + digits;
}

// Проверка полей формы заказа / заявки. Отсекает пустой мусор вроде «1» в
// комментарии и случайные наборы цифр от ботов, но не мешает живым людям.
export function validateOrderFields({ kind = 'order', fio = '', phone = '', address = '' }) {
  const cleanFio = String(fio).trim();
  const fioLetters = cleanFio.match(/[а-яёa-z]/gi) || [];
  if (cleanFio.length < 2 || fioLetters.length < 2) {
    return { ok: false, field: 'fio', error: 'Укажите, пожалуйста, имя (не короче двух букв).' };
  }
  if (/\d/.test(cleanFio) || /https?:\/\/|www\./i.test(cleanFio)) {
    return { ok: false, field: 'fio', error: 'В поле «Имя» не должно быть цифр или ссылок.' };
  }

  const normalizedPhone = normalizeRuPhone(phone);
  if (!normalizedPhone) {
    return { ok: false, field: 'phone', error: 'Введите корректный российский номер телефона, например +7 (926) 123-45-67.' };
  }

  const cleanAddress = String(address).trim();
  const addressLetters = cleanAddress.match(/[а-яёa-z]/gi) || [];
  if (cleanAddress.length < 5 || addressLetters.length < 3) {
    return {
      ok: false,
      field: 'address',
      error: kind === 'callback'
        ? 'Опишите, пожалуйста, задачу чуть подробнее (хотя бы пару слов: что нужно сделать).'
        : 'Укажите город и адрес доставки или пункт выдачи (хотя бы пару слов).',
    };
  }

  return { ok: true, fio: cleanFio, phone: normalizedPhone, address: cleanAddress };
}

export function buildOrderMessage({ kind, name, nmId, fio, phone, address, orderNumber, contactMethod }) {
  const methodLabel = contactMethod ? (contactMethodLabel(contactMethod) || contactMethod) : '';
  if (kind === 'callback') {
    const lines = [
      `Здравствуйте! Вопрос по услуге «${name}».`,
      `Заявка № ${orderNumber || buildOrderNumber(phone)}`,
      `Имя: ${fio}`,
      `Телефон: ${phone}`,
    ];
    if (methodLabel) lines.push(`Удобно связаться: ${methodLabel}`);
    lines.push(`Вопрос: ${address}`);
    return lines.join('\n');
  }
  const lines = [
    `Здравствуйте! Хочу заказать «${name}» (арт. ${nmId}).`,
    `Заказ № ${orderNumber || buildOrderNumber(phone)}`,
    `ФИО: ${fio}`,
    `Телефон: ${phone}`,
  ];
  if (methodLabel) lines.push(`Удобно связаться: ${methodLabel}`);
  lines.push(`Город/адрес доставки: ${address}`);
  return lines.join('\n');
}

export function truncate(text, maxLen) {
  if (text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut) + '…';
}


// Соцсети и мессенджеры одним списком: в подвале и в контактах он должен быть
// один и тот же, иначе где-нибудь потеряется очередная ссылка.
export const SOCIALS = [
  { id: 'vk', label: 'ВКонтакте', note: 'работы, статьи и живые отзывы', href: VK_LINK },
  { id: 'tg', label: 'Telegram', note: 'работы и новости мастерской', href: `https://t.me/${TELEGRAM_CHANNEL}` },
  { id: 'dzen', label: 'Дзен', note: 'статьи о работах мастерской', href: DZEN_LINK },
  { id: 'ok', label: 'Одноклассники', note: 'те же работы и новости', href: OK_LINK },
  { id: 'wa', label: 'WhatsApp', note: formatPhone(PHONE), href: `https://wa.me/${PHONE.replace('+', '')}` },
  { id: 'max', label: 'Макс', note: formatPhone(PHONE), href: MAX_LINK },
];

// Значки берутся из общего спрайта icons.svg — по ссылке, а не инлайном:
// на 7000 страницах четыре встроенных логотипа весили бы 14 МБ.
// prefix — путь до корня сайта, withNote — подпись под названием (контакты).
export function renderSocials({ prefix = '../', v = '', withNote = false } = {}) {
  const items = SOCIALS.map(s => `<li><a class="social social-${s.id}" href="${s.href}" target="_blank" rel="noopener">
    <svg class="social-icon" aria-hidden="true"><use href="${prefix}icons.svg${v}#${s.id}"></use></svg>
    <span class="social-text">${s.label}${withNote ? `<small>${s.note}</small>` : ''}</span>
  </a></li>`).join('\n  ');
  return `<ul class="socials${withNote ? ' socials-wide' : ''}">
  ${items}
</ul>`;
}
