// Calculadora simples (supports keyboard)
// Dezimal uses comma on UI but internal computation uses dot.
(() => {
  const mainDisplay = document.getElementById('mainDisplay');
  const subDisplay = document.getElementById('subDisplay');
  const buttons = document.querySelectorAll('.btn');

  let current = '0'; // string
  let previous = null; // number
  let operator = null;
  let justEvaluated = false;

  function updateDisplays(){
    mainDisplay.textContent = current.replace('.',',');
    subDisplay.textContent = previous !== null && operator ? `${previous} ${operator}` : '';
  }

  function inputDigit(d){
    if (justEvaluated){
      current = d;
      justEvaluated = false;
      updateDisplays();
      return;
    }
    if (current === '0') current = d;
    else current += d;
    updateDisplays();
  }

  function inputDecimal(){
    if (justEvaluated){ current = '0.'; justEvaluated=false; updateDisplays(); return; }
    if (!current.includes('.')) current += '.';
    updateDisplays();
  }

  function clearAll(){
    current = '0'; previous = null; operator = null; justEvaluated = false; updateDisplays();
  }

  function backspace(){
    if (justEvaluated){ clearAll(); return; }
    if (current.length === 1){ current = '0'; }
    else current = current.slice(0,-1);
    updateDisplays();
  }

  function toggleSign(){
    if (current === '0') return;
    if (current.startsWith('-')) current = current.slice(1);
    else current = '-' + current;
    updateDisplays();
  }

  function percent(){
    const num = parseFloat(current);
    current = String(num / 100);
    justEvaluated = true;
    updateDisplays();
  }

  function chooseOperator(op){
    if (operator && previous !== null && !justEvaluated){
      // compute pending
      compute();
    } else {
      previous = parseFloat(current);
    }
    operator = op;
    current = '0';
    justEvaluated = false;
    updateDisplays();
  }

  function compute(){
    if (operator === null || previous === null) return;
    const a = previous;
    const b = parseFloat(current);
    let res = 0;
    switch(operator){
      case '+': res = a + b; break;
      case '-': res = a - b; break;
      case '*': res = a * b; break;
      case '/': res = b === 0 ? NaN : a / b; break;
      default: return;
    }
    // fix float precision, keep up to 12 significant digits
    if (!Number.isFinite(res)) {
      current = 'Erro';
    } else {
      const rounded = Math.round((res + Number.EPSILON) * 1e12) / 1e12;
      current = String(rounded);
    }
    previous = null;
    operator = null;
    justEvaluated = true;
    updateDisplays();
  }

  // handle click events
  buttons.forEach(btn => {
    const action = btn.dataset.action;
    const val = btn.textContent.trim();
    btn.addEventListener('click', () => {
      if (action === 'digit') inputDigit(val);
      else if (action === 'decimal') inputDecimal();
      else if (action === 'clear') clearAll();
      else if (action === 'back') backspace();
      else if (action === 'plusminus') toggleSign();
      else if (action === 'percent') percent();
      else if (action === 'operator') chooseOperator(val);
      else if (action === 'equals') compute();
    });
  });

  // keyboard support
  window.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9'){ inputDigit(e.key); return; }
    if (e.key === ',' || e.key === '.') { inputDecimal(); return; }
    if (e.key === 'Enter' || e.key === '='){ compute(); return; }
    if (e.key === 'Backspace'){ backspace(); return; }
    if (e.key === 'Escape'){ clearAll(); return; }
    if (e.key === '%'){ percent(); return; }
    if (['+','-','*','/'].includes(e.key)){ chooseOperator(e.key); return; }
  });

  // init
  updateDisplays();
})();