// «تتبّع» — قراءة الكليب، حركته، ووضع الناتج فوقه. بيعتمد على دوال net.jsx (بتتحمّل قبله)
function _tkVideo(ti) {
  var p = ''; try { p = _snPathOf(ti).path; } catch (e) {}
  return /\.(mp4|mov|m4v|mkv|webm|mxf|avi|mts|m2ts|ts)$/i.test(p) ? p : '';
}
// الكليب: اللي تحت رأس التشغيل (المحدّد أول)، وإذا ما في شي تحته فالمحدّد. ومنتجاهل اللي إحنا عملناه (اسمه بيبلّش بـ SB-TRK)
// ما في إشي محدّد؟ النص (الموقرت) اللي تحت رأس التشغيل، الأعلى
function _tkOver(seq) {
  var p = seq.getPlayerPosition().seconds, t, c, x; for (t = seq.videoTracks.numTracks - 1; t >= 0; t--) { if (seq.videoTracks[t].isMuted()) continue; for (c = 0; c < seq.videoTracks[t].clips.numItems; c++) { x = seq.videoTracks[t].clips[c]; if (x.start.seconds <= p + 0.001 && x.end.seconds > p + 0.001 && !/SB-TRK|logo|source|شعار|الجزيرة/i.test(String(x.name))) { try { if (x.isMGT()) return x; } catch (e) {} } } }
  return null;
}
function _tkElem(x) {
  if (!x) return null; try { var m = _snMotion(x), ph = app.project.activeSequence.getPlayerPosition().seconds, tt = x.inPoint.seconds + Math.max(0, Math.min(x.end.seconds - 0.02, ph) - x.start.seconds), g = function (n, i) { var q = _snParam(m, n, i); try { if (q.isTimeVarying()) return q.getValueAtTime(_snTime(tt)); } catch (e0) {} return q.getValue(); }, p = g(['Position', 'الموضع'], 0);
    return { name: String(x.name), nodeId: String(x.nodeId), track: -1, start: x.start.seconds, end: x.end.seconds, startAbs: x.start.seconds, inPoint: x.inPoint.seconds, pos: [Number(p[0]), Number(p[1])], scale: Number(g(['Scale', 'الحجم'], 1)), rot: Number(g(['Rotation', 'الدوران'], 4)) }; } catch (e) { return null; }
}
// العنصر المحدّد هلقيت (نص، صورة، موقرت) — مش فيديو
function tk_elem() {
  try { var seq = app.project.activeSequence, t, c, x, el = null; for (t = 0; t < seq.videoTracks.numTracks; t++) for (c = 0; c < seq.videoTracks[t].clips.numItems; c++) { x = seq.videoTracks[t].clips[c]; if (x.isSelected() && !_tkVideo(x) && !/SB-TRK/.test(String(x.name))) el = x; }
    return _snJson({ ok: true, elem: _tkElem(el || _tkOver(seq)) }); } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
// صورة شفافة للعنصر لحاله (كل التراكات التانية بتنكتم لحظة وبترجع متل ما كانت)
function tk_sprite(spec) {
  var seq = app.project.activeSequence, was = [], t, ph = null, r = null;
  try {
    var x = _snFind(seq, spec.ref); if (!x) return _snJson({ ok: false, error: 'لم يُعثر على العنصر.' }); var T = _tkTrackOf(seq, x); app.enableQE(); ph = seq.getPlayerPosition();
    if (spec.mid) seq.setPlayerPosition(String(Math.round((x.start.seconds + (x.end.seconds - x.start.seconds) * 0.5) * 254016000000)));
    for (t = 0; t < seq.videoTracks.numTracks; t++) { was.push(seq.videoTracks[t].isMuted()); seq.videoTracks[t].setMute(t === T ? 0 : 1); }
    var e = _tkElem(x); sbn_seqFrame({ path: spec.path }); r = _snJson({ ok: true, pos: e.pos, scale: e.scale, rot: e.rot });
  } catch (e) { r = _snJson({ ok: false, error: String(e) }); }
  for (t = 0; t < was.length; t++) try { seq.videoTracks[t].setMute(was[t] ? 1 : 0); } catch (e1) {}
  try { if (ph) seq.setPlayerPosition(ph.ticks); } catch (e2) {}
  return r;
}
// ماسك بريمير وحركته بينكتبوا بملف المشروع وقت الحفظ
function tk_save() {
  try { var p = String(app.project.path || ''); if (!p) return _snJson({ ok: false, error: 'احفظ المشروع أولًا.' }); app.project.save(); return _snJson({ ok: true, path: p }); } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
function tk_read() {
  try {
    var seq = app.project.activeSequence, t, c, tr, x, hit = null, own = null, sel = null, el = null;
    if (!seq) return _snJson({ ok: false, error: 'افتح سيكونس أولًا.' });
    var ph = seq.getPlayerPosition().seconds;
    for (t = 0; t < seq.videoTracks.numTracks; t++) { tr = seq.videoTracks[t]; for (c = 0; c < tr.clips.numItems; c++) { x = tr.clips[c]; var on = false; try { on = x.isSelected(); } catch (e0) {}
      if (!on || x.end.seconds - x.start.seconds < 0.05) continue; if (/SB-TRK/.test(String(x.name))) own = x; else if (!_tkVideo(x)) el = x; else { sel = x; if (x.start.seconds <= ph + 0.001 && x.end.seconds > ph + 0.001) hit = x; } } }
    if (own) { hit = null; if (ph < own.start.seconds || ph >= own.end.seconds) { ph = own.start.seconds + 0.02; seq.setPlayerPosition(String(Math.round(ph * 254016000000))); } }
    if (!hit) for (t = seq.videoTracks.numTracks - 1; t >= 0 && !hit; t--) { tr = seq.videoTracks[t]; for (c = 0; c < tr.clips.numItems; c++) { x = tr.clips[c]; if (x.start.seconds <= ph + 0.001 && x.end.seconds > ph + 0.001 && !/SB-TRK/.test(String(x.name)) && _tkVideo(x)) { var dis = false; try { dis = x.disabled; } catch (e1) {} if (!dis) { hit = x; break; } } } }
    if (!hit && !own) hit = sel;
    // في إضافة من الأداة فوق رأس التشغيل؟ منفتحها للتعديل بدل ما نعمل وحدة تانية فوقها
    if (!own && hit) for (t = seq.videoTracks.numTracks - 1; t >= 0 && !own; t--) for (c = 0; c < seq.videoTracks[t].clips.numItems; c++) { x = seq.videoTracks[t].clips[c]; if (/SB-TRK/.test(String(x.name)) && x.start.seconds <= ph + 0.001 && x.end.seconds > ph + 0.001 && x.start.seconds >= hit.start.seconds - 0.05 && x.end.seconds <= hit.end.seconds + 0.05) { own = x; break; } }
    if (!hit) return _snJson({ ok: false, error: 'ضع رأس التشغيل فوق الفيديو الذي تريد تتبّعه، ثم أعد المحاولة.' });
    for (t = 0; t < seq.videoTracks.numTracks; t++) { tr = seq.videoTracks[t]; for (c = 0; c < tr.clips.numItems; c++) { try { if (tr.clips[c].isSelected()) tr.clips[c].setSelected(false, false); } catch (e2) {} } }
    hit.setSelected(true, true);
    if (ph < hit.start.seconds || ph >= hit.end.seconds) seq.setPlayerPosition(String(Math.round((hit.start.seconds + 0.02) * 254016000000)));
    var r = sbn_clipInfo({}).replace(/^\{/, '{"elem":' + _snJson(_tkElem(el || _tkOver(seq))) + ','), m = own ? /SB-TRK ([a-z0-9]+)/.exec(String(own.name)) : null; if (!m) return r;
    var ids = []; for (t = 0; t < seq.videoTracks.numTracks; t++) { tr = seq.videoTracks[t]; for (c = 0; c < tr.clips.numItems; c++) if (String(tr.clips[c].name).indexOf('SB-TRK ' + m[1] + ' ') === 0 && Math.abs(tr.clips[c].start.seconds - own.start.seconds) < 0.021) ids.push(String(tr.clips[c].nodeId)); }
    return r.replace(/^\{/, '{"own":"' + m[1] + '","ownIds":' + _snJson(ids) + ',');
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
// مكان الكليب وحجمه ودورانه بكل وقت (أوقات المصدر)
function tk_xf(spec) {
  try {
    var seq = app.project.activeSequence; if (!seq || String(seq.sequenceID) !== String(spec.seqId)) return _snJson({ ok: false, error: 'السيكونس المفتوح تغيّر. ارجع إليه ثم أعد المحاولة.' });
    var ti = _snFind(seq, spec.ref); if (!ti) return _snJson({ ok: false, error: 'لم يُعثر على الكليب.' });
    var mo = _snMotion(ti), P = [_snParam(mo, ['Position', 'الموضع'], 0), _snParam(mo, ['Scale', 'الحجم'], 1), _snParam(mo, ['Rotation', 'الدوران'], 4), _snParam(mo, ['Anchor Point', 'نقطة الارتكاز'], 5)], o = [], i, j, any = false, V = [], TV = [];
    for (j = 0; j < 4; j++) { V[j] = P[j].getValue(); TV[j] = false; try { TV[j] = P[j].isTimeVarying(); } catch (e0) {} if (TV[j]) any = true; }
    for (i = 0; i < (any ? spec.times.length : 1); i++) { var r = []; for (j = 0; j < 4; j++) { var v = V[j]; if (TV[j]) try { v = P[j].getValueAtTime(_snTime(spec.times[i])); } catch (e1) {} if (j === 0 || j === 3) r.push(Number(v[0]), Number(v[1])); else r.push(Number(v)); } o.push(r); }
    return _snJson({ ok: true, keyed: any, xf: o });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
function _tkBin() {
  var r = app.project.rootItem, i; for (i = 0; i < r.children.numItems; i++) if (r.children[i].type === 2 && String(r.children[i].name) === 'SB-تتبّع') return r.children[i];
  return r.createBin('SB-تتبّع');
}
function _tkFree(seq, t, a, b) {
  if (t >= seq.videoTracks.numTracks) return false; var tr = seq.videoTracks[t], i; try { if (tr.isLocked()) return false; } catch (e) {}
  for (i = 0; i < tr.clips.numItems; i++) if (tr.clips[i].start.seconds < b - 0.001 && tr.clips[i].end.seconds > a + 0.001) return false; return true;
}
function _tkAt(tr, s) { for (var i = 0; i < tr.clips.numItems; i++) if (Math.abs(tr.clips[i].start.seconds - s) < 0.021 && tr.clips[i].end.seconds - tr.clips[i].start.seconds > 0.001) return tr.clips[i]; return null; }
function _tkKeys(prm, K, conv, off) {
  if (!prm || !K || !K.length) return; var i;
  if (K.length === 1) { try { prm.setTimeVarying(false); } catch (e0) {} prm.setValue(conv(K[0]), true); return; }
  prm.setTimeVarying(true); for (i = 0; i < K.length; i++) { var t = _snTime(K[i][0] + off); prm.addKey(t); prm.setValueAtKey(t, conv(K[i]), i === K.length - 1); }
}
// flat: مسطّح على الأرض (الارتفاع أقل من العرض)
function _tkScale(mo, l, off) {
  var s = _snParam(mo, ['Scale', 'الحجم'], 1);
  if (l.flat) { try { mo.properties[3].setValue(false, true); _tkKeys(mo.properties[2], l.scale, function (k) { return k[1]; }, off); } catch (e) {} }
  _tkKeys(s, l.scale, function (k) { return k[1] * (l.flat || 1); }, off);
}
function _tkImport(path) {
  var root = _tkBin(), before = {}, i, n; for (i = 0; i < root.children.numItems; i++) before[root.children[i].nodeId] = 1;
  app.project.importFiles([path], true, root, false);
  for (i = 0; i < root.children.numItems; i++) if (!before[root.children[i].nodeId]) return root.children[i];
  n = new File(path); for (i = 0; i < root.children.numItems; i++) { var m = ''; try { m = new File(root.children[i].getMediaPath()).fsName; } catch (e) {} if (m === n.fsName) return root.children[i]; }
  return null;
}
// نفس حركة الفيديو بالزبط (مكان، حجم، دوران، ارتكاز، قصّ) حتى لو عليها كيفريمات
function _tkCopyMotion(ti, clip, k, speed, a, b, seq) {
  var sm = _snMotion(ti), mo = _snMotion(clip), d = clip.inPoint.seconds - (ti.inPoint.seconds + (a - ti.start.seconds) * speed), q;
  for (q = 0; q < sm.properties.numItems && q < mo.properties.numItems; q++) {
    var A = sm.properties[q], B = mo.properties[q], kf = null, z = /^(Scale|Scale Width|الحجم)$/.test(String(A.displayName)) ? 1 / k : 1; if (!String(A.displayName)) continue;
    try { if (A.isTimeVarying()) kf = A.getKeys(); } catch (e3) {}
    try {
      if (kf && kf.length) { B.setTimeVarying(true); var st = 1 / _snFps(seq), T; for (T = a; T < b + st; T += st) { var ts = ti.inPoint.seconds + (T - ti.start.seconds) * speed, vv = A.getValueAtTime(_snTime(ts)); B.addKey(_snTime(ts + d)); B.setValueAtKey(_snTime(ts + d), typeof vv === 'number' ? vv * z : vv, false); } }
      else { var v = A.getValue(); B.setValue(typeof v === 'number' ? v * z : v, true); }
    } catch (e4) {}
  }
}
function _tkLayer(seq, T1, l, ti, done) { // T1: التراك — بيرجّع نص الخطأ أو فاضي
      var tr = seq.videoTracks[T1], clip = null, off = 0, c;
      if (l.kind === 'mogrt') {
        var tk1 = String(Math.round(l.start * 254016000000));
        try { if (typeof _sbImportMg === 'function') _sbImportMg(seq, l.path, tk1, T1); else seq.importMGT(l.path, tk1, T1, 0); } catch (eMg) { return 'تعذّر وضع القالب على التايم لاين: ' + eMg; }
        clip = _tkAt(tr, l.start);
        if (!clip) return 'تعذّر وضع القالب على التايم لاين.';
        clip.end = _snTime(l.end); off = clip.inPoint.seconds;
      } else {
        var it = l.item || _tkImport(l.path); if (!it) return 'تعذّر استيراد الملف الناتج.';
        var a = Number(l['in']) || 0, b = a + (l.end - l.start) * (l.speed || 1); it.setInPoint(a, 4); it.setOutPoint(b, 4);
        tr.overwriteClip(it, _snTime(l.start)); clip = _tkAt(tr, l.start); if (!clip) return 'تعذّر وضع الملف على التايم لاين.';
        if (l.speed && Math.abs(l.speed - 1) > 0.001) { var qi = _snQeItem(seq, T1, clip); qi.setSpeed(l.speed, '', false, false, false); clip = _tkAt(tr, l.start); }
        try { it.clearInPoint(); it.clearOutPoint(); } catch (eC) {}
        try { if (clip.end.seconds > l.end + 0.001) clip.end = _snTime(l.end); } catch (eE) {}
        off = clip.inPoint.seconds;
      }
      try { clip.name = l.name; } catch (eN) {}
      var mo = _snMotion(clip), p = _snParam(mo, ['Position', 'الموضع'], 0);
      if (l.motionOf) {
        _tkCopyMotion(ti, clip, l.k || 1, l.speed || 1, l.start, l.end, seq);
      }
      _tkKeys(p, l.pos, function (k) { return [k[1], k[2]]; }, off); _tkScale(mo, l, off);
      var op = null; for (c = 0; c < clip.components.numItems; c++) if (/Opacity|العتامة|الشفافية/.test(String(clip.components[c].displayName)) || String(clip.components[c].matchName) === 'AE.ADBE Opacity') { op = clip.components[c]; break; }
      if (op) { _tkKeys(op.properties[0], l.opacity, function (k) { return k[1]; }, off); if (l.blend) { try { op.properties[1].setValue(l.blend[0], true); op.properties[2].setValue(l.blend[1], true); } catch (e5) {} } }
      done.push({ track: T1, nodeId: String(clip.nodeId), start: clip.start.seconds, end: clip.end.seconds, inp: clip.inPoint.seconds });
      return '';
}
// layers من تحت لفوق: {kind:'mogrt'|'file', path, start, end, in, pos:[[t,x,y]], scale:[[t,v]], opacity:[[t,v]], blend, motionOf(نسخ حركة الفيديو), k, name}
// كل الأوقات بالثواني على السيكونس، والمفاتيح بوقت من بداية القطعة
function tk_place(spec) {
  try {
    var seq = app.project.activeSequence; if (!seq || String(seq.sequenceID) !== String(spec.seqId)) return _snJson({ ok: false, error: 'السيكونس المفتوح تغيّر. ارجع إليه ثم أعد المحاولة.' });
    var ti = _snFind(seq, spec.ref); if (!ti) return _snJson({ ok: false, error: 'لم يُعثر على الكليب.' });
    var L = spec.layers, n = L.length, trk = -1, t, c, i, ph = seq.getPlayerPosition(), done = [];
    for (t = 0; t < seq.videoTracks.numTracks && trk < 0; t++) for (c = 0; c < seq.videoTracks[t].clips.numItems; c++) if (String(seq.videoTracks[t].clips[c].nodeId) === String(ti.nodeId)) { trk = t; break; }
    if (trk < 0) trk = spec.ref.track;
    if (spec.above) { var ab = _snFind(seq, spec.above); if (ab) trk = Math.max(trk, _tkTrackOf(seq, ab)); } // فوق عنصر المستخدم
    var free = true; for (i = 0; i < n; i++) if (!_tkFree(seq, trk + 1 + i, L[i].start, L[i].kind === 'mogrt' ? Math.max(L[i].end, L[i].start + 30) : L[i].end)) free = false;
    if (!free) { app.enableQE(); var n0 = seq.videoTracks.numTracks; qe.project.getActiveSequence().addTracks(n, trk + 1, 0); seq = app.project.activeSequence; if (seq.videoTracks.numTracks !== n0 + n) return _snJson({ ok: false, error: 'تعذّرت إضافة تراك جديد فوق الفيديو.' }); ti = _snFind(seq, spec.ref); }
    for (i = 0; i < n; i++) { var g = _tkLayer(seq, trk + 1 + i, L[i], ti, done); if (g) return _snJson({ ok: false, error: g, done: done }); }
    try { seq.setPlayerPosition(ph.ticks); } catch (e6) {}
    return _snJson({ ok: true, done: done, added: !free });
  } catch (e) { return _snJson({ ok: false, error: String(e) + (e.line ? ' @' + e.line : ''), done: done || [] }); }
}
// الشخص عليه ماسك بريمير: الكليب نفسه (مع ماسكه) بيطلع فوق، تحته الموقرت، وتحتهم نسخة عادية من نفس الفيديو.
// إذا في أصلًا نسخة من نفس الفيديو تحته (متل ما منعمل بالإيد) منستعملها وما منضيف وحدة تانية.
function tk_mask(spec) {
  try {
    var seq = app.project.activeSequence; if (!seq || String(seq.sequenceID) !== String(spec.seqId)) return _snJson({ ok: false, error: 'السيكونس المفتوح تغيّر. ارجع إليه ثم أعد المحاولة.' });
    var ti = _snFind(seq, spec.ref); if (!ti) return _snJson({ ok: false, error: 'لم يُعثر على الكليب.' });
    app.enableQE(); var L = spec.layers, n = L.length, trk = _tkTrackOf(seq, ti), a = ti.start.seconds, b = ti.end.seconds, path = _tkVideo(ti), fr = 1 / _snFps(seq), base = null, t, c, i, ph = seq.getPlayerPosition(), mv = spec.moved || null, done = [];
    for (t = trk - 1; t >= 0 && !base; t--) for (c = 0; c < seq.videoTracks[t].clips.numItems; c++) { var x = seq.videoTracks[t].clips[c]; if (x.start.seconds <= a + fr && x.end.seconds >= b - fr && _tkVideo(x) === path && Math.abs((x.inPoint.seconds - x.start.seconds) - (ti.inPoint.seconds - a)) < fr * 1.5) { base = t; break; } }
    // وين لازم يصير الماسك: فوق النسخة العادية وفوق الموقرت (أو فوق عنصر المستخدم)
    var have = base !== null, low = have ? base : trk, el = spec.above ? _snFind(seq, spec.above) : null, top = 0, far = Math.max(b, a + 30);
    if (el) { top = _tkTrackOf(seq, el); if (top <= low) return _snJson({ ok: false, error: 'ارفع العنصر إلى تراك فوق الفيديو، ثم أعد المحاولة.' }); }
    var need = Math.max(low + n + 1, top + 1), okk = true;
    if (trk >= need) { need = trk; for (t = need - n; t < need; t++) if (!_tkFree(seq, t, a, far)) okk = false; }
    else { for (t = need - n; t <= need; t++) if (t !== trk && !_tkFree(seq, t, a, t === need ? b : far)) okk = false; }
    if (!okk) {
      var n0 = seq.videoTracks.numTracks, at = Math.max(trk, top) + 1; qe.project.getActiveSequence().addTracks(n + 1, at, 0); seq = app.project.activeSequence;
      if (seq.videoTracks.numTracks !== n0 + n + 1) return _snJson({ ok: false, error: 'تعذّرت إضافة تراك جديد فوق الفيديو.' }); ti = _snFind(seq, spec.ref); trk = _tkTrackOf(seq, ti); need = at + n;
    }
    if (need !== trk) { var qi = _snQeItem(seq, trk, ti); if (!qi) return _snJson({ ok: false, error: 'تعذّر رفع الكليب.' }); qi.moveToTrack(need - trk, 0, '00:00:00:00', false); ti = _snFind(seq, spec.ref); if (_tkTrackOf(seq, ti) !== need) return _snJson({ ok: false, error: 'تعذّر رفع الكليب الذي عليه الماسك. تأكد أن التراكات فوقه غير مقفلة.' }); mv = { ref: spec.ref, by: (mv ? mv.by : 0) + need - trk }; }
    if (!have) {
      var it = ti.projectItem, sub = it.createSubClip(spec.base, _snTime(Math.max(0, ti.inPoint.seconds)), _snTime(ti.outPoint.seconds + fr), 0, 1, 0); if (!sub) return _snJson({ ok: false, error: 'تعذّر نسخ الفيديو.', done: done, moved: mv });
      try { sub.moveBin(_tkBin()); } catch (eB) {}
      seq.videoTracks[trk].overwriteClip(sub, _snTime(a)); var bc = _tkAt(seq.videoTracks[trk], a); if (!bc) return _snJson({ ok: false, error: 'تعذّر وضع نسخة الفيديو.', done: done, moved: mv });
      var sp = 1; try { sp = Math.abs(Number(ti.getSpeed())) || 1; } catch (eS) {} if (Math.abs(sp - 1) > 0.001) { _snQeItem(seq, trk, bc).setSpeed(sp, '', false, false, false); bc = _tkAt(seq.videoTracks[trk], a); }
      if (bc.end.seconds > b + 0.001) bc.end = _snTime(b); try { bc.name = spec.base; } catch (eN) {} _tkCopyMotion(ti, bc, 1, 1, a, b, seq);
      done.push({ track: trk, nodeId: String(bc.nodeId), base: true });
    }
    for (i = 0; i < n; i++) { var g = _tkLayer(seq, need - n + i, L[i], ti, done); if (g) return _snJson({ ok: false, error: g, done: done, moved: mv }); }
    try { seq.setPlayerPosition(ph.ticks); } catch (e6) {}
    return _snJson({ ok: true, done: done, moved: mv });
  } catch (e) { return _snJson({ ok: false, error: String(e) + (e.line ? ' @' + e.line : ''), done: done || [], moved: mv || null }); }
}
function _tkTrackOf(seq, ti) { for (var t = 0; t < seq.videoTracks.numTracks; t++) for (var c = 0; c < seq.videoTracks[t].clips.numItems; c++) if (String(seq.videoTracks[t].clips[c].nodeId) === String(ti.nodeId)) return t; return -1; }
// بيشيل القطع اللي إحنا حطيناها بس (الاسم لازم يكون إلنا)، وبيرجّع الكليب اللي عليه الماسك لتراكه
function tk_remove(spec) {
  try {
    var seq = app.project.activeSequence, n = 0, t, c, i, m = {}; if (!seq || String(seq.sequenceID) !== String(spec.seqId)) return _snJson({ ok: false, error: 'السيكونس المفتوح تغيّر. ارجع إليه ثم أعد المحاولة.' });
    for (i = 0; i < spec.ids.length; i++) m[spec.ids[i]] = 1;
    for (t = 0; t < seq.videoTracks.numTracks; t++) for (c = seq.videoTracks[t].clips.numItems - 1; c >= 0; c--) { var k = seq.videoTracks[t].clips[c]; if (m[String(k.nodeId)] && /SB-TRK/.test(String(k.name)) && !(spec.keepBase && /أساس/.test(String(k.name)))) { k.remove(false, false); n++; } }
    if (spec.moved && !spec.keepBase) { app.enableQE(); var ti = _snFind(seq, spec.moved.ref); if (ti) { var a = _tkTrackOf(seq, ti); if (_tkFree(seq, a - spec.moved.by, ti.start.seconds, ti.end.seconds)) _snQeItem(seq, a, ti).moveToTrack(-spec.moved.by, 0, '00:00:00:00', false); } }
    return _snJson({ ok: true, removed: n });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}

// قبل ما نحرّك كليب: منحفظ حركته كاملة (مع كيفريماته) للتراجع. ومعه أي نسخة من نفس الفيديو على نفس التوقيت (الماسك ونسخته العادية) لازم يتحركوا سوا
var _tkSnaps = $.global.__sbTkSnaps || ($.global.__sbTkSnaps = {});
function tk_snap(spec) {
  try {
    var seq = app.project.activeSequence, ti = _snFind(seq, spec.ref), t, c, x, o = [], sn = {}, own = false, fr = 1 / _snFps(seq); if (!ti) return _snJson({ ok: false, error: 'لم يُعثر على الكليب.' }); var path = _tkVideo(ti), a = ti.start.seconds, b = ti.end.seconds;
    for (t = 0; t < seq.videoTracks.numTracks; t++) for (c = 0; c < seq.videoTracks[t].clips.numItems; c++) {
      x = seq.videoTracks[t].clips[c]; var me = String(x.nodeId) === String(ti.nodeId); if (x.end.seconds <= a + fr || x.start.seconds >= b - fr) continue;
      if (/SB-TRK/.test(String(x.name)) && !me) { own = true; continue; }
      if (me || (spec.twins && path && _tkVideo(x) === path && x.start.seconds <= a + fr && x.end.seconds >= b - fr && Math.abs((x.inPoint.seconds - x.start.seconds) - (ti.inPoint.seconds - a)) < fr * 1.5)) {
        var m = _snMotion(x), q, z = []; for (q = 0; q < m.properties.numItems; q++) { var p = m.properties[q], k = null, r = { i: q }; try { if (p.isTimeVarying()) k = p.getKeys(); if (k && k.length) { r.k = []; for (var j = 0; j < k.length; j++) r.k.push([String(k[j].ticks), p.getValueAtKey(k[j])]); } else r.v = p.getValue(); z.push(r); } catch (e1) {} }
        _tkSnaps[String(seq.sequenceID) + '|' + String(x.nodeId)] = z; sn[String(x.nodeId)] = z; o.push({ nodeId: String(x.nodeId), track: t, startAbs: spec.ref.startAbs });
      }
    }
    return _snJson({ ok: true, refs: o, own: own, snaps: sn });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
function tk_back(spec) {
  try {
    var seq = app.project.activeSequence, i, q, j, miss = 0; if (!seq || String(seq.sequenceID) !== String(spec.seqId)) return _snJson({ ok: false, error: 'السيكونس المفتوح تغيّر. ارجع إليه ثم أعد المحاولة.' });
    for (i = 0; i < spec.refs.length; i++) { var x = _snFind(seq, spec.refs[i]), nk = String(spec.refs[i].nodeId), z = spec.snaps && spec.snaps[nk] || _tkSnaps[String(seq.sequenceID) + '|' + nk]; if (!x || !z) { miss++; continue; } var m = _snMotion(x);
      for (q = 0; q < z.length; q++) { var p = m.properties[z[q].i]; try { if (p.isTimeVarying()) p.setTimeVarying(false); if (z[q].k) { p.setTimeVarying(true); for (j = 0; j < z[q].k.length; j++) { var kt = new Time(); kt.ticks = z[q].k[j][0]; p.addKey(kt); p.setValueAtKey(kt, z[q].k[j][1], j === z[q].k.length - 1); } } else p.setValue(z[q].v, q === z.length - 1); } catch (e1) {} } }
    if (miss) return _snJson({ ok: false, error: 'لم يُعثر على حالة الكليب السابقة، فلم يُسترجع. أعد حركة الكادر يدويًا.' });
    return _snJson({ ok: true });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
