import { SupervisionBooking } from '../types';

export const DEFAULT_SPREADSHEET_ID = '1SQgj-cZi2l-OUWLU_wXW-fExa2rovghDs9uDDxRUThs';
export const DEFAULT_SPREADSHEET_URL = 'https://docs.google.com/spreadsheets/d/1SQgj-cZi2l-OUWLU_wXW-fExa2rovghDs9uDDxRUThs/edit?usp=drivesdk';
export const SHEET_NAME_TITLE = 'ข้อมูลการลงนิเทศ ติดตาม RL และ CT';
export const TAB_NAME = 'บันทึกการนิเทศ';

export interface SheetInfo {
  id: string;
  url: string;
  name: string;
  createdNow?: boolean;
}

export const HEADERS = [
  'ประทับเวลา (Timestamp)',
  'รอบการนิเทศ',
  'ชื่อ-นามสกุล ครูผู้สอน',
  'ชื่อโรงเรียน',
  'กลุ่มสาระการเรียนรู้ / รายวิชา',
  'เรื่อง / หัวข้อ / กิจกรรมที่สอน',
  'วันที่รับการนิเทศ',
  'ช่วงเวลาที่นัดหมาย',
  'ระดับชั้นที่สอน',
  'จำนวนนักเรียน (คน)',
  'มี Account Kapibarian ของนักเรียนแล้วหรือยัง',
  'อีเมลผู้บันทึกข้อมูล'
];

export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * Google Apps Script สำหรับเชื่อมต่อระบบลงเวลานิเทศ Kapibarian
 * เชื่อมต่อกับ Google Sheet: https://docs.google.com/spreadsheets/d/1SQgj-cZi2l-OUWLU_wXW-fExa2rovghDs9uDDxRUThs/edit
 */
const SPREADSHEET_ID = "${DEFAULT_SPREADSHEET_ID}";
const TAB_NAME = "บันทึกการนิเทศ";

