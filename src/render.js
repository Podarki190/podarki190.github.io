import {
  SITE_URL,
  PHONE, PHONES, ORIGINAL_PRICE, SALE_PRICE, LAYERED_PRICE, SHIPPING_TEXT, ORDER_ENDPOINT,
  METRIKA_ID, YANDEX_VERIFICATION, GOOGLE_VERIFICATION, MUG_PRICE, MUG_ORIGINAL_PRICE,
  SHAR_PRICE, SHAR_ORIGINAL_PRICE, CONTACT_METHODS, buildOzonLink,
  formatPhone, buildTelLink, buildWhatsAppLink, buildTelegramLink, buildMaxLink, buildWbLink,
  buildCardWhatsAppMessage, truncate, renderSocials,
} from './links.js';
import { PAGES } from './pages.js';
import { BLOG_INDEX, publishedPosts } from './blog.js';
import { SERVICES, SERVICES_INDEX, SERVICE_GROUPS } from './services.js';
import { ALL_THEMES, themesOf, isLayered } from './themes.js';
import { isMug } from './wbCatalog.js';
import { SHARY } from './shary.js';

// Имя мастерской совпадает с доменом lazerklin.ru, карточкой на Яндекс Картах
// и группой ВК: поисковику проще связать их в один бизнес, когда везде одно имя.
const SITE_NAME = 'Лазер Клин';
const SITE_TAGLINE = 'мастерская лазерной резки и гравировки';

// Сезонный рубильник: переведите в false, чтобы полностью убрать зимнее
// оформление (снег, гирлянду, снежные шапки и баннер на главной) на сборке.
// При true всё зимнее само включается только с 1 декабря по 15 января по Москве.
export const WINTER_SEASON_ENABLED = true;
export const HOLIDAY_PAGE_SLUG = 'novyi-god-podarki';

const HOLIDAY_SERVICE_SLUGS = [
  'novyi-god',
  'elochnye-igrushki',
  'advent-kalendari',
  'kalendari',
  'kruzhki',
  'korporativnye-podarki',
  'sertifikaty',
];

function renderNav(prefix, current, { all = false } = {}) {
  const item = (href, label, active, cls = '') =>
    `<a${cls ? ` class="${cls}"` : ''} href="${href}"${active ? ' aria-current="page"' : ''}>${label}</a>`;
  return [
    item(`${prefix}`, 'Каталог', current === 'index'),
    item(`${prefix}${SERVICES_INDEX.slug}/`, SERVICES_INDEX.nav, current === SERVICES_INDEX.slug),
    item(`${prefix}${BLOG_INDEX.slug}/`, BLOG_INDEX.nav, current === BLOG_INDEX.slug),
    ...(all
      ? [item(`${prefix}${HOLIDAY_PAGE_SLUG}/`, 'Новогодние подарки', current === HOLIDAY_PAGE_SLUG)]
      : (WINTER_SEASON_ENABLED
        ? [item(`${prefix}${HOLIDAY_PAGE_SLUG}/`, 'Подарки к НГ', current === HOLIDAY_PAGE_SLUG, 'nav-winter')]
        : [])),
    ...PAGES.filter(p => all || !p.footerOnly)
      .map(p => item(`${prefix}${p.slug}/`, p.nav, current === p.slug)),
  ].join('\n      ');
}

// Гирлянда из ёлочных шаров вдоль верха шапки: лёгкий встроенный SVG без
// сторонних картинок, показывается только при классе winter-season на <html>.
function renderWinterGarland() {
  if (!WINTER_SEASON_ENABLED) return '';
  const balls = [
    [60, 22, '#C62828', 0],
    [155, 28, '#D9A426', 1],
    [255, 22, '#2E7D32', 2],
    [355, 28, '#1976D2', 3],
    [455, 22, '#C62828', 4],
    [550, 29, '#D9A426', 5],
    [645, 22, '#2E7D32', 6],
    [745, 28, '#1976D2', 7],
    [845, 22, '#C62828', 8],
    [945, 28, '#D9A426', 9],
    [1040, 22, '#2E7D32', 10],
  ];
  const ornaments = balls.map(([x, y, fill, i]) =>
    `<g class="garland-ball" style="transform-origin:${x}px ${y - 10}px;animation-delay:${(i * 0.27).toFixed(2)}s">`
    + `<rect x="${x - 2.5}" y="${y - 11}" width="5" height="4" rx="1" fill="#C9A24B"/>`
    + `<circle cx="${x}" cy="${y}" r="8.5" fill="${fill}"/>`
    + `<ellipse cx="${x - 2.8}" cy="${y - 2.8}" rx="2.4" ry="1.5" transform="rotate(-30 ${x - 2.8} ${y - 2.8})" fill="#fff" opacity=".65"/>`
    + `</g>`
  ).join('');
  return `<div class="winter-garland" aria-hidden="true">
  <svg viewBox="0 0 1100 42" preserveAspectRatio="xMidYMin slice" focusable="false">
    <path d="M0 6 Q137 22 275 8 Q412 22 550 8 Q687 22 825 8 Q962 22 1100 6" fill="none" stroke="#35523D" stroke-width="2.2" stroke-linecap="round"/>
    ${ornaments}
  </svg>
</div>`;
}

