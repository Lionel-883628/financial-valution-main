// Exchange Rates Service - Fetches real exchange rates
// Using free APIs: exchangerate-api.com, fixer.io, or currencyapi.net

/**
 * Fetch real exchange rates from API
 * Falls back to realistic rates if API fails
 */
export const fetchRealExchangeRates = async (baseCurrency = 'USD') => {
  try {
    // Try to fetch from exchangerate-api.com (free tier)
    // Note: In production, you'd use your own API key
    const apiUrl = `https://api.exchangerate-api.com/v4/latest/${baseCurrency}`;
    
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      signal: AbortSignal.timeout(5000) // 5 second timeout
    });

    if (response.ok) {
      const data = await response.json();
      return data.rates || {};
    }
  } catch (error) {
    console.warn('Exchange rate API failed, using fallback rates:', error.message);
  }

  // Fallback to realistic current rates (as of late 2024)
  return getFallbackRates(baseCurrency);
};

/**
 * Get fallback exchange rates (realistic current rates)
 */
export const getFallbackRates = (baseCurrency = 'USD') => {
  // Base rates (as of late 2024)
  const baseRates = {
    USD: 1.0,
    EUR: 0.92,  // 1 USD = 0.92 EUR (approx)
    GBP: 0.79,  // 1 USD = 0.79 GBP
    ZWL: 830.50, // 1 USD = 830.50 ZWL (Zimbabwe Dollar - official rate)
    BWP: 13.50, // 1 USD = 13.50 BWP (Botswana Pula)
    KES: 147.00, // 1 USD = 147.00 KES (Kenyan Shilling)
    ZAR: 18.50, // 1 USD = 18.50 ZAR (South African Rand)
    CNY: 7.25,  // 1 USD = 7.25 CNY (Chinese Yuan)
    NGN: 1500.00, // 1 USD = 1500.00 NGN (Nigerian Naira)
    GHS: 12.30, // 1 USD = 12.30 GHS (Ghanaian Cedi)
    TZS: 2380.00, // 1 USD = 2380.00 TZS (Tanzanian Shilling)
    UGX: 3700.00, // 1 USD = 3700.00 UGX (Ugandan Shilling)
    ZMW: 25.00  // 1 USD = 25.00 ZMW (Zambian Kwacha)
  };

  if (baseCurrency === 'USD') {
    return baseRates;
  }

  // Convert to other base currencies
  const usdRate = baseRates[baseCurrency] || 1;
  const convertedRates = {};
  
  Object.keys(baseRates).forEach(currency => {
    if (currency === baseCurrency) {
      convertedRates[currency] = 1.0;
    } else {
      // Convert: targetRate = (USD/target) / (USD/base)
      convertedRates[currency] = baseRates[currency] / usdRate;
    }
  });

  return convertedRates;
};

/**
 * Get currency pairs for display
 */
export const getCurrencyPairs = (baseCurrency, rates, previousRates = null) => {
  const pairs = [];
  const baseRate = rates[baseCurrency] || 1;

  // Major pairs to display
  const currencies = ['USD', 'EUR', 'GBP', 'ZWL', 'BWP', 'KES', 'ZAR', 'CNY', 'NGN'];

  currencies.forEach(currency => {
    if (currency === baseCurrency) return;

    const rate = rates[currency] || 0;
    const pair = `${currency}/${baseCurrency}`;
    
    // Calculate change if previous rates available
    let change = 0;
    let changePercent = 0;
    
    if (previousRates && previousRates[currency]) {
      const prevRate = previousRates[currency];
      // Calculate absolute change
      change = rate - prevRate;
      // Calculate percentage change
      changePercent = prevRate > 0 ? (change / prevRate) * 100 : 0;
      
      // Ensure change is properly signed
      if (Math.abs(change) < 0.0001) {
        change = 0; // Round very small changes to zero
      }
    } else {
      // Simulate small random change for realism (only on first load)
      const randomChange = (Math.random() - 0.5) * 0.01; // ±0.5% max
      change = rate * randomChange;
      changePercent = randomChange * 100;
      
      // Round to reasonable precision
      if (Math.abs(change) < 0.01) {
        change = Math.round(change * 100) / 100;
      }
    }

    pairs.push({
      pair,
      rate: rate,
      change: change,
      changePercent: changePercent
    });
  });

  return pairs;
};

/**
 * Update rates with small random variations (simulate real-time updates)
 */
export const updateRatesWithVariation = (rates, volatility = 0.005) => {
  const updated = { ...rates };
  
  Object.keys(updated).forEach(currency => {
    if (currency === 'USD') return; // USD is always 1.0
    
    const variation = (Math.random() - 0.5) * volatility * 2; // ±volatility%
    updated[currency] = Math.max(0.0001, updated[currency] * (1 + variation));
  });

  return updated;
};