function doGet(e) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = ss.getSheetByName(TAB_NAME) || ss.getSheets()[0];
    const data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) {
      return ContentService.createTextOutput(JSON.stringify({ bookings: [] }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    const headers = data[0];
    const bookings = [];
    
    for (let i = 1; i < data.length; i++) {
      const r = data[i];
      if (!r || r.every(cell => cell === '' || cell === null)) continue;
      
      bookings.push({
        id: "gas-" + i + "-" + (r[0] ? new Date(r[0]).getTime() : Date.now()),
        submittedAt: r[0] ? Utilities.formatDate(new Date(r[0]), "Asia/Bangkok", "d/M/yyyy, HH:mm:ss") : Utilities.formatDate(new Date(), "Asia/Bangkok", "d/M/yyyy, HH:mm:ss"),
        sessionNumber: r[1] || "ครั้งที่ 1",
        fullName: r[2] || "",
        schoolName: r[3] || "",
        subject: r[4] || "",
        topic: r[5] || "",
        supervisionDate: r[6] || "",
        supervisionTime: r[7] || "",
        classroom: r[8] || "",
        studentCount: r[9] !== "" && !isNaN(r[9]) ? Number(r[9]) : "",
        hasKapibarianAccount: r[10] || "มี"
      });
    }
    
    return ContentService.createTextOutput(JSON.stringify({ bookings: bookings }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = ss.getSheetByName(TAB_NAME);
    
    if (!sheet) {
      sheet = ss.getSheets()[0];
    }
    
    // If sheet is totally empty, write headers
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'ประทับเวลา (Timestamp)',
        'รอบการนิเทศ',
        'ชื่อ-นามสกุล ครูผู้สอน',
        'ชื่อโรงเรียน',
        'กลุ่มสาระการเรียนรู้ / รายวิชา',
        'เรื่อง / หัวข้อ / กิจกรรมที่สอน',
        'วันที่รับการนิเทศ',
        'ช่วงเวลาที่นัดหมาย',
        'ระดับชั้นที่สอน',
        'จำนวนนักเรียน (คน)',
        'มี Account Kapibarian ของนักเรียนแล้วหรือยัง',
        'อีเมลผู้บันทึกข้อมูล'
      ]);
    }
    
    const payload = JSON.parse(e.postData.contents);
    const nowStr = Utilities.formatDate(new Date(), "Asia/Bangkok", "d/M/yyyy, HH:mm:ss");
    
    sheet.appendRow([
      payload.submittedAt || nowStr,
      payload.sessionNumber || "",
      payload.fullName || "",
      payload.schoolName || "",
      payload.subject || "",
      payload.topic || "",
      payload.supervisionDate || "",
      payload.supervisionTime || "",
      payload.classroom || "",
      payload.studentCount || "",
      payload.hasKapibarianAccount || "มี",
      "-"
    ]);
    
    return ContentService.createTextOutput(JSON.stringify({ success: true, message: "บันทึกข้อมูลเรียบร้อยแล้ว" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
`;

/**
 * Checks if a row or booking object represents a table header row rather than an actual user submission.
 */
export function isHeaderRow(row: (string | null | undefined)[] | Partial<SupervisionBooking>): boolean {
  if (!row) return true;

  if (Array.isArray(row)) {
    const text = row.map(c => (c || '').toString().trim().toLowerCase()).join(' ');
    if (!text || text.length === 0) return true; // empty row
    return (
      text.includes('ประทับเวลา') ||
      text.includes('timestamp') ||
      text.includes('รอบการนิเทศ') ||
      text.includes('ชื่อ-นามสกุล') ||
      text.includes('ครูผู้สอน') ||
      text.includes('ชื่อโรงเรียน') ||
      text.includes('กลุ่มสาระ') ||
      text.includes('เรื่อง / หัวข้อ') ||
      text.includes('วันที่รับการนิเทศ') ||
      text.includes('ช่วงเวลาที่นัดหมาย') ||
      text.includes('ระดับชั้นที่สอน') ||
      text.includes('account kapibarian')
    );
  }

  const fullName = (row.fullName || '').trim().toLowerCase();
  const sessionNumber = (row.sessionNumber || '').trim().toLowerCase();
  const schoolName = (row.schoolName || '').trim().toLowerCase();
  const submittedAt = (row.submittedAt || '').trim().toLowerCase();
  const subject = (row.subject || '').trim().toLowerCase();
  const topic = (row.topic || '').trim().toLowerCase();
  const classroom = (row.classroom || '').trim().toLowerCase();

  // If fields match the column header definitions
  if (
    fullName.includes('ชื่อ-นามสกุล') ||
    fullName.includes('ครูผู้สอน') ||
    schoolName.includes('ชื่อโรงเรียน') ||
    sessionNumber.includes('รอบการนิเทศ') ||
    submittedAt.includes('ประทับเวลา') ||
    submittedAt.includes('timestamp') ||
    subject.includes('กลุ่มสาระการเรียนรู้') ||
    subject.includes('รายวิชา') ||
    topic.includes('เรื่อง / หัวข้อ') ||
    classroom.includes('ระดับชั้นที่สอน')
  ) {
    return true;
  }

  return false;
}

/**
 * Extracts clean Google Spreadsheet ID from any URL or raw ID string
 */
export function extractSpreadsheetId(input: string): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9-_]{20,60}$/.test(trimmed)) {
    return trimmed;
  }
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    return match[1];
  }
  return null;
}

/**
 * Parses CSV text taking quotes, escaped quotes, and newlines into account
 */
export function parseCSV(text: string): string[][] {
  const lines: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        cell += '"';
        i++; // skip escaped quote
      } else if (char === '"') {
        inQuotes = false;
      } else {
        cell += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        row.push(cell.trim());
        cell = '';
      } else if (char === '\r' && nextChar === '\n') {
        row.push(cell.trim());
        lines.push(row);
        row = [];
        cell = '';
        i++; // skip \n
      } else if (char === '\n' || char === '\r') {
        row.push(cell.trim());
        lines.push(row);
        row = [];
        cell = '';
      } else {
        cell += char;
      }
    }
  }

  if (cell || row.length > 0) {
    row.push(cell.trim());
    lines.push(row);
  }

  return lines;
}

/**
 * Searches user's Google Drive for an existing spreadsheet named "ข้อมูลการลงนิเทศ ติดตาม RL และ CT".
 * If not found, creates a new formatted Google Spreadsheet with the required headers.
 */
export async function getOrCreateSupervisionSheet(accessToken: string): Promise<SheetInfo> {
  // 1. Search in Drive
  const query = encodeURIComponent(
    `name = '${SHEET_NAME_TITLE}' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false`
  );
  
  try {
    const searchRes = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,webViewLink)`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (searchRes.ok) {
      const searchData = await searchRes.json();
      if (searchData.files && searchData.files.length > 0) {
        const file = searchData.files[0];
        const sheetUrl = file.webViewLink || `https://docs.google.com/spreadsheets/d/${file.id}/edit`;
        
        localStorage.setItem('kapibarian_sheet_id', file.id);
        localStorage.setItem('kapibarian_sheet_url', sheetUrl);

        return {
          id: file.id,
          url: sheetUrl,
          name: file.name,
          createdNow: false,
        };
      }
    }
  } catch (err) {
    console.warn('Drive search error, falling back to create:', err);
  }

  // 2. Create New Google Spreadsheet
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: SHEET_NAME_TITLE,
      },
      sheets: [
        {
          properties: {
            title: TAB_NAME,
            gridProperties: {
              frozenRowCount: 1,
            },
          },
        },
      ],
    }),
  });

  if (!createRes.ok) {
    const errBody = await createRes.text();
    throw new Error(`ไม่สามารถสร้าง Google Sheet ได้: ${errBody}`);
  }

  const newSheetData = await createRes.json();
  const spreadsheetId = newSheetData.spreadsheetId;
  const sheetUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  // 3. Write Headers
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'${TAB_NAME}'!A1:L1?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: `'${TAB_NAME}'!A1:L1`,
        majorDimension: 'ROWS',
        values: [HEADERS],
      }),
    }
  );

  // 4. Format header row styling (Amber/Orange background, White bold text)
  try {
    const sheetId = newSheetData.sheets?.[0]?.properties?.sheetId || 0;
    await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            repeatCell: {
              range: {
                sheetId: sheetId,
                startRowIndex: 0,
                endRowIndex: 1,
                startColumnIndex: 0,
                endColumnIndex: HEADERS.length,
              },
              cell: {
                userEnteredFormat: {
                  backgroundColor: {
                    red: 0.96,
                    green: 0.55,
                    blue: 0.15,
                  },
                  textFormat: {
                    foregroundColor: {
                      red: 1,
                      green: 1,
                      blue: 1,
                    },
                    fontSize: 11,
                    bold: true,
                  },
                  horizontalAlignment: 'CENTER',
                  verticalAlignment: 'MIDDLE',
                  wrapStrategy: 'WRAP',
                },
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment,verticalAlignment,wrapStrategy)',
            },
          },
          {
            autoResizeDimensions: {
              dimensions: {
                sheetId: sheetId,
                dimension: 'COLUMNS',
                startIndex: 0,
                endIndex: HEADERS.length,
              },
            },
          },
        ],
      }),
    });
  } catch (fmtErr) {
    console.warn('Formatting header failed (non-critical):', fmtErr);
  }

  // Cache
  localStorage.setItem('kapibarian_sheet_id', spreadsheetId);
  localStorage.setItem('kapibarian_sheet_url', sheetUrl);

  return {
    id: spreadsheetId,
    url: sheetUrl,
    name: SHEET_NAME_TITLE,
    createdNow: true,
  };
}

