const navButtons = document.querySelectorAll('[data-section]');
const panels = document.querySelectorAll('[data-panel]');
const suitData = {
  '♠': { code: 's', name: 'пик' },
  '♥': { code: 'h', name: 'червей' },
  '♦': { code: 'd', name: 'бубен' },
  '♣': { code: 'c', name: 'треф' },
};
const suitDataByCode = Object.fromEntries(Object.values(suitData).map((suit) => [suit.code, suit]));
const rankNames = { A: 'Туз', J: 'Валет', Q: 'Дама', K: 'Король', 10: 'Десять' };
const rankValues = { 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, J: 11, Q: 12, K: 13, A: 14 };
const pickerRanks = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2'];
const deckSuits = ['s', 'h', 'd', 'c'];
const deck = deckSuits.flatMap((suit) => pickerRanks.map((rank) => ({ rank, suit, key: `${rank}${suit}`, value: rankValues[rank] })));

const combinations = {
  high: { id: 0, name: 'Старшая карта', description: 'Нет комбинации' },
  pair: { id: 1, name: 'Пара', description: 'Две одинаковые карты' },
  twoPair: { id: 2, name: 'Две пары', description: 'Две разные пары' },
  three: { id: 3, name: 'Тройка', description: 'Три одинаковые карты' },
  straight: { id: 4, name: 'Стрит', description: 'Пять карт подряд' },
  flush: { id: 5, name: 'Флеш', description: 'Пять карт одной масти' },
  fullHouse: { id: 6, name: 'Фулл-хаус', description: 'Тройка + пара' },
  four: { id: 7, name: 'Каре', description: 'Четыре одинаковые карты' },
  straightFlush: { id: 8, name: 'Стрит-флеш', description: 'Пять карт подряд одной масти' },
  royalFlush: { id: 9, name: 'Роял-флеш', description: '10, валет, дама, король, туз одной масти' },
};
const combinationsById = Object.fromEntries(Object.values(combinations).map((combination) => [combination.id, combination]));
const strongestFirst = Object.keys(combinationsById).map(Number).sort((a, b) => b - a);

document.querySelectorAll('.playing-card, .mini-card').forEach((card) => {
  const rank = card.querySelector('b')?.textContent.trim();
  const suit = card.querySelector('i')?.textContent.trim();
  const suitInfo = suitData[suit];

  if (!rank || !suitInfo) return;

  const image = document.createElement('img');
  image.src = `img/cards/${rank.toLowerCase()}${suitInfo.code}.svg`;
  image.alt = `${rankNames[rank] || rank} ${suitInfo.name}`;
  image.decoding = 'async';
  card.replaceChildren(image);
});

function makeHelperCard(rank, suit) {
  return { rank, suit, key: `${rank}${suit}`, value: rankValues[rank] };
}

function createCardImage(card, className = '') {
  const image = document.createElement('img');
  image.src = `img/cards/${card.rank.toLowerCase()}${card.suit}.svg`;
  image.alt = `${rankNames[card.rank] || card.rank} ${suitDataByCode[card.suit].name}`;
  image.decoding = 'async';
  if (className) image.className = className;
  return image;
}

function compareHands(first, second) {
  if (first.id !== second.id) return first.id - second.id;
  const length = Math.max(first.tiebreak.length, second.tiebreak.length);

  for (let index = 0; index < length; index += 1) {
    const difference = (first.tiebreak[index] || 0) - (second.tiebreak[index] || 0);
    if (difference) return difference;
  }

  return 0;
}

function getStraightHigh(values) {
  const unique = [...new Set(values)].sort((a, b) => a - b);
  if (unique.length !== 5) return 0;
  if (unique[4] - unique[0] === 4) return unique[4];
  if (unique.join(',') === '2,3,4,5,14') return 5;
  return 0;
}

function evaluateFive(cards) {
  const values = cards.map((card) => card.value);
  const counts = new Map();
  values.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
  const groups = [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || b.value - a.value);
  const isFlush = cards.every((card) => card.suit === cards[0].suit);
  const straightHigh = getStraightHigh(values);
  let result;

  if (isFlush && straightHigh === 14) {
    result = { ...combinations.royalFlush, tiebreak: [14] };
  } else if (isFlush && straightHigh) {
    result = { ...combinations.straightFlush, tiebreak: [straightHigh] };
  } else if (groups[0].count === 4) {
    result = { ...combinations.four, tiebreak: [groups[0].value, groups[1].value] };
  } else if (groups[0].count === 3 && groups[1].count === 2) {
    result = { ...combinations.fullHouse, tiebreak: [groups[0].value, groups[1].value] };
  } else if (isFlush) {
    result = { ...combinations.flush, tiebreak: values.sort((a, b) => b - a) };
  } else if (straightHigh) {
    result = { ...combinations.straight, tiebreak: [straightHigh] };
  } else if (groups[0].count === 3) {
    result = {
      ...combinations.three,
      tiebreak: [groups[0].value, ...groups.slice(1).map((group) => group.value).sort((a, b) => b - a)],
    };
  } else if (groups[0].count === 2 && groups[1].count === 2) {
    const pairs = groups.slice(0, 2).map((group) => group.value).sort((a, b) => b - a);
    result = { ...combinations.twoPair, tiebreak: [...pairs, groups[2].value] };
  } else if (groups[0].count === 2) {
    result = {
      ...combinations.pair,
      tiebreak: [groups[0].value, ...groups.slice(1).map((group) => group.value).sort((a, b) => b - a)],
    };
  } else {
    result = { ...combinations.high, tiebreak: values.sort((a, b) => b - a) };
  }

  return { ...result, cards: [...cards] };
}

