import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AddShiftModal from "../../components/AddShiftModal";
import EmptyState from "../../components/EmptyState";
import FloatingActionButton from "../../components/FloatingActionButton";
import ShiftCard from "../../components/ShiftCard";
import {
    addShift,
    deleteShift,
    getSettings,
    getShifts,
    updateShift,
} from "../../storage/shiftStorage";
import { formatCurrency } from "../../utils/calculations";

type Shift = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  adjustedHours?: number;
  breakMinutes?: number;
  originalHours?: number;
  hourlyRate: number;
  earningsUSD: number;
  earningsPHP: number;
  conversionRate: number;
  workName?: string;
  notes?: string;
};

type MonthGroup = {
  key: string;
  label: string;
  sortDate: Date;
  shifts: Shift[];
};

const colors = {
  bg: "#F4F6F8",
  card: "#FFFFFF",
  ink: "#25324A",
  subtext: "#6A758B",
  border: "#E3E8EF",
  accent: "#967BB6",
};

export default function HomeScreen() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingShift, setEditingShift] = useState<Shift | null>(null);
  const [collapsedMonths, setCollapsedMonths] = useState<
    Record<string, boolean>
  >({});
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  const loadData = useCallback(async () => {
    try {
      const [loadedShifts, loadedSettings] = await Promise.all([
        getShifts(),
        getSettings(),
      ]);

      const sortedShifts = (loadedShifts as Shift[]).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      );

      setShifts(sortedShifts);
      setSettings(loadedSettings);
    } catch (error) {
      console.error("Error loading data:", error);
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

  const handleAddPress = () => {
    setEditingShift(null);
    setModalVisible(true);
  };

  const handleEditPress = (shift: Shift) => {
    setEditingShift(shift);
    setModalVisible(true);
  };

  const handleDeletePress = async (shiftId: string) => {
    const success = await deleteShift(shiftId);
    if (success) {
      setShifts((prev) => prev.filter((s) => s.id !== shiftId));
    }
  };

  const confirmDeletePress = (shiftId: string) => {
    Alert.alert("Delete shift", "Are you sure you want to delete this shift?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => handleDeletePress(shiftId),
      },
    ]);
  };

  const handleSaveShift = async (shiftData: Shift, existingId?: string) => {
    if (existingId) {
      const updated = await updateShift(existingId, shiftData);
      if (updated) {
        setShifts((prev) => {
          const next = prev.map((s) =>
            s.id === existingId ? (updated as Shift) : s,
          );
          return next.sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
          );
        });
      }
    } else {
      const created = await addShift(shiftData);
      if (created) {
        setShifts((prev) => {
          const next = [created as Shift, ...prev];
          return next.sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
          );
        });
      }
    }

    setModalVisible(false);
    setEditingShift(null);
  };

  const groupedShifts = useMemo(() => {
    const monthMap = new Map<string, MonthGroup>();

    shifts.forEach((shift) => {
      const shiftDate = new Date(shift.date);
      const monthKey = `${shiftDate.getFullYear()}-${String(shiftDate.getMonth() + 1).padStart(2, "0")}`;

      if (!monthMap.has(monthKey)) {
        monthMap.set(monthKey, {
          key: monthKey,
          label: shiftDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          }),
          sortDate: new Date(shiftDate.getFullYear(), shiftDate.getMonth(), 1),
          shifts: [],
        });
      }

      const month = monthMap.get(monthKey);
      if (month) {
        month.shifts.push(shift);
      }
    });

    return Array.from(monthMap.values()).sort(
      (a, b) => b.sortDate.getTime() - a.sortDate.getTime(),
    );
  }, [shifts]);

  useEffect(() => {
    setCollapsedMonths((prev) => {
      const next = { ...prev };
      groupedShifts.forEach((month) => {
        if (typeof next[month.key] === "undefined") {
          next[month.key] = false;
        }
      });
      return next;
    });
  }, [groupedShifts]);

  const toggleMonth = (monthKey: string) => {
    setCollapsedMonths((prev) => ({
      ...prev,
      [monthKey]: !prev[monthKey],
    }));
  };

  const totalEarnings = useMemo(
    () => shifts.reduce((sum, shift) => sum + (shift.earningsUSD || 0), 0),
    [shifts],
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bg} />

      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Kounting Koral</Text>
          <Text style={styles.koralMark}>🪸</Text>
        </View>
        <Text style={styles.subtitle}>Proud of you always, Ica!</Text>

        <View style={styles.headerStats}>
          <View style={styles.headerStatCard}>
            <Text style={styles.headerStatLabel}>Shifts</Text>
            <Text style={styles.headerStatValue}>{shifts.length}</Text>
          </View>
          <View style={styles.headerStatCard}>
            <Text style={styles.headerStatLabel}>Total CAD</Text>
            <Text style={styles.headerStatValue}>
              {formatCurrency(totalEarnings)}
            </Text>
          </View>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loadingWrap}>
          <Text style={styles.loadingText}>Loading shifts...</Text>
        </View>
      ) : shifts.length === 0 ? (
        <EmptyState />
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.accent]}
              tintColor={colors.accent}
            />
          }
        >
          <View style={styles.controlsRow}>
            <Text style={styles.sectionTitle}>Your Shifts</Text>
            <TouchableOpacity
              style={styles.toggleViewButton}
              onPress={() =>
                setViewMode((prev) => (prev === "list" ? "grid" : "list"))
              }
            >
              <Ionicons
                name={viewMode === "list" ? "grid-outline" : "list-outline"}
                size={16}
                color={colors.ink}
              />
              <Text style={styles.toggleViewText}>
                {viewMode === "list" ? "Grid" : "List"}
              </Text>
            </TouchableOpacity>
          </View>

          {groupedShifts.map((monthGroup) => {
            const isCollapsed = collapsedMonths[monthGroup.key];
            return (
              <View key={monthGroup.key} style={styles.monthSection}>
                <TouchableOpacity
                  onPress={() => toggleMonth(monthGroup.key)}
                  style={styles.monthHeader}
                >
                  <View>
                    <Text style={styles.monthTitle}>{monthGroup.label}</Text>
                    <Text style={styles.monthMeta}>
                      {monthGroup.shifts.length}{" "}
                      {monthGroup.shifts.length === 1 ? "shift" : "shifts"}
                    </Text>
                  </View>
                  <Ionicons
                    name={isCollapsed ? "chevron-down" : "chevron-up"}
                    size={18}
                    color={colors.subtext}
                  />
                </TouchableOpacity>

                {!isCollapsed && viewMode === "list" && (
                  <View style={styles.listStack}>
                    {monthGroup.shifts.map((shift) => (
                      <ShiftCard
                        key={shift.id}
                        shift={shift}
                        onEdit={handleEditPress}
                        onDelete={handleDeletePress}
                      />
                    ))}
                  </View>
                )}

                {!isCollapsed && viewMode === "grid" && (
                  <View style={styles.gridWrap}>
                    {monthGroup.shifts.map((shift) => (
                      <View key={shift.id} style={styles.gridCard}>
                        <Text style={styles.gridWorkName} numberOfLines={1}>
                          {shift.workName || "Work not set"}
                        </Text>
                        <Text style={styles.gridDate}>
                          {new Date(shift.date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </Text>
                        <Text style={styles.gridHours}>
                          {shift.totalHours}h
                        </Text>
                        <Text style={styles.gridPay}>
                          {formatCurrency(shift.earningsUSD)}
                        </Text>
                        <Text style={styles.gridPayPhp}>
                          P
                          {shift.earningsPHP.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </Text>
                        <View style={styles.gridActions}>
                          <TouchableOpacity
                            style={styles.gridActionButton}
                            onPress={() => handleEditPress(shift)}
                          >
                            <Ionicons
                              name="create-outline"
                              size={15}
                              color={colors.accent}
                            />
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.gridActionButton}
                            onPress={() => confirmDeletePress(shift.id)}
                          >
                            <Ionicons
                              name="trash-outline"
                              size={15}
                              color="#D72638"
                            />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}

      <FloatingActionButton onPress={handleAddPress} />

      <AddShiftModal
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setEditingShift(null);
        }}
        onSave={handleSaveShift}
        editingShift={editingShift}
        settings={settings}
      />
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
    paddingTop: 6,
    paddingBottom: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: colors.ink,
    letterSpacing: -0.5,
  },
  koralMark: {
    fontSize: 24,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 14,
    color: colors.subtext,
  },
  headerStats: {
    marginTop: 12,
    flexDirection: "row",
    gap: 10,
  },
  headerStatCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 10,
  },
  headerStatLabel: {
    color: colors.subtext,
    fontSize: 12,
    marginBottom: 3,
  },
  headerStatValue: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "700",
  },
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    fontSize: 15,
    color: colors.subtext,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 130,
  },
  controlsRow: {
    marginTop: 4,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.ink,
  },
  toggleViewButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: colors.card,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  toggleViewText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: "700",
  },
  monthSection: {
    marginBottom: 12,
  },
  monthHeader: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.card,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  monthTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.ink,
  },
  monthMeta: {
    marginTop: 2,
    fontSize: 12,
    color: colors.subtext,
  },
  listStack: {
    marginTop: 10,
  },
  gridWrap: {
    marginTop: 10,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
  },
  gridCard: {
    width: "48%",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 10,
  },
  gridWorkName: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.ink,
  },
  gridDate: {
    marginTop: 4,
    fontSize: 12,
    color: colors.subtext,
  },
  gridHours: {
    marginTop: 8,
    fontSize: 19,
    fontWeight: "800",
    color: colors.ink,
  },
  gridPay: {
    marginTop: 2,
    fontSize: 14,
    color: "#1A7F52",
    fontWeight: "700",
  },
  gridPayPhp: {
    marginTop: 2,
    fontSize: 12,
    color: "#A26D1A",
    fontWeight: "700",
  },
  gridActions: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  gridActionButton: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: "#F4F7FA",
    alignItems: "center",
    justifyContent: "center",
  },
});
