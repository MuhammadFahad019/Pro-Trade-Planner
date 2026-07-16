// ==========================================
// 1. THEME TOGGLE LOGIC
// ==========================================
const themeToggleBtn = document.getElementById('theme-toggle');
themeToggleBtn.addEventListener('click', function() {
    document.body.classList.toggle('light-mode');
    themeToggleBtn.textContent = document.body.classList.contains('light-mode') ? '🌙 Dark Mode' : '☀️ Light Mode';
});

// ==========================================
// 2. TAB SWITCHING LOGIC (State Management)
// ==========================================
const marketBtns = document.querySelectorAll('.market-btn');
const marketForms = document.querySelectorAll('.market-form');
let activeMarket = 'crypto-stock'; // Default market

marketBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        marketBtns.forEach(b => b.classList.remove('active'));
        marketForms.forEach(f => f.classList.remove('is-active'));
        
        this.classList.add('active');
        activeMarket = this.getAttribute('data-market');
        document.getElementById(activeMarket + '-form').classList.add('is-active');
        
        calculateTradeParams();
    });
});

// ==========================================
// 3. CORE CALCULATION LOGIC (Real-Time)
// ==========================================
const accBalanceInput = document.getElementById('acc-balance');
const riskPercentInput = document.getElementById('risk-percent');
const riskAmountDisplay = document.getElementById('risk-amount-display');
const positionSizeDisplay = document.getElementById('position-size');
const slDistanceDisplay = document.getElementById('sl-distance');
const tradeStatusBadge = document.getElementById('trade-status');
const currencySelector = document.getElementById('currency-selector'); // Naya Selector

// Crypto Inputs
const cryptoEntry = document.getElementById('crypto-entry');
const cryptoSl = document.getElementById('crypto-sl');

// Forex/Gold Inputs
const forexEntry = document.getElementById('forex-entry');
const forexSl = document.getElementById('forex-sl');

function calculateTradeParams() {
    const balance = parseFloat(accBalanceInput.value);
    const risk = parseFloat(riskPercentInput.value);
    
    // Dropdown se currency symbol lena ($ ya Rs.)
    const currencySym = currencySelector.value;

    if (isNaN(balance) || isNaN(risk) || balance <= 0 || risk <= 0) {
        resetOutputs();
        return;
    }

    // Step A: Calculate Risk Amount (Dynamic Symbol)
    const riskAmount = (balance * risk) / 100;
    riskAmountDisplay.textContent = `${currencySym}${riskAmount.toFixed(2)}`;

    if (risk > 5) {
        tradeStatusBadge.textContent = "High Risk Warning! ⚠️";
        tradeStatusBadge.className = "status-badge danger";
    } else {
        tradeStatusBadge.textContent = "Trade Parameters Safe ✅";
        tradeStatusBadge.className = "status-badge safe";
    }

    // Step B: Calculate based on Active Market Tab
    if (activeMarket === 'crypto-stock') {
        const entry = parseFloat(cryptoEntry.value);
        const sl = parseFloat(cryptoSl.value);

        if (!isNaN(entry) && !isNaN(sl) && entry !== sl) {
            const slDistance = Math.abs(entry - sl);
            const positionSize = riskAmount / slDistance;
            
            // Dynamic Symbol here
            slDistanceDisplay.textContent = `${currencySym}${slDistance.toFixed(2)} / unit`;
            positionSizeDisplay.textContent = `${positionSize.toFixed(4)} Units`;
        } else {
            resetMarketOutputs();
        }

    } else if (activeMarket === 'forex-gold') {
        const entry = parseFloat(forexEntry.value);
        const sl = parseFloat(forexSl.value);

        if (!isNaN(entry) && !isNaN(sl) && entry !== sl) {
            const priceDifference = Math.abs(entry - sl);
            const pips = priceDifference * 10; 
            const pipValueForStandardLot = 10; 
            const lotSize = riskAmount / (pips * pipValueForStandardLot);

            slDistanceDisplay.textContent = `${pips.toFixed(1)} Pips`;
            positionSizeDisplay.textContent = `${lotSize.toFixed(2)} Lots`;
        } else {
            resetMarketOutputs();
        }
    }
}

function resetOutputs() {
    // Reset par bhi theek currency dikhaye
    const currencySym = currencySelector ? currencySelector.value : "$";
    riskAmountDisplay.textContent = `${currencySym}0.00`;
    resetMarketOutputs();
    tradeStatusBadge.textContent = "Awaiting Input...";
    tradeStatusBadge.className = "status-badge neutral";
}

function resetMarketOutputs() {
    positionSizeDisplay.textContent = "0.00 Units";
    slDistanceDisplay.textContent = "0.00";
}

// 4. Attach Event Listeners to ALL inputs
const allInputs = document.querySelectorAll('.js-calc-input');
allInputs.forEach(input => {
    input.addEventListener('input', calculateTradeParams);
});