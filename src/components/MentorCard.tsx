import React, { useState, useRef } from 'react';
import { Phone, MessageCircle, Award, CheckCircle2, Sparkles, BookOpen, Cpu, Camera, Upload, RefreshCw } from 'lucide-react';
import { MentorInfo } from '../types';
import { MentorPortrait } from './MentorPortrait';

interface MentorCardProps {
  mentor: MentorInfo;
  onOpenForm?: () => void;
}

export const MentorCard: React.FC<MentorCardProps> = ({ mentor }) => {
  const [copiedLine, setCopiedLine] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string>(() => {
    return localStorage.getItem('kapibarian_mentor_photo') || mentor.photoUrl || '';
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCopyLine = () => {
    navigator.clipboard.writeText(mentor.lineId);
    setCopiedLine(true);
    setTimeout(() => setCopiedLine(false), 2000);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setPhotoUrl(result);
        localStorage.setItem('kapibarian_mentor_photo', result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetPhoto = () => {
    setPhotoUrl('');
    localStorage.removeItem('kapibarian_mentor_photo');
  };

  return (
    <div className="relative group w-full max-w-xl mx-auto">
      {/* Ambient Glow effect */}
      <div className="absolute -inset-1.5 bg-gradient-to-r from-[#FFD166] via-[#F97316] to-[#F59E0B] rounded-3xl blur-xl opacity-35 group-hover:opacity-60 transition duration-500"></div>

      {/* Glassmorphism Sleek Card */}
      <div className="relative rounded-3xl bg-white/40 backdrop-blur-2xl border border-white/60 p-6 sm:p-8 shadow-xl shadow-orange-950/5 text-slate-800 transition-all duration-300">
        
        {/* Mentor Header Tag */}
        <div className="flex items-center justify-between gap-2 mb-6 pb-4 border-b border-amber-200/40">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 text-amber-900 text-xs sm:text-sm font-medium">
            <Sparkles className="w-4 h-4 text-amber-600 animate-pulse" />
            <span>แนะนำข้อมูลพี่เลี้ยงประจำกลุ่ม {mentor.group}</span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-800 border border-emerald-400/40">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            พร้อมให้คำปรึกษา
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Mentor Portrait Picture Container (100% display) */}
          <div className="relative shrink-0 flex flex-col items-center">
            <MentorPortrait
              photoUrl={photoUrl}
              name={mentor.name}
              onUploadClick={() => fileInputRef.current?.click()}
            />

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              accept="image/*"
              className="hidden"
            />

            {/* Quick upload / reset action buttons */}
            <div className="flex items-center gap-1.5 mt-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 text-[11px] text-amber-950 bg-white/80 hover:bg-white border border-amber-300/80 px-2.5 py-1 rounded-xl shadow-xs transition cursor-pointer font-medium"
              >
                <Upload className="w-3 h-3 text-orange-600" />
                <span>เปลี่ยนภาพแนะนำตัว</span>
              </button>
              {photoUrl && (
                <button
                  type="button"
                  onClick={handleResetPhoto}
                  className="text-[11px] text-slate-500 hover:text-rose-600 bg-white/80 hover:bg-rose-50 border border-slate-200 px-2 py-1 rounded-xl shadow-xs transition cursor-pointer"
                  title="รีเซ็ตรูปภาพเริ่มต้น"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Small floating badge */}
            <div className="mt-1.5 bg-gradient-to-r from-[#F97316] to-[#F59E0B] text-white text-[10px] font-bold px-3 py-0.5 rounded-full shadow-xs">
              Group S19 • สพป.สุโขทัย เขต 2
            </div>
          </div>

          {/* Mentor Details */}
          <div className="flex-1 text-center sm:text-left">
            <div className="space-y-1">
              <span className="text-xs font-semibold tracking-wide text-orange-700 uppercase bg-orange-500/10 border border-orange-300/40 px-2.5 py-0.5 rounded-lg inline-block">
                ศึกษานิเทศก์ประจำกลุ่ม
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                {mentor.name}
              </h3>
              <p className="text-sm font-medium text-amber-900/90">
                {mentor.role}
              </p>
              <p className="text-xs text-slate-600">
                {mentor.organization}
              </p>
            </div>

            {/* Competency Badges (Updated CT definition) */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 mt-3 pt-3 border-t border-amber-200/30">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-xl bg-white/60 text-amber-900 border border-white/60 shadow-xs">
                <BookOpen className="w-3 h-3 text-amber-700" />
                Reading Literacy (RL)
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-xl bg-white/60 text-orange-900 border border-white/60 shadow-xs">
                <Cpu className="w-3 h-3 text-orange-700" />
                Critical Thinking (CT) การคิด วิเคราะห์
              </span>
            </div>

            {/* Contact Actions */}
            <div className="mt-4 pt-3 border-t border-amber-200/30 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <a
                href={`tel:${mentor.phone}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-xl bg-white/80 hover:bg-white text-slate-800 border border-white/80 shadow-sm transition hover:scale-105"
                title="โทรติดต่อพี่เลี้ยง"
              >
                <Phone className="w-3.5 h-3.5 text-amber-600" />
                <span>{mentor.phone}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyLine}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-900 border border-emerald-400/40 shadow-sm transition hover:scale-105 cursor-pointer"
                title="คัดลอก Line ID"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>Line: {mentor.lineId}</span>
                {copiedLine && <span className="text-[10px] text-emerald-600 font-bold ml-1">✓ คัดลอกแล้ว</span>}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
