import { AuthProvider } from "@/contexts/AuthContext";
import {
  Kanit_400Regular,
  Kanit_700Bold,
  useFonts,
} from "@expo-google-fonts/kanit";
import { SplashScreen, Stack } from "expo-router";
import { useEffect } from "react";
export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Kanit_400Regular,
    Kanit_700Bold,
  });

  useEffect(() => {
    SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <AuthProvider>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#ff0000",
          },
          headerTitleStyle: {
            fontFamily: "Kanit_700bold",
            fontSize: 20,
            color: "#ffffff",
          },
          headerTitleAlign: "center",
          headerTintColor: "#ffffff",
          headerBackButtonDisplayMode: "minimal",
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: "เข้าสู่ระบบ", headerShown: true }} />
        <Stack.Screen name="run" options={{ title: "Run Tracker" }} />
        <Stack.Screen name="add" options={{ title: "เพิ่มรายการวิ่ง" }} />
        <Stack.Screen name="[id]" options={{ title: "รายละเอียดรายการวิ่ง" }} />
      </Stack>
    </AuthProvider>
  );
}