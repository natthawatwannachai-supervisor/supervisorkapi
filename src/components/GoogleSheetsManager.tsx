import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, ExternalLink, RefreshCw, CheckCircle2, 
  Sparkles, AlertCircle, LogIn, LogOut, Loader2, Database, ShieldCheck,
  Link, Send, ArrowDownToLine, ArrowUpFromLine, HelpCircle, Check, Copy
} from 'lucide-react';
import { User } from 'firebase/auth';
import { 
  getOrCreateSupervisionSheet, 
  SHEET_NAME_TITLE, 
  SheetInfo,
  extractSpreadsheetId,
  fetchBookingsFromAnySource,
  overwriteAllBookingsInGoogleSheet,
  DEFAULT_SPREADSHEET_ID,
  DEFAULT_SPREADSHEET_URL,
  GOOGLE_APPS_SCRIPT_CODE
} from '../services/googleSheetsService';
import { googleSignIn, getAccessToken, logout, initAuth } from '../services/authService';
import { SupervisionBooking } from '../types';

interface GoogleSheetsManagerProps {
  onSheetReady?: (info: SheetInfo) => void;
  onDataSynced?: (bookings: SupervisionBooking[]) => void;
  currentBookings?: SupervisionBooking[];
}

export const GoogleSheetsManager: React.FC<GoogleSheetsManagerProps> = ({ 
  onSheetReady,
  onDataSynced,
  currentBookings = []
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);
  
  // Sheet Link or ID - default to requested Google Sheet
  const [sheetInput, setSheetInput] = useState<string>(() => {
    return localStorage.getItem('kapibarian_sheet_url') || localStorage.getItem('kapibarian_sheet_id') || DEFAULT_SPREADSHEET_URL;
  });

  // Google Apps Script URL
  const [gasUrlInput, setGasUrlInput] = useState<string>(() => {
    return localStorage.getItem('kapibarian_gas_url') || '';
  });

  const [sheetInfo, setSheetInfo] = useState<SheetInfo | null>(() => {
    const savedId = localStorage.getItem('kapibarian_sheet_id') || DEFAULT_SPREADSHEET_ID;
    const savedUrl = localStorage.getItem('kapibarian_sheet_url') || DEFAULT_SPREADSHEET_URL;
    return { id: savedId, url: savedUrl, name: SHEET_NAME_TITLE };
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isPushing, setIsPushing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastSyncMethod, setLastSyncMethod] = useState<string | null>(null);
  const [syncedCount, setSyncedCount] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'sheetUrl' | 'gasUrl' | 'oauth'>('sheetUrl');

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setCurrentUser(user);
        setAccessToken(token);
      },
      () => {
        // Not signed in
      }
    );
    return () => unsubscribe();
  }, []);

  // Save manual sheet link or ID and test sync
  const handleSaveAndSyncSheet = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    setStatusMessage('กำลังเชื่อมโยงและทดสอบดึงข้อมูลจาก Google Sheet...');

    try {
      const trimmed = sheetInput.trim();
      const extractedId = extractSpreadsheetId(trimmed);

      if (!extractedId && !trimmed.startsWith('http')) {
        throw new Error('กรุณากรอกลิงก์ Google Sheet หรือ Spreadsheet ID ให้ถูกต้อง');
      }

      const cleanUrl = trimmed.startsWith('http') 
        ? trimmed 
        : `https://docs.google.com/spreadsheets/d/${extractedId}/edit`;

      if (extractedId) {
        localStorage.setItem('kapibarian_sheet_id', extractedId);
      }
      localStorage.setItem('kapibarian_sheet_url', cleanUrl);

      const newInfo: SheetInfo = {
        id: extractedId || 'custom-sheet',
        url: cleanUrl,
        name: SHEET_NAME_TITLE,
      };
      setSheetInfo(newInfo);
      if (onSheetReady) onSheetReady(newInfo);

      // Perform sync fetch
      const result = await fetchBookingsFromAnySource({
        sheetIdOrUrl: extractedId || cleanUrl,
        gasUrl: gasUrlInput.trim() || null,
        accessToken: accessToken || localStorage.getItem('kapibarian_oauth_token')
      });

      if (result.bookings.length > 0) {
        setSyncedCount(result.bookings.length);
        setLastSyncMethod(result.source);
        setStatusMessage(`เชื่อมโยงสำเร็จ! ดึงข้อมูลได้ ${result.bookings.length} รายการ จาก ${result.source}`);
        if (onDataSynced) {
          onDataSynced(result.bookings);
        }
      } else {
        setStatusMessage(`เชื่อมโยง Google Sheet สำเร็จเรียบร้อย! (ยังไม่มีแถวข้อมูล หรือกำลังรอข้อมูลใหม่)`);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'เกิดข้อผิดพลาดในการเชื่อมโยง Google Sheet');
    } finally {
      setIsLoading(false);
    }
  };

  // Save GAS URL and test sync
  const handleSaveGasUrl = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    setStatusMessage('กำลังบันทึก Web App URL และทดสอบการเชื่อมต่อ...');

    try {
      const trimmed = gasUrlInput.trim();
      if (!trimmed.startsWith('http')) {
        throw new Error('กรุณากรอก Google Apps Script Web App URL ที่ขึ้นต้นด้วย https://');
      }

      localStorage.setItem('kapibarian_gas_url', trimmed);

      const result = await fetchBookingsFromAnySource({
        gasUrl: trimmed,
      });

      if (result.bookings.length > 0) {
        setSyncedCount(result.bookings.length);
        setLastSyncMethod(result.source);
        setStatusMessage(`เชื่อมต่อ Web App สำเร็จ! ดึงข้อมูลได้ ${result.bookings.length} รายการ`);
        if (onDataSynced) {
          onDataSynced(result.bookings);
        }
      } else {
        setStatusMessage('บันทึก Web App URL เรียบร้อยแล้ว พร้อมรับข้อมูลการลงเวลา');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ Web App URL');
    } finally {
      setIsLoading(false);
    }
  };

  // Google Sign-In OAuth flow
  const handleSignInAndCreateSheet = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    setStatusMessage('กำลังเข้าสู่ระบบ Google และเชื่อมต่อ Google Sheets...');

    try {
      let token = accessToken;
      let user = currentUser;

      if (!token) {
        const authRes = await googleSignIn();
        if (!authRes) {
          throw new Error('การเข้าสู่ระบบถูกยกเลิก');
        }
        token = authRes.accessToken;
        user = authRes.user;
        setCurrentUser(user);
        setAccessToken(token);
      }

      setStatusMessage(`กำลังค้นหาหรือสร้างไฟล์ Google Sheet "${SHEET_NAME_TITLE}" ใน Google Drive...`);
      const sheet = await getOrCreateSupervisionSheet(token);
      setSheetInfo(sheet);
      setSheetInput(sheet.url);
      if (onSheetReady) onSheetReady(sheet);

      // Fetch bookings from the sheet
      const result = await fetchBookingsFromAnySource({
        sheetIdOrUrl: sheet.id,
        accessToken: token,
      });

      if (result.bookings.length > 0) {
        setSyncedCount(result.bookings.length);
        setLastSyncMethod(result.source);
        if (onDataSynced) onDataSynced(result.bookings);
      }

      if (sheet.createdNow) {
        setStatusMessage(`สร้างและจัดรูปแบบไฟล์ "${SHEET_NAME_TITLE}" สำเร็จเรียบร้อย!`);
      } else {
        setStatusMessage(`เชื่อมต่อกับไฟล์ "${SHEET_NAME_TITLE}" สำเร็จเรียบร้อย!`);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ Google Sheets');
    } finally {
      setIsLoading(false);
    }
  };

  // Push all current bookings to Google Sheet (if OAuth connected)
  const handlePushAllToSheet = async () => {
    if (!sheetInfo?.id) {
      setErrorMessage('กรุณาเชื่อมต่อ Google Sheet ก่อนทำการส่งออก');
      return;
    }

    setIsPushing(true);
    setErrorMessage(null);
    setStatusMessage('กำลังส่งออกข้อมูลทั้งหมดไปยัง Google Sheet...');

    try {
      let token = accessToken || localStorage.getItem('kapibarian_oauth_token');
      if (!token) {
        const authRes = await googleSignIn();
        token = authRes?.accessToken || null;
      }

      if (!token) {
        throw new Error('ต้องเข้าสู่ระบบ Google เพื่อเขียนข้อมูลลง Google Sheets โดยตรง');
      }

      await overwriteAllBookingsInGoogleSheet(token, sheetInfo.id, currentBookings);
      setStatusMessage(`ส่งออกข้อมูลทั้งหมด ${currentBookings.length} รายการไปยัง Google Sheet สำเร็จแล้ว!`);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'ไม่สามารถส่งออกข้อมูลไปยัง Google Sheet ได้');
    } finally {
      setIsPushing(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setCurrentUser(null);
    setAccessToken(null);
    setStatusMessage(null);
  };

  return (
    <div className="rounded-3xl bg-white/70 backdrop-blur-2xl border border-white/90 p-5 sm:p-7 shadow-xl shadow-orange-950/5 relative overflow-hidden space-y-6">
      
      {/* Background glow accent */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-emerald-200/40 via-amber-200/20 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/70">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 shrink-0">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                ศูนย์จัดการและเชื่อมต่อ Google Sheets (Live Sync)
              </h3>
              <span className="text-[11px] bg-emerald-500/15 text-emerald-900 border border-emerald-400/40 px-2.5 py-0.5 rounded-full font-bold">
                เชื่อมโยง 2 ทาง เรียลไทม์
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              เชื่อมข้อมูลระหว่าง Google Sheet กับเว็บไซต์เพื่อให้ข้อมูลการลงเวลาแสดงผลทันที
            </p>
          </div>
        </div>

        {/* Top Active Sheet Pill & Link */}
        {sheetInfo?.url && (
          <a
            href={sheetInfo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition shadow-xs cursor-pointer self-start sm:self-auto"
            title="เปิด Google Sheets ในแท็บใหม่"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>เปิด Google Sheet</span>
            <ExternalLink className="w-3 h-3 text-emerald-600" />
          </a>
        )}
      </div>

      {/* Status Messages */}
      {statusMessage && (
        <div className="flex items-start gap-2 text-xs text-emerald-900 font-semibold bg-emerald-50/90 border border-emerald-300 p-3.5 rounded-2xl shadow-xs animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p>{statusMessage}</p>
            {lastSyncMethod && syncedCount !== null && (
              <p className="text-[11px] text-emerald-700 font-normal mt-0.5">
                ช่องทาง: {lastSyncMethod} • ข้อมูลพร้อมแสดงผลบนตารางแอดมินและรายงานสรุป
              </p>
            )}
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-start gap-2 text-xs text-rose-900 font-semibold bg-rose-50/90 border border-rose-300 p-3.5 rounded-2xl shadow-xs animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p>{errorMessage}</p>
            <p className="text-[11px] text-rose-700 font-normal mt-0.5">
              คำแนะนำ: ตรวจสอบการแชร์สิทธิ์ Google Sheet ให้เป็น "ทุกคนที่มีลิงก์มีสิทธิ์ดู (Anyone with the link can view)"
            </p>
          </div>
        </div>
      )}

      {/* Method Switcher Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 border-b border-slate-200/80 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('sheetUrl')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'sheetUrl'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white/60 text-slate-600 hover:bg-white hover:text-slate-900'
          }`}
        >
          <Link className="w-3.5 h-3.5 shrink-0" />
          <span>ลิงก์ Google Sheet (แนะนำ)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('gasUrl')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'gasUrl'
              ? 'bg-orange-600 text-white shadow-xs'
              : 'bg-white/60 text-slate-600 hover:bg-white hover:text-slate-900'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>Apps Script Web App</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('oauth')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'oauth'
              ? 'bg-slate-800 text-white shadow-xs'
              : 'bg-white/60 text-slate-600 hover:bg-white hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>Google Account</span>
        </button>
      </div>

      {/* Tab 1: Direct Google Sheet Link / ID */}
      {activeTab === 'sheetUrl' && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800">
              วางลิงก์ Google Sheet หรือ Spreadsheet ID ของคุณ:
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={sheetInput}
                onChange={(e) => setSheetInput(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white/90 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono shadow-xs"
              />
              <button
                type="button"
                onClick={handleSaveAndSyncSheet}
                disabled={isLoading}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 cursor-pointer disabled:opacity-50 shrink-0"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>กำลังซิงค์...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    <span>เชื่อมโยง & ซิงค์ข้อมูลเดี๋ยวนี้</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Setup tips */}
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-300/60 text-amber-950 text-xs space-y-1">
            <p className="font-bold flex items-center gap-1.5 text-amber-900">
              💡 วิธีตั้งค่าให้ Google Sheet เชื่อมโยงกับเว็บไซต์ 100%:
            </p>
            <ol className="list-decimal list-inside text-[11px] text-amber-900/90 space-y-0.5 pl-1">
              <li>เปิดไฟล์ Google Sheet ของคุณ แล้วคลิกปุ่ม <strong>"แชร์ (Share)"</strong> ที่มุมขวาบน</li>
              <li>ในหัวข้อ "การเข้าถึงทั่วไป" เลือกให้เป็น <strong>"ทุกคนที่มีลิงก์ (Anyone with the link)"</strong> มีสิทธิ์ <strong>"มีสิทธิ์ดู (Viewer)"</strong> หรือ <strong>"มีสิทธิ์แก้ไข (Editor)"</strong></li>
              <li>คัดลอกลิงก์มาวางในช่องด้านบน แล้วคลิกปุ่ม <strong>"เชื่อมโยง & ซิงค์ข้อมูลเดี๋ยวนี้"</strong></li>
            </ol>
          </div>
        </div>
      )}

      {/* Tab 2: Google Apps Script Web App URL */}
      {activeTab === 'gasUrl' && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800">
              วาง Google Apps Script Web App URL (doGet / doPost):
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={gasUrlInput}
                onChange={(e) => setGasUrlInput(e.target.value)}
                placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white/90 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 font-mono shadow-xs"
              />
              <button
                type="button"
                onClick={handleSaveGasUrl}
                disabled={isLoading}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 cursor-pointer disabled:opacity-50 shrink-0"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>กำลังตรวจสอบ...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>บันทึก & ซิงค์ Web App</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: OAuth Google Sign In */}
      {activeTab === 'oauth' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="space-y-1">
              <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                เข้าสู่ระบบ Google เพื่อสร้างและจัดการ Sheet อัตโนมัติ
              </h4>
              <p className="text-xs text-slate-600">
                ระบบจะค้นหาหรือสร้างไฟล์ "{SHEET_NAME_TITLE}" ใน Google Drive ของคุณโดยอัตโนมัติ
              </p>
              {currentUser && (
                <p className="text-xs text-emerald-700 font-semibold pt-1">
                  👤 เชื่อมต่อในนาม: {currentUser.displayName || currentUser.email}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleSignInAndCreateSheet}
                disabled={isLoading}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Database className="w-4 h-4" />
                )}
                <span>{currentUser ? 'ซิงค์กับ Google Drive อีกครั้ง' : 'เข้าสู่ระบบด้วย Google'}</span>
              </button>

              {currentUser && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-3 py-2.5 rounded-xl bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold transition cursor-pointer"
                  title="ออกจากระบบ Google"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/80 text-xs">
        <div className="flex items-center gap-2 text-slate-500">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>สถานะ: {sheetInfo ? `เชื่อมต่อแล้ว (${sheetInfo.name})` : 'ยังไม่ได้เชื่อมต่อ'}</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Push all to Sheet */}
          {sheetInfo?.id && (
            <button
              type="button"
              onClick={handlePushAllToSheet}
              disabled={isPushing || currentBookings.length === 0}
              className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              title="ส่งข้อมูลทั้งหมดบนเว็บไซต์ไปเขียนทับใน Google Sheet"
            >
              {isPushing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-600" />
              ) : (
                <ArrowUpFromLine className="w-3.5 h-3.5 text-orange-600" />
              )}
              <span>ส่งออก {currentBookings.length} รายการขึ้น Sheet</span>
            </button>
          )}

          {/* Test & Sync Now */}
          <button
            type="button"
            onClick={handleSaveAndSyncSheet}
            disabled={isLoading}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>ซิงค์ดึงข้อมูลทันที</span>
          </button>
        </div>
      </div>

    </div>
  );
};
