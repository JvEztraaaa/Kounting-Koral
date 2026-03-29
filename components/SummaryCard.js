import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { formatCurrency } from "../utils/calculations";

const SummaryCard = ({
  title,
  summary,
  icon,
  color,
  subtitle,
  isActive,
  onPress,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={onPress}
      style={[
        styles.card,
        { borderColor: color },
        isActive && { backgroundColor: "#F6F1FB" },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${title} summary card`}
    >
      <View style={styles.header}>
        <View style={styles.titleWrap}>
          <View style={styles.iconTitleRow}>
            <Ionicons name={icon} size={20} color={color} />
            <Text style={styles.title}>{title}</Text>
          </View>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        <Ionicons
          name={isActive ? "chevron-up" : "chevron-down"}
          size={18}
          color="#6A758B"
        />
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCell}>
          <Text style={styles.statValue}>{summary.shiftCount}</Text>
          <Text style={styles.statLabel}>Shifts</Text>
        </View>
        <View style={styles.statCell}>
          <Text style={styles.statValue}>{summary.totalHours}</Text>
          <Text style={styles.statLabel}>Hours</Text>
        </View>
        <View style={styles.statCell}>
          <Text style={[styles.statValue, styles.valueEarnings]}>
            {formatCurrency(summary.totalEarningsUSD)}
          </Text>
          <Text style={styles.statLabel}>CAD</Text>
        </View>
      </View>

      <Text style={styles.phpText}>
        PHP total: P
        {summary.totalEarningsPHP.toLocaleString("en-US", {
          minimumFractionDigits: 2,
        })}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#10203A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleWrap: {
    flex: 1,
    paddingRight: 10,
  },
  iconTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: "#25324A",
  },
  subtitle: {
    marginTop: 3,
    fontSize: 12,
    color: "#6A758B",
  },
  statsRow: {
    marginTop: 12,
    borderRadius: 12,
    backgroundColor: "#F7F9FC",
    borderWidth: 1,
    borderColor: "#E3E8EF",
    paddingVertical: 10,
    paddingHorizontal: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statCell: {
    alignItems: "center",
    flex: 1,
  },
  statValue: {
    fontSize: 19,
    fontWeight: "700",
    color: "#25324A",
  },
  valueEarnings: {
    color: "#1A7F52",
    fontSize: 16,
  },
  statLabel: {
    marginTop: 3,
    fontSize: 12,
    color: "#6A758B",
  },
  phpText: {
    marginTop: 10,
    textAlign: "right",
    fontSize: 13,
    color: "#A26D1A",
    fontWeight: "600",
  },
});

export default SummaryCard;
