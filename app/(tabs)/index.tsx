import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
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
  const [viewMode, setViewMode] = useState("list");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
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
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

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
    Alert.alert("Delete Shift", "Are you sure you want to delete this shift?", [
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
          const newShifts = prev.map((s) =>
            s.id === existingId ? (updated as Shift) : s,
          );
          return newShifts.sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
          );
        });
      }
    } else {
      const newShift = await addShift(shiftData);
      if (newShift) {
        setShifts((prev) => {
          const newShifts = [newShift as Shift, ...prev];
          return newShifts.sort(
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

      const monthGroup = monthMap.get(monthKey);
      if (monthGroup) {
        monthGroup.shifts.push(shift);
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
        <View>
          <Text style={styles.appTitle}>🐚 Kounting Koral</Text>
          <Text style={styles.appSubtitle}>Proud of you always, Ica!</Text>
        </View>
      </View>

      {shifts.length === 0 ? (
        <EmptyState />
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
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
          <View style={styles.controlsRow}>
            <Text style={styles.shiftsTitle}>Your Shifts</Text>
            <TouchableOpacity
              style={styles.viewModeButton}
              onPress={() =>
                setViewMode((prev) => (prev === "list" ? "grid" : "list"))
              }
            >
              <Ionicons
                name={viewMode === "list" ? "grid-outline" : "list-outline"}
                size={18}
                color="#2D3436"
              />
              <Text style={styles.viewModeText}>
                {viewMode === "list" ? "Grid" : "List"} View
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
                  activeOpacity={0.8}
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
                    size={20}
                    color="#6B7280"
                  />
                </TouchableOpacity>

                {!isCollapsed &&
                  viewMode === "list" &&
                  monthGroup.shifts.map((shift) => (
                    <ShiftCard
                      key={shift.id}
                      shift={shift}
                      onEdit={handleEditPress}
                      onDelete={handleDeletePress}
                    />
                  ))}

                {!isCollapsed && viewMode === "grid" && (
                  <View style={styles.gridContainer}>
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
                        <Text style={styles.gridEarnings}>
                          {formatCurrency(shift.earningsUSD)}
                        </Text>
                        <View style={styles.gridActions}>
                          <TouchableOpacity
                            style={styles.gridActionButton}
                            onPress={() => handleEditPress(shift)}
                          >
                            <Ionicons
                              name="pencil-outline"
                              size={16}
                              color="#4ECDC4"
                            />
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.gridActionButton}
                            onPress={() => confirmDeletePress(shift.id)}
                          >
                            <Ionicons
                              name="trash-outline"
                              size={16}
                              color="#FF6B6B"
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
  appTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#2D3436",
    letterSpacing: -0.5,
  },
  appSubtitle: {
    fontSize: 14,
    color: "#718096",
    marginTop: 2,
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
  controlsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 10,
    marginHorizontal: 16,
  },
  shiftsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2D3436",
  },
  viewModeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  viewModeText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#2D3436",
  },
  monthSection: {
    marginBottom: 10,
  },
  monthHeader: {
    marginHorizontal: 16,
    marginBottom: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#2D3436",
  },
  monthMeta: {
    marginTop: 2,
    fontSize: 12,
    color: "#718096",
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginHorizontal: 16,
  },
  gridCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 12,
    marginBottom: 10,
  },
  gridDate: {
    fontSize: 13,
    color: "#718096",
    marginBottom: 6,
  },
  gridWorkName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 4,
  },
  gridHours: {
    fontSize: 20,
    fontWeight: "800",
    color: "#2D3436",
  },
  gridEarnings: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: "700",
    color: "#2F855A",
  },
  gridActions: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  gridActionButton: {
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 8,
    backgroundColor: "#F8F9FA",
  },
  listContent: {
    paddingBottom: 100,
  },
});
