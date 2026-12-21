/**
 * Nhận lời chúc / xác nhận tham dự từ thiệp cưới và lưu vào Google Sheet.
 * Dán toàn bộ file này vào: Google Sheet → Tiện ích mở rộng → Apps Script.
 *
 * - POST (thiệp gửi lên): thêm 1 dòng vào sheet "LoiChuc".
 * - GET  (thiệp đọc về): trả danh sách lời chúc (chỉ tên + lời chúc + thời gian,
 *   không trả số người / có đến hay không).
 */
const SHEET_NAME = 'LoiChuc';
const HEADERS = ['Thời gian', 'Tên', 'Tham dự', 'Số người', 'Khách của', 'Lời chúc'];

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Cắt độ dài và chặn chuỗi bị Sheet hiểu thành công thức (=, +, -, @)
function clean(value, max) {
  let s = String(value || '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    getSheet().appendRow([
      new Date(),
      clean(data.name, 100),
      clean(data.attend, 60),
      clean(data.guests, 10),
      clean(data.side, 20),
      clean(data.message, 1000),
    ]);
  } finally {
    lock.releaseLock();
  }
  return json({ ok: true });
}

function doGet() {
  const rows = getSheet().getDataRange().getValues().slice(1);
  const wishes = rows
    .filter(r => r[5])
    .map(r => ({ time: r[0], name: r[1], message: r[5] }))
    .reverse()
    .slice(0, 200);
  return json({ wishes });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
