/**
 * Calculate total hours between start and end time
 * @param {Date} startTime - Start time
 * @param {Date} endTime - End time
 * @returns {number} Total hours (decimal)
 */
export const calculateHours = (startTime, endTime) => {
  const start = new Date(startTime);
  const end = new Date(endTime);

  let diffMs = end - start;

  // Handle overnight shifts
  if (diffMs < 0) {
    diffMs += 24 * 60 * 60 * 1000; // Add 24 hours
  }

  const hours = diffMs / (1000 * 60 * 60);
  return Math.round(hours * 100) / 100; // Round to 2 decimal places
};

/**
 * Calculate earnings
 * @param {number} hours - Total hours worked
 * @param {number} hourlyRate - Hourly rate in CAD
 * @returns {number} Total earnings in CAD
 */
export const calculateEarnings = (hours, hourlyRate) => {
  return Math.round(hours * hourlyRate * 100) / 100;
};

/**
 * Convert CAD to PHP
 * @param {number} usd - Amount in CAD
 * @param {number} rate - Conversion rate (default 43)
 * @returns {number} Amount in PHP
 */
export const convertToPhp = (usd, rate = 43) => {
  return Math.round(usd * rate * 100) / 100;
};

/**
 * Format currency
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency symbol (default 'C$')
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (amount, currency = "C$") => {
  return `${currency}${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

/**
 * Calculate weekly earnings from shifts
 * @param {Array} shifts - Array of shifts
 * @returns {object} Weekly summary
 */
export const calculateWeeklySummary = (shifts) => {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const weeklyShifts = shifts.filter((shift) => {
    const shiftDate = new Date(shift.date);
    return shiftDate >= startOfWeek;
  });

  return calculateSummary(weeklyShifts);
};

/**
 * Calculate monthly earnings from shifts
 * @param {Array} shifts - Array of shifts
 * @returns {object} Monthly summary
 */
export const calculateMonthlySummary = (shifts) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const monthlyShifts = shifts.filter((shift) => {
    const shiftDate = new Date(shift.date);
    return shiftDate >= startOfMonth;
  });

  return calculateSummary(monthlyShifts);
};

/**
 * Calculate summary for given shifts
 * @param {Array} shifts - Array of shifts
 * @returns {object} Summary object
 */
const calculateSummary = (shifts) => {
  let totalHours = 0;
  let totalEarningsUSD = 0;
  let totalEarningsPHP = 0;

  shifts.forEach((shift) => {
    totalHours += shift.totalHours || 0;
    totalEarningsUSD += shift.earningsUSD || 0;
    totalEarningsPHP += shift.earningsPHP || 0;
  });

  return {
    shiftCount: shifts.length,
    totalHours: Math.round(totalHours * 100) / 100,
    totalEarningsUSD: Math.round(totalEarningsUSD * 100) / 100,
    totalEarningsPHP: Math.round(totalEarningsPHP * 100) / 100,
  };
};
