import React, { useState } from 'react';
import { Phone, MessageCircle, ShieldCheck, MapPin, Copy, Check } from 'lucide-react';
import { MentorInfo } from '../types';
import { KapibarianLogo } from './KapibarianLogo';

interface FooterProps {
  mentor: MentorInfo;
}

export const Footer: React.FC<FooterProps> = ({ mentor }) => {
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedLine, setCopiedLine] = useState(false);

  const copyPhone = () => {
    navigator.clipboard.writeText(mentor.phone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const copyLine = () => {
    navigator.clipboard.writeText(mentor.lineId);
    setCopiedLine(true);
    setTimeout(() => setCopiedLine(false), 2000);
  };

  return (
    <footer className="w-full mt-16 pb-8 px-4 text-slate-700">
      <div className="max-w-6xl mx-auto rounded-3xl bg-white/40 backdrop-blur-xl border border-white/60 shadow-xl shadow-orange-950/5 p-6 sm:p-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-amber-200/40">
          
          {/* Col 1: Initiative info */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center p-0.5 shadow-xs">
                <KapibarianLogo className="w-9 h-9" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">
                Kapibarian S19 Supervision
              </h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              โครงการนิเทศ ติดตาม และประเมินผลการใช้แพลตฟอร์ม Kapibarian แพลตฟอร์มการเรียนรู้ที่มุ่งเน้นการพัฒนาทักษะ เพื่อยกระดับความฉลาดรู้ด้านการอ่าน (Reading Literacy: RL) และทักษะการคิด วิเคราะห์ (Critical Thinking: CT)
            </p>
            <div className="flex items-center gap-1.5 text-xs text-amber-950 font-medium bg-amber-500/10 border border-amber-300/40 px-3 py-1 rounded-xl w-fit">
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              <span>กลุ่มนิเทศ ติดตาม และประเมินผลการจัดการศึกษา</span>
            </div>
          </div>

          {/* Col 2: Mentor Contact Information */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <span>ข้อมูลติดต่อพี่เลี้ยง (Group S19)</span>
            </h4>
            <div className="space-y-2">
              <div className="text-xs text-slate-800">
                <span className="font-semibold text-slate-900">{mentor.name}</span>
                <span className="text-slate-500 block">{mentor.role}</span>
              </div>

              {/* Phone */}
              <div className="flex items-center justify-between p-2 rounded-xl bg-white/60 border border-white/80 text-xs shadow-xs">
                <a 
                  href={`tel:${mentor.phone}`} 
                  className="flex items-center gap-2 text-slate-800 hover:text-orange-600 font-semibold"
                >
                  <Phone className="w-4 h-4 text-amber-600" />
                  <span>📞 เบอร์โทรศัพท์: {mentor.phone}</span>
                </a>
                <button
                  onClick={copyPhone}
                  className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                  title="คัดลอกเบอร์โทร"
                >
                  {copiedPhone ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Line ID */}
              <div className="flex items-center justify-between p-2 rounded-xl bg-emerald-500/10 border border-emerald-400/40 text-xs shadow-xs">
                <div className="flex items-center gap-2 text-slate-800 font-semibold">
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>💬 Line ID: <span className="font-mono text-emerald-900 bg-white/80 px-1.5 py-0.5 rounded-lg border border-emerald-200">{mentor.lineId}</span></span>
                </div>
                <button
                  onClick={copyLine}
                  className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                  title="คัดลอก Line ID"
                >
                  {copiedLine ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Col 3: Jurisdiction & Location */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <MapPin className="w-4 h-4 text-orange-600" />
              <span>หน่วยงานต้นสังกัด</span>
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              สำนักงานเขตพื้นที่การศึกษาประถมศึกษาสุโขทัย เขต 2 (สพป.สุโขทัย เขต 2)
            </p>
            <div className="p-3 rounded-2xl bg-white/60 border border-white/80 text-[11px] text-slate-700 shadow-xs">
              <span className="font-semibold text-amber-950 block mb-1">
                💡 ข้อแนะนำสำหรับคุณครู:
              </span>
              สามารถลงเวลานิเทศล่วงหน้าอย่างน้อย 1-3 วัน เพื่อความสะดวกในการจัดตารางเวลา
            </div>
          </div>

        </div>

        {/* Bottom copyright line */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} สำนักงานเขตพื้นที่การศึกษาประถมศึกษาสุโขทัย เขต 2. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span>ตารางการนิเทศ ติดตาม Kapibarian (RL & CT)</span>
            <span>•</span>
            <span className="text-orange-600 font-semibold">Group S19</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
