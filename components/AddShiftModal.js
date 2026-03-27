import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useState } from "react";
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
    calculateEarnings,
    calculateHours,
    convertToPhp,
} from "../utils/calculations";
import {
    combineDateAndTime,
    formatDate,
    formatTime,
    getDayOfWeek,
} from "../utils/dateHelpers";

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
  const [workName, setWorkName] = useState("");
  const [notes, setNotes] = useState("");

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);

  // Calculate derived values
  const totalHours = calculateHours(
    combineDateAndTime(date, startTime),
    combineDateAndTime(date, endTime),
  );
  const earningsUSD = calculateEarnings(
    totalHours,
    parseFloat(hourlyRate) || 0,
  );
  const earningsPHP = convertToPhp(
    earningsUSD,
    parseFloat(conversionRate) || 43,
  );

  // Reset form when modal opens
  useEffect(() => {
    if (visible) {
      if (editingShift) {
        // Editing mode - load existing shift data
        setDate(new Date(editingShift.date));
        setStartTime(new Date(editingShift.startTime));
        setEndTime(new Date(editingShift.endTime));
        setHourlyRate(editingShift.hourlyRate.toString());
        setConversionRate(editingShift.conversionRate.toString());
        setWorkName(editingShift.workName || "");
        setNotes(editingShift.notes || "");
      } else {
        // New shift - reset to defaults
        const now = new Date();
        setDate(now);

        // Default start time: 8 AM
        const defaultStart = new Date();
        defaultStart.setHours(8, 0, 0, 0);
        setStartTime(defaultStart);

        // Default end time: 4 PM
        const defaultEnd = new Date();
        defaultEnd.setHours(16, 0, 0, 0);
        setEndTime(defaultEnd);

        setHourlyRate(settings?.defaultHourlyRate?.toString() || "15");
        setConversionRate(settings?.conversionRate?.toString() || "43");
        setWorkName("");
        setNotes("");
      }
    }
  }, [visible, editingShift, settings]);

  const handleSave = () => {
    if (totalHours <= 0) {
      Alert.alert("Invalid Time", "End time must be after start time.");
      return;
    }

    const rate = parseFloat(hourlyRate);
    if (isNaN(rate) || rate <= 0) {
      Alert.alert("Invalid Rate", "Please enter a valid hourly rate.");
      return;
    }

    const trimmedWorkName = workName.trim();
    if (!trimmedWorkName) {
      Alert.alert("Missing Work", "Please enter or select where you worked.");
      return;
    }

    const shiftData = {
      workName: trimmedWorkName,
      date: date.toISOString(),
      startTime: combineDateAndTime(date, startTime).toISOString(),
      endTime: combineDateAndTime(date, endTime).toISOString(),
      hourlyRate: rate,
      conversionRate: parseFloat(conversionRate) || 43,
      totalHours,
      earningsUSD,
      earningsPHP,
      notes: notes.trim(),
    };

    onSave(shiftData, editingShift?.id);
  };

  const renderDateTimePicker = (type) => {
    if (Platform.OS === "ios") {
      return null; // iOS uses inline pickers
    }

    if (type === "date" && showDatePicker) {
      return (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) setDate(selectedDate);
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
          onChange={(event, selectedTime) => {
            setShowStartTimePicker(false);
            if (selectedTime) setStartTime(selectedTime);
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
          onChange={(event, selectedTime) => {
            setShowEndTimePicker(false);
            if (selectedTime) setEndTime(selectedTime);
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
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color="#2D3436" />
          </TouchableOpacity>
          <Text style={styles.title}>
            {editingShift ? "Edit Shift" : "New Shift"}
          </Text>
          <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
            <Text style={styles.saveText}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Work Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💼 Work</Text>

            {Array.isArray(settings?.workPresets) &&
              settings.workPresets.length > 0 && (
                <View style={styles.presetRow}>
                  {settings.workPresets.map((preset) => {
                    const isSelected =
                      workName.trim().toLowerCase() === preset.toLowerCase();
                    return (
                      <TouchableOpacity
                        key={preset}
                        style={[
                          styles.presetButton,
                          isSelected && styles.presetButtonActive,
                        ]}
                        onPress={() => setWorkName(preset)}
                      >
                        <Text
                          style={[
                            styles.presetButtonText,
                            isSelected && styles.presetButtonTextActive,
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
              style={styles.workInput}
              value={workName}
              onChangeText={setWorkName}
              placeholder="Type workplace name"
              placeholderTextColor="#A0AEC0"
            />
          </View>

          {/* Date Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📅 Date</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.pickerText}>{formatDate(date)}</Text>
              <Text style={styles.dayText}>{getDayOfWeek(date)}</Text>
            </TouchableOpacity>
            {Platform.OS === "ios" && showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display="spinner"
                onChange={(event, selectedDate) => {
                  if (selectedDate) setDate(selectedDate);
                }}
                style={styles.iosPicker}
              />
            )}
            {renderDateTimePicker("date")}
          </View>

          {/* Time Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⏰ Time</Text>
            <View style={styles.timeRow}>
              <View style={styles.timeColumn}>
                <Text style={styles.timeLabel}>Start</Text>
                <TouchableOpacity
                  style={styles.timeButton}
                  onPress={() => setShowStartTimePicker(true)}
                >
                  <Ionicons name="time-outline" size={18} color="#6C5CE7" />
                  <Text style={styles.timeText}>{formatTime(startTime)}</Text>
                </TouchableOpacity>
                {Platform.OS === "ios" && showStartTimePicker && (
                  <DateTimePicker
                    value={startTime}
                    mode="time"
                    display="spinner"
                    onChange={(event, selectedTime) => {
                      if (selectedTime) setStartTime(selectedTime);
                    }}
                    style={styles.iosPicker}
                  />
                )}
              </View>

              <Ionicons
                name="arrow-forward"
                size={20}
                color="#A0A0A0"
                style={styles.timeArrow}
              />

              <View style={styles.timeColumn}>
                <Text style={styles.timeLabel}>End</Text>
                <TouchableOpacity
                  style={styles.timeButton}
                  onPress={() => setShowEndTimePicker(true)}
                >
                  <Ionicons name="time-outline" size={18} color="#FF6B6B" />
                  <Text style={styles.timeText}>{formatTime(endTime)}</Text>
                </TouchableOpacity>
                {Platform.OS === "ios" && showEndTimePicker && (
                  <DateTimePicker
                    value={endTime}
                    mode="time"
                    display="spinner"
                    onChange={(event, selectedTime) => {
                      if (selectedTime) setEndTime(selectedTime);
                    }}
                    style={styles.iosPicker}
                  />
                )}
              </View>
            </View>
            {renderDateTimePicker("startTime")}
            {renderDateTimePicker("endTime")}

            {/* Total Hours Display */}
            <View style={styles.totalHoursContainer}>
              <Text style={styles.totalHoursLabel}>Total Hours:</Text>
              <Text style={styles.totalHoursValue}>{totalHours} hours</Text>
            </View>
          </View>

          {/* Rate Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💵 Hourly Rate (CAD)</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.currencySymbol}>C$</Text>
              <TextInput
                style={styles.rateInput}
                value={hourlyRate}
                onChangeText={setHourlyRate}
                keyboardType="decimal-pad"
                placeholder="15.00"
                placeholderTextColor="#A0AEC0"
              />
              <Text style={styles.perHour}>/hour</Text>
            </View>
          </View>

          {/* Conversion Rate Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🔄 Conversion Rate</Text>
            <View style={styles.conversionContainer}>
              <Text style={styles.conversionText}>1 CAD = </Text>
              <TextInput
                style={styles.conversionInput}
                value={conversionRate}
                onChangeText={setConversionRate}
                keyboardType="decimal-pad"
                placeholder="43"
                placeholderTextColor="#A0AEC0"
              />
              <Text style={styles.conversionText}> PHP</Text>
            </View>
          </View>

          {/* Earnings Preview */}
          <View style={styles.earningsPreview}>
            <Text style={styles.previewTitle}>Earnings Preview</Text>
            <View style={styles.previewRow}>
              <View style={styles.previewItem}>
                <Text style={styles.previewLabel}>CAD</Text>
                <Text style={styles.previewValueUSD}>
                  C${earningsUSD.toFixed(2)}
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={20} color="#A0A0A0" />
              <View style={styles.previewItem}>
                <Text style={styles.previewLabel}>PHP</Text>
                <Text style={styles.previewValuePHP}>
                  ₱
                  {earningsPHP.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                  })}
                </Text>
              </View>
            </View>
            <Text style={styles.formulaText}>
              C${hourlyRate || 0} × {totalHours} hours = C$
              {earningsUSD.toFixed(2)}
            </Text>
          </View>

          {/* Notes Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📝 Notes</Text>
            <TextInput
              style={styles.notesInput}
              value={notes}
              onChangeText={setNotes}
              placeholder="Add notes for this shift..."
              placeholderTextColor="#A0AEC0"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.bottomSpacing} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  closeButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2D3436",
  },
  saveButton: {
    backgroundColor: "#4ECDC4",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  saveText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    paddingTop: 16,
  },
  section: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#2D3436",
    marginBottom: 12,
  },
  pickerButton: {
    backgroundColor: "#F7FAFC",
    padding: 14,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pickerText: {
    fontSize: 16,
    color: "#2D3436",
    fontWeight: "500",
  },
  dayText: {
    fontSize: 14,
    color: "#6C5CE7",
    fontWeight: "600",
  },
  iosPicker: {
    marginTop: 8,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  timeColumn: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 13,
    color: "#718096",
    marginBottom: 8,
  },
  timeButton: {
    backgroundColor: "#F7FAFC",
    padding: 14,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  timeText: {
    fontSize: 16,
    color: "#2D3436",
    fontWeight: "500",
    marginLeft: 8,
  },
  timeArrow: {
    marginTop: 32,
    marginHorizontal: 10,
  },
  totalHoursContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#EDF2F7",
    padding: 12,
    borderRadius: 10,
    marginTop: 14,
  },
  totalHoursLabel: {
    fontSize: 14,
    color: "#4A5568",
  },
  totalHoursValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#6C5CE7",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7FAFC",
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  currencySymbol: {
    fontSize: 20,
    color: "#2F855A",
    fontWeight: "600",
  },
  rateInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: "700",
    color: "#2D3436",
    padding: 14,
  },
  perHour: {
    fontSize: 14,
    color: "#718096",
  },
  conversionContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7FAFC",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  conversionText: {
    fontSize: 16,
    color: "#4A5568",
  },
  conversionInput: {
    fontSize: 18,
    fontWeight: "600",
    color: "#D69E2E",
    paddingHorizontal: 8,
    paddingVertical: 6,
    minWidth: 60,
    textAlign: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
  },
  earningsPreview: {
    backgroundColor: "#F0FFF4",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#C6F6D5",
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#276749",
    marginBottom: 12,
    textAlign: "center",
  },
  previewRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginBottom: 12,
  },
  previewItem: {
    alignItems: "center",
  },
  previewLabel: {
    fontSize: 12,
    color: "#718096",
    marginBottom: 4,
  },
  previewValueUSD: {
    fontSize: 26,
    fontWeight: "700",
    color: "#2F855A",
  },
  previewValuePHP: {
    fontSize: 26,
    fontWeight: "700",
    color: "#D69E2E",
  },
  formulaText: {
    fontSize: 13,
    color: "#718096",
    textAlign: "center",
    fontStyle: "italic",
  },
  notesInput: {
    backgroundColor: "#F7FAFC",
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: "#2D3436",
    minHeight: 80,
  },
  presetRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  presetButton: {
    borderWidth: 1,
    borderColor: "#BEE3F8",
    backgroundColor: "#EBF8FF",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  presetButtonActive: {
    borderColor: "#2B6CB0",
    backgroundColor: "#2B6CB0",
  },
  presetButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#2C5282",
  },
  presetButtonTextActive: {
    color: "#FFFFFF",
  },
  workInput: {
    backgroundColor: "#F7FAFC",
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: "#2D3436",
  },
  bottomSpacing: {
    height: 40,
  },
});

export default AddShiftModal;
