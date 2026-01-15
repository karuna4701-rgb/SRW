// =====================================================
// Google Apps Script - Thai Waterplan Data Receiver
// วางโค้ดนี้ใน Google Apps Script ของ Google Sheet
// =====================================================

// ตั้งค่า: เปลี่ยนเป็น URL ของ Web App หลัง Deploy
const SCRIPT_VERSION = "1.0";

/**
 * Web App Entry Point - รับข้อมูล POST จากเว็บแอป
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sheetName = data.sheetName || "thai waterplan data";
    const projects = data.projects || [];
    
    if (projects.length === 0) {
      return ContentService
        .createTextOutput(JSON.stringify({ success: false, error: "No data to save" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // สร้าง Sheet ใหม่หรือใช้ Sheet ที่มีอยู่
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(sheetName);
    
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    } else {
      // ล้างข้อมูลเดิม
      sheet.clear();
    }
    
    // สร้าง Header
    const headers = [
      'ลำดับ', 'ชื่อโครงการ', 'หน่วยงานหลัก', 'จังหวัด', 'อำเภอ', 'ตำบล',
      'หมู่ที่', 'ชื่อหมู่บ้าน', 'Latitude', 'Longitude', 'งบประมาณ',
      'สถานะโครงการ', 'กระทบที่ดิน', 'เขตอนุรักษ์', 'ความพร้อมพื้นที่', 'อุปสรรค',
      'วันที่บันทึก'
    ];
    
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    
    // เขียนข้อมูล
    const rows = projects.map(p => [
      p.id || '',
      p.projectName || '',
      p.agency || '',
      p.province || '',
      p.amphoe || '',
      p.tambon || '',
      p.moo || '',
      p.villageName || '',
      p.lat || '',
      p.lng || '',
      p.budget || '',
      p.status || '',
      p.landImpact || '',
      p.conservation || '',
      p.areaReady || '',
      p.obstacle || '',
      new Date().toLocaleString('th-TH')
    ]);
    
    if (rows.length > 0) {
      sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
    }
    
    // จัด Format
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
    
    return ContentService
      .createTextOutput(JSON.stringify({ 
        success: true, 
        message: "บันทึกสำเร็จ " + rows.length + " รายการ",
        sheetName: sheetName
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * สำหรับทดสอบ GET request
 */
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ 
      status: "OK", 
      version: SCRIPT_VERSION,
      message: "Thai Waterplan Data Receiver is running"
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * ทดสอบการทำงาน
 */
function testSave() {
  const testData = {
    sheetName: "test_thai_waterplan",
    projects: [
      {
        id: "TWP-001",
        projectName: "โครงการทดสอบ",
        agency: "หน่วยงานท้องถิ่น",
        province: "ตาก",
        amphoe: "แม่สอด",
        tambon: "แม่กุ",
        moo: "5",
        villageName: "บ้านทดสอบ",
        lat: "16.623",
        lng: "98.649",
        budget: "500000",
        status: "ยังไม่ได้ดำเนินการ",
        landImpact: "ไม่กระทบ",
        conservation: "ไม่อยู่",
        areaReady: "พร้อม",
        obstacle: ""
      }
    ]
  };
  
  // จำลองการบันทึก
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Logger.log("Spreadsheet: " + ss.getName());
  Logger.log("Test data: " + JSON.stringify(testData));
}
