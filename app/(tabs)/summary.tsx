import React, { useCallback, useEffect, useState } from "react";
import {
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from "react-native";
import SummaryCard from "../../components/SummaryCard";
import { getShifts } from "../../storage/shiftStorage";
import {
    calculateMonthlySummary,
    calculateWeeklySummary,
} from "../../utils/calculations";

type Shift = {
  date: string;
  totalHours: number;
  earningsUSD: number;
  earningsPHP: number;
};

export default function SummaryScreen() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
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
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  const weeklySummary = calculateWeeklySummary(shifts);
  const monthlySummary = calculateMonthlySummary(shifts);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />

      <View style={styles.header}>
        <Text style={styles.title}>Insights</Text>
        <Text style={styles.subtitle}>Your weekly and monthly progress</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#FF6B6B"]}
            tintColor="#FF6B6B"
          />
        }
      >
        <SummaryCard
          title="This Week"
          summary={weeklySummary}
          icon="calendar-outline"
          color="#6C5CE7"
        />
        <SummaryCard
          title="This Month"
          summary={monthlySummary}
          icon="calendar"
          color="#00B894"
        />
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
    paddingTop: 28,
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
    paddingTop: 10,
    paddingBottom: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: "#718096",
  },
});