// Плавающая кнопка связи в правом нижнем углу: раскрывается в личный Telegram
// (не канал), WhatsApp и звонок. Работает без JS на нативном <details>.
function renderFloatingContact(prefix, v = '') {
  const waHref = escapeHtml(buildWhatsAppLink('Здравствуйте! Пишу с сайта lazerklin.ru'));
  return `<details class="fab-contact">
  <summary class="fab-toggle" aria-label="Связаться с нами" title="Связаться с нами">
    <svg class="fab-icon fab-icon-open" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-3 9H7V9h10v2zm-3 3H7v-2h7v2z"/></svg>
    <span class="fab-icon fab-icon-close" aria-hidden="true">×</span>
  </summary>
  <div class="fab-menu">
    <a class="fab-item fab-tg" href="${buildTelegramLink()}" target="_blank" rel="noopener">
      <svg class="social-icon" aria-hidden="true"><use href="${prefix}icons.svg${v}#tg"></use></svg>
      <span>Telegram</span>
    </a>
    <a class="fab-item fab-wa" href="${waHref}" target="_blank" rel="noopener">
      <svg class="social-icon" aria-hidden="true"><use href="${prefix}icons.svg${v}#wa"></use></svg>
      <span>WhatsApp</span>
    </a>
    <a class="fab-item fab-call" href="${buildTelLink()}">
      <svg class="social-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z"/></svg>
      <span>${formatPhone(PHONE)}</span>
    </a>
  </div>
</details>`;
}

// Оба номера кликабельны: на телефоне это звонок в одно касание, на
// компьютере — понятная подпись, которую можно переписать.
function renderPhones() {
  return PHONES
    .map(phone => `    <a class="phone" href="${buildTelLink(phone)}">${formatPhone(phone)}</a>`)
    .join('\n');
}

function renderHeader(prefix, current) {
  return `<header class="site-header">
${renderWinterGarland()}
  <a class="brand" href="${prefix}">
    <svg class="brand-mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" stroke-width="2"
        stroke-dasharray="4 4" opacity=".55"/>
      <path d="M41 7 26.6 21.4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="24" cy="24" r="3.4" fill="currentColor"/>
    </svg>
    <span class="brand-text">
      <span class="brand-name">${SITE_NAME}</span>
      <span class="brand-tagline">${SITE_TAGLINE}</span>
    </span>
  </a>
  <nav class="site-nav">
      ${renderNav(prefix, current)}
  </nav>
  <div class="site-phones">
${renderPhones()}
  </div>
</header>`;
}

