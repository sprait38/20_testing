import { mount, el } from 'redom';
import { getCreditCardNameByNumber } from 'creditcard.js';
import IMask from 'imask';
import { validCardNum, validateCvc, validateEmail, validateEndDate } from './validFunction';

import logoVisa from './assets/img/visa.svg';
import logoMastercard from './assets/img/mastercard.svg';
import logoMir from './assets/img/mir.svg';

const CARD_LOGOS = { visa: logoVisa, mastercard: logoMastercard, mir: logoMir };

// определяем платёжную систему по номеру карты
const detectCardSystem = (value) => {
  const digits = String(value).replace(/\D/g, '');
  if (digits.startsWith('2200') && digits.length === 16) return 'mir';
  try {
    const name = getCreditCardNameByNumber(digits);
    return CARD_LOGOS[name.toLowerCase()] ? name.toLowerCase() : '';
  } catch (error) {
    return '';
  }
};

// показываем логотип ПС или скрываем картинку, если система не определена
const updateLogo = (img, cardName = '') => {
  const logo = CARD_LOGOS[cardName];
  if (logo) {
    img.src = logo;
    img.hidden = false;
  } else {
    img.removeAttribute('src');
    img.hidden = true;
  }
};

// eslint-disable-next-line import/prefer-default-export
export const createForm = () => {
  const payBtn = el('button.btn.btn-primary', { type: 'submit', disabled: true }, 'Оплатить');
  const cardNameEl = el('h2.mt-3');
  const svgPaySystem = el('img#svgCardImg', { style: { maxWidth: '200px' } });

  let form;

  const checkDisableButton = () => {
    payBtn.disabled = !!form.querySelector('.is-invalid') || !form.checkValidity();
  };

  const createInput = ({
    nameId,
    placeholder = '',
    label = '',
    validateFunc = () => false,
    errorMessage = 'Неверный формат',
    addClass = '',
    mask,
    onInput,
  }) => {
    const labelEl = label ? el('label.form-label', { for: nameId }, label) : null;
    const errorMessageEl = el('.invalid-feedback', errorMessage);
    const inputEl = el('input.form-control', {
      id: nameId,
      name: nameId,
      type: 'text',
      placeholder,
      required: true,
      oninput() {
        inputEl.classList.remove('is-invalid');
        checkDisableButton();
        if (onInput) onInput();
      },
    });

    let masked = null;
    if (mask) masked = IMask(inputEl, mask);

    inputEl.onblur = () => {
      const value = mask ? masked.unmaskedValue : inputEl.value;
      const result = validateFunc(value);
      if (!result) inputEl.classList.add('is-invalid');
      else inputEl.classList.remove('is-invalid');
      checkDisableButton();
    };

    return {
      block: el(`.mb-3${addClass}`, labelEl, inputEl, errorMessageEl),
      input: inputEl,
      label: labelEl,
      getUnmasked: () => (masked ? masked.unmaskedValue : inputEl.value),
    };
  };

  const cardNumInput = createInput({
    nameId: 'cardNum',
    placeholder: 'Номер карты',
    label: 'Введите номер карты',
    validateFunc: validCardNum,
    errorMessage: 'Неверный формат номера карты!',
    mask: { mask: '0000 0000 0000 0000' },
    onInput: () => updateLogo(svgPaySystem, detectCardSystem(cardNumInput.getUnmasked())),
  });
  updateLogo(svgPaySystem, detectCardSystem(cardNumInput.getUnmasked()));

  const endDateInput = createInput({
    nameId: 'endDate',
    placeholder: 'ММ/ГГ',
    validateFunc: validateEndDate,
    errorMessage: 'Неправильно введена дата!',
    mask: { mask: '00/00', maxLength: 4 },
  });

  // CVC: номер карты берётся в момент проверки, а не при создании формы
  const cvcInput = createInput({
    nameId: 'cvcCode',
    placeholder: 'CVV/CVC',
    validateFunc: (value) => validateCvc(value, cardNumInput.getUnmasked()),
    errorMessage: 'Неправильно введен код CVC/CVV!',
    mask: { mask: '000', maxLength: 3 },
  });

  const emailInput = createInput({
    nameId: 'email',
    placeholder: 'Email',
    validateFunc: validateEmail,
    errorMessage: 'Неверно введен email!',
  });

  form = el(
    'form.mb-3',
    {
      style: { width: '400px', margin: 'auto' },
      novalidate: true,
      onsubmit(e) {
        e.preventDefault();
        cardNameEl.textContent = 'Оплачено';
      },
    },
    cardNumInput.block,
    endDateInput.block,
    cvcInput.block,
    emailInput.block,
    payBtn,
    cardNameEl,
    svgPaySystem
  );

  return form;
};

const form = createForm();
mount(document.body, form);
