// \u062a\u0628\u0648\u064a\u0628 \u00ab\u0634\u0628\u0643\u0627\u062a\u00bb \u2014 \u062a\u062a\u0628\u0639 \u0627\u0644\u0645\u0630\u064a\u0639: \u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0643\u0644\u064a\u0628 \u0627\u0644\u0645\u062d\u062f\u062f \u0648\u0648\u0636\u0639 \u0643\u064a\u0641\u0631\u064a\u0645\u0627\u062a Position/Scale \u0639\u0644\u064a\u0647.
// \u0645\u0644\u0641 \u0645\u0633\u062a\u0642\u0644 (\u0628\u064a\u0646\u062d\u0645\u0651\u0644 \u0628\u0640 $.evalFile \u0645\u0646 js/net.js) \u2014 \u0645\u0627 \u0628\u064a\u0644\u0645\u0633 host.jsx.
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
// Prefer the live sequence settings: seq.timebase can keep the old value after the frame rate is changed
function _snFps(seq) {
  try {
    var st = seq.getSettings(), fr = st && st.videoFrameRate;
    if (fr) {
      var sec = Number(fr.seconds);
      if (!(sec > 0) && fr.ticks) sec = Number(fr.ticks) / 254016000000;
      if (sec > 0 && 1 / sec > 1 && 1 / sec < 241) return 1 / sec;
    }
  } catch (e0) {}
  try { var tb = Number(seq.timebase); return tb > 0 ? 254016000000 / tb : 25; } catch (e) { return 25; }
}
function _snMotion(ti) {
  for (var i = 0; i < ti.components.numItems; i++) {
    var c = ti.components[i];
    if (String(c.matchName) === 'AE.ADBE Motion' || String(c.displayName) === 'Motion') return c;
  }
  return null;
}
// \u0628\u0627\u0644\u0627\u0633\u0645 \u0623\u0648\u0644\u0627\u064b\u060c \u0648\u0625\u0630\u0627 \u0628\u0631\u064a\u0645\u064a\u0631 \u0628\u0644\u063a\u0629 \u062a\u0627\u0646\u064a\u0629 \u0645\u0646\u0631\u062c\u0639 \u0644\u062a\u0631\u062a\u064a\u0628 \u062e\u0635\u0627\u0626\u0635 Motion \u0627\u0644\u062b\u0627\u0628\u062a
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
  // \u0627\u062d\u062a\u064a\u0627\u0637\u064a: \u0646\u0641\u0633 \u0627\u0644\u062a\u0631\u0627\u0643 \u0648\u0646\u0641\u0633 \u0627\u0644\u0628\u062f\u0627\u064a\u0629
  if (ref.track < seq.videoTracks.numTracks) {
    tr = seq.videoTracks[ref.track];
    for (c = 0; c < tr.clips.numItems; c++) if (Math.abs(tr.clips[c].start.seconds - ref.startAbs) < 0.01) return tr.clips[c];
  }
  return null;
}
function _snTime(sec) { var t = new Time(); t.seconds = sec; return t; }

