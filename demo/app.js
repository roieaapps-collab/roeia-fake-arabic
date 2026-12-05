// Roeia Fake Arabic Data — demo playground logic
import { createGenerator, toJSON, toCSV, toSQL } from '../packages/js/src/index.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function ltrNum(v) {
  return `<bdi class="ltr-num" dir="ltr">${esc(v)}</bdi>`;
}
const fmtInt = new Intl.NumberFormat('en-US');
function money(n, currency) {
  const label = currency === 'EGP' ? 'ج.م' : 'ر.س';
  return `<span class="cell-price">${ltrNum(fmtInt.format(n))} <small>${label}</small></span>`;
}
function starSvg(on) {
  return `<svg class="${on ? 'star-on' : 'star-off'}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.2 9.6l6.1-.8z"/></svg>`;
}
function stars(rating) {
  const full = Math.round(rating);
  let html = '<span class="stars" role="img" aria-label="التقييم ' + esc(rating) + ' من 5">';
  for (let i = 1; i <= 5; i++) html += starSvg(i <= full);
  return html + '</span>';
}
function ratingCell(rating) {
  return stars(rating) + `<span class="rating-num">${ltrNum(Number(rating).toFixed(1))}</span>`;
}

/* Category line icons (hand-drawn style, stroke-based) */
const CATEGORY_ICONS = {
  'إلكترونيات': '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 38v-6a18 18 0 0 1 36 0v6"/><path d="M10 38c-.3-1.7.9-3 2.7-3.1 2.4-.2 4.8-.2 7.2 0 1.7.1 3 1.4 3 3.1.3 4.3.3 8.6 0 12.9-.1 1.7-1.4 3-3.1 3-2.4.2-4.8.2-7.2-.1-1.7-.1-2.9-1.4-3-3.1-.2-4.3-.2-8.6.4-12.7Z"/><path d="M54 38c.3-1.7-.9-3-2.7-3.1-2.4-.2-4.8-.2-7.2 0-1.7.1-3 1.4-3 3.1-.3 4.3-.3 8.6 0 12.9.1 1.7 1.4 3 3.1 3 2.4.2 4.8.2 7.2-.1 1.7-.1 2.9-1.4 3-3.1.2-4.3.2-8.6-.4-12.7Z"/><path d="M50 51.5c-1 3.6-4.4 5.6-9.5 5.8-2.4.1-4.8 0-7.2-.2" stroke="#B4003A"/></svg>',
  'أزياء': '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M23 9.5 10.5 19c-1.5 1.1-1.6 3.2-.3 4.5l6 6.2c1.2 1.2 3.1 1.3 4.4.2l1.4-1.2v25.6c0 1.8 1.3 3.1 3 3.1 4.7.2 9.3.2 14 0 1.7-.1 3-1.4 3-3.2V28.7l1.4 1.2c1.3 1.1 3.2 1 4.4-.2l6-6.2c1.3-1.3 1.2-3.4-.3-4.5L41 9.5"/><path d="M23 9.5c.4 4.6 4.2 7.8 9 7.8s8.6-3.2 9-7.8" stroke="#B4003A"/></svg>',
  'أغذية ومشروبات': '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M13 22.5c-.3-1.8 1-3.2 2.9-3.3 10.7-.4 21.4-.4 32.1.1 1.8.1 3.1 1.5 3 3.3-.4 9.8-1.3 19.6-2.7 29.3-.2 1.7-1.5 2.9-3.2 3-8.7.3-17.4.3-26.1-.1-1.7-.1-3-1.3-3.2-3C14.3 42 13.4 32.3 13 22.5Z"/><path d="M22 19.5c.4-4.6 4.4-7.8 10-7.8s9.6 3.2 10 7.8"/><path d="M24 34.5c5.3.3 10.7.3 16 0" stroke="#B4003A"/></svg>',
  'المنزل والمطبخ': '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M11 29.5 32 11l21 18.5"/><path d="M18 26v26.5c0 1.7 1.3 3 3 3.1 7.3.3 14.7.3 22-.1 1.7-.1 3-1.4 3-3.2V26"/><path d="M27 55.5V42c0-1.7 1.3-3 3-3.1 1.3-.1 2.7-.1 4 0 1.7.1 3 1.4 3 3.1v13.5" stroke="#B4003A"/></svg>',
  'الجمال والعناية': '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M26 8.5c2.7-.2 5.3-.2 8 0 1.7.1 3 1.4 3 3.1.2 2 .2 4 0 6-.1 1.7-1.4 3-3.1 3-2.6.2-5.2.2-7.8-.1-1.7-.1-2.9-1.4-3-3.1-.2-2-.2-4 .1-6 .1-1.7 1.3-2.8 2.8-2.9Z"/><path d="M23.5 25.5c3.8-.3 7.6-.3 11.4 0"/><path d="M21 30.5c-.3-1.7 1-3.1 2.8-3.2 5.5-.3 11-.3 16.5.1 1.8.1 3 1.5 3 3.3.3 7.8.3 15.7-.1 23.5-.1 1.8-1.4 3.1-3.2 3.2-5.4.2-10.8.2-16.2-.1-1.8-.1-3-1.5-3.1-3.3-.3-7.8-.3-15.6.3-23.5Z"/><path d="M27 42.5c3.3.2 6.7.2 10 0" stroke="#B4003A"/></svg>',
  'رياضة': '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M17 24.5c-.2-1.8 1.1-3.1 2.9-3.2 1.4-.1 2.8-.1 4.2 0 1.8.1 3 1.5 3 3.3.3 4.9.3 9.8 0 14.7-.1 1.8-1.4 3.1-3.2 3.2-1.4.1-2.8.1-4.2-.1-1.7-.1-2.9-1.5-3-3.2-.3-4.9-.3-9.8.3-14.7Z"/><path d="M47 24.5c.2-1.8-1.1-3.1-2.9-3.2-1.4-.1-2.8-.1-4.2 0-1.8.1-3 1.5-3 3.3-.3 4.9-.3 9.8 0 14.7.1 1.8 1.4 3.1 3.2 3.2 1.4.1 2.8.1 4.2-.1 1.7-.1 2.9-1.5 3-3.2.3-4.9.3-9.8-.3-14.7Z"/><path d="M27 32h10" stroke="#B4003A"/><path d="M10.5 28.5c-.2-1.7 1-3 2.7-3.1.9-.1 1.8-.1 2.7 0 1.7.1 2.9 1.4 3 3.1.3 3.2.3 6.4 0 9.6-.1 1.7-1.4 3-3.1 3-.9.1-1.8.1-2.7-.1-1.6-.1-2.8-1.4-2.9-3-.3-3.2-.3-6.3.3-9.5Z"/><path d="M53.5 28.5c.2-1.7-1-3-2.7-3.1-.9-.1-1.8-.1-2.7 0-1.7.1-2.9 1.4-3 3.1-.3 3.2-.3 6.4 0 9.6.1 1.7 1.4 3 3.1 3 .9.1 1.8.1 2.7-.1 1.6-.1 2.8-1.4 2.9-3 .3-3.2.3-6.3-.3-9.5Z"/></svg>',
};
const DEFAULT_ICON = '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 21.5 32 11l18 10.5v21L32 53 14 42.5z"/><path d="M14 21.5 32 32l18-10.5M32 32v21" stroke="#B4003A"/></svg>';
function categoryIcon(cat) { return CATEGORY_ICONS[cat] ?? DEFAULT_ICON; }

