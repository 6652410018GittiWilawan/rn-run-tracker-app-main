import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/services/supabase";
import { RunsType } from "@/types/runtype";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const runi = require("@/assets/images/runicon.jpg");

export default function Run() {
  const { user, signOut } = useAuth();
  const [runs, setRuns] = useState<RunsType[]>([]);

  const fetchRuns = useCallback(async () => {
    if (!user?.id) return;
    const { data, error } = await supabase
      .from("runs")
      .select("*")
      .eq("user_id", user.id);
    if (error) {
      Alert.alert("คำเตือน", "ไม่สามารถดึงข้อมูลได้");
      return;
    }
    setRuns((data as RunsType[]) ?? []);
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      fetchRuns();
    }, [fetchRuns]),
  );
  const renderItem = ({ item }: { item: RunsType }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/${item.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.cardContent}>
        <Image source={{ uri: item.image_url }} style={styles.cardImage} />
        <View style={styles.distanceBadge}>
          <Text style={styles.locationText}>{item.location}</Text>
          <Text style={styles.dateText}>
            {(() => {
              const date = new Date(item.run_date);
              const buddhistYear = "พ.ศ. " + (date.getFullYear() + 543);
              return (
                new Intl.DateTimeFormat("th-TH", {
                  month: "long",
                  day: "numeric",
                }).format(date) +
                " " +
                buddhistYear
              );
            })()}
          </Text>
        </View>
        <Text style={styles.distanceText}>{item.distance} km</Text>
      </View>

      <Ionicons name="chevron-forward" size={20} color="#CCC" />
    </TouchableOpacity>
  );
  return (
    <View style={styles.container}>
      <View >
        <Image source={runi} />
      </View>
      <FlatList
        data={runs}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
      />
<TouchableOpacity style={styles.logoutBtn} onPress={() => signOut()}>
          <Ionicons name="log-out-outline" size={22} color="#ff0000" />
          <Text style={styles.logoutText}>ออกจากระบบ</Text>
        </TouchableOpacity>
      <TouchableOpacity
        style={styles.floatinBtn}
        onPress={() => router.push("/add")}
      >
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>
      
    </View>
  );
}

const styles = StyleSheet.create({
  cardItem: {
    justifyContent: "center",
    flexDirection: "row",
  },
  headerRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginTop: 24,
    marginBottom: 8,
  },
  imglogo: {},
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  logoutText: {
    fontFamily: "Kanit_400Regular",
    fontSize: 14,
    color: "#ff0000",
  },
  container: {
    backgroundColor: "#fff",
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  floatinBtn: {
    padding: 10,
    backgroundColor: "#ff0000",
    width: 50,
    height: 50,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    position: "absolute",
    bottom: 60,
    right: 40,
    elevation: 3,
  },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    // Shadow สำหรับ iOS
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    // Elevation สำหรับ Android
    elevation: 3,
  },

  cardContent: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginRight: 10,
  },

  cardImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
  },

  distanceBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  locationText: {
    fontFamily: "Kanit_700Bold",
    fontSize: 18,
    color: "#333",
    marginBottom: 4,
  },

  dateText: {
    fontFamily: "Kanit_400Regular",
    fontSize: 14,
    color: "#888",
  },

  distanceText: {
    fontFamily: "Kanit_700Bold",
    fontSize: 14,
    color: "#007AFF",
  },
});