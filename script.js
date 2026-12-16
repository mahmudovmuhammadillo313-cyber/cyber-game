const pricePlans = {
  standard: [
    { title: '1 soat o‘yin', price: '15 000', suffix: 'so‘m', note: 'Istalgan vaqtda • 1 kishi', badge: '', action: 'Bir soat band qilish' },
    { title: '3 soatlik paket', price: '40 000', suffix: 'so‘m', note: '5 000 so‘m tejaysiz', badge: 'TEJAMKOR', action: 'Paketni tanlash', featured: true },
    { title: '5 soatlik paket', price: '60 000', suffix: 'so‘m', note: '15 000 so‘m tejaysiz', badge: 'ENG FOYDALI', action: 'Paketni tanlash' }
  ],
  vip: [
    { title: '1 soat o‘yin', price: '25 000', suffix: 'so‘m', note: 'Istalgan vaqtda • 1 kishi', badge: '', action: 'Bir soat band qilish' },
    { title: '3 soatlik paket', price: '70 000', suffix: 'so‘m', note: '5 000 so‘m tejaysiz', badge: 'TEJAMKOR', action: 'Paketni tanlash', featured: true },
    { title: '5 soatlik paket', price: '110 000', suffix: 'so‘m', note: '15 000 so‘m tejaysiz', badge: 'ENG FOYDALI', action: 'Paketni tanlash' }
  ],
  bootcamp: [
    { title: '1 soat mashg‘ulot', price: '150 000', suffix: 'so‘m', note: 'Butun xona • 5 nafargacha', badge: '', action: 'Xonani band qilish' },
    { title: '3 soatlik mashg‘ulot', price: '420 000', suffix: 'so‘m', note: '30 000 so‘m tejaysiz', badge: 'TEJAMKOR', action: 'Xonani band qilish', featured: true },
    { title: '5 soatlik mashg‘ulot', price: '650 000', suffix: 'so‘m', note: '100 000 so‘m tejaysiz', badge: 'JAMOA UCHUN', action: 'Xonani band qilish' }
  ]
};

const priceGrid = document.querySelector('#priceGrid');
const bookingModal = document.querySelector('#bookingModal');
const bookingDialog = bookingModal.querySelector('.booking-modal');
const bookingForm = document.querySelector('#bookingForm');
const bookingZone = document.querySelector('#bookingZone');
const bookingDate = document.querySelector('#bookingDate');
const phoneNational = document.querySelector('#phoneNational');
const fullPhone = document.querySelector('#fullPhone');
const phoneError = document.querySelector('#phoneError');
const bookingSuccess = document.querySelector('#bookingSuccess');
const menuToggle = document.querySelector('#menuToggle');
const navLinks = document.querySelector('#navLinks');
let lastFocusedElement = null;

function renderPrices(zone) {
  const plans = pricePlans[zone] ?? pricePlans.standard;
  priceGrid.innerHTML = plans.map((plan, index) => `
    <article class="price-card${plan.featured ? ' featured' : ''}">
      <div class="price-card-top"><span>${index === 0 ? '01' : index === 1 ? '02' : '03'} / PAKET</span>${plan.badge ? `<span class="price-badge">${plan.badge}</span>` : '<span></span>'}</div>
      <h3>${plan.title}</h3>
      <div class="price-amount">${plan.price} <small>${plan.suffix}</small></div>
      <p>${plan.note}</p>
      <button class="button ${plan.featured ? 'button-primary' : 'button-secondary'}" type="button" data-booking-open data-zone="${zone}">${plan.action} <i data-lucide="arrow-right"></i></button>
    </article>
  `).join('');
  if (window.lucide) window.lucide.createIcons();
}

function openBooking(zone) {
  lastFocusedElement = document.activeElement;
  if (zone && [...bookingZone.options].some(option => option.value === zone)) bookingZone.value = zone;
  bookingSuccess.classList.remove('show');
  bookingForm.hidden = false;
  bookingDialog.classList.remove('success-mode');
  bookingModal.classList.add('open');
  bookingModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  window.setTimeout(() => bookingZone.focus(), 100);
}

