import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { formatCurrency } from "../utils/calculations";

const SummaryCard = ({ title, summary, icon, color }) => {
  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <View style={styles.header}>
        <Ionicons name={icon} size={22} color={color} />
        <Text style={styles.title}>{title}</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{summary.shiftCount}</Text>
          <Text style={styles.statLabel}>Shifts</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.statItem}>
          <Text style={styles.statValue}>{summary.totalHours}</Text>
          <Text style={styles.statLabel}>Hours</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.statItem}>
          <Text style={[styles.statValue, styles.earningsValue]}>
            {formatCurrency(summary.totalEarningsUSD)}
          </Text>
          <Text style={styles.statLabel}>CAD</Text>
        </View>
      </View>

      <View style={styles.phpContainer}>
        <Text style={styles.phpLabel}>Total in PHP:</Text>
        <Text style={styles.phpValue}>
          ₱
          {summary.totalEarningsPHP.toLocaleString("en-US", {
            minimumFractionDigits: 2,
          })}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    borderLeftWidth: 4,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2D3436",
    marginLeft: 8,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
    padding: 14,
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#2D3436",
  },
  earningsValue: {
    color: "#2F855A",
  },
  statLabel: {
    fontSize: 12,
    color: "#718096",
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 30,
    backgroundColor: "#E2E8F0",
  },
  phpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  phpLabel: {
    fontSize: 14,
    color: "#718096",
  },
  phpValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#D69E2E",
  },
});

export default SummaryCard;
