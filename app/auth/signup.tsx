import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAuth } from "@/context/AuthContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function SignupScreen() {
  const { signup, isLoading, error, clearError } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "teacher",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSignup = async () => {
    // Validation
    if (
      !formData.fullName.trim() ||
      !formData.username.trim() ||
      !formData.email.trim() ||
      !formData.password.trim()
    ) {
      Alert.alert("Validation Error", "All fields are required");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert("Validation Error", "Passwords do not match");
      return;
    }

    if (formData.password.length < 6) {
      Alert.alert("Validation Error", "Password must be at least 6 characters");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      Alert.alert("Validation Error", "Please enter a valid email address");
      return;
    }

    try {
      const user = await signup(
        formData.username,
        formData.email,
        formData.password,
        formData.fullName,
        formData.role
      );
      if (!user) {
        Alert.alert("Signup Failed", "Unable to create account. Please try again.");
        return;
      }

      if (user.role === "student") {
        router.replace("/attendance/reports");
      } else {
        router.replace("/");
      }
    } catch (err: any) {
      Alert.alert("Signup Failed", err.message || "Failed to create account");
    }
  };

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ThemedView style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <MaterialIcons name="person-add" size={64} color="#10B981" />
            <ThemedText style={styles.title}>Create Account</ThemedText>
            <ThemedText style={styles.subtitle}>Join ATTENDANCE TRACKER</ThemedText>
          </View>

          {/* Error Message */}
          {error && (
            <View
              style={[
                styles.errorContainer,
                { backgroundColor: "#FEE2E2" },
              ]}
            >
              <MaterialIcons name="error" size={20} color="#DC2626" />
              <ThemedText style={[styles.errorText, { color: "#DC2626" }]}>
                {error}
              </ThemedText>
              <TouchableOpacity onPress={clearError}>
                <MaterialIcons name="close" size={20} color="#DC2626" />
              </TouchableOpacity>
            </View>
          )}

          {/* Form */}
          <View style={styles.form}>
            {/* Full Name Input */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.label}>Full Name</ThemedText>
              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: isDark ? "#1F2937" : "#F3F4F6",
                    borderColor: isDark ? "#374151" : "#E5E7EB",
                  },
                ]}
              >
                <MaterialIcons name="person" size={20} color="#9CA3AF" />
                <TextInput
                  style={[
                    styles.input,
                    { color: isDark ? "#FFF" : "#000" },
                  ]}
                  placeholder="Enter your full name"
                  placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
                  value={formData.fullName}
                  onChangeText={(text) =>
                    setFormData({ ...formData, fullName: text })
                  }
                  editable={!isLoading}
                />
              </View>
            </View>

            {/* Username Input */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.label}>Username</ThemedText>
              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: isDark ? "#1F2937" : "#F3F4F6",
                    borderColor: isDark ? "#374151" : "#E5E7EB",
                  },
                ]}
              >
                <MaterialIcons name="alternate-email" size={20} color="#9CA3AF" />
                <TextInput
                  style={[
                    styles.input,
                    { color: isDark ? "#FFF" : "#000" },
                  ]}
                  placeholder="Choose a username"
                  placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
                  value={formData.username}
                  onChangeText={(text) =>
                    setFormData({ ...formData, username: text })
                  }
                  editable={!isLoading}
                  autoCapitalize="none"
                />
              </View>
            </View>

            {/* Email Input */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.label}>Email</ThemedText>
              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: isDark ? "#1F2937" : "#F3F4F6",
                    borderColor: isDark ? "#374151" : "#E5E7EB",
                  },
                ]}
              >
                <MaterialIcons name="mail" size={20} color="#9CA3AF" />
                <TextInput
                  style={[
                    styles.input,
                    { color: isDark ? "#FFF" : "#000" },
                  ]}
                  placeholder="Enter your email"
                  placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
                  value={formData.email}
                  onChangeText={(text) =>
                    setFormData({ ...formData, email: text })
                  }
                  editable={!isLoading}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.label}>Password</ThemedText>
              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: isDark ? "#1F2937" : "#F3F4F6",
                    borderColor: isDark ? "#374151" : "#E5E7EB",
                  },
                ]}
              >
                <MaterialIcons name="lock" size={20} color="#9CA3AF" />
                <TextInput
                  style={[
                    styles.input,
                    { color: isDark ? "#FFF" : "#000" },
                  ]}
                  placeholder="Enter password (min 6 characters)"
                  placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
                  value={formData.password}
                  onChangeText={(text) =>
                    setFormData({ ...formData, password: text })
                  }
                  secureTextEntry={!showPassword}
                  editable={!isLoading}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                >
                  <MaterialIcons
                    name={showPassword ? "visibility-off" : "visibility"}
                    size={20}
                    color="#9CA3AF"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirm Password Input */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.label}>Confirm Password</ThemedText>
              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: isDark ? "#1F2937" : "#F3F4F6",
                    borderColor: isDark ? "#374151" : "#E5E7EB",
                  },
                ]}
              >
                <MaterialIcons name="lock" size={20} color="#9CA3AF" />
                <TextInput
                  style={[
                    styles.input,
                    { color: isDark ? "#FFF" : "#000" },
                  ]}
                  placeholder="Confirm your password"
                  placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
                  value={formData.confirmPassword}
                  onChangeText={(text) =>
                    setFormData({ ...formData, confirmPassword: text })
                  }
                  secureTextEntry={!showConfirm}
                  editable={!isLoading}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirm(!showConfirm)}
                  disabled={isLoading}
                >
                  <MaterialIcons
                    name={showConfirm ? "visibility-off" : "visibility"}
                    size={20}
                    color="#9CA3AF"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Role Selection */}
            <View style={styles.formGroup}>
              <ThemedText style={styles.label}>Account Type</ThemedText>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <TouchableOpacity
                  style={[
                    styles.roleButton,
                    {
                      backgroundColor: formData.role === "teacher" ? "#3B82F6" : isDark ? "#1F2937" : "#F3F4F6",
                      borderColor: formData.role === "teacher" ? "#3B82F6" : isDark ? "#374151" : "#E5E7EB",
                    },
                  ]}
                  onPress={() => setFormData({ ...formData, role: "teacher" })}
                >
                  <MaterialIcons
                    name="school"
                    size={20}
                    color={formData.role === "teacher" ? "#FFF" : isDark ? "#9CA3AF" : "#6B7280"}
                  />
                  <ThemedText
                    style={[
                      styles.roleButtonText,
                      { color: formData.role === "teacher" ? "#FFF" : isDark ? "#E5E7EB" : "#1F2937" },
                    ]}
                  >
                    Teacher
                  </ThemedText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.roleButton,
                    {
                      backgroundColor: formData.role === "student" ? "#10B981" : isDark ? "#1F2937" : "#F3F4F6",
                      borderColor: formData.role === "student" ? "#10B981" : isDark ? "#374151" : "#E5E7EB",
                    },
                  ]}
                  onPress={() => setFormData({ ...formData, role: "student" })}
                >
                  <MaterialIcons
                    name="person"
                    size={20}
                    color={formData.role === "student" ? "#FFF" : isDark ? "#9CA3AF" : "#6B7280"}
                  />
                  <ThemedText
                    style={[
                      styles.roleButtonText,
                      { color: formData.role === "student" ? "#FFF" : isDark ? "#E5E7EB" : "#1F2937" },
                    ]}
                  >
                    Student
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </View>

            {/* Signup Button */}
            <TouchableOpacity
              style={[
                styles.signupButton,
                { opacity: isLoading ? 0.6 : 1 },
              ]}
              onPress={handleSignup}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <>
                  <MaterialIcons name="person-add" size={24} color="#FFF" />
                  <ThemedText style={styles.buttonText}>Create Account</ThemedText>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Login Link */}
          <View style={styles.footer}>
            <ThemedText style={styles.footerText}>Already have an account? </ThemedText>
            <TouchableOpacity onPress={() => router.push("/auth/login")}>
              <ThemedText style={styles.loginLink}>Login</ThemedText>
            </TouchableOpacity>
          </View>
        </ThemedView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 16,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 8,
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    gap: 12,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
  },
  form: {
    marginBottom: 24,
  },
  formGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    gap: 8,
    height: 44,
  },
  input: {
    flex: 1,
    fontSize: 14,
  },
  signupButton: {
    backgroundColor: "#10B981",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 8,
    gap: 8,
    marginTop: 20,
  },
  buttonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  footerText: {
    fontSize: 14,
    opacity: 0.6,
  },
  loginLink: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3B82F6",
  },
  roleButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  roleButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