/**
 * Appends a booking record into the Google Sheet
 */
export async function appendBookingToGoogleSheet(
  accessToken: string,
  spreadsheetId: string,
  booking: SupervisionBooking,
  userEmail?: string
): Promise<boolean> {
  const rowValues = [
    booking.submittedAt || new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' }),
    booking.sessionNumber,
    booking.fullName,
    booking.schoolName,
    booking.subject,
    booking.topic,
    booking.supervisionDate,
    booking.supervisionTime,
    booking.classroom,
    booking.studentCount !== '' ? String(booking.studentCount) : '',
    booking.hasKapibarianAccount,
    userEmail || '-'
  ];

  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A:L:append?valueInputOption=USER_ENTERED`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: 'A:L',
        majorDimension: 'ROWS',
        values: [rowValues],
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`บันทึกลง Google Sheet ล้มเหลว: ${errText}`);
  }

  return true;
}

/**
 * Fetches all supervision bookings from Google Sheet via OAuth v4 API
 */
export async function fetchBookingsFromGoogleSheet(
  accessToken: string,
  spreadsheetId: string
): Promise<SupervisionBooking[]> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A2:L`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!res.ok) {
    throw new Error('ไม่สามารถดึงข้อมูลจาก Google Sheet API ได้');
  }

  const data = await res.json();
  const rows: string[][] = data.values || [];

  return rows
    .filter((r) => r.some((c) => c && c.trim().length > 0) && !isHeaderRow(r))
    .map((r, idx): SupervisionBooking => ({
      id: `gsheet-${idx}-${Date.now()}`,
      submittedAt: r[0] || '',
      sessionNumber: (r[1] as any) || 'ครั้งที่ 1',
      fullName: r[2] || '',
      schoolName: r[3] || '',
      subject: r[4] || '',
      topic: r[5] || '',
      supervisionDate: r[6] || '',
      supervisionTime: r[7] || '',
      classroom: r[8] || '',
      studentCount: r[9] !== '' && !isNaN(Number(r[9])) ? Number(r[9]) : '',
      hasKapibarianAccount: (r[10] as any) || 'มี',
    }))
    .filter((b) => !isHeaderRow(b));
}

