import React, { useRef, useState } from 'react';
import { X, Printer, Download, FileText, CheckCircle2, Loader2, School, Calendar, Users, BookOpen, AlertCircle, ExternalLink } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { SupervisionBooking, MentorInfo } from '../types';
import { KapibarianLogo, KAPIBARIAN_LOGO_SVG_DATA_URI } from './KapibarianLogo';
import { isHeaderRow } from '../services/googleSheetsService';

interface PrintPdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookings: SupervisionBooking[];
  mentor: MentorInfo;
}

export const PrintPdfModal: React.FC<PrintPdfModalProps> = ({
  isOpen,
  onClose,
  bookings: rawBookings,
  mentor,
}) => {
  const bookings = (rawBookings || []).filter((b) => !isHeaderRow(b));
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const printableContainerRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  // Metrics for summary
  const totalBookings = bookings.length;
  const uniqueSchools = Array.from(new Set(bookings.map((b) => b.schoolName).filter(Boolean))).length;
  const totalStudents = bookings.reduce((sum, b) => sum + (typeof b.studentCount === 'number' ? b.studentCount : 0), 0);
  
  const countR1 = bookings.filter((b) => b.sessionNumber === 'ครั้งที่ 1').length;
  const countR2 = bookings.filter((b) => b.sessionNumber === 'ครั้งที่ 2').length;
  const countR3 = bookings.filter((b) => b.sessionNumber === 'ครั้งที่ 3').length;
  const countR4 = bookings.filter((b) => b.sessionNumber === 'ครั้งที่ 4').length;

  const reportDate = new Date().toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Calculate Paginated Chunks (Optimal for A4 portrait 210mm x 297mm)
  const pages: SupervisionBooking[][] = [];
  if (totalBookings === 0) {
    pages.push([]);
  } else if (totalBookings <= 5) {
    pages.push(bookings);
  } else {
    pages.push(bookings.slice(0, 6));
    let currentIndex = 6;
    while (currentIndex < totalBookings) {
      const remaining = totalBookings - currentIndex;
      if (remaining <= 8) {
        pages.push(bookings.slice(currentIndex));
        currentIndex = totalBookings;
      } else {
        pages.push(bookings.slice(currentIndex, currentIndex + 8));
        currentIndex += 8;
      }
    }
  }

  const totalPages = pages.length;

  // Generate Standalone HTML content for printing (Clean, A4 Portrait 210mm x 297mm)
  const generateStandaloneHtml = (): string => {
    let pagesHtml = '';

    pages.forEach((pageItems, pageIdx) => {
      const pageNumber = pageIdx + 1;
      const isFirstPage = pageNumber === 1;
      const isLastPage = pageNumber === totalPages;
      const startIndex = pageIdx === 0 ? 0 : 6 + (pageIdx - 1) * 8;

      let rowsHtml = '';
      if (pageItems.length === 0) {
        rowsHtml = `
          <tr>
            <td colspan="8" style="padding: 24px; text-align: center; color: #64748b; border: 1px solid #cbd5e1; font-size: 13px;">
              ยังไม่มีข้อมูลการลงเวลานิเทศในระบบ
            </td>
          </tr>
        `;
      } else {
        pageItems.forEach((item, idx) => {
          const overallIndex = startIndex + idx + 1;
          const bg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
          const hasAccBadge = item.hasKapibarianAccount === 'มี'
            ? `<span style="background-color: #ecfdf5; color: #047857; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 11px;">✓ มี</span>`
            : `<span style="background-color: #fffbeb; color: #b45309; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 11px;">ไม่มี</span>`;

          rowsHtml += `
            <tr style="background-color: ${bg};">
              <td style="border: 1px solid #cbd5e1; padding: 6px 4px; text-align: center; font-weight: 500; font-size: 12px;">${overallIndex}</td>
              <td style="border: 1px solid #cbd5e1; padding: 6px 4px; text-align: center; font-weight: bold; color: #c2410c; font-size: 12px; white-space: nowrap;">${item.sessionNumber || '-'}</td>
              <td style="border: 1px solid #cbd5e1; padding: 6px 8px; font-weight: bold; color: #0f172a; font-size: 12px;">${item.fullName}</td>
              <td style="border: 1px solid #cbd5e1; padding: 6px 8px; color: #1e293b; font-size: 12px;">${item.schoolName}</td>
              <td style="border: 1px solid #cbd5e1; padding: 6px 8px; font-size: 12px;">
                <div style="font-weight: bold; color: #1e293b;">${item.subject}</div>
                <div style="font-size: 11px; color: #64748b;">${item.topic || ''}</div>
              </td>
              <td style="border: 1px solid #cbd5e1; padding: 6px 6px; text-align: center; font-size: 12px; white-space: nowrap;">
                <div style="font-weight: 600; color: #0f172a;">${item.supervisionDate || '-'}</div>
                <div style="font-size: 11px; color: #64748b;">${item.supervisionTime ? item.supervisionTime + ' น.' : '-'}</div>
              </td>
              <td style="border: 1px solid #cbd5e1; padding: 6px 4px; text-align: center; font-size: 12px; white-space: nowrap;">
                <div>${item.classroom || '-'}</div>
                <div style="font-size: 11px; color: #64748b;">(${item.studentCount || 0} คน)</div>
              </td>
              <td style="border: 1px solid #cbd5e1; padding: 6px 4px; text-align: center; white-space: nowrap;">
                ${hasAccBadge}
              </td>
            </tr>
          `;
        });
      }

      pagesHtml += `
        <div class="print-page">
          <div>
            ${isFirstPage ? `
              <div style="border-bottom: 2px solid #ea580c; padding-bottom: 12px; margin-bottom: 14px; text-align: center;">
                <div style="display: flex; align-items: center; justify-content: center; gap: 14px; margin-bottom: 6px;">
                  <img src="${KAPIBARIAN_LOGO_SVG_DATA_URI}" alt="Kapibarian Logo" style="width: 52px; height: 52px; object-fit: contain;" />
                  <div style="text-align: left;">
                    <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #c2410c;">
                      KAPIBARIAN SUPERVISION GROUP S19
                    </div>
                    <div style="font-size: 18px; font-weight: 900; color: #0f172a; line-height: 1.2;">
                      แบบสรุปข้อมูลการลงเวลานิเทศ ติดตาม
                    </div>
                  </div>
                </div>
                <div style="font-size: 14px; font-weight: bold; color: #1e293b; margin-top: 4px;">
                  การใช้ Kapibarian เพื่อพัฒนาความฉลาดรู้การอ่าน (RL) และการคิดวิเคราะห์ (CT) ของนักเรียน
                </div>
                <div style="font-size: 12px; color: #475569; margin-top: 2px;">
                  กลุ่ม S19 • สำนักงานเขตพื้นที่การศึกษาประถมศึกษาสุโขทัย เขต 2
                </div>
                <div style="font-size: 11px; color: #64748b; margin-top: 2px;">
                  ข้อมูลสรุป ณ วันที่ ${reportDate} • พี่เลี้ยงประจำกลุ่ม: ${mentor.name}
                </div>
              </div>

              <!-- Summary Metrics Box -->
              <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 14px; padding: 10px; border-radius: 10px; background-color: #fffbeb; border: 1px solid #fde68a; text-align: center;">
                <div style="padding: 4px;">
                  <div style="font-size: 11px; color: #475569;">ครูผู้รับการนิเทศ</div>
                  <div style="font-size: 17px; font-weight: 900; color: #c2410c;">
                    ${totalBookings} <span style="font-size: 12px; font-weight: normal; color: #475569;">ท่าน</span>
                  </div>
                </div>
                <div style="padding: 4px; border-left: 1px solid #fde68a;">
                  <div style="font-size: 11px; color: #475569;">จำนวนโรงเรียน</div>
                  <div style="font-size: 17px; font-weight: 900; color: #b45309;">
                    ${uniqueSchools} <span style="font-size: 12px; font-weight: normal; color: #475569;">แห่ง</span>
                  </div>
                </div>
                <div style="padding: 4px; border-left: 1px solid #fde68a;">
                  <div style="font-size: 11px; color: #475569;">จำนวนนักเรียน</div>
                  <div style="font-size: 17px; font-weight: 900; color: #047857;">
                    ${totalStudents.toLocaleString()} <span style="font-size: 12px; font-weight: normal; color: #475569;">คน</span>
                  </div>
                </div>
                <div style="padding: 4px; border-left: 1px solid #fde68a;">
                  <div style="font-size: 11px; color: #475569;">สัดส่วนรอบนิเทศ</div>
                  <div style="font-size: 11px; font-weight: bold; color: #334155; line-height: 1.3;">
                    ค1:${countR1} | ค2:${countR2}<br />
                    ค3:${countR3} | ค4:${countR4}
                  </div>
                </div>
              </div>
            ` : `
              <div style="border-bottom: 1.5px solid #fb923c; padding-bottom: 8px; margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between; font-size: 12px;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <img src="${KAPIBARIAN_LOGO_SVG_DATA_URI}" alt="Logo" style="width: 24px; height: 24px; object-fit: contain;" />
                  <span style="font-weight: bold; color: #c2410c;">Kapibarian S19</span>
                  <span style="color: #475569;">แบบสรุปข้อมูลการลงเวลานิเทศ ติดตาม (ต่อ)</span>
                </div>
                <div style="font-size: 11px; color: #64748b;">
                  สพป.สุโขทัย เขต 2 • ณ วันที่ ${reportDate}
                </div>
              </div>
            `}

            <!-- Table -->
            <table style="width: 100%; border-collapse: collapse; border: 1px solid #cbd5e1; margin-bottom: 14px;">
              <thead>
                <tr style="background-color: #ea580c; color: #ffffff; font-weight: bold;">
                  <th style="border: 1px solid #cbd5e1; padding: 7px 4px; text-align: center; width: 36px; font-size: 12px;">ที่</th>
                  <th style="border: 1px solid #cbd5e1; padding: 7px 4px; text-align: center; width: 65px; font-size: 12px;">รอบ</th>
                  <th style="border: 1px solid #cbd5e1; padding: 7px 8px; text-align: left; width: 145px; font-size: 12px;">ชื่อ-สกุล ครูผู้สอน</th>
                  <th style="border: 1px solid #cbd5e1; padding: 7px 8px; text-align: left; width: 145px; font-size: 12px;">โรงเรียน</th>
                  <th style="border: 1px solid #cbd5e1; padding: 7px 8px; text-align: left; font-size: 12px;">วิชา / กิจกรรมที่สอน</th>
                  <th style="border: 1px solid #cbd5e1; padding: 7px 6px; text-align: center; width: 105px; font-size: 12px;">วัน-เวลานิเทศ</th>
                  <th style="border: 1px solid #cbd5e1; padding: 7px 4px; text-align: center; width: 75px; font-size: 12px;">ชั้น (นร.)</th>
                  <th style="border: 1px solid #cbd5e1; padding: 7px 4px; text-align: center; width: 55px; font-size: 12px;">Account</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
            </table>

            ${isLastPage ? `
              <!-- Signature Block on Last Page -->
              <div style="margin-top: 24px; padding-top: 12px; border-top: 1px solid #e2e8f0; display: flex; justify-content: flex-end; page-break-inside: avoid;">
                <div style="text-align: center; width: 280px;">
                  <p style="font-size: 13px; color: #334155; margin-bottom: 24px;">
                    ลงชื่อ ................................................................ ผู้รายงาน
                  </p>
                  <div>
                    <p style="font-size: 14px; font-weight: bold; color: #0f172a; margin-bottom: 3px;">
                      ( ${mentor.name} )
                    </p>
                    <p style="font-size: 12px; color: #475569; margin-bottom: 2px;">
                      ${mentor.role}
                    </p>
                    <p style="font-size: 11px; color: #64748b;">
                      ${mentor.organization}
                    </p>
                  </div>
                </div>
              </div>
            ` : ''}
          </div>

          <!-- Document Footer -->
          <div style="margin-top: 12px; padding-top: 8px; border-top: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; font-size: 11px; color: #64748b;">
            <span>เอกสารสรุปผลการจัดตารางนิเทศ ติดตาม Kapibarian (RL & CT) • กลุ่ม S19</span>
            <span style="font-weight: bold; color: #334155;">หน้า ${pageNumber} จาก ${totalPages} หน้า</span>
          </div>
        </div>
      `;
    });

    return `
      <!DOCTYPE html>
      <html lang="th">
        <head>
          <meta charset="UTF-8" />
          <title>สรุปการลงเวลานิเทศ_กลุ่มS19</title>
          <link rel="preconnect" href="https://fonts.googleapis.com">
          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
          <link href="https://fonts.googleapis.com/css2?family=Prompt:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=Sarabun:wght@300;400;500;600;700&display=swap" rel="stylesheet">
          <style>
            * {
              box-sizing: border-box;
              margin: 0;
              padding: 0;
              font-family: 'Prompt', 'Sarabun', 'Segoe UI', Tahoma, sans-serif;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            @page {
              size: A4 portrait;
              margin: 0;
            }
            html, body {
              background-color: #ffffff;
              color: #0f172a;
              margin: 0;
              padding: 0;
              width: 210mm;
            }
            .print-page {
              width: 210mm;
              height: 296mm;
              min-height: 296mm;
              max-height: 296mm;
              padding: 14mm 12mm 12mm 12mm;
              margin: 0 auto;
              background: #ffffff;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              page-break-after: always;
              break-after: page;
              overflow: hidden;
              box-sizing: border-box;
            }
            @media print {
              html, body {
                width: 210mm;
                height: 297mm;
              }
              .print-page {
                width: 210mm;
                height: 297mm;
                page-break-after: always;
                break-after: page;
                margin: 0;
                padding: 12mm 10mm;
              }
              .print-page:last-child {
                page-break-after: auto;
                break-after: auto;
              }
            }
          </style>
        </head>
        <body>
          ${pagesHtml}
        </body>
      </html>
    `;
  };

  // Robust Multi-Method Print Engine
  const handlePrint = () => {
    setIsPrinting(true);
    setErrorMessage(null);

    const htmlContent = generateStandaloneHtml();

    try {
      // Strategy 1: Open dedicated print popup window
      const printWindow = window.open('', '_blank', 'width=1000,height=900,menubar=no,toolbar=no,location=no,status=no');
      
      if (printWindow) {
        printWindow.document.open();
        printWindow.document.write(htmlContent);
        printWindow.document.close();

        // Trigger print once document is ready
        setTimeout(() => {
          try {
            printWindow.focus();
            printWindow.print();
          } catch (e) {
            console.warn('Popup print error:', e);
          } finally {
            setIsPrinting(false);
          }
        }, 600);
        return;
      }

      // Strategy 2: Use visible-rendered hidden container print iframe
      const existingIframe = document.getElementById('print-report-iframe');
      if (existingIframe) {
        existingIframe.remove();
      }

      const iframe = document.createElement('iframe');
      iframe.id = 'print-report-iframe';
      iframe.style.position = 'fixed';
      iframe.style.top = '0';
      iframe.style.left = '0';
      iframe.style.width = '100%';
      iframe.style.height = '100%';
      iframe.style.zIndex = '-1';
      iframe.style.opacity = '0.01';
      iframe.style.pointerEvents = 'none';
      iframe.style.border = 'none';

      document.body.appendChild(iframe);

      const doc = iframe.contentWindow?.document;
      if (doc) {
        doc.open();
        doc.write(htmlContent);
        doc.close();

        setTimeout(() => {
          try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
          } catch (e) {
            console.warn('Iframe print error, falling back to window.print():', e);
            window.print();
          } finally {
            setIsPrinting(false);
            setTimeout(() => {
              iframe.remove();
            }, 3000);
          }
        }, 600);
      } else {
        throw new Error('Cannot write to print iframe');
      }
    } catch (err) {
      console.warn('Print fallback to window.print', err);
      setIsPrinting(false);
      window.print();
    }
  };

  // Open standalone print page in new tab for 100% guarantee
  const handleOpenPrintTab = () => {
    const htmlContent = generateStandaloneHtml();
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    window.open(blobUrl, '_blank');
  };

  // Real PDF Generation & Download Handler (A4 Portrait 210mm x 297mm, High Res, Zero Font Distortion)
  const handleDownloadPdf = async () => {
    setIsGeneratingPdf(true);
    setDownloadSuccess(false);
    setErrorMessage(null);

    try {
      const renderContainer = document.createElement('div');
      renderContainer.id = 'pdf-render-container';
      renderContainer.style.position = 'fixed';
      renderContainer.style.left = '-9999px';
      renderContainer.style.top = '0';
      renderContainer.style.width = '794px'; // 210mm @ 96 DPI
      renderContainer.style.zIndex = '-9999';
      renderContainer.style.background = '#ffffff';

      renderContainer.innerHTML = generateStandaloneHtml();
      document.body.appendChild(renderContainer);

      if (document.fonts) {
        await document.fonts.ready;
      }

      const pageElements = renderContainer.querySelectorAll<HTMLElement>('.print-page');
      if (pageElements.length === 0) {
        throw new Error('No page sheets found for rendering');
      }

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });

      for (let i = 0; i < pageElements.length; i++) {
        const pageEl = pageElements[i];

        pageEl.style.width = '794px';
        pageEl.style.height = '1123px';
        pageEl.style.minHeight = '1123px';
        pageEl.style.maxHeight = '1123px';

        const canvas = await html2canvas(pageEl, {
          scale: 2.5,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
          width: 794,
          height: 1123,
          onclone: (clonedDoc) => {
            const styles = clonedDoc.querySelectorAll('style, link[rel="stylesheet"]');
            styles.forEach((s) => {
              if (s.textContent?.includes('oklch') || s.getAttribute('href')?.includes('tailwindcss')) {
                s.remove();
              }
            });
          },
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.98);

        if (i > 0) {
          pdf.addPage('a4', 'portrait');
        }

        pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
      }

      renderContainer.remove();

      const formattedDate = new Date().toISOString().slice(0, 10);
      const filename = `สรุปการลงเวลานิเทศ_กลุ่มS19_${formattedDate}.pdf`;
      pdf.save(filename);

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 4000);
    } catch (error: any) {
      console.error('Error generating PDF:', error);
      setErrorMessage('เกิดข้อผิดพลาดในการสร้างไฟล์ PDF: ' + (error?.message || ''));
      const rc = document.getElementById('pdf-render-container');
      if (rc) rc.remove();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-md overflow-y-auto print:p-0 print:bg-white print:static">
      
      {/* Container Box */}
      <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden my-4 flex flex-col max-h-[94vh] print:max-h-none print:shadow-none print:rounded-none print:w-full print:my-0 print:border-none">
        
        {/* Modal Toolbar (Hidden when printing) */}
        <div className="bg-slate-900 text-white px-5 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0 print:hidden border-b border-slate-800">
          <div className="flex items-center gap-3">
            <KapibarianLogo className="w-9 h-9" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold">
                  เอกสารสรุปการลงเวลานิเทศ (ขนาด A4 แนวตั้ง 21.0 x 29.7 ซม.)
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-semibold">
                  ทั้งหมด {totalPages} หน้า
                </span>
              </div>
              <p className="text-xs text-slate-400">
                รองรับการดาวน์โหลดไฟล์ PDF ขนาด A4 คมชัดสูง และสั่งพิมพ์ผ่านเครื่องพิมพ์
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            
            {/* Real Download PDF Button */}
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf || isPrinting}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md flex items-center gap-1.5 transition cursor-pointer"
              title="ดาวน์โหลดเป็นไฟล์ PDF ขนาด A4 แนวตั้ง (.pdf)"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>กำลังสร้าง PDF...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>ดาวน์โหลดไฟล์ PDF</span>
                </>
              )}
            </button>

            {/* Real Working Print Button */}
            <button
              type="button"
              onClick={handlePrint}
              disabled={isGeneratingPdf || isPrinting}
              className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-60 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md flex items-center gap-1.5 transition cursor-pointer"
              title="สั่งพิมพ์เอกสาร A4 ทันที"
            >
              {isPrinting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>กำลังสั่งพิมพ์...</span>
                </>
              ) : (
                <>
                  <Printer className="w-4 h-4 text-white" />
                  <span>พิมพ์</span>
                </>
              )}
            </button>

            {/* Open Print View in Tab */}
            <button
              type="button"
              onClick={handleOpenPrintTab}
              className="hidden sm:inline-flex px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-semibold border border-slate-700 shadow-sm items-center gap-1 transition cursor-pointer"
              title="เปิดหน้าสำหรับพิมพ์แยกในแท็บใหม่"
            >
              <ExternalLink className="w-3.5 h-3.5 text-orange-400" />
              <span>เปิดแท็บพิมพ์</span>
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Download Success Banner */}
        {downloadSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-2.5 text-emerald-800 text-xs sm:text-sm font-semibold flex items-center gap-2 print:hidden animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>ดาวน์โหลดไฟล์ PDF ขนาด A4 แนวตั้งเรียบร้อยแล้ว! (ข้อความคมชัด ไม่เพี้ยน พร้อมโลโก้ Kapibarian)</span>
          </div>
        )}

        {/* Error Message */}
        {errorMessage && (
          <div className="bg-rose-50 border-b border-rose-200 px-6 py-2.5 text-rose-800 text-xs sm:text-sm font-semibold flex items-center gap-2 print:hidden">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Printable & Interactive Preview Area */}
        <div className="p-4 sm:p-8 overflow-y-auto bg-slate-200/70 print:bg-white print:p-0 print:overflow-visible space-y-6">
          
          <div ref={printableContainerRef} id="printable-all-pages" className="space-y-6 print:space-y-0">
            
            {pages.map((pageItems, pageIdx) => {
              const pageNumber = pageIdx + 1;
              const isFirstPage = pageNumber === 1;
              const isLastPage = pageNumber === totalPages;
              const startIndex = pageIdx === 0 ? 0 : 6 + (pageIdx - 1) * 8;

              return (
                <div
                  key={pageNumber}
                  className="pdf-page-sheet w-full max-w-[210mm] min-h-[297mm] mx-auto bg-white p-8 sm:p-10 shadow-xl print:shadow-none print:p-8 print:w-full print:max-w-none text-slate-900 font-['Prompt',sans-serif] leading-normal flex flex-col justify-between print:page-break-after"
                  style={{
                    boxSizing: 'border-box',
                    pageBreakAfter: pageIdx < totalPages - 1 ? 'always' : 'auto',
                  }}
                >
                  
                  {/* Top Content */}
                  <div>
                    
                    {/* Header */}
                    {isFirstPage ? (
                      <div className="border-b-2 pb-3 mb-4 text-center" style={{ borderBottomColor: '#ea580c' }}>
                        <div className="flex items-center justify-center gap-3.5 mb-1.5">
                          <KapibarianLogo className="w-12 h-12" />
                          <div className="text-left">
                            <span className="text-[10px] font-extrabold uppercase tracking-widest block" style={{ color: '#ea580c' }}>
                              KAPIBARIAN SUPERVISION GROUP S19
                            </span>
                            <h1 className="text-base sm:text-lg font-black leading-tight" style={{ color: '#0f172a' }}>
                              แบบสรุปข้อมูลการลงเวลานิเทศ ติดตาม
                            </h1>
                          </div>
                        </div>

                        <h2 className="text-xs sm:text-sm font-bold" style={{ color: '#1e293b' }}>
                          การใช้ Kapibarian เพื่อพัฒนาความฉลาดรู้การอ่าน (RL) และการคิดวิเคราะห์ (CT) ของนักเรียน
                        </h2>
                        <p className="text-[11px] mt-0.5" style={{ color: '#475569' }}>
                          กลุ่ม S19 • สำนักงานเขตพื้นที่การศึกษาประถมศึกษาสุโขทัย เขต 2
                        </p>
                        <p className="text-[10px] mt-0.5" style={{ color: '#64748b' }}>
                          ข้อมูลสรุป ณ วันที่ {reportDate} • พี่เลี้ยงประจำกลุ่ม: {mentor.name}
                        </p>
                      </div>
                    ) : (
                      <div className="border-b pb-2 mb-4 flex items-center justify-between text-xs" style={{ borderBottomColor: '#fb923c' }}>
                        <div className="flex items-center gap-2">
                          <KapibarianLogo className="w-6 h-6" />
                          <span className="font-bold" style={{ color: '#c2410c' }}>Kapibarian S19</span>
                          <span style={{ color: '#475569' }}>แบบสรุปข้อมูลการลงเวลานิเทศ ติดตาม (ต่อ)</span>
                        </div>
                        <div className="text-[10px]" style={{ color: '#64748b' }}>
                          สพป.สุโขทัย เขต 2 • ณ วันที่ {reportDate}
                        </div>
                      </div>
                    )}

                    {/* Metrics Overview Box (Page 1 only) */}
                    {isFirstPage && (
                      <div 
                        className="grid grid-cols-4 gap-2 mb-4 p-2.5 rounded-xl border text-center print:border-slate-300"
                        style={{ backgroundColor: '#fffbeb', borderColor: '#fde68a' }}
                      >
                        <div className="p-1">
                          <span className="block text-[9.5px]" style={{ color: '#475569' }}>ครูผู้รับการนิเทศ</span>
                          <strong className="text-sm sm:text-base font-black block" style={{ color: '#c2410c' }}>
                            {totalBookings} <span className="text-[10px] font-normal" style={{ color: '#475569' }}>ท่าน</span>
                          </strong>
                        </div>
                        <div className="p-1 border-l" style={{ borderLeftColor: '#fde68a' }}>
                          <span className="block text-[9.5px]" style={{ color: '#475569' }}>จำนวนโรงเรียน</span>
                          <strong className="text-sm sm:text-base font-black block" style={{ color: '#b45309' }}>
                            {uniqueSchools} <span className="text-[10px] font-normal" style={{ color: '#475569' }}>แห่ง</span>
                          </strong>
                        </div>
                        <div className="p-1 border-l" style={{ borderLeftColor: '#fde68a' }}>
                          <span className="block text-[9.5px]" style={{ color: '#475569' }}>จำนวนนักเรียน</span>
                          <strong className="text-sm sm:text-base font-black block" style={{ color: '#047857' }}>
                            {totalStudents.toLocaleString()} <span className="text-[10px] font-normal" style={{ color: '#475569' }}>คน</span>
                          </strong>
                        </div>
                        <div className="p-1 border-l" style={{ borderLeftColor: '#fde68a' }}>
                          <span className="block text-[9.5px]" style={{ color: '#475569' }}>สัดส่วนรอบนิเทศ</span>
                          <span className="text-[9.5px] font-semibold block leading-tight" style={{ color: '#334155' }}>
                            ค1:{countR1} | ค2:{countR2}<br />
                            ค3:{countR3} | ค4:{countR4}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Main Table */}
                    <div className="w-full overflow-x-auto print:overflow-visible mb-4">
                      <table className="w-full text-[10px] border-collapse border" style={{ borderColor: '#cbd5e1' }}>
                        <thead>
                          <tr style={{ backgroundColor: '#ea580c', color: '#ffffff' }} className="font-bold print:bg-slate-200 print:text-black">
                            <th className="border p-1.5 text-center w-7" style={{ borderColor: '#cbd5e1' }}>ที่</th>
                            <th className="border p-1.5 text-center w-14" style={{ borderColor: '#cbd5e1' }}>รอบ</th>
                            <th className="border p-1.5 text-left w-32" style={{ borderColor: '#cbd5e1' }}>ชื่อ-สกุล ครูผู้สอน</th>
                            <th className="border p-1.5 text-left w-32" style={{ borderColor: '#cbd5e1' }}>โรงเรียน</th>
                            <th className="border p-1.5 text-left" style={{ borderColor: '#cbd5e1' }}>วิชา / กิจกรรมที่สอน</th>
                            <th className="border p-1.5 text-center w-24" style={{ borderColor: '#cbd5e1' }}>วัน-เวลานิเทศ</th>
                            <th className="border p-1.5 text-center w-16" style={{ borderColor: '#cbd5e1' }}>ชั้น (นร.)</th>
                            <th className="border p-1.5 text-center w-12" style={{ borderColor: '#cbd5e1' }}>Account</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pageItems.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="border p-6 text-center" style={{ borderColor: '#cbd5e1', color: '#64748b' }}>
                                ยังไม่มีข้อมูลการลงเวลานิเทศในระบบ
                              </td>
                            </tr>
                          ) : (
                            pageItems.map((item, idx) => {
                              const overallIndex = startIndex + idx + 1;
                              const isEven = idx % 2 === 0;
                              return (
                                <tr 
                                  key={item.id || idx}
                                  style={{ backgroundColor: isEven ? '#ffffff' : '#f8fafc' }}
                                >
                                  <td className="border p-1.5 text-center font-medium" style={{ borderColor: '#cbd5e1' }}>
                                    {overallIndex}
                                  </td>
                                  <td className="border p-1.5 text-center font-semibold whitespace-nowrap" style={{ borderColor: '#cbd5e1', color: '#c2410c' }}>
                                    {item.sessionNumber || '-'}
                                  </td>
                                  <td className="border p-1.5 font-bold" style={{ borderColor: '#cbd5e1', color: '#0f172a' }}>
                                    {item.fullName}
                                  </td>
                                  <td className="border p-1.5" style={{ borderColor: '#cbd5e1', color: '#1e293b' }}>
                                    {item.schoolName}
                                  </td>
                                  <td className="border p-1.5" style={{ borderColor: '#cbd5e1' }}>
                                    <div className="font-semibold" style={{ color: '#1e293b' }}>{item.subject}</div>
                                    <div className="text-[9px] line-clamp-1" style={{ color: '#64748b' }}>{item.topic}</div>
                                  </td>
                                  <td className="border p-1.5 text-center whitespace-nowrap" style={{ borderColor: '#cbd5e1' }}>
                                    <div className="font-medium" style={{ color: '#0f172a' }}>{item.supervisionDate || '-'}</div>
                                    <div className="text-[8.5px]" style={{ color: '#64748b' }}>{item.supervisionTime ? item.supervisionTime + ' น.' : '-'}</div>
                                  </td>
                                  <td className="border p-1.5 text-center whitespace-nowrap" style={{ borderColor: '#cbd5e1' }}>
                                    <div style={{ color: '#1e293b' }}>{item.classroom}</div>
                                    <div className="text-[8.5px]" style={{ color: '#64748b' }}>({item.studentCount || 0} คน)</div>
                                  </td>
                                  <td className="border p-1.5 text-center whitespace-nowrap" style={{ borderColor: '#cbd5e1' }}>
                                    <span 
                                      className="px-1 py-0.5 rounded text-[8.5px] font-bold inline-block"
                                      style={{
                                        backgroundColor: item.hasKapibarianAccount === 'มี' ? '#ecfdf5' : '#fffbeb',
                                        color: item.hasKapibarianAccount === 'มี' ? '#047857' : '#b45309',
                                      }}
                                    >
                                      {item.hasKapibarianAccount === 'มี' ? '✓ มี' : 'ไม่มี'}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Signature Block (Last Page only) */}
                    {isLastPage && (
                      <div className="mt-6 pt-3 border-t break-inside-avoid flex justify-end" style={{ borderTopColor: '#e2e8f0' }}>
                        <div className="text-center w-72 space-y-3.5">
                          <p className="text-[11px]" style={{ color: '#334155' }}>
                            ลงชื่อ ................................................................ ผู้รายงาน
                          </p>
                          <div>
                            <p className="text-xs font-bold" style={{ color: '#0f172a' }}>
                              ( {mentor.name} )
                            </p>
                            <p className="text-[10px]" style={{ color: '#475569' }}>
                              {mentor.role}
                            </p>
                            <p className="text-[9.5px]" style={{ color: '#64748b' }}>
                              {mentor.organization}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Document Footer */}
                  <div className="mt-4 pt-2 border-t flex items-center justify-between text-[8.5px]" style={{ borderTopColor: '#e2e8f0', color: '#64748b' }}>
                    <span>
                      เอกสารสรุปผลการจัดตารางนิเทศ ติดตาม Kapibarian (RL & CT) • กลุ่ม S19
                    </span>
                    <span className="font-semibold" style={{ color: '#334155' }}>
                      หน้า {pageNumber} จาก {totalPages} หน้า
                    </span>
                  </div>

                </div>
              );
            })}

          </div>

        </div>

      </div>

    </div>
  );
};
