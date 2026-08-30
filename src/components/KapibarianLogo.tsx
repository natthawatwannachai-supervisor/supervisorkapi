import React from 'react';

export const KAPIBARIAN_LOGO_SVG_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
  <defs>
    <!-- Background Badge Gradient -->
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fffbeb" />
      <stop offset="50%" stop-color="#fef3c7" />
      <stop offset="100%" stop-color="#fde68a" />
    </linearGradient>
    <!-- Flame Gradient -->
    <linearGradient id="flameGrad" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#ea580c" />
      <stop offset="50%" stop-color="#f97316" />
      <stop offset="100%" stop-color="#facc15" />
    </linearGradient>
    <linearGradient id="innerFlameGrad" x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stop-color="#fbbf24" />
      <stop offset="100%" stop-color="#ffffff" />
    </linearGradient>
    <!-- Book Gradient -->
    <linearGradient id="bookCoverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="100%" stop-color="#0284c7" />
    </linearGradient>
  </defs>

  <!-- 1. Rounded Square Background Badge -->
  <rect x="36" y="36" width="440" height="440" rx="96" fill="url(#bgGrad)" stroke="#fcd34d" stroke-width="4" />

  <!-- Action Highlight Rays -->
  <path d="M 80 100 L 110 120" stroke="#ffffff" stroke-width="12" stroke-linecap="round" opacity="0.9" />
  <path d="M 120 70 L 135 100" stroke="#ffffff" stroke-width="12" stroke-linecap="round" opacity="0.9" />
  <path d="M 400 110 L 430 90" stroke="#ffffff" stroke-width="12" stroke-linecap="round" opacity="0.9" />
  <path d="M 415 140 L 440 130" stroke="#ffffff" stroke-width="12" stroke-linecap="round" opacity="0.9" />

  <!-- 2. Capybara Ears (Behind Headband) -->
  <!-- Left Ear -->
  <ellipse cx="145" cy="140" rx="34" ry="28" fill="#8c5836" stroke="#4a2810" stroke-width="12" transform="rotate(-15 145 140)" />
  <ellipse cx="145" cy="140" rx="18" ry="14" fill="#5c381e" transform="rotate(-15 145 140)" />
  <!-- Right Ear -->
  <ellipse cx="345" cy="140" rx="34" ry="28" fill="#8c5836" stroke="#4a2810" stroke-width="12" transform="rotate(15 345 140)" />
  <ellipse cx="345" cy="140" rx="18" ry="14" fill="#5c381e" transform="rotate(15 345 140)" />

  <!-- 3. Capybara Main Body & Head -->
  <!-- Body contour -->
  <path d="M 36 340 C 36 240, 110 130, 240 130 C 380 130, 440 230, 440 370 C 440 450, 390 476, 256 476 C 120 476, 36 440, 36 340 Z" fill="#c68a4c" stroke="#4a2810" stroke-width="14" stroke-linejoin="round" />

  <!-- Rosy Cheeks -->
  <circle cx="160" cy="270" r="32" fill="#f97316" opacity="0.28" filter="blur(4px)" />
  <circle cx="390" cy="290" r="28" fill="#f97316" opacity="0.28" filter="blur(4px)" />

  <!-- Fur Marks -->
  <path d="M 100 320 C 105 320, 115 330, 110 340" stroke="#a06432" stroke-width="10" stroke-linecap="round" />
  <path d="M 125 330 C 130 330, 140 340, 135 350" stroke="#a06432" stroke-width="10" stroke-linecap="round" />
  <path d="M 150 340 C 155 340, 165 350, 160 360" stroke="#a06432" stroke-width="10" stroke-linecap="round" />

  <!-- 4. Determined Headband with Tied Ribbons -->
  <!-- Headband Ties (Left) -->
  <path d="M 95 145 C 65 140, 60 160, 65 180 C 80 185, 95 165, 95 155 Z" fill="#ffffff" stroke="#4a2810" stroke-width="12" stroke-linejoin="round" />
  <path d="M 85 180 C 60 190, 70 215, 95 210 C 105 195, 95 180, 85 180 Z" fill="#ffffff" stroke="#4a2810" stroke-width="12" stroke-linejoin="round" />
  <!-- Main Headband across forehead -->
  <path d="M 85 200 C 160 160, 310 145, 410 175 L 405 225 C 310 195, 160 210, 85 250 Z" fill="#ffffff" stroke="#4a2810" stroke-width="14" stroke-linejoin="round" />

  <!-- 5. Burning Passion Flame on Top of Headband -->
  <!-- Outer Flame -->
  <path d="M 245 42 C 265 80, 290 100, 275 140 C 265 160, 230 165, 215 145 C 190 110, 220 75, 245 42 Z" fill="url(#flameGrad)" stroke="#4a2810" stroke-width="10" stroke-linejoin="round" />
  <!-- Flame Sparks -->
  <path d="M 210 100 C 190 85, 195 65, 215 70 C 210 85, 215 95, 210 100 Z" fill="#f97316" />
  <path d="M 275 90 C 290 75, 295 60, 280 65 C 275 75, 280 85, 275 90 Z" fill="#f59e0b" />
  <!-- Inner Flame Core -->
  <path d="M 245 75 C 255 100, 265 115, 255 135 C 245 145, 230 145, 225 135 C 215 115, 230 95, 245 75 Z" fill="url(#innerFlameGrad)" />

  <!-- 6. Dark Round Spectacles (Glasses) & Determined Eyes -->
  <!-- Left Eye & Eyebrow (Determined angle) -->
  <path d="M 215 220 L 250 235" stroke="#4a2810" stroke-width="12" stroke-linecap="round" />
  <ellipse cx="232" cy="245" rx="14" ry="18" fill="#2b1406" />
  <circle cx="236" cy="240" r="5" fill="#ffffff" />
  <!-- Right Eye (Behind Snout/Glass) -->
  <ellipse cx="372" cy="248" rx="13" ry="16" fill="#2b1406" />
  <circle cx="375" cy="244" r="4.5" fill="#ffffff" />

  <!-- Glasses Frame: Left Lens -->
  <circle cx="230" cy="245" r="55" fill="none" stroke="#4a2810" stroke-width="14" />
  <!-- Glasses Frame: Right Lens -->
  <circle cx="370" cy="248" r="55" fill="none" stroke="#4a2810" stroke-width="14" />
  <!-- Glasses Bridge -->
  <path d="M 285 240 Q 300 230, 315 240" fill="none" stroke="#4a2810" stroke-width="14" stroke-linecap="round" />
  <!-- Left & Right Glasses Temples -->
  <path d="M 175 235 L 120 220" stroke="#4a2810" stroke-width="12" stroke-linecap="round" />
  <path d="M 425 242 L 440 240" stroke="#4a2810" stroke-width="12" stroke-linecap="round" />

  <!-- 7. Capybara Snout & Friendly Smile -->
  <ellipse cx="300" cy="315" rx="65" ry="60" fill="#8c5836" stroke="#4a2810" stroke-width="12" />
  <!-- Nostrils -->
  <path d="M 285 295 Q 290 305, 295 300" fill="none" stroke="#3b1d08" stroke-width="8" stroke-linecap="round" />
  <path d="M 315 295 Q 320 305, 325 300" fill="none" stroke="#3b1d08" stroke-width="8" stroke-linecap="round" />
  <!-- Snout Divider & Smile -->
  <path d="M 305 300 L 305 325" stroke="#3b1d08" stroke-width="8" stroke-linecap="round" />
  <path d="M 275 325 Q 305 345, 335 325" fill="none" stroke="#3b1d08" stroke-width="9" stroke-linecap="round" />

  <!-- 8. Clenched Fist (Determined Pose on the Right) -->
  <g transform="translate(370, 375)">
    <path d="M 15 15 C 35 -5, 60 5, 65 30 C 70 50, 45 75, 20 70 C -5 65, -15 35, 15 15 Z" fill="#c68a4c" stroke="#4a2810" stroke-width="12" stroke-linejoin="round" />
    <path d="M 20 25 C 28 20, 38 25, 35 35" stroke="#4a2810" stroke-width="8" stroke-linecap="round" />
    <path d="M 32 35 C 42 30, 52 38, 48 48" stroke="#4a2810" stroke-width="8" stroke-linecap="round" />
    <path d="M 10 38 C 15 48, 25 55, 35 55" stroke="#4a2810" stroke-width="8" stroke-linecap="round" />
  </g>

  <!-- 9. Open Book & Holding Paws -->
  <!-- Paws holding book (Left) -->
  <ellipse cx="205" cy="425" rx="18" ry="12" fill="#8c5836" stroke="#4a2810" stroke-width="10" />
  <path d="M 195 425 L 215 425" stroke="#4a2810" stroke-width="6" stroke-linecap="round" />

  <!-- Book Spine / Cover -->
  <path d="M 185 455 L 265 480 L 335 440 L 335 385 L 265 425 L 185 400 Z" fill="url(#bookCoverGrad)" stroke="#4a2810" stroke-width="12" stroke-linejoin="round" />

  <!-- Book Pages (Open V-Shape) -->
  <path d="M 195 405 Q 230 420, 260 422 L 260 472 Q 230 470, 195 450 Z" fill="#ffffff" stroke="#4a2810" stroke-width="8" />
  <path d="M 265 422 Q 295 410, 325 390 L 325 435 Q 295 455, 265 472 Z" fill="#ffffff" stroke="#4a2810" stroke-width="8" />

  <!-- Book Line Text Details -->
  <path d="M 205 420 L 245 430" stroke="#bae6fd" stroke-width="4" stroke-linecap="round" />
  <path d="M 205 432 L 245 442" stroke="#bae6fd" stroke-width="4" stroke-linecap="round" />
  <path d="M 275 425 L 315 405" stroke="#bae6fd" stroke-width="4" stroke-linecap="round" />
  <path d="M 275 437 L 315 417" stroke="#bae6fd" stroke-width="4" stroke-linecap="round" />
</svg>
`)}`;

interface KapibarianLogoProps {
  className?: string;
  size?: number | string;
  alt?: string;
}

export const KapibarianLogo: React.FC<KapibarianLogoProps> = ({
  className = 'w-10 h-10',
  alt = 'Kapibarian Logo',
}) => {
  return (
    <img
      src={KAPIBARIAN_LOGO_SVG_DATA_URI}
      alt={alt}
      className={`object-contain select-none shrink-0 ${className}`}
      referrerPolicy="no-referrer"
    />
  );
};
