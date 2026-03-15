import { useAuth } from "@/contexts/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const runi = require("@/assets/images/runicon.jpg");

export default function Login() {
  const { signInWithGoogle, loading: authLoading } = useAuth();
  const [signingIn, setSigningIn] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setSigningIn(true);
      await signInWithGoogle();
      router.replace("/run");
    } catch (e) {
      Alert.alert(
        "เข้าสู่ระบบไม่สำเร็จ",
        "ไม่สามารถเข้าสู่ระบบด้วย Google ได้ กรุณาตรวจสอบการตั้งค่าและลองใหม่"
      );
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <View style={styles.container}>
      <Image source={runi} style={styles.logo} />
      <Text style={styles.title}>Run Tracker</Text>
      <Text style={styles.subtitle}>วิ่งเพื่อสุขภาพ</Text>

      <TouchableOpacity
        style={[styles.googleButton, signingIn && styles.buttonDisabled]}
        onPress={handleGoogleSignIn}
        disabled={signingIn}
      >
        {signingIn ? (
          <ActivityIndicator color="#333" />
        ) : (
          <>
            <Ionicons name="logo-google" size={24} color="#333" />
            <Text style={styles.googleButtonText}>เข้าสู่ระบบด้วย Google</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  logo: {
    marginBottom: 16,
  },
  title: {
    fontFamily: "Kanit_700Bold",
    fontSize: 24,
    color: "#ff0000",
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: "Kanit_400Regular",
    fontSize: 16,
    color: "#666",
    marginBottom: 48,
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    backgroundColor: "#FFF",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    minWidth: 260,
  },
  googleButtonText: {
    fontFamily: "Kanit_400Regular",
    fontSize: 16,
    color: "#333",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
});
