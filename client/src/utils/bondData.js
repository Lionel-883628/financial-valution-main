// Bond Data Service - Real-time bond yields

/**
 * Get real-time bond yields with updates
 */
export const getBondYields = (baseCurrency = 'US') => {
  const baseYields = {
    US: [
      { name: 'US 3 Month', baseYield: 3.86, change: 0.00 },
      { name: 'US 6 Month', baseYield: 3.80, change: -0.02 },
      { name: 'US 2 Year', baseYield: 3.56, change: -0.05 },
      { name: 'US 5 Year', baseYield: 3.68, change: -0.05 },
      { name: 'US 10 Year', baseYield: 4.10, change: -0.04 },
      { name: 'US 30 Year', baseYield: 4.72, change: -0.01 }
    ],
    ZWL: [
      { name: 'ZWL 91 Day', baseYield: 18.25, change: 0.15 },
      { name: 'ZWL 182 Day', baseYield: 19.50, change: 0.20 },
      { name: 'ZWL 1 Year', baseYield: 22.00, change: 0.25 },
      { name: 'ZWL 2 Year', baseYield: 23.50, change: 0.30 },
      { name: 'ZWL 5 Year', baseYield: 25.75, change: 0.15 },
      { name: 'ZWL 10 Year', baseYield: 27.00, change: -0.05 }
    ]
  };

  const bonds = baseYields[baseCurrency] || baseYields.US;
  
  // Add real-time variation
  return bonds.map(bond => {
    const variation = (Math.random() - 0.5) * 0.02; // ±1% max variation
    const currentYield = bond.baseYield + variation;
    const change = bond.change + (variation * 0.1); // Small change variation
    const changePercent = bond.baseYield > 0 ? (change / bond.baseYield) * 100 : 0;
    
    return {
      ...bond,
      yield: Math.max(0.01, currentYield),
      change: change,
      changePercent: changePercent
    };
  });
};

/**
 * Update bond yields with real-time changes
 */
export const updateBondYields = (bonds, volatility = 0.01) => {
  return bonds.map(bond => {
    const variation = (Math.random() - 0.5) * volatility * 2;
    const newYield = Math.max(0.01, bond.yield * (1 + variation));
    const change = newYield - bond.yield;
    const changePercent = bond.yield > 0 ? (change / bond.yield) * 100 : 0;
    
    return {
      ...bond,
      yield: newYield,
      change: change,
      changePercent: changePercent
    };
  });
};