function renderFooter(prefix, current, v = '') {
  return `<footer class="site-footer">
  <nav class="site-nav">
      ${renderNav(prefix, current, { all: true })}
  </nav>
  <p class="footer-contacts">
${renderPhones()}
  </p>
  ${renderSocials({ prefix, v })}
  <p class="footer-note">${SITE_NAME} — ${SITE_TAGLINE} в городе Клин.
    Уникальные настенные часы ручной работы мастеров из города Клин. ${SHIPPING_TEXT}.</p>
</footer>`;
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Одна цена на всех: страница, разметка для поисковика и фид Яндекс Товаров
// обязаны показывать одно и то же, иначе Яндекс снимает предложение.
export function priceOf(product) {
  if (product.shar) return { price: SHAR_PRICE, old: SHAR_ORIGINAL_PRICE };
  if (isMug(product)) return { price: MUG_PRICE, old: MUG_ORIGINAL_PRICE };
  return { price: isLayered(product) ? LAYERED_PRICE : SALE_PRICE, old: ORIGINAL_PRICE };
}

function renderPriceBlock(product) {
  const { price, old } = priceOf(product);
  return `<div class="price">
      <span class="price-old">${old} ₽</span>
      <span class="price-new">${price} ₽</span>
      ${product.shar ? '' : `<div class="shipping">${SHIPPING_TEXT}</div>`}
    </div>`;
}

// Разметка товара для поисковика: из неё Яндекс и Google берут картинку и цену
// в сниппет выдачи. Без неё мы стоим в выдаче голой строкой, а соседи с фото.
function productJsonLd(product) {
  const { price } = priceOf(product);
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.photos?.length ? product.photos : [product.photo],
    description: truncate(product.description, 500),
    sku: String(product.nmId),
    brand: { '@type': 'Brand', name: SITE_NAME },
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/tovar/${product.slug}/`,
      price,
      priceCurrency: 'RUB',
      availability: 'https://schema.org/InStock',
    },
  };
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

function renderOrderButtons(product) {
  const waMsg = buildCardWhatsAppMessage(product.name, product.nmId);
  return `<div class="order-buttons">
      <a class="btn btn-call" href="${buildTelLink()}">Позвонить</a>
      <a class="btn btn-wa" href="${escapeHtml(buildWhatsAppLink(waMsg))}" target="_blank" rel="noopener">Написать в WhatsApp</a>
      <a class="btn btn-max" href="${buildMaxLink()}" target="_blank" rel="noopener">Написать в Макс</a>
      <a class="btn btn-tg" href="${buildTelegramLink()}" target="_blank" rel="noopener">Telegram</a>
      ${product.shar
        ? (product.ozon ? `<a class="btn btn-ozon" href="${buildOzonLink(product.ozon)}" target="_blank" rel="noopener">Купить на Озон</a>` : '')
        : `<a class="btn btn-wb" href="${buildWbLink(product.nmId)}" target="_blank" rel="noopener">Купить на WB</a>`}
    </div>`;
}

// Кнопок заказа на плитке нет намеренно: они есть на странице товара, а на
// витрине их 5359 копий (одни ссылки WhatsApp с закодированным русским текстом
// весили 2,2 МБ). Плитка ведёт на страницу товара, там и заказывают.
function renderCard(product, hrefPrefix = 'tovar/') {
  const safeName = escapeHtml(product.name);
  const href = `${hrefPrefix}${product.slug ?? product.nmId}/`;
  return `<article class="card" data-slug="${product.slug ?? product.nmId}" data-name="${escapeHtml(product.name.toLowerCase())}" data-themes="${themesOf(product).join(' ')}">
    <a href="${href}"><img src="${escapeHtml(product.photo)}" loading="lazy" alt="${safeName}"></a>
    <h3><a href="${href}">${safeName}</a></h3>
    <p>${escapeHtml(truncate(product.description, 150))}</p>
    ${renderPriceBlock(product)}
  </article>`;
}

// Open Graph — то, что видно, когда ссылку кидают в мессенджер или соцсеть.
// Без него ВКонтакте и Telegram показывают голую строку адреса, а ВК вдобавок
// не находит картинку для карточки. Адреса тут обязаны быть абсолютными:
// относительный путь соцсеть не разрешит, ей неоткуда знать наш домен.
function renderOpenGraph({ title, description, path: ogPath = '', image = '', type = 'website' }) {
  // Фото товаров лежат на серверах WB — их адрес уже абсолютный.
  const abs = (p) => /^https?:/.test(p) ? p : `${SITE_URL}/${String(p).replace(/^\/+/, '')}`;
  return [
    `<meta property="og:type" content="${type}">`,
    `<meta property="og:site_name" content="${SITE_NAME}">`,
    `<meta property="og:locale" content="ru_RU">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${abs(ogPath)}">`,
    ...(image ? [
      `<meta property="og:image" content="${abs(image)}">`,
      '<meta name="twitter:card" content="summary_large_image">',
    ] : []),
    `<link rel="canonical" href="${abs(ogPath)}">`,
  ].join('\n');
}

