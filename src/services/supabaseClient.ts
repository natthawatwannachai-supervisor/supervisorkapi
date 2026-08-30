import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SupervisionBooking } from '../types';

export const SUPABASE_URL_KEY = 'kapibarian_supabase_url';
export const SUPABASE_ANON_KEY = 'kapibarian_supabase_anon_key';
export const TABLE_NAME = 'supervision_bookings';

export const SUPABASE_SQL_SCHEMA = `-- สร้างตาราง supervision_bookings สำหรับเก็บข้อมูลการนิเทศ ติดตาม
CREATE TABLE IF NOT EXISTS public.supervision_bookings (
  id TEXT PRIMARY KEY,
  session_number TEXT NOT NULL,
  full_name TEXT NOT NULL,
  school_name TEXT NOT NULL,
  subject TEXT NOT NULL,
  topic TEXT NOT NULL,
  supervision_date TEXT NOT NULL,
  supervision_time TEXT NOT NULL,
  classroom TEXT NOT NULL,
  student_count INTEGER DEFAULT 0,
  has_kapibarian_account TEXT NOT NULL,
  submitted_at TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- เปิดใช้งาน Row Level Security (RLS)
ALTER TABLE public.supervision_bookings ENABLE ROW LEVEL SECURITY;

-- กำหนดนโยบายให้ทุกคนสามารถอ่านและบันทึกข้อมูลได้ (Public Access สำหรับครูและผู้บริหาร)
CREATE POLICY "Allow public read access" ON public.supervision_bookings
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert access" ON public.supervision_bookings
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update access" ON public.supervision_bookings
  FOR UPDATE USING (true);

CREATE POLICY "Allow public delete access" ON public.supervision_bookings
  FOR DELETE USING (true);

-- เปิดใช้งาน Realtime เพื่อให้ข้อมูลเด้งอัปเดตอัตโนมัติทุกหน้าจอ
ALTER PUBLICATION supabase_realtime ADD TABLE public.supervision_bookings;
`;

/**
 * Retrieves Supabase URL from environment or localStorage
 */
export function getSupabaseUrl(): string {
  const envUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.trim() !== '') {
    return envUrl.trim();
  }
  return (localStorage.getItem(SUPABASE_URL_KEY) || '').trim();
}

/**
 * Retrieves Supabase Anon Key from environment or localStorage
 */
export function getSupabaseAnonKey(): string {
  const envKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;
  if (envKey && typeof envKey === 'string' && envKey.trim() !== '') {
    return envKey.trim();
  }
  return (localStorage.getItem(SUPABASE_ANON_KEY) || '').trim();
}

/**
 * Checks if Supabase credentials are configured
 */
export function isSupabaseConfigured(): boolean {
  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();
  return Boolean(url && key && url.startsWith('http') && key.length > 10);
}

/**
 * Saves Supabase credentials to localStorage
 */
export function saveSupabaseConfig(url: string, anonKey: string): void {
  localStorage.setItem(SUPABASE_URL_KEY, url.trim());
  localStorage.setItem(SUPABASE_ANON_KEY, anonKey.trim());
  cachedClient = null; // Invalidate cached client
}

/**
 * Clears stored Supabase credentials
 */
export function clearSupabaseConfig(): void {
  localStorage.removeItem(SUPABASE_URL_KEY);
  localStorage.removeItem(SUPABASE_ANON_KEY);
  cachedClient = null;
}

let cachedClient: SupabaseClient | null = null;

/**
 * Gets or initializes the Supabase client instance
 */
export function getSupabaseClient(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  if (!url || !anonKey || !url.startsWith('http')) {
    return null;
  }

  if (!cachedClient) {
    try {
      cachedClient = createClient(url, anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        }
      });
    } catch (err) {
      console.error('Failed to initialize Supabase client:', err);
      return null;
    }
  }

  return cachedClient;
}

/**
 * Maps database snake_case row to frontend SupervisionBooking type
 */
export function mapRowToBooking(row: any): SupervisionBooking {
  return {
    id: String(row.id || ''),
    sessionNumber: (row.session_number || row.sessionNumber || 'ครั้งที่ 1') as any,
    fullName: String(row.full_name || row.fullName || ''),
    schoolName: String(row.school_name || row.schoolName || ''),
    subject: String(row.subject || ''),
    topic: String(row.topic || ''),
    supervisionDate: String(row.supervision_date || row.supervisionDate || ''),
    supervisionTime: String(row.supervision_time || row.supervisionTime || ''),
    classroom: String(row.classroom || ''),
    studentCount: row.student_count !== undefined && row.student_count !== null 
      ? Number(row.student_count) 
      : (row.studentCount !== undefined ? Number(row.studentCount) : ''),
    hasKapibarianAccount: (row.has_kapibarian_account || row.hasKapibarianAccount || 'มี') as any,
    submittedAt: String(row.submitted_at || row.submittedAt || new Date().toLocaleString('th-TH'))
  };
}

