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

export default function LoginScreen() {
  const { login, isLoading, error, clearError } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert("Validation Error", "Please enter username and password");
      return;
    }

    try {
      const user = await login(username, password);
      if (!user) {
        Alert.alert("Login Failed", "Invalid username or password");
        return;
      }

      if (user.role === "student") {
        router.replace("/attendance/reports");
      } else {
        router.replace("/");
      }
    } catch (err: any) {
      Alert.alert("Login Failed", err.message || "Invalid credentials");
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
            <MaterialIcons name="person" size={64} color="#3B82F6" />
            <ThemedText style={styles.title}>ATTENDANCE TRACKER</ThemedText>
            <ThemedText style={styles.subtitle}>Login to your account</ThemedText>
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
                <MaterialIcons name="person" size={20} color="#9CA3AF" />
                <TextInput
                  style={[
                    styles.input,
                    { color: isDark ? "#FFF" : "#000" },
                  ]}
                  placeholder="Enter your username"
                  placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
                  value={username}
                  onChangeText={setUsername}
                  editable={!isLoading}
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
                  placeholder="Enter your password"
                  placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
                  value={password}
                  onChangeText={setPassword}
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

            {/* Login Button */}
            <TouchableOpacity
              style={[
                styles.loginButton,
                { opacity: isLoading ? 0.6 : 1 },
              ]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <>
                  <MaterialIcons name="login" size={24} color="#FFF" />
                  <ThemedText style={styles.buttonText}>Login</ThemedText>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Signup Link */}
          <View style={styles.footer}>
            <ThemedText style={styles.footerText}>Don't have an account? </ThemedText>
            <TouchableOpacity onPress={() => router.push("/auth/signup")}>
              <ThemedText style={styles.signupLink}>Sign up</ThemedText>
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
    marginBottom: 40,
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
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    gap: 8,
    height: 48,
  },
  input: {
    flex: 1,
    fontSize: 14,
  },
  loginButton: {
    backgroundColor: "#3B82F6",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 8,
    gap: 8,
    marginTop: 24,
  },
  buttonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  demoBox: {
    flexDirection: "row",
    padding: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  demoTitle: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
    color: "#3B82F6",
  },
  demoText: {
    fontSize: 12,
    opacity: 0.7,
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
  signupLink: {
    fontSize: 14,
    fontWeight: "600",
    color: "#3B82F6",
  },
});