// prefix — путь до корня сайта: '' для главной, '../../' для страницы товара.
// Абсолютные пути нельзя: сайт живёт в подпапке GitHub Pages.
// version — отпечаток содержимого стилей и скриптов. Без него браузер месяцами
// держит старый style.css из кэша, и правки вёрстки не доезжают до людей.
function pageShell({ title, description, body, prefix = '', scripts = [], version = '', current = '', og = {}, head = '' }) {
  const v = version ? `?v=${version}` : '';
  const allScripts = WINTER_SEASON_ENABLED ? [...scripts, 'winter.js'] : scripts;
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
${renderOpenGraph({ title, description, ...og })}
<link rel="icon" href="${prefix}favicon.svg${v}" type="image/svg+xml">
<link rel="icon" href="${prefix}favicon.png${v}" sizes="64x64">${
  YANDEX_VERIFICATION ? `\n<meta name="yandex-verification" content="${YANDEX_VERIFICATION}">` : ''}${
  GOOGLE_VERIFICATION ? `\n<meta name="google-site-verification" content="${GOOGLE_VERIFICATION}">` : ''}
<link rel="stylesheet" href="${prefix}style.css${v}">${head ? `
${head}` : ''}
</head>
<body>
${renderHeader(prefix, current)}
<main>
${body}
</main>
${renderFooter(prefix, current, v)}
${renderFloatingContact(prefix, v)}
${allScripts.map(s => `<script type="module" src="${prefix}${s}${v}"></script>`).join('\n')}${METRIKA_ID ? `
<script>
(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,
a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');
ym(${METRIKA_ID},'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});
</script>
<noscript><div><img src="https://mc.yandex.ru/watch/${METRIKA_ID}" style="position:absolute;left:-9999px" alt=""></div></noscript>` : ''}
</body>
</html>
`;
}

// Сколько карточек показываем на главной. Полный список в 5300 товаров давал
// страницу на 4,9 МБ: Яндекс.Вебмастер не смог её прочитать и объявил сайт
// недоступным, а робот при обходе спотыкался бы так же. Каждый товар всё равно
// попадает в индекс — через карту сайта и страницу своей темы.
const HOME_LIMIT = 300;

export function renderIndexPage(allProducts, version = '', theme = null) {
  const products = theme ? allProducts : allProducts.slice(0, HOME_LIMIT);
  const hidden = allProducts.length - products.length;
  // Чипсы — обычные ссылки, а не кнопки: у каждой темы свой адрес, поэтому
  // поисковик её видит и индексирует. Через решётку (#t=...) тема оставалась
  // невидимой — для поисковика это всё та же главная страница.
  const prefix = theme ? '../../' : '';
  const present = new Set(allProducts.flatMap(p => themesOf(p)));
  const chips = [{ id: '', label: 'Весь каталог' }, ...ALL_THEMES]
    .filter(item => !item.id || present.has(item.id) || (theme && item.id === theme.id))
    .map(item => {
      const active = theme ? item.id === theme.id : !item.id;
      const href = item.id ? `${prefix}tema/${item.id}/` : prefix || './';
      return `<a class="chip" href="${href}"${active ? ' aria-current="page"' : ''}>${item.label}</a>`;
    })
    .join('\n    ');

  // У темы может быть свой заголовок под живой поисковый запрос
  // («Настенные часы в подарок учителю»), иначе собираем из названия темы.
  const heading = theme
    ? theme.heading || `${theme.label} — настенные часы`
    : 'Уникальные настенные часы — ручная работа мастеров из города Клин';

  const winterBanner = !theme && WINTER_SEASON_ENABLED
    ? `<section class="winter-banner" aria-label="Новогодние подарки">
  <div class="winter-banner-body">
    <p class="winter-banner-title">Подарки к Новому году</p>
    <p class="winter-banner-deadline">Успейте заказать до 25 декабря — чтобы подарок пришёл к празднику</p>
  </div>
  <a class="btn winter-banner-btn" href="${HOLIDAY_PAGE_SLUG}/">Новогодняя подборка →</a>
</section>\n`
    : '';

  const body = `${winterBanner}<h1>${escapeHtml(heading)}</h1>
<input id="search" type="search" placeholder="Поиск по названию...">
<div class="chips" id="chips">
    ${chips}
</div>
<p id="search-count"></p>
${hidden > 0 ? `<p class="home-note">Показаны ${products.length} новых моделей из ${allProducts.length}.
  Остальные — по темам выше: там собран весь каталог.</p>` : ''}
<div class="grid">
${products.map(p => renderCard(p, `${prefix}tovar/`)).join('\n')}
</div>
<section id="global-results" class="global-results" hidden></section>`;

  return pageShell({
    title: theme
      ? theme.title || `${theme.label}: настенные часы ручной работы, ${products.length} моделей`
      : 'Уникальные настенные часы — ручная работа мастеров из города Клин',
    description: theme
      ? `${theme.heading || theme.label} — ${products.length} моделей ручной работы из Клина. Цена от ${SALE_PRICE} ₽, доставка по всей России бесплатная.`
      : `${allProducts.length} моделей настенных часов ручной работы из Клина. Цена от ${SALE_PRICE} ₽, доставка по всей России бесплатная.`,
    body,
    prefix,
    scripts: ['search.js'],
    version,
    current: theme ? '' : 'index',
    og: { path: theme ? `tema/${theme.id}/` : '' },
  });
}

export function renderStaticPage(page, version = '', prefix = '../') {
  return pageShell({
    title: page.title,
    description: page.description,
    body: `<article class="page${page.cssClass ? ` ${page.cssClass}` : ''}">
  <h1>${escapeHtml(page.title)}</h1>
${page.body}
</article>`,
    prefix,
    version,
    current: page.slug,
    og: { path: `${page.slug}/` },
  });
}

// Витрина услуг: плитки с фотографией и одной строкой о сути. Каждая ведёт на
// свою страницу — именно они и попадают в поисковую выдачу.
const servicePhotoSrc = (service, prefix) =>
  service.photo.startsWith('http') ? service.photo : `${prefix}uslugi/${service.photo}`;

// Полторы сотни плиток одним потоком листать невозможно, поэтому витрина
// разбита на разделы, а сверху — ссылки-якоря на каждый. Разделы обычные,
// без скриптов: поисковик видит их как оглавление, человек — как содержание.
export function renderServicesIndex(version = '') {
  const card = (service) => `<a class="service-card" href="${service.slug}/">
    ${service.photo
      ? `<img class="${service.photo.startsWith('http') ? 'tall' : ''}" src="${servicePhotoSrc(service, '../')}" loading="lazy" alt="${escapeHtml(service.nav)}">`
      : '<div class="service-noimg" aria-hidden="true"></div>'}
    <h3>${escapeHtml(service.nav)}</h3>
    <p>${escapeHtml(service.short)}</p>
  </a>`;

  const bySlug = new Map(SERVICES.map(s => [s.slug, s]));
  const groups = SERVICE_GROUPS
    .map(group => ({ ...group, items: group.slugs.map(slug => bySlug.get(slug)).filter(Boolean) }))
    .filter(group => group.items.length > 0);

  const jump = groups
    .map(group => `<a class="chip" href="#${group.id}">${escapeHtml(group.label)}</a>`)
    .join('\n    ');

  const cards = groups.map(group => `<section class="services-group" id="${group.id}">
  <h2>${escapeHtml(group.label)} <span class="services-count">${group.items.length}</span></h2>
  <div class="services-grid">
  ${group.items.map(card).join('\n  ')}
  </div>
</section>`).join('\n');

  return pageShell({
    title: SERVICES_INDEX.title,
    description: SERVICES_INDEX.description,
    body: `<article class="page services-page">
  <h1>Лазерная резка и гравировка в Клину</h1>
  <img class="services-hero" src="../uslugi/masterskaya.jpg"
    alt="Мастерская «Лазер Клин» в Клину: лазерные станки и готовые изделия из дерева">
  <p class="services-lead">Мастерская «Лазер Клин» на Литейной, 20: режем и гравируем по вашим макетам, изготавливаем печати, награды, упаковку и декор. Всё делается под заказ, поэтому стоимость считается по макету, материалу и тиражу — расскажите задачу, и мы посчитаем.</p>
  <nav class="chips services-jump" aria-label="Разделы услуг">
    ${jump}
  </nav>
  ${cards}
</article>`,
    prefix: '../',
    version,
    current: SERVICES_INDEX.slug,
    og: { path: `${SERVICES_INDEX.slug}/` },
  });
}

// Общие элементы защиты и удобства для обеих форм (товар и услуга):
// выбор способа связи, скрытое honeypot-поле от ботов, согласие на ПДн и блок ошибки.
function renderFormExtras(prefix = '../../') {
  const choices = CONTACT_METHODS.map((m, i) => `
        <label class="contact-pill"><input type="radio" name="contactMethod" value="${m.id}"${i === 0 ? ' checked' : ''}><span>${m.label}</span></label>`).join('');
  return `
      <fieldset class="contact-choice">
        <legend>Как удобнее ответить?</legend>
        <div class="contact-pills">${choices}
        </div>
      </fieldset>
      <div class="order-hp" aria-hidden="true">
        <label>Сайт или компания <input id="website" name="website" type="text" tabindex="-1" autocomplete="off"></label>
      </div>
      <label class="order-consent">
        <input id="consent" type="checkbox" required>
        <span>Согласен на обработку данных по <a href="${prefix}pravovaya-informaciya/" target="_blank" rel="noopener">политике конфиденциальности</a></span>
      </label>
      <p id="order-error" class="order-error" role="alert" hidden></p>`;
}

// Заявка на услугу. Механика та же, что у заказа часов (order-form.js), и поля
// те же — иначе пришлось бы переписывать скрипт приёма на стороне Google.
// Отличается только смысл: человек не оформляет покупку, а просит расчёт.
function renderRequestForm(subject) {
  const safe = escapeHtml(subject);
  return `<section class="request">
    <h2>Есть вопрос или нужен расчёт?</h2>
    <p>Напишите, что нужно сделать, — мы свяжемся с вами, ответим подробно и посчитаем стоимость.</p>
    <div class="order-buttons">
      ${PHONES.map(phone => `<a class="btn btn-call" href="${buildTelLink(phone)}">Позвонить ${formatPhone(phone)}</a>`).join('\n      ')}
    </div>
    <form id="order-form" data-kind="callback" data-name="${safe}" data-nmid="">
      <label>Имя <input id="fio" name="fio" autocomplete="name" required minlength="2" placeholder="Как к вам обращаться"></label>
      <label>Телефон <input id="phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required placeholder="+7 (___) ___-__-__"></label>
      <label>Что нужно сделать <textarea id="address" name="address" rows="3" required minlength="5" placeholder="Например: часы с фотографией, размер 33 см, нужны к пятнице"></textarea></label>${renderFormExtras('../../')}
      ${ORDER_ENDPOINT ? `<button class="btn btn-order" type="button" id="order-send">Отправить заявку</button>
      <p class="order-alt">Есть фото, логотип или макет? Пришлите сразу в мессенджер — так посчитаем быстрее:</p>` : ''}
      <button class="btn btn-wa" type="submit" data-target="whatsapp">Написать в WhatsApp</button>
      <button class="btn btn-tg" type="submit" data-target="telegram">Написать в Telegram</button>
    </form>
    <section id="order-done" class="order-done" hidden></section>
  </section>`;
}

export function renderServicePage(service, version = '') {
  return pageShell({
    title: service.title,
    description: service.description,
    body: `<article class="page">
  <h1>${escapeHtml(service.title)}</h1>
  ${service.photo ? `<img class="service-photo${service.photo.startsWith('http') ? ' tall' : ''}" src="${servicePhotoSrc(service, '../../')}" alt="${escapeHtml(service.nav)} — мастерская «Лазер Клин» в Клину" loading="lazy">` : ''}
  ${renderVideo(service.video)}
${service.body}
  ${renderRequestForm(service.nav)}
  <p class="service-back"><a href="../">← Все услуги мастерской</a></p>
</article>`,
    prefix: '../../',
    scripts: ['order-form.js'],
    version,
    current: SERVICES_INDEX.slug,
    og: {
      path: `${SERVICES_INDEX.slug}/${service.slug}/`,
      image: service.photo && !service.photo.startsWith('http') ? `uslugi/${service.photo}` : '',
    },
    head: videoJsonLd(service.video, `uslugi/${service.video?.thumb}`),
  });
}

const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

// Дата в посте — не для красоты: по ней видно, что мастерская живая, а не
// брошена три года назад. Разбираем строку сами, без Date: '2026-08-24' в
// конструкторе Date считается UTC и в минусовых поясах съезжает на день назад.
function formatPostDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function renderPostPhoto(post, i, prefix = '') {
  return `<img class="service-photo" src="${prefix}${post.photos ? post.photos[i] : `${i + 1}.jpg`}"
    alt="${escapeHtml(post.alts[i])}"${i ? ' loading="lazy"' : ''}>`;
}

// Ссылки на услуги — половина смысла блога. Статья приводит человека из поиска
// по частному запросу, а отсюда он попадает на страницу, где заказывают.
function renderPostServices(post) {
  const bySlug = new Map(SERVICES.map(s => [s.slug, s]));
  const items = (post.services ?? []).map(slug => bySlug.get(slug)).filter(Boolean);
  if (!items.length) return '';
  const links = items
    .map(s => `<a href="../../${SERVICES_INDEX.slug}/${s.slug}/">${escapeHtml(s.nav)}</a>`)
    .join(' · ');
  return `<p class="post-services">Смотрите также: ${links}</p>`;
}

export function renderBlogIndex(version = '', now = new Date()) {
  const posts = publishedPosts(now);
  const card = (post) => `<a class="service-card" href="${post.slug}/">
    <img src="${post.slug}/1.jpg" loading="lazy" alt="${escapeHtml(post.alts[0])}">
    <h3>${escapeHtml(post.h1)}</h3>
    <p>${escapeHtml(truncate(post.description, 150))}</p>
  </a>`;

  const body = posts.length
    ? `<div class="services-grid">
  ${posts.map(card).join('\n  ')}
  </div>`
    : '<p>Первые записи появятся со дня на день.</p>';

  return pageShell({
    title: BLOG_INDEX.title,
    description: BLOG_INDEX.description,
    body: `<article class="page services-page">
  <h1>Блог мастерской</h1>
  <p class="services-lead">Что у нас заказывают и как мы это делаем: из какого материала, сколько занимает, на что смотреть при выборе. Пишем по своим работам — то, что снято в мастерской и у заказчиков.</p>
  ${body}
</article>`,
    prefix: '../',
    version,
    current: BLOG_INDEX.slug,
    og: { path: `${BLOG_INDEX.slug}/` },
  });
}

// Видео храним не у себя. GitHub Pages отдаёт mp4 одним куском, без адаптивного
// качества: ролик на 16 МБ с телефона выкачивается целиком, даже если человек
// посмотрел три секунды. ВКонтакте отдаёт свой плеер, считает просмотры и
// открывается в России без оговорок.
//
// Ролики вертикальные (9:16) — их снимают для лент. Поэтому ширина ограничена:
// растянутая на всю колонку вертикаль выдавливает текст статьи за экран.
function renderVideo(video) {
  if (!video) return '';
  const src = `https://vk.com/video_ext.php?oid=${video.oid}&id=${video.id}&hd=2`;
  return `<div class="video-wrap">
    <iframe src="${escapeHtml(src)}" title="${escapeHtml(video.name)}" loading="lazy"
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>
  </div>`;
}

