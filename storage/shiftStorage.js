import AsyncStorage from "@react-native-async-storage/async-storage";

const SHIFTS_KEY = "@kounting_koral_shifts";
const SETTINGS_KEY = "@kounting_koral_settings";

// Default settings
const DEFAULT_SETTINGS = {
  defaultHourlyRate: 15,
  conversionRate: 43, // 1 CAD = 43 PHP
  workPresets: [],
};

/**
 * Get all shifts from storage
 */
export const getShifts = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(SHIFTS_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error("Error reading shifts:", e);
    return [];
  }
};

/**
 * Save all shifts to storage
 */
export const saveShifts = async (shifts) => {
  try {
    const jsonValue = JSON.stringify(shifts);
    await AsyncStorage.setItem(SHIFTS_KEY, jsonValue);
    return true;
  } catch (e) {
    console.error("Error saving shifts:", e);
    return false;
  }
};

/**
 * Add a new shift
 */
export const addShift = async (shift) => {
  try {
    const shifts = await getShifts();
    const newShift = {
      ...shift,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const updatedShifts = [newShift, ...shifts];
    await saveShifts(updatedShifts);
    return newShift;
  } catch (e) {
    console.error("Error adding shift:", e);
    return null;
  }
};

/**
 * Update an existing shift
 */
export const updateShift = async (id, updatedData) => {
  try {
    const shifts = await getShifts();
    const index = shifts.findIndex((shift) => shift.id === id);
    if (index !== -1) {
      shifts[index] = {
        ...shifts[index],
        ...updatedData,
        updatedAt: new Date().toISOString(),
      };
      await saveShifts(shifts);
      return shifts[index];
    }
    return null;
  } catch (e) {
    console.error("Error updating shift:", e);
    return null;
  }
};

/**
 * Delete a shift
 */
export const deleteShift = async (id) => {
  try {
    const shifts = await getShifts();
    const filteredShifts = shifts.filter((shift) => shift.id !== id);
    await saveShifts(filteredShifts);
    return true;
  } catch (e) {
    console.error("Error deleting shift:", e);
    return false;
  }
};

/**
 * Get app settings
 */
export const getSettings = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(SETTINGS_KEY);
    return jsonValue != null
      ? { ...DEFAULT_SETTINGS, ...JSON.parse(jsonValue) }
      : DEFAULT_SETTINGS;
  } catch (e) {
    console.error("Error reading settings:", e);
    return DEFAULT_SETTINGS;
  }
};

/**
 * Save app settings
 */
export const saveSettings = async (settings) => {
  try {
    const jsonValue = JSON.stringify(settings);
    await AsyncStorage.setItem(SETTINGS_KEY, jsonValue);
    return true;
  } catch (e) {
    console.error("Error saving settings:", e);
    return false;
  }
};

/**
 * Generate a unique ID
 */
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

/**
 * Clear all data (for testing)
 */
export const clearAllData = async () => {
  try {
    await AsyncStorage.multiRemove([SHIFTS_KEY, SETTINGS_KEY]);
    return true;
  } catch (e) {
    console.error("Error clearing data:", e);
    return false;
  }
};
