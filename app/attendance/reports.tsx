import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAttendance } from "@/context/AttendanceContext";
import { useAuth } from "@/context/AuthContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    FlatList,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

interface AttendanceStats {
  id: number;
  name: string;
  present: number;
  absent: number;
  late: number;
  total: number;
}

export default function Reports() {
  const { getAttendanceStats } = useAttendance();
  const { logout } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [stats, setStats] = useState<AttendanceStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRange, setSelectedRange] = useState("30days");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadStats();
  }, [selectedRange]);

  const getDateRange = () => {
    const endDate = new Date();
    const startDate = new Date();

    switch (selectedRange) {
      case "7days":
        startDate.setDate(endDate.getDate() - 7);
        break;
      case "30days":
        startDate.setDate(endDate.getDate() - 30);
        break;
      case "90days":
        startDate.setDate(endDate.getDate() - 90);
        break;
      case "alltime":
        startDate.setFullYear(2020);
        break;
      default:
        startDate.setDate(endDate.getDate() - 30);
    }

    return {
      start: startDate.toISOString().split("T")[0],
      end: endDate.toISOString().split("T")[0],
    };
  };

  const loadStats = async () => {
    setLoading(true);
    try {
      const { start, end } = getDateRange();
      const data = await getAttendanceStats(start, end);
      setStats(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading stats:", error);
      setStats([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredStats = stats.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const calculateAttendancePercentage = (student: AttendanceStats) => {
    if (student.total === 0) return 0;
    return Math.round(((student.present + student.late * 0.5) / student.total) * 100);
  };

  const getPercentageColor = (percentage: number) => {
    if (percentage >= 80) return "#10B981";
    if (percentage >= 60) return "#F59E0B";
    return "#EF4444";
  };

  const renderStatCard = ({ item }: { item: AttendanceStats }) => {
    const percentage = calculateAttendancePercentage(item);

    return (
      <View
        style={[
          styles.statCard,
          { backgroundColor: isDark ? "#1F2937" : "#F9FAFB" },
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.studentInfo}>
            <MaterialIcons name="person" size={28} color="#3B82F6" />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <ThemedText style={styles.studentName}>{item.name}</ThemedText>
              <ThemedText style={styles.attendanceInfo}>
                {item.total} days recorded
              </ThemedText>
            </View>
          </View>
          <View
            style={[
              styles.percentageBadge,
              { backgroundColor: getPercentageColor(percentage) },
            ]}
          >
            <ThemedText style={styles.percentageText}>{percentage}%</ThemedText>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCell}>
            <MaterialIcons name="check-circle" size={20} color="#10B981" />
            <ThemedText style={styles.statValue}>{item.present}</ThemedText>
            <ThemedText style={styles.statLabel}>Present</ThemedText>
          </View>

          <View style={styles.statCell}>
            <MaterialIcons name="schedule" size={20} color="#F59E0B" />
            <ThemedText style={styles.statValue}>{item.late}</ThemedText>
            <ThemedText style={styles.statLabel}>Late</ThemedText>
          </View>

          <View style={styles.statCell}>
            <MaterialIcons name="cancel" size={20} color="#EF4444" />
            <ThemedText style={styles.statValue}>{item.absent}</ThemedText>
            <ThemedText style={styles.statLabel}>Absent</ThemedText>
          </View>
        </View>

        <View style={styles.progressBarContainer}>
          <View
            style={[
              styles.progressBar,
              {
                width: `${(item.present / item.total) * 100 || 0}%`,
                backgroundColor: "#10B981",
              },
            ]}
          />
          <View
            style={[
              styles.progressBar,
              {
                width: `${(item.late / item.total) * 100 || 0}%`,
                backgroundColor: "#F59E0B",
              },
            ]}
          />
          <View
            style={[
              styles.progressBar,
              {
                width: `${(item.absent / item.total) * 100 || 0}%`,
                backgroundColor: "#EF4444",
              },
            ]}
          />
        </View>
      </View>
    );
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/auth/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { justifyContent: "space-between" }]}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <MaterialIcons name="assessment" size={32} color="#F59E0B" />
          <View style={{ marginLeft: 12 }}>
            <ThemedText style={styles.headerTitle}>Reports</ThemedText>
            <ThemedText style={styles.headerSubtitle}>Attendance Analytics</ThemedText>
          </View>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <MaterialIcons name="logout" size={24} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {/* Range Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.rangeSelector}
        contentContainerStyle={styles.rangeSelectorContent}
      >
        {[
          { label: "7 Days", value: "7days" },
          { label: "30 Days", value: "30days" },
          { label: "90 Days", value: "90days" },
          { label: "All Time", value: "alltime" },
        ].map((range) => (
          <TouchableOpacity
            key={range.value}
            style={[
              styles.rangeButton,
              {
                backgroundColor:
                  selectedRange === range.value
                    ? "#F59E0B"
                    : isDark
                      ? "#1F2937"
                      : "#F3F4F6",
              },
            ]}
            onPress={() => setSelectedRange(range.value)}
          >
            <ThemedText
              style={[
                styles.rangeButtonText,
                {
                  color:
                    selectedRange === range.value ? "#FFF" : isDark ? "#E5E7EB" : "#374151",
                },
              ]}
            >
              {range.label}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Search */}
      <View style={styles.searchContainer}>
        <MaterialIcons name="search" size={20} color="#9CA3AF" />
        <TextInput
          style={[
            styles.searchInput,
            { color: isDark ? "#FFF" : "#000" },
          ]}
          placeholder="Search student..."
          placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Summary Stats */}
      {stats.length > 0 && (
        <View
          style={[
            styles.summaryContainer,
            { backgroundColor: isDark ? "#1F2937" : "#F0F9FF" },
          ]}
        >
          <View style={styles.summaryItem}>
            <ThemedText style={styles.summaryLabel}>Avg Attendance</ThemedText>
            <ThemedText style={styles.summaryValue}>
              {stats.length > 0
                ? Math.round(
                    stats.reduce(
                      (sum, s) =>
                        sum + calculateAttendancePercentage(s),
                      0
                    ) / stats.length
                  )
                : 0}
              %
            </ThemedText>
          </View>
          <View style={styles.summaryItem}>
            <ThemedText style={styles.summaryLabel}>Total Students</ThemedText>
            <ThemedText style={styles.summaryValue}>{stats.length}</ThemedText>
          </View>
          <View style={styles.summaryItem}>
            <ThemedText style={styles.summaryLabel}>Total Days</ThemedText>
            <ThemedText style={styles.summaryValue}>
              {Math.max(...stats.map((s) => s.total), 0)}
            </ThemedText>
          </View>
        </View>
      )}

      {/* Reports List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ThemedText>Loading reports...</ThemedText>
        </View>
      ) : filteredStats.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialIcons name="assessment" size={64} color="#D1D5DB" />
          <ThemedText style={styles.emptyTitle}>No Data</ThemedText>
          <ThemedText style={styles.emptyText}>
            No attendance records found for this period
          </ThemedText>
        </View>
      ) : (
        <FlatList
          data={filteredStats}
          renderItem={renderStatCard}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          scrollEnabled={true}
          showsVerticalScrollIndicator={false}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  logoutButton: {
    padding: 8,
    borderRadius: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  headerSubtitle: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 2,
  },
  rangeSelector: {
    maxHeight: 50,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  rangeSelectorContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  rangeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  rangeButtonText: {
    fontSize: 12,
    fontWeight: "600",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  searchInput: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    fontSize: 14,
  },
  summaryContainer: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 12,
    opacity: 0.6,
    fontWeight: "500",
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  statCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  studentInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: "600",
  },
  attendanceInfo: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 2,
  },
  percentageBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  percentageText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  statCell: {
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "bold",
  },
  statLabel: {
    fontSize: 11,
    opacity: 0.6,
  },
  progressBarContainer: {
    flexDirection: "row",
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
    backgroundColor: "#E5E7EB",
  },
  progressBar: {
    height: "100%",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 8,
  },
});