// Без VideoObject поисковик встроенного ролика не видит вообще: для него это
// пустой iframe. С разметкой Яндекс и Google ставят рядом со ссылкой миниатюру
// с длительностью, и строка в выдаче перестаёт быть просто строкой.
function videoJsonLd(video, thumbPath) {
  if (!video) return '';
  const abs = (p) => `${SITE_URL}/${String(p).replace(/^\/+/, '')}`;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.name,
    description: video.description,
    thumbnailUrl: abs(thumbPath),
    uploadDate: video.uploadDate,
    duration: video.duration,
    embedUrl: `https://vk.com/video_ext.php?oid=${video.oid}&id=${video.id}`,
    contentUrl: `https://vkvideo.ru/clip${video.oid}_${video.id}`,
  };
  // Закрывающий тег внутри строки оборвал бы <script> прямо посреди данных.
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

export function renderBlogPost(post, version = '') {
  return pageShell({
    title: post.title,
    description: post.description,
    body: `<article class="page blog-post">
  <h1>${escapeHtml(post.h1)}</h1>
  <p class="post-date">${formatPostDate(post.date)}</p>
  ${renderPostPhoto(post, 0)}
  ${renderVideo(post.video)}
${post.body}
  ${renderPostPhoto(post, 1)}
  ${renderPostPhoto(post, 2)}
  ${renderPostServices(post)}
  ${renderRequestForm(post.h1)}
  <p class="service-back"><a href="../">← Все записи блога</a></p>
</article>`,
    prefix: '../../',
    scripts: ['order-form.js'],
    version,
    current: BLOG_INDEX.slug,
    og: {
      type: 'article',
      path: `${BLOG_INDEX.slug}/${post.slug}/`,
      // Отдельная горизонтальная обложка, а не первый снимок: ВКонтакте
      // отказывается строить карточку по вертикальной картинке и отвечает
      // «link_photo_sizing_rule. No photo given».
      image: `${BLOG_INDEX.slug}/${post.slug}/og.jpg`,
    },
    head: videoJsonLd(post.video, `${BLOG_INDEX.slug}/${post.slug}/${post.video?.thumb}`),
  });
}

