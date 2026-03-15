import { useAuth } from "@/contexts/AuthContext";
import { router } from "expo-router";
import React, { useEffect } from "react";
import { ActivityIndicator, Image, StyleSheet, Text, View } from "react-native";

const runi = require("@/assets/images/runicon.jpg");

export default function Index() {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (user) {
      router.replace("/run");
    } else {
      router.replace("/login");
    }
  }, [user, loading]);

  return (
    <View
      style={{
        backgroundColor: "#fff",
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Image source={runi} />
      <Text
        style={{
          fontFamily: "Kanit_700Bold",
          fontSize: 24,
          marginTop: 20,
          color: "#ff0000",
        }}
      >
        Run Tracker
      </Text>
      <Text
        style={{
          fontFamily: "Kanit_400Regular",
          fontSize: 16,
          marginTop: 10,
          marginBottom: 20,
        }}
      >
        วิ่งเพื่อสุขภาพ
      </Text>
      <ActivityIndicator size="large" color="#ff0000" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  appname: {
    fontFamily: "Kanit_700Bold",
    fontSize: 24,
    marginTop: 20,
    color: "#ff0000",
  },
  appthname: {
    fontFamily: "Kanit_400Regular",
    fontSize: 16,
    marginTop: 10,
    marginBottom: 20,
  },
});