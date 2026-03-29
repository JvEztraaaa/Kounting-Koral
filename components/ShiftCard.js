import { Ionicons } from "@expo/vector-icons";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { formatCurrency } from "../utils/calculations";
import { formatDate, formatHours, formatTimeRange } from "../utils/dateHelpers";

const theme = {
  ink: "#25324A",
  sub: "#6A758B",
  border: "#E3E8EF",
  bg: "#FFFFFF",
  accent: "#967BB6",
  success: "#1A7F52",
  warning: "#A26D1A",
};

const ShiftCard = ({ shift, onEdit, onDelete }) => {
  const handleDelete = () => {
    Alert.alert("Delete shift", "Are you sure you want to delete this shift?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => onDelete(shift.id),
      },
    ]);
  };

  const originalHours = shift.originalHours ?? shift.totalHours;
  const breakMinutes = shift.breakMinutes ?? 0;
  const adjustedHours = shift.adjustedHours ?? shift.totalHours;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <Text style={styles.workTitle} numberOfLines={1}>
            {shift.workName || "Work not set"}
          </Text>
          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={14} color={theme.sub} />
            <Text style={styles.metaText}>{formatDate(shift.date)}</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            onPress={() => onEdit(shift)}
            style={styles.actionButton}
            accessibilityLabel="Edit shift"
          >
            <Ionicons name="create-outline" size={18} color={theme.accent} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleDelete}
            style={styles.actionButton}
            accessibilityLabel="Delete shift"
          >
            <Ionicons name="trash-outline" size={18} color="#D72638" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.timeRow}>
        <Ionicons name="time-outline" size={16} color={theme.accent} />
        <Text style={styles.timeText}>
          {formatTimeRange(shift.startTime, shift.endTime)}
        </Text>
      </View>

      <View style={styles.breakdownWrap}>
        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownLabel}>Original hours</Text>
          <Text style={styles.breakdownValue}>
            {formatHours(originalHours)}
          </Text>
        </View>
        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownLabel}>Break deduction</Text>
          <Text style={styles.breakdownValue}>{breakMinutes} mins</Text>
        </View>
        <View style={styles.breakdownRow}>
          <Text style={styles.breakdownLabel}>Adjusted work hours</Text>
          <Text style={styles.adjustedHours}>{formatHours(adjustedHours)}</Text>
        </View>
      </View>

      <View style={styles.payWrap}>
        <Text style={styles.formulaText}>
          {formatCurrency(shift.hourlyRate)} x {adjustedHours}h
        </Text>
        <View style={styles.payRow}>
          <View>
            <Text style={styles.payLabel}>CAD</Text>
            <Text style={styles.payCad}>
              {formatCurrency(shift.earningsUSD)}
            </Text>
          </View>
          <View>
            <Text style={styles.payLabel}>PHP</Text>
            <Text style={styles.payPhp}>
              P
              {shift.earningsPHP.toLocaleString("en-US", {
                minimumFractionDigits: 2,
              })}
            </Text>
          </View>
        </View>
      </View>

      {shift.notes && shift.notes.trim() !== "" && (
        <View style={styles.notesBlock}>
          <Text style={styles.notesTitle}>Notes</Text>
          <Text style={styles.notesText}>{shift.notes}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.bg,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
    marginBottom: 12,
    shadowColor: "#12203A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  titleWrap: {
    flex: 1,
    paddingRight: 10,
  },
  workTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: theme.ink,
  },
  metaRow: {
    marginTop: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    color: theme.sub,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#F4F7FA",
    alignItems: "center",
    justifyContent: "center",
  },
  timeRow: {
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3EEF8",
    gap: 8,
  },
  timeText: {
    color: theme.ink,
    fontSize: 14,
    fontWeight: "600",
  },
  breakdownWrap: {
    marginTop: 10,
    borderRadius: 12,
    backgroundColor: "#F8FAFD",
    borderWidth: 1,
    borderColor: theme.border,
    padding: 10,
    gap: 6,
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  breakdownLabel: {
    color: theme.sub,
    fontSize: 13,
  },
  breakdownValue: {
    color: theme.ink,
    fontWeight: "600",
    fontSize: 13,
  },
  adjustedHours: {
    color: theme.accent,
    fontWeight: "700",
    fontSize: 13,
  },
  payWrap: {
    marginTop: 12,
    borderRadius: 12,
    backgroundColor: "#F1FAF5",
    borderWidth: 1,
    borderColor: "#CDE9D9",
    padding: 10,
  },
  formulaText: {
    textAlign: "center",
    color: theme.sub,
    fontSize: 12,
    marginBottom: 8,
  },
  payRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  payLabel: {
    color: theme.sub,
    fontSize: 11,
    marginBottom: 2,
  },
  payCad: {
    color: theme.success,
    fontSize: 20,
    fontWeight: "800",
  },
  payPhp: {
    color: theme.warning,
    fontSize: 20,
    fontWeight: "800",
    textAlign: "right",
  },
  notesBlock: {
    marginTop: 10,
    borderRadius: 10,
    backgroundColor: "#FFF9EC",
    borderWidth: 1,
    borderColor: "#FFE1A8",
    padding: 10,
  },
  notesTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#8A6112",
    marginBottom: 4,
  },
  notesText: {
    color: theme.ink,
    fontSize: 13,
    lineHeight: 18,
  },
});

export default ShiftCard;
