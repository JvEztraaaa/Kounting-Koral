import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import AddShiftModal from "../../components/AddShiftModal";
import EmptyState from "../../components/EmptyState";
import FloatingActionButton from "../../components/FloatingActionButton";
import ShiftCard from "../../components/ShiftCard";
import SummaryCard from "../../components/SummaryCard";
import {
  addShift,
  deleteShift,
  getSettings,
  getShifts,
  updateShift,
} from "../../storage/shiftStorage";
import {
  calculateMonthlySummary,
  calculateWeeklySummary,
} from "../../utils/calculations";

export default function HomeScreen() {
  const [shifts, setShifts] = useState([]);
  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingShift, setEditingShift] = useState(null);
  const [showSummary, setShowSummary] = useState(true);

  // Load data on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [loadedShifts, loadedSettings] = await Promise.all([
        getShifts(),
        getSettings(),
      ]);

      // Sort shifts by date (most recent first)
      const sortedShifts = loadedShifts.sort(
        (a, b) => new Date(b.date) - new Date(a.date),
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

  const handleEditPress = (shift) => {
    setEditingShift(shift);
    setModalVisible(true);
  };

  const handleDeletePress = async (shiftId) => {
    const success = await deleteShift(shiftId);
    if (success) {
      setShifts((prev) => prev.filter((s) => s.id !== shiftId));
    }
  };

  const handleSaveShift = async (shiftData, existingId) => {
    if (existingId) {
      // Update existing shift
      const updated = await updateShift(existingId, shiftData);
      if (updated) {
        setShifts((prev) => {
          const newShifts = prev.map((s) =>
            s.id === existingId ? updated : s,
          );
          return newShifts.sort((a, b) => new Date(b.date) - new Date(a.date));
        });
      }
    } else {
      // Add new shift
      const newShift = await addShift(shiftData);
      if (newShift) {
        setShifts((prev) => {
          const newShifts = [newShift, ...prev];
          return newShifts.sort((a, b) => new Date(b.date) - new Date(a.date));
        });
      }
    }
    setModalVisible(false);
    setEditingShift(null);
  };

  const weeklySummary = calculateWeeklySummary(shifts);
  const monthlySummary = calculateMonthlySummary(shifts);

  const renderHeader = () => {
    if (shifts.length === 0) return null;

    return (
      <View style={styles.summaryContainer}>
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
        <Text style={styles.shiftsTitle}>Your Shifts</Text>
      </View>
    );
  };

  const renderShift = ({ item }) => (
    <ShiftCard
      shift={item}
      onEdit={handleEditPress}
      onDelete={handleDeletePress}
    />
  );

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

      {/* App Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.appTitle}>🐚 Kounting Koral</Text>
          <Text style={styles.appSubtitle}>Proud of you always, Ica!</Text>
        </View>
      </View>

      {/* Main Content */}
      {shifts.length === 0 ? (
        <EmptyState />
      ) : (
        <FlatList
          data={shifts}
          renderItem={renderShift}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={renderHeader}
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
        />
      )}

      {/* Floating Action Button */}
      <FloatingActionButton onPress={handleAddPress} />

      {/* Add/Edit Modal */}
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
    paddingTop: 16,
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
  summaryContainer: {
    paddingTop: 16,
  },
  shiftsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2D3436",
    marginTop: 20,
    marginBottom: 8,
    marginHorizontal: 16,
  },
  listContent: {
    paddingBottom: 100,
  },
});
