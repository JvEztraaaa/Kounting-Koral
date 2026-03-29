import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useMemo, useState } from "react";
import {
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import InsightShiftCard from "../../components/InsightShiftCard";
import SummaryCard from "../../components/SummaryCard";
import { getShifts } from "../../storage/shiftStorage";
import {
    calculateMonthlySummary,
    calculateWeeklySummary,
    filterShiftsFromDate,
    getStartOfCurrentMonth,
    getStartOfCurrentWeek,
} from "../../utils/calculations";

const LAVENDER = "#967BB6";

const formatMonthDay = (date: Date) => {
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
};

const formatMonthLabel = (date: Date) => {
  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
};

type Shift = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  workName?: string;
  totalHours: number;
  breakMinutes?: number;
  earningsUSD: number;
  earningsPHP: number;
};

export default function SummaryScreen() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedSection, setExpandedSection] = useState<
    "week" | "month" | null
  >(null);

  const loadData = useCallback(async () => {
    try {
      const loadedShifts = await getShifts();
      const sortedShifts = (loadedShifts as Shift[]).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );
      setShifts(sortedShifts);
    } catch (error) {
      console.error("Error loading summary data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const weeklySummary = useMemo(() => calculateWeeklySummary(shifts), [shifts]);
  const monthlySummary = useMemo(
    () => calculateMonthlySummary(shifts),
    [shifts],
  );

  const weeklyShifts = useMemo(
    () => filterShiftsFromDate(shifts, getStartOfCurrentWeek()),
    [shifts],
  );
  const monthlyShifts = useMemo(
    () => filterShiftsFromDate(shifts, getStartOfCurrentMonth()),
    [shifts],
  );

  const detailShifts =
    expandedSection === "week" ? weeklyShifts : monthlyShifts;

  const weekCoverageLabel = useMemo(() => {
    const weekStart = getStartOfCurrentWeek();
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    return `${formatMonthDay(weekStart)} - ${formatMonthDay(weekEnd)}`;
  }, []);

  const monthCoverageLabel = useMemo(() => {
    const monthStart = getStartOfCurrentMonth();
    const monthEnd = new Date(
      monthStart.getFullYear(),
      monthStart.getMonth() + 1,
      0,
    );
    return `${formatMonthLabel(monthStart)} (${formatMonthDay(monthStart)} - ${formatMonthDay(monthEnd)})`;
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#F4F6F8" />

      <View style={styles.header}>
        <Text style={styles.title}>Insights</Text>
        <Text style={styles.subtitle}>
          Tap a card to see its included shifts
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[LAVENDER]}
            tintColor={LAVENDER}
          />
        }
      >
        <SummaryCard
          title="This Week"
          subtitle={weekCoverageLabel}
          summary={weeklySummary}
          icon="calendar-outline"
          color={LAVENDER}
          isActive={expandedSection === "week"}
          onPress={() =>
            setExpandedSection((prev) => (prev === "week" ? null : "week"))
          }
        />

        {expandedSection === "week" && (
          <View style={styles.detailSection}>
            <Text style={styles.detailTitle}>Shifts Included This Week</Text>
            {weeklyShifts.length === 0 ? (
              <Text style={styles.emptyText}>
                No shifts logged for this week yet.
              </Text>
            ) : (
              weeklyShifts.map((shift) => (
                <InsightShiftCard key={shift.id} shift={shift} />
              ))
            )}
          </View>
        )}

        <SummaryCard
          title="This Month"
          subtitle={monthCoverageLabel}
          summary={monthlySummary}
          icon="stats-chart-outline"
          color={LAVENDER}
          isActive={expandedSection === "month"}
          onPress={() =>
            setExpandedSection((prev) => (prev === "month" ? null : "month"))
          }
        />

        {expandedSection === "month" && (
          <View style={styles.detailSection}>
            <Text style={styles.detailTitle}>Shifts Included This Month</Text>
            {monthlyShifts.length === 0 ? (
              <Text style={styles.emptyText}>
                No shifts logged for this month yet.
              </Text>
            ) : (
              monthlyShifts.map((shift) => (
                <InsightShiftCard key={shift.id} shift={shift} />
              ))
            )}
          </View>
        )}

        {!isLoading && expandedSection && detailShifts.length > 0 && (
          <Text style={styles.hintText}>
            Tap the card again to collapse details.
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6F8",
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#25324A",
    letterSpacing: -0.4,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 14,
    color: "#6A758B",
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  detailSection: {
    marginBottom: 10,
    marginTop: -2,
    padding: 10,
    borderRadius: 14,
    backgroundColor: "#EFF3F9",
    borderWidth: 1,
    borderColor: "#DEE5EE",
  },
  detailTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#25324A",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 13,
    color: "#6A758B",
    paddingVertical: 6,
  },
  hintText: {
    marginTop: 4,
    textAlign: "center",
    color: "#6A758B",
    fontSize: 12,
  },
});
