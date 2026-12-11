// تبويب «شبكات» — تتبع المذيع: قراءة الكليب المحدد ووضع كيفريمات Position/Scale عليه.
// ملف مستقل (بينحمّل بـ $.evalFile من js/net.js) — ما بيلمس host.jsx.
function _snJson(v) {
  if (v === null || v === undefined) return 'null';
  var t = typeof v;
  if (t === 'number') return isFinite(v) ? String(v) : 'null';
  if (t === 'boolean') return v ? 'true' : 'false';
  if (t === 'string') return '"' + v.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r/g, '\\r').replace(/\n/g, '\\n').replace(/\t/g, '\\t') + '"';
  if (v instanceof Array) { var a = []; for (var i = 0; i < v.length; i++) a.push(_snJson(v[i])); return '[' + a.join(',') + ']'; }
  var o = []; for (var k in v) if (v.hasOwnProperty(k)) o.push(_snJson(String(k)) + ':' + _snJson(v[k]));
  return '{' + o.join(',') + '}';
}
function _snZero(seq) { try { return Number(seq.zeroPoint) / 254016000000; } catch (e) { return 0; } }
function _snFps(seq) { try { var tb = Number(seq.timebase); return tb > 0 ? 254016000000 / tb : 25; } catch (e) { return 25; } }
function _snMotion(ti) {
  for (var i = 0; i < ti.components.numItems; i++) {
    var c = ti.components[i];
    if (String(c.matchName) === 'AE.ADBE Motion' || String(c.displayName) === 'Motion') return c;
  }
  return null;
}
// بالاسم أولاً، وإذا بريمير بلغة تانية منرجع لترتيب خصائص Motion الثابت
function _snParam(motion, names, idx) {
  var i, p;
  for (i = 0; i < motion.properties.numItems; i++) {
    p = motion.properties[i];
    for (var k = 0; k < names.length; k++) if (String(p.displayName) === names[k]) return p;
  }
  return idx < motion.properties.numItems ? motion.properties[idx] : null;
}
function _snMediaSize(item) {
  var md = ''; try { md = String(item.getProjectMetadata()); } catch (e0) {}
  var m = /Column\.Intrinsic\.VideoInfo>\s*(\d+)\s*x\s*(\d+)/i.exec(md);
  if (m) return [Number(m[1]), Number(m[2])];
  var mw = /Column\.Intrinsic\.MediaWidth>\s*(\d+)/i.exec(md), mh = /Column\.Intrinsic\.MediaHeight>\s*(\d+)/i.exec(md);
  if (mw && mh) return [Number(mw[1]), Number(mh[1])];
  return [0, 0];
}
function _snFind(seq, ref) {
  var t, c, tr, ti;
  for (t = 0; t < seq.videoTracks.numTracks; t++) {
    tr = seq.videoTracks[t];
    for (c = 0; c < tr.clips.numItems; c++) {
      ti = tr.clips[c];
      var nid = ''; try { nid = String(ti.nodeId); } catch (e) {}
      if (ref.nodeId && nid === ref.nodeId) return ti;
      if (!ref.nodeId || ref.nodeId === 'undefined') {
        if (t === ref.track && Math.abs(ti.start.seconds - ref.startAbs) < 0.01) return ti;
      }
    }
  }
  // احتياطي: نفس التراك ونفس البداية
  if (ref.track < seq.videoTracks.numTracks) {
    tr = seq.videoTracks[ref.track];
    for (c = 0; c < tr.clips.numItems; c++) if (Math.abs(tr.clips[c].start.seconds - ref.startAbs) < 0.01) return tr.clips[c];
  }
  return null;
}
function _snTime(sec) { var t = new Time(); t.seconds = sec; return t; }

