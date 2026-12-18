'use strict';

function setupCalculator(win) {
  const content = win.querySelector('.window-content');
  const rows = [
    [['MC', 'mc'], ['MR', 'mr'], ['MS', 'ms'], ['M+', 'm+'], ['←', 'back'], ['CE', 'ce'], ['C', 'clear']],
    [['7', '7'], ['8', '8'], ['9', '9'], ['/', '/'], ['√', 'sqrt']],
    [['4', '4'], ['5', '5'], ['6', '6'], ['*', '*'], ['%', '%']],
    [['1', '1'], ['2', '2'], ['3', '3'], ['-', '-'], ['1/x', 'reciprocal']],
    [['0', '0'], ['+/-', 'sign'], [',', '.'], ['+', '+'], ['=', '=']]
  ];
  content.innerHTML = '<div class="calculator-menu">Modifica　 Visualizza　 ?</div><div class="calculator-display"><span class="calculator-memory" aria-label="Memoria"></span><output aria-live="polite">0</output></div><div class="calculator-keys"></div>';
  const display = content.querySelector('output');
  const memoryIndicator = content.querySelector('.calculator-memory');
  const keys = content.querySelector('.calculator-keys');
  rows.forEach((row, index) => {
    const group = document.createElement('div');
    group.className = index === 0 ? 'calculator-row calculator-commands' : 'calculator-row';
    row.forEach(([label, action]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.dataset.calc = action;
      if (/^\d$/.test(action) || action === '.') button.classList.add('calculator-digit');
      group.append(button);
    });
    keys.append(group);
  });

  let value = '0', stored = null, operator = null, memory = 0, hasMemory = false, fresh = true, error = false;
  const render = () => {
    display.textContent = error ? 'Errore' : value.replace('.', ',');
    memoryIndicator.textContent = hasMemory ? 'M' : '';
  };
  const setNumber = n => {
    if (!Number.isFinite(n)) { error = true; value = '0'; return; }
    value = String(Number(n.toPrecision(12)));
    error = false;
  };
  const calculate = (a, b, op) => {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return b === 0 ? NaN : a / b;
      default: return b;
    }
  };
  function press(action) {
    if (error && !['clear', 'ce', 'mc', 'mr'].includes(action)) return;
    if (/^\d$/.test(action)) {
      value = fresh || value === '0' ? action : value + action;
      fresh = false;
    } else if (action === '.') {
      if (fresh) value = '0';
      if (!value.includes('.') && !value.includes('e')) value += '.';
      fresh = false;
    } else if (action === 'clear') {
      value = '0'; stored = null; operator = null; fresh = true; error = false;
    } else if (action === 'ce') {
      value = '0'; fresh = false; error = false;
    } else if (action === 'back') {
      if (!fresh) value = value.length > 1 ? value.slice(0, -1) : '0';
      if (value === '-') value = '0';
    } else if (action === 'sign') {
      setNumber(-Number(value)); fresh = false;
    } else if (action === 'sqrt') {
      setNumber(Math.sqrt(Number(value))); fresh = false;
    } else if (action === 'reciprocal') {
      setNumber(Number(value) === 0 ? NaN : 1 / Number(value)); fresh = false;
    } else if (action === '%') {
      setNumber(operator && stored !== null && ['+', '-'].includes(operator) ? stored * Number(value) / 100 : Number(value) / 100); fresh = false;
    } else if (action === 'mc') {
      memory = 0; hasMemory = false;
    } else if (action === 'mr') {
      setNumber(memory); fresh = false;
    } else if (action === 'ms' || action === 'm+') {
      memory = action === 'ms' ? Number(value) : memory + Number(value);
      hasMemory = true;
    } else if (['+', '-', '*', '/', '='].includes(action)) {
      if (operator && stored !== null && !fresh) {
        setNumber(calculate(stored, Number(value), operator));
      }
      if (error) { stored = null; operator = null; }
      else { stored = action === '=' ? null : Number(value); operator = action === '=' ? null : action; }
      fresh = true;
    }
    render();
  }
  keys.addEventListener('click', event => {
    const button = event.target.closest('button[data-calc]');
    if (button) press(button.dataset.calc);
  });
  win.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const map = { Enter: '=', '=': '=', Escape: 'clear', Delete: 'ce', Backspace: 'back', ',': '.', '.': '.' };
    const action = map[event.key] || (/^[0-9+\-*/%]$/.test(event.key) ? event.key : null);
    if (action) { event.preventDefault(); press(action); }
  });
  render();
}