// Галерея — обычная лента с CSS scroll-snap: на телефоне листается пальцем,
// на компьютере прокручивается колесом. Ни строчки JS.
function renderGallery(product) {
  const photos = product.photos?.length ? product.photos : [product.photo];
  const safeName = escapeHtml(product.name);
  const slides = photos.map((src, i) => `
      <img src="${escapeHtml(src)}" alt="${safeName} — фото ${i + 1}"${i ? ' loading="lazy"' : ''}>`).join('');
  return `<div class="gallery-wrap">
    <div class="gallery">${slides}
    </div>
    ${photos.length > 1 ? `<p class="gallery-hint">${photos.length} фото — пролистайте галерею</p>` : ''}
  </div>`;
}

// Соседи известны уже на сборке: каталог отсортирован, сосед — просто следующий
// элемент массива. Если человек пришёл из поиска, product-nav.js переставит
// ссылки на соседей по его подборке.
// Ряд похожих товаров внизу карточки — так делают все живые магазины: человек
// видит, куда идёт, а не жмёт стрелку вслепую. Соседи по каталогу почти всегда
// из той же партии, то есть одной темы.
function renderSimilar(similar) {
  if (!similar?.length) return '';
  return `<section class="similar">
  <h2>Похожие товары</h2>
  <div class="grid">
${similar.map(p => renderCard(p, '../')).join('\n')}
  </div>
</section>`;
}