function evaluatePartial(cards) {
  const counts = new Map();
  cards.forEach((card) => counts.set(card.value, (counts.get(card.value) || 0) + 1));
  const groups = [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || b.value - a.value);
  let result = combinations.high;

  if (groups[0]?.count === 4) result = combinations.four;
  else if (groups[0]?.count === 3) result = combinations.three;
  else if (groups[0]?.count === 2 && groups[1]?.count === 2) result = combinations.twoPair;
  else if (groups[0]?.count === 2) result = combinations.pair;

  return { ...result, tiebreak: groups.map((group) => group.value), cards };
}

function forEachCombination(items, size, start, chosen, callback) {
  if (size === 0) return callback(chosen);

  for (let index = start; index <= items.length - size; index += 1) {
    chosen.push(items[index]);
    const shouldStop = forEachCombination(items, size - 1, index + 1, chosen, callback);
    chosen.pop();
    if (shouldStop) return true;
  }

  return false;
}

function evaluateCards(cards) {
  if (cards.length < 5) return evaluatePartial(cards);

  let best = null;
  forEachCombination(cards, 5, 0, [], (fiveCards) => {
    const result = evaluateFive(fiveCards);
    if (!best || compareHands(result, best) > 0) best = result;
    return false;
  });
  return best;
}

