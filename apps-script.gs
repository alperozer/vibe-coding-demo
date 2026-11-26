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

// ?stats=1 -> dashboard için özet (isimler paylaşılmaz)
function doGet(e) {
  if (e && e.parameter && e.parameter.stats) return json(stats());
  return json({ ok: true, service: 'vibe-coding-demo anket' });
}

const MULTI = { araclar: true, hedefler: true };

function stats() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
  const values = sheet ? sheet.getDataRange().getValues() : [];
  const rows = values.slice(1).filter(function (r) {
    return r[0] && String(r[1]).indexOf('TEST (Claude)') !== 0;
  });
  const counts = {};
  FIELDS.forEach(function (f) { if (f !== 'ad' && f !== 'beklenti') counts[f] = {}; });
  const beklenti = [];
  const zaman = [];
  rows.forEach(function (r) {
    zaman.push(new Date(r[0]).toISOString());
    FIELDS.forEach(function (f, i) {
      const v = String(r[i + 1] || '').trim();
      if (f === 'ad') return;
      if (f === 'beklenti') { if (v) beklenti.push(v); return; }
      if (!v) return;
      const parts = MULTI[f] ? v.split(/,\s*(?![^()]*\))/) : [v];
      parts.forEach(function (p) {
        p = p.trim();
        if (p) counts[f][p] = (counts[f][p] || 0) + 1;
      });
    });
  });
  return { ok: true, toplam: rows.length, guncelleme: new Date().toISOString(),
           zaman: zaman, counts: counts, beklenti: beklenti };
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