/**
 * Overwrites / Updates all booking rows in the Google Sheet
 */
export async function overwriteAllBookingsInGoogleSheet(
  accessToken: string,
  spreadsheetId: string,
  bookings: SupervisionBooking[]
): Promise<boolean> {
  // Clear old data from row 2 downwards
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A2:L1000:clear`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (bookings.length === 0) return true;

  const rows = bookings.map((b) => [
    b.submittedAt || new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' }),
    b.sessionNumber,
    b.fullName,
    b.schoolName,
    b.subject,
    b.topic,
    b.supervisionDate,
    b.supervisionTime,
    b.classroom,
    b.studentCount !== '' ? String(b.studentCount) : '',
    b.hasKapibarianAccount,
    '-'
  ]);

  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A2:L${rows.length + 1}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: `A2:L${rows.length + 1}`,
        majorDimension: 'ROWS',
        values: rows,
      }),
    }
  );

  return res.ok;
}

/**
 * Unified multi-method fetcher that works with:
 * 1. Google Apps Script Web App URL (GET API)
 * 2. Public Google Sheet link / ID via Google Visualization (GViz) API
 * 3. Public Google Sheet link / ID via CSV Export API
 * 4. Google Sheets v4 API (via OAuth token)
 */
export async function fetchBookingsFromAnySource(params?: {
  sheetIdOrUrl?: string | null;
  gasUrl?: string | null;
  accessToken?: string | null;
}): Promise<{ bookings: SupervisionBooking[]; source: string; error?: string }> {
  const currentSheetInput = params?.sheetIdOrUrl || localStorage.getItem('kapibarian_sheet_url') || localStorage.getItem('kapibarian_sheet_id') || DEFAULT_SPREADSHEET_ID;
  const currentGasUrl = params?.gasUrl || localStorage.getItem('kapibarian_gas_url');
  const currentToken = params?.accessToken || localStorage.getItem('kapibarian_oauth_token');
  const sId = currentSheetInput ? extractSpreadsheetId(currentSheetInput) : DEFAULT_SPREADSHEET_ID;

  // 1. Try Google Apps Script Web App
  if (currentGasUrl && currentGasUrl.trim().startsWith('http')) {
    try {
      const res = await fetch(currentGasUrl.trim(), { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.bookings) && data.bookings.length > 0) {
          const cleaned = data.bookings.filter((b: SupervisionBooking) => !isHeaderRow(b));
          if (cleaned.length > 0) {
            return { bookings: cleaned, source: 'Google Apps Script' };
          }
        }
      }
    } catch (gasErr) {
      console.warn('GAS fetch attempt failed:', gasErr);
    }
  }

  // 2. Try Google Visualization (GViz) API for any shared Google Sheet
  if (sId) {
    try {
      const gvizUrl = `https://docs.google.com/spreadsheets/d/${sId}/gviz/tq?tqx=out:json`;
      const res = await fetch(gvizUrl);
      if (res.ok) {
        const text = await res.text();
        const jsonMatch = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]*)\);?/);
        if (jsonMatch && jsonMatch[1]) {
          const parsed = JSON.parse(jsonMatch[1]);
          if (parsed.status === 'ok' && parsed.table && Array.isArray(parsed.table.rows)) {
            const rows = parsed.table.rows;
            const items: SupervisionBooking[] = [];

            rows.forEach((rowObj: any, index: number) => {
              const cells = (rowObj.c || []).map((c: any) =>
                c && c.v !== null && c.v !== undefined ? String(c.f !== undefined ? c.f : c.v) : ''
              );
              
              if (!cells.some((v: string) => v.trim().length > 0)) return;
              if (isHeaderRow(cells)) return;

              const bookingItem: SupervisionBooking = {
                id: `gviz-${index}-${Date.now()}`,
                submittedAt: cells[0] || '',
                sessionNumber: (cells[1] as any) || 'ครั้งที่ 1',
                fullName: cells[2] || '',
                schoolName: cells[3] || '',
                subject: cells[4] || '',
                topic: cells[5] || '',
                supervisionDate: cells[6] || '',
                supervisionTime: cells[7] || '',
                classroom: cells[8] || '',
                studentCount: cells[9] !== '' && !isNaN(Number(cells[9])) ? Number(cells[9]) : '',
                hasKapibarianAccount: (cells[10] as any) || 'มี',
              };

              if (!isHeaderRow(bookingItem)) {
                items.push(bookingItem);
              }
            });

            if (items.length > 0) {
              return { bookings: items, source: 'Google Sheet (GViz API)' };
            }
          }
        }
      }
    } catch (gvizErr) {
      console.warn('GViz API fetch attempt failed:', gvizErr);
    }

    // 3. Try CSV Export for Public / Published Google Sheet
    try {
      const csvUrl = `https://docs.google.com/spreadsheets/d/${sId}/export?format=csv`;
      const res = await fetch(csvUrl);
      if (res.ok) {
        const csvText = await res.text();
        const lines = parseCSV(csvText);
        if (lines.length > 1) {
          const items: SupervisionBooking[] = [];
          for (let i = 0; i < lines.length; i++) {
            const cells = lines[i];
            if (!cells || cells.length < 2 || !cells.some((c) => c.trim())) continue;
            if (isHeaderRow(cells)) continue;

            const bookingItem: SupervisionBooking = {
              id: `csv-${i}-${Date.now()}`,
              submittedAt: cells[0] || '',
              sessionNumber: (cells[1] as any) || 'ครั้งที่ 1',
              fullName: cells[2] || '',
              schoolName: cells[3] || '',
              subject: cells[4] || '',
              topic: cells[5] || '',
              supervisionDate: cells[6] || '',
              supervisionTime: cells[7] || '',
              classroom: cells[8] || '',
              studentCount: cells[9] !== '' && !isNaN(Number(cells[9])) ? Number(cells[9]) : '',
              hasKapibarianAccount: (cells[10] as any) || 'มี',
            };

            if (!isHeaderRow(bookingItem)) {
              items.push(bookingItem);
            }
          }
          if (items.length > 0) {
            return { bookings: items, source: 'Google Sheet (CSV Export)' };
          }
        }
      }
    } catch (csvErr) {
      console.warn('CSV export fetch attempt failed:', csvErr);
    }
  }

  // 4. Try OAuth Google Sheets v4 API
  if (currentToken && sId) {
    try {
      const sheetBookings = await fetchBookingsFromGoogleSheet(currentToken, sId);
      if (sheetBookings && sheetBookings.length > 0) {
        const cleaned = sheetBookings.filter((b) => !isHeaderRow(b));
        if (cleaned.length > 0) {
          return { bookings: cleaned, source: 'Google Sheets API (OAuth)' };
        }
      }
    } catch (oauthErr: any) {
      console.warn('OAuth Sheets API fetch attempt failed:', oauthErr);
    }
  }

  return { bookings: [], source: 'none' };
}
