/**
 * Format date to display string (e.g., "March 20, 2026")
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date string
 */
export const formatDate = (date) => {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

/**
 * Get day of week (e.g., "Friday")
 * @param {Date|string} date - Date to get day from
 * @returns {string} Day of week
 */
export const getDayOfWeek = (date) => {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", { weekday: "long" });
};

/**
 * Format date with day (e.g., "March 20, 2026 - Friday")
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date with day
 */
export const formatDateWithDay = (date) => {
  return `${formatDate(date)} - ${getDayOfWeek(date)}`;
};

/**
 * Format time to display string (e.g., "8:00 AM")
 * @param {Date|string} time - Time to format
 * @returns {string} Formatted time string
 */
export const formatTime = (time) => {
  const t = new Date(time);
  return t.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

/**
 * Format time range (e.g., "8:00 AM - 4:00 PM")
 * @param {Date|string} startTime - Start time
 * @param {Date|string} endTime - End time
 * @returns {string} Formatted time range
 */
export const formatTimeRange = (startTime, endTime) => {
  return `${formatTime(startTime)} - ${formatTime(endTime)}`;
};

/**
 * Format hours (e.g., "8 hours" or "8.5 hours")
 * @param {number} hours - Number of hours
 * @returns {string} Formatted hours string
 */
export const formatHours = (hours) => {
  const rounded = Math.round(hours * 10) / 10;
  return `${rounded} ${rounded === 1 ? "hour" : "hours"}`;
};

/**
 * Get short date for card (e.g., "Mar 20")
 * @param {Date|string} date - Date to format
 * @returns {string} Short formatted date
 */
export const formatShortDate = (date) => {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

/**
 * Check if date is today
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if today
 */
export const isToday = (date) => {
  const today = new Date();
  const d = new Date(date);
  return d.toDateString() === today.toDateString();
};

/**
 * Check if date is this week
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if this week
 */
export const isThisWeek = (date) => {
  const now = new Date();
  const d = new Date(date);
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  return d >= startOfWeek;
};

/**
 * Combine date and time into a single Date object
 * @param {Date} date - The date part
 * @param {Date} time - The time part
 * @returns {Date} Combined date and time
 */
export const combineDateAndTime = (date, time) => {
  const combined = new Date(date);
  const t = new Date(time);
  combined.setHours(t.getHours(), t.getMinutes(), 0, 0);
  return combined;
};