function initCombinationHelper() {
  const helper = document.querySelector('[data-hand-helper]');
  if (!helper) return;

  const state = { hand: [null, null], board: [null, null, null, null, null] };
  let activeSlot = null;
  let pickerSuit = 's';

  const picker = helper.querySelector('[data-helper-picker]');
  const pickerBackdrop = helper.querySelector('[data-helper-picker-backdrop]');
  const pickerTarget = helper.querySelector('[data-helper-picker-target]');
  const pickerRemove = helper.querySelector('[data-helper-remove]');
  const pickerClose = helper.querySelector('[data-helper-picker-close]');
  const emptyResult = helper.querySelector('[data-helper-empty]');
  const result = helper.querySelector('[data-helper-result]');
  const clearButton = helper.querySelector('[data-helper-clear]');
  const bestName = helper.querySelector('[data-helper-best-name]');
  const bestDescription = helper.querySelector('[data-helper-best-description]');
  const bestCards = helper.querySelector('[data-helper-best-cards]');
  const potential = helper.querySelector('[data-helper-potential]');
  const potentialList = helper.querySelector('[data-helper-potential-list]');
  const resultNote = helper.querySelector('[data-helper-note]');

  function getSelectedCards() {
    return [...state.hand, ...state.board].filter(Boolean);
  }

  function getUsedKeys(exceptKey = '') {
    return new Set(getSelectedCards().filter((card) => card.key !== exceptKey).map((card) => card.key));
  }

  function updatePicker() {
    const exceptKey = activeSlot && state[activeSlot.group][activeSlot.index]?.key;
    const usedKeys = getUsedKeys(exceptKey);
    const activeCard = activeSlot && state[activeSlot.group][activeSlot.index];

    helper.querySelectorAll('[data-helper-suit]').forEach((button) => {
      const isActive = button.dataset.helperSuit === pickerSuit;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });

    helper.querySelectorAll('[data-helper-rank]').forEach((button) => {
      const key = `${button.dataset.helperRank}${pickerSuit}`;
      const isUsed = usedKeys.has(key);
      button.disabled = isUsed;
      button.classList.toggle('is-used', isUsed);
      button.setAttribute('aria-label', `${button.dataset.helperRank} ${suitDataByCode[pickerSuit].name}`);
    });

    pickerTarget.textContent = activeSlot?.group === 'board' ? 'Карты на столе' : 'Мои карты';
    pickerRemove.hidden = !activeCard;
  }

  function openPicker(group, index) {
    activeSlot = { group, index };
    picker.hidden = false;
    pickerBackdrop.hidden = false;
    updatePicker();
  }

  function closePicker() {
    picker.hidden = true;
    pickerBackdrop.hidden = true;
    activeSlot = null;
  }

  function getNextEmptySlot() {
    const handIndex = state.hand.findIndex((card) => !card);
    if (handIndex !== -1) return { group: 'hand', index: handIndex };
    const boardIndex = state.board.findIndex((card) => !card);
    if (boardIndex !== -1) return { group: 'board', index: boardIndex };
    return null;
  }

  function renderSlots() {
    ['hand', 'board'].forEach((group) => {
      const cards = state[group];
      helper.querySelector(`[data-helper-count="${group}"]`).textContent = `${cards.filter(Boolean).length}/${cards.length}`;
      helper.querySelectorAll(`[data-helper-slots="${group}"] .helper-slot`).forEach((slot, index) => {
        const card = cards[index];
        slot.classList.toggle('has-card', Boolean(card));
        slot.replaceChildren();

        if (card) {
          slot.appendChild(createCardImage(card));
          slot.setAttribute('aria-label', `Изменить карту: ${rankNames[card.rank] || card.rank} ${suitDataByCode[card.suit].name}`);
        } else {
          const plus = document.createElement('span');
          plus.textContent = '+';
          slot.appendChild(plus);
          slot.setAttribute('aria-label', group === 'hand' ? 'Выбрать личную карту' : 'Выбрать карту на столе');
        }
      });
    });
  }

  function getPotentialCategories(cards, boardCount, current) {
    if (boardCount < 3 || boardCount >= 5) return [];

    const futureCards = 5 - boardCount;
    const usedKeys = new Set(cards.map((card) => card.key));
    const available = deck.filter((card) => !usedKeys.has(card.key));
    const found = new Set();

    forEachCombination(available, futureCards, 0, [], (draw) => {
      const outcome = evaluateCards([...cards, ...draw]);
      if (outcome.id > current.id) found.add(outcome.id);
      return found.size === strongestFirst.length - current.id - 1;
    });

    return strongestFirst
      .filter((id) => id > current.id && found.has(id))
      .map((id) => combinationsById[id]);
  }

  function renderResult() {
    const cards = getSelectedCards();
    emptyResult.hidden = cards.length > 0;
    result.hidden = cards.length === 0;
    if (!cards.length) return;

    const best = evaluateCards(cards);
    const boardCount = state.board.filter(Boolean).length;
    const possible = getPotentialCategories(cards, boardCount, best);

    bestName.textContent = best.name;
    bestDescription.textContent = best.description;
    bestCards.replaceChildren(...best.cards.map((card) => createCardImage(card)));
    potential.hidden = possible.length === 0;
    potentialList.replaceChildren(...possible.map((combination) => {
      const item = document.createElement('li');
      item.innerHTML = `<strong>${combination.name}</strong><span>${combination.description}</span>`;
      return item;
    }));

    if (boardCount < 3) {
      resultNote.textContent = 'Добавь минимум 3 карты на стол, чтобы увидеть возможные улучшения.';
    } else if (boardCount < 5) {
      resultNote.textContent = 'Расчёт учитывает оставшиеся карты на столе.';
    } else {
      resultNote.textContent = 'Все карты на столе открыты — это итоговая комбинация.';
    }
  }

  function render() {
    renderSlots();
    renderResult();
    updatePicker();
  }

  helper.querySelectorAll('[data-helper-slot]').forEach((slot) => {
    slot.addEventListener('click', () => {
      const [group, index] = slot.dataset.helperSlot.split('-');
      openPicker(group, Number(index));
    });
  });

  helper.querySelectorAll('[data-helper-suit]').forEach((button) => {
    button.addEventListener('click', () => {
      pickerSuit = button.dataset.helperSuit;
      updatePicker();
    });
  });

  helper.querySelectorAll('[data-helper-rank]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!activeSlot) return;
      const card = makeHelperCard(button.dataset.helperRank, pickerSuit);
      const usedKeys = getUsedKeys(state[activeSlot.group][activeSlot.index]?.key);
      if (usedKeys.has(card.key)) return;

      state[activeSlot.group][activeSlot.index] = card;
      render();

      const nextSlot = getNextEmptySlot();
      if (nextSlot) openPicker(nextSlot.group, nextSlot.index);
      else closePicker();
    });
  });

  pickerRemove.addEventListener('click', () => {
    if (!activeSlot) return;
    state[activeSlot.group][activeSlot.index] = null;
    closePicker();
    render();
  });

  pickerClose.addEventListener('click', closePicker);
  pickerBackdrop.addEventListener('click', closePicker);
  clearButton.addEventListener('click', () => {
    state.hand.fill(null);
    state.board.fill(null);
    closePicker();
    render();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !picker.hidden) closePicker();
  });

  render();
}

function showSection(sectionId) {
  panels.forEach((panel) => {
    const isCurrent = panel.id === sectionId;
    panel.hidden = !isCurrent;
    panel.classList.toggle('is-visible', isCurrent);
  });

  document.querySelectorAll('.nav-link').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.section === sectionId);
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

navButtons.forEach((button) => {
  button.addEventListener('click', () => showSection(button.dataset.section));
});

initCombinationHelper();
