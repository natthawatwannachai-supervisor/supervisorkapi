export const GOOGLE_APPS_SCRIPT_CODE = `/**
 * Google Apps Script Backend for Kapibarian Supervision Scheduling
 * ตารางการนิเทศ ติดตาม การใช้ Kapibarian เพื่อพัฒนา RL และ CT ของนักเรียน
 * พี่เลี้ยงกลุ่ม S19: นายณัฐวัฒน์ วรรณชัย (ศึกษานิเทศก์ สพป.สุโขทัย เขต 2)
 */

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(30000);

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getActiveSheet();

    // สร้าง Header อัตโนมัติถ้ายังไม่มี
    if (sheet.getLastRow() === 0) {
      var headers = [
        "ประทับเวลา (Timestamp)",
        "รอบการนิเทศ",
        "ชื่อ-นามสกุล ครูผู้สอน",
        "ชื่อโรงเรียน",
        "กลุ่มสาระการเรียนรู้ / รายวิชา",
        "เรื่อง / หัวข้อ / กิจกรรมที่สอน",
        "วันที่รับการนิเทศ",
        "ช่วงเวลาที่นัดหมาย",
        "ระดับชั้นที่สอน",
        "จำนวนนักเรียน (คน)",
        "มี Account Kapibarian ของนักเรียนแล้วหรือยัง",
        "อีเมลผู้บันทึกข้อมูล"
      ];
      sheet.appendRow(headers);

      var headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setBackground("#EA580C"); // Orange Theme
      headerRange.setFontColor("#FFFFFF");
      headerRange.setFontWeight("bold");
      headerRange.setHorizontalAlignment("center");
      sheet.setFrozenRows(1);
    }

    var data = {};
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        data = e.parameter || {};
      }
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    var timestamp = new Date();
    var formattedTimestamp = Utilities.formatDate(
      timestamp,
      "Asia/Bangkok",
      "dd/MM/yyyy HH:mm:ss"
    );

    var rowData = [
      data.submittedAt || formattedTimestamp,
      data.sessionNumber || data['รอบการนิเทศ'] || data['ครั้งที่'] || '',
      data.fullName || data['ชื่อ-นามสกุล'] || data['ชื่อ-สกุล'] || '',
      data.schoolName || data['ชื่อโรงเรียน'] || data['โรงเรียน'] || '',
      data.subject || data['กลุ่มสาระการเรียนรู้ / รายวิชา'] || data['วิชาที่สอน'] || '',
      data.topic || data['เรื่อง / หัวข้อ / กิจกรรมที่สอน'] || data['หัวข้อที่สอน'] || '',
      data.supervisionDate || data['วันที่รับการนิเทศ'] || data['วันที่ต้องการรับการนิเทศ'] || '',
      data.supervisionTime || data['ช่วงเวลาที่นัดหมาย'] || data['เวลาที่ต้องการรับการนิเทศ'] || '',
      data.classroom || data['ระดับชั้นที่สอน'] || data['ห้องเรียนที่ใช้สอน'] || '',
      data.studentCount || data['จำนวนนักเรียน (คน)'] || data['จำนวนนักเรียน'] || '',
      data.hasKapibarianAccount || data['มี Account Kapibarian ของนักเรียนแล้วหรือยัง'] || data['นักเรียนมี Account Kapibarian หรือไม่'] || '',
      data.userEmail || '-'
    ];

    sheet.appendRow(rowData);

    var newRow = sheet.getLastRow();
    sheet.getRange(newRow, 1, 1, 1).setHorizontalAlignment("center");
    sheet.getRange(newRow, 2, 1, 1).setHorizontalAlignment("center");
    sheet.getRange(newRow, 7, 1, 2).setHorizontalAlignment("center");
    sheet.getRange(newRow, 10, 1, 2).setHorizontalAlignment("center");

    var response = {
      status: "success",
      message: "กรอกข้อมูลเสร็จสิ้นแล้ว แล้วพบกันครับ",
      row: newRow,
      timestamp: formattedTimestamp
    };

    return ContentService.createTextOutput(JSON.stringify(response))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);

  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getActiveSheet();
    var data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) {
      return ContentService.createTextOutput(JSON.stringify({
        status: "success",
        count: 0,
        bookings: []
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    var bookings = [];
    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      if (!row || (!row[1] && !row[2])) continue;
      
      bookings.push({
        id: "gas-" + i + "-" + (row[0] ? new Date(row[0]).getTime() : Date.now()),
        submittedAt: row[0] ? String(row[0]) : "",
        sessionNumber: row[1] || "ครั้งที่ 1",
        fullName: row[2] || "",
        schoolName: row[3] || "",
        subject: row[4] || "",
        topic: row[5] || "",
        supervisionDate: row[6] || "",
        supervisionTime: row[7] || "",
        classroom: row[8] || "",
        studentCount: row[9] !== "" ? (Number(row[9]) || row[9]) : "",
        hasKapibarianAccount: row[10] || "มี"
      });
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      count: bookings.length,
      bookings: bookings,
      title: "ตารางการนิเทศ ติดตาม การใช้ Kapibarian เพื่อพัฒนา RL และ CT ของนักเรียน",
      mentor: "นายณัฐวัฒน์ วรรณชัย (ศึกษานิเทศก์ สพป.สุโขทัย เขต 2)"
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
`;
