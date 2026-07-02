import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAttendance } from "@/context/AttendanceContext";
import { useAuth } from "@/context/AuthContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Alert,
    Dimensions,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

const { width } = Dimensions.get("window");

export default function Dashboard() {
  const router = useRouter();
  const { students, addStudent } = useAttendance();
  const { user, logout } = useAuth();
  const isTeacher = user?.role === "teacher";
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [showAddForm, setShowAddForm] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentId, setNewStudentId] = useState("");
  const [newStudentEmail, setNewStudentEmail] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/auth/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleAddStudent = async () => {
    if (!newStudentName.trim() || !newStudentId.trim()) {
      Alert.alert("Validation Error", "Name and Student ID are required");
      return;
    }

    setIsSaving(true);
    try {
      await addStudent(newStudentName.trim(), newStudentId.trim(), newStudentEmail.trim() || undefined);
      Alert.alert("Success", "Student added successfully");
      setNewStudentName("");
      setNewStudentId("");
      setNewStudentEmail("");
      setShowAddForm(false);
    } catch (error) {
      Alert.alert("Error", "Failed to add student");
    } finally {
      setIsSaving(false);
    }
  };

  const stats = [
    {
      label: "Total Students",
      value: students.length,
      icon: "people",
      color: "#3B82F6",
      route: "/attendance/students",
    },
    {
      label: "Record Attendance",
      value: "Today",
      icon: "check-circle",
      color: "#10B981",
      route: "/attendance/record",
    },
    {
      label: "View Reports",
      value: "Reports",
      icon: "bar-chart",
      color: "#F59E0B",
      route: "/attendance/reports",
    },
  ];

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={[styles.header, { justifyContent: "space-between" }] }>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <MaterialIcons name="event-note" size={40} color="#3B82F6" />
            <View style={{ marginLeft: 12 }}>
              <ThemedText style={styles.headerTitle}>Attendance System</ThemedText>
              <ThemedText style={styles.headerSubtitle}>
                Track and manage attendance
              </ThemedText>
            </View>
          </View>
          {isTeacher && (
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <MaterialIcons name="logout" size={20} color="#FFF" />
              <ThemedText style={styles.logoutButtonText}>Log out</ThemedText>
            </TouchableOpacity>
          )}
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          {stats.map((stat, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.statCard,
                {
                  backgroundColor: isDark ? "#1F2937" : "#F3F4F6",
                  borderLeftColor: stat.color,
                },
              ]}
              onPress={() => router.push(stat.route as any)}
              activeOpacity={0.7}
            >
              <View style={styles.statIconContainer}>
                <MaterialIcons name={stat.icon as any} size={28} color={stat.color} />
              </View>
              <View style={styles.statContent}>
                <ThemedText style={styles.statLabel}>{stat.label}</ThemedText>
                <ThemedText style={styles.statValue}>{stat.value}</ThemedText>
              </View>
              <MaterialIcons name="chevron-right" size={24} color="#9CA3AF" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Actions */}
        <ThemedText style={styles.sectionTitle}>Quick Actions</ThemedText>
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setShowAddForm((prev) => !prev)}
          >
            <MaterialIcons name="person-add" size={32} color="#FFF" />
            <ThemedText style={styles.actionButtonText}>Add Student</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: "#10B981" }]}
            onPress={() => router.push("/attendance/record")}
          >
            <MaterialIcons name="check" size={32} color="#FFF" />
            <ThemedText style={styles.actionButtonText}>
              Mark Attendance
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: "#F59E0B" }]}
            onPress={() => router.push("/attendance/reports")}
          >
            <MaterialIcons name="analytics" size={32} color="#FFF" />
            <ThemedText style={styles.actionButtonText}>Reports</ThemedText>
          </TouchableOpacity>
        </View>

        {showAddForm && (
          <View
            style={[
              styles.inlineForm,
              {
                backgroundColor: isDark ? "#111827" : "#FFF",
                borderColor: isDark ? "#374151" : "#E5E7EB",
              },
            ]}
          >
            <ThemedText style={styles.sectionTitle}>Add New Student</ThemedText>
            <TextInput
              style={[styles.input, { marginBottom: 12 }]}
              placeholder="Full Name"
              placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
              value={newStudentName}
              onChangeText={setNewStudentName}
            />
            <TextInput
              style={[styles.input, { marginBottom: 12 }]}
              placeholder="Student ID"
              placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
              value={newStudentId}
              onChangeText={setNewStudentId}
            />
            <TextInput
              style={[styles.input, { marginBottom: 12 }]}
              placeholder="Email"
              placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
              value={newStudentEmail}
              onChangeText={setNewStudentEmail}
            />
            <TouchableOpacity
              style={[
                styles.submitButton,
                { opacity: isSaving ? 0.6 : 1 },
              ]}
              onPress={handleAddStudent}
              disabled={isSaving}
            >
              <MaterialIcons name="check" size={24} color="#FFF" />
              <ThemedText style={styles.submitButtonText}>
                {isSaving ? "Saving..." : "Add Student"}
              </ThemedText>
            </TouchableOpacity>
          </View>
        )}

        {/* Info Card */}
        <View
          style={[
            styles.infoCard,
            { backgroundColor: isDark ? "#1F2937" : "#EFF6FF" },
          ]}
        >
          <MaterialIcons name="info" size={24} color="#3B82F6" />
          <View style={{ marginLeft: 12, flex: 1 }}>
            <ThemedText style={styles.infoTitle}>Getting Started</ThemedText>
            <ThemedText style={styles.infoText}>
              Add students to your class, then record daily attendance and view
              detailed reports.
            </ThemedText>
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    paddingVertical: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  headerSubtitle: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 2,
  },
  statsContainer: {
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
  },
  statIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(59, 130, 246, 0.1)",
  },
  statContent: {
    flex: 1,
    marginLeft: 16,
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.6,
    fontWeight: "500",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 12,
    marginTop: 8,
  },
  actionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
    gap: 12,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#EF4444",
    gap: 8,
  },
  logoutButtonText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
  },
  actionButton: {
    flex: 1,
    backgroundColor: "#3B82F6",
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  actionButtonText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  input: {
    height: 48,
    width: "100%",
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#F9FAFB",
    color: "#111827",
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#3B82F6",
    gap: 8,
    marginTop: 8,
  },
  submitButtonText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "700",
  },
  infoCard: {
    flexDirection: "row",
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  inlineForm: {
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
    color: "#3B82F6",
  },
  infoText: {
    fontSize: 12,
    opacity: 0.7,
    lineHeight: 16,
  },
});
