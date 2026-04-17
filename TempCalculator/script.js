document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('temp-form');
    const inputField = document.getElementById('temp-input');
    const fromUnitSelect = document.getElementById('from-unit');
    const toUnitSelect = document.getElementById('to-unit');
    const swapBtn = document.getElementById('swap-btn');
    const resultArea = document.getElementById('result-area');
    const originalDisplay = document.getElementById('original-display');
    const convertedDisplay = document.getElementById('converted-display');

    // Make sure we never select the exact same units initially
    function maintainDifferentUnits() {
        if (fromUnitSelect.value === toUnitSelect.value) {
            const options = Array.from(toUnitSelect.options);
            const otherOption = options.find(opt => opt.value !== fromUnitSelect.value);
            if (otherOption) toUnitSelect.value = otherOption.value;
        }
    }

    fromUnitSelect.addEventListener('change', maintainDifferentUnits);
    toUnitSelect.addEventListener('change', maintainDifferentUnits);

    swapBtn.addEventListener('click', () => {
        const temp = fromUnitSelect.value;
        fromUnitSelect.value = toUnitSelect.value;
        toUnitSelect.value = temp;

        if (inputField.value !== '') {
            calculateAndDisplay();
        }
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        calculateAndDisplay();
    });

    function calculateAndDisplay() {
        const inputValue = parseFloat(inputField.value);

        if (isNaN(inputValue)) {
            alert('Please enter a valid number for the temperature.');
            return;
        }

        const fromUnit = fromUnitSelect.value;
        const toUnit = toUnitSelect.value;
        
        // If same units, return just the value
        if (fromUnit === toUnit) {
            formatAndShowResult(inputValue, fromUnit, inputValue, toUnit);
            return;
        }

        let resultValue = 0;
        let tempInCelsius = 0;

        // 1. Convert any input to Celsius first
        switch(fromUnit) {
            case 'celsius':
                tempInCelsius = inputValue;
                break;
            case 'fahrenheit':
                tempInCelsius = (inputValue - 32) * 5/9;
                break;
            case 'kelvin':
                tempInCelsius = inputValue - 273.15;
                break;
        }

        // 2. Convert from Celsius to Target Unit
        switch(toUnit) {
            case 'celsius':
                resultValue = tempInCelsius;
                break;
            case 'fahrenheit':
                resultValue = (tempInCelsius * 9/5) + 32;
                break;
            case 'kelvin':
                resultValue = tempInCelsius + 273.15;
                break;
        }

        formatAndShowResult(inputValue, fromUnit, resultValue, toUnit);
    }

    function formatAndShowResult(originalVal, originalUnit, resultVal, resultUnit) {
        const unitSymbols = {
            celsius: '°C',
            fahrenheit: '°F',
            kelvin: 'K'
        };

        const fromSym = unitSymbols[originalUnit];
        const toSym = unitSymbols[resultUnit];

        originalDisplay.textContent = `${formatNumber(originalVal)} ${fromSym}`;
        convertedDisplay.textContent = `${formatNumber(resultVal)} ${toSym}`;

        // Animate out and in
        resultArea.classList.remove('hidden');
        resultArea.style.opacity = '0';
        resultArea.style.transform = 'translateY(10px)';
        
        setTimeout(() => {
            resultArea.style.position = 'relative';
            resultArea.style.visibility = 'visible';
            resultArea.style.opacity = '1';
            resultArea.style.transform = 'translateY(0)';
        }, 50);
    }

    function formatNumber(num) {
        // Round to 3 decimal places to deal with float precision issues
        return Math.round(num * 1000) / 1000;
    }
});
