import is from 'is_js';
import { isValid, isExpirationDateValid, isSecurityCodeValid } from 'creditcard.js';

const DIGITS = /^\d+$/;

// номер карты может быть введён с пробелами — оставляем только цифры
const digitsOnly = (str) => String(str).replace(/\s/g, '');

export const validCardNum = (str = '') => {
  const digits = digitsOnly(str);
  // номер может состоять только из цифр стандартной длины (12-19)
  if (!DIGITS.test(digits) || digits.length < 12 || digits.length > 19) return false;
  // карты МИР с BIN 2200 не проходят проверку Луна, поэтому проверяем только длину
  if (digits.startsWith('2200')) return digits.length === 16;
  return isValid(digits);
};

export const validateEndDate = (str = '') => {
  // принимаем и 'ММ/ГГ', и 'ММГГ' — оставляем только цифры
  const digits = String(str).replace(/[^\d]/g, '');
  if (digits.length !== 4) return false;
  return isExpirationDateValid(digits.slice(0, 2), digits.slice(2, 4));
};

export const validateCvc = (str = '', cardNum = '') => {
  const digits = digitsOnly(str);
  if (!DIGITS.test(digits) || digits.length !== 3) return false;
  return isSecurityCodeValid(digitsOnly(cardNum), digits);
};

export const validateEmail = (str = '') => is.email(str);
