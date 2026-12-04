// Subtitle Builder — ثمبنيل الستوري (بيشتغل جوّا فوتوشوب). ES3 فقط.
// © ملك معتز وائل - ممنوع النسخ أو إعادة الهندسة أو التوزيع بدون إذن.
// المدخلات: ملف JSON جنب هالسكربت اسمه بالمتغير SB_THUMB_PARAMS (أو thumb_params.json):
//   { template, outPsd, outJpg, frame, lines:[...], now:bool, result }
// الخطوات: يفتح نسخة القالب، يحط اللقطة مكان الصورة، يختار الأزرق/الأحمر و٢/٣ أسطر، يكتب العنوان،
// يقيس كل سطر (من أول حرف لآخر حرف) ويطوّل/يقصّر شريطه بمقدار القطعة الخضرا يمين وشمال،
// يخفي القطع الخضرا، يحفظ PSD ويصدّر JPG للستوري بس.
// SB_THUMB_V=3
#target photoshop
(function () {
  var cTID = function (s) { return charIDToTypeID(s); }, sTID = function (s) { return stringIDToTypeID(s); };
  var P = null, log = [], resFile = null;
  function done(o) {
    o.log = log;
    if (resFile) { resFile.encoding = 'UTF-8'; resFile.open('w'); resFile.write(json(o)); resFile.close(); }
  }
  function json(v) {
    if (v === null || v === undefined) return 'null';
    if (typeof v === 'number') return isFinite(v) ? String(v) : 'null';
    if (typeof v === 'boolean') return v ? 'true' : 'false';
    if (typeof v === 'string') return '"' + v.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r') + '"';
    if (v instanceof Array) { var a = []; for (var i = 0; i < v.length; i++) a.push(json(v[i])); return '[' + a.join(',') + ']'; }
    var o = []; for (var k in v) if (v.hasOwnProperty(k)) o.push(json(k) + ':' + json(v[k])); return '{' + o.join(',') + '}';
  }
  function px(v) { return Number(String(v).replace(/[^\d.\-]/g, '')); }
  function bnd(l) { var b = l.bounds; return { l: px(b[0]), t: px(b[1]), r: px(b[2]), b: px(b[3]) }; }
  function find(parent, name) {
    for (var i = 0; i < parent.layers.length; i++) if (parent.layers[i].name === name) return parent.layers[i];
    return null;
  }
  function findRe(parent, re) {
    for (var i = 0; i < parent.layers.length; i++) if (re.test(parent.layers[i].name)) return parent.layers[i];
    return null;
  }
  function select(doc, layer) { doc.activeLayer = layer; }
  // يطوّل/يقصّر الشريط بتحريك نقاط الـ vector mask: نقاط النص الشمال بتتحرك لحالها ونقاط اليمين لحالها
  // فالزوايا المدوّرة بتضل زي ما هي (ما في مطّ). التعبئة Gradient فبتلحق الشكل.
  function shiftPill(doc, layer, L, R) {
    select(doc, layer);
    var vm = null;
    for (var i = 0; i < doc.pathItems.length; i++) if (doc.pathItems[i].kind === PathKind.VECTORMASK) { vm = doc.pathItems[i]; break; }
    if (!vm) throw new Error('no vector mask');
    var b = bnd(layer), minX = 1e9, maxX = -1e9, sp, j, pp;
    for (i = 0; i < vm.subPathItems.length; i++) {
      sp = vm.subPathItems[i];
      for (j = 0; j < sp.pathPoints.length; j++) { pp = sp.pathPoints[j]; minX = Math.min(minX, pp.anchor[0]); maxX = Math.max(maxX, pp.anchor[0]); }
    }
    var k = (maxX - minX) / Math.max(1, b.r - b.l), cx = (minX + maxX) / 2;
    var dL = (L - b.l) * k, dR = (R - b.r) * k, infos = [];
    for (i = 0; i < vm.subPathItems.length; i++) {
      sp = vm.subPathItems[i];
      var si = new SubPathInfo(); si.operation = sp.operation; si.closed = sp.closed;
      var pts = [];
      for (j = 0; j < sp.pathPoints.length; j++) {
        pp = sp.pathPoints[j];
        var d = pp.anchor[0] < cx ? dL : dR, pi = new PathPointInfo();
        pi.kind = pp.kind;
        pi.anchor = [pp.anchor[0] + d, pp.anchor[1]];
        pi.leftDirection = [pp.leftDirection[0] + d, pp.leftDirection[1]];
        pi.rightDirection = [pp.rightDirection[0] + d, pp.rightDirection[1]];
        pts.push(pi);
      }
      si.entireSubPath = pts; infos.push(si);
    }
    var tmp = doc.pathItems.add('sb_tmp_pill', infos);
    select(doc, layer);
    var dd = new ActionDescriptor(), rf = new ActionReference();
    rf.putEnumerated(cTID('Path'), cTID('Path'), sTID('vectorMask'));
    rf.putEnumerated(cTID('Lyr '), cTID('Ordn'), cTID('Trgt'));
    dd.putReference(cTID('null'), rf);
    executeAction(cTID('Dlt '), dd, DialogModes.NO);
    tmp.select();
    var md = new ActionDescriptor(), r1 = new ActionReference(), r2 = new ActionReference(), r3 = new ActionReference();
    r1.putClass(cTID('Path')); md.putReference(cTID('null'), r1);
    r2.putEnumerated(cTID('Path'), cTID('Path'), sTID('vectorMask')); md.putReference(cTID('At  '), r2);
    r3.putEnumerated(cTID('Path'), cTID('Ordn'), cTID('Trgt')); md.putReference(cTID('Usng'), r3);
    executeAction(cTID('Mk  '), md, DialogModes.NO);
    tmp.remove();
  }
  function findPhotoSlot(ab) {
    var L = findRe(ab, /^(photo|صور|image|img)/i);
    if (L) return L;
    for (var i = ab.layers.length - 1; i >= 0; i--) { var x = ab.layers[i]; if (x.typename === 'ArtLayer' && !x.isBackgroundLayer) return x; }
    return null;
  }
  function artboardRect(doc, ab) {
    try {
      select(doc, ab);
      var r = new ActionReference(); r.putEnumerated(sTID('layer'), sTID('ordinal'), sTID('targetEnum'));
      var a = executeActionGet(r).getObjectValue(sTID('artboard')).getObjectValue(sTID('artboardRect'));
      return { l: a.getDouble(sTID('left')), t: a.getDouble(sTID('top')), r: a.getDouble(sTID('right')), b: a.getDouble(sTID('bottom')) };
    } catch (e) { return bnd(ab); }
  }
  // احتياطي لو changePathDetails ما مشي: نمطّ الشكل أفقياً بس (الزوايا ممكن تنمط شوي)
  function stretch(layer, l, r) {
    var b0 = bnd(layer), w0 = b0.r - b0.l;
    if (w0 <= 0) return;
    layer.resize((r - l) / w0 * 100, 100, AnchorPosition.MIDDLELEFT);
    var b1 = bnd(layer);
    layer.translate(l - b1.l, 0);
  }

  function exportJpg(doc, AB, out) {
    var dup2 = doc.duplicate('sb_thumb_tmp', false);
    app.activeDocument = dup2;
    dup2.flatten();
    dup2.crop([UnitValue(AB.l, 'px'), UnitValue(AB.t, 'px'), UnitValue(AB.r, 'px'), UnitValue(AB.b, 'px')]);
    var jo = new JPEGSaveOptions(); jo.quality = 12; jo.embedColorProfile = true;
    dup2.saveAs(new File(out), jo, true);
    dup2.close(SaveOptions.DONOTSAVECHANGES);
    app.activeDocument = doc;
  }

  try {
    var pf = new File((typeof SB_THUMB_PARAMS !== 'undefined' && SB_THUMB_PARAMS) || (File($.fileName).path + '/thumb_params.json'));
    pf.encoding = 'UTF-8'; pf.open('r'); var raw = pf.read(); pf.close();
    P = eval('(' + raw + ')');
    resFile = new File(P.result);
    app.displayDialogs = DialogModes.NO;
    var prevUnits = app.preferences.rulerUnits; app.preferences.rulerUnits = Units.PIXELS;
    // photoOnly: بنفتح ثمبنيل جاهز (PSD) وبنبدّل اللقطة بس — النص والأشرطة بيضلوا زي ما هم
    var doc = app.open(new File(P.photoOnly ? P.outPsd : P.template));
    var ab = find(doc, 'Thumbnail story 01');
    if (!ab) throw new Error('ما لقيت Artboard اسمه «Thumbnail story 01» بالقالب');
    var AB = artboardRect(doc, ab);
    // ===== الصورة =====
    var mine = P.photoOnly ? find(ab, 'photo') : null;
    // طبقة الصورة بالقالب: بالاسم (photo/صورة) وإلا آخر طبقة عادية تحت بالأرتبورد — مكانها المخصص
    var oldPhoto = mine || findPhotoSlot(ab);
    if (P.frame) {
      if (oldPhoto) select(doc, oldPhoto); else select(doc, ab.layers[ab.layers.length - 1]);
      var pd = new ActionDescriptor();
      pd.putPath(cTID('null'), new File(P.frame));
      pd.putEnumerated(cTID('FTcs'), cTID('QCSt'), cTID('Qcsa'));
      executeAction(cTID('Plc '), pd, DialogModes.NO);
      var ph = doc.activeLayer; ph.name = 'photo';

      var pb = bnd(ph), pw = pb.r - pb.l, phh = pb.b - pb.t;
      var aw = AB.r - AB.l, ah = AB.b - AB.t;
      // المساحة المخصصة للصورة = الأرتبورد كامل (حدود طبقة الصورة المخفية بالقالب مش موثوقة)
      var SL = AB;
      aw = SL.r - SL.l; ah = SL.b - SL.t;
      var sc = Math.max(aw / pw, ah / phh) * 100 * (P.zoom || 1);
      ph.resize(sc, sc, AnchorPosition.MIDDLECENTER);
      pb = bnd(ph);
      var fx = (P.focusX == null ? 0.5 : P.focusX);
      ph.translate((SL.l + aw / 2) - (pb.l + pb.r) / 2, (SL.t + ah / 2) - (pb.t + pb.b) / 2);
      // آخر شي: نضمن إنها بنفس مكان صورة القالب بالترتيب (مش فوق العناوين)
      try {
        if (oldPhoto) ph.move(oldPhoto, ElementPlacement.PLACEBEFORE);
        else ph.move(ab.layers[ab.layers.length - 1], ElementPlacement.PLACEAFTER);
      } catch (eMv) { log.push('move: ' + eMv); }
      if (mine) mine.remove(); else if (oldPhoto) oldPhoto.visible = false;
      log.push('photo placed, scale ' + Math.round(sc) + '%');
    }
    if (P.photoOnly) {
      doc.save();
      if (P.outJpg) exportJpg(doc, AB, P.outJpg);
      if (!P.keepOpen) doc.close(SaveOptions.DONOTSAVECHANGES);
      app.preferences.rulerUnits = prevUnits;
      done({ ok: true, photoOnly: true, psd: P.outPsd, jpg: P.outJpg });
      return;
    }
    // ===== المنصة: أزرق (الرئيسية) أو أحمر (الآن) =====
    var gBlue = findRe(ab, /ازرق|BLUE/i), gRed = findRe(ab, /احمر|RED/i);
    var grp = P.now ? gRed : gBlue;
    if (!grp) throw new Error('ما لقيت مجموعة ' + (P.now ? 'الآن (احمر)' : 'الرئيسية (ازرق)'));
    if (gBlue) gBlue.visible = !P.now;
    if (gRed) gRed.visible = !!P.now;
    var lines = P.lines || [], n = lines.length;
    if (!n) throw new Error('العنوان فاضي');
    if (n > 3) throw new Error('العنوان طويل (' + n + ' أسطر) — القالب بيستوعب لحد ٣');
    var g2 = findRe(grp, /^2\s*LINE/i), g3 = findRe(grp, /^3\s*LINE/i);
    var lg = n >= 3 ? g3 : g2;
    if (!lg) throw new Error('ما لقيت مجموعة ' + (n >= 3 ? '3' : '2') + ' LINE');
    if (g2) g2.visible = lg === g2;
    if (g3) g3.visible = lg === g3;
    // ===== النص =====
    // نحفظ حالة الـ Clipping لكل طبقة قبل أي تعديل ونرجّعها متل ما كانت (ما منغيّر ألوان القالب)
    var clipState = [];
    for (var ci0 = 0; ci0 < lg.layers.length; ci0++) { var C0 = lg.layers[ci0]; if (C0.typename === 'ArtLayer') { try { clipState.push([C0, C0.grouped]); } catch (eC) {} } }
    var tl = null, strips = [], greens = [];
    for (var i = 0; i < lg.layers.length; i++) {
      var L = lg.layers[i];
      if (L.kind === LayerKind.TEXT) tl = L;
      else if (/مقياس|فسفوري|green/i.test(L.name)) greens.push(L);
      else if (/rectangle|strip|شريط/i.test(L.name)) strips.push(L);
    }
    if (!tl) throw new Error('ما لقيت طبقة نص العنوان');
    strips.sort(function (a, b) { return bnd(a).t - bnd(b).t; });
    // ممنوع نغيّر أي شي بالهوية: لا حجم بوكس النص ولا حجم الخط ولا مكانه.
    // لو سطر أطول من البوكس (فوتوشوب بيكسره لسطرين) منوقف وما منحفظ شي — المستخدم بيقصّره.
    var refD = tl.duplicate(doc, ElementPlacement.PLACEATBEGINNING);
    refD.textItem.contents = 'آلإجيـقٍ'; var rb0 = bnd(refD); refD.remove();
    var oneH = rb0.b - rb0.t, tooLong = [];
    for (var ov = 0; ov < lines.length; ov++) {
      var od = tl.duplicate(doc, ElementPlacement.PLACEATBEGINNING);
      od.textItem.contents = lines[ov];
      var obb = bnd(od); od.remove();
      if (obb.b - obb.t > oneH * 1.6) tooLong.push(ov + 1);
    }
    if (tooLong.length) {
      doc.close(SaveOptions.DONOTSAVECHANGES);
      app.preferences.rulerUnits = prevUnits;
      done({ ok: false, tooLong: tooLong, error: 'السطر ' + tooLong.join(' و ') + ' أطول من بوكس النص بالقالب — قصّره أو انقل كلمة للسطر اللي بعده (ما غيّرت شي بالقالب).' });
      return;
    }
    tl.textItem.contents = lines.join('\r');
    // ===== قياس كل سطر: نسخة من طبقة النص فيها السطر لحاله (وقبله أسطر فاضية حتى يضل بنفس مكانه) =====
    var G = 0;
    for (i = 0; i < greens.length; i++) { var gb = bnd(greens[i]); G = Math.max(G, gb.r - gb.l); }
    if (!G) G = 57;
    var pad = G + 1, used = 0, how = '';
    for (i = 0; i < strips.length; i++) {
      var st = strips[i], sb = bnd(st);
      if (i >= n) { st.visible = false; continue; }
      var dup = tl.duplicate(doc, ElementPlacement.PLACEATBEGINNING);
      var pre = ''; for (var k = 0; k < i; k++) pre += '\r';
      dup.textItem.contents = pre + lines[i];
      var tb = bnd(dup); dup.remove();
      var L2 = Math.round(tb.l - pad), R2 = Math.round(tb.r + pad);
      try { shiftPill(doc, st, L2, R2); how = 'pill'; }
      catch (eL) { stretch(st, L2, R2); how = 'stretch (' + eL + ')'; }
      st.visible = true; used++;
      log.push('line ' + (i + 1) + ': text ' + Math.round(tb.l) + '-' + Math.round(tb.r) + ' strip ' + L2 + '-' + R2 + ' ' + how);
    }
    for (i = 0; i < clipState.length; i++) { try { if (clipState[i][0].grouped !== clipState[i][1]) clipState[i][0].grouped = clipState[i][1]; } catch (eR) {} }
    // القطع الخضرا: أدوات قياس بس — بتنخفى قبل التصدير
    for (i = 0; i < greens.length; i++) greens[i].visible = false;
    // ===== حفظ PSD =====
    var so = new PhotoshopSaveOptions(); so.layers = true; so.embedColorProfile = true;
    doc.saveAs(new File(P.outPsd), so, true);
    // ===== تصدير JPG للستوري بس =====
    if (P.outJpg) exportJpg(doc, AB, P.outJpg);
    if (!P.keepOpen) doc.close(SaveOptions.DONOTSAVECHANGES);
    app.preferences.rulerUnits = prevUnits;
    done({ ok: true, lines: n, strips: used, psd: P.outPsd, jpg: P.outJpg });
  } catch (e) {
    try { done({ ok: false, error: String(e && e.message || e) + (e && e.line ? ' (line ' + e.line + ')' : '') }); } catch (e2) {}
  }
})();