export function renderProductPage(product, version = '', neighbours = {}) {
  const safeName = escapeHtml(product.name);
  const body = `<a href="../../" id="back-link">← Ко всем часам</a>
<article class="product">
  ${renderGallery(product)}
  <div class="product-info">
    <h1>${safeName}</h1>
    ${renderPriceBlock(product)}
    ${renderOrderButtons(product)}
    <form id="order-form" data-name="${safeName}" data-nmid="${product.nmId}">
      <h2>Оформить заказ</h2>
      <label>ФИО <input id="fio" name="fio" autocomplete="name" required minlength="2" placeholder="Иванов Иван"></label>
      <label>Телефон <input id="phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required placeholder="+7 (___) ___-__-__"></label>
      <label>Город и адрес доставки <textarea id="address" name="address" rows="2" required minlength="5" placeholder="Город, улица или пункт выдачи СДЭК / Яндекс"></textarea></label>${renderFormExtras('../../')}
      ${ORDER_ENDPOINT ? `<button class="btn btn-order" type="button" id="order-send">Оформить заказ</button>
      <p class="order-alt">или напишите нам сами:</p>` : ''}
      <button class="btn btn-wa" type="submit" data-target="whatsapp">Отправить в WhatsApp</button>
      <button class="btn btn-tg" type="submit" data-target="telegram">Отправить в Telegram</button>
    </form>
    <section id="order-done" class="order-done" hidden></section>
    <p class="description${product.shar ? ' pre' : ''}">${escapeHtml(product.description)}</p>
  </div>
</article>
${renderSimilar(neighbours.similar)}`;
  return pageShell({
    title: product.name,
    description: truncate(product.description, 150),
    body,
    prefix: '../../',
    scripts: ['order-form.js', 'product-nav.js'],
    version,
    og: { path: `tovar/${product.slug}/`, image: product.photos?.[0] ?? product.photo, type: 'product' },
    head: productJsonLd(product),
  });
}

