import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
    clearAllData,
    getSettings,
    saveSettings,
} from "../../storage/shiftStorage";

const colors = {
  bg: "#F4F6F8",
  card: "#FFFFFF",
  ink: "#25324A",
  subtext: "#6A758B",
  border: "#E3E8EF",
  accent: "#967BB6",
};

export default function SettingsScreen() {
  const [defaultRate, setDefaultRate] = useState("15");
  const [conversionRate, setConversionRate] = useState("43");
  const [workPresets, setWorkPresets] = useState<string[]>([]);
  const [newWorkPreset, setNewWorkPreset] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const loadSettings = useCallback(async () => {
    const settings = await getSettings();
    setDefaultRate(settings.defaultHourlyRate.toString());
    setConversionRate(settings.conversionRate.toString());
    setWorkPresets(
      Array.isArray(settings.workPresets) ? settings.workPresets : [],
    );
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSettings();
    }, [loadSettings]),
  );

  const persistPresetList = async (nextPresetList: string[]) => {
    await saveSettings({
      defaultHourlyRate: parseFloat(defaultRate) || 15,
      conversionRate: parseFloat(conversionRate) || 43,
      workPresets: nextPresetList,
    });
  };

  const handleAddWorkPreset = async () => {
    const trimmedPreset = newWorkPreset.trim();
    if (!trimmedPreset) {
      return;
    }

    const alreadyExists = workPresets.some(
      (preset) => preset.toLowerCase() === trimmedPreset.toLowerCase(),
    );

    if (alreadyExists) {
      Alert.alert("Already exists", "This work preset is already listed.");
      return;
    }

    const nextPresets = [...workPresets, trimmedPreset];
    setWorkPresets(nextPresets);
    setNewWorkPreset("");
    await persistPresetList(nextPresets);
  };

  const handleRemoveWorkPreset = async (presetToRemove: string) => {
    const nextPresets = workPresets.filter(
      (preset) => preset !== presetToRemove,
    );
    setWorkPresets(nextPresets);
    await persistPresetList(nextPresets);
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
      Alert.alert("Saved", "Settings updated successfully.");
      return;
    }

    Alert.alert("Error", "Could not save your settings.");
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear all data",
      "Delete all saved shifts and settings? This cannot be undone.",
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
            Alert.alert("Done", "All app data has been removed.");
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>
          Set your defaults and quick work presets
        </Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons name="cash-outline" size={18} color={colors.accent} />
            <Text style={styles.cardTitle}>Default Hourly Rate (CAD)</Text>
          </View>
          <TextInput
            style={styles.input}
            value={defaultRate}
            onChangeText={setDefaultRate}
            keyboardType="decimal-pad"
            placeholder="15"
            placeholderTextColor="#94A0B3"
            accessibilityLabel="Default hourly rate"
          />
        </View>

        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons
              name="swap-horizontal-outline"
              size={18}
              color={colors.accent}
            />
            <Text style={styles.cardTitle}>CAD to PHP Conversion</Text>
          </View>
          <TextInput
            style={styles.input}
            value={conversionRate}
            onChangeText={setConversionRate}
            keyboardType="decimal-pad"
            placeholder="43"
            placeholderTextColor="#94A0B3"
            accessibilityLabel="CAD to PHP conversion rate"
          />
        </View>

        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <Ionicons
              name="briefcase-outline"
              size={18}
              color={colors.accent}
            />
            <Text style={styles.cardTitle}>Work Presets</Text>
          </View>
          <Text style={styles.cardHint}>
            Presets are saved immediately and will show in the New Shift modal.
          </Text>

          <View style={styles.presetInputRow}>
            <TextInput
              style={[styles.input, styles.presetInput]}
              value={newWorkPreset}
              onChangeText={setNewWorkPreset}
              placeholder="e.g. Coral Cafe"
              placeholderTextColor="#94A0B3"
              onSubmitEditing={handleAddWorkPreset}
            />
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddWorkPreset}
            >
              <Ionicons name="add" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {workPresets.length === 0 ? (
            <Text style={styles.emptyText}>No presets yet.</Text>
          ) : (
            <View style={styles.chipsWrap}>
              {workPresets.map((preset) => (
                <View key={preset} style={styles.chip}>
                  <Text style={styles.chipText}>{preset}</Text>
                  <TouchableOpacity
                    onPress={() => handleRemoveWorkPreset(preset)}
                  >
                    <Ionicons name="close-circle" size={18} color="#D72638" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        <TouchableOpacity
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={isSaving}
        >
          <Text style={styles.saveButtonText}>
            {isSaving ? "Saving..." : "Save All Settings"}
          </Text>
        </TouchableOpacity>

        <View style={styles.dangerCard}>
          <Text style={styles.dangerTitle}>Danger Zone</Text>
          <TouchableOpacity
            style={styles.dangerButton}
            onPress={handleClearData}
          >
            <Ionicons name="trash-outline" size={18} color="#D72638" />
            <Text style={styles.dangerButtonText}>Clear All Data</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.ink,
  },
  subtitle: {
    fontSize: 14,
    color: colors.subtext,
    marginTop: 2,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 120,
    gap: 12,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    shadowColor: "#10203A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.ink,
  },
  cardHint: {
    marginBottom: 10,
    fontSize: 12,
    color: colors.subtext,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: "#F8FAFD",
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 16,
    color: colors.ink,
  },
  presetInputRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  presetInput: {
    flex: 1,
  },
  addButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accent,
  },
  emptyText: {
    marginTop: 10,
    color: colors.subtext,
    fontSize: 13,
  },
  chipsWrap: {
    marginTop: 12,
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DDCFF0",
    backgroundColor: "#F2ECF8",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: {
    color: colors.ink,
    fontWeight: "600",
    fontSize: 13,
  },
  saveButton: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  dangerCard: {
    borderWidth: 1,
    borderColor: "#F2C4CB",
    backgroundColor: "#FFF4F6",
    borderRadius: 16,
    padding: 14,
  },
  dangerTitle: {
    color: "#B42335",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },
  dangerButton: {
    borderWidth: 1,
    borderColor: "#F2C4CB",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  dangerButtonText: {
    color: "#B42335",
    fontWeight: "700",
    fontSize: 13,
  },
});
