/**
 * Subtitle Builder — سيرفر تفعيل الأجهزة ولوحة المسؤول (Google Apps Script)
 *
 * خصائص السكربت (Project Settings → Script properties):
 *   ADMIN_PASSWORD  كلمة سر لوحة المسؤول (إنت بس بتعرفها)
 *   SIGNING_KEY     المفتاح الخاص (السطر الطويل من ملف make-key)
 *   OFFLINE_DAYS    اختياري: كم يوم الجهاز المفعّل بيشتغل بدون نت (افتراضي 7)
 *   AUTO_APPROVE    اختياري: no = يرجع نظام الطلب والموافقة القديم. غير هيك: أي جهاز جديد بيشتغل فوراً
 *                   وبيطلع بلوحة المسؤول تحت «أجهزة جديدة» لحد ما تكبس «تمام» أو «إيقاف»
 *
 * النشر: Deploy → New deployment → Web app → Execute as: Me → Who has access: Anyone
 */

var TZ = 'Europe/Istanbul';
var DEV_COLS = ['device_id', 'name', 'computer', 'os', 'status', 'version', 'first_seen', 'last_seen', 'day', 'base', 'last', 'seen'];
var DAY_COLS = ['day', 'device_id', 'name', 'raw', 'sub', 'quote', 'thumb'];
var KEYS = ['raw', 'sub', 'quote', 'thumb'];
var STATUSES = ['approved', 'pending', 'revoked'];

// ===== نقاط الدخول =====
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.a === 'check' || p.a === 'request') return out_(device_(p));
  return HtmlService.createHtmlOutputFromFile('admin')
    .setTitle('Subtitle Builder — الأجهزة')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// لوحة المسؤول داخل بريمير بتبعت POST بجسم JSON
function doPost(e) {
  var b = {};
  try { b = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (x) {}
  return out_(adminCall(b));
}

// صفحة الويب (احتياطي) بتنادي هاي عن طريق google.script.run
function adminCall(b) {
  try { return admin_(b || {}); } catch (err) { return { error: String(err && err.message || err) }; }
}

// شغّلها مرة وحدة من المحرّر بعد ما تحط خصائص السكربت: بتجهّز الشيت وبتتأكد من الإعدادات
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss) PropertiesService.getScriptProperties().setProperty('SHEET_ID', ss.getId());
  sheet_('Devices', DEV_COLS);
  sheet_('Daily', DAY_COLS);
  var msg = [];
  msg.push(prop_('ADMIN_PASSWORD') ? '✓ ADMIN_PASSWORD موجودة' : '✗ ADMIN_PASSWORD ناقصة');
  try {
    var sig = Utilities.computeRsaSha256Signature('test', pem_());
    msg.push(sig && sig.length ? '✓ SIGNING_KEY شغّال' : '✗ SIGNING_KEY');
  } catch (err) { msg.push('✗ SIGNING_KEY غلط: ' + err); }
  Logger.log(msg.join('\n'));
  return msg.join(' | ');
}

// ===== طلبات الأجهزة =====
function device_(p) {
  var id = String(p.id || '');
  var n = String(p.n || '');
  if (!/^SB-[0-9A-F]{4}(-[0-9A-F]{4}){3}$/.test(id)) return { error: 'bad id' };
  if (!/^[0-9a-f]{8,64}$/.test(n)) return { error: 'bad nonce' };

  var status = 'unknown';
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = sheet_('Devices', DEV_COLS);
    var row = findRow_(sh, id);
    var now = new Date();
    if (row) {
      var r = sh.getRange(row, 1, 1, DEV_COLS.length).getValues()[0];
      status = norm_(r[4]);
      // أجهزة كانت مستنية موافقة من النظام القديم: بتشتغل لحالها
      if (status === 'pending' && auto_()) { status = 'approved'; r[4] = 'approved'; }
      if (p.a === 'request' && status === 'pending' && clean_(p.name, 60)) r[1] = clean_(p.name, 60);
      r[2] = clean_(p.pc, 80) || r[2];
      r[3] = clean_(p.os, 40) || r[3];
      r[5] = clean_(p.v, 20) || r[5];
      r[7] = now;
      usage_(r, p.u || p.c, id);
      sh.getRange(row, 1, 1, DEV_COLS.length).setValues([r]);
    } else if (p.a === 'request' || auto_()) {
      // جهاز جديد: بالوضع التلقائي بيشتغل فوراً بدون ما يكتب اسمه أو يستنى، وبيطلع بلوحة المسؤول «جديد»
      status = auto_() ? 'approved' : 'pending';
      var nr = [id, clean_(p.name, 60) || clean_(p.pc, 60), clean_(p.pc, 80), clean_(p.os, 40), status, clean_(p.v, 20), now, now, '', '', '', 'new'];
      usage_(nr, p.u || p.c, id);
      sh.appendRow(nr);
    }
  } finally {
    lock.releaseLock();
  }

  var iat = Date.now();
  var days = Number(prop_('OFFLINE_DAYS')) || 7;
  var exp = status === 'approved' ? iat + days * 864e5 : iat;
  var payload = ['sb1', id, status, iat, exp, n].join('|');
  var sig = Utilities.base64Encode(Utilities.computeRsaSha256Signature(payload, pem_()));
  return { id: id, status: status, iat: iat, exp: exp, n: n, sig: sig };
}

