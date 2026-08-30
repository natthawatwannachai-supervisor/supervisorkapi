import React from 'react';
import { 
  Calendar, Sparkles, BookOpen, Cpu, ArrowRight, 
  CheckCircle2, Compass, Award, Users, ChevronRight, Layers 
} from 'lucide-react';
import { MentorInfo } from '../types';
import { MentorCard } from './MentorCard';
import { KapibarianLogo } from './KapibarianLogo';

interface LandingPageProps {
  mentor: MentorInfo;
  onNavigateToForm: () => void;
  bookingCount: number;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  mentor,
  onNavigateToForm,
  bookingCount
}) => {
  return (
    <div className="space-y-12 sm:space-y-16 animate-in fade-in duration-500 pb-6">
      
      {/* 1. Header & Hero Section */}
      <section className="text-center space-y-6 pt-4 sm:pt-8 max-w-4xl mx-auto px-2">
        
        {/* Top Badges */}
        <div className="inline-flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/50 backdrop-blur-md border border-white/70 text-amber-950 text-xs font-semibold shadow-xs">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            <span>กลุ่ม S19 • สพป.สุโขทัย เขต 2</span>
          </span>

          <span className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-orange-500/15 backdrop-blur-md border border-orange-400/40 text-orange-900 text-xs font-semibold shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
            <span>Kapibarian Digital Platform</span>
          </span>
        </div>

        {/* Main Title (Exact wording from requirement) */}
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.25] sm:leading-[1.2]">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700">
            ตารางการนิเทศ ติดตาม
          </span>
          <br />
          <span className="text-slate-800">
            การใช้ Kapibarian เพื่อพัฒนา RL และ CT ของนักเรียน
          </span>
        </h1>

        {/* Overview Description */}
        <p className="text-sm sm:text-base md:text-lg text-slate-700 max-w-2xl mx-auto leading-relaxed font-normal">
          ระบบจัดตารางนัดหมายและการนิเทศติดตามการจัดการเรียนรู้เชิงรุก (Active Learning) 
          เพื่อยกระดับความฉลาดรู้ด้านการอ่าน (<strong className="text-amber-800 font-semibold">Reading Literacy: RL</strong>) 
          และทักษะการคิด วิเคราะห์ (<strong className="text-orange-800 font-semibold">Critical Thinking: CT</strong>) 
          ของนักเรียนอย่างมีประสิทธิภาพ
        </p>

        {/* Core Pillars (RL & CT & Kapibarian) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 max-w-3xl mx-auto text-left pt-2">
          
          {/* RL Pillar */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white/40 backdrop-blur-xl border border-white/60 shadow-md shadow-amber-900/5 transition hover:-translate-y-1 hover:bg-white/60 hover:shadow-xl duration-300">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200/80 flex items-center justify-center text-amber-700 mb-3 shadow-xs">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm mb-1">
              Reading Literacy (RL)
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              พัฒนาทักษะความฉลาดรู้ด้านการอ่าน จับใจความสำคัญ วิเคราะห์ และสังเคราะห์สาระ
            </p>
          </div>

          {/* CT Pillar */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white/40 backdrop-blur-xl border border-white/60 shadow-md shadow-amber-900/5 transition hover:-translate-y-1 hover:bg-white/60 hover:shadow-xl duration-300">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-orange-100 to-orange-200/80 flex items-center justify-center text-orange-700 mb-3 shadow-xs">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm mb-1">
              Critical Thinking (CT)
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              การคิด วิเคราะห์ แก้ปัญหาอย่างมีวิจารณญาณ และการประเมินสถานการณ์อย่างมีเหตุผล
            </p>
          </div>

          {/* Kapibarian Tool */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white/40 backdrop-blur-xl border border-white/60 shadow-md shadow-amber-900/5 transition hover:-translate-y-1 hover:bg-white/60 hover:shadow-xl duration-300">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-100 to-orange-200/80 flex items-center justify-center p-1 mb-3 shadow-xs">
              <KapibarianLogo className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm mb-1">
              Kapibarian Platform
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              แพลตฟอร์มการเรียนรู้ ที่มุ่งเน้นการพัฒนาทักษะ RL และ CT ของนักเรียนอย่างสร้างสรรค์
            </p>
          </div>

        </div>

      </section>

      {/* 3. Centralized & Prominent Call-To-Action Button */}
      <section className="text-center py-2 sm:py-4">
        <div className="relative inline-block group">
          {/* Animated Glow Halo */}
          <div className="absolute -inset-2 bg-gradient-to-r from-[#FFD166] via-[#F97316] to-[#F59E0B] rounded-3xl blur-2xl opacity-60 group-hover:opacity-90 transition duration-500 animate-pulse"></div>

          {/* Primary CTA Button */}
          <button
            type="button"
            onClick={onNavigateToForm}
            className="relative px-8 sm:px-12 py-4 sm:py-5 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#F97316] via-[#FB923C] to-[#F59E0B] hover:from-[#EA580C] hover:via-[#F97316] hover:to-[#D97706] text-white font-extrabold text-lg sm:text-2xl shadow-xl shadow-orange-500/30 transition-all duration-300 transform group-hover:scale-105 active:scale-95 flex items-center gap-3 cursor-pointer border border-white/20"
          >
            <Calendar className="w-6 h-6 sm:w-7 sm:h-7 animate-bounce" />
            <span className="tracking-wide">ลงเวลาในการรับการนิเทศ</span>
            <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 mt-4 font-medium flex items-center justify-center gap-2">
          <span>✨ จัดตารางนัดหมายสะดวก รวดเร็ว พร้อมเชื่อมต่อข้อมูลการนิเทศ</span>
          {bookingCount > 0 && (
            <span className="bg-amber-500/15 text-amber-950 border border-amber-400/40 text-xs px-2.5 py-0.5 rounded-full font-bold">
              มีการลงเวลาแล้ว {bookingCount} รายการ
            </span>
          )}
        </p>
      </section>

      {/* 2. Mentor Profile Section (แนะนำข้อมูลพี่เลี้ยง S19) */}

      <section className="space-y-4 max-w-4xl mx-auto">
        <div className="text-center space-y-1 mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center justify-center gap-2">
            <Award className="w-5 h-5 text-orange-600" />
            <span>แนะนำข้อมูลพี่เลี้ยงประจำกลุ่ม (Group S19)</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            ศึกษานิเทศก์ผู้ให้คำปรึกษาและร่วมแลกเปลี่ยนเรียนรู้ในการจัดการเรียนรู้
          </p>
        </div>

        {/* Mentor Profile Glass Card */}
        <MentorCard mentor={mentor} onOpenForm={onNavigateToForm} />
      </section>

      {/* 4. Supervision Process Guide (กระบวนการนิเทศ ติดตาม) */}
      <section className="max-w-4xl mx-auto">
        <div className="rounded-3xl bg-white/40 backdrop-blur-xl border border-white/60 p-6 sm:p-8 shadow-lg shadow-orange-950/5">
          <div className="space-y-2 mb-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                <Compass className="w-5 h-5 text-amber-600" />
                <span>กระบวนการนิเทศ ติดตาม</span>
              </h3>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/15 text-amber-900 border border-amber-400/40">
                4 กระบวนการหลักเพื่อการพัฒนา
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              การนิเทศติดตามเพื่อหนุนเสริมและยกระดับการจัดการเรียนรู้ด้านความฉลาดรู้การอ่าน (RL) และการคิดวิเคราะห์ (CT)
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            
            {/* Step 1 */}
            <div className="p-5 rounded-2xl bg-white/70 border border-amber-200/60 relative shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 text-white flex items-center justify-center font-black text-sm shadow-sm">
                    1
                  </div>
                  <span className="text-[11px] font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-md">
                    กัลยาณมิตร
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm leading-snug">
                  นิเทศอย่างกัลยาณมิตร
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  สร้างสัมพันธภาพที่อบอุ่น ไว้วางใจ เข้าใจบริบทของครูและโรงเรียน พร้อมรับฟังและให้คำปรึกษาด้วยความเป็นมิตร
                </p>
              </div>
              <div className="pt-3 mt-2 border-t border-amber-100/80 text-[10px] text-amber-700 font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-600" />
                <span>อบอุ่น ไว้วางใจ เป็นกันเอง</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-5 rounded-2xl bg-white/70 border border-orange-200/60 relative shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-500 to-orange-600 text-white flex items-center justify-center font-black text-sm shadow-sm">
                    2
                  </div>
                  <span className="text-[11px] font-bold text-orange-800 bg-orange-100/80 px-2 py-0.5 rounded-md">
                    ร่วมพัฒนา
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm leading-snug">
                  ร่วมพัฒนา หนุนเสริมครู
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  ร่วมคิด ร่วมวางแผน ออกแบบกิจกรรม และหนุนเสริมเทคนิคการสอนเชิงรุก (Active Learning) ให้สอดคล้องกับผู้เรียน
                </p>
              </div>
              <div className="pt-3 mt-2 border-t border-orange-100/80 text-[10px] text-orange-700 font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-orange-600" />
                <span>เสริมเทคนิค หนุนความพร้อม</span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-5 rounded-2xl bg-white/70 border border-amber-300/60 relative shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 to-orange-600 text-white flex items-center justify-center font-black text-sm shadow-sm">
                    3
                  </div>
                  <span className="text-[11px] font-bold text-amber-900 bg-amber-100/80 px-2 py-0.5 rounded-md">
                    พลังบวก
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm leading-snug">
                  ให้กำลังใจมุ่งเน้นที่พลังบวก
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  เสริมสร้างความมั่นใจ ชื่นชมความตั้งใจของครู มุ่งเน้นจุดแข็งและสร้างบรรยากาศการเรียนรู้ที่มีความสุข
                </p>
              </div>
              <div className="pt-3 mt-2 border-t border-amber-100/80 text-[10px] text-amber-800 font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-600" />
                <span>ชื่นชม เสริมพลัง สู่ความมั่นใจ</span>
              </div>
            </div>

            {/* Step 4 */}
            <div className="p-5 rounded-2xl bg-white/70 border border-emerald-200/60 relative shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center font-black text-sm shadow-sm">
                    4
                  </div>
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                    ต่อยอด
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm leading-snug">
                  แลกเปลี่ยนความคิดเพื่อพัฒนาต่อยอด
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  ร่วมสะท้อนคิด (Reflection) แลกเปลี่ยนมุมมองเชิงลึก และนำข้อค้นพบไปพัฒนาต่อยอดการจัดกิจกรรมอย่างยั่งยืน
                </p>
              </div>
              <div className="pt-3 mt-2 border-t border-emerald-100/80 text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-emerald-600" />
                <span>สะท้อนคิด ต่อยอดความสำเร็จ</span>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
};

