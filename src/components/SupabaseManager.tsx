import React, { useState, useEffect } from 'react';
import { 
  Database, Check, Copy, CheckCircle2, AlertCircle, 
  ExternalLink, Sparkles, RefreshCw, X, ArrowUpRight,
  ShieldAlert, Server, UploadCloud
} from 'lucide-react';
import { 
  getSupabaseUrl, 
  getSupabaseAnonKey, 
  saveSupabaseConfig, 
  clearSupabaseConfig, 
  isSupabaseConfigured, 
  testSupabaseConnection, 
  SUPABASE_SQL_SCHEMA,
  insertBookingToSupabase
} from '../services/supabaseClient';
import { SupervisionBooking } from '../types';

interface SupabaseManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigChanged: () => void;
  currentBookings: SupervisionBooking[];
}

export const SupabaseManager: React.FC<SupabaseManagerProps> = ({
  isOpen,
  onClose,
  onConfigChanged,
  currentBookings
}) => {
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; rowCount?: number } | null>(null);
  const [isSyncingLocal, setIsSyncingLocal] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setUrl(getSupabaseUrl());
      setAnonKey(getSupabaseAnonKey());
      setTestResult(null);
      setSyncMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = async () => {
    saveSupabaseConfig(url, anonKey);
    onConfigChanged();
    
    // Auto test after save if fields are filled
    if (url.trim() && anonKey.trim()) {
      handleTestConnection();
    }
  };

  const handleClear = () => {
    clearSupabaseConfig();
    setUrl('');
    setAnonKey('');
    setTestResult(null);
    onConfigChanged();
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      saveSupabaseConfig(url, anonKey);
      const res = await testSupabaseConnection();
      setTestResult(res);
      if (res.success) {
        onConfigChanged();
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || 'เกิดข้อผิดพลาดในการทดสอบการเชื่อมต่อ'
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSyncLocalDataToSupabase = async () => {
    if (!isSupabaseConfigured()) {
      setSyncMessage('กรุณาบันทึกและเชื่อมต่อ Supabase ให้สำเร็จก่อนทำการซิงค์');
      return;
    }

    if (currentBookings.length === 0) {
      setSyncMessage('ไม่มีข้อมูลในเครื่องที่ต้องซิงค์');
      return;
    }

    setIsSyncingLocal(true);
    setSyncMessage(null);

    try {
      let successCount = 0;
      for (const booking of currentBookings) {
        try {
          await insertBookingToSupabase(booking);
          successCount++;
        } catch {
          // Ignore duplicate primary key errors during sync
        }
      }
      setSyncMessage(`ซิงค์ข้อมูล ${successCount} จาก ${currentBookings.length} รายการขึ้น Supabase สำเร็จเรียบร้อย!`);
      onConfigChanged();
    } catch (err: any) {
      setSyncMessage(`เกิดข้อผิดพลาด: ${err.message}`);
    } finally {
      setIsSyncingLocal(false);
    }
  };

  const configured = isSupabaseConfigured();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white flex flex-col overflow-hidden text-slate-800">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  เชื่อมต่อฐานข้อมูล Supabase (Cloud Database)
                </h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  configured 
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                }`}>
                  {configured ? 'เชื่อมต่อแล้ว' : 'ยังไม่ได้เชื่อมต่อ'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                ซิงค์ข้อมูลทุกเครื่องแบบ Real-time เปิดดูที่ไหนข้อมูลก็ตรงกัน 100%
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs sm:text-sm">
          
          {/* Step 1: SQL Schema Setup Guidance */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-emerald-950">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>ขั้นตอนที่ 1: สร้างตารางบน Supabase (ทำครั้งเดียว)</span>
              </div>
              <a
                href="https://supabase.com/dashboard"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 underline"
              >
                <span>เปิด Supabase Dashboard</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>

            <p className="text-slate-600 text-xs">
              เข้าไปที่ <b>SQL Editor</b> ใน Supabase Dashboard แล้ววางคำสั่ง SQL ด้านล่างนี้ จากนั้นกด <b>Run</b> เพื่อสร้างตารางอัตโนมัติ:
            </p>

            <div className="relative">
              <pre className="p-3 bg-slate-900 text-emerald-400 font-mono text-[11px] rounded-xl overflow-x-auto max-h-32 border border-slate-800">
                {SUPABASE_SQL_SCHEMA}
              </pre>
              <button
                type="button"
                onClick={handleCopySql}
                className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs flex items-center gap-1.5 shadow-sm transition cursor-pointer"
              >
                {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{isCopied ? 'คัดลอกแล้ว!' : 'คัดลอก SQL'}</span>
              </button>
            </div>
          </div>

          {/* Step 2: Supabase Credentials Input */}
          <div className="space-y-4">
            <div className="font-bold text-slate-900 flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-600" />
              <span>ขั้นตอนที่ 2: กรอกข้อมูลเชื่อมต่อ (Project URL & Anon Key)</span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Supabase Project URL <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="https://xxxxxxxxxxxxxxxx.supabase.co"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-xs sm:text-sm font-mono text-slate-800 bg-white"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  หาได้จาก Supabase ➔ Project Settings ➔ API ➔ Project URL
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Supabase Anon (Public) Key <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-xs sm:text-sm font-mono text-slate-800 bg-white"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  หาได้จาก Supabase ➔ Project Settings ➔ API ➔ Project API Keys (เลือกค่า <b>anon / public</b>)
                </p>
              </div>
            </div>

            {/* Test Result Message */}
            {testResult && (
              <div className={`p-3.5 rounded-2xl flex items-start gap-2.5 text-xs ${
                testResult.success 
                  ? 'bg-emerald-50 border border-emerald-300 text-emerald-900' 
                  : 'bg-rose-50 border border-rose-300 text-rose-900'
              }`}>
                {testResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-semibold">{testResult.message}</p>
                </div>
              </div>
            )}

            {syncMessage && (
              <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{syncMessage}</span>
              </div>
            )}
          </div>

          {/* Sync Local Data Option */}
          {configured && currentBookings.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 flex items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-amber-950 text-xs sm:text-sm">
                  ต้องการอัปโหลดข้อมูลเดิมในเครื่องขึ้น Supabase หรือไม่?
                </h4>
                <p className="text-slate-500 text-xs">
                  พบข้อมูลการลงเวลานิเทศในเครื่องนี้ {currentBookings.length} รายการ
                </p>
              </div>
              <button
                type="button"
                onClick={handleSyncLocalDataToSupabase}
                disabled={isSyncingLocal}
                className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center gap-1.5 transition shrink-0 cursor-pointer disabled:opacity-50"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>{isSyncingLocal ? 'กำลังซิงค์...' : 'ซิงค์ขึ้น Cloud'}</span>
              </button>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={isTesting || !url || !anonKey}
              className="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
              <span>{isTesting ? 'กำลังทดสอบ...' : 'ทดสอบการเชื่อมต่อ'}</span>
            </button>

            {configured && (
              <button
                type="button"
                onClick={handleClear}
                className="px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold transition cursor-pointer"
              >
                ล้างการตั้งค่า
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 font-medium text-xs transition cursor-pointer"
            >
              ปิดหน้าต่าง
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>บันทึกการตั้งค่า</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
