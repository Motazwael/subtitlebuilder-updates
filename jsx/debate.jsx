// «نقاش الساعة» — بناء السيكونس من سيكونس القالب بالمشروع المفتوح (بيستعمل دوال host.jsx: _sbJson, _sbSetAny, _sbRootBin)
function _sdT(sec) { var t = new Time(); t.seconds = sec; return t; }
// وقت على حدود فريم بالضبط (ticks صحيحة). t.seconds بأرقام عشرية متل 32.52 بيطلع أقل بشعرة،
// وبريمير بيقرّبها لتحت فبتبلّش القطعة قبل القص بفريم (فريم من اللقطة اللي قبلها بموضع اللقطة الجديدة)
function _sdTk(sec, tpf) {
  var t = new Time();
  if (tpf > 0) t.ticks = String(Math.round(Number(sec) * 254016000000 / tpf) * tpf); else t.seconds = sec;
  return t;
}
function _sdSeqById(id) { for (var i = 0; i < app.project.sequences.numSequences; i++) if (String(app.project.sequences[i].sequenceID) === String(id)) return app.project.sequences[i]; return null; }
function _sdFind(root, name, type) {
  for (var i = 0; i < root.children.numItems; i++) {
    var it = root.children[i];
    if (it.type === ProjectItemType.BIN) { var r = _sdFind(it, name, type); if (r) return r; }
    else if (String(it.name) === name) return it;
  }
  return null;
}
function _sdByPath(root, fp) {
  for (var i = 0; i < root.children.numItems; i++) {
    var it = root.children[i];
    if (it.type === ProjectItemType.BIN) { var r = _sdByPath(it, fp); if (r) return r; }
    else { try { if (String(it.getMediaPath()) === fp) return it; } catch (e) {} }
  }
  return null;
}
function _sdAt(track, sec) { for (var i = 0; i < track.clips.numItems; i++) if (Math.abs(track.clips[i].start.seconds - sec) < 0.03) return track.clips[i]; return null; }
function _sdMotion(ti) { for (var i = 0; i < ti.components.numItems; i++) { var c = ti.components[i]; if (String(c.matchName) === 'AE.ADBE Motion' || /^(Motion|حركة)$/.test(String(c.displayName))) return c; } return null; }
function _sdParam(c, names, idx) {
  for (var i = 0; i < c.properties.numItems; i++) { var dn = String(c.properties[i].displayName); for (var j = 0; j < names.length; j++) if (dn === names[j]) return c.properties[i]; }
  return idx != null && idx < c.properties.numItems ? c.properties[idx] : null;
}
function _sdMgSet(ti, vals) { // vals: {اسم الخاصية: نص}
  var m = null; try { m = ti.getMGTComponent(); } catch (e) {}
  if (!m) return 0;
  var n = 0;
  for (var k = 0; k < m.properties.numItems; k++) {
    var p = m.properties[k], dn = String(p.displayName);
    for (var key in vals) if (vals.hasOwnProperty(key) && dn === key) { try { _sbSetAny(p, vals[key]); n++; } catch (e1) {} }
  }
  return n;
}
// قائمة «اللون» جوّا الموقرت (رقم خيار)
function _sdMgColor(ti, idx) {
  var m = null; try { m = ti.getMGTComponent(); } catch (e) {}
  if (!m) return false;
  for (var k = 0; k < m.properties.numItems; k++) {
    var p = m.properties[k], dn = '', raw = '';
    try { dn = String(p.displayName); raw = String(p.getValue()); } catch (e1) { continue; }
    if (/^\s*اللون|colou?r/i.test(dn) && /^-?\d+$/.test(raw)) { try { p.setValue(Number(idx), true); return true; } catch (e2) { return false; } }
  }
  return false;
}
// عكس الكليب اللي بيبلّش عند sec على التراك (QE). سرعة 1 = 100% (متل net.jsx)، والتأكد من isSpeedReversed
function _sdReverseAt(trackIdx, sec, log) {
  var seq = app.project.activeSequence, clip = _sdAt(seq.videoTracks[trackIdx], sec);
  if (!clip) return false;
  var isRev = function () { var c = _sdAt(app.project.activeSequence.videoTracks[trackIdx], sec); try { return !!(c && c.isSpeedReversed()); } catch (e) { return false; } };
  try {
    app.enableQE();
    var qt = qe.project.getActiveSequence().getVideoTrackAt(trackIdx), qi = null;
    for (var k = 0; k < qt.numItems; k++) { var it = qt.getItemAt(k); if (String(it.type) === 'Clip' && Math.abs(it.start.secs - sec) < 0.05) qi = it; }
    if (!qi) return false;
    try { qi.setSpeed(1, '', true, false, false); } catch (e1) { log && log.length < 30 && log.push('عكس: ' + e1); }
    if (isRev()) return true;
    try { qi.setReverse(true); } catch (e2) {}
    return isRev();
  } catch (e) { log && log.push('عكس: ' + e); return false; }
}
// نست: الكليب اللي من a لـ b على التراك بسيكونس صغيرة، ومنحطها مكانه
function _sdNestAt(seq, trackIdx, a, b, tpf, log) {
  var seqId = String(seq.sequenceID), saved = [], i, sub = null;
  try {
    for (i = 0; i < seq.videoTracks.numTracks; i++) { var vt = seq.videoTracks[i]; saved.push([vt, vt.isTargeted()]); vt.setTargeted(i === trackIdx, true); }
    for (i = 0; i < seq.audioTracks.numTracks; i++) { var at = seq.audioTracks[i]; saved.push([at, at.isTargeted()]); at.setTargeted(false, true); }
    seq.setInPoint(_sdTk(a, tpf).seconds); seq.setOutPoint(_sdTk(b, tpf).seconds);
    sub = seq.createSubsequence(false);
  } catch (e) { log.push('نست السؤال: ' + e); }
  for (i = 0; i < saved.length; i++) { try { saved[i][0].setTargeted(saved[i][1], true); } catch (e2) {} }
  try { app.project.openSequence(seqId); } catch (e3) {}
  seq = app.project.activeSequence;
  if (!sub) return null;
  try { sub.name = 'نقاش الساعة - نهاية السؤال'; } catch (e4) {}
  var old = _sdAt(seq.videoTracks[trackIdx], a); try { old && old.remove(false, false); } catch (e5) {}
  try { seq.videoTracks[trackIdx].overwriteClip(sub.projectItem, _sdTk(a, tpf)); } catch (e6) { log.push('نست السؤال: ' + e6); return null; }
  var c = _sdAt(seq.videoTracks[trackIdx], a);
  if (c) { try { c.end = _sdTk(b, tpf); } catch (e7) {} }
  return c;
}
function _sdTemplateSeq(name, id) {
  if (id) for (var j = 0; j < app.project.sequences.numSequences; j++) if (String(app.project.sequences[j].sequenceID) === String(id)) return app.project.sequences[j];
  for (var i = 0; i < app.project.sequences.numSequences; i++) if (String(app.project.sequences[i].name) === name) return app.project.sequences[i];
  return null;
}
// spec: { tpl: اسم سيكونس القالب, name, video, scale, pieces:[{at, a, b, keys:[[srcSec,posX]], pos}], hookEnd, bounds:[ث], end,
//         hl:[{text, at, end, row:1|2}], q:{text, at, end}, names:[{name, title, at, end}] }
// حجم خط السؤال: مربع الموقرت بيسع ٣ أسطر، والسطر الرابع بيختفي. منلفّ الكلمات متل الموقرت وبنختار أكبر حجم بيوسع ٣
function _sdQSize(text, max) {
  var w = String(text).replace(/^\s+|\s+$/g, '').split(/\s+/), S = [72, 70, 68, 66, 64, 62, 60];   // ٦٠ = أصغر حجم بيقبله الموقرت
  function fits(s) {
    var n = 1, cur = 0, room = 1180 / s;
    for (var i = 0; i < w.length; i++) { var l = w[i].length; if (l > room) return false; if (cur && cur + 1 + l > room) { n++; cur = l; } else cur += (cur ? 1 : 0) + l; }
    return n <= 3;
  }
  if (max > 0 && fits(max)) return max;
  for (var k = 0; k < S.length; k++) if ((!(max > 0) || S[k] <= max) && fits(S[k])) return S[k];
  return -60;   // ما بيوسع حتى بأصغر حجم
}
// ---------------------------------------------------------------- فلاش الهوك
function _sdIsFlash(nm, kind, len) { return kind === 'a' ? /camera|shutter/i.test(nm) && len < 6 : (nm === 'Adjustment Layer' || nm === 'Color Matte') && len < 1.2; }
// كل مجموعة فلاش على حد. احتياط لو move كتب فوق اللي بطريقه: اللي رايح لقدّام من الآخر للأول، واللي راجع لورا من الأول للآخر
function _sdFlashFit(seq, groups, bounds, tpf, log) {
  var nb = bounds.length, ng = groups.length, use = groups.slice(Math.max(0, ng - nb)), i, k, moved = 0, made = 0, fixed = 0, J = [], miss = nb - use.length;
  for (i = 0; i < ng - nb; i++) for (k = 0; k < groups[i].clips.length; k++) try { groups[i].clips[k].remove(false, false); } catch (x) {}
  for (i = 0; i < use.length; i++) {
    var off = Number(bounds[i + miss]) - use[i].at;
    for (k = 0; k < use[i].clips.length; k++) J.push({ c: use[i].clips[k], s: use[i].clips[k].start.seconds, off: off });
  }
  J.sort(function (a, b) { return a.off > 0 !== b.off > 0 ? (a.off > 0 ? -1 : 1) : a.off > 0 ? b.s - a.s : a.s - b.s; });
  for (i = 0; i < J.length; i++) { J[i].nm = String(J[i].c.name); J[i].len = J[i].c.end.seconds - J[i].s; J[i].tr = _sdTrackOf(seq, J[i].c); }
  // Lens Blur بين القطعتين ممكن يمنع نقلهم على بعض الأجهزة: بينشال قبل النقل، و_sdFlashBlur بيرجّعه
  _sdBlurOff(seq);
  for (i = 0; i < J.length; i++) {
    if (Math.abs(J[i].off) < 0.001) continue;
    try { J[i].c.move(_sdTk(J[i].off, tpf)); } catch (e) {}
  }
  // move ممكن ما يعمل إشي وبلا خطأ: منتأكد من كل قطعة، واللي ما وصلت بتنعمل نسختها بمكانها وبتنشال القديمة
  for (i = 0; i < J.length; i++) {
    var want = J[i].s + J[i].off, there = _sdFlashAt(J[i].tr, J[i].nm, want);
    if (there) { moved++; continue; }
    var old = _sdFlashAt(J[i].tr, J[i].nm, J[i].s), put = old && _sdFlashPut(old, J[i].tr, want, J[i].len, tpf);
    if (put) { moved++; fixed++; if (Math.abs(J[i].off) > 0.03) { old = _sdFlashAt(J[i].tr, J[i].nm, J[i].s, put); try { old && old.remove(false, false); } catch (e3) {} } }
    else log.push('تعذّر وضع انتقال الهوك عند الثانية ' + want.toFixed(1) + '. أضفه يدويًا.');
  }
  // هوكات أكثر من فلاشات القالب: نسخة من آخر فلاش على كل حد ناقص
  if (miss > 0 && use.length) {
    var last = use[use.length - 1], at0 = Number(bounds[nb - 1]);
    for (i = 0; i < miss; i++) made += _sdFlashCopy(seq, at0, Number(bounds[i]) - at0, tpf) ? 1 : 0;
    if (made < miss) log.push('عدد الهوكات أكثر من انتقالات القالب، وتعذّر إنشاء ' + (miss - made) + ' منها. أضفها يدويًا.');
  }
  // أي قطعة فلاش بعيدة عن كل الحدود = انتقال زيادة
  var extra = 0;
  for (var g = 0; g < 2; g++) { var G = g ? seq.audioTracks : seq.videoTracks;
    for (i = 0; i < G.numTracks; i++) for (k = G[i].clips.numItems - 1; k >= 0; k--) {
      var c = G[i].clips[k], s = c.start.seconds, near = false;
      if (!_sdIsFlash(String(c.name), g ? 'a' : 'v', c.end.seconds - s)) continue;
      for (var b = 0; b < nb; b++) if (Math.abs(s - Number(bounds[b])) < 0.45) near = true;
      if (!near) { try { c.remove(false, false); extra++; } catch (x2) {} }
    } }
  return { moved: moved, made: made, extra: extra, fixed: fixed };
}
function _sdTrackOf(seq, c) {
  for (var g = 0; g < 2; g++) { var G = g ? seq.audioTracks : seq.videoTracks;
    for (var i = 0; i < G.numTracks; i++) for (var k = 0; k < G[i].clips.numItems; k++) { var x = G[i].clips[k]; if (String(x.nodeId) === String(c.nodeId)) return G[i]; } }
  return null;
}
function _sdFlashAt(tr, nm, s, not) {
  if (!tr) return null;
  var best = null, bd = 0.045;
  for (var k = 0; k < tr.clips.numItems; k++) { var c = tr.clips[k], d = Math.abs(c.start.seconds - s); if (String(c.name) === nm && d < bd && !(not && String(c.nodeId) === String(not.nodeId))) { best = c; bd = d; } }
  return best;
}
function _sdBlurOff(seq) {
  try {
    app.enableQE();
    var qs = qe.project.getActiveSequence();
    for (var v = 0; v < seq.videoTracks.numTracks; v++) { var q = qs.getVideoTrackAt(v); for (var i = q.numTransitions - 1; i >= 0; i--) { var z = q.getTransitionAt(i); if (String(z.name) === 'Lens Blur') try { z.remove(); } catch (e) {} } }
  } catch (e1) {}
}
// نسخة من قطعة فلاش بمكان جديد، بنفس حدودها ومؤثراتها
function _sdFlashPut(o, tr, s, len, tpf) {
  var it = o.projectItem, d = null, nm = String(o.name);
  try {
    it.setOutPoint(o.outPoint, 4); it.setInPoint(o.inPoint, 4); it.setOutPoint(o.outPoint, 4);
    tr.overwriteClip(it, _sdTk(s, tpf)); d = _sdAt(tr, s);
    if (d) { d.end = _sdTk(s + len, tpf); _sdCopyFx(o, d); try { d.name = nm; } catch (e0) {} }
  } catch (e) {}
  try { it.clearInPoint(4); it.clearOutPoint(4); } catch (e2) {}
  return d;
}
function _sdFlashCopy(seq, at, off, tpf) {
  var S = [], g, i, k, n = 0;
  for (g = 0; g < 2; g++) { var G = g ? seq.audioTracks : seq.videoTracks; for (i = 0; i < G.numTracks; i++) for (k = 0; k < G[i].clips.numItems; k++) { var c = G[i].clips[k]; if (_sdIsFlash(String(c.name), g ? 'a' : 'v', c.end.seconds - c.start.seconds) && Math.abs(c.start.seconds - at) < 0.45) S.push({ c: c, t: G[i] }); } }
  for (i = 0; i < S.length; i++) {
    var o = S[i].c;
    if (_sdFlashPut(o, S[i].t, o.start.seconds + off, o.end.seconds - o.start.seconds, tpf)) n++;
  }
  return S.length > 0 && n === S.length;
}
// قيم وكيفريمات كل المؤثرات من كليب لنسخته
function _sdCopyFx(o, d) {
  var sh = d.inPoint.seconds - o.inPoint.seconds;
  for (var i = 0; i < o.components.numItems && i < d.components.numItems; i++) {
    var A = o.components[i], B = d.components[i]; if (String(A.matchName) !== String(B.matchName)) continue;
    for (var j = 0; j < A.properties.numItems && j < B.properties.numItems; j++) {
      var p = A.properties[j], q = B.properties[j], K = null;
      try {
        if (p.isTimeVarying()) {
          K = p.getKeys(); q.setTimeVarying(true);
          for (var k = 0; k < K.length; k++) { var t = _sdT(K[k].seconds + sh); q.addKey(t); q.setValueAtKey(t, p.getValueAtKey(K[k]), k === K.length - 1); }
        } else q.setValue(p.getValue(), true);
      } catch (e) {}
    }
  }
}
function _sdFlashBlur(seq, bounds, log) {
  var n = 0, vt, i, b;
  try {
    app.enableQE();
    var qs = qe.project.getActiveSequence(), LB = qe.project.getVideoTransitionByName('Lens Blur');
    for (vt = 0; vt < seq.videoTracks.numTracks; vt++) {
      var qt = qs.getVideoTrackAt(vt), had = false, C = seq.videoTracks[vt].clips;
      for (i = qt.numTransitions - 1; i >= 0; i--) { var z = qt.getTransitionAt(i); if (String(z.name) === 'Lens Blur') { had = true; try { z.remove(); } catch (e1) {} } }
      // الانتقال ممكن يكون راح مع نقل الكليب: التراك اللي عليه الـAdjustment Layer هو تراك الفلاش
      for (i = 0; i < C.numItems && !had; i++) if (String(C[i].name) === 'Adjustment Layer' && C[i].end.seconds - C[i].start.seconds < 1.2) had = true;
      if (!had || !LB) continue;
      for (b = 0; b < bounds.length; b++) {
        var hit = null, best = 0.12;
        for (i = 0; i < qt.numItems; i++) { var q = qt.getItemAt(i); if (String(q.type) !== 'Clip') continue; var dd = Math.abs(q.start.secs - Number(bounds[b])); if (dd < best) { best = dd; hit = q; } }
        if (hit) try { hit.addTransition(LB, true, '00:00:00:10', '00:00:00:00', 0.5, false, true); n++; } catch (e2) { log.push('LB: ' + e2); }
      }
    }
  } catch (e) { log.push('QE: ' + e); }
  return n;
}
function sbd_build(specJson) {
  var log = [];
  try {
    var spec = typeof specJson === 'string' ? eval('(' + specJson + ')') : specJson;
    var tpl = _sdTemplateSeq(spec.tpl, spec.tplId);
    if (!tpl) return _sbJson({ ok: false, error: 'لم يُعثر على سيكونس «' + spec.tpl + '» في المشروع المفتوح. افتح مشروع قالب نقاش الساعة.' });
    // مواد القالب (القيم والخطوط بتنسخ من استعمالها بسيكونس القالب)
    var tplItems = {}, MG = ['AJ _Highlight 05', 'AJ - Question', 'AJ - Name', 'AJ - Split Screen'];
    var srcPath = '';
    for (var t0 = 0; t0 < tpl.videoTracks.numTracks; t0++) {
      var tr0 = tpl.videoTracks[t0];
      for (var c0 = 0; c0 < tr0.clips.numItems; c0++) {
        var cl0 = tr0.clips[c0], nm0 = String(cl0.name), off0 = false;
        try { off0 = !!cl0.projectItem.isOffline(); } catch (eo) {}
        // موقرت تقسيم الشاشة بأي اسم قريب (Split Screen / تقسيم الشاشة)
        if (/split\s*screen|تقسيم\s*الشاشة/i.test(nm0) && nm0 !== 'AJ - Split Screen') nm0 = 'AJ - Split Screen';
        if (!tplItems[nm0] || (tplItems[nm0].off && !off0)) tplItems[nm0] = { item: cl0.projectItem, track: t0, clip: cl0, off: off0, dur: cl0.end.seconds - cl0.start.seconds };
      }
    }
    var MGF = spec.mogrts || {}, mgLib = 0, BLUE = spec.blue || {}, blueN = 0;
    // الاسم والسؤال دايمًا بالأزرق (مش الأحمر)
    function toBlue(c, name) {
      if (!c) return;
      var bi = BLUE[name] != null && BLUE[name] >= 0 ? BLUE[name] : 1;
      if (_sdMgColor(c, bi)) blueN++;
    }
    try { srcPath = String(tpl.videoTracks[0].clips[0].projectItem.getMediaPath()); } catch (es) {}
    // 1) نسخة من القالب
    var before = {}, i;
    for (i = 0; i < app.project.sequences.numSequences; i++) before[String(app.project.sequences[i].sequenceID)] = 1;
    tpl.clone();
    var seq = null;
    for (i = 0; i < app.project.sequences.numSequences; i++) if (!before[String(app.project.sequences[i].sequenceID)]) seq = app.project.sequences[i];
    if (!seq) return _sbJson({ ok: false, error: 'تعذّر إنشاء نسخة من سيكونس القالب.' });
    seq.name = String(spec.name || 'نقاش الساعة').replace(/[\\\/:*?"<>|]/g, ' ').substr(0, 80);
    var seqId = String(seq.sequenceID);
    app.project.openSequence(seqId);
    seq = app.project.activeSequence;
    if (String(seq.sequenceID) !== seqId) return _sbJson({ ok: false, error: 'تعذّر فتح النسخة.' });
    // فريمات السيكونس = فريمات الفيديو (القالب 23.976 والفيديو 25 مثلًا): لما يختلفوا، بداية كل قطعة بتنزل
    // بين فريمين وبيطلع فريم من اللقطة اللي قبل بكادر اللقطة الجديدة. منغيّر فريمات النسخة لفريمات الفيديو
    var fpsFix = '';
    if (spec.fps > 1) {
      var wantTpf = Math.round(254016000000 / Number(spec.fps)), curTpf = 0;
      try { curTpf = Number(seq.timebase) || 0; } catch (et0) {}
      if (curTpf && Math.abs(curTpf - wantTpf) > curTpf * 0.0005) {
        try {
          var ss = seq.getSettings(), fr = new Time(); fr.ticks = String(wantTpf);
          ss.videoFrameRate = fr; seq.setSettings(ss);
          seq = app.project.activeSequence;
          var nowTpf = Number(seq.timebase) || 0;
          fpsFix = Math.abs(nowTpf - wantTpf) <= wantTpf * 0.0005 ? 'ok' : 'fail';
        } catch (efr) { fpsFix = 'fail'; log.push('فريمات السيكونس: ' + efr); }
        fpsFix === 'fail' && log.push('السيكونس ' + (254016000000 / curTpf).toFixed(3) + ' فريم والفيديو ' + Number(spec.fps).toFixed(3) + '، وتعذّر تغييرها؛ وقد يظهر فريم من اللقطة السابقة عند القطع. اجعل سيكونس القالب بعدد فريمات الفيديو نفسه.');
      }
    }
    // 2) نشيل محتوى القالب: الفيديو والصوت الأصلي، والموقرتات (هايلايت/سؤال/اسم/سبليت)
    var removed = 0;
    for (var vt = seq.videoTracks.numTracks - 1; vt >= 0; vt--) {
      var tr = seq.videoTracks[vt];
      for (var ci = tr.clips.numItems - 1; ci >= 0; ci--) {
        var cl = tr.clips[ci], nm = String(cl.name), mp = '';
        try { mp = String(cl.projectItem.getMediaPath()); } catch (em) {}
        var isMg = /split\s*screen|تقسيم\s*الشاشة/i.test(nm); for (var q = 0; q < MG.length; q++) if (nm === MG[q]) isMg = true;
        // الهوك: موقرت القالب بيضل بأوله فاضي للمونتير (إلا إذا أوفلاين)، والشعار الأوفلاين منشيله ومنحط واحد من المكتبة
        var offC = false; try { offC = !!cl.projectItem.isOffline(); } catch (eoc) {}
        if (spec.hlKeep && nm === 'AJ _Highlight 05' && !offC) isMg = false;
        if (nm === 'Logo AJA' && offC) isMg = true;
        if (isMg || (srcPath && mp === srcPath)) { try { cl.remove(false, false); removed++; } catch (er) { log.push('remove ' + nm + ': ' + er); } }
      }
    }
    for (var at = 0; at < seq.audioTracks.numTracks; at++) {
      var atr = seq.audioTracks[at];
      for (var ca = atr.clips.numItems - 1; ca >= 0; ca--) { var acl = atr.clips[ca], amp = ''; try { amp = String(acl.projectItem.getMediaPath()); } catch (e2) {} if (srcPath && amp === srcPath) { try { acl.remove(false, false); removed++; } catch (e3) {} } }
    }
    // 3) الفيديو الجديد بالمشروع (أو فيديو لكل ضيف: spec.videos، وكل قطعة P.v بتقول من أي واحد)
    var vlist = (spec.videos && spec.videos.length) ? spec.videos : [spec.video], vids = [];
    for (var vi = 0; vi < vlist.length; vi++) {
      var vf = new File(vlist[vi]);
      if (!vf.exists) return _sbJson({ ok: false, error: 'ملف الفيديو غير موجود: ' + vlist[vi], seqId: seqId });
      var vit = _sdByPath(app.project.rootItem, vf.fsName);
      if (!vit) {
        var bin = _sbRootBin('نقاش الساعة', true) || app.project.rootItem;
        app.project.importFiles([vf.fsName], true, bin, false);
        vit = _sdByPath(app.project.rootItem, vf.fsName);
      }
      if (!vit) return _sbJson({ ok: false, error: 'تعذّر استيراد الفيديو: ' + vf.name, seqId: seqId });
      vids.push(vit);
    }
    var vid = vids[0], vidName = {};
    for (var vn = 0; vn < vids.length; vn++) vidName[String(vids[vn].name)] = 1;
    // 4) القطع على V1 (صوتها على A1)، كل قطعة بالـ Scale تبع القالب وكيفريمات الموضع على اللي بيحكي
    var V1 = seq.videoTracks[0], placed = 0, keyN = 0;
    var srcTpf = spec.fps > 0 ? Math.round(254016000000 / Number(spec.fps)) : 0, seqTpf = 0;
    try { seqTpf = Number(seq.timebase) || 0; } catch (etb) {}
    // لون الكليب على التايم لاين بينورث من لون الملف لحظة ما ينزل: أزرق = متتبَّع، وردي = بلا تتبّع. وبالآخر منرجّع لون الملف
    var LBL = [], labN = 0;
    for (var lb0 = 0; lb0 < vids.length; lb0++) { try { LBL[lb0] = vids[lb0].getColorLabel(); } catch (el0) { LBL[lb0] = null; } }
    function tint(it, on) { try { it.setColorLabel(on ? 9 : 6); labN++; } catch (el1) {} }
    // كل هوك إله لون لحاله (الفيديو والموقرتات سوا)، والأزرق والوردي بيضلوا لباقي الحلقة
    var HKC = [15, 13, 7, 10, 8, 2], hkN = 0;
    function hookOf(at) { var B = spec.bounds || []; for (var h = 0; h < B.length; h++) if (Number(at) < Number(B[h]) - 0.02) return h; return -1; }
    function hookTint(it, at) { var h = hookOf(at), o = null; if (h < 0 || !it) return null; try { o = it.getColorLabel(); it.setColorLabel(HKC[h % HKC.length]); hkN++; } catch (e) { return null; } return o; }
    function untint() { for (var u = 0; u < vids.length; u++) if (LBL[u] != null) { try { vids[u].setColorLabel(LBL[u]); } catch (el2) {} } }
    for (var pi = 0; pi < spec.pieces.length; pi++) {
      var P = spec.pieces[pi];
      vid = vids[P.v && P.v < vids.length ? P.v : 0];
      try {
        try { vid.clearInPoint(4); vid.clearOutPoint(4); } catch (e4) {}
        vid.setOutPoint(_sdTk(P.b, srcTpf), 4); vid.setInPoint(_sdTk(P.a, srcTpf), 4); vid.setOutPoint(_sdTk(P.b, srcTpf), 4);
        hookTint(vid, P.at) == null && tint(vid, P.trk);
        V1.overwriteClip(vid, _sdTk(P.at, seqTpf));
        var got = _sdAt(V1, P.at);
        if (!got) { log.push('قطعة ' + pi + ' لم تُنزَّل'); continue; }
        placed++;
        var mo = _sdMotion(got);
        if (mo) {
          var pp = _sdParam(mo, ['Position', 'الموضع'], 0), sp = _sdParam(mo, ['Scale', 'الحجم', 'المقياس'], 1);
          try { sp.setTimeVarying(false); sp.setValue(Number(spec.scale), true); } catch (e5) {}
          try { pp.setTimeVarying(false); } catch (e6) {}
          if (P.keys && P.keys.length > 1) {
            pp.setTimeVarying(true);
            for (var k = 0; k < P.keys.length; k++) {
              var kt = _sdT(P.keys[k][0]);
              try { pp.addKey(kt); pp.setValueAtKey(kt, [P.keys[k][1], 0.5], k === P.keys.length - 1); keyN++; } catch (ek) { if (log.length < 8) log.push('key: ' + ek); }
            }
          } else { try { pp.setValue([P.pos != null ? P.pos : 0.5, 0.5], true); } catch (e7) {} }
        }
      } catch (ep) { log.push('قطعة ' + pi + ': ' + ep); }
    }
    for (var vc = 0; vc < vids.length; vc++) { try { vids[vc].clearInPoint(4); vids[vc].clearOutPoint(4); } catch (e8) {} }
    // فراغ فريمات بين القطع (تقريب بريمير) ← منمد كل قطعة لأول اللي بعدها (فيديو وصوت)
    var gapN = 0;
    for (var gt = 0; gt < 2; gt++) {
      var GT = gt ? seq.audioTracks[0] : seq.videoTracks[0];
      for (var gi2 = 0; gi2 < GT.clips.numItems - 1; gi2++) { var c0 = GT.clips[gi2], c1 = GT.clips[gi2 + 1], d0 = c1.start.seconds - c0.end.seconds; if (d0 > 0.001 && d0 < 0.5) { try { var te = new Time(); te.ticks = String(c1.start.ticks); c0.end = te; gapN++; } catch (eg) {} } }
    }
    // 4ب) الصوت: قطعة وحدة لكل مقطع (هوك أو تايم كود)، والفيديو بس بينقص على اللقطات/اللي بيحكي.
    // منفك ربط الصوت عن الفيديو، منشيل صوت القطع التانية بالمقطع، ومنمد صوت أول قطعة لآخر المقطع
    // (القطع ورا بعض بالفيديو الأصلي، فالصوت الممدود هو نفسه بلا ولا قص).
    var A1 = seq.audioTracks[0], audN = 0, unl = false, mine = [];
    for (var ui = 0; ui < spec.pieces.length; ui++) {
      var uv = _sdAt(V1, spec.pieces[ui].at), ua = _sdAt(A1, spec.pieces[ui].at);
      uv && mine.push(uv); ua && mine.push(ua);
    }
    try {
      for (var us = 0; us < mine.length; us++) mine[us].setSelected(true, us === mine.length - 1);
      seq.unlinkSelection(); unl = true;
      for (us = 0; us < mine.length; us++) { try { mine[us].setSelected(false, us === mine.length - 1); } catch (eds) {} }
    } catch (eU) { log.push('فك ربط الصوت: ' + eU); }
    if (unl) {
      var grp = {}, order = [];
      for (var gp = 0; gp < spec.pieces.length; gp++) { var Pr = spec.pieces[gp], rk = String(Pr.r != null ? Pr.r : gp); grp[rk] || (grp[rk] = [], order.push(rk)); grp[rk].push(Pr); }
      for (var go = 0; go < order.length; go++) {
        var G = grp[order[go]]; if (G.length < 2) continue;
        var a0 = _sdAt(A1, G[0].at), aL = _sdAt(A1, G[G.length - 1].at);
        if (!a0 || !aL) continue;
        var endT = new Time(); endT.ticks = String(aL.end.ticks);
        var ok = true;
        for (var gr = G.length - 1; gr >= 1; gr--) { var ax = _sdAt(A1, G[gr].at); if (ax) { try { ax.remove(false, false); } catch (erm) { ok = false; } } }
        try { a0.end = endT; audN++; } catch (eend) { log.push('مد الصوت: ' + eend); }
      }
    }
    // 4ج) نهايات الصوت: ترانزيشن Constant Power (بينحط بآخر البناء)، مش كيفريمات، عشان المونتير يعدّله بسحبة.
    // من طرف واحد (single sided): ما بيمزج مع المقطع اللي جنبه، فما بيتسرّب صوت من برّا القص
    var fadeN = 0;
    function audLevel(c) { for (var i = 0; i < c.components.numItems; i++) for (var j = 0; j < c.components[i].properties.numItems; j++) if (/^(Level|مستوى|المستوى)$/i.test(String(c.components[i].properties[j].displayName))) return c.components[i].properties[j]; return null; }
    function audFade(tk, at, i, o) {
      var sq = app.project.activeSequence, TR = sq.audioTracks[tk], c = _sdAt(TR, at), n = 0, k, ok = [0, 0];
      if (!c) return 0;
      var fps0 = 254016000000 / seqTpf, tc = function (s) { var f = Math.max(1, Math.round(s * fps0)), r = Math.round(fps0), ss = Math.floor(f / r), ff = f % r; return '00:00:' + (ss < 10 ? '0' : '') + ss + ':' + (ff < 10 ? '0' : '') + ff; };
      try {
        app.enableQE();
        var CP = qe.project.getAudioTransitionByName('Constant Power'), QT = qe.project.getActiveSequence().getAudioTrackAt(tk), Q = null;
        for (k = 0; k < QT.numItems; k++) { var q = QT.getItemAt(k); if (String(q.type) === 'Clip' && Math.abs(q.start.secs - c.start.seconds) < 0.03) { Q = q; break; } }
        if (CP && Q) for (k = 0; k < 2; k++) {
          var len = k ? o : i; if (!(len > 0)) { ok[k] = 1; continue; }
          var n0 = TR.transitions.numItems; Q.addTransition(CP, !k, tc(len), '00:00:00:00', k ? 1 : 0, true, false);
          ok[k] = TR.transitions.numItems > n0 ? 1 : 0; n += ok[k];
        }
      } catch (e) { log.push('Constant Power: ' + e); }
      if (ok[0] && ok[1]) return n;
      // بريمير ما قبل الترانزيشن: كيفريمات أحسن من قطع بيطقّ
      try {
        var lv = audLevel(c), full = Number(lv.getValue()), a = c.inPoint.seconds, b = a + c.end.seconds - c.start.seconds, K = [];
        ok[0] || K.push([a, 0], [a + i, full]); ok[1] || K.push([b - o, full], [b, 0]);
        lv.setTimeVarying(true);
        for (k = 0; k < K.length; k++) { var t0 = _sdT(K[k][0]); lv.addKey(t0); lv.setValueAtKey(t0, K[k][1], k === K.length - 1); }
        log.push('تعذّر وضع Constant Power على مقطع صوت، فوُضع التدرّج بالكيفريمات');
      } catch (e2) { log.push('فيد الصوت: ' + e2); }
      return n;
    }
    // 5) زينة الهوك: التدرّج (gr.png) لآخر الهوك، الموسيقى لآخر الهوك + شوي، الفلاش وصوت الكاميرا على حدود الهوكات
    seq = app.project.activeSequence;
    var end = Number(spec.end), hookEnd = Number(spec.hookEnd);
    function eachClip(fn) {
      for (var a = 0; a < seq.videoTracks.numTracks; a++) for (var b = seq.videoTracks[a].clips.numItems - 1; b >= 0; b--) fn(seq.videoTracks[a].clips[b], 'v', a);
      for (var c = 0; c < seq.audioTracks.numTracks; c++) for (var d = seq.audioTracks[c].clips.numItems - 1; d >= 0; d--) fn(seq.audioTracks[c].clips[d], 'a', c);
    }
    // الموسيقى: قفلة المعزوفة نفسها على آخر الهوك (spec.music.a = من وين نبلّش)، ومستوى حسب صوت الضيوف، ودخول وخروج ناعم
    function musicFit(cl, tk) {
      var U = spec.music || { a: null, fin: 0.3, hold: hookEnd - 0.9, end: hookEnd + 0.1 }, it = cl.projectItem, lv = null, lv0 = null, i, j;
      function level(c) { for (i = 0; i < c.components.numItems; i++) for (j = 0; j < c.components[i].properties.numItems; j++) if (/^(Level|مستوى|المستوى)$/i.test(String(c.components[i].properties[j].displayName))) return c.components[i].properties[j]; return null; }
      try { lv0 = Number(level(cl).getValue()); } catch (m0) {}
      try {
        if (U.a != null) {
          it.setOutPoint(_sdT(U.a + U.end), 4); it.setInPoint(_sdT(U.a), 4); it.setOutPoint(_sdT(U.a + U.end), 4);
          cl.remove(false, false); seq.audioTracks[tk].overwriteClip(it, _sdT(0)); cl = _sdAt(seq.audioTracks[tk], 0);
          try { it.clearInPoint(4); it.clearOutPoint(4); } catch (m1) {}
        }
        cl.end = _sdT(U.end);
        lv = level(cl);
        if (lv) lv.setValue(U.db != null ? Math.pow(10, (Number(U.db) - 15) / 20) : (lv0 || 0.0224), true);
        musTk = tk; musU = U;
        musOk = 1;
      } catch (m2) { log.push('الموسيقى: ' + m2); }
    }
    var musOk = 0, musTk = -1, musU = null;
    // الفلاش: مجموعات (Adjustment Layer + Color Matte + صوت الكاميرا) حوالين كل حد بالقالب، مرتبة بالوقت
    var groups = [];
    eachClip(function (cl, kind, idx) {
      var nm = String(cl.name), s = cl.start.seconds, e = cl.end.seconds;
      if (nm === 'GRADING *LOCKED*' || nm === 'Logo AJA') { try { cl.end = _sdT(end); } catch (x) {} return; }
      if (/^gr\.png$/i.test(nm)) { try { cl.end = _sdT(hookEnd); } catch (x) {} return; }
      if (kind === 'a' && !vidName[nm] && /\.(mp4|wav|mp3|aif+)$/i.test(nm) && !/camera|shutter/i.test(nm) && s < 0.05 && e > 5) { musicFit(cl, idx); return; }
      var cam = kind === 'a' && /camera|shutter/i.test(nm);
      if (cam ? e - s < 6 : e - s < 1.2 && (nm === 'Adjustment Layer' || nm === 'Color Matte')) {
        var mid = cam ? s + Math.min(0.1, (e - s) / 2) : (s + e) / 2, g = null;
        for (var gi = 0; gi < groups.length; gi++) if (Math.abs(groups[gi].mid - mid) < 0.6) g = groups[gi];
        if (!g) { g = { mid: mid, clips: [] }; groups.push(g); }
        g.clips.push(cl);
      }
    });
    groups.sort(function (x, y) { return x.mid - y.mid; });
    // مرساة الفلاش = التقاء قطعتين الـAdjustment Layer (بداية التانية)، وهي اللي لازم تيجي على القَطعة بالضبط. (كانت نص أول كليب بالمجموعة، فكان الفلاش يسبق القَطعة)
    for (var ga = 0; ga < groups.length; ga++) {
      var als = [], lo = 1e9, hi = -1;
      for (var gb = 0; gb < groups[ga].clips.length; gb++) {
        var gcl = groups[ga].clips[gb], gs = gcl.start.seconds, ge = gcl.end.seconds;
        if (String(gcl.name) === 'Adjustment Layer') als.push(gs);
        if (String(gcl.name) === 'Adjustment Layer' || String(gcl.name) === 'Color Matte') { lo = Math.min(lo, gs); hi = Math.max(hi, ge); }
      }
      groups[ga].at = als.length === 2 ? Math.max(als[0], als[1]) : hi > 0 ? (lo + hi) / 2 : groups[ga].mid;
    }
    var musN = 0;
    eachClip(function (cl, kind) { var nm = String(cl.name); if (kind === 'a' && !vidName[nm] && /\.(mp4|wav|mp3|aif+)$/i.test(nm) && !/camera|shutter/i.test(nm) && cl.start.seconds < 0.05) musN++; });
    if (!musN) log.push('لا توجد موسيقى في سيكونس القالب «' + spec.tpl + '»، فلم تُضَف موسيقى للهوك');
    var bounds = spec.bounds || [], fl = 0;
    // الحدود الجديدة: آخر حد بالقالب (قبل المحتوى) = آخر حد جديد، واللي قبله بالترتيب. الزايد بيتشال، والناقص بينعمل
    var flX = _sdFlashFit(seq, groups, bounds, seqTpf, log); fl = flX.moved;
    // ترانزشن الفلاش (Lens Blur) ما بيتحرك مع الكليبات: منشيل القديم ومنحط واحد بس على كل فلاش
    var trN = _sdFlashBlur(seq, bounds, log);
    // 6) الموقرتات: نص الهوك (سطرين)، السؤال، أسماء الضيوف
    // قطعة من نص الموقرت (من ثانية a ولطول len) بحدود حقيقية: لو قصّرناها بـ clip.end بتضل نهايتها الداخلية على آخر الموقرت،
    // فبريمير ما بيخلي المونتير يسحبها لبرّا
    function layCut(it, tr, s, a, len) {
      var z = 0, c = null;
      try { it.clearInPoint(4); it.clearOutPoint(4); z = it.getInPoint(4).seconds; } catch (x0) {}
      try { it.setOutPoint(_sdTk(z + a + len, seqTpf), 4); it.setInPoint(_sdTk(z + a, seqTpf), 4); it.setOutPoint(_sdTk(z + a + len, seqTpf), 4); } catch (x1) {}
      var lb = hookTint(it, s);
      try { tr.overwriteClip(it, _sdTk(s, seqTpf)); c = _sdAt(tr, s); } catch (x2) { log.push('موقرت: ' + x2); }
      if (lb != null) { try { it.setColorLabel(lb); } catch (x4) {} }
      // موقرتات بريمير نفسها (الهايلايت) ما بتلتزم بحدود العنصر: منثبّت آخرها، وهي أصلًا بتنسحب بلا حد
      try { if (c && Math.abs(c.end.seconds - s - len) > 0.03) c.end = _sdTk(s + len, seqTpf); } catch (x5) {}
      try { it.clearInPoint(4); it.clearOutPoint(4); } catch (x3) {}
      return c;
    }
    function copyVals(c0, c1) {
      var g0 = c0.getMGTComponent(), g1 = c1.getMGTComponent(), k;
      for (k = 0; k < g0.properties.numItems; k++) { try { g1.properties[k].setValue(g0.properties[k].getValue(), true); } catch (x) {} }
      var h0 = _sdMotion(c0), h1 = _sdMotion(c1);
      for (k = 0; k < h0.properties.numItems && k < h1.properties.numItems; k++) { try { h1.properties[k].setValue(h0.properties[k].getValue(), true); } catch (y) {} }
    }
    // cut = من أي ثانية بالموقرت نبلّش (للموقرتات اللي منقصّرها وبدنا المونتير يقدر يمدّها)
    function place(name, trackIdx, s, e, cut) {
      var T = tplItems[name], tr = seq.videoTracks[trackIdx], c = null;
      // الموقرت مش بالقالب أو أوفلاين؟ منحطه من مكتبة الموظف (ملف .mogrt بنفس الاسم)
      if ((!T || T.off) && MGF[name]) {
        try { c = typeof _sbImportMg === 'function' ? _sbImportMg(seq, MGF[name], _sdTk(s, seqTpf).ticks, trackIdx) : seq.importMGT(MGF[name], _sdTk(s, seqTpf).ticks, trackIdx, 0); } catch (ei) { log.push('«' + name + '» من المكتبة: ' + ei); }
        if (!c) c = _sdAt(tr, s);
        if (c) { mgLib++; if (cut != null) { var ci = c.projectItem; try { c.remove(false, false); } catch (xr) {} c = layCut(ci, tr, s, cut, e - s); } else { try { c.end = _sdTk(e, seqTpf); } catch (x0) {} } if (!T || !c) return c; }
      }
      if (!c) {
        if (!T) { log.push('لم أجد «' + name + '» في القالب ولا في مكتبة الموقرتات'); return null; }
        if (cut != null) c = layCut(T.item, tr, s, cut, e - s);
        else { tr.overwriteClip(T.item, _sdTk(s, seqTpf)); c = _sdAt(tr, s); }
        if (!c) return null;
        T.off && log.push('«' + name + '» في القالب غير مربوط بملفه، ولم أجده في مكتبة الموقرتات');
      }
      // القيم (اللون والحجم والموضع) من نفس الموقرت بالقالب
      try {
        var m0 = T.clip.getMGTComponent(), m1 = c.getMGTComponent();
        if (m0 && m1) for (var k = 0; k < m0.properties.numItems && k < m1.properties.numItems; k++) { try { var v0 = m0.properties[k].getValue(); if (v0 !== undefined && v0 !== null) m1.properties[k].setValue(v0, true); } catch (x) {} }
        var mo0 = _sdMotion(T.clip), mo1 = _sdMotion(c);
        if (mo0 && mo1) for (var k2 = 0; k2 < mo0.properties.numItems && k2 < mo1.properties.numItems; k2++) { try { mo1.properties[k2].setValue(mo0.properties[k2].getValue(), true); } catch (x) {} }
      } catch (ex) {}
      if (cut == null || c.end.seconds < e - 0.03) { try { c.end = _sdTk(e, seqTpf); } catch (x) {} }
      return c;
    }
    var nameN = 0;
    function nameHold(nc, tk, s, e, a) {
      var TR = seq.videoTracks[tk], c = null, q = null, i, T, fin = nc;
      try {
        app.enableQE();
        if (e - s > 0.2) {
          c = layCut(nc.projectItem, TR, s, a, e - s); copyVals(nc, c); fin = c;
          T = qe.project.getActiveSequence().getVideoTrackAt(tk);
          for (i = 0; i < T.numItems; i++) { q = T.getItemAt(i); if (String(q.type) === 'Clip' && Math.abs(q.start.secs - s) < 0.03) break; q = null; }
          try { q.setSpeed(0.1, '', false, false, false); } catch (es) {}
          fin = _sdAt(TR, s);
          if (Math.abs(Number(fin.getSpeed()) - 0.1) > 0.02) log.push('تعذّر إبطاء ثبات الاسم، فطوله محدود بطول الموقرت');
        }
        var XD = qe.project.getVideoTransitionByName('Cross Dissolve'); T = qe.project.getActiveSequence().getVideoTrackAt(tk);
        for (i = 0; i < T.numItems; i++) { q = T.getItemAt(i); if (String(q.type) === 'Clip' && Math.abs(q.start.secs - fin.start.seconds) < 0.03) { q.addTransition(XD, false, '00:00:00:07', '00:00:00:00', 1, true, false); break; } }
        nameN++;
      } catch (x) { log.push('ثبات الاسم: ' + x); }
    }
    var hlTrackA = tplItems['AJ _Highlight 05'] ? tplItems['AJ _Highlight 05'].track : 4, mgN = 0;
    // موضع الصف الأول من الهايلايت بالقالب
    var hlX = 0.5, hlY = 0.5;
    try { var hm = _sdMotion(tplItems['AJ _Highlight 05'].clip), hv = _sdParam(hm, ['Position', 'الموضع'], 0).getValue(); if (hv && hv.length > 1 && Number(hv[1]) > 0.2 && Number(hv[1]) < 0.8) { hlX = Number(hv[0]); hlY = Number(hv[1]); } } catch (ehp) {}
    // ما في هايلايت بالقالب يحدد الموضع: صفوف معتز (الأول ٠.٤٢١٣ والتاني ٠.٥٠٨٩ من ارتفاع الشاشة) وباللون الأبيض
    var hlTpl = !!(tplItems['AJ _Highlight 05'] && !tplItems['AJ _Highlight 05'].off), HGAP = 0.0875;
    if (!hlTpl) { hlX = 0.5; hlY = 0.42135; }
    // الصف التاني بتراك فوق الأول (نفس القالب)
    for (var h = 0; h < (spec.hl || []).length; h++) {
      var H = spec.hl[h], trk = H.row === 2 ? hlTrackA + 1 : hlTrackA, c1 = place('AJ _Highlight 05', trk, H.at, H.end, 0);
      if (!c1) continue;
      var mo2 = _sdMotion(c1), p2 = mo2 && _sdParam(mo2, ['Position', 'الموضع'], 0); try { p2.setValue([hlX, H.row === 2 ? hlY + HGAP : hlY], true); } catch (x) {}
      if (!hlTpl) _sdMgColor(c1, 9);
      _sdMgSet(c1, { 'Text': H.text, 'النص': H.text }) && mgN++;
    }
    // الهوك (spec.hlKeep): ما في موقرت هوك بالقالب؟ منحط زوج فاضي بأول التايم لاين من المكتبة، والمونتير بيعبّيه
    if (spec.hlKeep) {
      var hasHl = false;
      for (var ht = 0; ht < seq.videoTracks.numTracks && !hasHl; ht++) for (var hc = 0; hc < seq.videoTracks[ht].clips.numItems; hc++) if (String(seq.videoTracks[ht].clips[hc].name) === 'AJ _Highlight 05') { hasHl = true; break; }
      if (!hasHl) {
        var hE = Number((spec.bounds || [])[0]) || hookEnd || 5;
        var r1 = place('AJ _Highlight 05', hlTrackA, 0, hE, 0), r2 = place('AJ _Highlight 05', hlTrackA + 1, 0, hE, 0);
        if (r2) { var mo3 = _sdMotion(r2), p3 = mo3 && _sdParam(mo3, ['Position', 'الموضع'], 0); try { p3.setValue([hlX, hlY + 0.072], true); } catch (x3) {} }
        (r1 || r2) && log.push('وُضع موقرت الهوك فارغًا في أول السيكونس، املأه من نصوص الهوك في الخطوة ١');
      }
    }
    // السؤال: حركة الدخول بأوله، وبآخره نفس الحركة بالعكس (نسخة تانية من الموقرت = أول qIntro ثانية منه، معكوسة)
    var qLong = 0;
    function qFill(c) {
      if (!c) return;
      _sdMgSet(c, { 'السؤال': spec.q.text }) && mgN++;
      try { var qsz = c.getMGTComponent().properties[2], q0 = Number(qsz.getValue()), q1 = _sdQSize(spec.q.text, q0); if (q1 < 0) { q1 = -q1; qLong || log.push('السؤال أطول من مربع القالب (3 أسطر)، فلن تظهر كلماته الأخيرة. اختصره.'); qLong = 1; } if (q1 < q0) qsz.setValue(q1, true); } catch (eqs) {}
    }
    if (spec.q && spec.q.text) {
      // متل ترتيب معتز: الموقرت بحركة دخوله، وآخره نفس حركة الدخول معكوسة. أول ٠.٣٦ث من الموقرت فاضية، فمنقصها من
      // القطعة المعكوسة عشان ما يضل فراغ بالآخر (الموقرت نفسه ما إله حركة خروج)
      var tailL = Number(spec.q.tail) || 0, qEnd = Number(spec.q.end), qCut = qEnd - tailL;
      var qc = place('AJ - Question', hlTrackA, spec.q.at, qCut, 0); qFill(qc); toBlue(qc, 'AJ - Question');
      if (qc && tailL > 0) {
        var qIt = qc.projectItem, qr = null, okR = false;
        try { qIt.setOutPoint(_sdTk(0.36 + tailL, seqTpf), 4); qIt.setInPoint(_sdTk(0.36, seqTpf), 4); qIt.setOutPoint(_sdTk(0.36 + tailL, seqTpf), 4); } catch (eq1) {}
        try {
          seq.videoTracks[hlTrackA].overwriteClip(qIt, _sdTk(qCut, seqTpf)); qr = _sdAt(seq.videoTracks[hlTrackA], qCut);
          var qm0 = qc.getMGTComponent(), qm1 = qr.getMGTComponent();
          for (var qp = 0; qp < qm0.properties.numItems; qp++) { try { qm1.properties[qp].setValue(qm0.properties[qp].getValue(), true); } catch (eqp) {} }
          var qo0 = _sdMotion(qc), qo1 = _sdMotion(qr); for (qp = 0; qp < 2; qp++) { try { qo1.properties[qp].setValue(qo0.properties[qp].getValue(), true); } catch (eqo) {} }
          qr.end = _sdTk(qEnd, seqTpf);
          okR = _sdReverseAt(hlTrackA, qCut, log);
        } catch (eq3) { log.push('نهاية السؤال: ' + eq3); }
        try { qIt.clearInPoint(4); qIt.clearOutPoint(4); } catch (eq2) {}
        if (!okR) { qr = _sdAt(seq.videoTracks[hlTrackA], qCut); try { qr && qr.remove(false, false); qc.end = _sdTk(qEnd, seqTpf); } catch (eq4) {} log.push('تعذّر عكس حركة السؤال في نهايته، فأُبقي قطعة واحدة'); }
      }
    }
    for (var nn = 0; nn < (spec.names || []).length; nn++) {
      // الاسم بينزل قطعة وحدة بطوله الكامل (دخوله وخروجه من الموقرت نفسه). بس لو لقطة الضيف أقصر منه بينقسم قطعتين:
      // الدخول، وبعده الثبات مبطّأ (١٠٪) بينسحب قد ما بدو المونتير.
      // الخروج تلاشي Cross Dissolve على آخر القطعة: بيضل معها وين ما وقفت (تلاشي الموقرت نفسه بيروح لما ينقص)
      var N = spec.names[nn], nIn = 1.8, nL = Number(N.end) - Number(N.at), nAll = nL > 4.95, nc = place('AJ - Name', hlTrackA, N.at, nAll ? N.end : Number(N.at) + Math.min(nIn, nL), 0);
      nc && _sdMgSet(nc, { 'الإسم': N.name, 'الاسم': N.name, 'الصفة': N.title || '' }) && mgN++;
      toBlue(nc, 'AJ - Name');
      if (nc && nAll) nameN++;
      else if (nc) nameHold(nc, hlTrackA, Number(N.at) + nIn, Number(N.end), nIn);
    }
    // الشعار: لازم يكون على السيكونس كلها. إذا القالب ما فيه (أو كان أوفلاين وانشال) منحطه من المكتبة
    var logoN = 0;
    for (var lt = 0; lt < seq.videoTracks.numTracks; lt++) for (var lc = 0; lc < seq.videoTracks[lt].clips.numItems; lc++) if (String(seq.videoTracks[lt].clips[lc].name) === 'Logo AJA') logoN++;
    if (!logoN) {
      var lTr = tplItems['Logo AJA'] ? tplItems['Logo AJA'].track : -1;
      if (lTr < 0) { // أعلى تراك فاضي من 0 لآخر السيكونس
        for (var tt = seq.videoTracks.numTracks - 1; tt > 0 && lTr < 0; tt--) {
          var busyT = false, TT = seq.videoTracks[tt];
          for (var tc2 = 0; tc2 < TT.clips.numItems; tc2++) if (TT.clips[tc2].start.seconds < end && TT.clips[tc2].end.seconds > 0) { busyT = true; break; }
          busyT || (lTr = tt);
        }
        lTr < 0 && (lTr = seq.videoTracks.numTracks - 1);
      }
      if (!place('Logo AJA', lTr, 0, end)) log.push('لم أجد «Logo AJA» في القالب ولا في مكتبة الموقرتات، فالسيكونس بلا شعار');
    }
    // لقطة استوديو واسعة على V2 (بلا صوت): فوق وصلة انقصت، أو تحت تقسيم الشاشة
    // بينزل أول بمكان فاضي بعيد آخر السيكونس (عشان صوته ما يمسح صوت الكاميرا)، منشيل صوته، وبعدها بيتحرك لمكانه
    var parkT = Number(end) + 120;
    function wideOn(o, scale, xy) {
      var it = vids[o.v && o.v < vids.length ? o.v : 0], got = null, sq = app.project.activeSequence, len = Number(o.len);
      try {
        try { it.clearInPoint(4); it.clearOutPoint(4); } catch (e0) {}
        it.setOutPoint(_sdTk(Number(o.a) + len, srcTpf), 4); it.setInPoint(_sdTk(o.a, srcTpf), 4); it.setOutPoint(_sdTk(Number(o.a) + len, srcTpf), 4);
        var pt = _sdTk(parkT, seqTpf); parkT += len + 20;
        tint(it, 0);
        sq.videoTracks[1].overwriteClip(it, pt); got = _sdAt(sq.videoTracks[1], pt.seconds);
        for (var ta = 0; ta < sq.audioTracks.numTracks; ta++) for (var ca = sq.audioTracks[ta].clips.numItems - 1; ca >= 0; ca--) { var ac = sq.audioTracks[ta].clips[ca]; if (ac.start.seconds > end + 100) ac.remove(false, false); }
        if (got) {
          var m = _sdMotion(got); _sdParam(m, ['Scale', 'الحجم', 'المقياس'], 1).setValue(scale, true); _sdParam(m, ['Position', 'الموضع'], 0).setValue(xy, true);
          var mv = new Time(); mv.ticks = String(Number(_sdTk(o.at, seqTpf).ticks) - Number(got.start.ticks)); got.move(mv);
          got = _sdAt(app.project.activeSequence.videoTracks[1], Number(o.at));
        }
      } catch (e1) { log.push('لقطة الاستوديو: ' + e1); }
      try { it.clearInPoint(4); it.clearOutPoint(4); } catch (e2) {}
      return got;
    }
    var cov = 0;
    for (var cv = 0; cv < (spec.cover || []).length; cv++) if (wideOn(spec.cover[cv], Number(spec.scale), [spec.cover[cv].pos, 0.5])) cov++;
    // تقسيم الشاشة: على لقطة للضيف (فوق المتحدّث مصغّر، وتحت الاستوديو). ما في لقطة واسعة = الموقرت آخر السيكونس
    var spl = 0, hasSp = !!(tplItems['AJ - Split Screen'] || MGF['AJ - Split Screen']);
    if (hasSp && spec.split) {
      var SP = spec.split, spE = Number(SP.at) + Number(SP.len);
      // أول ٠.٦ث من الموقرت (دخول الكروت) بتبيّن سواد حوالين الفيديو المصغّر: منبلّش بعدها
      var sc0 = place('AJ - Split Screen', hlTrackA, SP.at, spE, 0.6);
      if (sc0) {
        spl = 'in';
        // لقطة الاستوديو أعلى من كرتها: منقص من فوقها عشان ما تغطي على المتحدّث
        var sw0 = wideOn(SP, 80.808, [0.3545, 0.65195]), crp = sw0 && _sdParam(_sdMotion(sw0), ['Crop Top'], null);
        try { crp && crp.setValue(17.7, true); } catch (ecr) {}
        try {
          app.enableQE();
          var qsq = qe.project.getActiveSequence(), qv = qsq.getVideoTrackAt(0), tfx = qe.project.getVideoEffectByName('Transform'), done = false;
          for (var qz = 0; qz < qv.numItems; qz++) { var qit = qv.getItemAt(qz); if (String(qit.type) === 'Clip' && Math.abs(qit.start.secs - Number(SP.at)) < 0.03) { qit.addVideoEffect(tfx); break; } }
          var vcl = _sdAt(seq.videoTracks[0], Number(SP.at));
          for (var kz = 0; vcl && kz < vcl.components.numItems; kz++) if (/^AE\.ADBE Geometry2?$/.test(String(vcl.components[kz].matchName))) {
            // في نسختين من Transform (الجديدة Scale وحدة، والقديمة عرض وارتفاع)
            var G2 = vcl.components[kz]; G2.properties[1].setValue([0.51354, 0.30463], true); try { G2.properties[2].setValue(true, true); } catch (eu) {}
            G2.properties[3].setValue(50, true); if (/Geometry$/.test(String(G2.matchName))) G2.properties[4].setValue(50, true); done = true; break;
          }
          done || log.push('تقسيم الشاشة: تعذّر تصغير المتحدّث، صغّره يدويًا');
        } catch (esp) { log.push('تقسيم الشاشة: ' + esp); }
      }
    } else if (hasSp) place('AJ - Split Screen', hlTrackA, end, end + 10) && (spl = 'end');
    untint();
    try { seq.setInPoint(0); seq.setOutPoint(end); } catch (eio) {}
    for (var fd = 0; fd < (spec.fades || []).length; fd++) audFade(0, Number(spec.fades[fd].at), spec.fades[fd].i, spec.fades[fd].o) && fadeN++;
    if (musTk >= 0) musOk = audFade(musTk, 0, musU.fin, musU.end - musU.hold);
    return _sbJson({ ok: true, seqId: seqId, name: String(seq.name), removed: removed, placed: placed, keys: keyN, audio: audN, flash: fl, groups: groups.length, gaps: gapN, lb: trN, cover: cov, mg: mgN, mgLib: mgLib, blue: blueN, split: spl, fades: fadeN, music: musOk, names: nameN, lab: labN, hooks: hkN, fpsFix: fpsFix, log: log });
  } catch (e) { return _sbJson({ ok: false, error: String(e) + ' @' + (e.line || ''), log: log }); }
}

// ---- مساعدات التاب
// سيكونس اسمها «نقاش الساعة» مش دايمًا القالب: ممكن شغل قديم أو سيكونس فاضية بنفس الاسم. السؤال وتقسيم الشاشة
// والموسيقى موجودين بس جوّا سيكونس القالب، فمنتأكد إنهم فيها ومربوطين بملفاتهم
function sbd_tpls() {
  var out = [];
  try {
    for (var i = 0; i < app.project.sequences.numSequences; i++) {
      var s = app.project.sequences[i], nm = String(s.name);
      if (!/نقاش/.test(nm) || nm.length > 40) continue;
      var r = { id: String(s.sequenceID), name: nm, q: false, split: false, music: false, media: 0 }, seen = {}, a, b, c, n, off, mp;
      for (a = 0; a < s.videoTracks.numTracks; a++) for (b = 0; b < s.videoTracks[a].clips.numItems; b++) {
        c = s.videoTracks[a].clips[b]; n = String(c.name); off = false; try { off = !!c.projectItem.isOffline(); } catch (e0) {}
        if (n === 'AJ - Question' && !off) r.q = true;
        if (/split\s*screen|تقسيم\s*الشاشة/i.test(n) && !off) r.split = true;
        if (a === 0) { mp = n; try { mp = String(c.projectItem.getMediaPath()); } catch (e1) {} if (!seen['_' + mp]) { seen['_' + mp] = 1; r.media++; } }
      }
      for (a = 0; a < s.audioTracks.numTracks; a++) for (b = 0; b < s.audioTracks[a].clips.numItems; b++) {
        c = s.audioTracks[a].clips[b]; n = String(c.name); off = false; try { off = !!c.projectItem.isOffline(); } catch (e2) {}
        if (!off && /\.(mp4|wav|mp3|aif+)$/i.test(n) && !/camera|shutter/i.test(n) && c.start.seconds < 0.05 && c.end.seconds > 5) { r.music = true; try { r.mus = String(c.projectItem.getMediaPath()); } catch (e3) {} }
      }
      r.ok = r.q && r.split && r.music && r.media < 2;
      out.push(r);
    }
  } catch (e) { return _sbJson({ ok: false, error: String(e), list: out }); }
  return _sbJson({ ok: true, list: out });
}
function sbd_projDir() { try { return _sbJson({ ok: true, dir: String(new File(app.project.path).parent.fsName), seqs: (function () { var a = []; for (var i = 0; i < app.project.sequences.numSequences; i++) a.push(String(app.project.sequences[i].name)); return a; })() }); } catch (e) { return _sbJson({ ok: false, error: String(e) }); } }
// كشف القطعات تبع بريمير (Scene Edit Detection) على سيكونس مؤقتة
function sbd_sceneStart(fp) {
  var made = null, orig = '';
  try {
    var f = new File(fp), it = _sdByPath(app.project.rootItem, f.fsName);
    if (!it) { var bin = _sbRootBin('نقاش الساعة', true) || app.project.rootItem; app.project.importFiles([f.fsName], true, bin, false); it = _sdByPath(app.project.rootItem, f.fsName); }
    if (!it) return _sbJson({ ok: false, error: 'تعذّر استيراد الفيديو.' });
    try { it.clearInPoint(); it.clearOutPoint(); } catch (e0) {}
    orig = app.project.activeSequence ? String(app.project.activeSequence.sequenceID) : '';
    for (var i = app.project.sequences.numSequences - 1; i >= 0; i--) if (String(app.project.sequences[i].name) === 'sb_scene_tmp') app.project.deleteSequence(app.project.sequences[i]);
    var before = {}; for (i = 0; i < app.project.sequences.numSequences; i++) before[String(app.project.sequences[i].sequenceID)] = 1;
    app.project.createNewSequenceFromClips('sb_scene_tmp', [it]);
    for (i = 0; i < app.project.sequences.numSequences; i++) if (!before[String(app.project.sequences[i].sequenceID)]) made = app.project.sequences[i];
    if (!made) return _sbJson({ ok: false, error: 'تعذّر إنشاء السيكونس المؤقت.' });
    app.project.openSequence(made.sequenceID);
    var sq = app.project.activeSequence; sq.videoTracks[0].clips[0].setSelected(true, true);
    var r = sq.performSceneEditDetectionOnSelection('ApplyCuts', false, 'MediumSensitivity');
    // فريمات الفيديو حسب بريمير (OpenCV أحيانًا بيقول 24 لفيديو 23.976، فبتنزاح القطعات فريم بكل كم ثانية)
    var vfps = 0; try { vfps = Number(it.getFootageInterpretation().frameRate) || 0; } catch (efr) {}
    // r فاضي = انلغى (Cancel) أو فشل: منرجّع ok مع detected:false، والتاب بيكمل بكشف القطعات تبعه
    return _sbJson({ ok: true, detected: !!r, id: String(made.sequenceID), orig: orig, fps: vfps });
  } catch (e) {
    // فشل بالنص: المؤقتة بتنحذف وسيكونس الموظف بيرجع مفتوح
    try { if (made) app.project.deleteSequence(made); } catch (e1) {}
    try { if (orig) app.project.openSequence(orig); } catch (e2) {}
    return _sbJson({ ok: false, error: String(e) }); }
}
function sbd_sceneRead(id) {
  var s = _sdSeqById(id); if (!s) return _sbJson({ ok: false, error: 'السيكونس المؤقتة راحت' });
  var tr = s.videoTracks[0], a = [];
  for (var i = 0; i < tr.clips.numItems; i++) a.push(tr.clips[i].inPoint.seconds);
  if (tr.clips.numItems) a.push(tr.clips[tr.clips.numItems - 1].outPoint.seconds);
  return _sbJson({ ok: true, cuts: a });
}
function sbd_sceneEnd(arg) {
  var id = String(arg).split('|')[0], orig = String(arg).split('|')[1] || '';
  try { var s = _sdSeqById(id); if (s) app.project.deleteSequence(s); if (orig) app.project.openSequence(orig); return _sbJson({ ok: true }); } catch (e) { return _sbJson({ ok: false, error: String(e) }); }
}
// قالب «نقاش الساعة» مع الأداة: لما المشروع المفتوح ما فيه سيكونس القالب، منستورد بروجكت القالب (اللي نزل على الجهاز)
// لبن «نقاش الساعة - القالب»، ومنربط ملفاته (الموقرتات والموسيقى والصور) بنسخها بفولدر القالب على الجهاز.
// arg = "مسار .prproj|فولدر الملفات"
function sbd_importTpl(arg) {
  try {
    var parts = String(arg).split('|'), prj = new File(parts[0]), dir = new Folder(parts[1] || prj.parent.fsName);
    if (!prj.exists) return _sbJson({ ok: false, error: 'ملف القالب غير موجود: ' + parts[0] });
    var before = {}, i;
    for (i = 0; i < app.project.sequences.numSequences; i++) before[String(app.project.sequences[i].sequenceID)] = 1;
    var bin = _sbRootBin('نقاش الساعة - القالب', true) || app.project.rootItem;
    app.project.importFiles([prj.fsName], true, bin, false);
    var made = [];
    for (i = 0; i < app.project.sequences.numSequences; i++) if (!before[String(app.project.sequences[i].sequenceID)]) made.push(String(app.project.sequences[i].name));
    if (!made.length) return _sbJson({ ok: false, error: 'لم يقبل بريمير ' + app.version + ' ملف القالب. حدّث الأداة، وإن تكرّر فأرسل هذه الرسالة.' });
    // فهرس ملفات فولدر القالب بالاسم
    var idx = {};
    (function walk(f, d) { if (d > 5) return; var a = f.getFiles(); for (var k = 0; k < a.length; k++) { if (a[k] instanceof Folder) walk(a[k], d + 1); else idx[String(decodeURI(a[k].name)).toLowerCase()] = a[k].fsName; } })(dir, 0);
    var relinked = 0, missing = [];
    (function fix(b) {
      for (var j = 0; j < b.children.numItems; j++) {
        var it = b.children[j];
        if (it.type === ProjectItemType.BIN) { fix(it); continue; }
        var mp = ''; try { mp = String(it.getMediaPath()); } catch (e0) {}
        if (!mp || new File(mp).exists) continue;
        var nm = mp.replace(/^.*[\/\\]/, '').toLowerCase(), np = idx[nm];
        if (np) { try { if (!it.canChangeMediaPath || it.canChangeMediaPath()) { it.changeMediaPath(np, true); relinked++; continue; } } catch (e1) {} }
        missing.length < 12 && missing.push(nm);
      }
    })(bin);
    return _sbJson({ ok: true, seqs: made, relinked: relinked, missing: missing });
  } catch (e) { return _sbJson({ ok: false, error: String(e) }); }
}

// نسخة «الآن» من السيكونس المفتوح: نسخة باسم «الآن»، شعار AJA Now، واسم الضيف والسؤال بالأحمر
// (حتى نهاية السؤال المعكوسة اللي بالنست: منعمل نسخة من النست بالأحمر ومنحطها مكانها، عشان الرئيسية تضل زرقا)
// arg = {red: {'AJ - Name': رقم, 'AJ - Question': رقم}, logo: رقم}
function _sdMgMenu(ti, re, idx) {
  var m = null; try { m = ti.getMGTComponent(); } catch (e) {}
  if (!m) return false;
  for (var k = 0; k < m.properties.numItems; k++) {
    var p = m.properties[k], dn = '', raw = '';
    try { dn = String(p.displayName); raw = String(p.getValue()); } catch (e1) { continue; }
    if (re.test(dn) && /^-?\d+$/.test(raw)) { try { p.setValue(Number(idx), true); return true; } catch (e2) { return false; } }
  }
  return false;
}
function _sdSeqOfItem(pi) {
  if (!pi) return null;
  for (var i = 0; i < app.project.sequences.numSequences; i++) { var s = app.project.sequences[i]; try { if (String(s.projectItem.nodeId) === String(pi.nodeId)) return s; } catch (e) {} }
  return null;
}
function _sdCloneSeq(src, name) {
  var before = {}, i;
  for (i = 0; i < app.project.sequences.numSequences; i++) before[String(app.project.sequences[i].sequenceID)] = 1;
  src.clone();
  for (i = 0; i < app.project.sequences.numSequences; i++) if (!before[String(app.project.sequences[i].sequenceID)]) { var m = app.project.sequences[i]; try { m.name = name; } catch (e) {} return m; }
  return null;
}
function _sdRedAll(seq, RED, log) {
  var n = 0, colRe = /^\s*اللون|colou?r/i;
  for (var t = 0; t < seq.videoTracks.numTracks; t++) {
    var tr = seq.videoTracks[t];
    for (var c = 0; c < tr.clips.numItems; c++) {
      var cl = tr.clips[c], nm = String(cl.name);
      if (RED.hasOwnProperty(nm)) { if (_sdMgMenu(cl, colRe, RED[nm])) n++; else if (log.length < 20) log.push('تعذّر تغيير لون «' + nm + '»'); }
    }
  }
  return n;
}
function sbd_toNow(argJson) {
  var log = [];
  try {
    var A = typeof argJson === 'string' ? eval('(' + argJson + ')') : argJson, RED = A.red || {};
    var src = app.project.activeSequence;
    if (!src) return _sbJson({ ok: false, error: 'افتح السيكونس المطلوب تحويله لنسخة «الآن» أولًا.' });
    var nm0 = String(src.name), nm = /الرئيسية/.test(nm0) ? nm0.replace(/الرئيسية/, 'الآن') : nm0 + ' - الآن';
    var seq = _sdCloneSeq(src, nm);
    if (!seq) return _sbJson({ ok: false, error: 'تعذّر إنشاء نسخة من السيكونس.' });
    var seqId = String(seq.sequenceID);
    app.project.openSequence(seqId);
    seq = app.project.activeSequence;
    if (String(seq.sequenceID) !== seqId) return _sbJson({ ok: false, error: 'تعذّر فتح النسخة الجديدة.' });
    var seqTpf = 0; try { seqTpf = Number(seq.timebase) || 0; } catch (etb) {}
    var red = _sdRedAll(seq, RED, log), logo = 0, nests = 0;
    // الشعار: قائمة «Menu Control» جوّا موقرت Logo AJA
    for (var t = 0; t < seq.videoTracks.numTracks; t++) {
      var tr = seq.videoTracks[t];
      for (var c = 0; c < tr.clips.numItems; c++) if (String(tr.clips[c].name) === 'Logo AJA' && _sdMgMenu(tr.clips[c], /menu\s*control|قائمة|شعار/i, Number(A.logo))) logo++;
    }
    // نهاية السؤال المعكوسة (نست): نسخة حمرا من النست مكانها
    var todo = [];
    for (t = 0; t < seq.videoTracks.numTracks; t++) {
      var tr2 = seq.videoTracks[t];
      for (c = 0; c < tr2.clips.numItems; c++) {
        var cl = tr2.clips[c], pi = null, isSeq = false;
        try { pi = cl.projectItem; isSeq = !!(pi && pi.isSequence()); } catch (e1) {}
        if (isSeq && /نهاية السؤال/.test(String(pi.name)) && !/الآن/.test(String(pi.name))) todo.push({ t: t, a: cl.start.seconds, b: cl.end.seconds, pi: pi });
      }
    }
    for (var k = 0; k < todo.length; k++) {
      var T = todo[k], ns = _sdSeqOfItem(T.pi);
      if (!ns) { log.push('لم يُعثر على سيكونس نهاية السؤال'); continue; }
      var nc = _sdCloneSeq(ns, String(ns.name) + ' - الآن');
      if (!nc) { log.push('تعذّر إنشاء نسخة من نهاية السؤال'); continue; }
      _sdRedAll(nc, RED, log);
      app.project.openSequence(seqId); seq = app.project.activeSequence;
      try { seq.videoTracks[T.t].overwriteClip(nc.projectItem, _sdTk(T.a, seqTpf)); } catch (e3) { log.push('نهاية السؤال: ' + e3); continue; }
      // القديم انكتب فوقه. إذا كان أطول من الجديد بيضل منه ذيل، منشيله
      for (var rz = seq.videoTracks[T.t].clips.numItems - 1; rz >= 0; rz--) { var rc = seq.videoTracks[T.t].clips[rz]; try { if (rc.start.seconds > T.a + 0.03 && rc.start.seconds < T.b - 0.001 && rc.projectItem && String(rc.projectItem.nodeId) === String(T.pi.nodeId)) rc.remove(false, false); } catch (e2) {} }
      var put = _sdAt(seq.videoTracks[T.t], T.a); if (put) { try { put.end = _sdTk(T.b, seqTpf); } catch (e4) {} }
      if (_sdReverseAt(T.t, T.a, log)) nests++; else log.push('تعذّر عكس نهاية السؤال في نسخة «الآن»');
    }
    app.project.openSequence(seqId);
    return _sbJson({ ok: true, name: String(app.project.activeSequence.name), red: red, logo: logo, nest: nests, log: log });
  } catch (e) { return _sbJson({ ok: false, error: String(e) + ' @' + (e.line || ''), log: log }); }
}
