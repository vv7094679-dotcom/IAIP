class Calculator {
    constructor(previousOperandElement, currentOperandElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
    }

    delete() {
        if (this.currentOperand === 'Error') {
            this.clear();
            return;
        }
        if (this.currentOperand === '0') return;
        
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
        if (this.currentOperand === '' || this.currentOperand === '-') {
            this.currentOperand = '0';
        }
    }

    appendNumber(number) {
        if (this.currentOperand === 'Error') this.clear();
        
        if (number === '.' && this.currentOperand.includes('.')) return;
        
        if (this.shouldResetScreen) {
            this.currentOperand = number === '.' ? '0.' : number.toString();
            this.shouldResetScreen = false;
            return;
        }

        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === 'Error') return;
        if (this.currentOperand === '0' && this.previousOperand === '') {
            if (operation === '-') {
                this.currentOperand = '-';
                return;
            } else if (this.currentOperand === '0') {
               // Normal zero starts
            }
        }
        
        if (this.currentOperand === '-') return;

        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '×':
                computation = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    this.currentOperand = 'Error';
                    this.operation = undefined;
                    this.previousOperand = '';
                    this.shouldResetScreen = true;
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }

        // Handle floating point precision issues
        computation = Math.round(computation * 10000000000) / 10000000000;
        
        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
    }

    getDisplayNumber(number) {
        if (number === 'Error' || number === '-') return number;
        
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }
        
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay || '0';
        }
    }

    updateDisplay() {
        if (this.currentOperand === 'Error') {
            this.currentOperandElement.innerText = 'Error';
            this.previousOperandElement.innerText = '';
            return;
        }

        if (this.currentOperand === '-') {
            this.currentOperandElement.innerText = '-';
        } else {
            this.currentOperandElement.innerText = this.getDisplayNumber(this.currentOperand);
        }
        
        if (this.operation != null) {
            this.previousOperandElement.innerText = 
                `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandElement.innerText = '';
        }
    }
}

// Initialization and Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    const numberButtons = document.querySelectorAll('.btn-number');
    const operationButtons = document.querySelectorAll('.btn-operator');
    const equalsButton = document.getElementById('equals-btn');
    const deleteButton = document.getElementById('del-btn');
    const allClearButton = document.getElementById('ac-btn');
    const previousOperandElement = document.getElementById('previous-operand');
    const currentOperandElement = document.getElementById('current-operand');

    const calculator = new Calculator(previousOperandElement, currentOperandElement);

    // Add click animation
    const allButtons = document.querySelectorAll('.btn');
    allButtons.forEach(button => {
        button.addEventListener('click', function() {
            this.classList.remove('clicked');
            void this.offsetWidth; // trigger reflow
            this.classList.add('clicked');
        });
    });

    numberButtons.forEach(button => {
        button.addEventListener('click', () => {
            calculator.appendNumber(button.dataset.number);
            calculator.updateDisplay();
        });
    });

    operationButtons.forEach(button => {
        button.addEventListener('click', () => {
            calculator.chooseOperation(button.dataset.operation);
            calculator.updateDisplay();
        });
    });

    equalsButton.addEventListener('click', button => {
        calculator.compute();
        calculator.updateDisplay();
    });

    allClearButton.addEventListener('click', button => {
        calculator.clear();
        calculator.updateDisplay();
    });

    deleteButton.addEventListener('click', button => {
        calculator.delete();
        calculator.updateDisplay();
    });

    // Keyboard support
    document.addEventListener('keydown', e => {
        if (e.key >= '0' && e.key <= '9' || e.key === '.') {
            const btn = Array.from(numberButtons).find(b => b.dataset.number === e.key);
            if (btn) btn.classList.add('active');
            calculator.appendNumber(e.key);
            calculator.updateDisplay();
        }
        if (e.key === '=' || e.key === 'Enter') {
            e.preventDefault();
            equalsButton.classList.add('active');
            calculator.compute();
            calculator.updateDisplay();
        }
        if (e.key === 'Backspace') {
            deleteButton.classList.add('active');
            calculator.delete();
            calculator.updateDisplay();
        }
        if (e.key === 'Escape') {
            allClearButton.classList.add('active');
            calculator.clear();
            calculator.updateDisplay();
        }
        if (e.key === '+' || e.key === '-') {
            const btn = Array.from(operationButtons).find(b => b.dataset.operation === e.key);
            if (btn) btn.classList.add('active');
            calculator.chooseOperation(e.key);
            calculator.updateDisplay();
        }
        if (e.key === '*' || e.key === '/') {
            e.preventDefault();
            const op = e.key === '*' ? '×' : '÷';
            const btn = Array.from(operationButtons).find(b => b.dataset.operation === op);
            if (btn) btn.classList.add('active');
            calculator.chooseOperation(op);
            calculator.updateDisplay();
        }

        // Simulate click for keyboard interactions
        setTimeout(() => {
            allButtons.forEach(btn => btn.classList.remove('active'));
            // Since we use hover and active states natively, just removing a custom class if we wanted to style it.
            // But we can trigger the animation
            if (['0','1','2','3','4','5','6','7','8','9','.'].includes(e.key)) {
                const btn = Array.from(numberButtons).find(b => b.dataset.number === e.key);
                if(btn) { btn.classList.remove('clicked'); void btn.offsetWidth; btn.classList.add('clicked'); }
            }
        }, 100);
    });
});
