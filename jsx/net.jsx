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
function _snDissolveFix(seq, trk, span, plan) {
  var tr = seq.videoTracks[trk], P = [], i, c;
  for (c = 0; c < tr.clips.numItems; c++) { var x = tr.clips[c]; if (x.start.seconds >= span[0] - 0.02 && x.end.seconds <= span[1] + 0.02) P.push(x.start.seconds); }
  if (P.length !== plan.length || P.length < 2) return { n: 0, note: 'pieces ' + P.length + '/' + plan.length };
  function at(st) { for (var k = 0; k < tr.clips.numItems; k++) if (Math.abs(tr.clips[k].start.seconds - st) < 0.01) return tr.clips[k]; return null; }
  function T(sec) { var t = new Time(); t.seconds = sec; return t; }
  var own = [], ext = [], head = [], n = 0;
  for (i = 0; i < P.length; i++) { own[i] = 0; ext[i] = 0; head[i] = 0; }
  for (i = 1; i < P.length; i++) {
    var D = Number(plan[i].dis) || 0; if (D <= 0) continue;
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
function sbn_apply(spec) {
  try {
    var seq = app.project.activeSequence;
    if (!seq) return _snJson({ ok: false, error: '\u0645\u0627 \u0641\u064a \u0633\u064a\u0643\u0648\u0646\u0633 \u0645\u0641\u062a\u0648\u062d.' });
    if (spec.seqId && String(seq.sequenceID) !== spec.seqId) return _snJson({ ok: false, error: '\u0627\u0644\u0633\u064a\u0643\u0648\u0646\u0633 \u0627\u0644\u0645\u0641\u062a\u0648\u062d \u0645\u0634 \u0646\u0641\u0633 \u0627\u0644\u0644\u064a \u062d\u062f\u062f\u062a \u0645\u0646\u0647 \u0627\u0644\u0643\u0644\u064a\u0628. \u0627\u0631\u062c\u0639 \u0639\u0644\u064a\u0647.' });
    var ti = _snFind(seq, spec.ref);
    if (!ti) return _snJson({ ok: false, error: '\u0645\u0627 \u0644\u0642\u064a\u062a \u0627\u0644\u0643\u0644\u064a\u0628 (\u064a\u0645\u0643\u0646 \u0627\u0646\u062d\u0631\u0643 \u0623\u0648 \u0627\u0646\u062d\u0630\u0641). \u062d\u062f\u062f\u0647 \u0645\u0646 \u062c\u062f\u064a\u062f.' });
    // \u0627\u0646\u0637\u0628\u0651\u0642 \u0642\u0628\u0644 \u0648\u0627\u0646\u0642\u0635\u0651 \u0644\u0642\u0637\u0639\u061f \u0645\u0646\u062d\u062f\u0651\u062b \u0643\u0644 \u0627\u0644\u0642\u0637\u0639 (\u0646\u0641\u0633 \u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0639\u0644\u0649 \u0646\u0641\u0633 \u0627\u0644\u062a\u0631\u0627\u0643 \u062c\u0648\u0651\u0627 \u0645\u062f\u0629 \u0627\u0644\u0643\u0644\u064a\u0628 \u0627\u0644\u0623\u0635\u0644\u064a) \u2014 \u0645\u0634 \u0628\u0633 \u0627\u0644\u0623\u0648\u0644\u0649
    if (spec.span && !spec.piece) {
      var tr0 = seq.videoTracks[spec.ref.track], pieces = [], mp0 = '';
      mp0 = _snPathOf(ti).path || ('#' + String(ti.projectItem && ti.projectItem.nodeId));
      for (var pc = 0; pc < tr0.clips.numItems; pc++) {
        var pcl = tr0.clips[pc], pmp = '';
        try { pmp = _snPathOf(pcl).path || ('#' + String(pcl.projectItem && pcl.projectItem.nodeId)); } catch (e01) {}
        if (pmp === mp0 && pcl.start.seconds >= spec.span[0] - 0.02 && pcl.end.seconds <= spec.span[1] + 0.02) pieces.push(pcl.start.seconds);
      }
      if (pieces.length > 1) {
        var tot = 0, ver = 0, er = [];
        for (var pq = 0; pq < pieces.length; pq++) {
          var pcl2 = null;
          for (pc = 0; pc < tr0.clips.numItems; pc++) if (Math.abs(tr0.clips[pc].start.seconds - pieces[pq]) < 0.01) pcl2 = tr0.clips[pc];
          if (!pcl2) continue;
          var a0 = pcl2.inPoint.seconds - 1, a1 = pcl2.outPoint.seconds + 1, sub = [];
          for (var kk = 0; kk < (spec.keys || []).length; kk++) if (spec.keys[kk][0] >= a0 && spec.keys[kk][0] <= a1) sub.push(spec.keys[kk]);
          var rr = eval('(' + sbn_apply({ ref: { track: spec.ref.track, startAbs: pieces[pq] }, seqId: spec.seqId, keys: sub, scale: spec.scale, posPixels: spec.posPixels, keepScale: spec.keepScale, piece: true }) + ')');
          tot += rr.keys || 0; ver += rr.verify || 0; if (!rr.ok && rr.error) er.push(rr.error);
        }
        return _snJson({ ok: tot > 0, keys: tot, verify: ver, cuts: 0, pieces: pieces.length, errors: er, error: tot ? '' : er.join(' | ') });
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
    var disN = 0, disNote = '';
    if (cutN && spec.plan && spec.span) { try { var dr = _snDissolveFix(app.project.activeSequence, spec.ref.track, spec.span, spec.plan); disN = dr.n; disNote = dr.note || ''; } catch (eD) { disNote = String(eD); } }
    return _snJson({ ok: n > 0, keys: n, verify: got, cuts: cutN, dis: disN, disNote: disNote, razorErr: rErr, inPoint: ti.inPoint.seconds, errors: errs, error: n ? '' : ('\u062a\u0639\u0630\u0651\u0631 \u0648\u0636\u0639 \u0627\u0644\u0643\u064a\u0641\u0631\u064a\u0645\u0627\u062a: ' + errs.join(' | ')) });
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
  try { prm.setTimeVarying(false); } catch (e0) {}
  var n = 0, last = -1;
  for (var j = 0; j < keys.length; j++) if (keys[j][col] != null) last = j;
  if (last < 0) return 0;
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
    if (!seq) return _snJson({ ok: false, error: 'ما في سيكونس مفتوح.' });
    if (spec.seqId && String(seq.sequenceID) !== spec.seqId) return _snJson({ ok: false, error: 'السيكونس المفتوح مش نفس اللي حددت منه الكليب.' });
    var ti = _snFind(seq, spec.ref);
    if (!ti) return _snJson({ ok: false, error: 'ما لقيت الكليب — حدده من جديد.' });
    var mo = _snMotion(ti);
    if (!mo) return _snJson({ ok: false, error: 'ما لقيت Motion على الكليب.' });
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
        if (!tf) return _snJson({ ok: false, error: 'Transform انضاف بس ما لقيته' });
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
    return _snJson({ ok: n > 0, keys: n, error: n ? '' : 'ما انحط ولا كيفريم' });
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
          // overwriteClip بيحط الصوت المرتبط على تراك الصوت بنفس الرقم — لازم يكون فاضي كمان، وإلا بيكتب فوق صوت أصلي
          if (!busy && t < seq.audioTracks.numTracks) { var atk = seq.audioTracks[t]; for (j = 0; j < atk.clips.numItems; j++) { var c2 = atk.clips[j]; if (c2.end.seconds > sa + 0.001 && c2.start.seconds < sb - 0.001) { busy = true; break; } } }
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
        // منحط بس المقطع المطلوب (in/out على عنصر المشروع) — وإلا بينحط الملف كله وبيكتب فوق كليبات بعد المقطع
        var oldIn = null, oldOut = null; try { oldIn = pi.getInPoint(); oldOut = pi.getOutPoint(); } catch (eio) {}
        var tIn = new Time(), tOut = new Time(); tIn.seconds = ma; tOut.seconds = mb;
        try { pi.setOutPoint(tOut, 4); pi.setInPoint(tIn, 4); pi.setOutPoint(tOut, 4); } catch (eset) {}
        try { seq.videoTracks[tk].overwriteClip(pi, sa); }
        finally { try { if (oldIn && oldOut) { pi.setOutPoint(oldOut, 4); pi.setInPoint(oldIn, 4); pi.setOutPoint(oldOut, 4); } else { pi.clearInPoint(4); pi.clearOutPoint(4); } } catch (erst) {} }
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
    var seq = app.project.activeSequence; if (!seq) return _snJson({ ok: false, error: 'no sequence' });
    if (spec.seqId && String(seq.sequenceID) !== String(spec.seqId)) return _snJson({ ok: false, error: '\u0627\u0644\u0633\u064a\u0643\u0648\u0646\u0633 \u0627\u0644\u0645\u0641\u062a\u0648\u062d \u0645\u0634 \u0646\u0641\u0633 \u0627\u0644\u0644\u064a \u0627\u0634\u062a\u063a\u0644\u062a \u0639\u0644\u064a\u0647.' });
    var ti = _snFind(seq, spec.ref), n = 0;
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
    if (seq) { if (spec.seqId && String(seq.sequenceID) !== String(spec.seqId)) return _snJson({ ok: false, error: '\u0627\u0644\u0633\u064a\u0643\u0648\u0646\u0633 \u0627\u0644\u0645\u0641\u062a\u0648\u062d \u0645\u0634 \u0646\u0641\u0633 \u0627\u0644\u0644\u064a \u0627\u0634\u062a\u063a\u0644\u062a \u0639\u0644\u064a\u0647.' }); }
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
function _snFindItem(root, name) {
  for (var i = 0; i < root.children.numItems; i++) {
    var it = root.children[i];
    if (it.type === ProjectItemType.BIN) { var r = _snFindItem(it, name); if (r) return r; }
    else if (String(it.name) === name) return it;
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
        try { if (c.projectItem && String(c.name) === String(item.name) && c.getMGTComponent()) { var m = c.getMGTComponent(), v = []; for (var k = 0; k < m.properties.numItems; k++) { try { v.push(m.properties[k].getValue()); } catch (e1) { v.push(null); } } return { vals: v, item: c.projectItem }; } } catch (e2) {}
      }
    }
  }
  return null;
}
function _snPlaceMogrt(seq, t, item, startSec, endSec) {
  var tr = seq.videoTracks[t], c, nt = null, ref = _snRefVals(item, seq.sequenceID);
  if (ref && ref.item) item = ref.item;
  tr.overwriteClip(item, startSec);
  for (c = 0; c < tr.clips.numItems; c++) if (Math.abs(tr.clips[c].start.seconds - startSec) < 0.02) nt = tr.clips[c];
  if (!nt) return null;
  var vals = ref && ref.vals, m = nt.getMGTComponent();
  if (vals && m) for (var k = 0; k < m.properties.numItems && k < vals.length; k++) { if (vals[k] === null) continue; try { m.properties[k].setValue(vals[k], true); } catch (e) {} }
  var e2 = new Time(); e2.seconds = endSec; nt.end = e2;
  return nt;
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
    if (!logo || !strap) return _snJson({ ok: false, error: '\u0645\u0627 \u0644\u0642\u064a\u062a ' + (!logo ? '\u00abLogo AJA\u00bb' : '') + (!logo && !strap ? ' \u0648' : '') + (!strap ? '\u00abAJ - Text Strap\u00bb' : '') + ' \u0628\u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0627\u0644\u0645\u0641\u062a\u0648\u062d. \u0627\u0641\u062a\u062d \u0645\u0634\u0631\u0648\u0639 \u0627\u0644\u0642\u0627\u0644\u0628 \u0627\u0644\u0644\u064a \u0641\u064a\u0647 \u0627\u0644\u0645\u0648\u0642\u0631\u062a\u0627\u062a \u0648\u062c\u0631\u0651\u0628.' });
    var f = new File(spec.video);
    if (!f.exists) return _snJson({ ok: false, error: '\u0645\u0644\u0641 \u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0645\u0634 \u0645\u0648\u062c\u0648\u062f.' });
    // \u0627\u0644\u0641\u064a\u062f\u064a\u0648: \u0625\u0630\u0627 \u0645\u0633\u062a\u0648\u0631\u062f \u0645\u0646 \u0642\u0628\u0644 \u0645\u0646\u0633\u062a\u0639\u0645\u0644\u0647
    var vid = null;
    (function walk(b) { for (var i = 0; i < b.children.numItems && !vid; i++) { var it = b.children[i]; if (it.type === ProjectItemType.BIN) walk(it); else { try { if (String(it.getMediaPath()) === f.fsName) vid = it; } catch (e) {} } } })(app.project.rootItem);
    if (!vid) {
      var bin = _snFindItem(app.project.rootItem, '\u0634\u0628\u0643\u0627\u062a');
      if (!bin || bin.type !== ProjectItemType.BIN) bin = app.project.rootItem.createBin('\u0634\u0628\u0643\u0627\u062a');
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
    var sc = _snPlaceMogrt(seq, 1, strap, 0, Math.min(5, endSec));
    var lc = _snPlaceMogrt(seq, 2, logo, 0, endSec);
    var tl = sc && spec.title && spec.title.length ? _snSetTitle(sc, spec.title) : [];
    seq = app.project.activeSequence;
    try { var v1 = seq.videoTracks[0].clips[0]; v1.setSelected(true, true); } catch (e) {}
    return _snJson({ ok: true, seqId: seq.sequenceID, name: seq.name, end: endSec, strap: !!sc, logo: !!lc, title: tl, fps: 254016000000 / Number(seq.getSettings().videoFrameRate.ticks), w: seq.frameSizeHorizontal, h: seq.frameSizeVertical, fill: Math.round(fill * 100) / 100 });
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
    return _snJson({ ok: true, res: String(ok), title: tl });
  } catch (e) { return _snJson({ ok: false, error: String(e) }); }
}
