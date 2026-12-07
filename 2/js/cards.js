(() => {
  const MIN_SIZE = 2;
  const MAX_SIZE = 10;
  const FLIP_DELAY = 600;

  const shuffle = (array) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  };

  const isValidSize = (value) => {
    const size = Number(value);
    return Number.isInteger(size) && size >= MIN_SIZE && size <= MAX_SIZE && size % 2 === 0;
  };

  document.addEventListener('DOMContentLoaded', () => {
    const home = document.getElementById('cards-app');
    if (!home) return;

    let app = null;
    const button = document.createElement('button');
    button.classList.add('button');
    button.textContent = 'Сыграть ещё раз?';

    let arrayCards = [];
    let selectedCards = [];
    let timeoutSelect = null;

    const clearSelected = () => {
      clearTimeout(timeoutSelect);
      timeoutSelect = null;
      selectedCards.forEach((title) => title.classList.add('title-hidden'));
      selectedCards = [];
    };

    const finishGame = () => {
      if (arrayCards.length === 0) home.append(button);
    };

    const checkSelectedCards = () => {
      clearTimeout(timeoutSelect);
      timeoutSelect = null;
      if (selectedCards.length < 2) return;

      const [first, second] = selectedCards;
      if (first.dataset.value === second.dataset.value) {
        // убираем из колоды оба экземпляра найденной пары
        arrayCards = arrayCards.filter((item) => item !== Number(first.dataset.value));
        selectedCards = [];
        finishGame();
      } else {
        timeoutSelect = setTimeout(clearSelected, FLIP_DELAY);
      }
    };

    const createCard = (value) => {
      const card = document.createElement('div');
      const title = document.createElement('h5');

      card.classList.add('card');
      card.dataset.value = String(value);
      title.classList.add('card-title', 'title-hidden');
      title.dataset.value = String(value);
      title.textContent = value;
      card.append(title);

      card.addEventListener('click', () => {
        // повторный клик по уже открытой карточке игнорируем
        if (!title.classList.contains('title-hidden')) return;
        // третья карточка закрывает предыдущую несовпавшую пару
        if (selectedCards.length >= 2) clearSelected();

        title.classList.remove('title-hidden');
        selectedCards.push(title);
        checkSelectedCards();
      });

      return card;
    };

    const clearView = () => {
      clearTimeout(timeoutSelect);
      timeoutSelect = null;
      button.remove();
      if (app) app.remove();
      app = null;
      const form = home.querySelector('form');
      if (form) form.remove();
    };

    const appStart = (horizontCount, verticalCount) => {
      clearView();

      app = document.createElement('div');
      app.classList.add('container');
      home.append(app);

      arrayCards = [];
      selectedCards = [];

      const pairsCount = (horizontCount * verticalCount) / 2;
      for (let i = 1; i <= pairsCount; i++) {
        arrayCards.push(i, i);
      }
      shuffle(arrayCards);

      for (let i = 0; i < arrayCards.length; i += horizontCount) {
        const row = document.createElement('div');
        row.classList.add('row');
        arrayCards.slice(i, i + horizontCount).forEach((value) => {
          row.append(createCard(value));
        });
        app.append(row);
      }
    };

    const createForm = () => {
      clearView();

      const form = document.createElement('form');
      form.classList.add('form');

      const inputH = document.createElement('input');
      inputH.classList.add('input', 'horizont');
      inputH.placeholder = 'Кол-во ячеек по горизонтали';

      const inputV = document.createElement('input');
      inputV.classList.add('input', 'vertical');
      inputV.placeholder = 'Кол-во ячеек по вертикали';

      const errorLabel = document.createElement('h5');
      errorLabel.classList.add('error');
      errorLabel.textContent = 'Введены некорректные числа: нужно чётное число от 2 до 10';

      const buttonSubmit = document.createElement('button');
      buttonSubmit.classList.add('button');
      buttonSubmit.type = 'submit';
      buttonSubmit.textContent = 'Играть';

      form.append(inputH, inputV, buttonSubmit);
      home.append(form);

      form.addEventListener('submit', (event) => {
        event.preventDefault();

        if (isValidSize(inputH.value) && isValidSize(inputV.value)) {
          appStart(Number(inputH.value), Number(inputV.value));
        } else {
          errorLabel.remove();
          form.append(errorLabel);
        }
      });
    };

    button.addEventListener('click', () => {
      createForm();
    });

    createForm();
  });
})();
