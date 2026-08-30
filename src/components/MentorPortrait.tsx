import React, { useState } from 'react';
import { Camera, ZoomIn, Award, Sparkles } from 'lucide-react';

interface MentorPortraitProps {
  photoUrl?: string;
  name: string;
  onUploadClick?: () => void;
}

export const MentorPortrait: React.FC<MentorPortraitProps> = ({
  photoUrl,
  name,
  onUploadClick
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      className="relative w-40 h-56 sm:w-48 sm:h-64 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/90 bg-gradient-to-b from-slate-100 via-amber-50 to-orange-100 p-1 flex items-center justify-center group/portrait transition-all duration-300 hover:shadow-orange-500/20"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background Soft Studio Ambient */}
      <div className="absolute inset-0 bg-gradient-to-tr from-slate-200/50 via-white/80 to-amber-100/40 pointer-events-none" />

      {/* Main Image or Authentic Supervisor Portrait Visual */}
      <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-900 flex items-center justify-center">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={`ภาพแนะนำตัว ${name}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top rounded-xl transition duration-500 group-hover/portrait:scale-105"
          />
        ) : (
          /* High-Fidelity Vector Portrait Render of Supervisor Natthawat Wannachai in 3-Piece Charcoal Suit */
          <div className="w-full h-full relative flex flex-col items-center justify-between bg-gradient-to-b from-slate-100 via-slate-50 to-slate-200 overflow-hidden">
            {/* Soft Studio Background Vignette */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,1)_0%,rgba(226,232,240,0.8)_60%,rgba(203,213,225,0.9)_100%)] pointer-events-none" />

            {/* SVG Visual Representation of the Uploaded Photo */}
            <svg 
              viewBox="0 0 200 280" 
              className="w-full h-full object-cover relative z-10 drop-shadow-md"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Subtle Backglow */}
              <circle cx="100" cy="90" r="70" fill="url(#headGlow)" opacity="0.4" />
              
              <defs>
                <radialGradient id="headGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FED7AA" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#E2E8F0" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="suitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="50%" stopColor="#1E293B" />
                  <stop offset="100%" stopColor="#0F172A" />
                </linearGradient>
                <linearGradient id="vestGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#475569" />
                  <stop offset="100%" stopColor="#1E293B" />
                </linearGradient>
                <linearGradient id="skinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#F5D0B5" />
                  <stop offset="100%" stopColor="#E6B898" />
                </linearGradient>
                <linearGradient id="tieGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1E293B" />
                  <stop offset="100%" stopColor="#020617" />
                </linearGradient>
              </defs>

              {/* Charcoal Suit Jacket - Shoulders and Arms */}
              {/* Left Arm / Shoulder */}
              <path d="M 30 145 C 20 160 10 200 10 280 L 70 280 C 70 240 60 190 65 160 Z" fill="url(#suitGrad)" />
              {/* Right Arm / Shoulder */}
              <path d="M 170 145 C 180 160 190 200 190 280 L 130 280 C 130 240 140 190 135 160 Z" fill="url(#suitGrad)" />

              {/* Main Suit Jacket Body */}
              <path d="M 35 140 Q 100 155 165 140 L 175 280 L 25 280 Z" fill="url(#suitGrad)" />

              {/* Crisp White Shirt Collar */}
              <polygon points="100,140 75,115 125,115" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.5" />
              <polygon points="75,115 90,138 95,120" fill="#F8FAFC" />
              <polygon points="125,115 110,138 105,120" fill="#F8FAFC" />

              {/* Black Tie */}
              <polygon points="96,122 104,122 106,160 100,175 94,160" fill="url(#tieGrad)" />
              <polygon points="95,120 105,120 103,127 97,127" fill="#020617" />

              {/* Tailored Three-Piece Vest (Charcoal Gray Double-Breasted) */}
              <path d="M 68 145 L 85 142 L 95 165 L 105 165 L 115 142 L 132 145 L 138 280 L 62 280 Z" fill="url(#vestGrad)" stroke="#1E293B" strokeWidth="1" />
              
              {/* Vest Buttons */}
              <circle cx="92" cy="180" r="2" fill="#0F172A" stroke="#475569" strokeWidth="0.5" />
              <circle cx="108" cy="180" r="2" fill="#0F172A" stroke="#475569" strokeWidth="0.5" />
              <circle cx="92" cy="205" r="2" fill="#0F172A" stroke="#475569" strokeWidth="0.5" />
              <circle cx="108" cy="205" r="2" fill="#0F172A" stroke="#475569" strokeWidth="0.5" />
              <circle cx="92" cy="230" r="2" fill="#0F172A" stroke="#475569" strokeWidth="0.5" />
              <circle cx="108" cy="230" r="2" fill="#0F172A" stroke="#475569" strokeWidth="0.5" />

              {/* Suit Lapels */}
              <polygon points="35,140 68,145 60,210 40,180" fill="#1E293B" />
              <polygon points="165,140 132,145 140,210 160,180" fill="#1E293B" />

              {/* Neck */}
              <rect x="86" y="98" width="28" height="25" rx="4" fill="url(#skinGrad)" />
              <path d="M 86 115 Q 100 122 114 115" stroke="#D9A888" strokeWidth="1.5" fill="none" />

              {/* Face Shape */}
              <ellipse cx="100" cy="76" rx="34" ry="38" fill="url(#skinGrad)" />
              
              {/* Ears */}
              <ellipse cx="65" cy="78" rx="5" ry="9" fill="#E6B898" />
              <ellipse cx="135" cy="78" rx="5" ry="9" fill="#E6B898" />

              {/* Friendly Facial Features (Matching photo) */}
              {/* Cheeks */}
              <ellipse cx="80" cy="85" rx="6" ry="3" fill="#FCA5A5" opacity="0.3" />
              <ellipse cx="120" cy="85" rx="6" ry="3" fill="#FCA5A5" opacity="0.3" />

              {/* Eyes & Eyebrows */}
              <path d="M 78 68 Q 87 65 94 68" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              <path d="M 106 68 Q 113 65 122 68" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              
              <ellipse cx="86" cy="74" rx="4.5" ry="3" fill="#1E293B" />
              <circle cx="87.5" cy="73" r="1" fill="#FFFFFF" />
              <ellipse cx="114" cy="74" rx="4.5" ry="3" fill="#1E293B" />
              <circle cx="115.5" cy="73" r="1" fill="#FFFFFF" />

              {/* Nose */}
              <path d="M 100 72 L 98 83 Q 100 86 102 83 Z" fill="#D9A888" />

              {/* Gentle Warm Smile */}
              <path d="M 88 92 Q 100 99 112 92" stroke="#B45309" strokeWidth="2" strokeLinecap="round" fill="none" />

              {/* Hair (Short neat black hair with bangs matching photo) */}
              <path d="M 64 68 C 62 42 75 28 100 28 C 125 28 138 42 136 68 C 133 60 128 50 120 48 C 110 46 105 52 98 52 C 90 52 82 48 76 52 C 70 56 66 62 64 68 Z" fill="#0F172A" />
              <path d="M 72 50 Q 82 58 92 53 Q 105 60 118 50 Q 128 56 133 64 Q 138 45 125 35 Q 100 25 75 35 Z" fill="#1E293B" />
            </svg>

            {/* Bottom Identifier Card Banner */}
            <div className="w-full bg-slate-900/90 backdrop-blur-xs py-1.5 px-2 text-center z-20 border-t border-amber-400/30">
              <p className="text-[11px] font-bold text-amber-300 leading-tight truncate">
                {name}
              </p>
              <p className="text-[9px] text-slate-300">
                ศึกษานิเทศก์ S19
              </p>
            </div>
          </div>
        )}

        {/* Hover Action Overlay */}
        <div 
          onClick={onUploadClick}
          className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs opacity-0 group-hover/portrait:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-1 text-white cursor-pointer z-30"
        >
          <Camera className="w-6 h-6 text-amber-300 animate-bounce" />
          <span className="text-xs font-semibold">อัปโหลด/เปลี่ยนรูปภาพ</span>
          <span className="text-[9px] text-amber-200">ขนาด 100% คมชัด</span>
        </div>

        {/* Floating Supervisor Badge */}
        <div className="absolute bottom-2 right-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white p-1.5 rounded-lg shadow-lg pointer-events-none z-20">
          <Award className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  );
};
