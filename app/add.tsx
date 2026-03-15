import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/services/supabase";
import { Ionicons } from "@expo/vector-icons";
import { decode } from "base64-arraybuffer";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function Add() {
  const router = useRouter();
  const { user } = useAuth();
  // create state
  const [location, setLocation] = useState("");
  const [distance, setdistance] = useState("");
  const [timeOfDay, setTimeOfDay] = useState("");
  const [image, setimage] = useState<string | null>(null);
  const [base64Image, setbase64Image] = useState<string | null>(null);

  //Use Image in ur PC or take a photo
  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("ขออนุญาตข้าถึงกล้องเพื่อถ่ายภาพ");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.3,
      base64: true,
    });
    if (!result.canceled) {
      setimage(result.assets[0].uri); // สำหรับแสดงผลในหน้า App
      setbase64Image(result.assets[0].base64 || null); // สำหรับส่งไป Supabase
    }
  };

  //Function Sav
  const handleSavetoSupabase = async () => {
    if (!user?.id) {
      Alert.alert("คำเตือน", "กรุณาเข้าสู่ระบบก่อน");
      return;
    }
    if (!location || !distance || !image) {
      Alert.alert("คำเตือน", "กรุณาป้อนข้อมลให้ครบ และเลือกรูปภาพ");
      return;
    }
    // Update Bucket->Storage->Supabase
    let image_url = null;
    const fileName = `img-${Date.now()}.jpg`;
    const { error: uploadError } = await supabase.storage
      .from(`run_bk`)
      .upload(fileName, decode(base64Image!), {
        contentType: `image/jpeg`,
      });
    if (uploadError) throw uploadError;
    //Save Table->Database->Supabase

    image_url = await supabase.storage.from("run_bk").getPublicUrl(fileName)
      .data.publicUrl;

    const { error: insertError } = await supabase.from("runs").insert([
      {
        user_id: user.id,
        location: location,
        distance: distance,
        time_of_day: timeOfDay,
        run_date: new Date().toISOString().split("T")[0],
        image_url: image_url,
      },
    ]);
    if (insertError) {
      Alert.alert("คำเตือน", "พบปัญหากรุณาลองใหม่");
      return;
    }
    Alert.alert("สำเร็จ", "บันทึกข้อมูลเรียบร้อย");
    router.back();
  };
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
        <Text style={styles.tileShow}>สถานที่วิ่ง</Text>
        <TextInput
          placeholder="เช่น สวนลุมพินี"
          style={styles.inputVl}
          value={location}
          onChangeText={setLocation}
        />
        <Text style={styles.tileShow}>ระยะทาง</Text>
        <TextInput
          placeholder="เช่น 5.2"
          keyboardType="numeric"
          style={styles.inputVl}
          value={distance}
          onChangeText={setdistance}
        />
        <Text style={styles.tileShow}>ช่วงเวลา</Text>
        <View style={{ flexDirection: "row", marginBottom: 20 }}>
          <TouchableOpacity
            onPress={() => setTimeOfDay("เช้า")}
            style={[
              styles.Opasatyle,
              { backgroundColor: timeOfDay === "เช้า" ? "#ff1100" : "#5f5b5b" },
            ]}
          >
            <Text style={styles.textjew}>เช้า</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setTimeOfDay("เย็น")}
            style={[
              styles.Opasatyle,
              { backgroundColor: timeOfDay === "เย็น" ? "#ff1100" : "#5f5b5b" },
            ]}
          >
            <Text style={styles.textjew}>เย็น</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.tileShow}>รูปภาพสถานที่</Text>
        <TouchableOpacity style={styles.takePhotoBtn} onPress={handleTakePhoto}>
          {image ? (
            <Image
              source={{ uri: image }}
              style={{ width: "100%", height: 200 }}
            />
          ) : (
            <View style={{ alignItems: "center" }}>
              <Ionicons name="camera-outline" size={30} color="#b6b6b6" />

              <Text
                style={{ fontFamily: "Kanit_400Regular", color: "#b6b6b6" }}
              >
                กดเพื่อถ่ายภาพ
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* SaveButton */}
        <TouchableOpacity
          style={{
            padding: 15,
            backgroundColor: "#ff0000",
            borderRadius: 8,
            alignItems: "center",
            marginTop: 30,
          }}
          onPress={handleSavetoSupabase}
        >
          <Text style={{ fontFamily: "Kanit_400Regular", color: "#ffffff" }}>
            บันทึกข้อมูล
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  takePhotoBtn: {
    width: "100%",
    height: 200,
    backgroundColor: "#e6e6e6",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  tileShow: {
    fontFamily: "Kanit_700Bold",
    marginBottom: 10,
  },
  inputVl: {
    borderWidth: 1,
    borderColor: "#797575",
    borderRadius: 0,
    padding: 15,
    marginBottom: 20,
    fontFamily: "Kanit_400Regular",
    backgroundColor: "#fff",
  },
  textjew: {
    fontFamily: "Kanit_400Regular",
    color: "#fff",
  },
  Opasatyle: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: "#ff0000",
    borderRadius: 8,
    marginRight: 10,
  },
});