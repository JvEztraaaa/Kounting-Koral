import { Ionicons } from "@expo/vector-icons";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { formatCurrency } from "../utils/calculations";
import { formatDate, formatHours, formatTimeRange } from "../utils/dateHelpers";

const ShiftCard = ({ shift, onEdit, onDelete }) => {
  const handleDelete = () => {
    Alert.alert("Delete Shift", "Are you sure you want to delete this shift?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => onDelete(shift.id),
      },
    ]);
  };

  return (
    <View style={styles.card}>
      {/* Header with work title, date, and actions */}
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.workTitle}>
            Work: {shift.workName || "Not set"}
          </Text>
          <View style={styles.dateContainer}>
            <Ionicons name="calendar-outline" size={16} color="#FF6B6B" />
            <Text style={styles.dateText}>{formatDate(shift.date)}</Text>
          </View>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            onPress={() => onEdit(shift)}
            style={styles.actionButton}
          >
            <Ionicons name="pencil-outline" size={20} color="#4ECDC4" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={styles.actionButton}>
            <Ionicons name="trash-outline" size={20} color="#FF6B6B" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Time range */}
      <View style={styles.timeContainer}>
        <Ionicons name="time-outline" size={18} color="#6C5CE7" />
        <Text style={styles.timeText}>
          {formatTimeRange(shift.startTime, shift.endTime)}
        </Text>
        <View style={styles.hoursBadge}>
          <Text style={styles.hoursText}>{formatHours(shift.totalHours)}</Text>
        </View>
      </View>

      {/* Earnings section */}
      <View style={styles.earningsContainer}>
        {/* Calculation breakdown */}
        <View style={styles.calculationRow}>
          <Text style={styles.calculationText}>
            {formatCurrency(shift.hourlyRate)} × {shift.totalHours} hours
          </Text>
        </View>

        {/* CAD Earnings */}
        <View style={styles.earningsRow}>
          <View style={styles.earningsItem}>
            <Text style={styles.currencyLabel}>CAD</Text>
            <Text style={styles.earningsAmount}>
              {formatCurrency(shift.earningsUSD)}
            </Text>
          </View>

          <Ionicons name="arrow-forward" size={20} color="#A0A0A0" />

          {/* PHP Earnings */}
          <View style={styles.earningsItem}>
            <Text style={styles.currencyLabel}>PHP</Text>
            <Text style={styles.earningsAmountPHP}>
              ₱
              {shift.earningsPHP.toLocaleString("en-US", {
                minimumFractionDigits: 2,
              })}
            </Text>
          </View>
        </View>

        {/* Conversion rate */}
        <Text style={styles.rateText}>
          @ 1 CAD = {shift.conversionRate} PHP
        </Text>
      </View>

      {/* Notes section */}
      {shift.notes && shift.notes.trim() !== "" && (
        <View style={styles.notesContainer}>
          <View style={styles.notesHeader}>
            <Ionicons name="document-text-outline" size={16} color="#888" />
            <Text style={styles.notesLabel}>Notes</Text>
          </View>
          <Text style={styles.notesText}>{shift.notes}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    paddingRight: 10,
  },
  workTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 6,
  },
  dateContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  dateText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#6B7280",
    marginLeft: 6,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#F8F9FA",
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  timeText: {
    fontSize: 15,
    color: "#636E72",
    marginLeft: 8,
    flex: 1,
  },
  hoursBadge: {
    backgroundColor: "#6C5CE7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  hoursText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  earningsContainer: {
    backgroundColor: "#F0FFF4",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#C6F6D5",
  },
  calculationRow: {
    marginBottom: 10,
    alignItems: "center",
  },
  calculationText: {
    fontSize: 14,
    color: "#718096",
    fontStyle: "italic",
  },
  earningsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginBottom: 8,
  },
  earningsItem: {
    alignItems: "center",
  },
  currencyLabel: {
    fontSize: 12,
    color: "#718096",
    marginBottom: 2,
  },
  earningsAmount: {
    fontSize: 22,
    fontWeight: "700",
    color: "#2F855A",
  },
  earningsAmountPHP: {
    fontSize: 22,
    fontWeight: "700",
    color: "#D69E2E",
  },
  rateText: {
    fontSize: 11,
    color: "#A0AEC0",
    textAlign: "center",
    marginTop: 4,
  },
  notesContainer: {
    marginTop: 12,
    backgroundColor: "#FFF9E6",
    padding: 12,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: "#F6E05E",
  },
  notesHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  notesLabel: {
    fontSize: 12,
    color: "#888",
    marginLeft: 6,
    fontWeight: "500",
  },
  notesText: {
    fontSize: 14,
    color: "#4A5568",
    lineHeight: 20,
  },
});

export default ShiftCard;
