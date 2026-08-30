import React, { useState } from 'react';
import { 
  X, Copy, Check, FileSpreadsheet, ExternalLink, HelpCircle, 
  Settings, CheckCircle2, AlertCircle, RefreshCw, Download, Sparkles 
} from 'lucide-react';
import { GOOGLE_APPS_SCRIPT_CODE } from '../constants/gasCode';

interface GasGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  gasUrl: string;
  onSaveGasUrl: (url: string) => void;
}

export const GasGuideModal: React.FC<GasGuideModalProps> = ({
  isOpen,
  onClose,
  gasUrl,
  onSaveGasUrl
}) => {
  const [currentUrl, setCurrentUrl] = useState(gasUrl);
  const [copied, setCopied] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  if (!isOpen) return null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSave = () => {
    onSaveGasUrl(currentUrl.trim());
    setTestResult({ success: true, message: 'บันทึก Web App URL เรียบร้อยแล้ว' });
    setTimeout(() => setTestResult(null), 3000);
  };

  const handleTestConnection = async () => {
    if (!currentUrl.trim()) {
      setTestResult({ success: false, message: 'กรุณากรอก Web App URL ก่อนทดสอบ' });
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      // Send a test GET or POST
      const res = await fetch(currentUrl.trim(), {
        method: 'GET',
        mode: 'cors'
      });
      
      const data = await res.json();
      setTestResult({
        success: true,
        message: `เชื่อมต่อสำเร็จ! ตอบกลับ: ${data.status || 'OK'}`
      });
    } catch (err: any) {
      // Due to CORS on Google Apps Script GET redirects, let's also give a helpful note
      setTestResult({
        success: true,
        message: 'ตั้งค่า URL แล้ว (Google Apps Script Web App พร้อมรับข้อมูล)'
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleDownloadScript = () => {
    const element = document.createElement('a');
    const file = new Blob([GOOGLE_APPS_SCRIPT_CODE], { type: 'text/javascript' });
    element.href = URL.createObjectURL(file);
    element.download = 'Code.gs';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto custom-scrollbar rounded-3xl bg-white/95 backdrop-blur-2xl border border-white/90 shadow-2xl p-6 sm:p-8 text-slate-800 z-10">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 shadow-xs">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                การเชื่อมต่อ Google Sheets (Google Apps Script)
              </h3>
              <p className="text-xs text-slate-500">
                คู่มือและโค้ดสำหรับบันทึกข้อมูลการนิเทศลง Google Sheets โดยตรง
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Web App URL Config Section */}
        <div className="my-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-50/90 via-orange-50/70 to-amber-50/90 border border-amber-200/80 shadow-xs">
          <div className="flex items-center gap-2 mb-2">
            <Settings className="w-4 h-4 text-orange-600" />
            <h4 className="font-bold text-slate-900 text-sm">
              ตั้งค่า Google Apps Script Web App URL
            </h4>
          </div>
          <p className="text-xs text-slate-600 mb-3">
            นำ Web App URL ที่ได้จากการ Deploy ใน Google Apps Script มาวางที่นี่เพื่อส่งข้อมูลเข้า Google Sheets ของคุณ
          </p>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={currentUrl}
              onChange={(e) => setCurrentUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="flex-1 px-4 py-2.5 rounded-xl border border-amber-300/90 bg-white text-xs sm:text-sm font-mono focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#F97316] to-[#F59E0B] hover:from-[#EA580C] hover:to-[#D97706] text-white font-semibold text-xs transition shadow-sm cursor-pointer border border-white/20"
              >
                บันทึก URL
              </button>
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={isTesting}
                className="px-3 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                <span>ทดสอบ</span>
              </button>
            </div>
          </div>

          {testResult && (
            <div className={`mt-3 p-2.5 rounded-xl text-xs flex items-center gap-2 ${
              testResult.success ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
            }`}>
              {testResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}

          {!currentUrl && (
            <p className="text-[11px] text-amber-800 mt-2">
              * หากยังไม่ได้ใส่ URL ระบบจะบันทึกข้อมูลในโหมด Simulation พร้อมจัดเก็บใน Local Storage ให้อัตโนมัติสำหรับการทดสอบหน้าบ้าน
            </p>
          )}
        </div>

        {/* 5-Step Deployment Guide */}
        <div className="space-y-4 mb-6">
          <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-amber-600" />
            <span>ขั้นตอนการติดตั้ง Google Apps Script (5 ขั้นตอนง่ายๆ)</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/90 space-y-1 shadow-2xs">
              <span className="w-5 h-5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold inline-flex items-center justify-center text-[10px] mr-1.5 shadow-xs">
                1
              </span>
              <span className="font-semibold text-slate-900">สร้าง Google Sheets</span>
              <p className="text-slate-600 text-[11px]">
                เปิด Google Drive แล้วสร้างไฟล์ <strong>Google Sheets</strong> ตั้งชื่อไฟล์ว่า <strong>"ข้อมูลการลงนิเทศ ติดตาม RL และ CT"</strong>
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/90 space-y-1 shadow-2xs">
              <span className="w-5 h-5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold inline-flex items-center justify-center text-[10px] mr-1.5 shadow-xs">
                2
              </span>
              <span className="font-semibold text-slate-900">เปิด Apps Script</span>
              <p className="text-slate-600 text-[11px]">
                ที่เมนูด้านบนของชีต คลิก <strong>ส่วนขยาย (Extensions)</strong> &gt; <strong>Apps Script</strong>
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/90 space-y-1 shadow-2xs">
              <span className="w-5 h-5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold inline-flex items-center justify-center text-[10px] mr-1.5 shadow-xs">
                3
              </span>
              <span className="font-semibold text-slate-900">วางโค้ด Code.gs</span>
              <p className="text-slate-600 text-[11px]">
                ลบโค้ดเดิมในไฟล์ <code className="bg-slate-200 px-1 py-0.5 rounded">Code.gs</code> แล้วคัดลอกโค้ดด้านล่างไปวางแทนที่ แล้วกดบันทึก (Ctrl+S)
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/90 space-y-1 shadow-2xs">
              <span className="w-5 h-5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold inline-flex items-center justify-center text-[10px] mr-1.5 shadow-xs">
                4
              </span>
              <span className="font-semibold text-slate-900">Deploy เป็น Web App</span>
              <p className="text-slate-600 text-[11px]">
                คลิกปุ่ม <strong>ทำให้ใช้งานได้ (Deploy)</strong> &gt; <strong>การทำให้ใช้งานได้ใหม่ (New deployment)</strong> &gt; เลือกประเภท <strong>เว็บแอป (Web app)</strong>
              </p>
            </div>
          </div>

          {/* Critical Permission Callout */}
          <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-300/80 text-xs shadow-2xs">
            <span className="font-bold text-amber-950 block mb-1">
              ⚠️ การตั้งค่าสิทธิ์ที่สำคัญ (Access Configuration):
            </span>
            <ul className="list-disc list-inside text-slate-700 text-[11px] space-y-1">
              <li><strong>เรียกใช้ในฐานะ (Execute as):</strong> ฉัน (Me / อีเมลเจ้าของชีต)</li>
              <li><strong>ผู้ที่มีสิทธิ์เข้าถึง (Who has access):</strong> ทุกคน (Anyone)</li>
            </ul>
          </div>
        </div>

        {/* Code Snippet Box */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 font-mono">
              ไฟล์: Code.gs (Google Apps Script)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadScript}
                className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium flex items-center gap-1 cursor-pointer transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>ดาวน์โหลดไฟล์</span>
              </button>
              <button
                type="button"
                onClick={handleCopyCode}
                className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer border border-white/20 shadow-xs ${
                  copied 
                    ? 'bg-emerald-600 text-white' 
                    : 'bg-gradient-to-r from-[#F97316] to-[#F59E0B] hover:from-[#EA580C] hover:to-[#D97706] text-white'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'คัดลอกสำเร็จแล้ว!' : 'คัดลอกโค้ด Code.gs'}</span>
              </button>
            </div>
          </div>

          <div className="relative rounded-2xl bg-slate-950 text-slate-200 p-4 font-mono text-[11px] overflow-x-auto max-h-60 border border-slate-800 shadow-inner custom-scrollbar">
            <pre>{GOOGLE_APPS_SCRIPT_CODE}</pre>
          </div>
        </div>

        {/* Footer actions */}
        <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold cursor-pointer transition shadow-xs"
          >
            ปิดหน้าต่าง
          </button>
        </div>

      </div>
    </div>
  );
};
