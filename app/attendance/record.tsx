import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAttendance } from "@/context/AttendanceContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { MaterialIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

interface StudentAttendance {
  id: number;
  name: string;
  studentId: string;
  status: "present" | "absent" | "late" | null;
  notes?: string;
}

export default function RecordAttendance() {
  const { students, recordAttendance, getAttendanceForDate } = useAttendance();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [attendanceData, setAttendanceData] = useState<StudentAttendance[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadAttendanceData();
  }, [selectedDate, students]);

  const loadAttendanceData = async () => {
    const existingAttendance = await getAttendanceForDate(selectedDate);
    const existingMap = new Map<number, typeof existingAttendance[number]>(
      existingAttendance.map((a) => [a.studentId, a])
    );

    const data = students.map((student) => {
      const existing = existingMap.get(student.id);
      return {
        id: student.id,
        name: student.name,
        studentId: student.studentId,
        status: (existing?.status as "present" | "absent" | "late") || null,
        notes: existing?.notes,
      };
    });

    setAttendanceData(data);
  };

  const updateAttendanceStatus = (
    studentId: number,
    status: "present" | "absent" | "late"
  ) => {
    setAttendanceData((prev) =>
      prev.map((item) =>
        item.id === studentId ? { ...item, status } : item
      )
    );
  };

  const handleSaveAttendance = async () => {
    const markedCount = attendanceData.filter((a) => a.status).length;

    if (markedCount === 0) {
      Alert.alert("Validation Error", "Please mark at least one student");
      return;
    }

    setLoading(true);
    try {
      for (const record of attendanceData) {
        if (record.status) {
          await recordAttendance(record.id, selectedDate, record.status, record.notes);
        }
      }
      Alert.alert("Success", `Attendance recorded for ${markedCount} student(s)`);
      loadAttendanceData();
    } catch (error) {
      Alert.alert("Error", "Failed to save attendance");
    } finally {
      setLoading(false);
    }
  };

  const filteredData = attendanceData.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case "present":
        return "#10B981";
      case "absent":
        return "#EF4444";
      case "late":
        return "#F59E0B";
      default:
        return "#9CA3AF";
    }
  };

  const getStatusLabel = (status: string | null) => {
    switch (status) {
      case "present":
        return "Present";
      case "absent":
        return "Absent";
      case "late":
        return "Late";
      default:
        return "Not Marked";
    }
  };

  if (students.length === 0) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <MaterialIcons name="check-circle" size={32} color="#10B981" />
          <View style={{ marginLeft: 12 }}>
            <ThemedText style={styles.headerTitle}>Record Attendance</ThemedText>
          </View>
        </View>
        <View style={styles.emptyState}>
          <MaterialIcons name="info" size={64} color="#D1D5DB" />
          <ThemedText style={styles.emptyTitle}>No Students</ThemedText>
          <ThemedText style={styles.emptyText}>
            Add students first to record attendance
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <MaterialIcons name="check-circle" size={32} color="#10B981" />
        <View style={{ marginLeft: 12, flex: 1 }}>
          <ThemedText style={styles.headerTitle}>Record Attendance</ThemedText>
          <ThemedText style={styles.headerSubtitle}>
            Date: {new Date(selectedDate).toLocaleDateString()}
          </ThemedText>
        </View>
      </View>

      <View
        style={[
          styles.dateSelector,
          { backgroundColor: isDark ? "#1F2937" : "#F3F4F6" },
        ]}
      >
        <TouchableOpacity
          onPress={() => {
            const date = new Date(selectedDate);
            date.setDate(date.getDate() - 1);
            setSelectedDate(date.toISOString().split("T")[0]);
          }}
          style={styles.dateButton}
        >
          <MaterialIcons name="chevron-left" size={24} color="#3B82F6" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.dateDisplay}
          onPress={() => setSelectedDate(new Date().toISOString().split("T")[0])}
        >
          <MaterialIcons name="event" size={20} color="#3B82F6" />
          <ThemedText style={styles.dateText}>
            {new Date(selectedDate).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            const date = new Date(selectedDate);
            date.setDate(date.getDate() + 1);
            setSelectedDate(date.toISOString().split("T")[0]);
          }}
          style={styles.dateButton}
        >
          <MaterialIcons name="chevron-right" size={24} color="#3B82F6" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <MaterialIcons name="search" size={20} color="#9CA3AF" />
        <TextInput
          style={[
            styles.searchInput,
            { color: isDark ? "#FFF" : "#000" },
          ]}
          placeholder="Search students..."
          placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <FlatList
        data={filteredData}
        renderItem={({ item }) => (
          <View
            style={[
              styles.studentRow,
              {
                backgroundColor: isDark ? "#1F2937" : "#F9FAFB",
                borderLeftColor: getStatusColor(item.status),
              },
            ]}
          >
            <View style={styles.studentInfo}>
              <ThemedText style={styles.studentName}>{item.name}</ThemedText>
              <ThemedText style={styles.studentId}>{item.studentId}</ThemedText>
            </View>

            <View style={styles.statusButtons}>
              <TouchableOpacity
                style={[
                  styles.statusButton,
                  {
                    backgroundColor:
                      item.status === "present" ? "#10B981" : isDark ? "#374151" : "#E5E7EB",
                  },
                ]}
                onPress={() => updateAttendanceStatus(item.id, "present")}
              >
                <MaterialIcons
                  name="check"
                  size={18}
                  color={item.status === "present" ? "#FFF" : "#9CA3AF"}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.statusButton,
                  {
                    backgroundColor:
                      item.status === "late" ? "#F59E0B" : isDark ? "#374151" : "#E5E7EB",
                  },
                ]}
                onPress={() => updateAttendanceStatus(item.id, "late")}
              >
                <MaterialIcons
                  name="schedule"
                  size={18}
                  color={item.status === "late" ? "#FFF" : "#9CA3AF"}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.statusButton,
                  {
                    backgroundColor:
                      item.status === "absent" ? "#EF4444" : isDark ? "#374151" : "#E5E7EB",
                  },
                ]}
                onPress={() => updateAttendanceStatus(item.id, "absent")}
              >
                <MaterialIcons
                  name="close"
                  size={18}
                  color={item.status === "absent" ? "#FFF" : "#9CA3AF"}
                />
              </TouchableOpacity>
            </View>
          </View>
        )}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        scrollEnabled={true}
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.footer}>
        <View
          style={[
            styles.stats,
            { backgroundColor: isDark ? "#1F2937" : "#F3F4F6" },
          ]}
        >
          <View style={styles.statItem}>
            <MaterialIcons name="check" size={20} color="#10B981" />
            <ThemedText style={styles.statLabel}>
              {attendanceData.filter((a) => a.status === "present").length}
            </ThemedText>
          </View>
          <View style={styles.statItem}>
            <MaterialIcons name="schedule" size={20} color="#F59E0B" />
            <ThemedText style={styles.statLabel}>
              {attendanceData.filter((a) => a.status === "late").length}
            </ThemedText>
          </View>
          <View style={styles.statItem}>
            <MaterialIcons name="close" size={20} color="#EF4444" />
            <ThemedText style={styles.statLabel}>
              {attendanceData.filter((a) => a.status === "absent").length}
            </ThemedText>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, { opacity: loading ? 0.6 : 1 }]}
          onPress={handleSaveAttendance}
          disabled={loading}
        >
          <MaterialIcons name="save" size={24} color="#FFF" />
          <ThemedText style={styles.saveButtonText}>
            {loading ? "Saving..." : "Save Attendance"}
          </ThemedText>
        </TouchableOpacity>
      </View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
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
  dateSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    paddingHorizontal: 8,
    height: 50,
  },
  dateButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  dateDisplay: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    justifyContent: "center",
  },
  dateText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3B82F6",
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
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 160,
  },
  studentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 4,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 14,
    fontWeight: "600",
  },
  studentId: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 2,
  },
  statusButtons: {
    flexDirection: "row",
    gap: 8,
  },
  statusButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  stats: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderRadius: 8,
    paddingVertical: 12,
  },
  statItem: {
    alignItems: "center",
    gap: 4,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: "#10B981",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  saveButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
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
