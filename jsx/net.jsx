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
        if (t === ref.track && Math.abs(ti.start.seconds - ref.startAbs) < 0.01 && ti.end.seconds - ti.start.seconds > 0.001) return ti;
      }
    }
  }
  // \u0627\u062d\u062a\u064a\u0627\u0637\u064a: \u0646\u0641\u0633 \u0627\u0644\u062a\u0631\u0627\u0643 \u0648\u0646\u0641\u0633 \u0627\u0644\u0628\u062f\u0627\u064a\u0629
  if (ref.track < seq.videoTracks.numTracks) {
    tr = seq.videoTracks[ref.track];
    for (c = 0; c < tr.clips.numItems; c++) if (Math.abs(tr.clips[c].start.seconds - ref.startAbs) < 0.01 && tr.clips[c].end.seconds - tr.clips[c].start.seconds > 0.001 && (!ref.path || _snPathOf(tr.clips[c]).path === ref.path)) return tr.clips[c]; // نفس المكان بس فيديو تاني = مش هو
  }
  return null;
}
function _snTime(sec) { var t = new Time(); t.seconds = sec; return t; }

// \u0645\u0633\u0627\u0631 \u0645\u0644\u0641 \u0627\u0644\u0643\u0644\u064a\u0628. \u0644\u0648 \u0627\u0644\u0643\u0644\u064a\u0628 \u0646\u0650\u0633\u062a (\u0645\u062a\u0644 \u00ab\u2026 (Enhanced)\u00bb \u0627\u0644\u0644\u064a \u0628\u064a\u0639\u0645\u0644\u0647 \u0628\u0631\u064a\u0645\u064a\u0631 \u0644\u062a\u062d\u0633\u064a\u0646 \u0627\u0644\u0635\u0648\u062a) \u0648\u062c\u0648\u0651\u0627\u0647 \u0641\u064a\u062f\u064a\u0648 \u0648\u0627\u062d\u062f
// \u0628\u0646\u0641\u0633 \u0627\u0644\u062a\u0648\u0642\u064a\u062a (\u0628\u064a\u0628\u0644\u0651\u0634 \u0645\u0646 \u0635\u0641\u0631\u060c \u0633\u0631\u0639\u0629 100%) \u2190 \u0645\u0646\u0631\u062c\u0651\u0639 \u0645\u0644\u0641 \u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0627\u0644\u0644\u064a \u062c\u0648\u0651\u0627\u060c \u0644\u0623\u0646 \u0648\u0642\u062a \u0627\u0644\u0646\u0650\u0633\u062a = \u0648\u0642\u062a \u0627\u0644\u0645\u0644\u0641.
function _snPathOf(ti) {
  var it = ti && ti.projectItem, path = '';
  if (!it) return { path: '', item: null };
  try { path = String(it.getMediaPath() || ''); } catch (e0) {}
  if (path) return { path: path, item: it };
  var ns = null;
  try { for (var s = 0; s < app.project.sequences.numSequences; s++) { var q = app.project.sequences[s]; if (q.projectItem && String(q.projectItem.nodeId) === String(it.nodeId)) { ns = q; break; } } } catch (e1) {}
  if (!ns) return { path: '', item: it };
  var vids = [];
  for (var t = 0; t < ns.videoTracks.numTracks; t++) { var tr = ns.videoTracks[t]; for (var j = 0; j < tr.clips.numItems; j++) { var c = tr.clips[j], p = ''; try { p = c.projectItem ? String(c.projectItem.getMediaPath() || '') : ''; } catch (e2) {} if (/\.(mp4|mov|m4v|mkv|webm|mxf|avi|mts|m2ts|ts)$/i.test(p)) vids.push({ c: c, p: p }); } }
  if (vids.length !== 1) return { path: '', item: it, nest: vids.length ? 'many' : 'none' };
  var v = vids[0].c, sp = 1; try { sp = Number(v.getSpeed()); } catch (e3) {}
  if (Math.abs(v.start.seconds - v.inPoint.seconds) > 0.01 || Math.abs(sp - 1) > 0.001) return { path: '', item: it, nest: 'offset' };
  return { path: vids[0].p, item: v.projectItem, nested: true };
}
function sbn_clipInfo(spec) {
  var any = !!(spec && spec.any);
  try {
    var seq = app.project.activeSequence;
    if (!seq) return _snJson({ ok: false, error: '\u0645\u0627 \u0641\u064a \u0633\u064a\u0643\u0648\u0646\u0633 \u0645\u0641\u062a\u0648\u062d.' });
    var sel = null;
    try { sel = seq.getSelection(); } catch (eg) { return _snJson({ ok: false, error: '\u0646\u0633\u062e\u0629 \u0628\u0631\u064a\u0645\u064a\u0631 \u0645\u0627 \u0628\u062a\u062f\u0639\u0645 \u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u062a\u062d\u062f\u064a\u062f: ' + eg }); }
    var ti = null, t, c, trackIdx = -1;
    // أول إشي: الكليب المحدد فعلاً (isSelected) وإله طول — بعد القص بيضل أحياناً قطعة طولها صفر بنفس البداية والاسم،
    // وكانت تنقرا هي بدل الكليب المحدد فيطلع فيديو من مكان تاني
    for (t = 0; t < seq.videoTracks.numTracks && !ti; t++) {
      var trS = seq.videoTracks[t];
      for (c = 0; c < trS.clips.numItems; c++) {
        var xs = trS.clips[c], on = false;
        try { on = !!xs.isSelected(); } catch (eSel) {}
        if (on && xs.end.seconds - xs.start.seconds > 0.001 && (xs.projectItem || any)) { ti = xs; trackIdx = t; break; }
      }
    }
    for (var s = 0; sel && s < sel.length && !ti; s++) {
      for (t = 0; t < seq.videoTracks.numTracks && !ti; t++) {
        var tr = seq.videoTracks[t];
        for (c = 0; c < tr.clips.numItems; c++) {
          var x = tr.clips[c];
          if (Math.abs(x.start.seconds - sel[s].start.seconds) < 0.001 && x.end.seconds - x.start.seconds > 0.001 && String(x.name) === String(sel[s].name) && (x.projectItem || any)) { ti = x; trackIdx = t; break; }
        }
      }
    }
    if (!ti) return _snJson({ ok: false, error: '\u062d\u062f\u062f \u0643\u0644\u064a\u0628 \u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0639\u0644\u0649 \u0627\u0644\u062a\u0627\u064a\u0645 \u0644\u0627\u064a\u0646 (\u0643\u0644\u064a\u0643 \u0648\u0627\u062d\u062f \u0639\u0644\u064a\u0647) \u0648\u0628\u0639\u062f\u064a\u0646 \u0627\u0636\u063a\u0637 \u0627\u0644\u0632\u0631.' });
    var po = _snPathOf(ti), item = po.item || ti.projectItem, path = po.path;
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
// \u0634\u064a\u0644 \u0641\u0631\u064a\u0645\u0627\u062a \u0627\u0644\u062f\u064a\u0632\u0648\u0644\u0641 \u0628\u064a\u0646 \u0627\u0644\u0644\u0642\u0637\u0627\u062a \u0628\u062f\u0648\u0646 \u0645\u0627 \u0646\u0644\u0645\u0633 \u0627\u0644\u0635\u0648\u062a: \u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0627\u0644\u0645\u0639\u0631\u0648\u0636 (\u0644\u0642\u0637\u0629 \u00ab\u062a\u062c\u0627\u0648\u0632\u00bb) \u0628\u064a\u062a\u0628\u0637\u0651\u0623 \u0634\u0648\u064a \u0644\u064a\u063a\u0637\u0651\u064a \u0645\u0643\u0627\u0646\u0647\u0627.
// plan[i] = { mode, dis (\u062b\u0648\u0627\u0646\u064a \u0627\u0644\u062f\u064a\u0632\u0648\u0644\u0641 \u0628\u0623\u0648\u0644 \u0627\u0644\u0642\u0637\u0639\u0629 i) } \u2014 \u0628\u0646\u0641\u0633 \u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u0642\u0637\u0639 \u0639\u0644\u0649 \u0627\u0644\u062a\u0631\u0627\u0643 \u0628\u0639\u062f \u0627\u0644\u0642\u0635
function _snDissolveFix(seq, trk, span, plan, mp) {
  var tr = seq.videoTracks[trk], P = [], i, c, fd = 1 / _snFps(seq);
  for (c = 0; c < tr.clips.numItems; c++) {
    var x = tr.clips[c];
    if (!(x.start.seconds >= span[0] - 0.02 && x.end.seconds <= span[1] + 0.02 && x.end.seconds - x.start.seconds > 0.001)) continue;
    if (mp) { var xm = ''; try { xm = _snPathOf(x).path || ('#' + String(x.projectItem && x.projectItem.nodeId)); } catch (eM) {} if (xm !== mp) continue; }
    P.push(x.start.seconds);
  }
  if (P.length !== plan.length || P.length < 2) return { n: 0, note: 'pieces ' + P.length + '/' + plan.length };
  function at(st) { for (var k = 0; k < tr.clips.numItems; k++) if (Math.abs(tr.clips[k].start.seconds - st) < 0.01) return tr.clips[k]; return null; }
  function T(sec) { var t = new Time(); t.seconds = sec; return t; }
  var own = [], ext = [], head = [], n = 0;
  for (i = 0; i < P.length; i++) { own[i] = 0; ext[i] = 0; head[i] = 0; }
  for (i = 1; i < P.length; i++) {
    var D = Number(plan[i].dis) || 0; if (D <= 0) continue;
    if (fd > 0) D = Math.ceil(D / fd - 1e-3) * fd;   // على فريمات السيكونس بالضبط
    if (plan[i].mode === 'skip') { own[i] = D; n++; }
    else if (plan[i - 1].mode === 'skip') { head[i] = D; ext[i - 1] = D; n++; }
  }
  if (!n) return { n: 0 };
  // \u0627\u0644\u0635\u0648\u062a \u0628\u064a\u0636\u0644 \u0632\u064a \u0645\u0627 \u0647\u0648: \u0645\u0646\u0641\u0643 \u0631\u0628\u0637 \u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0639\u0646 \u0627\u0644\u0635\u0648\u062a \u0644\u0647\u0627\u0644\u0642\u0637\u0639
  try { for (i = 0; i < P.length; i++) { var q0 = at(P[i]); q0 && q0.setSelected(true, i === P.length - 1); } seq.unlinkSelection(); } catch (eU) {}
  try { for (i = 0; i < P.length; i++) { var q1 = at(P[i]); q1 && q1.setSelected(false, i === P.length - 1); } } catch (eS) {}
  // \u0661) \u0642\u0637\u0639\u0629 \u0627\u0644\u0645\u0630\u064a\u0639 \u0628\u0639\u062f \u0627\u0644\u062f\u064a\u0632\u0648\u0644\u0641: \u0645\u0646\u0642\u0635\u0651 \u0631\u0627\u0633\u0647\u0627 \u0648\u0645\u0646\u062d\u0627\u0641\u0638 \u0639\u0644\u0649 \u0627\u0644\u062a\u0632\u0627\u0645\u0646 \u0645\u0639 \u0627\u0644\u0635\u0648\u062a
  for (i = 0; i < P.length; i++) {
    if (!head[i]) continue;
    var y = at(P[i]); if (!y) continue;
    if (y.end.seconds - y.start.seconds <= head[i] + 0.05) { head[i] = 0; if (i > 0) ext[i - 1] = 0; continue; }
    var yin = y.inPoint.seconds;
    y.start = T(P[i] + head[i]); y.inPoint = T(yin + head[i]);
    P[i] = P[i] + head[i];
  }
  // \u0662) \u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0627\u0644\u0645\u0639\u0631\u0648\u0636: \u0628\u064a\u0628\u0644\u0651\u0634 \u0628\u0639\u062f \u0627\u0644\u062f\u064a\u0632\u0648\u0644\u0641 \u0648\u0628\u064a\u062a\u0628\u0637\u0651\u0623 \u0644\u064a\u0639\u0628\u0651\u064a \u0645\u0643\u0627\u0646\u0647
  app.enableQE();
  var qt = qe.project.getActiveSequence().getVideoTrackAt(trk);
  for (i = 0; i < P.length; i++) {
    if (!own[i] && !ext[i]) continue;
    var q = at(P[i]); if (!q) continue;
    var qs = q.start.seconds, qe2 = q.end.seconds, qi = q.inPoint.seconds;
    var lenTL = (qe2 - qs) + ext[i], lenSrc = (qe2 - qs) - own[i], sp = lenSrc / lenTL;
    var qi2 = null;
    for (var k = 0; k < qt.numItems; k++) { var it = qt.getItemAt(k); if (it.type === 'Clip' && Math.abs(it.start.secs - qs) < 0.01) qi2 = it; }
    if (!qi2) continue;
    qi2.setSpeed(sp, '', false, false, false);
    q = at(qs);
    if (ext[i]) q.end = T(qe2 + ext[i]);
    q.inPoint = T((qi + own[i]) / sp);
  }
  return { n: n };
}
// تلوين القطع اللي بلا مذيع: بريمير ما بيسمح بتغيير لون مقطع عالتايم لاين، بس المقطع الجديد بيورث لون مصدره.
// فمنعمل Subclip واحد (فيديو بس) اسمه «بلا مذيع» بلون تاني، ومنحطه مكان القطعة بنفس البداية والنهاية. الصوت ما بينلمس
var SN_NOHOST = '\u0628\u0644\u0627 \u0645\u0630\u064a\u0639', SN_TINT = 7;
function _snTint(seq, trk, ti, box) {
  try {
    if (!ti || !ti.projectItem) return null;
    if (String(ti.name) === SN_NOHOST) return ti;
    if (box.err) return null; // أول قطعة ما زبطت: ما منكمّل على الباقي
    // عليه إفكتات: بيضل متل ما هو عشان ما يضيع شغل
    if (ti.components.numItems > 2) { box.skip = (box.skip || 0) + 1; return null; }
    var it = ti.projectItem, a = ti.inPoint.seconds, b = ti.outPoint.seconds, st = ti.start.seconds, en = ti.end.seconds, dis = false, sp = 1, tr = seq.videoTracks[trk], i, c = null;
    try { dis = !!ti.disabled; } catch (e1) {}
    // شيل الديزولف بيبطّئ هالقطع شوي: منرجّع نفس السرعة بعد التلوين. (وقت البداية بالقطعة المبطّأة = وقت المصدر ÷ السرعة)
    try { sp = Number(ti.getSpeed()); } catch (e0) {}
    if (!(sp > 0)) { box.skip = (box.skip || 0) + 1; return null; }
    if (Math.abs(sp - 1) <= 0.0001) sp = 1;
    var len = en - st, srcA = a * sp, srcB = b * sp, pa = srcA, pb = sp === 1 ? srcB : srcA + len;
    if (!box.sub) {
      var mo = 0;
      try { mo = it.getOutPoint(1).seconds; } catch (e2) {}
      box.max = Math.max(mo, box.maxOut || 0, srcB);
      box.sub = it.createSubClip(SN_NOHOST, _snTime(0), _snTime(box.max), 0, 1, 0);
      if (!box.sub) return null;
      box.sub.setColorLabel(SN_TINT);
    }
    if (pb > box.max) { pa = Math.max(0, pa - (pb - box.max)); pb = box.max; }
    box.sub.setInPoint(pa, 4); box.sub.setOutPoint(pb, 4);
    tr.overwriteClip(box.sub, st);
    try { box.sub.clearInPoint(); box.sub.clearOutPoint(); } catch (e3) {}
    function find() { tr = seq.videoTracks[trk]; for (i = 0; i < tr.clips.numItems; i++) if (Math.abs(tr.clips[i].start.seconds - st) <= 0.005) return tr.clips[i]; return null; }
    c = find();
    if (c && sp !== 1) {
      app.enableQE();
      var qt = qe.project.getActiveSequence().getVideoTrackAt(trk), qi = null;
      for (i = 0; i < qt.numItems; i++) { var qx = qt.getItemAt(i); if (qx.type === 'Clip' && Math.abs(qx.start.secs - st) < 0.01) qi = qx; }
      if (qi) { qi.setSpeed(sp, '', false, false, false); c = find(); if (c) { c.inPoint = _snTime(a); c.end = _snTime(en); c = find(); } }
    }
    // لازم نفس البداية والنهاية والسرعة ونفس الصورة، وإلا بنوقف التلوين
    var sp2 = 1; try { sp2 = Number(c.getSpeed()); } catch (e5) {}
    if (c && String(c.name) === SN_NOHOST && Math.abs(c.end.seconds - en) < 0.02 && Math.abs(c.inPoint.seconds - a) < 0.05 && Math.abs(sp2 - sp) < 0.002) { try { if (dis) c.disabled = true; } catch (e4) {} box.n = (box.n || 0) + 1; return c; }
    box.err = 'tint ' + (c ? c.start.seconds + '-' + c.end.seconds + ' in ' + c.inPoint.seconds + ' sp ' + sp2 : 'none') + ' / ' + st + '-' + en + ' in ' + a + ' sp ' + sp;
    return c && String(c.name) === SN_NOHOST ? c : null;
  } catch (e9) { box.err = String(e9); return null; }
}
// كل قسم على تراك غير اللي قبله: المذيع بيضل مكانه، والمقاطع بلا مذيع بترتفع للتراك اللي فوقه. هيك المونتير بيرجّع السرعة
// أو بيمدّ الطرف أو بيعمل ديزولف من جديد بلا ما يلمس اللي جنبه. التراك اللي فوق مشغول (العنوان أو الشعار)؟ منزيد تراك جديد تحته
function _snLift(trk, span, plan, box) {
  var seq = app.project.activeSequence, tr = seq.videoTracks[trk], P = [], i, k, c, n = 0;
  for (i = 0; i < tr.clips.numItems; i++) { c = tr.clips[i]; if (c.start.seconds >= span[0] - 0.05 && c.end.seconds <= span[1] + 0.05 && c.end.seconds - c.start.seconds > 0.001) P.push(c.start.seconds); }
  if (P.length !== plan.length || P.length < 2) return 0;
  app.enableQE();
  var up = trk + 1 < seq.videoTracks.numTracks ? seq.videoTracks[trk + 1] : null, busy = !up;
  if (up) { try { if (up.isLocked()) busy = true; } catch (e0) {} for (i = 0; i < up.clips.numItems; i++) if (up.clips[i].start.seconds < span[1] - 0.001 && up.clips[i].end.seconds > span[0] + 0.001) busy = true; }
  if (busy) {
    var n0 = seq.videoTracks.numTracks; qe.project.getActiveSequence().addTracks(1, trk + 1, 0); seq = app.project.activeSequence;
    if (seq.videoTracks.numTracks !== n0 + 1) { box.liftErr = 'track'; return 0; }
  }
  for (i = 0; i < P.length; i++) {
    if (plan[i].mode !== 'skip') continue;
    var qt = qe.project.getActiveSequence().getVideoTrackAt(trk), q = null;
    for (k = 0; k < qt.numItems; k++) { var x = qt.getItemAt(k); if (String(x.type) === 'Clip' && Math.abs(x.start.secs - P[i]) < 0.01) q = x; }
    if (!q) continue;
    // ثالث قيمة = إزاحة بالوقت مش مكان: صفر
    try { q.moveToTrack(1, 0, '00:00:00:00', false); } catch (e1) { box.liftErr = String(e1); }
    up = app.project.activeSequence.videoTracks[trk + 1];
    for (k = 0; k < up.clips.numItems; k++) if (Math.abs(up.clips[k].start.seconds - P[i]) < 0.01) { n++; break; }
  }
  return n;
}
function _snCenter(c, pl, spec, val) {
  var mo = _snMotion(c); if (!mo) return 0;
  var pp = _snParam(mo, ['Position', '\u0627\u0644\u0645\u0648\u0636\u0639'], 0), sp = _snParam(mo, ['Scale', '\u0627\u0644\u062d\u062c\u0645'], 1), cp = pl.pos || [0.5, 0.5], n = 0;
  try { pp.setTimeVarying(false); pp.setValue(val(cp[0], cp[1]), true); n = 1; } catch (eC) {}
  if (spec.scale != null) try { sp.setTimeVarying(false); sp.setValue(Number(spec.scale), true); } catch (eC2) {}
  return n;
}

function sbn_apply(spec) {
  try {
    var seq = app.project.activeSequence;
    if (!seq) return _snJson({ ok: false, error: '\u0645\u0627 \u0641\u064a \u0633\u064a\u0643\u0648\u0646\u0633 \u0645\u0641\u062a\u0648\u062d.' });
    if (spec.seqId && String(seq.sequenceID) !== spec.seqId) return _snJson({ ok: false, error: '\u0627\u0644\u0633\u064a\u0643\u0648\u0646\u0633 \u0627\u0644\u0645\u0641\u062a\u0648\u062d \u0645\u0634 \u0646\u0641\u0633 \u0627\u0644\u0644\u064a \u062d\u062f\u062f\u062a \u0645\u0646\u0647 \u0627\u0644\u0643\u0644\u064a\u0628. \u0627\u0631\u062c\u0639 \u0639\u0644\u064a\u0647.' });
    var ti = _snFind(seq, spec.ref);
    // أول قسم بلا مذيع بيكون مرفوع على التراك اللي فوق
    if (!ti && spec.span && !spec.piece) ti = _snFind(seq, { track: spec.ref.track + 1, startAbs: spec.ref.startAbs });
    if (!ti) return _snJson({ ok: false, error: '\u0645\u0627 \u0644\u0642\u064a\u062a \u0627\u0644\u0643\u0644\u064a\u0628 (\u064a\u0645\u0643\u0646 \u0627\u0646\u062d\u0631\u0643 \u0623\u0648 \u0627\u0646\u062d\u0630\u0641). \u062d\u062f\u062f\u0647 \u0645\u0646 \u062c\u062f\u064a\u062f.' });
    // \u0627\u0646\u0637\u0628\u0651\u0642 \u0642\u0628\u0644 \u0648\u0627\u0646\u0642\u0635\u0651 \u0644\u0642\u0637\u0639\u061f \u0645\u0646\u062d\u062f\u0651\u062b \u0643\u0644 \u0627\u0644\u0642\u0637\u0639 (\u0646\u0641\u0633 \u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0639\u0644\u0649 \u0646\u0641\u0633 \u0627\u0644\u062a\u0631\u0627\u0643 \u062c\u0648\u0651\u0627 \u0645\u062f\u0629 \u0627\u0644\u0643\u0644\u064a\u0628 \u0627\u0644\u0623\u0635\u0644\u064a) \u2014 \u0645\u0634 \u0628\u0633 \u0627\u0644\u0623\u0648\u0644\u0649
    if (spec.span && !spec.piece) {
      var pieces = [], mp0 = '';
      mp0 = _snPathOf(ti).path || ('#' + String(ti.projectItem && ti.projectItem.nodeId));
      // القطع على تراك المذيع وعلى اللي فوقه (المرفوعة)، بترتيب الوقت
      var onT = [], pc, pt, pickP = function (o) { for (var z = 0, L = seq.videoTracks[o.t].clips; z < L.numItems; z++) if (Math.abs(L[z].start.seconds - o.s) < 0.01) return L[z]; return null; };
      onT = _snPieces(seq, mp0, spec);
      onT.sort(function (a, b) { return a.s - b.s; });
      for (pc = 0; pc < onT.length; pc++) pieces.push(onT[pc]);
      if (pieces.length > 1) {
        var tot = 0, ver = 0, er = [];
        for (var pq = 0; pq < pieces.length; pq++) {
          var pcl2 = null;
          pcl2 = pickP(pieces[pq]);
          if (!pcl2) continue;
          var a0 = pcl2.inPoint.seconds - 1, a1 = pcl2.outPoint.seconds + 1, sub = [];
          for (var kk = 0; kk < (spec.keys || []).length; kk++) if (spec.keys[kk][0] >= a0 && spec.keys[kk][0] <= a1) sub.push(spec.keys[kk]);
          var rr = eval('(' + sbn_apply({ ref: { track: pieces[pq].t, startAbs: pieces[pq].s }, seqId: spec.seqId, keys: sub, scale: spec.scale, posPixels: spec.posPixels, keepScale: spec.keepScale, piece: true }) + ')');
          tot += rr.keys || 0; ver += rr.verify || 0; if (!rr.ok && rr.error) er.push(rr.error);
        }
        // القطع بلا مذيع: ثابتة بالسنتر وبلون تاني
        var bx0 = { maxOut: 0 };
        if (spec.plan && spec.plan.length === pieces.length) {
          var W0 = Number(seq.frameSizeHorizontal), H0 = Number(seq.frameSizeVertical), v0 = function (x, y) { return spec.posPixels ? [x * W0, y * H0] : [x, y]; };
          for (pq = 0; pq < pieces.length; pq++) {
            if (spec.plan[pq].mode !== 'skip') continue;
            pcl2 = pickP(pieces[pq]);
            if (pcl2) _snCenter(_snTint(seq, pieces[pq].t, pcl2, bx0) || pcl2, spec.plan[pq], spec, v0);
          }
        }
        return _snJson({ ok: tot > 0, tint: bx0.n || 0, tintSkip: bx0.skip || 0, tintErr: bx0.err || '', keys: tot, verify: ver, cuts: 0, pieces: pieces.length, errors: er, error: tot ? '' : er.join(' | ') });
      }
    }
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
    // الحجم مع الزوم: الكيفريم الرابع بكل key = Scale (٪)
    if (spec.scaleKeys && sp) {
      try { if (up) up.setValue(true, true); } catch (eu2) {}
      try { sp.setTimeVarying(false); } catch (es0) {}
      try {
        sp.setTimeVarying(true);
        for (var si = 0; si < keys.length; si++) {
          if (keys[si][3] == null) continue;
          var tms = _snTime(keys[si][0]);
          try { sp.addKey(tms); sp.setValueAtKey(tms, Number(keys[si][3]), si === keys.length - 1); }
          catch (esk) { if (errs.length < 3) errs.push('scale: ' + String(esk)); }
        }
      } catch (es1) { errs.push('scale: ' + String(es1)); }
    }
    var got = 0; try { got = pp.getKeys().length; } catch (eg) {}
    var in0 = ti.inPoint.seconds, bx = { maxOut: ti.outPoint.seconds };
    // cut the clip on the timeline at every shot change (after the keys, so each piece keeps its own keys)
    var cutN = 0, rErr = '';
    if (spec.cuts && spec.cuts.length) {
      try {
        var inS = ti.inPoint.seconds, cSt = ti.start.seconds, cEn = ti.end.seconds;
        var tbS = 1 / _snFps(seq), sset = seq.getSettings();
        app.enableQE();
        var qs = qe.project.getActiveSequence(), qt = qs ? qs.getVideoTrackAt(spec.ref.track) : null;
        var done = [];
        for (var ci = 0; ci < spec.cuts.length && qt; ci++) {
          // أول فريم سيكونس بيعرض أول فريم من اللقطة الجديدة (لفوق مش لأقرب): التقريب لأقرب فريم كان ممكن
          // يحط القص فريم بكير لما فريمات الفيديو والسيكونس مختلفة، فيطلع فريم من اللقطة القديمة بالقطعة الجديدة
          var tt = cSt + (Number(spec.cuts[ci]) - inS);
          if (tbS > 0) tt = cSt + Math.ceil((tt - cSt) / tbS - 1e-3) * tbS;
          if (tt <= cSt + 0.03 || tt >= cEn - 0.03) continue;
          // قطعين على نفس الفريم (بعد التقريب) كانوا يعملوا قطعة طولها صفر
          var dup = false; for (var di = 0; di < done.length; di++) if (Math.abs(done[di] - tt) < tbS * 0.99) dup = true;
          if (dup) continue; done.push(tt);
          try { var tc = new Time(); tc.seconds = tt; qt.razor(tc.getFormatted(sset.videoFrameRate, sset.videoDisplayFormat)); cutN++; }
          catch (eR) { if (!rErr) rErr = String(eR); }
        }
        if (!qt) rErr = 'QE track not found';
      } catch (eQ) { rErr = String(eQ); }
    }
    var disN = 0, disNote = '';
    if (cutN && spec.plan && spec.span) { try { var mpD = ''; try { mpD = _snPathOf(ti).path || ('#' + String(ti.projectItem && ti.projectItem.nodeId)); } catch (eP) {} var dr = _snDissolveFix(app.project.activeSequence, spec.ref.track, spec.span, spec.plan, mpD); disN = dr.n; disNote = dr.note || ''; } catch (eD) { disNote = String(eD); } }
    // القطع اللي ما فيها المذيع (فيديو بالنص): بلا كيفريمات، ثابتة بالسنتر
    var cenN = 0;
    if (cutN && spec.plan && spec.span) {
      try {
        var sq2 = app.project.activeSequence, tr2 = sq2.videoTracks[spec.ref.track], PP = [];
        for (var pc = 0; pc < tr2.clips.numItems; pc++) { var xc = tr2.clips[pc]; if (xc.start.seconds >= spec.span[0] - 0.05 && xc.end.seconds <= spec.span[1] + 0.05 && xc.end.seconds - xc.start.seconds > 0.001) PP.push(xc); }
        if (PP.length === spec.plan.length) for (var pi = 0; pi < PP.length; pi++) {
          var pl = spec.plan[pi]; if (pl.mode !== 'skip') continue;
          cenN += _snCenter(_snTint(sq2, spec.ref.track, PP[pi], bx) || PP[pi], pl, spec, val);
        }
        else disNote += (disNote ? ' · ' : '') + 'center: pieces ' + PP.length + '/' + spec.plan.length;
      } catch (eCn) { disNote += ' · center: ' + String(eCn); }
    }
    var liftN = 0;
    if (cutN && spec.plan && spec.span) { try { liftN = _snLift(spec.ref.track, spec.span, spec.plan, bx); } catch (eLf) { bx.liftErr = String(eLf); } }
    return _snJson({ ok: n > 0, lift: liftN, liftErr: bx.liftErr || '', liftTo: spec.ref.track + 2, keys: n, verify: got, cuts: cutN, dis: disN, cen: cenN, disNote: disNote, razorErr: rErr, tint: bx.n || 0, tintSkip: bx.skip || 0, tintErr: bx.err || '', inPoint: in0, errors: errs, error: n ? '' : ('\u062a\u0639\u0630\u0651\u0631 \u0648\u0636\u0639 \u0627\u0644\u0643\u064a\u0641\u0631\u064a\u0645\u0627\u062a: ' + errs.join(' | ')) });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}

// \u064a\u0631\u062c\u0651\u0639 \u0627\u0644\u0643\u0644\u064a\u0628 \u0644\u0648\u0636\u0639\u0647 \u0642\u0628\u0644 \u0627\u0644\u062a\u062a\u0628\u0639 (\u0628\u064a\u0645\u0633\u062d \u0643\u064a\u0641\u0631\u064a\u0645\u0627\u062a Position \u0648\u064a\u0631\u062c\u0651\u0639 \u0627\u0644\u0642\u064a\u0645 \u0627\u0644\u0623\u0635\u0644\u064a\u0629)
// Position تبع كليب الفيديو بأوقات (وقت الميديا متل الكيفريمات) — لما الفيديو نفسه بيتحرك (تتبع مذيع مثلاً)
// spec: { ref, seqId, times:[mediaSec,...] } → { ok, pos:[[x,y],...] } بالوحدة اللي على الكليب
function sbn_posAt(spec) {
  try {
    var seq = app.project.activeSequence;
    if (!seq) return _snJson({ ok: false, error: 'no sequence' });
    if (spec.seqId && String(seq.sequenceID) !== String(spec.seqId)) return _snJson({ ok: false, error: '\u0627\u0644\u0633\u064a\u0643\u0648\u0646\u0633 \u0627\u0644\u0645\u0641\u062a\u0648\u062d \u0645\u0634 \u0646\u0641\u0633 \u0627\u0644\u0644\u064a \u0627\u0634\u062a\u063a\u0644\u062a \u0639\u0644\u064a\u0647.' });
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
// ================================================================ تتبع جامد (مكان + حجم + دوران) — متل فكرة Motion Tracker
// spec: { ref, seqId, keys:[[mediaSec, x|null, y|null, scale|null, rot|null]], posPixels, target:'motion'|'transform', shutter,
//         base:{pos,scale,rot} (قيم Motion الثابتة لما الحركة على Transform), reset:{pos,scale,rot}, clearTf }
function _snQeItem(seq, track, ti) {
  app.enableQE();
  var tr = seq.videoTracks[track], ord = -1;
  for (var c = 0; c < tr.clips.numItems; c++) if (Math.abs(tr.clips[c].start.seconds - ti.start.seconds) < 0.001) { ord = c; break; }
  var qt = qe.project.getActiveSequence().getVideoTrackAt(track), n = -1;
  for (var q = 0; q < qt.numItems; q++) { var it = qt.getItemAt(q); if (it && String(it.type) !== 'Empty') { n++; if (n === ord) return it; } }
  return null;
}
function _snTf(ti) {
  for (var i = ti.components.numItems - 1; i >= 0; i--) { var c = ti.components[i]; if (String(c.matchName) === 'AE.ADBE Geometry2' || /^(Transform|تحويل)$/i.test(String(c.displayName))) return c; }
  return null;
}
function _snKeysOn(prm, keys, col, conv) {
  if (!prm) return 0;
  var n = 0, last = -1;
  for (var j = 0; j < keys.length; j++) if (keys[j][col] != null) last = j;
  // عمود مطفي (الحجم/الدوران مش مختارين): ما منلمس كيفريماته الموجودة أبداً
  if (last < 0) return 0;
  try { prm.setTimeVarying(false); } catch (e0) {}
  prm.setTimeVarying(true);
  for (var i = 0; i < keys.length; i++) {
    if (keys[i][col] == null) continue;
    var tm = _snTime(keys[i][0]);
    try { prm.addKey(tm); prm.setValueAtKey(tm, conv(keys[i]), i === last); n++; } catch (e1) {}
  }
  return n;
}
function sbn_projPath() {
  try { return _snJson({ ok: true, path: app.project && app.project.path ? String(app.project.path) : "" }); } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
function sbn_rigid(spec) {
  try {
    var seq = app.project.activeSequence;
    if (!seq) return _snJson({ ok: false, error: 'لا يوجد سيكونس مفتوح.' });
    if (spec.seqId && String(seq.sequenceID) !== spec.seqId) return _snJson({ ok: false, error: 'السيكونس المفتوح يختلف عن الذي حدّدت منه الكليب.' });
    var ti = _snFind(seq, spec.ref);
    if (!ti) return _snJson({ ok: false, error: 'لم يُعثر على الكليب — حدّده من جديد.' });
    var mo = _snMotion(ti);
    if (!mo) return _snJson({ ok: false, error: 'لم يُعثر على Motion على الكليب.' });
    var pp = _snParam(mo, ['Position', 'الموضع'], 0), sp = _snParam(mo, ['Scale', 'الحجم'], 1);
    var up = _snParam(mo, ['Uniform Scale', 'تحجيم منتظم'], 3), rp = _snParam(mo, ['Rotation', 'الدوران'], 4);
    var W = Number(seq.frameSizeHorizontal), H = Number(seq.frameSizeVertical);
    function setFixed(prm, v) { if (!prm || v == null) return; try { prm.setTimeVarying(false); } catch (e0) {} try { prm.setValue(v, true); } catch (e1) {} }
    var tf = _snTf(ti);
    function tfReset() {
      if (!tf) return;
      setFixed(_sbProp(tf, /^Position$|الموضع/) || tf.properties[1], [0.5, 0.5]);
      setFixed(tf.properties[3], 100); setFixed(_sbProp(tf, /^Rotation$|الدوران/) || tf.properties[7], 0);
    }
    if (spec.reset) {
      setFixed(pp, spec.reset.pos); setFixed(sp, spec.reset.scale != null ? Number(spec.reset.scale) : null); setFixed(rp, spec.reset.rot != null ? Number(spec.reset.rot) : null);
      if (spec.clearTf) tfReset();
      return _snJson({ ok: true });
    }
    var keys = spec.keys || [];
    if (!keys.length) return _snJson({ ok: false, error: 'no keys' });
    function pv(k) { return spec.posPixels ? [k[1] * W, k[2] * H] : [k[1], k[2]]; }
    var n = 0, target = spec.target || 'motion';
    if (target === 'transform') {
      if (!tf) {
        var qi = _snQeItem(seq, spec.ref.track, ti), eff = null;
        try { eff = qe.project.getVideoEffectByName('Transform'); } catch (eE) {}
        if (!qi || !eff) return _snJson({ ok: false, error: 'تعذّر إضافة Transform للعنصر' });
        qi.addVideoEffect(eff); tf = _snTf(ti);
        if (!tf) return _snJson({ ok: false, error: 'أُضيف Transform لكن لم يُعثر عليه' });
      }
      // Motion ثابت، والحركة كلها على Transform (عشان الموشن بلور)
      var b = spec.base || {};
      setFixed(pp, b.pos); setFixed(sp, b.scale != null ? Number(b.scale) : null); setFixed(rp, b.rot != null ? Number(b.rot) : null);
      try { tf.properties[2].setValue(true, true); } catch (eU) {}
      var tPos = _sbProp(tf, /^Position$|الموضع/) || tf.properties[1], tRot = _sbProp(tf, /^Rotation$|الدوران/) || tf.properties[7];
      n = _snKeysOn(tPos, keys, 1, function (k) { return [k[1], k[2]]; });
      _snKeysOn(tf.properties[3], keys, 3, function (k) { return Number(k[3]); });
      _snKeysOn(tRot, keys, 4, function (k) { return Number(k[4]); });
      try { var uc = _sbProp(tf, /Shutter Angle/i, 0); if (uc && /Use/i.test(String(uc.displayName))) { uc.setValue(false, true); var sa = _sbProp(tf, /Shutter Angle/i, 1); sa && sa.setValue(Number(spec.shutter) || 180, true); } else { tf.properties[9].setValue(false, true); tf.properties[10].setValue(Number(spec.shutter) || 180, true); } } catch (eS) {}
    } else {
      if (spec.clearTf) tfReset();
      try { if (up && keys[0][3] != null) up.setValue(true, true); } catch (eu) {}
      n = _snKeysOn(pp, keys, 1, pv);
      _snKeysOn(sp, keys, 3, function (k) { return Number(k[3]); });
      _snKeysOn(rp, keys, 4, function (k) { return Number(k[4]); });
      if (!n && keys[0][1] == null) n = keys.length;
    }
    return _snJson({ ok: n > 0, keys: n, error: n ? '' : 'لم يُضَف أي كيفريم' });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
function _sbComp(ti, re) { for (var i = ti.components.numItems - 1; i >= 0; i--) if (re.test(String(ti.components[i].displayName))) return ti.components[i]; return null; }
function _sbProp(c, re, nth) { var k = 0; for (var i = 0; i < c.properties.numItems; i++) if (re.test(String(c.properties[i].displayName))) { if (k === (nth || 0)) return c.properties[i]; k++; } return null; }
// قطع نفس الفيديو جوّا حدود الكليب: على تراكه، والمرفوعة على اللي فوقه.
// المرفوعة مكانها فاضي تحتها؛ أما نسخة فوق كليب موجود تحتها فهي مش قطعة وما بتنلمس
function _snPieces(seq, mp0, spec) {
  var out = [], base = [], t, c, k;
  for (t = spec.ref.track; t <= spec.ref.track + 1 && t < seq.videoTracks.numTracks; t++) for (c = 0; c < seq.videoTracks[t].clips.numItems; c++) {
    var x = seq.videoTracks[t].clips[c], up = t > spec.ref.track, m = up ? 1 : 0.02, p = '', a = x.start.seconds, b = x.end.seconds, ov = 0;
    try { p = _snPathOf(x).path || ('#' + String(x.projectItem && x.projectItem.nodeId)); } catch (e1) {}
    if (p !== mp0 || a < spec.span[0] - m || b > spec.span[1] + m) continue;
    if (up) { for (k = 0; k < base.length; k++) ov += Math.max(0, Math.min(b, base[k][1]) - Math.max(a, base[k][0])); if (ov > (b - a) / 2) continue; }
    else base.push([a, b]);
    out.push({ s: a, t: t });
  }
  return out;
}
function sbn_reset(spec) {
  try {
    var seq = app.project.activeSequence;
    if (seq) { if (spec.seqId && String(seq.sequenceID) !== String(spec.seqId)) return _snJson({ ok: false, error: '\u0627\u0644\u0633\u064a\u0643\u0648\u0646\u0633 \u0627\u0644\u0645\u0641\u062a\u0648\u062d \u0645\u0634 \u0646\u0641\u0633 \u0627\u0644\u0644\u064a \u0627\u0634\u062a\u063a\u0644\u062a \u0639\u0644\u064a\u0647.' }); }
    var ti = seq ? _snFind(seq, spec.ref) : null;
    if (!ti) return _snJson({ ok: false, error: '\u0645\u0627 \u0644\u0642\u064a\u062a \u0627\u0644\u0643\u0644\u064a\u0628.' });
    if (spec.span && !spec.piece) {
      var ps = _snPieces(seq, _snPathOf(ti).path || ('#' + String(ti.projectItem && ti.projectItem.nodeId)), spec), er = '', q;
      if (ps.length > 1) {
        for (q = 0; q < ps.length; q++) { var rr = eval('(' + sbn_reset({ ref: { track: ps[q].t, startAbs: ps[q].s }, seqId: spec.seqId, pos: spec.pos, scale: spec.scale, piece: true }) + ')'); if (!rr.ok) er = rr.error; }
        return _snJson({ ok: !er, error: er, pieces: ps.length });
      }
    }
    var mo = _snMotion(ti);
    var pp = _snParam(mo, ['Position', '\u0627\u0644\u0645\u0648\u0636\u0639'], 0), sp = _snParam(mo, ['Scale', '\u0627\u0644\u062d\u062c\u0645'], 1);
    try { pp.setTimeVarying(false); } catch (e1) {}
    if (spec.pos) pp.setValue(spec.pos, true);
    if (spec.scale != null) { try { sp.setTimeVarying(false); } catch (e2) {} sp.setValue(Number(spec.scale), true); }
    return _snJson({ ok: true });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}

// \u064a\u062d\u0631\u0651\u0643 \u0631\u0623\u0633 \u0627\u0644\u062a\u0634\u063a\u064a\u0644 \u0644\u0648\u0642\u062a \u0645\u0639\u064a\u0651\u0646 (\u062b\u0648\u0627\u0646\u064a \u0645\u0646 \u0628\u062f\u0627\u064a\u0629 \u0627\u0644\u0633\u064a\u0643\u0648\u0646\u0633) \u0639\u0634\u0627\u0646 \u064a\u0634\u0648\u0641 \u0627\u0644\u0645\u0643\u0627\u0646 \u0627\u0644\u0644\u064a \u0636\u0627\u0639 \u0641\u064a\u0647 \u0627\u0644\u062a\u062a\u0628\u0639
// فريم السيكونس عند رأس التشغيل (متل ما هو على الشاشة) → PNG
function sbn_seqFrame(spec) {
  try {
    var seq = app.project.activeSequence; if (!seq) return _snJson({ ok: false, error: 'no sequence' });
    app.enableQE();
    var q = qe.project.getActiveSequence(), tc = '';
    try { tc = String(q.CTI.timecode); } catch (e1) {}
    if (!tc) try { tc = String(seq.getPlayerPosition().getFormatted(seq.getSettings().videoFrameRate, seq.getSettings().videoDisplayFormat)); } catch (e2) {}
    if (!tc || !q || typeof q.exportFramePNG !== 'function') return _snJson({ ok: false, error: 'exportFramePNG unavailable' });
    q.exportFramePNG(tc, spec.path);
    return _snJson({ ok: true, tc: tc });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}

function sbn_seek(sec) {
  try { var seq = app.project.activeSequence; seq.setPlayerPosition(String(Math.round((sec + _snZero(seq)) * 254016000000))); return _snJson({ ok: true }); }
  catch (e) { return _snJson({ ok: false, error: String(e) }); }
}


// ===== \u0634\u0628\u0643\u0627\u062a \u062c\u0627\u0647\u0632\u0629: \u0633\u064a\u0643\u0648\u0646\u0633 25 \u0641\u0631\u064a\u0645 \u0639\u0645\u0648\u062f\u064a + \u0627\u0644\u0641\u064a\u062f\u064a\u0648 + \u0627\u0644\u0644\u0648\u0642\u0648 + \u0627\u0644\u0633\u062a\u0631\u0627\u0628 (5 \u062b\u0648\u0627\u0646\u064a) \u0628\u0627\u0644\u0639\u0646\u0648\u0627\u0646\u060c \u0648\u0628\u0639\u062f\u064a\u0646 \u0627\u0643\u0633\u0628\u0648\u0631\u062a =====
// غير مربوط بملفه (مشروع جاي من جهاز تاني)؟ بينزل فاضي، فكأنه مش موجود
function _snOff(it) { try { return !!it.isOffline(); } catch (e) { return false; } }
function _snFindItem(root, name) {
  for (var i = 0; i < root.children.numItems; i++) {
    var it = root.children[i];
    if (it.type === ProjectItemType.BIN) { var r = _snFindItem(it, name); if (r) return r; }
    else if (String(it.name) === name && !_snOff(it)) return it;
  }
  return null;
}
// \u0642\u064a\u0645 \u0627\u0644\u0645\u0648\u0642\u0631\u062a \u0645\u0646 \u0623\u0648\u0644 \u0643\u0644\u064a\u0628 \u0645\u0633\u062a\u0639\u0645\u0644 \u0641\u064a\u0647 \u0628\u0623\u064a \u0633\u064a\u0643\u0648\u0646\u0633 (\u0639\u0634\u0627\u0646 \u064a\u0637\u0644\u0639 \u0645\u062a\u0644 \u0627\u0644\u0644\u064a \u0639\u0627\u0645\u0644\u0647 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645)
function _snRefVals(item, skipId) {
  // \u0623\u0648\u0644\u0648\u064a\u0629 \u0644\u0633\u064a\u0643\u0648\u0646\u0633 \u0627\u0633\u0645\u0647 \u0641\u064a\u0647 \u00ab\u0634\u0628\u0643\u0627\u062a\u00bb (\u0627\u0644\u0644\u064a \u0639\u0627\u0645\u0644\u0647 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645)\u060c \u0648\u0628\u0639\u062f\u064a\u0646 \u0623\u064a \u0633\u064a\u0643\u0648\u0646\u0633
  // \u0645\u0646\u062e\u0632\u0651\u0646 \u0623\u0631\u0642\u0627\u0645 \u0627\u0644\u0633\u064a\u0643\u0648\u0646\u0633\u0627\u062a \u0645\u0634 \u0627\u0644\u0633\u064a\u0643\u0648\u0646\u0633\u0627\u062a \u0646\u0641\u0633\u0647\u0627 (\u0627\u0644\u0645\u0631\u0627\u062c\u0639 \u0628\u062a\u062e\u0631\u0628 \u0628\u0640 ExtendScript)
  var bk = [[], [], []], order, s;
  for (s = 0; s < app.project.sequences.numSequences; s++) { var q = app.project.sequences[s]; if (q.sequenceID === skipId) continue; var nm = String(q.name), w = 2; if (nm.indexOf('\u0634\u0628\u0643\u0627\u062a') > -1) w = 1; if (nm === '\u0634\u0628\u0643\u0627\u062a') w = 0; bk[w].push(s); }  // (ternary \u0645\u062a\u062f\u0627\u062e\u0644 \u0628\u064a\u063a\u0644\u0637 \u0628\u0640 ExtendScript)
  order = bk[0].concat(bk[1], bk[2]);
  for (s = 0; s < order.length; s++) {
    var sq = app.project.sequences[order[s]];
    for (var t = 0; t < sq.videoTracks.numTracks; t++) {
      var tr = sq.videoTracks[t];
      for (var j = 0; j < tr.clips.numItems; j++) {
        var c = tr.clips[j];
        try { if (c.projectItem && !_snOff(c.projectItem) && String(c.name) === String(item.name) && c.getMGTComponent()) { var m = c.getMGTComponent(), v = []; for (var k = 0; k < m.properties.numItems; k++) { try { v.push(m.properties[k].getValue()); } catch (e1) { v.push(null); } } return { vals: v, item: c.projectItem }; } } catch (e2) {}
      }
    }
  }
  return null;
}
function _snPlaceMogrt(seq, t, item, startSec, endSec, noRef) {
  var tr = seq.videoTracks[t], c, nt = null, ref = noRef ? null : _snRefVals(item, seq.sequenceID);
  if (ref && ref.item) item = ref.item;
  tr.overwriteClip(item, startSec);
  for (c = 0; c < tr.clips.numItems; c++) if (Math.abs(tr.clips[c].start.seconds - startSec) < 0.02) nt = tr.clips[c];
  if (!nt) return null;
  var vals = ref && ref.vals, m = nt.getMGTComponent();
  if (vals && m) for (var k = 0; k < m.properties.numItems && k < vals.length; k++) { if (vals[k] === null) continue; try { m.properties[k].setValue(vals[k], true); } catch (e) {} }
  var e2 = new Time(); e2.seconds = endSec; nt.end = e2;
  return nt;
}
// الموقرت مش بالمشروع: من ملفه مباشرة
// \u0627\u0644\u0644\u0648\u062c\u0648 \u062f\u0627\u064a\u0645\u0627\u064b \u0623\u0628\u064a\u0636 \u0631\u0633\u0645\u064a: \u0645\u0627 \u0628\u064a\u0646\u0633\u062e \u0644\u0648\u0646\u0647 \u0645\u0646 \u0633\u064a\u0643\u0648\u0646\u0633 \u062a\u0627\u0646\u064a
function _snLogoWhite(clip) {
  try {
    var m = clip.getMGTComponent();
    for (var k = 0; m && k < m.properties.numItems; k++) {
      var p = m.properties[k], dn = String(p.displayName);
      if (dn.indexOf('\u0623\u0628\u064a\u0636') < 0 || dn.indexOf('\u0623\u0633\u0648\u062f') < 0) continue;
      for (var n = 0; n < 3 && p.getValue() !== true; n++) { p.setValue(true, true); if (p.getValue() !== true) $.sleep(200); }
      return p.getValue() === true;
    }
  } catch (e) {}
  return false;
}
function _snPlaceFile(seq, t, file, endSec) {
  var c = null;
  for (var n = 0; n < 3 && !c; n++) { if (n) $.sleep(400); try { c = typeof _sbImportMg === 'function' ? _sbImportMg(seq, new File(file).fsName, '0', t) : seq.importMGT(new File(file).fsName, 0, t, 0); } catch (e) {} }
  if (!c) return null;
  var e2 = new Time(); e2.seconds = endSec; c.end = e2;
  return c;
}
function sbn_netHas() {
  try { return _snJson({ ok: true, logo: !!_snFindItem(app.project.rootItem, 'Logo AJA'), strap: !!_snFindItem(app.project.rootItem, 'AJ - Text Strap') }); } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
function _snSetTitle(clip, lines) {
  var m = clip.getMGTComponent(), pos = 0, log = [];
  for (var k = 0; k < m.properties.numItems; k++) {
    var p = m.properties[k], dn = String(p.displayName).replace(/\s+/g, ''), raw = '';
    try { raw = String(p.getValue()); } catch (e0) { continue; }
    if (dn === '\u0639\u062f\u062f\u0627\u0644\u0623\u0633\u0637\u0631') { try { p.setValue(Math.max(0, lines.length - 1), true); } catch (e1) {} continue; }
    if (raw.charAt(0) !== '{' || raw.indexOf('textEditValue') < 0) continue;
    var want = pos < lines.length ? lines[pos] : '';
    pos++;
    if (pos > lines.length) continue;
    for (var tries = 0; tries < 4; tries++) {
      var got = '';
      try { got = _sbSetAny(p, want); } catch (e2) { got = 'ERR ' + e2; }
      if (got === want) break;
      try { $.sleep(120); } catch (e3) {}
    }
    log.push(got);
  }
  return log;
}
function _snStrapOf(seq) {
  for (var t = 1; t < seq.videoTracks.numTracks; t++) { var tr = seq.videoTracks[t]; for (var j = 0; j < tr.clips.numItems; j++) if (String(tr.clips[j].name) === 'AJ - Text Strap') return tr.clips[j]; }
  return null;
}
// spec: { video, title: [\u0633\u0637\u0631...], name }
function sbn_netBuild(spec) {
  try {
    var logo = _snFindItem(app.project.rootItem, 'Logo AJA'), strap = _snFindItem(app.project.rootItem, 'AJ - Text Strap');
    var mg = spec.mg, mgOk = function (it, p) { return it || (p && new File(p).exists); };
    if (!mgOk(logo, mg && mg.logo) || !mgOk(strap, mg && mg.strap)) return _snJson({ ok: false, error: '\u0645\u0627 \u0644\u0642\u064a\u062a ' + (!logo ? '\u00abLogo AJA\u00bb' : '') + (!logo && !strap ? ' \u0648' : '') + (!strap ? '\u00abAJ - Text Strap\u00bb' : '') + ' \u0628\u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0627\u0644\u0645\u0641\u062a\u0648\u062d. \u0627\u0641\u062a\u062d \u0645\u0634\u0631\u0648\u0639 \u0627\u0644\u0642\u0627\u0644\u0628 \u0627\u0644\u0644\u064a \u0641\u064a\u0647 \u0627\u0644\u0645\u0648\u0642\u0631\u062a\u0627\u062a \u0648\u062c\u0631\u0651\u0628.' });
    var f = new File(spec.video);
    if (!f.exists) return _snJson({ ok: false, error: '\u0645\u0644\u0641 \u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0645\u0634 \u0645\u0648\u062c\u0648\u062f.' });
    // \u0627\u0644\u0641\u064a\u062f\u064a\u0648: \u0625\u0630\u0627 \u0645\u0633\u062a\u0648\u0631\u062f \u0645\u0646 \u0642\u0628\u0644 \u0645\u0646\u0633\u062a\u0639\u0645\u0644\u0647
    var vid = null;
    (function walk(b) { for (var i = 0; i < b.children.numItems && !vid; i++) { var it = b.children[i]; if (it.type === ProjectItemType.BIN) walk(it); else { try { if (String(it.getMediaPath()) === f.fsName) vid = it; } catch (e) {} } } })(app.project.rootItem);
    if (!vid) {
      // _snFindItem بيتخطّى المجلدات، فكان ينعمل مجلد جديد كل مرة
      var bin = null;
      for (var ib = 0; ib < app.project.rootItem.children.numItems && !bin; ib++) { var bi = app.project.rootItem.children[ib]; if (bi.type === ProjectItemType.BIN && String(bi.name) === '\u0634\u0628\u0643\u0627\u062a') bin = bi; }
      if (!bin) bin = app.project.rootItem.createBin('\u0634\u0628\u0643\u0627\u062a');
      app.project.importFiles([f.fsName], true, bin, false);
      for (var i2 = 0; i2 < bin.children.numItems; i2++) { try { if (String(bin.children[i2].getMediaPath()) === f.fsName) vid = bin.children[i2]; } catch (e) {} }
    }
    if (!vid) return _snJson({ ok: false, error: '\u0645\u0627 \u0642\u062f\u0631\u062a \u0623\u0633\u062a\u0648\u0631\u062f \u0627\u0644\u0641\u064a\u062f\u064a\u0648.' });
    var before = {};
    for (var s0 = 0; s0 < app.project.sequences.numSequences; s0++) before[app.project.sequences[s0].sequenceID] = 1;
    app.project.createNewSequenceFromClips(spec.name || '\u0634\u0628\u0643\u0627\u062a', [vid]);
    var seq = null;
    for (var s1 = 0; s1 < app.project.sequences.numSequences; s1++) if (!before[app.project.sequences[s1].sequenceID]) seq = app.project.sequences[s1];
    if (!seq) return _snJson({ ok: false, error: '\u0645\u0627 \u0627\u0646\u0639\u0645\u0644 \u0627\u0644\u0633\u064a\u0643\u0648\u0646\u0633.' });
    app.project.openSequence(seq.sequenceID);
    seq = app.project.activeSequence;
    var st = seq.getSettings();
    st.videoFrameWidth = 1080; st.videoFrameHeight = 1920;
    var fr = new Time(); fr.ticks = String(254016000000 / 25); st.videoFrameRate = fr;
    seq.setSettings(st);
    seq = app.project.activeSequence;
    var vc = seq.videoTracks[0].clips[0];
    if (!vc) return _snJson({ ok: false, error: '\u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0645\u0627 \u0646\u0632\u0644 \u0639\u0644\u0649 V1.' });
    var endSec = vc.end.seconds;
    // Fill to frame: \u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0628\u064a\u063a\u0637\u064a \u0627\u0644\u0643\u0627\u062f\u0631 \u0643\u0644\u0647 (\u0623\u0641\u0642\u064a \u0628\u0633\u064a\u0643\u0648\u0646\u0633 \u0639\u0645\u0648\u062f\u064a \u2190 Scale \u0628\u064a\u0643\u0628\u0631 \u0644\u062d\u062f \u0645\u0627 \u064a\u0639\u0628\u0651\u064a \u0627\u0644\u0637\u0648\u0644)
    var fill = 100, msz = _snMediaSize(vid);
    if (msz[0] && msz[1]) {
      fill = Math.max(seq.frameSizeHorizontal / msz[0], seq.frameSizeVertical / msz[1]) * 100;
      for (var mc = 0; mc < vc.components.numItems; mc++) {
        var cm = vc.components[mc];
        if (String(cm.displayName) !== 'Motion' && String(cm.matchName) !== 'AE.ADBE Motion') continue;
        for (var mp = 0; mp < cm.properties.numItems; mp++) {
          var pp = cm.properties[mp], dn = String(pp.displayName);
          if (dn === 'Scale') pp.setValue(fill, true);
          if (dn === 'Position') pp.setValue([0.5, 0.5], true);
        }
      }
    }
    app.enableQE();
    while (seq.videoTracks.numTracks < 3) { qe.project.getActiveSequence().addTracks(1, seq.videoTracks.numTracks, 0); seq = app.project.activeSequence; }
    var sc = strap ? _snPlaceMogrt(seq, 1, strap, 0, Math.min(5, endSec)) : _snPlaceFile(seq, 1, mg.strap, Math.min(5, endSec));
    if (!sc && strap && mg && mg.strap) sc = _snPlaceFile(seq, 1, mg.strap, Math.min(5, endSec));
    var lc = logo ? _snPlaceMogrt(seq, 2, logo, 0, endSec, true) : _snPlaceFile(seq, 2, mg.logo, endSec);
    if (!lc && logo && mg && mg.logo) lc = _snPlaceFile(seq, 2, mg.logo, endSec);
    var lw = lc ? _snLogoWhite(lc) : false;
    var tl = sc && spec.title && spec.title.length ? _snSetTitle(sc, spec.title) : [];
    seq = app.project.activeSequence;
    try { var v1 = seq.videoTracks[0].clips[0]; v1.setSelected(true, true); } catch (e) {}
    return _snJson({ ok: true, seqId: seq.sequenceID, name: seq.name, end: endSec, strap: !!sc, logo: !!lc, logoWhite: lw, title: tl, fps: 254016000000 / Number(seq.getSettings().videoFrameRate.ticks), w: seq.frameSizeHorizontal, h: seq.frameSizeVertical, fill: Math.round(fill * 100) / 100 });
  } catch (e) { return _snJson({ ok: false, error: String(e) + ' @' + (e.line || '') }); }
}
// spec: { seqId, title: [..] | null, out, preset }
function sbn_netExport(spec) {
  try {
    var seq = app.project.activeSequence;
    if (!seq || (spec.seqId && seq.sequenceID !== spec.seqId)) return _snJson({ ok: false, error: '\u0627\u0641\u062a\u062d \u0633\u064a\u0643\u0648\u0646\u0633 \u0627\u0644\u0634\u0628\u0643\u0627\u062a \u0627\u0644\u0644\u064a \u0628\u0646\u064a\u062a\u0647 \u0623\u0648\u0644.' });
    var sc = _snStrapOf(seq), tl = [];
    if (sc && spec.title && spec.title.length) tl = _snSetTitle(sc, spec.title);
    var ok = seq.exportAsMediaDirect(new File(spec.out).fsName, new File(spec.preset).fsName, 0);
    if (!/no error/i.test(String(ok)) && /error|fail|invalid|unknown/i.test(String(ok))) /* النجاح بيرجع «No Error» */ return _snJson({ ok: false, error: '\u0628\u0631\u064a\u0645\u064a\u0631: ' + ok });
    return _snJson({ ok: true, res: String(ok), title: tl });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