function closeBooking() {
  bookingModal.classList.remove('open');
  bookingModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  bookingDialog.classList.remove('success-mode');
  bookingSuccess.classList.remove('show');
  bookingForm.hidden = false;
  if (lastFocusedElement instanceof HTMLElement) lastFocusedElement.focus();
}

document.addEventListener('click', event => {
  const bookingButton = event.target.closest('[data-booking-open]');
  if (bookingButton) {
    openBooking(bookingButton.dataset.zone);
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }
});

document.querySelectorAll('.price-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.price-tab').forEach(item => {
      const active = item === tab;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
    });
    renderPrices(tab.dataset.zone);
  });
});

document.querySelector('#modalClose').addEventListener('click', closeBooking);
document.querySelector('#successClose').addEventListener('click', closeBooking);
bookingModal.addEventListener('click', event => {
  if (event.target === bookingModal) closeBooking();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && bookingModal.classList.contains('open')) closeBooking();
  if (event.key === 'Tab' && bookingModal.classList.contains('open')) {
    const focusable = [...bookingDialog.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href]')]
      .filter(element => element.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

bookingForm.addEventListener('submit', event => {
  event.preventDefault();
  if (getNationalPhoneDigits(phoneNational.value).length !== 9) {
    setPhoneError('Telefon raqamini to‘liq, 9 ta raqam bilan kiriting.');
  } else setPhoneError();
  if (!bookingForm.reportValidity()) return;
  fullPhone.value = `+998${phoneNational.value}`;
  bookingForm.hidden = true;
  bookingDialog.classList.add('success-mode');
  bookingSuccess.classList.add('show');
  bookingSuccess.focus();
});

function setPhoneError(message = '') {
  const hasError = Boolean(message);
  phoneError.textContent = message || 'Faqat 9 ta raqam kiriting.';
  phoneError.classList.toggle('is-visible', hasError);
  phoneNational.setCustomValidity(message);
  phoneNational.closest('.phone-field').classList.toggle('has-error', hasError);
}

function getNationalPhoneDigits(value) {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('998') && digits.length > 9) digits = digits.slice(3);
  return digits;
}

phoneNational.addEventListener('beforeinput', event => {
  if (event.inputType !== 'insertText' || !event.data) return;
  const incomingDigits = getNationalPhoneDigits(event.data).length;
  const currentDigits = getNationalPhoneDigits(phoneNational.value).length;
  const selectedDigits = getNationalPhoneDigits(phoneNational.value.slice(phoneNational.selectionStart, phoneNational.selectionEnd)).length;
  if (incomingDigits && currentDigits - selectedDigits + incomingDigits > 9) {
    event.preventDefault();
    setPhoneError('Telefon raqami 9 ta raqamdan oshmasligi kerak.');
  }
});

phoneNational.addEventListener('paste', event => {
  event.preventDefault();
  const pasted = getNationalPhoneDigits(event.clipboardData.getData('text').trim());
  const start = phoneNational.selectionStart;
  const end = phoneNational.selectionEnd;
  const current = getNationalPhoneDigits(phoneNational.value);
  const selected = getNationalPhoneDigits(phoneNational.value.slice(start, end));
  const nextLength = current.length - selected.length + pasted.length;
  if (nextLength > 9) {
    setPhoneError('Telefon raqami 9 ta raqamdan oshmasligi kerak.');
    return;
  }
  phoneNational.setRangeText(pasted, start, end, 'end');
  phoneNational.dispatchEvent(new Event('input', { bubbles: true }));
});

phoneNational.addEventListener('input', () => {
  const rawDigits = getNationalPhoneDigits(phoneNational.value);
  const digits = rawDigits.slice(0, 9);
  if (rawDigits.length > 9) setPhoneError('Telefon raqami 9 ta raqamdan oshmasligi kerak.');
  else setPhoneError();
  if (phoneNational.value !== digits) phoneNational.value = digits;
  fullPhone.value = digits.length === 9 ? `+998${digits}` : '';
});

menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  navLinks.classList.toggle('open', !expanded);
});
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});

const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
bookingDate.min = localToday;
document.querySelector('#currentYear').textContent = today.getFullYear();
renderPrices('standard');
if (window.lucide) window.lucide.createIcons();
