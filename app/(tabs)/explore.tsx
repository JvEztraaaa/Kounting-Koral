import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  clearAllData,
  getSettings,
  saveSettings,
} from "../../storage/shiftStorage";

export default function SettingsScreen() {
  const [defaultRate, setDefaultRate] = useState("15");
  const [conversionRate, setConversionRate] = useState("43");
  const [workPresets, setWorkPresets] = useState<string[]>([]);
  const [newWorkPreset, setNewWorkPreset] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const settings = await getSettings();
    setDefaultRate(settings.defaultHourlyRate.toString());
    setConversionRate(settings.conversionRate.toString());
    setWorkPresets(
      Array.isArray(settings.workPresets) ? settings.workPresets : [],
    );
  };

  const handleAddWorkPreset = () => {
    const trimmedPreset = newWorkPreset.trim();

    if (!trimmedPreset) {
      return;
    }

    const alreadyExists = workPresets.some(
      (preset) => preset.toLowerCase() === trimmedPreset.toLowerCase(),
    );

    if (alreadyExists) {
      Alert.alert("Already Added", "This work preset already exists.");
      return;
    }

    setWorkPresets((prev) => [...prev, trimmedPreset]);
    setNewWorkPreset("");
  };

  const handleRemoveWorkPreset = (presetToRemove: string) => {
    setWorkPresets((prev) =>
      prev.filter((preset) => preset !== presetToRemove),
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    const success = await saveSettings({
      defaultHourlyRate: parseFloat(defaultRate) || 15,
      conversionRate: parseFloat(conversionRate) || 43,
      workPresets,
    });
    setIsSaving(false);

    if (success) {
      Alert.alert("Saved", "Settings have been saved successfully.");
    } else {
      Alert.alert("Error", "Failed to save settings.");
    }
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "Are you sure you want to delete all shifts and settings? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete All",
          style: "destructive",
          onPress: async () => {
            await clearAllData();
            setDefaultRate("15");
            setConversionRate("43");
            setWorkPresets([]);
            setNewWorkPreset("");
            Alert.alert("Cleared", "All data has been deleted.");
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>⚙️ Settings</Text>
        <Text style={styles.subtitle}>Configure your defaults</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Default Hourly Rate */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="cash-outline" size={22} color="#2F855A" />
            <Text style={styles.sectionTitle}>Default Hourly Rate</Text>
          </View>
          <Text style={styles.sectionDesc}>
            This rate will be pre-filled when you create new shifts.
          </Text>
          <View style={styles.inputContainer}>
            <Text style={styles.currencySymbol}>$</Text>
            <TextInput
              style={styles.input}
              value={defaultRate}
              onChangeText={setDefaultRate}
              keyboardType="decimal-pad"
              placeholder="15.00"
              placeholderTextColor="#A0AEC0"
            />
            <Text style={styles.inputSuffix}>/hour</Text>
          </View>
        </View>

        {/* Conversion Rate */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons
              name="swap-horizontal-outline"
              size={22}
              color="#D69E2E"
            />
            <Text style={styles.sectionTitle}>CAD to PHP Conversion Rate</Text>
          </View>
          <Text style={styles.sectionDesc}>
            Set the exchange rate for currency conversion.
          </Text>
          <View style={styles.conversionContainer}>
            <Text style={styles.conversionLabel}>1 CAD = </Text>
            <TextInput
              style={styles.conversionInput}
              value={conversionRate}
              onChangeText={setConversionRate}
              keyboardType="decimal-pad"
              placeholder="43"
              placeholderTextColor="#A0AEC0"
            />
            <Text style={styles.conversionLabel}> PHP</Text>
          </View>
        </View>

        {/* Work Presets */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="briefcase-outline" size={22} color="#2B6CB0" />
            <Text style={styles.sectionTitle}>Work Presets</Text>
          </View>
          <Text style={styles.sectionDesc}>
            Add common workplaces so you can select them quickly when creating
            shifts.
          </Text>

          <View style={styles.presetInputRow}>
            <TextInput
              style={styles.presetInput}
              value={newWorkPreset}
              onChangeText={setNewWorkPreset}
              placeholder="e.g. Coral Cafe"
              placeholderTextColor="#A0AEC0"
              returnKeyType="done"
              onSubmitEditing={handleAddWorkPreset}
            />
            <TouchableOpacity
              style={styles.addPresetButton}
              onPress={handleAddWorkPreset}
            >
              <Ionicons name="add" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {workPresets.length > 0 ? (
            <View style={styles.presetList}>
              {workPresets.map((preset) => (
                <View key={preset} style={styles.presetChip}>
                  <Text style={styles.presetChipText}>{preset}</Text>
                  <TouchableOpacity
                    onPress={() => handleRemoveWorkPreset(preset)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons name="close-circle" size={18} color="#E53E3E" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyPresetText}>No presets yet.</Text>
          )}
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={isSaving}
        >
          <Ionicons name="checkmark-circle" size={22} color="#FFFFFF" />
          <Text style={styles.saveButtonText}>
            {isSaving ? "Saving..." : "Save Settings"}
          </Text>
        </TouchableOpacity>

        {/* About Section */}
        <View style={styles.aboutSection}>
          <Text style={styles.aboutTitle}>About Kounting Koral</Text>
          <Text style={styles.aboutText}>
            Track your work shifts, calculate earnings automatically, and
            convert between CAD and PHP instantly.
          </Text>
          <View style={styles.featureList}>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={18} color="#4ECDC4" />
              <Text style={styles.featureText}>Track daily shifts</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={18} color="#4ECDC4" />
              <Text style={styles.featureText}>Auto-calculate earnings</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={18} color="#4ECDC4" />
              <Text style={styles.featureText}>CAD to PHP conversion</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={18} color="#4ECDC4" />
              <Text style={styles.featureText}>Weekly & monthly summaries</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="checkmark-circle" size={18} color="#4ECDC4" />
              <Text style={styles.featureText}>Add notes per shift</Text>
            </View>
          </View>
        </View>

        {/* Danger Zone */}
        <View style={styles.dangerSection}>
          <Text style={styles.dangerTitle}>Danger Zone</Text>
          <TouchableOpacity
            style={styles.dangerButton}
            onPress={handleClearData}
          >
            <Ionicons name="trash-outline" size={20} color="#E53E3E" />
            <Text style={styles.dangerButtonText}>Clear All Data</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#2D3436",
  },
  subtitle: {
    fontSize: 14,
    color: "#718096",
    marginTop: 2,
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
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2D3436",
    marginLeft: 8,
  },
  sectionDesc: {
    fontSize: 13,
    color: "#718096",
    marginBottom: 14,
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
  input: {
    flex: 1,
    fontSize: 22,
    fontWeight: "700",
    color: "#2D3436",
    padding: 14,
  },
  inputSuffix: {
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
  conversionLabel: {
    fontSize: 16,
    color: "#4A5568",
  },
  conversionInput: {
    fontSize: 20,
    fontWeight: "600",
    color: "#D69E2E",
    paddingHorizontal: 10,
    paddingVertical: 8,
    minWidth: 70,
    textAlign: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
  },
  presetInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  presetInput: {
    flex: 1,
    backgroundColor: "#F7FAFC",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#2D3436",
  },
  addPresetButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2B6CB0",
  },
  presetList: {
    marginTop: 12,
    gap: 8,
  },
  presetChip: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#BEE3F8",
    backgroundColor: "#EBF8FF",
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  presetChipText: {
    fontSize: 14,
    color: "#2C5282",
    fontWeight: "600",
  },
  emptyPresetText: {
    marginTop: 10,
    fontSize: 13,
    color: "#A0AEC0",
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4ECDC4",
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 14,
    paddingVertical: 16,
    shadowColor: "#4ECDC4",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    marginLeft: 8,
  },
  aboutSection: {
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
  aboutTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#2D3436",
    marginBottom: 8,
  },
  aboutText: {
    fontSize: 14,
    color: "#718096",
    lineHeight: 20,
    marginBottom: 14,
  },
  featureList: {
    gap: 8,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  featureText: {
    fontSize: 14,
    color: "#4A5568",
    marginLeft: 8,
  },
  dangerSection: {
    backgroundColor: "#FFF5F5",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#FEB2B2",
  },
  dangerTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#C53030",
    marginBottom: 12,
  },
  dangerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E53E3E",
    borderRadius: 10,
    paddingVertical: 12,
  },
  dangerButtonText: {
    color: "#E53E3E",
    fontSize: 15,
    fontWeight: "600",
    marginLeft: 6,
  },
  bottomSpacing: {
    height: 40,
  },
});