// عدّاد المواد: الجهاز بيبعت أرقام تراكمية، ومنحسب منها شغل اليوم (بتوقيت إسطنبول)
function usage_(r, c, id) {
  var cur = counts_(c);
  if (!cur) return;
  var today = dayKey_(new Date());
  var base = parse_(r[9]), last = parse_(r[10]);
  if (String(r[8]) !== today) {
    if (r[8] && base && last) {
      var d = diff_(last, base), any = KEYS.some(function (k) { return d[k] > 0; });
      if (any) sheet_('Daily', DAY_COLS).appendRow([Number(r[8]), id, r[1]].concat(KEYS.map(function (k) { return d[k]; })));
    }
    base = last || cur;
    r[8] = Number(today);
  }
  base = base || cur;
  KEYS.forEach(function (k) { if (cur[k] < (base[k] || 0)) base[k] = 0; }); // العدّاد انمسح عالجهاز
  r[9] = JSON.stringify(base);
  r[10] = JSON.stringify(cur);
}

// ===== لوحة المسؤول =====
function admin_(b) {
  auth_(b.pw);
  var op = String(b.op || 'list');
  if (op === 'list') return list_();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = sheet_('Devices', DEV_COLS);
    if (op === 'ackAll') {
      var av = sh.getDataRange().getValues();
      for (var a = 1; a < av.length; a++) if (String(av[a][11]) === 'new') sh.getRange(a + 1, 12).setValue('');
      return { ok: true };
    }
    if (op === 'approveAll') {
      var vals = sh.getDataRange().getValues();
      for (var i = 1; i < vals.length; i++) if (norm_(vals[i][4]) === 'pending') sh.getRange(i + 1, 5).setValue('approved');
      return { ok: true };
    }
    var row = findRow_(sh, String(b.id || ''));
    if (!row) return { error: 'الجهاز مش موجود' };
    if (op === 'set') {
      if (STATUSES.indexOf(b.status) < 0) return { error: 'حالة غلط' };
      sh.getRange(row, 5).setValue(b.status);
      sh.getRange(row, 12).setValue(''); // قرّرت فيه، فما عاد «جديد»
    } else if (op === 'ack') {
      sh.getRange(row, 12).setValue('');
    } else if (op === 'rename') {
      sh.getRange(row, 2).setValue(clean_(b.name, 60));
    } else if (op === 'delete') {
      sh.deleteRow(row);
    } else return { error: 'عملية غير معروفة' };
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

function list_() {
  // آخر ٧ أيام يوم بيوم لكل جهاز: الأيام المحفوظة بشيت Daily + آخر يوم اشتغل فيه الجهاز
  // (حتى لو لسا ما فتح الإضافة اليوم، فشغل مبارح ما بيضيع لحد ما يفتحها)
  var now = Date.now(), today = dayKey_(new Date(now)), days = [];
  for (var di = 0; di < 7; di++) days.push(dayKey_(new Date(now - di * 864e5)));
  var weekStart = Number(days[6]), per = {};
  function add(id, day, c) {
    var m = per[id] || (per[id] = {}), o = m[day] || (m[day] = zero_());
    KEYS.forEach(function (k) { o[k] += Number(c[k]) || 0; });
  }
  var dv = sheet_('Daily', DAY_COLS).getDataRange().getValues();
  for (var i = 1; i < dv.length; i++) {
    if (Number(dv[i][0]) < weekStart) continue;
    var c0 = {}; KEYS.forEach(function (k, j) { c0[k] = Number(dv[i][3 + j]) || 0; });
    add(String(dv[i][1]), String(dv[i][0]), c0);
  }
  var rows = sheet_('Devices', DEV_COLS).getDataRange().getValues();
  var out = [];
  for (var r = 1; r < rows.length; r++) {
    var x = rows[r];
    if (!x[0]) continue;
    var id = String(x[0]), cur = x[8] ? diff_(parse_(x[10]) || zero_(), parse_(x[9]) || zero_()) : zero_();
    var t = String(x[8]) === today ? cur : zero_();
    if (x[8] && String(x[8]) !== today && Number(x[8]) >= weekStart) add(id, String(x[8]), cur); // يوم لسا ما انحفظ
    add(id, today, t);
    var m = per[id] || {}, wk = zero_();
    var dl = days.map(function (d) { var c = m[d] || zero_(); KEYS.forEach(function (k) { wk[k] += c[k]; }); return { d: d, c: c }; });
    out.push({
      id: x[0], name: x[1], computer: x[2], os: x[3], status: norm_(x[4]), version: x[5],
      isNew: String(x[11]) === 'new',
      first: x[6] instanceof Date ? x[6].getTime() : 0,
      last: x[7] instanceof Date ? x[7].getTime() : 0,
      today: t, yesterday: (m[days[1]] || zero_()), week: wk, days: dl
    });
  }
  return { ok: true, now: Date.now(), devices: out };
}

function auth_(pw) {
  var real = prop_('ADMIN_PASSWORD');
  if (!real) throw new Error('ما انحطت ADMIN_PASSWORD بخصائص السكربت');
  var cache = CacheService.getScriptCache();
  var fails = Number(cache.get('pwfail') || 0);
  if (fails >= 10) throw new Error('محاولات كتير غلط، استنى ربع ساعة');
  if (String(pw || '') !== real) {
    cache.put('pwfail', String(fails + 1), 900);
    throw new Error('كلمة السر غلط');
  }
}

function auto_() { return String(prop_('AUTO_APPROVE')).trim().toLowerCase() !== 'no'; }

// ===== أدوات =====
function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k) || ''; }
function pem_() {
  var k = prop_('SIGNING_KEY').replace(/-----[A-Z ]+-----/g, '').replace(/\s+/g, '');
  if (!k) throw new Error('SIGNING_KEY ناقص');
  return '-----BEGIN PRIVATE KEY-----\n' + k.match(/.{1,64}/g).join('\n') + '\n-----END PRIVATE KEY-----\n';
}
function sheet_(name, cols) {
  var id = prop_('SHEET_ID');
  var ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(cols);
    sh.setFrozenRows(1);
  } else if (sh.getLastColumn() < cols.length) {
    // شيت قديم ناقصه عمود (مثلاً «seen»): منحدّث سطر العناوين بس
    sh.getRange(1, 1, 1, cols.length).setValues([cols]);
  }
  return sh;
}
function findRow_(sh, id) {
  var last = sh.getLastRow();
  if (last < 2 || !id) return 0;
  var ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) return i + 2;
  return 0;
}
function norm_(s) {
  s = String(s || '').trim().toLowerCase();
  return STATUSES.indexOf(s) >= 0 ? s : 'pending';
}
function clean_(s, max) { return String(s == null ? '' : s).replace(/[\u0000-\u001f<>=+]/g, ' ').replace(/^[\s'@-]+/, '').trim().slice(0, max); }
function dayKey_(d) { return Utilities.formatDate(d, TZ, 'yyyyMMdd'); }
function zero_() { return { raw: 0, sub: 0, quote: 0, thumb: 0 }; }
function parse_(s) { try { var o = JSON.parse(s); return o && typeof o === 'object' ? o : null; } catch (x) { return null; } }
function counts_(c) {
  if (!c) return null;
  var a = String(c).split(',');
  if (a.length !== KEYS.length) return null;
  var o = {};
  for (var i = 0; i < KEYS.length; i++) {
    var v = parseInt(a[i], 10);
    if (!(v >= 0) || v > 1e7) return null;
    o[KEYS[i]] = v;
  }
  return o;
}
function diff_(a, b) {
  var o = {};
  KEYS.forEach(function (k) { o[k] = Math.max(0, (Number(a[k]) || 0) - (Number(b[k]) || 0)); });
  return o;
}
