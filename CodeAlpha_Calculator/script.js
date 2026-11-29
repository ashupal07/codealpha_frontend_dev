const expressionEl = document.getElementById('expression');
const previewEl = document.getElementById('preview');
const keys = document.querySelectorAll('.key');

let currentExpr = '';
const OPERATORS = new Set(['+', '-', '*', '/', '%']);

function formatDisplay(expr) {
  if (!expr) return '0';
  return expr
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/-/g, '−');
}

function evaluateExpression(expr) {
  if (!expr) return null;
  let cleaned = expr;
  while (cleaned.length && OPERATORS.has(cleaned.slice(-1))) {
    cleaned = cleaned.slice(0, -1);
  }
  if (!cleaned) return null;

  // Tokenize numbers and operators safely without eval()
  const tokens = cleaned.match(/(\d+\.?\d*|\.\d+|[+\-*/%])/g);
  if (!tokens) return null;

  // Handle leading minus sign
  const normalized = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] === '-' && (i === 0 || OPERATORS.has(tokens[i - 1]))) {
      if (i + 1 < tokens.length && !OPERATORS.has(tokens[i + 1])) {
        normalized.push(String(-parseFloat(tokens[i + 1])));
        i++;
        continue;
      }
    }
    normalized.push(tokens[i]);
  }

  // First pass: *, /, %
  const highPrec = [];
  let i = 0;
  while (i < normalized.length) {
    const token = normalized[i];
    if (token === '*' || token === '/' || token === '%') {
      const left = parseFloat(highPrec.pop());
      const right = parseFloat(normalized[i + 1]);
      if (Number.isNaN(left) || Number.isNaN(right)) return null;
      if ((token === '/' || token === '%') && right === 0) return 'Error';
      const val = token === '*' ? left * right : token === '/' ? left / right : left % right;
      highPrec.push(val);
      i += 2;
    } else {
      highPrec.push(token);
      i++;
    }
  }

  // Second pass: +, -
  let result = parseFloat(highPrec[0]);
  if (Number.isNaN(result)) return null;
  for (let j = 1; j < highPrec.length; j += 2) {
    const op = highPrec[j];
    const right = parseFloat(highPrec[j + 1]);
    if (Number.isNaN(right)) return null;
    result = op === '+' ? result + right : result - right;
  }

  return Number.isFinite(result) ? parseFloat(result.toPrecision(12)).toString() : 'Error';
}

function updateDisplay() {
  expressionEl.textContent = formatDisplay(currentExpr);
  const live = evaluateExpression(currentExpr);
  if (live !== null && currentExpr && /[+\-*/%]/.test(currentExpr)) {
    previewEl.textContent = `= ${live}`;
  } else {
    previewEl.textContent = '';
  }
}

function appendValue(val) {
  if (OPERATORS.has(val)) {
    if (!currentExpr && val !== '-') return;
    if (OPERATORS.has(currentExpr.slice(-1))) {
      currentExpr = currentExpr.slice(0, -1) + val;
      updateDisplay();
      return;
    }
  }

  if (val === '.') {
    const parts = currentExpr.split(/[+\-*/%]/);
    if (parts[parts.length - 1].includes('.')) return;
    if (!parts[parts.length - 1]) currentExpr += '0';
  }

  currentExpr += val;
  updateDisplay();
}

function clearAll() {
  currentExpr = '';
  updateDisplay();
}

function deleteLast() {
  currentExpr = currentExpr.slice(0, -1);
  updateDisplay();
}

function commitEquals() {
  const result = evaluateExpression(currentExpr);
  if (result === null) return;
  if (result === 'Error') {
    expressionEl.textContent = 'Error';
    previewEl.textContent = '';
    currentExpr = '';
    return;
  }
  currentExpr = result;
  expressionEl.textContent = formatDisplay(currentExpr);
  previewEl.textContent = '';
}

keys.forEach((key) => {
  key.addEventListener('click', () => {
    const { action, value } = key.dataset;
    if (action === 'clear') clearAll();
    else if (action === 'delete') deleteLast();
    else if (action === 'equals') commitEquals();
    else if (value) appendValue(value);
  });
});

document.addEventListener('keydown', (e) => {
  if (/^[0-9.]$/.test(e.key) || OPERATORS.has(e.key)) {
    e.preventDefault();
    appendValue(e.key);
  } else if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    commitEquals();
  } else if (e.key === 'Backspace') {
    e.preventDefault();
    deleteLast();
  } else if (e.key === 'Escape') {
    e.preventDefault();
    clearAll();
  }
});

updateDisplay();
