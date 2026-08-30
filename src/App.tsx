/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ActivePage, MentorInfo, SupervisionBooking } from './types';
import { Header } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { SchedulingForm } from './components/SchedulingForm';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';
import { SuccessModal } from './components/SuccessModal';
import { Footer } from './components/Footer';
import { fetchBookingsFromAnySource, DEFAULT_SPREADSHEET_ID, isHeaderRow } from './services/googleSheetsService';

// Default Mentor Info based on requirements
const MENTOR_DATA: MentorInfo = {
  name: 'นายณัฐวัฒน์ วรรณชัย',
  role: 'ศึกษานิเทศก์ สพป.สุโขทัย เขต 2',
  organization: 'สำนักงานเขตพื้นที่การศึกษาประถมศึกษาสุโขทัย เขต 2',
  group: 'S19',
  phone: '0987491344',
  lineId: 'xdeathxsign'
};

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('landing');
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [lastBooking, setLastBooking] = useState<SupervisionBooking | null>(null);
  
  // Admin Authentication State
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('kapibarian_admin_auth') === 'true';
  });

  // Stored Web App URL
  const [gasUrl, setGasUrl] = useState<string>(() => {
    return localStorage.getItem('kapibarian_gas_url') || '';
  });

  // Stored Bookings count for badge
  const [bookingCount, setBookingCount] = useState<number>(0);

  useEffect(() => {
    const updateCount = async () => {
      try {
        const sheetRes = await fetchBookingsFromAnySource({
          sheetIdOrUrl: localStorage.getItem('kapibarian_sheet_id') || DEFAULT_SPREADSHEET_ID
        });
        if (sheetRes.bookings && sheetRes.bookings.length > 0) {
          const cleaned = sheetRes.bookings.filter((b) => !isHeaderRow(b));
          setBookingCount(cleaned.length);
          localStorage.setItem('kapibarian_bookings', JSON.stringify(cleaned));
          return;
        }
      } catch {
        // fallback to localStorage
      }

      try {
        const history: SupervisionBooking[] = JSON.parse(localStorage.getItem('kapibarian_bookings') || '[]');
        const cleaned = history.filter((b) => !isHeaderRow(b));
        setBookingCount(cleaned.length);
      } catch {
        setBookingCount(0);
      }
    };

    updateCount();
  }, [activePage, isSuccessModalOpen]);

  const handleFormSuccess = (booking: SupervisionBooking) => {
    setLastBooking(booking);
    setIsSuccessModalOpen(true);
  };

  const handleCloseSuccessModal = () => {
    setIsSuccessModalOpen(false);
    setActivePage('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminLoginSuccess = () => {
    setIsAdminLoggedIn(true);
    setActivePage('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('kapibarian_admin_auth');
    localStorage.removeItem('kapibarian_admin_login_time');
    setIsAdminLoggedIn(false);
    setActivePage('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateTo = (page: ActivePage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden text-slate-800 bg-gradient-to-br from-[#FFFBEB] via-[#FFF7ED] to-[#FEF3C7] flex flex-col justify-between selection:bg-orange-500 selection:text-white font-['Prompt',sans-serif]">
      
      {/* Background Liquid Glass & Sleek Ambient Light Gradients */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Top-left vibrant yellow glow */}
        <div className="absolute -top-32 -left-32 w-96 h-96 sm:w-[34rem] sm:h-[34rem] rounded-full bg-gradient-to-br from-[#FFD166] to-[#F59E0B] opacity-35 blur-[100px]" />
        
        {/* Center-right energetic orange glow */}
        <div className="absolute top-1/4 -right-32 w-96 h-96 sm:w-[38rem] sm:h-[38rem] rounded-full bg-gradient-to-bl from-[#F97316] to-[#EA580C] opacity-30 blur-[120px]" />
        
        {/* Bottom soft cream ambient glow */}
        <div className="absolute -bottom-40 left-1/3 w-[42rem] h-[42rem] rounded-full bg-gradient-to-tr from-[#FEF3C7] via-[#FDE68A] to-[#F59E0B] opacity-30 blur-[110px]" />

        {/* Subtle mesh pattern overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#f97316_1px,transparent_1px)] [background-size:28px_28px] opacity-[0.07]" />
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 flex flex-col flex-1">
        
        {/* Top Navigation - Strictly 3 Buttons: หน้าแรก, ลงเวลา, ระบบแอดมิน */}
        <Header 
          activePage={activePage} 
          onNavigate={navigateTo}
        />

        {/* Page Views */}
        <main className="max-w-6xl w-full mx-auto px-3 sm:px-6 pt-2 sm:pt-4 flex-1">
          {activePage === 'landing' && (
            <LandingPage
              mentor={MENTOR_DATA}
              onNavigateToForm={() => navigateTo('form')}
              bookingCount={bookingCount}
            />
          )}

          {activePage === 'form' && (
            <SchedulingForm
              onBack={() => navigateTo('landing')}
              onSubmitSuccess={handleFormSuccess}
              gasUrl={gasUrl}
            />
          )}

          {activePage === 'admin' && (
            isAdminLoggedIn ? (
              <AdminDashboard
                mentor={MENTOR_DATA}
                onLogout={handleAdminLogout}
                onNavigateToHome={() => navigateTo('landing')}
                onNavigateToForm={() => navigateTo('form')}
              />
            ) : (
              <AdminLogin
                onLoginSuccess={handleAdminLoginSuccess}
                onBackToHome={() => navigateTo('landing')}
              />
            )
          )}
        </main>

        {/* Footer */}
        <Footer mentor={MENTOR_DATA} />

      </div>

      {/* Glassmorphism Success Modal (Exact message: "กรอกข้อมูลเสร็จสิ้นแล้ว แล้วพบกันครับ") */}
      <SuccessModal
        isOpen={isSuccessModalOpen}
        onClose={handleCloseSuccessModal}
        bookingData={lastBooking}
      />

    </div>
  );
}