function sbn_clipInfo() {
  try {
    var seq = app.project.activeSequence;
    if (!seq) return _snJson({ ok: false, error: 'ما في سيكونس مفتوح.' });
    var sel = null;
    try { sel = seq.getSelection(); } catch (eg) { return _snJson({ ok: false, error: 'نسخة بريمير ما بتدعم قراءة التحديد: ' + eg }); }
    var ti = null, t, c, trackIdx = -1;
    for (var s = 0; sel && s < sel.length && !ti; s++) {
      for (t = 0; t < seq.videoTracks.numTracks && !ti; t++) {
        var tr = seq.videoTracks[t];
        for (c = 0; c < tr.clips.numItems; c++) {
          var x = tr.clips[c];
          if (Math.abs(x.start.seconds - sel[s].start.seconds) < 0.001 && String(x.name) === String(sel[s].name) && x.projectItem) { ti = x; trackIdx = t; break; }
        }
      }
    }
    if (!ti) return _snJson({ ok: false, error: 'حدد كليب الفيديو على التايم لاين (كليك واحد عليه) وبعدين اضغط الزر.' });
    var item = ti.projectItem, path = '';
    try { path = String(item.getMediaPath() || ''); } catch (ep) {}
    if (!path) return _snJson({ ok: false, error: 'الكليب المحدد ما إله ملف ميديا (يمكن نِست أو موقرت). حدد كليب الفيديو نفسه.' });
    var sz = _snMediaSize(item), zero = _snZero(seq);
    var speed = 1; try { speed = Number(ti.getSpeed()); } catch (es) {}
    var rev = false; try { rev = !!ti.isSpeedReversed(); } catch (er) {}
    var mo = _snMotion(ti), pos = null, scl = null, keyed = false;
    if (mo) {
      var pp = _snParam(mo, ['Position', 'الموضع'], 0), sp = _snParam(mo, ['Scale', 'الحجم'], 1);
      try { pos = pp.getValue(); pos = [Number(pos[0]), Number(pos[1])]; } catch (e1) {}
      try { scl = Number(sp.getValue()); } catch (e2) {}
      try { keyed = !!pp.isTimeVarying(); } catch (e3) {}
    }
    var nid = ''; try { nid = String(ti.nodeId); } catch (en) {}
    var ph = 0; try { ph = seq.getPlayerPosition().seconds; } catch (eph) {}
    return _snJson({
      ok: true, name: String(ti.name), path: path, track: trackIdx, nodeId: nid,
      startAbs: ti.start.seconds, start: ti.start.seconds - zero, end: ti.end.seconds - zero,
      inPoint: ti.inPoint.seconds, outPoint: ti.outPoint.seconds, speed: speed, reversed: rev,
      mediaW: sz[0], mediaH: sz[1], seqW: Number(seq.frameSizeHorizontal) || 0, seqH: Number(seq.frameSizeVertical) || 0,
      fps: _snFps(seq), playhead: ph - zero, seqName: String(seq.name), seqId: String(seq.sequenceID),
      pos: pos, scale: scl, keyed: keyed, hasMotion: !!mo
    });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}

// spec: { ref:{nodeId,track,startAbs}, seqId, keys:[[mediaSec, x, y], ...] (x,y نسبي 0..1), scale, posPixels(bool) }
function sbn_apply(spec) {
  try {
    var seq = app.project.activeSequence;
    if (!seq) return _snJson({ ok: false, error: 'ما في سيكونس مفتوح.' });
    if (spec.seqId && String(seq.sequenceID) !== spec.seqId) return _snJson({ ok: false, error: 'السيكونس المفتوح مش نفس اللي حددت منه الكليب. ارجع عليه.' });
    var ti = _snFind(seq, spec.ref);
    if (!ti) return _snJson({ ok: false, error: 'ما لقيت الكليب (يمكن انحرك أو انحذف). حدده من جديد.' });
    var mo = _snMotion(ti);
    if (!mo) return _snJson({ ok: false, error: 'ما لقيت Motion على الكليب.' });
    var pp = _snParam(mo, ['Position', 'الموضع'], 0), sp = _snParam(mo, ['Scale', 'الحجم'], 1);
    var up = _snParam(mo, ['Uniform Scale', 'تحجيم منتظم'], 3);
    var W = Number(seq.frameSizeHorizontal), H = Number(seq.frameSizeVertical);
    function val(x, y) { return spec.posPixels ? [x * W, y * H] : [x, y]; }
    try { if (up) up.setValue(true, true); } catch (eu) {}
    if (spec.scale != null) { try { sp.setTimeVarying(false); } catch (e0) {} sp.setValue(Number(spec.scale), true); }
    // نمسح أي كيفريمات Position قديمة ونبدأ من جديد
    try { pp.setTimeVarying(false); } catch (e1) {}
    var keys = spec.keys || [];
    if (keys.length < 2) { if (keys.length) pp.setValue(val(keys[0][1], keys[0][2]), true); return _snJson({ ok: true, keys: keys.length }); }
    pp.setTimeVarying(true);
    var n = 0, errs = [];
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], tm = _snTime(k[0]);
      try { pp.addKey(tm); pp.setValueAtKey(tm, val(k[1], k[2]), i === keys.length - 1); n++; }
      catch (ek) { if (errs.length < 3) errs.push(String(ek)); }
    }
    var got = 0; try { got = pp.getKeys().length; } catch (eg) {}
    return _snJson({ ok: n > 0, keys: n, verify: got, inPoint: ti.inPoint.seconds, errors: errs, error: n ? '' : ('تعذّر وضع الكيفريمات: ' + errs.join(' | ')) });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}

// يرجّع الكليب لوضعه قبل التتبع (بيمسح كيفريمات Position ويرجّع القيم الأصلية)
function sbn_reset(spec) {
  try {
    var seq = app.project.activeSequence;
    var ti = seq ? _snFind(seq, spec.ref) : null;
    if (!ti) return _snJson({ ok: false, error: 'ما لقيت الكليب.' });
    var mo = _snMotion(ti);
    var pp = _snParam(mo, ['Position', 'الموضع'], 0), sp = _snParam(mo, ['Scale', 'الحجم'], 1);
    try { pp.setTimeVarying(false); } catch (e1) {}
    if (spec.pos) pp.setValue(spec.pos, true);
    if (spec.scale != null) { try { sp.setTimeVarying(false); } catch (e2) {} sp.setValue(Number(spec.scale), true); }
    return _snJson({ ok: true });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}

// يحرّك رأس التشغيل لوقت معيّن (ثواني من بداية السيكونس) عشان يشوف المكان اللي ضاع فيه التتبع
function sbn_seek(sec) {
  try { var seq = app.project.activeSequence; seq.setPlayerPosition(String(Math.round((sec + _snZero(seq)) * 254016000000))); return _snJson({ ok: true }); }
  catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
