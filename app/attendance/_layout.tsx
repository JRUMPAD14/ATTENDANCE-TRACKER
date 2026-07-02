import { Stack } from "expo-router";

export default function AttendanceLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: "Dashboard" }} />
      <Stack.Screen name="students" options={{ title: "Students" }} />
      <Stack.Screen name="record" options={{ title: "Record Attendance" }} />
      <Stack.Screen name="reports" options={{ title: "Reports" }} />
    </Stack>
  );
}
