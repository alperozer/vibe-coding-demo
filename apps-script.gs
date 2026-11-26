// Vibe Coding Ön Anketi -> Google Sheets 
// Kurulum: script.new > bu kodu yapıştır > Kaydet
// Dağıt > Yeni dağıtım > Tür: Web uygulaması | Yürütme: Ben | Erişim: Herkes
// Çıkan "/exec" URL'sini index.html'deki SHEET_URL'ye koy.

const SPREADSHEET_ID = '1p3AhPMP3W6t_CIe8J0eANchAQaYX4HKBIKFBpwEaxNk';
const SHEET_NAME = 'Cevaplar';
const HEADERS = [
  'Zaman', 'Ad', 'Rol', 'Kodlama deneyimi', 'AI kullanım sıklığı',
  'Kullanılan araçlar', 'Vibe coding durumu', 'Hedefler',
  'Bilgisayar', 'Format', 'Beklenti'
];
const FIELDS = [
  'ad', 'rol', 'kod_deneyimi', 'ai_siklik', 'araclar',
  'vibe_durum', 'hedefler', 'bilgisayar', 'format', 'beklenti'
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    }
    sheet.appendRow([new Date()].concat(FIELDS.map(function (k) { return clean(data[k]); })));
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json({ ok: true, service: 'vibe-coding-demo anket' });
}

// Diziyi virgülle birleştirir, uzunluğu sınırlar, formül enjeksiyonunu engeller
function clean(v) {
  let s = Array.isArray(v) ? v.join(', ') : String(v == null ? '' : v);
  s = s.slice(0, 2000);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