function sbn_clipInfo(spec) {
  var any = !!(spec && spec.any);
  try {
    var seq = app.project.activeSequence;
    if (!seq) return _snJson({ ok: false, error: '\u0645\u0627 \u0641\u064a \u0633\u064a\u0643\u0648\u0646\u0633 \u0645\u0641\u062a\u0648\u062d.' });
    var sel = null;
    try { sel = seq.getSelection(); } catch (eg) { return _snJson({ ok: false, error: '\u0646\u0633\u062e\u0629 \u0628\u0631\u064a\u0645\u064a\u0631 \u0645\u0627 \u0628\u062a\u062f\u0639\u0645 \u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u062a\u062d\u062f\u064a\u062f: ' + eg }); }
    var ti = null, t, c, trackIdx = -1;
    for (var s = 0; sel && s < sel.length && !ti; s++) {
      for (t = 0; t < seq.videoTracks.numTracks && !ti; t++) {
        var tr = seq.videoTracks[t];
        for (c = 0; c < tr.clips.numItems; c++) {
          var x = tr.clips[c];
          if (Math.abs(x.start.seconds - sel[s].start.seconds) < 0.001 && String(x.name) === String(sel[s].name) && (x.projectItem || any)) { ti = x; trackIdx = t; break; }
        }
      }
    }
    if (!ti) return _snJson({ ok: false, error: '\u062d\u062f\u062f \u0643\u0644\u064a\u0628 \u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0639\u0644\u0649 \u0627\u0644\u062a\u0627\u064a\u0645 \u0644\u0627\u064a\u0646 (\u0643\u0644\u064a\u0643 \u0648\u0627\u062d\u062f \u0639\u0644\u064a\u0647) \u0648\u0628\u0639\u062f\u064a\u0646 \u0627\u0636\u063a\u0637 \u0627\u0644\u0632\u0631.' });
    var item = ti.projectItem, path = '';
    try { path = String(item.getMediaPath() || ''); } catch (ep) {}
    if (!path && !any) return _snJson({ ok: false, error: '\u0627\u0644\u0643\u0644\u064a\u0628 \u0627\u0644\u0645\u062d\u062f\u062f \u0645\u0627 \u0625\u0644\u0647 \u0645\u0644\u0641 \u0645\u064a\u062f\u064a\u0627 (\u064a\u0645\u0643\u0646 \u0646\u0650\u0633\u062a \u0623\u0648 \u0645\u0648\u0642\u0631\u062a). \u062d\u062f\u062f \u0643\u0644\u064a\u0628 \u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0646\u0641\u0633\u0647.' });
    var sz = item ? _snMediaSize(item) : [0, 0], zero = _snZero(seq);
    var speed = 1; try { speed = Number(ti.getSpeed()); } catch (es) {}
    var rev = false; try { rev = !!ti.isSpeedReversed(); } catch (er) {}
    var mo = _snMotion(ti), pos = null, scl = null, keyed = false, anchor = null, rot = 0;
    if (mo) {
      var pp = _snParam(mo, ['Position', '\u0627\u0644\u0645\u0648\u0636\u0639'], 0), sp = _snParam(mo, ['Scale', '\u0627\u0644\u062d\u062c\u0645'], 1);
      try { pos = pp.getValue(); pos = [Number(pos[0]), Number(pos[1])]; } catch (e1) {}
      try { scl = Number(sp.getValue()); } catch (e2) {}
      try { keyed = !!pp.isTimeVarying(); } catch (e3) {}
      try { var apP = _snParam(mo, ['Anchor Point', '\u0646\u0642\u0637\u0629 \u0627\u0644\u0627\u0631\u062a\u0643\u0627\u0632'], 5); var av = apP.getValue(); anchor = [Number(av[0]), Number(av[1])]; } catch (e4) {}
      try { var rP = _snParam(mo, ['Rotation', '\u0627\u0644\u062f\u0648\u0631\u0627\u0646'], 4); rot = Number(rP.getValue()) || 0; } catch (e5) {}
    }
    var nid = ''; try { nid = String(ti.nodeId); } catch (en) {}
    var ph = 0; try { ph = seq.getPlayerPosition().seconds; } catch (eph) {}
    return _snJson({
      ok: true, name: String(ti.name), path: path, track: trackIdx, nodeId: nid,
      startAbs: ti.start.seconds, start: ti.start.seconds - zero, end: ti.end.seconds - zero,
      inPoint: ti.inPoint.seconds, outPoint: ti.outPoint.seconds, speed: speed, reversed: rev,
      mediaW: sz[0], mediaH: sz[1], seqW: Number(seq.frameSizeHorizontal) || 0, seqH: Number(seq.frameSizeVertical) || 0,
      fps: _snFps(seq), playhead: ph - zero, seqName: String(seq.name), seqId: String(seq.sequenceID),
      pos: pos, scale: scl, keyed: keyed, hasMotion: !!mo, anchor: anchor, rot: rot
    });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}

// spec: { ref:{nodeId,track,startAbs}, seqId, keys:[[mediaSec, x, y], ...] (x,y \u0646\u0633\u0628\u064a 0..1), scale, posPixels(bool) }
function sbn_apply(spec) {
  try {
    var seq = app.project.activeSequence;
    if (!seq) return _snJson({ ok: false, error: '\u0645\u0627 \u0641\u064a \u0633\u064a\u0643\u0648\u0646\u0633 \u0645\u0641\u062a\u0648\u062d.' });
    if (spec.seqId && String(seq.sequenceID) !== spec.seqId) return _snJson({ ok: false, error: '\u0627\u0644\u0633\u064a\u0643\u0648\u0646\u0633 \u0627\u0644\u0645\u0641\u062a\u0648\u062d \u0645\u0634 \u0646\u0641\u0633 \u0627\u0644\u0644\u064a \u062d\u062f\u062f\u062a \u0645\u0646\u0647 \u0627\u0644\u0643\u0644\u064a\u0628. \u0627\u0631\u062c\u0639 \u0639\u0644\u064a\u0647.' });
    var ti = _snFind(seq, spec.ref);
    if (!ti) return _snJson({ ok: false, error: '\u0645\u0627 \u0644\u0642\u064a\u062a \u0627\u0644\u0643\u0644\u064a\u0628 (\u064a\u0645\u0643\u0646 \u0627\u0646\u062d\u0631\u0643 \u0623\u0648 \u0627\u0646\u062d\u0630\u0641). \u062d\u062f\u062f\u0647 \u0645\u0646 \u062c\u062f\u064a\u062f.' });
    var mo = _snMotion(ti);
    if (!mo) return _snJson({ ok: false, error: '\u0645\u0627 \u0644\u0642\u064a\u062a Motion \u0639\u0644\u0649 \u0627\u0644\u0643\u0644\u064a\u0628.' });
    var pp = _snParam(mo, ['Position', '\u0627\u0644\u0645\u0648\u0636\u0639'], 0), sp = _snParam(mo, ['Scale', '\u0627\u0644\u062d\u062c\u0645'], 1);
    var up = _snParam(mo, ['Uniform Scale', '\u062a\u062d\u062c\u064a\u0645 \u0645\u0646\u062a\u0638\u0645'], 3);
    var W = Number(seq.frameSizeHorizontal), H = Number(seq.frameSizeVertical);
    function val(x, y) { return spec.posPixels ? [x * W, y * H] : [x, y]; }
    try { if (up && !spec.keepScale) up.setValue(true, true); } catch (eu) {}
    if (spec.scale != null) { try { sp.setTimeVarying(false); } catch (e0) {} sp.setValue(Number(spec.scale), true); }
    // \u0646\u0645\u0633\u062d \u0623\u064a \u0643\u064a\u0641\u0631\u064a\u0645\u0627\u062a Position \u0642\u062f\u064a\u0645\u0629 \u0648\u0646\u0628\u062f\u0623 \u0645\u0646 \u062c\u062f\u064a\u062f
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
    // cut the clip on the timeline at every shot change (after the keys, so each piece keeps its own keys)
    var cutN = 0, rErr = '';
    if (spec.cuts && spec.cuts.length) {
      try {
        var inS = ti.inPoint.seconds, cSt = ti.start.seconds, cEn = ti.end.seconds;
        var tbS = 1 / _snFps(seq), sset = seq.getSettings();
        app.enableQE();
        var qs = qe.project.getActiveSequence(), qt = qs ? qs.getVideoTrackAt(spec.ref.track) : null;
        for (var ci = 0; ci < spec.cuts.length && qt; ci++) {
          var tt = cSt + (Number(spec.cuts[ci]) - inS);
          if (tbS > 0) tt = Math.round(tt / tbS) * tbS;
          if (tt <= cSt + 0.03 || tt >= cEn - 0.03) continue;
          try { var tc = new Time(); tc.seconds = tt; qt.razor(tc.getFormatted(sset.videoFrameRate, sset.videoDisplayFormat)); cutN++; }
          catch (eR) { if (!rErr) rErr = String(eR); }
        }
        if (!qt) rErr = 'QE track not found';
      } catch (eQ) { rErr = String(eQ); }
    }
    return _snJson({ ok: n > 0, keys: n, verify: got, cuts: cutN, razorErr: rErr, inPoint: ti.inPoint.seconds, errors: errs, error: n ? '' : ('\u062a\u0639\u0630\u0651\u0631 \u0648\u0636\u0639 \u0627\u0644\u0643\u064a\u0641\u0631\u064a\u0645\u0627\u062a: ' + errs.join(' | ')) });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}

// \u064a\u0631\u062c\u0651\u0639 \u0627\u0644\u0643\u0644\u064a\u0628 \u0644\u0648\u0636\u0639\u0647 \u0642\u0628\u0644 \u0627\u0644\u062a\u062a\u0628\u0639 (\u0628\u064a\u0645\u0633\u062d \u0643\u064a\u0641\u0631\u064a\u0645\u0627\u062a Position \u0648\u064a\u0631\u062c\u0651\u0639 \u0627\u0644\u0642\u064a\u0645 \u0627\u0644\u0623\u0635\u0644\u064a\u0629)
// Position تبع كليب الفيديو بأوقات (وقت الميديا متل الكيفريمات) — لما الفيديو نفسه بيتحرك (تتبع مذيع مثلاً)
// spec: { ref, seqId, times:[mediaSec,...] } → { ok, pos:[[x,y],...] } بالوحدة اللي على الكليب
function sbn_posAt(spec) {
  try {
    var seq = app.project.activeSequence;
    if (!seq) return _snJson({ ok: false, error: 'no sequence' });
    var ti = _snFind(seq, spec.ref);
    if (!ti) return _snJson({ ok: false, error: 'clip not found' });
    var mo = _snMotion(ti), pp = mo ? _snParam(mo, ['Position', 'الموضع'], 0) : null;
    if (!pp) return _snJson({ ok: false, error: 'no Position' });
    var out = [], tv = false; try { tv = !!pp.isTimeVarying(); } catch (e0) {}
    var v0 = pp.getValue();
    for (var i = 0; i < spec.times.length; i++) {
      var v = v0;
      if (tv) { try { v = pp.getValueAtTime(_snTime(spec.times[i])); } catch (e1) {} }
      out.push([Number(v[0]), Number(v[1])]);
    }
    return _snJson({ ok: true, pos: out });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
// تثبيت على سطح (منظور): Corner Pin بكيفريمات على العنصر
// spec: { ref, seqId, keys:[[mediaSec, ulx,uly, urx,ury, llx,lly, lrx,lry], ...] (نسبة 0-1 من الطبقة), pos:[x,y] (Position ثابت للعنصر), reset:bool }
function sbn_cornerPin(spec) {
  try {
    var seq = app.project.activeSequence;
    if (!seq) return _snJson({ ok: false, error: '\u0645\u0627 \u0641\u064a \u0633\u064a\u0643\u0648\u0646\u0633 \u0645\u0641\u062a\u0648\u062d.' });
    if (spec.seqId && String(seq.sequenceID) !== spec.seqId) return _snJson({ ok: false, error: '\u0627\u0644\u0633\u064a\u0643\u0648\u0646\u0633 \u0627\u0644\u0645\u0641\u062a\u0648\u062d \u0645\u0634 \u0646\u0641\u0633 \u0627\u0644\u0644\u064a \u062d\u062f\u062f\u062a \u0645\u0646\u0647 \u0627\u0644\u0643\u0644\u064a\u0628.' });
    var ti = _snFind(seq, spec.ref);
    if (!ti) return _snJson({ ok: false, error: '\u0645\u0627 \u0644\u0642\u064a\u062a \u0627\u0644\u0639\u0646\u0635\u0631 \u2014 \u062d\u062f\u062f\u0647 \u0645\u0646 \u062c\u062f\u064a\u062f.' });
    function findCP() { for (var i = 0; i < ti.components.numItems; i++) { var dn = String(ti.components[i].displayName); if (/corner pin|\u062f\u0628\u0648\u0633 \u0627\u0644\u0632\u0627\u0648\u064a\u0629|\u062a\u062b\u0628\u064a\u062a \u0627\u0644\u0632\u0627\u0648\u064a\u0629/i.test(dn)) return ti.components[i]; } return null; }
    var cp = findCP();
    if (spec.reset) {
      if (cp) { var def = [[0, 0], [1, 0], [0, 1], [1, 1]]; for (var r = 0; r < 4; r++) { try { cp.properties[r].setTimeVarying(false); cp.properties[r].setValue(def[r], true); } catch (eR) {} } }
      return _snJson({ ok: true });
    }
    if (!cp) {
      // منضيف Corner Pin عن طريق QE: نفس ترتيب الكليب بين الكليبات (QE فيه فراغات Empty بين الكليبات)
      app.enableQE();
      var tr = seq.videoTracks[spec.ref.track], ord = -1;
      for (var c = 0; c < tr.clips.numItems; c++) if (Math.abs(tr.clips[c].start.seconds - ti.start.seconds) < 0.001) { ord = c; break; }
      var qt = qe.project.getActiveSequence().getVideoTrackAt(spec.ref.track), qc = null, n = -1;
      for (var q = 0; q < qt.numItems; q++) { var it = qt.getItemAt(q); if (it && String(it.type) !== 'Empty') { n++; if (n === ord) { qc = it; break; } } }
      var eff = qe.project.getVideoEffectByName('Corner Pin');
      if (!qc || !eff) return _snJson({ ok: false, error: '\u062a\u0639\u0630\u0651\u0631 \u0625\u0636\u0627\u0641\u0629 Corner Pin \u0644\u0644\u0639\u0646\u0635\u0631' });
      qc.addVideoEffect(eff);
      cp = findCP();
      if (!cp) return _snJson({ ok: false, error: 'Corner Pin \u0627\u0646\u0636\u0627\u0641 \u0628\u0633 \u0645\u0627 \u0644\u0642\u064a\u062a\u0647' });
    }
    // Position العنصر بيضل ثابت (الحركة كلها بالـ Corner Pin)
    var mo = _snMotion(ti);
    if (mo && spec.pos) { var pp = _snParam(mo, ['Position', '\u0627\u0644\u0645\u0648\u0636\u0639'], 0); try { pp.setTimeVarying(false); pp.setValue([Number(spec.pos[0]), Number(spec.pos[1])], true); } catch (eP) {} }
    var keys = spec.keys || [], n2 = 0, errs = [];
    for (var pi = 0; pi < 4; pi++) {
      var prm = cp.properties[pi];
      try { prm.setTimeVarying(false); } catch (e0) {}
      prm.setTimeVarying(true);
      for (var i2 = 0; i2 < keys.length; i2++) {
        var k = keys[i2], tm = _snTime(k[0]);
        try { prm.addKey(tm); prm.setValueAtKey(tm, [k[1 + pi * 2], k[2 + pi * 2]], pi === 3 && i2 === keys.length - 1); if (pi === 0) n2++; }
        catch (eK) { if (errs.length < 3) errs.push(String(eK)); }
      }
    }
    return _snJson({ ok: n2 > 0, keys: n2, errors: errs, error: n2 ? '' : errs.join(' | ') });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
// ================================================================ بلور تلقائي
// spec: { ref, seqId, regions:[{box:[x,y,w,h] (0-1 من صورة الفيديو), segs:[[mediaA, mediaB],...]}], amount, feather, round }
// لكل منطقة: نسخة من الكليب على تراك فاضي فوقه ← Gaussian Blur ثم Rounded Crop (حواف ناعمة). بدون صوت.
var SB_BLUR_NAME = '\u0628\u0644\u0648\u0631 SB';
function _sbBlurEffect(qi, names) {
  for (var i = 0; i < names.length; i++) {
    var e = null; try { e = qe.project.getVideoEffectByName(names[i]); } catch (x) {}
    if (e) { var r = false; try { r = qi.addVideoEffect(e); } catch (x2) {} if (r !== false) return names[i]; }
  }
  return null;
}
function _sbComp(ti, re) { for (var i = ti.components.numItems - 1; i >= 0; i--) if (re.test(String(ti.components[i].displayName))) return ti.components[i]; return null; }
function _sbProp(c, re, nth) { var k = 0; for (var i = 0; i < c.properties.numItems; i++) if (re.test(String(c.properties[i].displayName))) { if (k === (nth || 0)) return c.properties[i]; k++; } return null; }
function sbn_blur(spec) {
  try {
    var seq = app.project.activeSequence;
    if (!seq) return _snJson({ ok: false, error: '\u0645\u0627 \u0641\u064a \u0633\u064a\u0643\u0648\u0646\u0633 \u0645\u0641\u062a\u0648\u062d.' });
    if (spec.seqId && String(seq.sequenceID) !== spec.seqId) return _snJson({ ok: false, error: '\u0627\u0644\u0633\u064a\u0643\u0648\u0646\u0633 \u0627\u0644\u0645\u0641\u062a\u0648\u062d \u0645\u0634 \u0646\u0641\u0633 \u0627\u0644\u0644\u064a \u062d\u062f\u062f\u062a \u0645\u0646\u0647 \u0627\u0644\u0643\u0644\u064a\u0628.' });
    var ti = _snFind(seq, spec.ref);
    if (!ti) return _snJson({ ok: false, error: '\u0645\u0627 \u0644\u0642\u064a\u062a \u0627\u0644\u0643\u0644\u064a\u0628 \u2014 \u062d\u062f\u062f\u0647 \u0645\u0646 \u062c\u062f\u064a\u062f.' });
    var pi = ti.projectItem; if (!pi) return _snJson({ ok: false, error: 'no project item' });
    app.enableQE();
    var src = spec.ref.track, made = 0, warn = [], added = 0;
    var cs = ti.start.seconds, ci = ti.inPoint.seconds, co = ti.outPoint.seconds;
    var mo0 = _snMotion(ti), keyed = false; try { keyed = !!_snParam(mo0, ['Position'], 0).isTimeVarying(); } catch (ek) {}

    var amount = Number(spec.amount) || 60, feather = Number(spec.feather); if (!(feather >= 0)) feather = 25;
    var round = Number(spec.round); if (!(round >= 0)) round = 15;
    for (var r = 0; r < spec.regions.length; r++) {
      var R = spec.regions[r], b = R.box;
      for (var g = 0; g < R.segs.length; g++) {
        var ma = Math.max(ci, Number(R.segs[g][0])), mb = Math.min(co, Number(R.segs[g][1]));
        if (mb - ma < 0.04) continue;
        var sa = cs + (ma - ci), sb = cs + (mb - ci);
        // تراك فاضي فوق الكليب بهالوقت
        var tk = -1;
        for (var t = src + 1; t < seq.videoTracks.numTracks; t++) {
          var tr = seq.videoTracks[t], busy = false;
          try { if (tr.isLocked && tr.isLocked()) continue; } catch (el) {}
          for (var j = 0; j < tr.clips.numItems; j++) { var c = tr.clips[j]; if (c.end.seconds > sa + 0.001 && c.start.seconds < sb - 0.001) { busy = true; break; } }
          if (!busy) { tk = t; break; }
        }
        if (tk < 0) {
          try { qe.project.getActiveSequence().addTracks(1, seq.videoTracks.numTracks, 0); added++; } catch (ea) {}
          if (seq.videoTracks.numTracks - 1 > src) tk = seq.videoTracks.numTracks - 1;
        }
        if (tk < 0) { warn.push('notrack'); continue; }
        // لقطة الصوت قبل (overwriteClip بيحط الصوت كمان — منشيله)
        var aBefore = {};
        for (var at = 0; at < seq.audioTracks.numTracks; at++) for (var aj = 0; aj < seq.audioTracks[at].clips.numItems; aj++) { var ac = seq.audioTracks[at].clips[aj]; aBefore[at + ':' + ac.start.ticks + ':' + ac.end.ticks] = 1; }
        seq.videoTracks[tk].overwriteClip(pi, sa);
        var nc = null, vt = seq.videoTracks[tk];
        for (j = 0; j < vt.clips.numItems; j++) if (Math.abs(vt.clips[j].start.seconds - sa) < 0.02) { nc = vt.clips[j]; break; }
        for (at = 0; at < seq.audioTracks.numTracks; at++) for (aj = seq.audioTracks[at].clips.numItems - 1; aj >= 0; aj--) { ac = seq.audioTracks[at].clips[aj]; if (!aBefore[at + ':' + ac.start.ticks + ':' + ac.end.ticks]) { try { ac.remove(false, false); } catch (er) {} } }
        if (!nc) { warn.push('noclip'); continue; }
        var tin = new Time(); tin.seconds = ma; nc.inPoint = tin;
        var tend = new Time(); tend.seconds = sb; nc.end = tend;
        try { nc.name = SB_BLUR_NAME; } catch (en) {}
        // نفس Motion تبع الأصل
        var mo1 = _snMotion(nc);
        if (mo0 && mo1) for (var pp = 0; pp < mo0.properties.numItems && pp < mo1.properties.numItems; pp++) {
          var P0 = mo0.properties[pp], P1 = mo1.properties[pp], dn = String(P0.displayName); if (/Crop/i.test(dn)) continue;
          var tv = false; try { tv = !!P0.isTimeVarying(); } catch (et) {}
          if (tv) {
            // كيفريمات (مثلاً تتبّع وجه الضيف بالاقتباس): وقتها وقت المصدر، فبتنسخ متل ما هي
            try {
              var ks = P0.getKeys(); P1.setTimeVarying(true);
              for (var kk = 0; ks && kk < ks.length; kk++) { var kt = ks[kk]; P1.addKey(kt); P1.setValueAtKey(kt, P0.getValueAtKey(kt), true); }
            } catch (ek2) { try { P1.setValue(P0.getValueAtTime(tin), true); } catch (ek3) {} }
          } else { try { P1.setValue(P0.getValue(), true); } catch (ec) {} }
        }
        // المؤثرات: QE بيضيف الجديد فوق — فمنضيف القص أول وبعدين البلور (بيصير البلور أول، والقص الناعم بعده)
        var qt = qe.project.getActiveSequence().getVideoTrackAt(tk), qi = null;
        for (j = 0; j < qt.numItems; j++) { var it = qt.getItemAt(j); if (it && String(it.type) !== 'Empty' && Math.abs(Number(it.start.secs) - sa) < 0.02) { qi = it; break; } }
        if (!qi) { warn.push('noqe'); continue; }
        // الترتيب هاد (البلور أول بالإضافة) هو اللي بيطلع فيه البلور محصور جوّا الصندوق — مقاس على الرندر
        var blurName = _sbBlurEffect(qi, ['Gaussian Blur', 'Gaussian Blur (Legacy)', 'Fast Blur']);
        var cropName = _sbBlurEffect(qi, ['Rounded Crop', 'Crop (Legacy)', 'Crop']);
        var L = b[0] * 100, T = b[1] * 100, Rr = (1 - b[0] - b[2]) * 100, B = (1 - b[1] - b[3]) * 100;
        var cc = cropName ? _sbComp(nc, /Rounded Crop|^Crop/) : null;
        if (cc && cropName === 'Rounded Crop') {
          // Rounded Crop: الأطراف بتحدد حجم الصندوق بالنص، والـ Offset بيحركه (بوحدات الصورة 0-1) — مجرّب
          var hw = (1 - b[2]) * 50, hh = (1 - b[3]) * 50;
          try { _sbProp(cc, /^Left$/).setValue(hw, true); _sbProp(cc, /^Right$/).setValue(hw, true); _sbProp(cc, /^Top$/).setValue(hh, true); _sbProp(cc, /^Bottom$/).setValue(hh, true);
                _sbProp(cc, /^Offset$/).setValue([b[0] + b[2] / 2 - 0.5, b[1] + b[3] / 2 - 0.5], true); } catch (e1) { warn.push('crop:' + e1); }
          // النعومة بتاكل من الصندوق (~٥ بكسل لكل درجة): صندوق رفيع (سطر ترجمة) لازم نعومة أقل وإلا بيصير شفاف بالنص وبتبين الكتابة
          var msz = _snMediaSize(pi), minPx = Math.min(b[2] * (msz[0] || 1920), b[3] * (msz[1] || 1080));
          var fe2 = Math.max(0, Math.min(feather, minPx * 0.12 / 5));
          var pf = _sbProp(cc, /Feather/); if (pf) try { pf.setValue(fe2, true); } catch (e2) {}
          var pr = _sbProp(cc, /^Roundness$/); if (pr) try { pr.setValue(Math.min(round, fe2 + 4), true); } catch (e3) {}
        } else if (cc) {
          var pL = _sbProp(cc, /^Left$/), pR = _sbProp(cc, /^Right$/), pT = _sbProp(cc, /^Top$/), pB = _sbProp(cc, /^Bottom$/);
          try { pL.setValue(L, true); pR.setValue(Rr, true); pT.setValue(T, true); pB.setValue(B, true); } catch (e1) { warn.push('crop:' + e1); }
          var pf = _sbProp(cc, /Feather/); if (pf) try { pf.setValue(feather, true); } catch (e2) {}
          var pr = _sbProp(cc, /^Roundness$/); if (pr) try { pr.setValue(round, true); } catch (e3) {}
        } else {
          // بدون قص كمؤثر: قص Motion (حواف حادة)
          try { _snParam(mo1, ['Crop Left'], 12).setValue(L, true); _snParam(mo1, ['Crop Top'], 13).setValue(T, true); _snParam(mo1, ['Crop Right'], 14).setValue(Rr, true); _snParam(mo1, ['Crop Bottom'], 15).setValue(B, true); warn.push('hardcrop'); } catch (e4) { warn.push('nocrop'); }
        }
        var bc = blurName ? _sbComp(nc, /Blur/) : null;
        if (bc) {
          var pa = _sbProp(bc, /^(Amount|Blurriness)$/); if (pa) try { pa.setValue(amount, true); } catch (e5) {}
          var pe = _sbProp(bc, /Edge Behavior|Repeat Edge/); if (pe) try { pe.setValue(1, true); } catch (e6) {}
        } else warn.push('noblur');
        made++;
      }
    }
    return _snJson({ ok: made > 0, made: made, tracksAdded: added, warn: warn, error: made ? '' : ('\u0645\u0627 \u0627\u0646\u0639\u0645\u0644 \u0628\u0644\u0648\u0631: ' + warn.join(',')) });
  } catch (e) { return _snJson({ ok: false, error: String(e) + ' line ' + e.line }); }
}
// كل كليبات الفيديو على تراك (1 = V1) بالسيكونس المفتوح — للبلور التلقائي بعد بناء الخام/الاقتباس
function sbn_blurTargets(spec) {
  try {
    var seq = app.project.activeSequence; if (!seq) return _snJson({ ok: false, error: 'no seq' });
    var t = Math.max(1, Number(spec && spec.track) || 1) - 1, out = [], zero = _snZero(seq);
    if (t >= seq.videoTracks.numTracks) return _snJson({ ok: true, clips: [] });
    var tr = seq.videoTracks[t];
    for (var c = 0; c < tr.clips.numItems; c++) {
      var ti = tr.clips[c], it = ti.projectItem, path = '';
      if (!it || String(ti.name) === SB_BLUR_NAME) continue;
      try { path = String(it.getMediaPath() || ''); } catch (ep) {}
      if (!/\.(mp4|mov|m4v|mkv|webm|mxf|avi|mts|m2ts|ts)$/i.test(path)) continue;
      var speed = 1; try { speed = Number(ti.getSpeed()); } catch (es) {}
      var rev = false; try { rev = !!ti.isSpeedReversed(); } catch (er) {}
      if (Math.abs(speed - 1) > 0.001 || rev) continue;
      var sz = _snMediaSize(it), mo = _snMotion(ti), pos = null, scl = null;
      if (mo) { try { var pv = _snParam(mo, ['Position'], 0).getValue(); pos = [Number(pv[0]), Number(pv[1])]; } catch (e1) {} try { scl = Number(_snParam(mo, ['Scale'], 1).getValue()); } catch (e2) {} }
      var nid = ''; try { nid = String(ti.nodeId); } catch (en) {}
      out.push({ name: String(ti.name), path: path, track: t, nodeId: nid, startAbs: ti.start.seconds, start: ti.start.seconds - zero, end: ti.end.seconds - zero,
        inPoint: ti.inPoint.seconds, outPoint: ti.outPoint.seconds, mediaW: sz[0], mediaH: sz[1], seqW: Number(seq.frameSizeHorizontal) || 0, seqH: Number(seq.frameSizeVertical) || 0, pos: pos, scale: scl });
    }
    return _snJson({ ok: true, clips: out, seqId: String(seq.sequenceID) });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
// ===== البلور جوّا الفيديو: منبدّل ملف الكليب (changeMediaPath) — القص والكيفريمات والمؤثرات بيضلوا متل ما هم
function _sbItemUses(pi) {
  // وين مستعمل هالملف: بأي سيكونسات
  var seqs = [], id = ''; try { id = String(pi.nodeId); } catch (e) {}
  for (var i = 0; i < app.project.sequences.numSequences; i++) {
    var sq = app.project.sequences[i], hit = false;
    for (var t = 0; t < sq.videoTracks.numTracks && !hit; t++) { var tr = sq.videoTracks[t]; for (var j = 0; j < tr.clips.numItems; j++) { var c = tr.clips[j]; try { if (c.projectItem && String(c.projectItem.nodeId) === id) { hit = true; break; } } catch (e2) {} } }
    if (hit) seqs.push(String(sq.sequenceID));
  }
  return seqs;
}
// spec: { from: مسار الملف الحالي, to: الملف المبلّر, seqId }
function sbn_blurSwap(spec) {
  try {
    var seq = app.project.activeSequence; if (!seq) return _snJson({ ok: false, error: 'no seq' });
    if (spec.seqId && String(seq.sequenceID) !== spec.seqId) return _snJson({ ok: false, error: '\u0627\u0644\u0633\u064a\u0643\u0648\u0646\u0633 \u0627\u0644\u0645\u0641\u062a\u0648\u062d \u062a\u063a\u064a\u0651\u0631.' });
    var items = [], ids = {}, clips = 0;
    for (var t = 0; t < seq.videoTracks.numTracks; t++) { var tr = seq.videoTracks[t]; for (var j = 0; j < tr.clips.numItems; j++) { var c = tr.clips[j], pi = c.projectItem, mp = ''; if (!pi) continue; try { mp = String(pi.getMediaPath()); } catch (e) {} if (mp !== spec.from) continue; clips++; var id = String(pi.nodeId); if (!ids[id]) { ids[id] = 1; items.push(pi); } } }
    if (!items.length) return _snJson({ ok: false, error: '\u0645\u0627 \u0644\u0642\u064a\u062a \u0627\u0644\u0643\u0644\u064a\u0628 \u0628\u0627\u0644\u0633\u064a\u0643\u0648\u0646\u0633.' });
    var done = 0, shared = [];
    for (var k = 0; k < items.length; k++) {
      var uses = _sbItemUses(items[k]);
      if (uses.length > 1 && !spec.force) { shared.push(String(items[k].name)); continue; }
      var r = false; try { r = items[k].changeMediaPath(spec.to, true); } catch (ec) {}
      if (r) done++;
    }
    return _snJson({ ok: done > 0, items: done, clips: clips, shared: shared, error: done ? '' : (shared.length ? 'shared' : 'changeMediaPath failed') });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
// spec: { map: {مبلّر: أصلي} } — برجّع الأصلي لكل كليب بالسيكونس المفتوح، وبشيل طبقات «بلور SB» القديمة
function sbn_blurRestore(spec) {
  try {
    var seq = app.project.activeSequence; if (!seq) return _snJson({ ok: false, error: 'no seq' });
    var map = spec.map || {}, ids = {}, back = 0, layers = 0;
    for (var t = 0; t < seq.videoTracks.numTracks; t++) {
      var tr = seq.videoTracks[t];
      for (var j = tr.clips.numItems - 1; j >= 0; j--) {
        var c = tr.clips[j];
        if (String(c.name) === SB_BLUR_NAME) { try { c.remove(false, false); layers++; } catch (er) {} continue; }
        var pi = c.projectItem, mp = ''; if (!pi) continue; try { mp = String(pi.getMediaPath()); } catch (e) {}
        var orig = map[mp]; if (!orig || ids[String(pi.nodeId)]) continue;
        ids[String(pi.nodeId)] = 1;
        try { if (pi.changeMediaPath(orig, true)) back++; } catch (ec) {}
      }
    }
    return _snJson({ ok: true, restored: back, layers: layers });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
// شيل البلور اللي عملناه فوق كليب (حسب الاسم والوقت)
function sbn_unblur(spec) {
  try {
    var seq = app.project.activeSequence, ti = _snFind(seq, spec.ref), n = 0;
    if (!ti) return _snJson({ ok: false, error: 'no clip' });
    for (var t = spec.ref.track + 1; t < seq.videoTracks.numTracks; t++) {
      var tr = seq.videoTracks[t];
      for (var j = tr.clips.numItems - 1; j >= 0; j--) { var c = tr.clips[j]; if (String(c.name) === SB_BLUR_NAME && c.start.seconds >= ti.start.seconds - 0.01 && c.end.seconds <= ti.end.seconds + 0.01) { c.remove(false, false); n++; } }
    }
    return _snJson({ ok: true, removed: n });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
function sbn_reset(spec) {
  try {
    var seq = app.project.activeSequence;
    var ti = seq ? _snFind(seq, spec.ref) : null;
    if (!ti) return _snJson({ ok: false, error: '\u0645\u0627 \u0644\u0642\u064a\u062a \u0627\u0644\u0643\u0644\u064a\u0628.' });
    var mo = _snMotion(ti);
    var pp = _snParam(mo, ['Position', '\u0627\u0644\u0645\u0648\u0636\u0639'], 0), sp = _snParam(mo, ['Scale', '\u0627\u0644\u062d\u062c\u0645'], 1);
    try { pp.setTimeVarying(false); } catch (e1) {}
    if (spec.pos) pp.setValue(spec.pos, true);
    if (spec.scale != null) { try { sp.setTimeVarying(false); } catch (e2) {} sp.setValue(Number(spec.scale), true); }
    return _snJson({ ok: true });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}

// \u064a\u062d\u0631\u0651\u0643 \u0631\u0623\u0633 \u0627\u0644\u062a\u0634\u063a\u064a\u0644 \u0644\u0648\u0642\u062a \u0645\u0639\u064a\u0651\u0646 (\u062b\u0648\u0627\u0646\u064a \u0645\u0646 \u0628\u062f\u0627\u064a\u0629 \u0627\u0644\u0633\u064a\u0643\u0648\u0646\u0633) \u0639\u0634\u0627\u0646 \u064a\u0634\u0648\u0641 \u0627\u0644\u0645\u0643\u0627\u0646 \u0627\u0644\u0644\u064a \u0636\u0627\u0639 \u0641\u064a\u0647 \u0627\u0644\u062a\u062a\u0628\u0639
function sbn_seek(sec) {
  try { var seq = app.project.activeSequence; seq.setPlayerPosition(String(Math.round((sec + _snZero(seq)) * 254016000000))); return _snJson({ ok: true }); }
  catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
