import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";

const SUPABASE_URL = "https://wvetfxilqqjxdknebwli.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind2ZXRmeGlscXFqeGRrbmVid2xpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE5ODg1NTMsImV4cCI6MjA4NzU2NDU1M30.ghsAy7_u4b9R2MjENftU9JHlQtZnGU9QIn7QV1fauuI";

// บนเว็บไม่ใช้ AsyncStorage (หลีกเลี่ยง window is not defined) ให้ Supabase ใช้ localStorage
// บน iOS/Android ใช้ AsyncStorage | ใน Node (bundler) ใช้ no-op
function getAuthStorage() {
  if (Platform.OS === "ios" || Platform.OS === "android") return AsyncStorage;
  if (Platform.OS === "web") return undefined;
  return {
    getItem: async () => null,
    setItem: async () => {},
    removeItem: async () => {},
  };
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: getAuthStorage(),
    autoRefreshToken: true,
    persistSession: true,
  },
});