// Новогодняя подборка (/novyi-god-podarki/): зимние часы из каталога, именные
// ёлочные шары, праздничные услуги мастерской и ссылки на блог.
export function renderHolidayPage(allProducts = [], version = '', now = new Date()) {
  const winterClocks = allProducts.filter(
    p => !p.shar && !isMug(p) && themesOf(p).includes('zima'),
  );
  const clocksShown = winterClocks.slice(0, 48);
  const sharyList = allProducts.filter(p => p.shar);
  const sharySource = sharyList.length ? sharyList : SHARY;
  const sharyShown = sharySource.slice(0, 24);

  const bySlug = new Map(SERVICES.map(s => [s.slug, s]));
  const holidayServices = HOLIDAY_SERVICE_SLUGS.map(slug => bySlug.get(slug)).filter(Boolean);
  const recentPosts = publishedPosts(now).slice(0, 3);

  const clocksSection = clocksShown.length
    ? `<section class="holiday-section" id="chasy">
  <h2>Зимние и новогодние настенные часы <span class="services-count">${winterClocks.length}</span></h2>
  <p class="holiday-lead">Часы ручной работы из Клина с зимними, снежными и новогодними сюжетами. Диаметр 33 см, бесшумный кварцевый механизм, бесплатная доставка по России.</p>
  <div class="grid">
${clocksShown.map(p => renderCard(p, '../tovar/')).join('\n')}
  </div>
  ${winterClocks.length > clocksShown.length
    ? `<p class="holiday-more"><a class="btn btn-order" href="../tema/zima/">Смотреть все ${winterClocks.length} зимних моделей →</a></p>`
    : ''}
</section>`
    : `<section class="holiday-section" id="chasy">
  <h2>Зимние и новогодние настенные часы</h2>
  <p class="holiday-lead">Более 5000 макетов настенных часов ручной работы, в том числе зимние и новогодние сюжеты — <a href="../">открыть весь каталог</a>.</p>
</section>`;

  const sharySection = `<section class="holiday-section" id="shary">
  <h2>Именные ёлочные шары из дерева <span class="services-count">${sharySource.length}</span></h2>
  <p class="holiday-lead">Деревянные новогодние шары с именами на ёлку — по ${SHAR_PRICE} ₽. Показаны ${sharyShown.length} вариантов из ${sharySource.length}: найдите нужное имя через <a href="../">поиск в каталоге</a> или закажите любое имя на странице <a href="../uslugi/elochnye-igrushki/">«Ёлочные игрушки»</a>.</p>
  <div class="grid">
${sharyShown.map(p => renderCard(p, '../tovar/')).join('\n')}
  </div>
</section>`;

  const servicesSection = `<section class="holiday-section" id="uslugi">
  <h2>Новогодние подарки и сувениры на заказ</h2>
  <p class="holiday-lead">Делаем подарки в мастерской «Лазер Клин» по вашим идеям и макетам — от штучных именных сувениров до корпоративных тиражей.</p>
  <div class="services-grid">
  ${holidayServices.map(s => `<a class="service-card" href="../${SERVICES_INDEX.slug}/${s.slug}/">
    ${s.photo
      ? `<img class="${s.photo.startsWith('http') ? 'tall' : ''}" src="${servicePhotoSrc(s, '../')}" loading="lazy" alt="${escapeHtml(s.nav)}">`
      : '<div class="service-noimg" aria-hidden="true"></div>'}
    <h3>${escapeHtml(s.nav)}</h3>
    <p>${escapeHtml(s.short)}</p>
  </a>`).join('\n  ')}
  </div>
</section>`;

  const blogSection = `<section class="holiday-section" id="blog">
  <h2>Из блога мастерской</h2>
  <p class="holiday-lead">Рассказываем, как делаем подарки, какие материалы выбираем и что у нас заказывают к праздникам. Все статьи — в <a href="../${BLOG_INDEX.slug}/">блоге мастерской</a>.</p>
  ${recentPosts.length ? `<div class="services-grid">
  ${recentPosts.map(post => `<a class="service-card" href="../${BLOG_INDEX.slug}/${post.slug}/">
    <img src="../${BLOG_INDEX.slug}/${post.slug}/1.jpg" loading="lazy" alt="${escapeHtml(post.alts[0])}">
    <h3>${escapeHtml(post.h1)}</h3>
    <p>${escapeHtml(truncate(post.description, 150))}</p>
  </a>`).join('\n  ')}
  </div>` : ''}
</section>`;

  const body = `<article class="page services-page holiday-page">
  <h1>Новогодние подарки в Клину — подарки на Новый год 2027 на заказ</h1>
  <p class="holiday-deadline-pill">Успейте заказать до 25 декабря — чтобы подарок пришёл к празднику</p>
  <p class="services-lead">Собрали на одной странице всё к Новому году 2027: настенные часы с зимними сюжетами, именные ёлочные шары, адвент-календари, кружки, корпоративные подарки и подарочные сертификаты. Изготовление за 1 рабочий день, фото и видео готового заказа до оплаты, доставка по всей России бесплатная.</p>
  <nav class="chips services-jump" aria-label="Разделы новогодней подборки">
    <a class="chip" href="#chasy">Зимние часы</a>
    <a class="chip" href="#shary">Именные шары</a>
    <a class="chip" href="#uslugi">Услуги к Новому году</a>
    <a class="chip" href="#blog">Блог мастерской</a>
  </nav>
  ${clocksSection}
  ${sharySection}
  ${servicesSection}
  ${blogSection}
</article>`;

  return pageShell({
    title: 'Новогодние подарки Клин — подарки на Новый год 2027 на заказ | Лазер Клин',
    description: 'Новогодние подарки Клин: настенные часы с зимними сюжетами, именные ёлочные шары, адвент-календари и сувениры. Подарки на Новый год 2027 на заказ с бесплатной доставкой.',
    body,
    prefix: '../',
    version,
    current: HOLIDAY_PAGE_SLUG,
    og: { path: `${HOLIDAY_PAGE_SLUG}/`, image: 'uslugi/novyi-god.jpg' },
  });
}
