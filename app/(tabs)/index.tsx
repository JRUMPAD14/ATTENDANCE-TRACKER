import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAttendance } from "@/context/AttendanceContext";
import { useAuth } from "@/context/AuthContext";
import { useTransaction } from "@/context/TransactionContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
    Alert,
    Dimensions,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View
} from "react-native";

const { width } = Dimensions.get("window");

export default function Dashboard() {
  const router = useRouter();
  const { students } = useAttendance();
  const { user, logout, isAuthenticated } = useAuth();
  const { logTransaction } = useTransaction();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // Check if user is authenticated
  if (!isAuthenticated) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.lockContainer}>
          <MaterialIcons name="lock" size={80} color="#EF4444" />
          <ThemedText style={styles.lockTitle}>Access Denied</ThemedText>
          <ThemedText style={styles.lockSubtitle}>
            You must log in first to access this dashboard
          </ThemedText>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.replace("/auth/login")}
          >
            <MaterialIcons name="login" size={24} color="#FFF" />
            <ThemedText style={styles.buttonText}>Go to Login</ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>
    );
  }

  const isTeacher = user?.role === "teacher";

  const handleLogout = async () => {
    try {
      await logTransaction("LOGOUT", "User logged out from dashboard", { userId: user?.id });
      await logout();
      router.replace("/auth/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleAddStudent = async () => {
    if (!isTeacher) {
      Alert.alert("Unauthorized", "Only teachers can add students");
      await logTransaction("UNAUTHORIZED_ACTION", "Student attempted to add student", {
        userId: user?.id,
        role: user?.role,
        action: "add_student"
      });
      return;
    }
    await logTransaction("NAVIGATE", "Teacher navigated to add student", { userId: user?.id });
    router.push("/attendance/students");
  };

  const handleMarkAttendance = async () => {
    if (!isTeacher) {
      Alert.alert("Unauthorized", "Only teachers can mark attendance");
      await logTransaction("UNAUTHORIZED_ACTION", "Student attempted to mark attendance", {
        userId: user?.id,
        role: user?.role,
        action: "mark_attendance"
      });
      return;
    }
    await logTransaction("NAVIGATE", "Teacher navigated to record attendance", { userId: user?.id });
    router.push("/attendance/record");
  };

  const handleViewReports = async () => {
    await logTransaction("NAVIGATE", `${isTeacher ? "Teacher" : "Student"} navigated to view reports`, {
      userId: user?.id,
      role: user?.role
    });
    router.push("/attendance/reports");
  };

  const stats = isTeacher
    ? [
        {
          label: "Total Students",
          value: students.length,
          icon: "people",
          color: "#3B82F6",
          action: handleAddStudent,
        },
        {
          label: "Record Attendance",
          value: "Today",
          icon: "check-circle",
          color: "#10B981",
          action: handleMarkAttendance,
        },
        {
          label: "View Reports",
          value: "Reports",
          icon: "bar-chart",
          color: "#F59E0B",
          action: handleViewReports,
        },
      ]
    : [
        {
          label: "View My Attendance",
          value: "Records",
          icon: "checklist",
          color: "#F59E0B",
          action: handleViewReports,
        },
      ];

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header with User Info and Logout */}
        <View style={[styles.header, { justifyContent: "space-between" }]}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <MaterialIcons name="event-note" size={40} color="#3B82F6" />
            <View style={{ marginLeft: 12 }}>
              <ThemedText style={styles.headerTitle}>ATTENDANCE TRACKER</ThemedText>
              <ThemedText style={styles.headerSubtitle}>
                {user?.fullName || user?.username}
              </ThemedText>
              <ThemedText style={[styles.headerRole, { color: isTeacher ? "#3B82F6" : "#10B981" }]}>
                {isTeacher ? "👨‍🏫 Teacher" : "👨‍🎓 Student"}
              </ThemedText>
            </View>
          </View>
          <TouchableOpacity
            onPress={handleLogout}
            style={styles.logoutButton}
          >
            <MaterialIcons name="logout" size={24} color="#EF4444" />
          </TouchableOpacity>
        </View>

        {/* Quick Stats */}
        {isTeacher && (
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
                onPress={stat.action}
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
        )}

        {/* Quick Actions - Teachers Only */}
        {isTeacher && (
          <>
            <ThemedText style={styles.sectionTitle}>Quick Actions</ThemedText>
            <View style={styles.actionsContainer}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleAddStudent}
              >
                <MaterialIcons name="person-add" size={32} color="#FFF" />
                <ThemedText style={styles.actionButtonText}>Add Student</ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: "#10B981" }]}
                onPress={handleMarkAttendance}
              >
                <MaterialIcons name="check" size={32} color="#FFF" />
                <ThemedText style={styles.actionButtonText}>
                  Mark Attendance
                </ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: "#F59E0B" }]}
                onPress={handleViewReports}
              >
                <MaterialIcons name="analytics" size={32} color="#FFF" />
                <ThemedText style={styles.actionButtonText}>Reports</ThemedText>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* Student View */}
        {!isTeacher && (
          <>
            <ThemedText style={styles.sectionTitle}>My Attendance</ThemedText>
            <TouchableOpacity
              style={styles.studentActionButton}
              onPress={handleViewReports}
            >
              <MaterialIcons name="checklist" size={32} color="#FFF" />
              <View style={{ flex: 1 }}>
                <ThemedText style={styles.studentButtonTitle}>View My Attendance Records</ThemedText>
                <ThemedText style={styles.studentButtonSubtitle}>Check your attendance history</ThemedText>
              </View>
              <MaterialIcons name="chevron-right" size={24} color="#FFF" />
            </TouchableOpacity>
          </>
        )}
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
  lockContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  lockTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 8,
  },
  lockSubtitle: {
    fontSize: 14,
    opacity: 0.6,
    textAlign: "center",
    marginBottom: 30,
  },
  loginButton: {
    backgroundColor: "#3B82F6",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 8,
    gap: 8,
  },
  buttonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    paddingVertical: 8,
  },
  logoutButton: {
    padding: 8,
    borderRadius: 8,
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
  headerRole: {
    fontSize: 11,
    fontWeight: "600",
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
  studentActionButton: {
    backgroundColor: "#F59E0B",
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    gap: 16,
  },
  studentButtonTitle: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  studentButtonSubtitle: {
    color: "#FFF",
    fontSize: 12,
    opacity: 0.8,
    marginTop: 4,
  },
  infoCard: {
    flexDirection: "row",
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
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
