import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAttendance } from "@/context/AttendanceContext";
import { useAuth } from "@/context/AuthContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { MaterialIcons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import {
    Alert,
    Animated,
    Dimensions,
    FlatList,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const { height } = Dimensions.get("window");

export default function Students() {
  const { students, addStudent, deleteStudent, updateStudent } =
    useAttendance();
  const { user } = useAuth();
  const isTeacher = user?.role === "teacher";
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    studentId: "",
    email: "",
  });
  const [loading, setLoading] = useState(false);
  const slideAnim = useRef(new Animated.Value(height)).current;

  const resetForm = () => {
    setFormData({ name: "", studentId: "", email: "" });
    setEditingId(null);
  };

  const openForm = () => {
    if (!isTeacher) {
      Alert.alert("Unauthorized", "Only teachers can add students.");
      return;
    }

    if (showForm) {
      return;
    }

    setShowForm(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeForm = () => {
    Animated.timing(slideAnim, {
      toValue: height,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowForm(false);
      resetForm();
    });
  };

  const toggleForm = () => {
    if (showForm) {
      closeForm();
    } else {
      openForm();
    }
  };

  const handleSaveStudent = async () => {
    if (!formData.name.trim() || !formData.studentId.trim()) {
      Alert.alert("Validation Error", "Name and Student ID are required");
      return;
    }

    if (!isTeacher) {
      Alert.alert("Unauthorized", "Only teachers can add students.");
      return;
    }

    setLoading(true);
    try {
      if (editingId) {
        await updateStudent(editingId, formData.name, formData.email);
        Alert.alert("Success", "Student updated successfully");
      } else {
        await addStudent(formData.name, formData.studentId, formData.email);
        Alert.alert("Success", "Student added successfully");
      }
      resetForm();
      toggleForm();
    } catch (error) {
      Alert.alert("Error", "Failed to save student");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStudent = (id: number, name: string) => {
    Alert.alert(
      "Delete Student",
      `Are you sure you want to delete ${name}? This will also delete all attendance records.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteStudent(id);
              Alert.alert("Success", "Student deleted successfully");
            } catch (error) {
              Alert.alert("Error", "Failed to delete student");
            }
          },
        },
      ]
    );
  };

  const renderStudentCard = ({ item }: { item: any }) => (
    <View
      style={[
        styles.studentCard,
        { backgroundColor: isDark ? "#1F2937" : "#F9FAFB" },
      ]}
    >
      <View style={styles.studentInfo}>
        <MaterialIcons name="person" size={32} color="#3B82F6" />
        <View style={{ marginLeft: 12, flex: 1 }}>
          <ThemedText style={styles.studentName}>{item.name}</ThemedText>
          <ThemedText style={styles.studentId}>{item.studentId}</ThemedText>
          {item.email && (
            <ThemedText style={styles.studentEmail}>{item.email}</ThemedText>
          )}
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => {
            setFormData({
              name: item.name,
              studentId: item.studentId,
              email: item.email || "",
            });
            setEditingId(item.id);
            toggleForm();
          }}
        >
          <MaterialIcons name="edit" size={20} color="#3B82F6" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => handleDeleteStudent(item.id, item.name)}
        >
          <MaterialIcons name="delete" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <MaterialIcons name="people" size={32} color="#3B82F6" />
        <View style={{ marginLeft: 12, flex: 1 }}>
          <ThemedText style={styles.headerTitle}>Students</ThemedText>
          <ThemedText style={styles.headerSubtitle}>
            {students.length} {students.length === 1 ? "student" : "students"}{" "}
            enrolled
          </ThemedText>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={toggleForm}>
          <MaterialIcons name={showForm ? "close" : "add"} size={28} color="#FFF" />
        </TouchableOpacity>
      </View>

      {students.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialIcons name="group-add" size={64} color="#D1D5DB" />
          <ThemedText style={styles.emptyTitle}>No Students Yet</ThemedText>
          <ThemedText style={styles.emptyText}>
            Add your first student to get started
          </ThemedText>
        </View>
      ) : (
        <FlatList
          data={students}
          renderItem={renderStudentCard}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          scrollEnabled={!showForm}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Form Modal */}
      {showForm && (
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={toggleForm}
        />
      )}

      <Animated.View
        style={[
          styles.formContainer,
          {
            transform: [{ translateY: slideAnim }],
            backgroundColor: isDark ? "#111827" : "#FFF",
          },
        ]}
      >
        <View style={styles.formHeader}>
          <ThemedText style={styles.formTitle}>
            {editingId ? "Edit Student" : "Add New Student"}
          </ThemedText>
          <TouchableOpacity onPress={toggleForm}>
            <MaterialIcons name="close" size={28} color="#6B7280" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.formContent}>
          <View style={styles.formGroup}>
            <ThemedText style={styles.label}>Full Name *</ThemedText>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? "#1F2937" : "#F3F4F6",
                  color: isDark ? "#FFF" : "#000",
                  borderColor: isDark ? "#374151" : "#E5E7EB",
                },
              ]}
              placeholder="Enter student name"
              placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
              value={formData.name}
              onChangeText={(text) =>
                setFormData({ ...formData, name: text })
              }
              editable={!loading}
            />
          </View>

          <View style={styles.formGroup}>
            <ThemedText style={styles.label}>Student ID *</ThemedText>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? "#1F2937" : "#F3F4F6",
                  color: isDark ? "#FFF" : "#000",
                  borderColor: isDark ? "#374151" : "#E5E7EB",
                },
              ]}
              placeholder="e.g., STU001"
              placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
              value={formData.studentId}
              onChangeText={(text) =>
                setFormData({ ...formData, studentId: text })
              }
              editable={!editingId && !loading}
            />
          </View>

          <View style={styles.formGroup}>
            <ThemedText style={styles.label}>Email</ThemedText>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? "#1F2937" : "#F3F4F6",
                  color: isDark ? "#FFF" : "#000",
                  borderColor: isDark ? "#374151" : "#E5E7EB",
                },
              ]}
              placeholder="student@example.com"
              placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
              value={formData.email}
              onChangeText={(text) =>
                setFormData({ ...formData, email: text })
              }
              keyboardType="email-address"
              editable={!loading}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.submitButton,
              { opacity: loading ? 0.6 : 1 },
            ]}
            onPress={handleSaveStudent}
            disabled={loading}
          >
            <MaterialIcons name="check" size={24} color="#FFF" />
            <ThemedText style={styles.submitButtonText}>
              {loading ? "Saving..." : editingId ? "Update Student" : "Add Student"}
            </ThemedText>
          </TouchableOpacity>
        </ScrollView>
      </Animated.View>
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
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#3B82F6",
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  studentCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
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
  studentId: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 2,
  },
  studentEmail: {
    fontSize: 11,
    opacity: 0.5,
    marginTop: 2,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    opacity: 0.6,
    textAlign: "center",
    marginTop: 8,
  },
  formContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: height * 0.9,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 20,
  },
  formHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  formTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  formContent: {
    padding: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  submitButton: {
    backgroundColor: "#3B82F6",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 24,
    marginBottom: 32,
    gap: 8,
  },
  submitButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
});