/**
 * Maps frontend SupervisionBooking to database snake_case payload
 */
export function mapBookingToRow(booking: SupervisionBooking): Record<string, any> {
  return {
    id: booking.id,
    session_number: booking.sessionNumber,
    full_name: booking.fullName,
    school_name: booking.schoolName,
    subject: booking.subject,
    topic: booking.topic,
    supervision_date: booking.supervisionDate,
    supervision_time: booking.supervisionTime,
    classroom: booking.classroom,
    student_count: booking.studentCount === '' ? 0 : Number(booking.studentCount),
    has_kapibarian_account: booking.hasKapibarianAccount,
    submitted_at: booking.submittedAt
  };
}

/**
 * Tests connection to Supabase and checks if supervision_bookings table exists
 */
export async function testSupabaseConnection(): Promise<{
  success: boolean;
  message: string;
  rowCount?: number;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      success: false,
      message: 'ยังไม่ได้ระบุ Supabase Project URL หรือ Anon Key'
    };
  }

  try {
    const { data, error, count } = await client
      .from(TABLE_NAME)
      .select('*', { count: 'exact', head: false })
      .limit(5);

    if (error) {
      if (error.code === '42P01' || error.message.includes('relation') || error.message.includes('does not exist')) {
        return {
          success: false,
          message: 'เชื่อมต่อ Supabase ได้แล้ว แต่ยังไม่ได้สร้างตาราง "supervision_bookings" (โปรดรันคำสั่ง SQL ที่เตรียมไว้)'
        };
      }
      return {
        success: false,
        message: `ข้อผิดพลาดจาก Supabase: ${error.message}`
      };
    }

    return {
      success: true,
      message: `เชื่อมต่อฐานข้อมูล Supabase สำเร็จ! พบข้อมูลทั้งหมด ${count ?? (data?.length || 0)} รายการ`,
      rowCount: count ?? (data?.length || 0)
    };
  } catch (err: any) {
    return {
      success: false,
      message: `ไม่สามารถเชื่อมต่อได้: ${err?.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อเครือข่าย'}`
    };
  }
}

/**
 * Fetches all bookings from Supabase sorted by created_at or submitted_at descending
 */
export async function fetchBookingsFromSupabase(): Promise<SupervisionBooking[]> {
  const client = getSupabaseClient();
  if (!client) return [];

  try {
    const { data, error } = await client
      .from(TABLE_NAME)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching bookings from Supabase:', error);
      return [];
    }

    if (!data) return [];

    return data.map(mapRowToBooking);
  } catch (err) {
    console.error('Exception fetching bookings from Supabase:', err);
    return [];
  }
}

/**
 * Inserts a new booking into Supabase
 */
export async function insertBookingToSupabase(booking: SupervisionBooking): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const row = mapBookingToRow(booking);
    const { error } = await client
      .from(TABLE_NAME)
      .insert([row]);

    if (error) {
      console.error('Error inserting booking to Supabase:', error);
      throw error;
    }

    return true;
  } catch (err) {
    console.error('Exception inserting booking to Supabase:', err);
    throw err;
  }
}

/**
 * Updates an existing booking in Supabase
 */
export async function updateBookingInSupabase(booking: SupervisionBooking): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const row = mapBookingToRow(booking);
    const { error } = await client
      .from(TABLE_NAME)
      .update(row)
      .eq('id', booking.id);

    if (error) {
      console.error('Error updating booking in Supabase:', error);
      throw error;
    }

    return true;
  } catch (err) {
    console.error('Exception updating booking in Supabase:', err);
    throw err;
  }
}

/**
 * Deletes a booking from Supabase by ID
 */
export async function deleteBookingFromSupabase(id: string): Promise<boolean> {
  const client = getSupabaseClient();
  if (!client) return false;

  try {
    const { error } = await client
      .from(TABLE_NAME)
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting booking from Supabase:', error);
      throw error;
    }

    return true;
  } catch (err) {
    console.error('Exception deleting booking from Supabase:', err);
    throw err;
  }
}

/**
 * Subscribes to realtime changes on the supervision_bookings table
 */
export function subscribeToSupabaseBookings(onChange: () => void): (() => void) | null {
  const client = getSupabaseClient();
  if (!client) return null;

  try {
    const channel = client
      .channel('public:supervision_bookings')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLE_NAME },
        () => {
          onChange();
        }
      )
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  } catch (err) {
    console.warn('Realtime subscription warning:', err);
    return null;
  }
}
