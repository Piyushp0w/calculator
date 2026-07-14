const mainDisplay = document.getElementById('main-display');
const expressionDisplay = document.getElementById('expression-display');
const historyDisplay = document.getElementById('history-display');
const themeCheckbox = document.getElementById('theme-checkbox');
const themeLabel = document.getElementById('theme-label');

// Audio reference
const easterEggAudio = new Audio('xyz.mp3'); 

let currentInput = '0';
let previousInput = '';
let currentOperator = null;
let shouldResetDisplay = false;
let isEasterEggActive = false; // Flag to handle string displays safely

document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', () => {
        const val = button.getAttribute('data-val');
        const type = button.getAttribute('data-type');

        if (type === 'clear') resetCalculator();
        else if (type === 'delete') deleteDigit();
        else if (type === 'equal') evaluateCalculation();
        else if (val === '.') appendDecimal();
        else if (['+', '-', '*', '/', '%'].includes(val)) handleOperator(val);
        else appendNumber(val);
        
        animateButton(button);
    });
});

function appendNumber(num) {
    // If the calculator is currently showing the Easter egg text or error, clean it instantly on keypress
    if (currentInput === '0' || shouldResetDisplay || isEasterEggActive) {
        currentInput = num;
        shouldResetDisplay = false;
        isEasterEggActive = false;
    } else {
        if (currentInput.length < 14) { 
            currentInput += num;
        }
    }
    updateDisplay();
}

function appendDecimal() {
    if (isEasterEggActive) {
        currentInput = '0.';
        isEasterEggActive = false;
        shouldResetDisplay = false;
        updateDisplay();
        return;
    }
    if (shouldResetDisplay) {
        currentInput = '0.';
        shouldResetDisplay = false;
        updateDisplay();
        return;
    }
    if (!currentInput.includes('.')) {
        currentInput += '.';
        updateDisplay();
    }
}

function handleOperator(op) {
    if (isEasterEggActive) isEasterEggActive = false;
    
    if (currentOperator && !shouldResetDisplay) {
        evaluateCalculation();
    }
    previousInput = currentInput;
    currentOperator = op;
    shouldResetDisplay = true;
    expressionDisplay.innerText = `${previousInput} ${getOpSymbol(op)}`;
}

function evaluateCalculation() {
    if (!currentOperator || shouldResetDisplay || isEasterEggActive) return;

    const op1 = parseFloat(previousInput);
    const op2 = parseFloat(currentInput);
    let result = 0;

    // --- CRITICAL EASTER EGG RULE ---
    if (op1 === 2 && op2 === 2 && currentOperator === '+') {
        currentInput = "itna bhe nhi aata kya";
        mainDisplay.innerText = currentInput;
        historyDisplay.innerText = "2 + 2 = 😂";
        expressionDisplay.innerText = '';
        
        // Audio Engine execution
        easterEggAudio.currentTime = 0;
        easterEggAudio.play().catch(err => console.log("Audio waiting for explicit user interaction: ", err));

        previousInput = '';
        currentOperator = null;
        isEasterEggActive = true; 
        shouldResetDisplay = true;
        return;
    }

    switch (currentOperator) {
        case '+': result = op1 + op2; break;
        case '-': result = op1 - op2; break;
        case '*': result = op1 * op2; break;
        case '/': 
            if (op2 === 0) {
                mainDisplay.innerText = "Error";
                resetCalculatorState();
                isEasterEggActive = true;
                return;
            }
            result = op1 / op2; 
            break;
        case '%': result = (op1 / 100) * op2; break;
        default: return;
    }

    // Precise Float Management
    result = Math.round(result * 1e9) / 1e9;

    historyDisplay.innerText = `${previousInput} ${getOpSymbol(currentOperator)} ${currentInput} =`;
    currentInput = result.toString();
    currentOperator = null;
    shouldResetDisplay = true;
    expressionDisplay.innerText = '';
    updateDisplay();
}

function deleteDigit() {
    if (shouldResetDisplay || isEasterEggActive) {
        resetCalculator();
        return;
    }
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateDisplay();
}

function resetCalculator() {
    resetCalculatorState();
    historyDisplay.innerText = 'No history yet';
    updateDisplay();
}

function resetCalculatorState() {
    currentInput = '0';
    previousInput = '';
    currentOperator = null;
    shouldResetDisplay = false;
    isEasterEggActive = false;
    expressionDisplay.innerText = '';
}

function updateDisplay() {
    mainDisplay.innerText = currentInput;
}

function getOpSymbol(op) {
    if (op === '*') return '×';
    if (op === '/') return '÷';
    return op;
}

function animateButton(btn) {
    btn.style.transform = 'scale(0.95)';
    setTimeout(() => {
        btn.style.transform = '';
    }, 100);
}

themeCheckbox.addEventListener('change', () => {
    if (themeCheckbox.checked) {
        document.body.className = 'cyberpunk-theme';
        themeLabel.innerText = "Dark Mode";
    } else {
        document.body.className = 'dark-theme';
        themeLabel.innerText = "Cyberpunk Mode";
    }
});