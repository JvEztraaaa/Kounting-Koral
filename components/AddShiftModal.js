import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useMemo, useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import {
    calculateAdjustedWorkHours,
    calculateEarnings,
    calculateHours,
    convertBreakMinutesToHours,
    convertToPhp,
} from "../utils/calculations";
import {
    combineDateAndTime,
    formatDate,
    formatTime,
    getDayOfWeek,
} from "../utils/dateHelpers";

const colors = {
  ink: "#25324A",
  subtext: "#6A758B",
  bg: "#F4F6F8",
  card: "#FFFFFF",
  border: "#E3E8EF",
  accent: "#967BB6",
  accentSoft: "#F0EBF6",
  success: "#967BB6",
  warning: "#B7791F",
  pay: "#1A7F52",
};

const parseNonNegativeNumber = (value) => {
  if (value === "") {
    return 0;
  }

  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return Number.NaN;
  }

  return parsed;
};

const AddShiftModal = ({
  visible,
  onClose,
  onSave,
  editingShift,
  settings,
}) => {
  const [date, setDate] = useState(new Date());
  const [startTime, setStartTime] = useState(new Date());
  const [endTime, setEndTime] = useState(new Date());
  const [hourlyRate, setHourlyRate] = useState("15");
  const [conversionRate, setConversionRate] = useState("43");
  const [breakMinutes, setBreakMinutes] = useState("0");
  const [workName, setWorkName] = useState("");
  const [notes, setNotes] = useState("");

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);

  const combinedStart = useMemo(
    () => combineDateAndTime(date, startTime),
    [date, startTime],
  );

  const combinedEnd = useMemo(
    () => combineDateAndTime(date, endTime),
    [date, endTime],
  );

  const calculatedHoursFromTime = useMemo(
    () => calculateHours(combinedStart, combinedEnd),
    [combinedStart, combinedEnd],
  );

  const originalHours = calculatedHoursFromTime;

  const parsedBreakMinutes = parseNonNegativeNumber(breakMinutes);
  const safeBreakMinutes = Number.isNaN(parsedBreakMinutes)
    ? 0
    : parsedBreakMinutes;
  const breakHours = convertBreakMinutesToHours(safeBreakMinutes);
  const adjustedWorkHours = calculateAdjustedWorkHours(
    originalHours,
    safeBreakMinutes,
  );

  const numericHourlyRate = parseNonNegativeNumber(hourlyRate);
  const numericConversionRate = parseNonNegativeNumber(conversionRate);
  const earningsUSD = calculateEarnings(
    adjustedWorkHours,
    Number.isNaN(numericHourlyRate) ? 0 : numericHourlyRate,
  );
  const earningsPHP = convertToPhp(
    earningsUSD,
    Number.isNaN(numericConversionRate) || numericConversionRate === 0
      ? 43
      : numericConversionRate,
  );

  useEffect(() => {
    if (!visible) {
      return;
    }

    if (editingShift) {
      setDate(new Date(editingShift.date));
      setStartTime(new Date(editingShift.startTime));
      setEndTime(new Date(editingShift.endTime));
      setHourlyRate(editingShift.hourlyRate.toString());
      setConversionRate(editingShift.conversionRate.toString());
      setBreakMinutes((editingShift.breakMinutes || 0).toString());
      setWorkName(editingShift.workName || "");
      setNotes(editingShift.notes || "");
      return;
    }

    const now = new Date();
    const defaultStart = new Date(now);
    defaultStart.setHours(8, 0, 0, 0);

    const defaultEnd = new Date(now);
    defaultEnd.setHours(16, 0, 0, 0);

    setDate(now);
    setStartTime(defaultStart);
    setEndTime(defaultEnd);
    setHourlyRate(settings?.defaultHourlyRate?.toString() || "15");
    setConversionRate(settings?.conversionRate?.toString() || "43");
    setBreakMinutes("0");
    setWorkName("");
    setNotes("");
  }, [visible, editingShift, settings]);

  const handleSave = () => {
    if (originalHours <= 0) {
      Alert.alert("Invalid time range", "End time must be after start time.");
      return;
    }

    if (Number.isNaN(parsedBreakMinutes)) {
      Alert.alert(
        "Invalid break",
        "Break minutes must be a valid non-negative number.",
      );
      return;
    }

    if (adjustedWorkHours <= 0) {
      Alert.alert(
        "Break exceeds shift",
        "Break time cannot be equal to or longer than total work hours.",
      );
      return;
    }

    if (Number.isNaN(numericHourlyRate) || numericHourlyRate <= 0) {
      Alert.alert("Invalid rate", "Please enter a valid hourly rate.");
      return;
    }

    if (Number.isNaN(numericConversionRate) || numericConversionRate <= 0) {
      Alert.alert(
        "Invalid conversion",
        "Please enter a valid conversion rate.",
      );
      return;
    }

    const trimmedWorkName = workName.trim();
    if (!trimmedWorkName) {
      Alert.alert("Missing work info", "Please enter or select a workplace.");
      return;
    }

    const shiftData = {
      workName: trimmedWorkName,
      date: date.toISOString(),
      startTime: combinedStart.toISOString(),
      endTime: combinedEnd.toISOString(),
      hourlyRate: numericHourlyRate,
      conversionRate: numericConversionRate,
      originalHours,
      breakMinutes: safeBreakMinutes,
      breakHours,
      adjustedHours: adjustedWorkHours,
      totalHours: adjustedWorkHours,
      earningsUSD,
      earningsPHP,
      notes: notes.trim(),
    };

    onSave(shiftData, editingShift?.id);
  };

  const renderAndroidPicker = (type) => {
    if (Platform.OS === "ios") {
      return null;
    }

    if (type === "date" && showDatePicker) {
      return (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={(_, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
              setDate(selectedDate);
            }
          }}
        />
      );
    }

    if (type === "startTime" && showStartTimePicker) {
      return (
        <DateTimePicker
          value={startTime}
          mode="time"
          display="default"
          onChange={(_, selectedTime) => {
            setShowStartTimePicker(false);
            if (selectedTime) {
              setStartTime(selectedTime);
            }
          }}
        />
      );
    }

    if (type === "endTime" && showEndTimePicker) {
      return (
        <DateTimePicker
          value={endTime}
          mode="time"
          display="default"
          onChange={(_, selectedTime) => {
            setShowEndTimePicker(false);
            if (selectedTime) {
              setEndTime(selectedTime);
            }
          }}
        />
      );
    }

    return null;
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        <View style={styles.header}>
          <TouchableOpacity
            onPress={onClose}
            style={styles.iconButton}
            accessibilityLabel="Close shift form"
          >
            <Ionicons name="close" size={24} color={colors.ink} />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            {editingShift ? "Update Shift" : "New Shift"}
          </Text>

          <TouchableOpacity
            onPress={handleSave}
            style={styles.saveButton}
            accessibilityLabel="Save shift"
          >
            <Text style={styles.saveButtonText}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons
                name="briefcase-outline"
                size={18}
                color={colors.accent}
              />
              <Text style={styles.sectionTitle}>Work Info</Text>
            </View>

            {Array.isArray(settings?.workPresets) &&
              settings.workPresets.length > 0 && (
                <View style={styles.presetRow}>
                  {settings.workPresets.map((preset) => {
                    const isActive =
                      workName.trim().toLowerCase() === preset.toLowerCase();

                    return (
                      <TouchableOpacity
                        key={preset}
                        style={[
                          styles.presetChip,
                          isActive && styles.presetChipActive,
                        ]}
                        onPress={() => setWorkName(preset)}
                      >
                        <Text
                          style={[
                            styles.presetChipText,
                            isActive && styles.presetChipTextActive,
                          ]}
                        >
                          {preset}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

            <TextInput
              style={styles.textInput}
              value={workName}
              onChangeText={setWorkName}
              placeholder="Where did you work today?"
              placeholderTextColor="#94A0B3"
              accessibilityLabel="Workplace name"
            />
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons
                name="calendar-outline"
                size={18}
                color={colors.accent}
              />
              <Text style={styles.sectionTitle}>Date & Time</Text>
            </View>

            <TouchableOpacity
              style={styles.selectorButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.selectorValue}>{formatDate(date)}</Text>
              <Text style={styles.selectorSubValue}>{getDayOfWeek(date)}</Text>
            </TouchableOpacity>

            <View style={styles.timeRow}>
              <View style={styles.timeColumn}>
                <Text style={styles.inputLabel}>Start</Text>
                <TouchableOpacity
                  style={styles.selectorButton}
                  onPress={() => setShowStartTimePicker(true)}
                >
                  <Text style={styles.selectorValue}>
                    {formatTime(startTime)}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.timeColumn}>
                <Text style={styles.inputLabel}>End</Text>
                <TouchableOpacity
                  style={styles.selectorButton}
                  onPress={() => setShowEndTimePicker(true)}
                >
                  <Text style={styles.selectorValue}>
                    {formatTime(endTime)}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {Platform.OS === "ios" && showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display="spinner"
                onChange={(_, selectedDate) => {
                  if (selectedDate) {
                    setDate(selectedDate);
                  }
                }}
              />
            )}

            {Platform.OS === "ios" && showStartTimePicker && (
              <DateTimePicker
                value={startTime}
                mode="time"
                display="spinner"
                onChange={(_, selectedTime) => {
                  if (selectedTime) {
                    setStartTime(selectedTime);
                  }
                }}
              />
            )}

            {Platform.OS === "ios" && showEndTimePicker && (
              <DateTimePicker
                value={endTime}
                mode="time"
                display="spinner"
                onChange={(_, selectedTime) => {
                  if (selectedTime) {
                    setEndTime(selectedTime);
                  }
                }}
              />
            )}

            {renderAndroidPicker("date")}
            {renderAndroidPicker("startTime")}
            {renderAndroidPicker("endTime")}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="cafe-outline" size={18} color={colors.accent} />
              <Text style={styles.sectionTitle}>Break Info</Text>
            </View>

            <Text style={styles.inputLabel}>Break duration (minutes)</Text>
            <TextInput
              style={styles.textInput}
              value={breakMinutes}
              onChangeText={setBreakMinutes}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor="#94A0B3"
              accessibilityLabel="Break time in minutes"
            />
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="cash-outline" size={18} color={colors.accent} />
              <Text style={styles.sectionTitle}>Rates</Text>
            </View>

            <Text style={styles.inputLabel}>Hourly rate (CAD)</Text>
            <TextInput
              style={styles.textInput}
              value={hourlyRate}
              onChangeText={setHourlyRate}
              keyboardType="decimal-pad"
              placeholder="15"
              placeholderTextColor="#94A0B3"
              accessibilityLabel="Hourly pay in CAD"
            />

            <Text style={[styles.inputLabel, styles.secondaryLabel]}>
              CAD to PHP conversion rate
            </Text>
            <TextInput
              style={styles.textInput}
              value={conversionRate}
              onChangeText={setConversionRate}
              keyboardType="decimal-pad"
              placeholder="43"
              placeholderTextColor="#94A0B3"
              accessibilityLabel="Conversion rate"
            />
          </View>

          <View style={styles.resultCard}>
            <View style={styles.sectionHeader}>
              <Ionicons
                name="analytics-outline"
                size={18}
                color={colors.accent}
              />
              <Text style={styles.resultTitle}>Result Breakdown</Text>
            </View>

            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Original work hours</Text>
              <Text style={styles.resultValue}>
                {originalHours.toFixed(2)}h
              </Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Break</Text>
              <Text style={styles.resultValue}>
                {safeBreakMinutes.toFixed(2)}m ({breakHours.toFixed(2)}h)
              </Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Adjusted work hours</Text>
              <Text style={styles.resultValue}>
                {adjustedWorkHours.toFixed(2)}h
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Final daily pay</Text>
              <Text style={styles.resultPay}>C${earningsUSD.toFixed(2)}</Text>
            </View>
            <Text style={styles.resultSubText}>
              Equivalent PHP: P
              {earningsPHP.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Text>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons
                name="document-text-outline"
                size={18}
                color={colors.accent}
              />
              <Text style={styles.sectionTitle}>Notes</Text>
            </View>
            <TextInput
              style={styles.notesInput}
              value={notes}
              onChangeText={setNotes}
              placeholder="Optional notes"
              placeholderTextColor="#94A0B3"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.card,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EEF2F7",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.ink,
  },
  saveButton: {
    backgroundColor: colors.accent,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    gap: 14,
    paddingBottom: 48,
  },
  section: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: "#10203A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.ink,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.subtext,
    marginBottom: 6,
  },
  secondaryLabel: {
    marginTop: 12,
  },
  textInput: {
    backgroundColor: "#F8FAFD",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 16,
    color: colors.ink,
  },
  selectorButton: {
    backgroundColor: "#F8FAFD",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  selectorValue: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.ink,
  },
  selectorSubValue: {
    marginTop: 2,
    color: colors.subtext,
    fontSize: 13,
  },
  timeRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },
  timeColumn: {
    flex: 1,
  },
  presetRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  presetChip: {
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: "#DCCEF0",
  },
  presetChipActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  presetChipText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: "600",
  },
  presetChipTextActive: {
    color: "#FFFFFF",
  },
  resultCard: {
    backgroundColor: "#F5F1FA",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#DDCFF0",
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.accent,
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  resultLabel: {
    color: "#5A4B72",
    fontSize: 14,
  },
  resultValue: {
    color: colors.ink,
    fontWeight: "700",
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: "#DDCFF0",
    marginVertical: 6,
  },
  resultPay: {
    color: colors.pay,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  resultSubText: {
    marginTop: 4,
    fontSize: 13,
    color: colors.warning,
    textAlign: "right",
  },
  notesInput: {
    minHeight: 90,
    backgroundColor: "#F8FAFD",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: colors.ink,
  },
});

export default AddShiftModal;
