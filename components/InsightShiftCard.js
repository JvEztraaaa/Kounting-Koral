import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { formatCurrency } from "../utils/calculations";
import { formatShortDate, formatTimeRange } from "../utils/dateHelpers";

const InsightShiftCard = ({ shift }) => {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.workName} numberOfLines={1}>
          {shift.workName || "Work not set"}
        </Text>
        <Text style={styles.date}>{formatShortDate(shift.date)}</Text>
      </View>

      <View style={styles.timeRow}>
        <Ionicons name="time-outline" size={14} color="#6A758B" />
        <Text style={styles.timeText} numberOfLines={1}>
          {formatTimeRange(shift.startTime, shift.endTime)}
        </Text>
      </View>

      <View style={styles.metricsRow}>
        <Text style={styles.metricLabel}>Hours</Text>
        <Text style={styles.metricValue}>{shift.totalHours}h</Text>
      </View>
      <View style={styles.metricsRow}>
        <Text style={styles.metricLabel}>Break</Text>
        <Text style={styles.metricValue}>{shift.breakMinutes || 0} min</Text>
      </View>
      <View style={styles.metricsRow}>
        <Text style={styles.metricLabel}>Pay</Text>
        <Text style={styles.payValue}>{formatCurrency(shift.earningsUSD)}</Text>
      </View>
      <View style={styles.metricsRow}>
        <Text style={styles.metricLabel}>PHP</Text>
        <Text style={styles.payPhpValue}>
          P
          {shift.earningsPHP.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E3E8EF",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  workName: {
    flex: 1,
    marginRight: 10,
    fontSize: 14,
    fontWeight: "700",
    color: "#25324A",
  },
  date: {
    fontSize: 12,
    color: "#6A758B",
    fontWeight: "600",
  },
  timeRow: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  timeText: {
    fontSize: 12,
    color: "#6A758B",
    flex: 1,
  },
  metricsRow: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metricLabel: {
    fontSize: 12,
    color: "#6A758B",
  },
  metricValue: {
    fontSize: 12,
    color: "#25324A",
    fontWeight: "700",
  },
  payValue: {
    fontSize: 14,
    color: "#1A7F52",
    fontWeight: "800",
  },
  payPhpValue: {
    fontSize: 13,
    color: "#A26D1A",
    fontWeight: "800",
  },
});

export default InsightShiftCard;
