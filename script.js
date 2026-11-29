window.dataLayer = window.dataLayer || [];

const form = document.getElementById('lead-form');
const nameInput = document.getElementById('imie');
const emailInput = document.getElementById('email');
const dateInput = document.getElementById('termin');
const nameError = document.getElementById('imie-error');
const emailError = document.getElementById('email-error');
const dateError = document.getElementById('termin-error');
const submitBtn = document.getElementById('cta-form-submit');
const statusBox = document.getElementById('form-status');
const successModal = document.getElementById('lead-form-modal');
const closeModalBtn = document.getElementById('close-modal-btn');

let hasFormStarted = false;
let isSubmitted = false;

function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

dateInput.min = getTodayString();

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function isValidDate(value) {
  return Boolean(value) && value >= getTodayString();
}

function setFieldError(input, errorEl, message) {
  errorEl.textContent = message;
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function showStatus(message, type) {
  statusBox.textContent = message;
  statusBox.className = type === 'success' ? 'is-success' : 'is-error';
  statusBox.hidden = false;
}

function hideErrorIfCorrected() {
  const nameValid = nameInput.value.trim().length >= 2;
  const emailValid = isValidEmail(emailInput.value.trim());
  const dateValid = isValidDate(dateInput.value);

  if (nameValid) {
    setFieldError(nameInput, nameError, '');
  }
  if (emailValid) {
    setFieldError(emailInput, emailError, '');
  }
  if (dateValid) {
    setFieldError(dateInput, dateError, '');
  }

  if (nameValid && emailValid && dateValid) {
    statusBox.hidden = true;
    statusBox.textContent = '';
  }
}

// 1. SYGNAŁ: cta_click (raz na każde rzeczywiste kliknięcie CTA)
document.querySelectorAll('a[data-cta-location]').forEach((cta) => {
  cta.addEventListener('click', () => {
    window.dataLayer.push({
      event: 'cta_click',
      cta_location: cta.dataset.ctaLocation
    });
  });
});

// 2. SYGNAŁ: faq_expand (tylko przy rozwinięciu pytania, nie przy zwijaniu)
document.querySelectorAll('#faq details').forEach((item) => {
  item.addEventListener('toggle', () => {
    if (item.open) {
      window.dataLayer.push({
        event: 'faq_expand',
        question_id: item.dataset.faqItem || item.id
      });
    }
  });
});

// 3. SYGNAŁ: form_start (pierwsza zmiana wartości dowolnego pola formularza)
function handleFormStart() {
  if (hasFormStarted) {
    return;
  }
  hasFormStarted = true;
  window.dataLayer.push({
    event: 'form_start',
    form_id: form.id
  });
}

form.addEventListener('input', handleFormStart);
form.addEventListener('change', handleFormStart);

nameInput.addEventListener('input', hideErrorIfCorrected);
emailInput.addEventListener('input', hideErrorIfCorrected);
dateInput.addEventListener('input', hideErrorIfCorrected);
dateInput.addEventListener('change', hideErrorIfCorrected);

closeModalBtn.addEventListener('click', () => {
  successModal.close();
});

// 4. WALIDACJA I SYGNAŁ: lead_success
form.addEventListener('submit', (event) => {
  event.preventDefault();

  if (isSubmitted) {
    return;
  }

  // --- POCZĄTEK WALIDACJI ---
  const nameValue = nameInput.value.trim();
  const emailValue = emailInput.value.trim();
  const dateValue = dateInput.value;
  let hasError = false;

  if (nameValue.length < 2) {
    setFieldError(nameInput, nameError, 'Podaj swoje imię (minimum 2 znaki).');
    hasError = true;
  } else {
    setFieldError(nameInput, nameError, '');
  }

  if (!emailValue) {
    setFieldError(emailInput, emailError, 'Podaj adres e-mail.');
    hasError = true;
  } else if (!isValidEmail(emailValue)) {
    setFieldError(emailInput, emailError, 'Wpisz poprawny adres e-mail (np. jan@domena.pl).');
    hasError = true;
  } else {
    setFieldError(emailInput, emailError, '');
  }

  if (!dateValue) {
    setFieldError(dateInput, dateError, 'Wybierz preferowany termin.');
    hasError = true;
  } else if (!isValidDate(dateValue)) {
    setFieldError(dateInput, dateError, 'Wybierz dzisiejszą lub przyszłą datę.');
    hasError = true;
  } else {
    setFieldError(dateInput, dateError, '');
  }

  if (hasError) {
    showStatus('Popraw zaznaczone pola, aby wysłać zgłoszenie.', 'error');
    return;
  }
  // --- KONIEC WALIDACJI ---

  // --- POTWIERDZONY SUKCES I WYSŁANIE SYGNAŁU ---
  statusBox.hidden = true;
  isSubmitted = true;
  submitBtn.disabled = true;
  submitBtn.setAttribute('aria-disabled', 'true');

  window.dataLayer.push({
    event: 'lead_success',
    form_id: form.id
  });

  successModal.showModal();
});