/* ---------- Copy helper ---------- */
async function copyText(text, btn) {
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
  }
  if (btn) {
    const original = btn.textContent;
    btn.textContent = ok ? 'تم النسخ' : 'تعذر النسخ';
    btn.classList.add('is-copied');
    setTimeout(() => { btn.textContent = original; btn.classList.remove('is-copied'); }, 1600);
  }
  return ok;
}
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-copy], [data-copy-target]');
  if (!btn) return;
  const text = btn.dataset.copy ?? document.getElementById(btn.dataset.copyTarget)?.textContent ?? '';
  copyText(text.trim(), btn);
});

/* ---------- Reveal on scroll ---------- */
if ('IntersectionObserver' in window) {
  const revealIO = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        revealIO.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08 });
  $$('.reveal').forEach((el) => revealIO.observe(el));
} else {
  $$('.reveal').forEach((el) => el.classList.add('in'));
}

/* ---------- Generic pill tabs ---------- */
function wireTabs(tablistId, tabAttr, panelAttr) {
  const list = document.getElementById(tablistId);
  if (!list) return;
  list.addEventListener('click', (e) => {
    const tab = e.target.closest(`[${tabAttr}]`);
    if (!tab) return;
    const key = tab.getAttribute(tabAttr);
    $$(`[${tabAttr}]`, list).forEach((t) => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    $$(`[${panelAttr}]`).forEach((panel) => {
      const active = panel.getAttribute(panelAttr) === key;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
  });
}
wireTabs('install-tabs', 'data-install', 'data-install-panel');

/* ---------- Hero live sample (seed 42, Saudi) ---------- */
function renderHeroSample() {
  const gen = createGenerator({ seed: 42, locale: 'ar-SA' });
  const products = gen.generate('products', 3);
  $('#hero-sample').innerHTML = products.map((p) => `
    <div class="hero-sample-row">
      <span class="hero-sample-icon" aria-hidden="true">${categoryIcon(p.category)}</span>
      <div class="hero-sample-main">
        <p class="hero-sample-name">${esc(p.name)}</p>
        <p class="hero-sample-cat">${esc(p.category)}</p>
      </div>
      <p class="hero-sample-price">${ltrNum(fmtInt.format(p.price))} <small>ر.س</small></p>
    </div>`).join('');
}
renderHeroSample();

/* ---------- Playground ---------- */
const STATUS_BADGES = {
  'جديد': 'badge-new',
  'قيد التجهيز': 'badge-prep',
  'تم الشحن': 'badge-ship',
  'تم التوصيل': 'badge-done',
  'ملغي': 'badge-cancel',
};

const KINDS = {
  products: {
    label: 'منتجات', table: 'products',
    columns: [
      { key: 'name', label: 'المنتج', cell: (r) => `<span class="cell-main">${esc(r.name)}</span>` },
      { key: 'category', label: 'التصنيف', cell: (r) => esc(r.category) },
      { key: 'price', label: 'السعر', cell: (r) => money(r.price, r.currency) },
      { key: 'oldPrice', label: 'قبل الخصم', cell: (r) => (r.oldPrice == null ? '<span class="cell-muted">—</span>' : `<span class="cell-old">${ltrNum(fmtInt.format(r.oldPrice))}</span>`) },
      { key: 'rating', label: 'التقييم', cell: (r) => ratingCell(r.rating) },
      { key: 'stock', label: 'المخزون', cell: (r) => ltrNum(fmtInt.format(r.stock)) },
      { key: 'sku', label: 'SKU', cell: (r) => ltrNum(r.sku) },
    ],
  },
  persons: {
    label: 'عملاء', table: 'persons',
    columns: [
      { key: 'fullName', label: 'الاسم الكامل', cell: (r) => `<span class="cell-main">${esc(r.fullName)}</span>` },
      { key: 'gender', label: 'النوع', cell: (r) => (r.gender === 'male' ? 'ذكر' : 'أنثى') },
      { key: 'email', label: 'البريد الإلكتروني', cell: (r) => ltrNum(r.email) },
      { key: 'phone', label: 'الجوال', cell: (r) => ltrNum(r.phone) },
    ],
  },
  orders: {
    label: 'طلبات', table: 'orders',
    columns: [
      { key: 'orderNumber', label: 'رقم الطلب', cell: (r) => ltrNum(r.orderNumber) },
      { key: 'customer', label: 'العميل', cell: (r) => `<span class="cell-main">${esc(r.customer)}</span>` },
      { key: 'items', label: 'العناصر', cell: (r) => ltrNum(r.items) },
      { key: 'total', label: 'الإجمالي', cell: (r, locale) => money(r.total, locale === 'ar-EG' ? 'EGP' : 'SAR') },
      { key: 'status', label: 'الحالة', cell: (r) => `<span class="badge ${STATUS_BADGES[r.status] ?? 'badge-new'}">${esc(r.status)}</span>` },
      { key: 'paymentMethod', label: 'وسيلة الدفع', cell: (r) => esc(r.paymentMethod) },
    ],
  },
  addresses: {
    label: 'عناوين', table: 'addresses',
    columns: [
      { key: 'city', label: 'المدينة', cell: (r) => `<span class="cell-main">${esc(r.city)}</span>` },
      { key: 'district', label: 'الحي', cell: (r) => esc(r.district) },
      { key: 'street', label: 'الشارع', cell: (r) => esc(r.street) },
      { key: 'building', label: 'المبنى', cell: (r) => ltrNum(r.building) },
      { key: 'postalCode', label: 'الرمز البريدي', cell: (r) => ltrNum(r.postalCode) },
    ],
  },
  reviews: {
    label: 'تقييمات', table: 'reviews',
    columns: [
      { key: 'author', label: 'الكاتب', cell: (r) => `<span class="cell-main">${esc(r.author)}</span>` },
      { key: 'rating', label: 'التقييم', cell: (r) => ratingCell(r.rating) },
      { key: 'text', label: 'نص التقييم', cell: (r) => esc(r.text) },
    ],
  },
  companies: {
    label: 'شركات', table: 'companies',
    columns: [
      { key: 'name', label: 'الشركة', cell: (r) => `<span class="cell-main">${esc(r.name)}</span>` },
      { key: 'commercialRegistration', label: 'السجل التجاري', cell: (r) => ltrNum(r.commercialRegistration) },
    ],
  },
  stores: {
    label: 'متاجر', table: 'stores',
    columns: [
      { key: 'name', label: 'المتجر', cell: (r) => `<span class="cell-main">${esc(r.name)}</span>` },
      { key: 'city', label: 'المدينة', cell: (r) => esc(r.city) },
      { key: 'rating', label: 'التقييم', cell: (r) => ratingCell(r.rating) },
    ],
  },
};

const state = { locale: 'ar-SA', seed: 42, kind: 'products', count: 10, exportFmt: 'json' };
let currentRows = [];

function exportText() {
  if (state.exportFmt === 'csv') return toCSV(currentRows);
  if (state.exportFmt === 'sql') return toSQL(KINDS[state.kind].table, currentRows);
  return toJSON(currentRows);
}

function renderPlayground() {
  const gen = createGenerator({ seed: state.seed, locale: state.locale });
  currentRows = gen.generate(state.kind, state.count);
  const def = KINDS[state.kind];
  const localeLabel = state.locale === 'ar-EG' ? 'مصري' : 'سعودي';

  $('#output-meta').innerHTML =
    `رقم البداية ${ltrNum(state.seed)} · ${localeLabel} · ${ltrNum(state.count)} ${def.label}`;

  const table = $('#data-table');
  table.innerHTML =
    `<caption>${def.label} برقم البداية ${esc(state.seed)} (${localeLabel})</caption>` +
    '<thead><tr>' + def.columns.map((c) => `<th scope="col">${esc(c.label)}</th>`).join('') + '</tr></thead>' +
    '<tbody>' + currentRows.map((r) =>
      '<tr>' + def.columns.map((c) => `<td>${c.cell(r, state.locale)}</td>`).join('') + '</tr>'
    ).join('') + '</tbody>';

  $('#export-pre').textContent = exportText();
}

/* Locale toggle */
$('#locale-toggle').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-locale]');
  if (!btn) return;
  state.locale = btn.dataset.locale;
  $$('#locale-toggle [data-locale]').forEach((b) => {
    const active = b === btn;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  renderPlayground();
  renderIdentifiers();
  renderStore();
});

/* Seed */
const seedInput = $('#seed-input');
seedInput.addEventListener('input', () => {
  const v = Number.parseInt(seedInput.value, 10);
  if (Number.isFinite(v)) {
    state.seed = v;
    renderPlayground();
  }
});
$('#seed-random').addEventListener('click', () => {
  state.seed = Math.floor(Math.random() * 100000);
  seedInput.value = String(state.seed);
  renderPlayground();
  seedInput.focus();
});

/* Count */
$('#count-select').addEventListener('change', (e) => {
  state.count = Number.parseInt(e.target.value, 10) || 10;
  renderPlayground();
});

/* Kind tabs */
$('#kind-tabs').addEventListener('click', (e) => {
  const tab = e.target.closest('[data-kind]');
  if (!tab) return;
  state.kind = tab.dataset.kind;
  $$('#kind-tabs [data-kind]').forEach((t) => {
    const active = t === tab;
    t.classList.toggle('is-active', active);
    t.setAttribute('aria-selected', String(active));
  });
  renderPlayground();
});

/* Export tabs + copy + download */
$('#export-tabs').addEventListener('click', (e) => {
  const tab = e.target.closest('[data-export]');
  if (!tab) return;
  state.exportFmt = tab.dataset.export;
  $$('#export-tabs [data-export]').forEach((t) => {
    const active = t === tab;
    t.classList.toggle('is-active', active);
    t.setAttribute('aria-selected', String(active));
  });
  $('#export-pre').textContent = exportText();
});
$('#export-copy').addEventListener('click', (e) => copyText(exportText(), e.currentTarget));
$('#export-download').addEventListener('click', () => {
  const ext = state.exportFmt;
  const mime = ext === 'json' ? 'application/json' : ext === 'csv' ? 'text/csv' : 'text/plain';
  const blob = new Blob([exportText()], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `roeia-fake-${state.kind}-seed${state.seed}.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
});

/* ---------- Identifiers showcase ---------- */
const ID_ICONS = {
  phone: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 6.5c.8-.3 14.6-.4 19.8.2 1.7.2 2.8 1.6 2.9 3.4.4 14.9.3 29.7-.3 44.6-.1 1.8-1.3 3.1-3 3.2-6.6.3-13.2.3-19.8-.1-1.7-.1-2.9-1.5-3-3.3-.5-15-.6-30-.2-45 .1-1.7 1.5-2.9 3.6-3Z"/><path d="M28.5 51.8c2.3.2 4.7.2 7 0"/><path d="m25.8 31.5 4.6 4.9c3.2-3.6 6.4-7.2 9.6-10.8" stroke="#B4003A"/></svg>',
  iban: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15.5c-.3-1.7 1-3 2.8-3.2 15.4-.6 30.8-.6 46.2.1 1.7.1 2.9 1.5 2.8 3.2-.5 11-.5 22 0 33 .1 1.8-1.2 3.1-3 3.2-15.3.5-30.6.5-45.9-.2-1.8-.1-3-1.5-3-3.3-.3-11-.3-21.9.1-32.8Z"/><path d="M7.5 24.5c16.8.5 33.7.5 50.5-.1"/><path d="M14 40.5c3.5.2 7 .2 10.5 0M14 46.5c2 .1 4 .1 6 0" stroke="#B4003A"/></svg>',
  vat: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M17 9.5c8.3-.4 16.7-.4 25 0 1.7.1 3 1.4 3.1 3.1.3 6.5.3 13 0 19.5l3.4 3.4c1.1 1.1 1.2 3 .2 4.3l-3.6 3.4c-.3 3.8-.3 7.6 0 11.4.1 1.7-1.2 3.1-2.9 3.2-8.3.4-16.7.4-25 0-1.7-.1-3-1.5-3-3.2-.3-3.8-.3-7.6 0-11.4l-3.6-3.4c-1-1.3-.9-3.2.2-4.3l3.4-3.4c-.3-6.5-.3-13 0-19.5.1-1.7 1.4-3 2.8-3.1Z"/><path d="M23 24.5c6 .2 12 .2 18 0M23 33.5c4.7.2 9.3.2 14 0" stroke="#B4003A"/><path d="M23 46.5c6 .2 12 .2 18 0"/></svg>',
  id: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 13.2c.2-1.8 1.6-3 3.4-3.1 13.4-.5 26.8-.4 40.2.2 1.8.1 3.1 1.5 3.1 3.4.3 12.3.2 24.7-.3 37-.1 1.8-1.4 3.1-3.2 3.2-13.3.4-26.7.4-40-.2-1.8-.1-3.1-1.5-3.2-3.3-.4-12.4-.4-24.8 0-37.2Z"/><circle cx="21" cy="26" r="5.2"/><path d="M14.5 44.5c1-4.4 3.4-6.6 6.5-6.7 3.1 0 5.5 2.3 6.5 6.6"/><path d="M36 22.5c3.7.2 7.4.2 11.1 0M36 29.5c3 .2 6 .2 9 0M36 42.5c4.4.2 8.7.2 13.1 0" stroke="#B4003A"/></svg>',
};

let idSeed = 7;
function groupIban(v) {
  return String(v).replace(/(.{4})/g, '$1 ').trim();
}
function renderIdentifiers() {
  const gen = createGenerator({ seed: idSeed, locale: state.locale });
  const isEG = state.locale === 'ar-EG';
  const phone = gen.phone();
  const iban = gen.iban();
  const vat = gen.vatNumber();
  const nid = gen.nationalId();
  const cards = [
    {
      icon: 'phone', label: 'رقم جوال',
      note: isEG ? 'يبدأ بـ 010 أو 011 أو 012 أو 015 — 11 رقماً' : 'يبدأ بـ 05 — 10 أرقام',
      display: phone, raw: phone,
    },
    {
      icon: 'iban', label: 'آيبان IBAN',
      note: 'رقم تحققه صحيح، ينجح في فحص البنوك',
      display: groupIban(iban), raw: iban,
    },
    {
      icon: 'vat', label: isEG ? 'السجل الضريبي' : 'الرقم الضريبي',
      note: isEG ? '9 أرقام' : '15 رقماً يبدأ وينتهي بـ 3',
      display: vat, raw: vat,
    },
    {
      icon: 'id', label: isEG ? 'الرقم القومي' : 'الهوية الوطنية',
      note: isEG ? '14 رقماً بتاريخ ميلاد وكود محافظة صحيحين' : '10 أرقام، آخرها رقم تحقق صحيح',
      display: nid, raw: nid,
    },
  ];
  $('#id-grid').innerHTML = cards.map((c, i) => `
    <article class="id-card reveal in">
      <div class="id-card-head">
        <span class="id-icon" aria-hidden="true">${ID_ICONS[c.icon]}</span>
        <div>
          <p class="id-label">${esc(c.label)}</p>
          <p class="id-note">${esc(c.note)}</p>
        </div>
      </div>
      <div class="id-value-row">
        <span class="id-value" dir="ltr" id="id-value-${i}">${esc(c.display)}</span>
        <button type="button" class="copy-btn copy-btn-light" data-copy="${esc(c.raw)}" aria-label="نسخ ${esc(c.label)}">نسخ</button>
      </div>
    </article>`).join('');
}
$('#id-regenerate').addEventListener('click', () => {
  idSeed = Math.floor(Math.random() * 100000);
  renderIdentifiers();
});

/* ---------- Store mock ---------- */
let storeSeed = 42;
function renderStore() {
  const gen = createGenerator({ seed: storeSeed, locale: state.locale });
  const store = gen.store();
  const products = gen.generate('products', 6);
  $('#store-name').textContent = store.name;
  $('#store-meta').innerHTML =
    `<span>${esc(store.city)}</span>` + stars(store.rating) +
    `<span>${ltrNum(Number(store.rating).toFixed(1))}</span>`;
  $('#store-grid').innerHTML = products.map((p) => `
    <article class="product-card">
      <div class="product-icon" aria-hidden="true">${categoryIcon(p.category)}</div>
      <p class="product-cat">${esc(p.category)}</p>
      <h3 class="product-name">${esc(p.name)}</h3>
      <p class="product-rating">${stars(p.rating)}<span>${ltrNum(Number(p.rating).toFixed(1))}</span></p>
      <div class="product-price-row">
        <span class="product-price">${ltrNum(fmtInt.format(p.price))} <small>${p.currency === 'EGP' ? 'ج.م' : 'ر.س'}</small></span>
        ${p.oldPrice != null ? `<span class="product-old">${ltrNum(fmtInt.format(p.oldPrice))}</span>` : ''}
      </div>
      <div class="product-foot">
        ${p.stock > 0
          ? `<span class="badge badge-stock">متوفر · ${ltrNum(fmtInt.format(p.stock))}</span>`
          : '<span class="badge badge-out">نفدت الكمية</span>'}
        <span class="product-sku" dir="ltr">${esc(p.sku)}</span>
      </div>
    </article>`).join('');
}
$('#store-reshuffle').addEventListener('click', () => {
  storeSeed = Math.floor(Math.random() * 100000);
  renderStore();
});

/* ---------- Initial render ---------- */
renderPlayground();
renderIdentifiers();
renderStore();
