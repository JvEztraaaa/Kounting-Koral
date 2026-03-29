/**
 * Round a value to 2 decimals for payroll-safe display math.
 * @param {number} value
 * @returns {number}
 */
const roundToTwo = (value) => {
  return Math.round(value * 100) / 100;
};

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
  return roundToTwo(hours);
};

/**
 * Convert break minutes into decimal hours.
 * @param {number} breakMinutes
 * @returns {number}
 */
export const convertBreakMinutesToHours = (breakMinutes = 0) => {
  const safeMinutes = Number.isFinite(breakMinutes) ? breakMinutes : 0;
  if (safeMinutes <= 0) {
    return 0;
  }

  return roundToTwo(safeMinutes / 60);
};

/**
 * Apply break-time deduction and clamp at 0.
 * @param {number} totalWorkHours
 * @param {number} breakMinutes
 * @returns {number}
 */
export const calculateAdjustedWorkHours = (
  totalWorkHours,
  breakMinutes = 0,
) => {
  const safeHours = Number.isFinite(totalWorkHours) ? totalWorkHours : 0;
  const breakHours = convertBreakMinutesToHours(breakMinutes);
  return roundToTwo(Math.max(0, safeHours - breakHours));
};

/**
 * Calculate earnings
 * @param {number} hours - Total hours worked
 * @param {number} hourlyRate - Hourly rate in CAD
 * @returns {number} Total earnings in CAD
 */
export const calculateEarnings = (hours, hourlyRate) => {
  return roundToTwo(hours * hourlyRate);
};

/**
 * Convert CAD to PHP
 * @param {number} usd - Amount in CAD
 * @param {number} rate - Conversion rate (default 43)
 * @returns {number} Amount in PHP
 */
export const convertToPhp = (usd, rate = 43) => {
  return roundToTwo(usd * rate);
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
  const weeklyShifts = filterShiftsFromDate(shifts, getStartOfCurrentWeek());

  return calculateSummary(weeklyShifts);
};

/**
 * Calculate monthly earnings from shifts
 * @param {Array} shifts - Array of shifts
 * @returns {object} Monthly summary
 */
export const calculateMonthlySummary = (shifts) => {
  const monthlyShifts = filterShiftsFromDate(shifts, getStartOfCurrentMonth());

  return calculateSummary(monthlyShifts);
};

/**
 * Start of current week (Monday-based).
 * @returns {Date}
 */
export const getStartOfCurrentWeek = () => {
  const now = new Date();
  const startOfWeek = new Date(now);
  const day = now.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  startOfWeek.setDate(now.getDate() + diffToMonday);
  startOfWeek.setHours(0, 0, 0, 0);
  return startOfWeek;
};

/**
 * Start of current month.
 * @returns {Date}
 */
export const getStartOfCurrentMonth = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
};

/**
 * Filter shifts where date is on/after a starting date.
 * @param {Array} shifts
 * @param {Date} startDate
 * @returns {Array}
 */
export const filterShiftsFromDate = (shifts, startDate) => {
  return shifts.filter((shift) => {
    const shiftDate = new Date(shift.date);
    return shiftDate >= startDate;
  });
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
    totalHours: roundToTwo(totalHours),
    totalEarningsUSD: roundToTwo(totalEarningsUSD),
    totalEarningsPHP: roundToTwo(totalEarningsPHP),
  };
};
