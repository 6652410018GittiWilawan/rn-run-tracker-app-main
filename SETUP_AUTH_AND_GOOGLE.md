# การตั้งค่า Login ด้วย Google และข้อมูลแยกตามผู้ใช้

แอปนี้ใช้ **Supabase Auth** สำหรับเข้าสู่ระบบด้วย Google และเก็บข้อมูลรายการวิ่งแยกตามผู้ใช้ (แต่ละคนเห็นเฉพาะของตัวเอง)  
ต้องตั้งค่าดังนี้ **นอกโค้ด** ใน Supabase Dashboard และ Google Cloud Console

---

## 1. Google Cloud Console (สร้าง OAuth Client)

1. ไปที่ [Google Cloud Console](https://console.cloud.google.com/)
2. สร้างโปรเจกต์ใหม่หรือเลือกโปรเจกต์ที่มีอยู่
3. ไปที่ **APIs & Services** → **Credentials** → **Create Credentials** → **OAuth client ID**
4. ถ้ายังไม่ได้ตั้งค่า OAuth consent screen ให้ไปตั้งก่อน (เลือก User type ตามต้องการ เช่น External สำหรับทดสอบ)
5. สร้าง OAuth 2.0 Client ID:
   - **Application type**: เลือก **Web application**
   - **Name**: ตั้งชื่อ เช่น "Run Tracker"
   - **Authorized redirect URIs**: ต้องเพิ่ม URL ที่ Supabase จะให้มา (ดูขั้นตอนที่ 2 ด้านล่าง แล้วค่อยมาใส่)
   - สำหรับแอป Expo บนมือถือ จะได้ redirect URI ประมาณนี้เมื่อรันแอป (ใช้ `makeRedirectUri`):
     - Development: อาจเป็น `exp://...` หรือ custom scheme เช่น `rnruntrackerapp://login`
     - ใน Supabase Dashboard → Authentication → URL Configuration จะมี "Redirect URLs" ให้ copy มาใส่ใน Google Console ในช่อง **Authorized redirect URIs**
   - ตัวอย่างที่ใช้กัน: `https://<PROJECT_REF>.supabase.co/auth/v1/callback` (ค่า PROJECT_REF ดูจาก Supabase Dashboard URL)
6. กด **Create** แล้ว copy **Client ID** และ **Client Secret** ไว้ใช้ใน Supabase

---

## 2. Supabase Dashboard

### 2.1 เปิดใช้ Google Provider

1. ไปที่ [Supabase Dashboard](https://supabase.com/dashboard) → เลือกโปรเจกต์
2. ไปที่ **Authentication** → **Providers** → **Google**
3. เปิด **Enable Sign in with Google**
4. ใส่ **Client ID** และ **Client Secret** จาก Google Cloud Console
5. Save

### 2.2 ตั้งค่า Redirect URL

1. ไปที่ **Authentication** → **URL Configuration**
2. ใน **Redirect URLs** ให้เพิ่ม URL ที่แอปจะรับ callback กลับมา ตัวอย่าง:
   - `rnruntrackerapp://login` (ใช้ scheme จาก `app.json` ของโปรเจกต์นี้)
   - ถ้ารัน Expo ด้วย tunnel: อาจได้เป็น `https://xxx.exp.direct` — ให้เพิ่มตามที่แอปใช้
3. ใน Google Cloud Console ใน OAuth Client ให้เพิ่ม **Authorized redirect URI** เป็นค่าเดียวกับที่ Supabase ใช้ เช่น:
   - `https://<YOUR_SUPABASE_PROJECT_REF>.supabase.co/auth/v1/callback`
   - ค่า PROJECT_REF ดูจาก URL ของโปรเจกต์ใน Supabase (เช่น `https://supabase.com/dashboard/project/wvetfxilqqjxdknebwli` → ref คือ `wvetfxilqqjxdknebwli`)

ดังนั้นใน Google Console ให้เพิ่ม:
`https://wvetfxilqqjxdknebwli.supabase.co/auth/v1/callback`

---

## 3. Database: เพิ่มคอลัมน์ user_id และ RLS

เพื่อให้แต่ละคนเห็นเฉพาะรายการวิ่งของตัวเอง ต้องเพิ่มคอลัมน์ `user_id` ในตาราง `runs` และเปิดใช้ Row Level Security (RLS)

1. ไปที่ **SQL Editor** ใน Supabase Dashboard
2. รัน SQL ด้านล่าง (แก้ชื่อตารางถ้าไม่ใช่ `runs`):

```sql
-- เพิ่มคอลัมน์ user_id (อ้างอิง auth.users)
ALTER TABLE public.runs
ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id);

-- เปิดใช้ RLS
ALTER TABLE public.runs ENABLE ROW LEVEL SECURITY;

-- นโยบาย: เลือกได้เฉพาะแถวของตัวเอง
CREATE POLICY "Users can read own runs"
ON public.runs FOR SELECT
USING (auth.uid() = user_id);

-- นโยบาย: แทรกได้เฉพาะของตัวเอง (และต้องใส่ user_id = ตัวเอง)
CREATE POLICY "Users can insert own runs"
ON public.runs FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- นโยบาย: แก้ไขได้เฉพาะแถวของตัวเอง
CREATE POLICY "Users can update own runs"
ON public.runs FOR UPDATE
USING (auth.uid() = user_id);

-- นโยบาย: ลบได้เฉพาะแถวของตัวเอง
CREATE POLICY "Users can delete own runs"
ON public.runs FOR DELETE
USING (auth.uid() = user_id);
```

3. (ถ้ามีข้อมูลเก่าที่ไม่มี user_id) ข้อมูลเก่าจะไม่แสดงจนกว่าจะมีการกำหนด `user_id` ให้กับแถวเหล่านั้น ถ้าต้องการให้ผู้ใช้คนหนึ่ง "เป็นเจ้าของ" ข้อมูลเก่า สามารถอัปเดตครั้งเดียวใน SQL Editor เช่น:

```sql
-- ตัวอย่าง: ให้ user_id ของแถวที่ user_id เป็น null เท่ากับ id ของผู้ใช้ที่ต้องการ (แทน YOUR_USER_ID ด้วย uuid จริงจาก auth.users)
-- UPDATE public.runs SET user_id = 'YOUR_USER_ID' WHERE user_id IS NULL;
```

---

## 4. Storage (Bucket run_bk)

ถ้า bucket `run_bk` ใช้สำหรับอัปโหลดรูปของแต่ละคน ควรตั้งค่า policy ให้อัปโหลด/อ่าน/ลบได้ตามสิทธิ์ (เช่นให้ผู้ใช้ที่ login แล้วอัปโหลดได้) ถ้าตอนนี้ bucket เปิดให้ทุกคนอัปโหลดได้อยู่แล้ว แอปจะทำงานได้เหมือนเดิม ถ้าต้องการจำกัดให้เป็นเจ้าของไฟล์เท่านั้นที่ลบได้ สามารถตั้ง policy ใน Storage → Policies ได้

---

## 5. สรุปลำดับการตั้งค่า

1. **Google Cloud**: สร้าง OAuth Client (Web application), ใส่ Redirect URI เป็น `https://<PROJECT_REF>.supabase.co/auth/v1/callback`
2. **Supabase Auth**: เปิด Google provider, ใส่ Client ID / Client Secret
3. **Supabase URL Configuration**: ใส่ redirect URL ของแอป เช่น `rnruntrackerapp://login`
4. **Supabase SQL**: เพิ่ม `user_id` ใน `runs`, เปิด RLS และสร้าง policy ตามด้านบน

หลังตั้งค่าเสร็จ ลองรันแอปแล้วกด "เข้าสู่ระบบด้วย Google" ควรจะเปิดเบราว์เซอร์/หน้า Google แล้วกลับมาเข้าแอปที่หน้า Run ได้ และจะเห็นเฉพาะรายการวิ่งของบัญชีที่ล็อกอินเท่านั้น
