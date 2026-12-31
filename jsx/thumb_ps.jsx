// Subtitle Builder — ثمبنيل الستوري (بيشتغل جوّا فوتوشوب). ES3 فقط.
// © ملك معتز وائل - ممنوع النسخ أو إعادة الهندسة أو التوزيع بدون إذن.
// المدخلات: ملف JSON جنب هالسكربت اسمه بالمتغير SB_THUMB_PARAMS (أو thumb_params.json):
//   { template, outJpg, frame, lines:[...], now:bool, center:bool, result }
// الخطوات: يفتح نسخة القالب، يحط اللقطة مكان الصورة، يختار الأزرق/الأحمر و٢/٣ أسطر، يكتب العنوان،
// يقيس كل سطر (من أول حرف لآخر حرف) ويطوّل/يقصّر شريطه بمقدار القطعة الخضرا يمين وشمال،
// يخفي القطع الخضرا ويصدّر JPG للستوري بس. القالب نفسه ما بينحفظ أبداً (ولا في PSD لكل ثمبنيل).
// SB_THUMB_V=37
#target photoshop
(function () {
  var cTID = function (s) { return charIDToTypeID(s); }, sTID = function (s) { return stringIDToTypeID(s); };
  var P = null, log = [], resFile = null, doc = null, GUIDES = null;
  var BOARD = 'Thumbnail story 01'; // اللوحة: الستوري (طولي) أو HD (يوتيوب عرضي) حسب P.board
  var SQ_RESTORE = null, TPL_TMP = null; // TPL_TMP: نسخة مؤقتة من القالب (لما الفتح المباشر فشل) — بتنمسح بالآخر
  var TPL_HIST = '', WORK = null, MARKS = null; // TPL_HIST: بصمة القالب المفتوح (للسرعة) · WORK: ملف الشغل اللي ضل مفتوح · MARKS: مكان المقاييس الفسفورية
  var PSD_ERR = '';
  function done(o) {
    if (PSD_ERR) o.psdError = PSD_ERR;
    try { if (SQ_RESTORE) SQ_RESTORE(); } catch (eR) {}
    try { if (TPL_TMP && TPL_TMP.exists) TPL_TMP.remove(); } catch (eT) {}
    o.log = log;
    if (GUIDES) o.guides = GUIDES;
    if (TPL_HIST) o.tplHist = TPL_HIST;
    if (WORK) o.work = WORK;
    if (MARKS) o.marks = MARKS;
    if (!resFile) return;
    // كتابة على ملف جانبي وبعدين إعادة تسمية: اللوحة ما بتقرا نتيجة نصها مكتوب
    var txt = json(o), part = new File(resFile.fsName + '.part'), nm = resFile.name;
    try {
      part.encoding = 'UTF-8'; part.open('w'); part.write(txt); part.close();
      if (resFile.exists) resFile.remove();
      if (part.rename(nm)) return;
    } catch (eW) {}
    resFile.encoding = 'UTF-8'; resFile.open('w'); resFile.write(txt); resFile.close();
  }
  // بصمة سجل الخطوات بالملف: لو تغيّرت، حدا اشتغل عليه (المستخدم) فما منعيد استخدامه
  function histSig(d) { try { return d.historyStates.length + '|' + String(d.activeHistoryState.name); } catch (e) { return ''; } }
  function json(v) {
    if (v === null || v === undefined) return 'null';
    if (typeof v === 'number') return isFinite(v) ? String(v) : 'null';
    if (typeof v === 'boolean') return v ? 'true' : 'false';
    if (typeof v === 'string') return '"' + v.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/[\u0000-\u001f\u2028\u2029]/g, function (ch) { var h = ch.charCodeAt(0).toString(16); return '\\u' + '0000'.substr(h.length) + h; }) + '"';
    if (v instanceof Array) { var a = []; for (var i = 0; i < v.length; i++) a.push(json(v[i])); return '[' + a.join(',') + ']'; }
    var o = []; for (var k in v) if (v.hasOwnProperty(k)) o.push(json(k) + ':' + json(v[k])); return '{' + o.join(',') + '}';
  }
  function px(v) { return Number(String(v).replace(/[^\d.\-]/g, '')); }
  function bnd(l) { var b = l.bounds; return { l: px(b[0]), t: px(b[1]), r: px(b[2]), b: px(b[3]) }; }
  // تبديل لملف تاني وراجع: بيجبر الفوتوشوب يحدّث حدود الطبقات (layer.bounds بترجع قديمة أحياناً بعد Place/تكبير/نقل،
  // فكانت الصورة تنزاح لطرف الثمبنيل وتضيع وضعية المستخدم لما يتغيّر العنوان أو اللون)
  function refreshDoc(d) {
    try {
      for (var i = 0; i < app.documents.length; i++) if (app.documents[i] !== d) { app.activeDocument = app.documents[i]; break; }
    } catch (e) {}
    try { app.activeDocument = d; } catch (e2) {}
  }
  // الطبقة بالـ ID تبعها (ActionManager): مرجع الـ DOM لطبقة الصورة ممكن يأشّر على طبقة تانية بعد نقلها جوّا الأرتبورد
  // (خاصة لما في ملفات تانية مفتوحة بنفس طبقات القالب) — فالتكبير والتحريك كانوا يروحوا لطبقة غلط والصورة تضل على الطرف
  function curLayerId() {
    try { var r = new ActionReference(); r.putEnumerated(sTID('layer'), sTID('ordinal'), sTID('targetEnum')); return executeActionGet(r).getInteger(sTID('layerID')); } catch (e) { return 0; }
  }
  function layerById(d, id) {
    if (!id) return null;
    try {
      var r = new ActionReference(); r.putIdentifier(sTID('layer'), id);
      var ds = new ActionDescriptor(); ds.putReference(sTID('null'), r); ds.putBoolean(sTID('makeVisible'), false);
      executeAction(sTID('select'), ds, DialogModes.NO);
      var L = d.activeLayer;
      return curLayerId() === id ? L : null;
    } catch (e) { return null; }
  }
  // تشخيص: محتوى وصف طبقة (ActionManager) كسطور «مفتاح=قيمة» — لنعرف وين الفوتوشوب حاطط نتائج Generative Fill التلاتة
  function dumpDesc(d, depth, pre, out) {
    for (var i = 0; i < d.count && out.length < 160; i++) {
      var k = d.getKey(i), nm = '', t = null, v = '';
      try { nm = typeIDToStringID(k) || typeIDToCharID(k); } catch (eN) { nm = String(k); }
      try {
        t = d.getType(k);
        if (t == DescValueType.STRINGTYPE) v = '"' + String(d.getString(k)).slice(0, 60) + '"';
        else if (t == DescValueType.INTEGERTYPE) v = d.getInteger(k);
        else if (t == DescValueType.DOUBLETYPE) v = Math.round(d.getDouble(k));
        else if (t == DescValueType.UNITDOUBLE) v = Math.round(d.getUnitDoubleValue(k));
        else if (t == DescValueType.REFERENCETYPE) v = 'ref';
        else if (t == DescValueType.RAWTYPE) v = 'raw';
        else if (t == DescValueType.BOOLEANTYPE) v = d.getBoolean(k);
        else if (t == DescValueType.ENUMERATEDTYPE) v = typeIDToStringID(d.getEnumerationValue(k));
        else if (t == DescValueType.OBJECTTYPE) { v = '{' + typeIDToStringID(d.getObjectType(k)) + '}'; if (depth < 3) dumpDesc(d.getObjectValue(k), depth + 1, pre + nm + '.', out); }
        else if (t == DescValueType.LISTTYPE) { var L = d.getList(k); v = '[' + L.count + ']'; if (depth < 3 && L.count && L.getType(0) == DescValueType.OBJECTTYPE) dumpDesc(L.getObjectValue(0), depth + 1, pre + nm + '[0].', out); }
        else v = String(t);
      } catch (eV) { v = 'err'; }
      out.push(pre + nm + '=' + v);
    }
    return out;
  }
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
    // ما منمسح الماسك ونعيده (هيك التدرّج/الشفافية تبع الشريط بينحسب على الصفحة كلها وبيطلع الشريط صافي).
    // بدالها: طبقة Fill جديدة بنفس التعبئة على الشكل الجديد (التدرّج بينحسب على حدود الشريط متل القالب) ومنشيل القديمة.
    select(doc, layer);
    var gr = new ActionReference(); gr.putEnumerated(sTID('layer'), sTID('ordinal'), sTID('targetEnum'));
    var al = executeActionGet(gr).getList(sTID('adjustment'));
    var nm = layer.name, op = layer.opacity, fo = layer.fillOpacity, bm = layer.blendMode, vis = layer.visible;
    var tmp = doc.pathItems.add('sb_tmp_pill', infos);
    tmp.select();
    var cd = new ActionDescriptor(); cd.putObject(sTID('type'), al.getObjectType(0), al.getObjectValue(0));
    var mk = new ActionDescriptor(), rr = new ActionReference(); rr.putClass(sTID('contentLayer'));
    mk.putReference(sTID('null'), rr); mk.putObject(sTID('using'), sTID('contentLayer'), cd);
    executeAction(sTID('make'), mk, DialogModes.NO);
    var nl = doc.activeLayer;
    try { tmp.remove(); } catch (eT) {}
    if (nl === layer || nl.kind !== layer.kind) throw new Error('fill layer not created');
    layer.remove();
    nl.name = nm; nl.opacity = op; nl.fillOpacity = fo; nl.blendMode = bm; nl.visible = vis;
    return nl;
  }
  // الشريط بالقالب «Live Shape» (مستطيل مدوّر بنصف قطر ثابت من الهوية). منغيّر عرضه بالـ transform على نفس الطبقة:
  // فوتوشوب بيخلّي الكيرف دائري زي ما هو، والطبقة بتضل Live Shape — فلما المستخدم يشدّها بإيده كمان ما بينمطّ الكيرف.
  function isLive(doc, layer) {
    select(doc, layer);
    try { var r = new ActionReference(); r.putEnumerated(sTID('layer'), sTID('ordinal'), sTID('targetEnum')); return executeActionGet(r).hasKey(sTID('keyOriginType')); } catch (e) { return false; }
  }
  function fitLive(doc, layer, L, R) {
    var b0 = bnd(layer), w0 = b0.r - b0.l;
    if (w0 <= 0) throw new Error('empty strip');
    layer.resize((R - L) / w0 * 100, 100, AnchorPosition.MIDDLERIGHT);
    var b1 = bnd(layer);
    if (Math.abs(b1.r - R) > 0.5) layer.translate(R - b1.r, 0);
    b1 = bnd(layer);
    if (Math.abs(b1.l - L) > 2 || Math.abs(b1.r - R) > 2) throw new Error('fit ' + Math.round(b1.l) + '-' + Math.round(b1.r));
    return layer;
  }
  function findPhotoSlot(ab) {
    var L = findRe(ab, /^(photo|صور|image|img)/i);
    if (L) return L;
    for (var i = ab.layers.length - 1; i >= 0; i--) { var x = ab.layers[i]; if (x.typename === 'ArtLayer' && !x.isBackgroundLayer) return x; }
    return null;
  }
  function artboardRect(doc, ab) {
    if (P && P.board === 'debate') return { l: 0, t: 0, r: px(doc.width), b: px(doc.height) };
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

  // تحديد الشخص من ملف اللقطة نفسه (كامل — مش بس الجزء اللي جوّا الكانفس) ← حدود الجسم + حدود الراس (أعلى ١٥٪ من الجسم — بدون كتاف)
  // حجم ملف الصورة الأصلي بالبكسل
  // الصورة مفتوحة أصلًا عند المستخدم: منشتغل على نسخة، حتى ما نسكّر شغله بلا حفظ
  function openCopy(path) {
    var want = String(new File(path).fsName);
    for (var i = 0; i < app.documents.length; i++) { var d = app.documents[i], fp = ''; try { fp = String(d.fullName.fsName); } catch (e) {} if (fp === want) { app.activeDocument = d; return d.duplicate(); } }
    return app.open(new File(path));
  }
  function imgSize(path) {
    var cur = app.activeDocument, fd = null;
    try { fd = openCopy(path); var o = { W: px(fd.width), H: px(fd.height) }; fd.close(SaveOptions.DONOTSAVECHANGES); app.activeDocument = cur; return o; }
    catch (e) { try { if (fd) fd.close(SaveOptions.DONOTSAVECHANGES); } catch (e2) {} try { app.activeDocument = cur; } catch (e3) {} return null; }
  }
  function subjectInFile(path) {
    var cur = app.activeDocument, fd = null;
    try {
      fd = openCopy(path);
      var W = px(fd.width), H = px(fd.height);
      executeAction(sTID('autoCutout'), new ActionDescriptor(), DialogModes.NO);
      var b0 = fd.selection.bounds, S = { l: px(b0[0]), t: px(b0[1]), r: px(b0[2]), b: px(b0[3]) };
      var hb = S.t + (S.b - S.t) * 0.15, Hd = null;
      try {
        fd.selection.select([[0, S.t], [W, S.t], [W, hb], [0, hb]], SelectionType.INTERSECT);
        var h0 = fd.selection.bounds; Hd = { l: px(h0[0]), t: px(h0[1]), r: px(h0[2]), b: px(h0[3]) };
      } catch (eH) {}
      fd.close(SaveOptions.DONOTSAVECHANGES); fd = null;
      app.activeDocument = cur;
      return { W: W, H: H, S: S, Hd: Hd };
    } catch (e) {
      try { if (fd) fd.close(SaveOptions.DONOTSAVECHANGES); } catch (e2) {}
      app.activeDocument = cur;
      return null;
    }
  }
  // سنتر الشخص: الراس بنص الأرتبورد بالظبط (مش مربع الجسم — الكتف/الإيد بتشدّه لجهة).
  // لو الشخص لازق على طرف اللقطة وما في مجال يوصل للنص بدون فراغ، منكبّر شوي (لحد ١.٤×).
  // الصورة لازم تضل مغطية الأرتبورد كامل.
  // subj: الشخص الأساسي محسوب برّا (Vision على الماك — بيختار المتحدث لو في كذا شخص باللقطة)
  function centerSubject(doc, ph, SL, frame, subj) {
    // ملاحظة: ExtendScript بيغلط بالـ ternary المتداخل — if عادي
    var pb = bnd(ph), S = null, Hd = null, how = 'file', info = null;
    if (subj && subj.W > 0) { info = subj; how = 'vision'; }
    else if (frame) info = subjectInFile(frame);
    if (info && info.W > 0) {
      var k = (pb.r - pb.l) / info.W, m = function (r) { return r ? { l: pb.l + r.l * k, r: pb.l + r.r * k, t: pb.t + r.t * k, b: pb.t + r.b * k } : null; };
      S = m(info.S); Hd = m(info.Hd);
    } else {
      how = 'doc';
      select(doc, ph);
      try { doc.selection.deselect(); } catch (e0) {}
      try { executeAction(sTID('autoCutout'), new ActionDescriptor(), DialogModes.NO); }
      catch (e1) { return 'subject: ما انحدد (' + e1 + ')'; }
      try { var sb0 = doc.selection.bounds; S = { l: px(sb0[0]), t: px(sb0[1]), r: px(sb0[2]), b: px(sb0[3]) }; } catch (e2) { return 'subject: فاضي'; }
      try { doc.selection.deselect(); } catch (e3) {}
    }
    var aw = SL.r - SL.l, ah = SL.b - SL.t, cxA = SL.l + aw / 2, sh = S.b - S.t;
    if ((S.r - S.l) < aw * 0.05 || sh < ah * 0.05) return 'subject: صغير كتير — تركت الصورة بالنص';
    var tgt = Hd && (Hd.r - Hd.l) > 4 ? Hd : S, cxT = (tgt.l + tgt.r) / 2;
    var c = { x: (pb.l + pb.r) / 2, y: (pb.t + pb.b) / 2 };
    var at = function (v, z, ax) { return c[ax] + (v - c[ax]) * z; };
    // تكبير: الأساس لو الشخص صغير، وبعدين زيادة لحد ما الراس يقدر يوصل للنص (أقصى ١.٤)
    // ممنوع تكبير أو تصغير: بس تحريك. والصورة ما بتطلع عن حدود الأرتبورد لو بتغطيه
    var z = 1, lo, hi;
    var pb2 = bnd(ph), sT = S.t, sB = S.b;
    var clampMv = function (v, a0, a1, b0, b1) { return (b1 - b0) >= (a1 - a0) ? Math.max(a1 - b1, Math.min(a0 - b0, v)) : (a0 + a1) / 2 - (b0 + b1) / 2; };
    var dx = clampMv(cxA - cxT, SL.l, SL.r, pb2.l, pb2.r);
    // عمودي: لو الشخص أقصر من الكادر، راسه تحت الحافة بـ ٨٪
    var dy = (sB - sT) < ah * 0.92 ? (SL.t + ah * 0.08) - sT : 0;
    dy = clampMv(dy, SL.t, SL.b, pb2.t, pb2.b);
    ph.translate(Math.round(dx), Math.round(dy));
    var miss = Math.round(cxA - (cxT + dx));
    return 'subject(' + how + ') head ' + Math.round(tgt.l) + '-' + Math.round(tgt.r) + ' moved ' + Math.round(dx) + ',' + Math.round(dy) + (z > 1.001 ? ' zoom ' + z.toFixed(2) : '') + (miss ? ' off ' + miss + 'px (طرف اللقطة)' : ' centred');
  }

  function exportJpg(doc, AB, out) {
    // فوتوشوب بيوسّع/بيزيح الكانفس بملفات الأرتبوردات (النسخ والدمج)، فالقص بإحداثيات قديمة كان يطلع جنب الستوري.
    // هلّق: حدود الأرتبورد من نفس الملف وقت التصدير، ونسخ مدموج (Copy Merged) للمنطقة لملف جديد بحجمها بالظبط
    var ab0 = find(doc, BOARD), R = ab0 ? artboardRect(doc, ab0) : AB;
    var W = Math.round(R.r - R.l), H = Math.round(R.b - R.t);
    app.activeDocument = doc;
    doc.selection.select([[R.l, R.t], [R.r, R.t], [R.r, R.b], [R.l, R.b]]);
    doc.selection.copy(true);
    doc.selection.deselect();
    var nd = app.documents.add(UnitValue(W, 'px'), UnitValue(H, 'px'), doc.resolution, 'sb_thumb_tmp', NewDocumentMode.RGB, DocumentFill.WHITE);
    app.activeDocument = nd;
    nd.paste();
    var pl = nd.activeLayer, pb2 = bnd(pl);
    // اللصق بيوسّط؛ منرجّعه لمكانه بالظبط (زاوية فوق شمال)
    pl.translate(-pb2.l, -pb2.t);
    nd.flatten();
    var jo = new JPEGSaveOptions(); jo.quality = 12; jo.embedColorProfile = true;
    nd.saveAs(new File(out), jo, true);
    nd.close(SaveOptions.DONOTSAVECHANGES);
    app.activeDocument = doc;
  }
  // سبب فشل Generative Fill بكلام مفهوم
  function gfReason(e) {
    var m = String(e && e.message || e);
    var why = /sign|log ?in|account|entitle|تسجيل/i.test(m) ? 'سجّل الدخول بحساب Adobe في الفوتوشوب' :
      /credit|quota|limit|رصيد/i.test(m) ? 'نفد رصيد Generative Fill في حساب Adobe' :
      /guideline|policy|violat|إرشاد/i.test(m) ? 'رفضت Adobe النتيجة حسب إرشادات المحتوى (يحدث مع بعض الصور)' :
      /network|internet|connect|offline|server|timeout|اتصال/i.test(m) ? 'مشكلة اتصال بخوادم Adobe' : '';
    return 'لم ينجح Generative Fill' + (why ? ' (' + why + ')' : '') + ': ' + m;
  }
  // الصورة بالمكان والحجم اللي حدّده المستخدم بالظبط (بكسل الأرتبورد)
  function fitRect(ph, SL, R) {
    refreshDoc(app.activeDocument);
    var rb = bnd(ph), rsc = R.w / Math.max(1, rb.r - rb.l) * 100;
    if (Math.abs(rsc - 100) > 0.01) ph.resize(rsc, rsc, AnchorPosition.MIDDLECENTER);
    for (var ri = 0; ri < 4; ri++) {
      refreshDoc(app.activeDocument);
      rb = bnd(ph);
      var rdx = Math.round(SL.l + R.l - rb.l), rdy = Math.round(SL.t + R.t - rb.t);
      if (!rdx && !rdy) break;
      ph.translate(rdx, rdy);
    }
    log.push('photo rect ' + Math.round(R.l) + ',' + Math.round(R.t) + ' ' + Math.round(R.w) + 'x' + Math.round(R.h));
  }
  // نسخة PSD من الشغل (بطبقاتها) — بس الأرتبورد المطلوب، و«as copy» حتى ملف الشغل نفسه ما يتغيّر
  function savePsd(doc, AB, out) {
    var sd = null;
    try {
      sd = doc.duplicate('sb_story_psd', false);
      app.activeDocument = sd;
      for (var q = sd.layers.length - 1; q >= 0; q--) {
        var lq = sd.layers[q];
        if (lq.name === BOARD) continue;
        (function unl(L) { try { L.allLocked = false; } catch (e1) {} try { L.positionLocked = false; L.transparentPixelsLocked = false; L.pixelsLocked = false; } catch (e2) {} if (L.layers) for (var z = 0; z < L.layers.length; z++) unl(L.layers[z]); })(lq);
        try { lq.remove(); } catch (eRm) {
          // Artboard ما بينشال بـ remove() — منحدّده ومنمسحه بأمر Delete
          try {
            select(sd, lq);
            var dd = new ActionDescriptor(), rf = new ActionReference();
            rf.putEnumerated(sTID('layer'), sTID('ordinal'), sTID('targetEnum')); dd.putReference(sTID('null'), rf);
            executeAction(sTID('delete'), dd, DialogModes.NO);
          } catch (eRm2) { log.push('psd: could not remove ' + lq.name + ': ' + eRm2); }
        }
      }
      var sab = find(sd, BOARD), SR = sab ? artboardRect(sd, sab) : AB;
      try { sd.crop([UnitValue(SR.l, 'px'), UnitValue(SR.t, 'px'), UnitValue(SR.r, 'px'), UnitValue(SR.b, 'px')]); } catch (eCr) { log.push('psd crop: ' + eCr); }
      var so = new PhotoshopSaveOptions(); so.layers = true; so.embedColorProfile = true; so.maximizeCompatibility = true;
      sd.saveAs(new File(out), so, true);
    } catch (eP) { log.push('psd save failed: ' + eP); PSD_ERR = String(eP && eP.message || eP); }
    try { if (sd) sd.close(SaveOptions.DONOTSAVECHANGES); } catch (eSc) {}
    app.activeDocument = doc;
  }
  // ملف الشغل بيضل مفتوح بعد كل معاينة (معلّم بـ File Info)، فالتحريك/التكبير و«حفظ» الـ PSD ما بيعيدوا بناء الثمبنيل من الأول
  // الفوتوشوب بينقل الطبقة لحاله لأرتبورد تاني إذا طلعت عن حدود أرتبوردها وقت التكبير/التحريك، ولما ترجع بتنحط فوق العنوان والشعار.
  // هون منرجّعها لمكانها (مباشرة فوق صورة القالب) وبنفس الحدود. بترجع true إذا كانت مزاحة
  function keepPhoto(doc, id, tb) {
    if (!id || (P && (P.board === 'debate' || P.duo))) return false;
    var moved = false;
    for (var t = 0; t < 3; t++) {
      var ab = find(doc, BOARD), me = -1, an = -1, i;
      if (!ab) return moved;
      for (i = 0; i < ab.layers.length; i++) if (ab.layers[i].id === id) me = i;
      for (i = ab.layers.length - 1; i >= 0 && an < 0; i--) if (i !== me && /^(photo|صور|image|img)/i.test(ab.layers[i].name)) an = i;
      if (me >= 0 && (an >= 0 ? me === an - 1 : me === ab.layers.length - 1)) break;
      var L = layerById(doc, id);
      if (!L) return moved;
      if (an >= 0) L.move(ab.layers[an], ElementPlacement.PLACEBEFORE);
      else L.move(ab.layers[ab.layers.length - 1], ElementPlacement.PLACEAFTER);
      moved = true; log.push('photo back in place (was ' + me + ')');
      for (i = 0; i < 4; i++) {
        refreshDoc(doc);
        L = layerById(doc, id); if (!L) break;
        var b = bnd(L), dx = Math.round(tb.l - b.l), dy = Math.round(tb.t - b.t);
        if (!dx && !dy) break;
        L.translate(dx, dy);
      }
    }
    return moved;
  }
  function workTag(d) { try { return String(d.info.instructions || ''); } catch (e) { return ''; } }
  function findWork(id) {
    if (!id) return null;
    for (var i = 0; i < app.documents.length; i++) if (workTag(app.documents[i]) === 'sbthumb:' + id) return app.documents[i];
    return null;
  }
  function closeWorks(prefix) {
    for (var i = app.documents.length - 1; i >= 0; i--) {
      var d = app.documents[i];
      if (workTag(d).indexOf('sbthumb:' + (prefix || '')) === 0) { try { d.close(SaveOptions.DONOTSAVECHANGES); } catch (e) {} }
    }
  }
  function photoOf(ab) {
    for (var i = 0; i < ab.layers.length; i++) { var L = ab.layers[i]; if (L.name === 'photo' && L.visible) return L; }
    return null;
  }
  // دوائر التحديد على الأشخاص: P.circles = [{u,v,s,c,w}] — المركز ونصف القطر نسبة من طبقة الصورة، c: 'w' أبيض / 'r' أحمر، w سماكة بالبكسل.
  // كل دائرة طبقة شكل حيّة (Ellipse بلا تعبئة) اسمها «دائرة N»: فوق الصورة والتدرّج، وتحت الشرائط والنص والشعار
  function circOff(p) {
    for (var i = p.layers.length - 1; i >= 0; i--) {
      var L = p.layers[i];
      if (L.typename === 'LayerSet') { if (L.visible) circOff(L); }
      else if (/^دائرة \d+$/.test(L.name)) L.remove();
    }
  }
  function circAnchor(ab) {
    var hit = null;
    (function w(p) {
      for (var i = 0; i < p.layers.length && !hit; i++) {
        var L = p.layers[i];
        if (!L.visible) continue;
        if (/ripple|^Details/i.test(L.name)) hit = L; else if (L.typename === 'LayerSet') w(L);
      }
    })(ab);
    return hit || photoOf(ab);
  }
  function putCircles(doc, ab, PB, list) {
    var pxv = function (d0, k, v) { d0.putUnitDouble(k, cTID('#Pxl'), v); };
    var rgb = function (c) { var o = new ActionDescriptor(); o.putDouble(cTID('Rd  '), c === 'r' ? 217 : 255); o.putDouble(cTID('Grn '), c === 'r' ? 22 : 255); o.putDouble(cTID('Bl  '), c === 'r' ? 21 : 255); var s = new ActionDescriptor(); s.putObject(cTID('Clr '), cTID('RGBC'), o); return s; };
    for (var i = 0; i < list.length; i++) {
      var q = list[i], pw = PB.r - PB.l, cx = PB.l + q.u * pw, cy = PB.t + q.v * (PB.b - PB.t), rr = q.s * pw;
      // دائرة كلها برّا اللوحة (مثلاً الشخص طالع برّا القصّة بالعرضي): ما في شي ينرسم
      var AR = artboardRect(doc, ab), m0 = rr + q.w / 2;
      if (cx + m0 <= AR.l || cx - m0 >= AR.r || cy + m0 <= AR.t || cy - m0 >= AR.b) { log.push('circle ' + (i + 1) + ' outside'); continue; }
      var an = circAnchor(ab), nm = 'دائرة ' + (i + 1);
      if (!an) throw new Error('لم أجد مكان الدائرة في القالب.');
      select(doc, photoOf(ab) || an);
      var mk = new ActionDescriptor(), mr = new ActionReference(), us = new ActionDescriptor(), el = new ActionDescriptor(), st = new ActionDescriptor();
      mr.putClass(sTID('contentLayer')); mk.putReference(cTID('null'), mr);
      us.putObject(cTID('Type'), sTID('solidColorLayer'), rgb(q.c));
      el.putInteger(sTID('unitValueQuadVersion'), 1);
      pxv(el, cTID('Top '), cy - rr); pxv(el, cTID('Left'), cx - rr); pxv(el, cTID('Btom'), cy + rr); pxv(el, cTID('Rght'), cx + rr);
      us.putObject(cTID('Shp '), cTID('Elps'), el);
      st.putInteger(sTID('strokeStyleVersion'), 2); st.putBoolean(sTID('strokeEnabled'), true); st.putBoolean(sTID('fillEnabled'), false);
      pxv(st, sTID('strokeStyleLineWidth'), q.w); pxv(st, sTID('strokeStyleLineDashOffset'), 0); st.putDouble(sTID('strokeStyleMiterLimit'), 100);
      st.putEnumerated(sTID('strokeStyleLineCapType'), sTID('strokeStyleLineCapType'), sTID('strokeStyleButtCap'));
      st.putEnumerated(sTID('strokeStyleLineJoinType'), sTID('strokeStyleLineJoinType'), sTID('strokeStyleMiterJoin'));
      st.putEnumerated(sTID('strokeStyleLineAlignment'), sTID('strokeStyleLineAlignment'), sTID('strokeStyleAlignCenter'));
      st.putBoolean(sTID('strokeStyleScaleLock'), false); st.putBoolean(sTID('strokeStyleStrokeAdjust'), false);
      st.putList(sTID('strokeStyleLineDashSet'), new ActionList());
      st.putEnumerated(sTID('strokeStyleBlendMode'), cTID('BlnM'), cTID('Nrml')); st.putUnitDouble(sTID('strokeStyleOpacity'), cTID('#Prc'), 100);
      st.putObject(sTID('strokeStyleContent'), sTID('solidColorLayer'), rgb(q.c)); st.putDouble(sTID('strokeStyleResolution'), 72);
      us.putObject(sTID('strokeStyle'), sTID('strokeStyle'), st);
      mk.putObject(cTID('Usng'), sTID('contentLayer'), us);
      executeAction(cTID('Mk  '), mk, DialogModes.NO);
      var id = curLayerId(), L = doc.activeLayer; L.name = nm; L.opacity = 100;
      // الفوتوشوب بيطلّع الطبقة لحاله من الأرتبورد إذا مركزها برّا حدوده: منرجّعها لحد ما تثبت بمكانها
      var inB = false, b = null;
      for (var t = 0; t < 5; t++) {
        L = layerById(doc, id);
        var top = L.parent; while (top && top.typename === 'LayerSet' && top.name !== BOARD) top = top.parent;
        inB = !!top && top.typename === 'LayerSet' && top.name === BOARD;
        if (!inB || !t) { ab = find(doc, BOARD) || ab; L.move(circAnchor(ab), ElementPlacement.PLACEBEFORE); refreshDoc(doc); L = layerById(doc, id); }
        b = bnd(L);
        var dx = Math.round(cx - (b.l + b.r) / 2), dy = Math.round(cy - (b.t + b.b) / 2);
        if (inB && t && !dx && !dy) break;
        if (dx || dy) { L.translate(dx, dy); refreshDoc(doc); b = bnd(layerById(doc, id)); }
      }
      if (!inB) throw new Error('لم تُوضع الدائرة في لوحة الثمبنيل.');
      log.push('circle ' + (i + 1) + ' ' + q.c + ' want ' + [cx - rr, cy - rr, cx + rr, cy + rr].join(',') + ' got ' + [b.l, b.t, b.r, b.b].join(','));
    }
  }
  // معاينة النقاش باللوحة: القالب نفسه (ستراب، نص، لوغو، تدرّج، خط الفصل) شفاف بلا صور الضيفين، واللوحة بتحط الصور تحته
  function hideGuests(ab) {
    var mi = -1, i;
    for (i = 0; i < ab.layers.length; i++) if (ab.layers[i].name === 'الصورة الثانية') { mi = i; break; }
    if (mi < 0) throw new Error('لم أجد طبقة «الصورة الثانية» في قالب النقاش.');
    for (i = mi - 1; i >= 0; i--) { var U = ab.layers[i]; if (U.typename === 'ArtLayer' && U.grouped) U.visible = false; else break; }
    for (i = mi; i < ab.layers.length; i++) ab.layers[i].visible = false;
  }
  // ثمبنيل النقاش: صورتين الضيفين. اليسار مقصوصة (Clipping) على شكل «الصورة الثانية»، واليمين تحتها.
  // P.duo = [{file,l,t,w}, {file,l,t,w}] (يسار، يمين) — بمكان وحجم محسوبين من وجه كل ضيف
  function placeDuo(doc, ab, AB) {
    var mask = find(ab, 'الصورة الثانية'), mi = -1, i;
    if (!mask) throw new Error('لم أجد طبقة «الصورة الثانية» في قالب النقاش.');
    for (i = 0; i < ab.layers.length; i++) if (ab.layers[i] === mask || ab.layers[i].name === mask.name) { mi = i; break; }
    // صور القالب القديمة: اللي فوق الشكل ومقصوصة عليه (يسار)، واللي تحته (يمين)
    var old = [], oldR = null;
    for (i = mi - 1; i >= 0; i--) { var U = ab.layers[i]; if (U.typename === 'ArtLayer' && U.grouped) old.push(U); else break; }
    for (i = mi + 1; i < ab.layers.length; i++) { oldR = oldR || ab.layers[i]; old.push(ab.layers[i]); }
    var put = function (d, anchor, where, nm) {
      select(doc, anchor);
      var pd = new ActionDescriptor(); pd.putPath(cTID('null'), new File(d.file)); pd.putEnumerated(cTID('FTcs'), cTID('QCSt'), cTID('Qcsa'));
      executeAction(cTID('Plc '), pd, DialogModes.NO);
      var id = curLayerId(), L = doc.activeLayer; L.name = nm;
      L.move(anchor, where); L = layerById(doc, id) || L;
      try { L.grouped = false; } catch (e0) {}
      refreshDoc(doc);
      var b = bnd(L), h = (b.b - b.t) * d.w / Math.max(1, b.r - b.l);
      fitRect(L, AB, { l: d.l, t: d.t, w: d.w, h: h });
      return id;
    };
    var idR = put(P.duo[1], mask, ElementPlacement.PLACEAFTER, 'ضيف يمين');
    var idL = put(P.duo[0], mask, ElementPlacement.PLACEBEFORE, 'ضيف يسار');
    for (i = 0; i < old.length; i++) { try { old[i].remove(); } catch (eO) { try { old[i].visible = false; } catch (eO2) {} } }
    layerById(doc, idL);
    var gd = new ActionDescriptor(), gr0 = new ActionReference(); gr0.putEnumerated(cTID('Lyr '), cTID('Ordn'), cTID('Trgt')); gd.putReference(cTID('null'), gr0);
    if (!doc.activeLayer.grouped) executeAction(sTID('groupEvent'), gd, DialogModes.NO);
    if (!doc.activeLayer.grouped) log.push('left photo not clipped');
    log.push('duo ' + idL + ',' + idR + ' removed ' + old.length);
  }
  // فتح القالب (نسخة الكاش المحلية من اللوحة). لو مفتوح من قبل وما حدا عدّل عليه منستخدمه فوراً بدل ما نفتحه من الديسك
  function openTpl() {
    var tf = new File(P.template), orig = null, wasOpen = false, low = function (x) { return String(x || '').toLowerCase(); };
    if (!tf.exists) throw new Error('ملف القالب غير موجود: ' + tf.fsName + ' — اختره من «تغيير القالب».');
    for (var di = app.documents.length - 1; di >= 0; di--) {
      var D = app.documents[di], fp = '';
      try { fp = D.fullName.fsName; } catch (eD) { continue; }
      if (fp === tf.fsName) { orig = D; wasOpen = true; continue; }
      // نسخة قديمة من كاش القالب (القالب تغيّر من وقتها) — منسكّرها إذا ما حدا عدّل عليها
      if (P.tplDir && low(fp).indexOf(low(P.tplDir)) === 0) { try { if (D.saved) D.close(SaveOptions.DONOTSAVECHANGES); } catch (eC) {} }
    }
    // نسخة الكاش مفتوحة بس في تعديلات عليها مش منّا ← منسكّرها بدون حفظ ومنفتحها نضيفة
    // بدون إبقاء القالب مفتوح: نسخة الكاش لو ضلّت مفتوحة من قبل منسكّرها ومنفتحها نضيفة (متل البناء القديم)
    if (orig && P.tplDir && !P.keepTpl) {
      try { orig.close(SaveOptions.DONOTSAVECHANGES); orig = null; wasOpen = false; log.push('tpl reopened (fresh)'); } catch (eRf) {}
    }
    if (orig && P.keepTpl && !orig.saved && histSig(orig) !== P.tplHist) {
      try { orig.close(SaveOptions.DONOTSAVECHANGES); orig = null; wasOpen = false; log.push('tpl reopened (edited)'); } catch (eRc) {}
    }
    if (orig) { log.push('tpl reused'); return { doc: orig, wasOpen: wasOpen }; }
    // «Cannot open the file because the open options are incorrect»: غالباً القالب على درايف/OneDrive ومش منزّل عالجهاز
    // (ملف «أونلاين بس») أو اسمه/امتداده مش مفهوم — منفتح نسخة محلية منه، وإذا فشلت كمان منحكي السبب بوضوح
    try { orig = app.open(tf); }
    catch (eOpen) {
      var lc = new File(Folder.temp.fsName + '/sb_thumb_tpl_' + new Date().getTime() + '.psd');
      var copied = false; try { copied = tf.copy(lc.fsName) && lc.exists && lc.length > 1000; } catch (eCp) {}
      if (copied) { try { orig = app.open(lc); } catch (eOpen2) { orig = null; } }
      if (!orig) { try { lc.exists && lc.remove(); } catch (eRm) {} lc = null; }
      if (orig && lc) TPL_TMP = lc;
      if (!orig) {
        // الاسم بسكربت الفوتوشوب بيجي مرمّز (%20 بدل المسافة) — منفكّه، ومنعطي الحجم بالكيلو حتى ملف صغير/فاضي ما يطلع «0 ميغا»
        var src = new File(P.tplSrc || P.template), tlen = Number(tf.length) || 0, tnm = src.name; try { tnm = decodeURI(src.name); } catch (eDn) {}
        var tsz = tlen < 1024 ? tlen + ' بايت' : tlen < 1048576 ? Math.round(tlen / 1024) + ' كيلوبايت' : (Math.round(tlen / 104857.6) / 10) + ' ميغابايت';
        throw new Error('تعذّر على الفوتوشوب فتح قالب الثمبنيل «' + tnm + '» (حجمه ' + tsz + ').' +
          (tlen < 1024 ? ' الملف فارغ أو تالف — ضع نسخة سليمة منه واخترها من «تغيير القالب».' :
            ' قد يكون الملف تالفًا أو محفوظًا بإصدار أحدث من الفوتوشوب. جرّب فتحه يدويًا في الفوتوشوب، أو اختر نسخة أخرى من «تغيير القالب».') +
          ' المسار: ' + src.fsName + ' — الخطأ: ' + eOpen);
      }
    }
    return { doc: orig, wasOpen: false };
  }

  try {
    var pf = new File((typeof SB_THUMB_PARAMS !== 'undefined' && SB_THUMB_PARAMS) || (File($.fileName).path + '/thumb_params.json'));
    pf.encoding = 'UTF-8'; pf.open('r'); var raw = pf.read(); pf.close();
    // JSON بس: أي كود جوّا الملف بينرفض قبل ما يشتغل
    raw = String(raw).replace(/[\u2028\u2029]/g, ' ').replace(/^\uFEFF/, '');
    if (!/^[\],:{}\s]*$/.test(raw.replace(/\\(?:["\\\/bfnrt]|u[0-9a-fA-F]{4})/g, '@').replace(/"[^"\\\n\r]*"|true|false|null|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?/g, ']').replace(/(?:^|:|,)(?:\s*\[)+/g, ''))) throw new Error('ملف إعدادات الثمبنيل غير صالح.');
    P = eval('(' + raw + ')');
    if (P.board === 'hd') BOARD = 'Thumbnail HD 01';
    if (P.board === 'debate') BOARD = 'Thumbnail story';   // ثمبنيل النقاش: مجموعة عادية مش أرتبورد
    resFile = new File(P.result);
    var prevDlg = app.displayDialogs; app.displayDialogs = DialogModes.NO;
    SQ_RESTORE = function () { try { app.displayDialogs = prevDlg; } catch (eDg) {} };
    var prevUnits = app.preferences.rulerUnits; app.preferences.rulerUnits = Units.PIXELS;
    // «Smart Quotes» بالفوتوشوب بيقلب " لـ « » مع النص العربي — منطفيها وقت الكتابة ومنرجّعها زي ما كانت بالآخر
    var prevSQ = null; try { prevSQ = app.preferences.smartQuotes; app.preferences.smartQuotes = false; } catch (eSQ) {}
    SQ_RESTORE = function () { try { if (prevSQ !== null) app.preferences.smartQuotes = prevSQ; } catch (eSQ2) {} try { app.preferences.rulerUnits = prevUnits; } catch (eRU) {} try { app.displayDialogs = prevDlg; } catch (eDg2) {} };
    // تسكير ملفات الشغل (لما تنسكّر نافذة الثمبنيل) — حتى ما يسأل الفوتوشوب «تحفظ؟» وقت الإغلاق
    if (P.cleanup) {
      closeWorks('');
      app.preferences.rulerUnits = prevUnits;
      done({ ok: true });
      return;
    }
    // تسخين: نفتح القالب وهو اللوحة عم تاخد اللقطة من البريمير (بنفس الوقت)، فلما تيجي المعاينة بيكون جاهز
    if (P.warm) {
      var w0 = openTpl();
      TPL_HIST = histSig(w0.doc);
      if (TPL_TMP) { try { w0.doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eW0) {} TPL_HIST = ''; }
      app.preferences.rulerUnits = prevUnits;
      done({ ok: true, warm: true });
      return;
    }
    // «حفظ» بعد المعاينة: الـ PSD من ملف الشغل المفتوح (نفس المعاينة بالزبط) بدل ما نعيد البناء
    if (P.psdFrom) {
      var pw0 = findWork(P.psdFrom.id);
      if (!pw0 || histSig(pw0) !== P.psdFrom.sig) { app.preferences.rulerUnits = prevUnits; done({ ok: false, stale: true, error: 'ملف الشغل تغيّر' }); return; }
      app.activeDocument = pw0;
      var pab = find(pw0, BOARD);
      if (!pab) { app.preferences.rulerUnits = prevUnits; done({ ok: false, stale: true, error: 'no board' }); return; }
      savePsd(pw0, artboardRect(pw0, pab), P.outPsd);
      WORK = { id: P.psdFrom.id, sig: histSig(pw0) };
      app.preferences.rulerUnits = prevUnits;
      done({ ok: !PSD_ERR, psd: P.outPsd, error: PSD_ERR });
      return;
    }
    // تحريك/تكبير الصورة بس (العنوان واللون والقالب نفسهم): منعدّل طبقة الصورة بملف الشغل المفتوح ومنصدّر — بدون فتح القالب
    if (P.fast) {
      var fw = findWork(P.fast.id);
      if (!fw || histSig(fw) !== P.fast.sig) { app.preferences.rulerUnits = prevUnits; done({ ok: false, stale: true, error: 'ملف الشغل تغيّر' }); return; }
      app.activeDocument = fw; doc = fw;
      var fab = find(fw, BOARD), fph = fab ? photoOf(fab) : null;
      if (!fab || !fph || !P.rect || !(P.rect.w > 0)) { doc = null; app.preferences.rulerUnits = prevUnits; done({ ok: false, stale: true, error: 'no photo' }); return; }
      var FAB = artboardRect(fw, fab);
      // صورة تانية (نتيجة توسيع تانية، أو الأصلية): منبدّل محتوى طبقة الصورة بس — بدون إعادة بناء الثمبنيل
      if (P.replaceFrame) {
        select(fw, fph);
        var rpd = new ActionDescriptor(); rpd.putPath(cTID('null'), new File(P.replaceFrame));
        executeAction(sTID('placedLayerReplaceContents'), rpd, DialogModes.NO);
        fph = fw.activeLayer; fph.name = 'photo';
        log.push('photo replaced');
      }
      select(fw, fph); var FID = curLayerId();
      fitRect(fph, FAB, P.rect);
      try { keepPhoto(fw, FID, { l: FAB.l + P.rect.l, t: FAB.t + P.rect.t }); fph = layerById(fw, FID) || fph; } catch (eKp) { log.push('keep err ' + eKp); }
      var ffb = bnd(fph);
      circOff(fab);
      if (P.circles && P.circles.length) { if (P.cleanJpg) exportJpg(fw, FAB, P.cleanJpg); app.activeDocument = fw; putCircles(fw, fab, ffb, P.circles); }
      if (P.outJpg) exportJpg(fw, FAB, P.outJpg);
      if (P.outPsd) savePsd(fw, FAB, P.outPsd);
      WORK = { id: P.fast.id, sig: histSig(fw) };
      app.preferences.rulerUnits = prevUnits;
      done({ ok: true, fast: true, jpg: P.outJpg, split: P.lines, lines: (P.lines || []).length, place: { l: ffb.l - FAB.l, t: ffb.t - FAB.t, w: ffb.r - ffb.l, h: ffb.b - ffb.t, aw: FAB.r - FAB.l, ah: FAB.b - FAB.t } });
      return;
    }
    // توسيع الصورة (Generative Fill): الصورة بحجمها ومكانها اللي اختاره المستخدم على قد الأرتبورد،
    // والفراغ حواليها بيعبّيه الفوتوشوب بالذكاء الاصطناعي — بملف جديد لحاله (ما منلمس ولا ملف مفتوح)
    if (P.expand) {
      var X = P.expand, XR = X.rect;
      doc = app.documents.add(UnitValue(X.aw, 'px'), UnitValue(X.ah, 'px'), 72, 'sb_expand', NewDocumentMode.RGB, DocumentFill.TRANSPARENT);
      var xd = new ActionDescriptor();
      xd.putPath(cTID('null'), new File(P.frame));
      xd.putEnumerated(cTID('FTcs'), cTID('QCSt'), cTID('Qcsa'));
      executeAction(cTID('Plc '), xd, DialogModes.NO);
      var xl = doc.activeLayer, xb = bnd(xl);
      var xs = XR.w / Math.max(1, xb.r - xb.l) * 100;
      if (Math.abs(xs - 100) > 0.01) xl.resize(xs, xs, AnchorPosition.MIDDLECENTER);
      for (var xi = 0; xi < 4; xi++) {
        xb = bnd(xl);
        var xdx = Math.round(XR.l - xb.l), xdy = Math.round(XR.t - xb.t);
        if (!xdx && !xdy) break;
        xl.translate(xdx, xdy);
      }
      // الفراغ = عكس شفافية الصورة
      var xr1 = new ActionReference(); xr1.putProperty(cTID('Chnl'), cTID('fsel'));
      var xsd = new ActionDescriptor(); xsd.putReference(cTID('null'), xr1);
      var xr2 = new ActionReference(); xr2.putEnumerated(cTID('Chnl'), cTID('Chnl'), cTID('Trsp')); xsd.putReference(cTID('T   '), xr2);
      executeAction(cTID('setd'), xsd, DialogModes.NO);
      doc.selection.invert();
      var hasGap = true; try { doc.selection.bounds; } catch (eNoSel) { hasGap = false; }
      // مناطق حدّدها المستخدم (حذف أو توليد): بتنضاف للفراغ (إن وُجد)
      var SELR = X.sel && X.sel.length ? X.sel : null;
      if (!hasGap && !SELR) throw new Error('الصورة تغطي الثمبنيل بالكامل، فلا يوجد فراغ لتوسيعه.');
      if (SELR) {
        if (!hasGap) { try { doc.selection.deselect(); } catch (eDs0) {} }
        for (var si = 0; si < SELR.length; si++) {
          var sq = SELR[si];
          doc.selection.select([[sq.l, sq.t], [sq.l + sq.w, sq.t], [sq.l + sq.w, sq.t + sq.h], [sq.l, sq.t + sq.h]], (hasGap || si > 0) ? SelectionType.EXTEND : SelectionType.REPLACE, 0, false);
        }
        log.push('sel rects ' + SELR.length + (X.prompt ? ' prompt' : ' remove'));
      }
      // شوي تداخل مع حافة الصورة عشان الوصلة تطلع ناعمة
      try { doc.selection.expand(UnitValue(X.grow > 0 ? X.grow : 8, 'px')); } catch (eEx) {}
      var g = new ActionDescriptor(), gr = new ActionReference();
      gr.putEnumerated(cTID('Dcmn'), cTID('Ordn'), cTID('Trgt')); g.putReference(cTID('null'), gr);
      g.putString(sTID('prompt'), X.prompt || ''); g.putString(sTID('serviceID'), 'clio'); g.putString(sTID('workflow'), 'in_painting');
      var so = new ActionDescriptor(), cl = new ActionDescriptor();
      cl.putString(sTID('gi_PROMPT'), X.prompt || ''); cl.putString(sTID('gi_MODE'), 'ginp'); cl.putInteger(sTID('gi_SEED'), -1); cl.putInteger(sTID('gi_NUM_STEPS'), -1);
      cl.putInteger(sTID('gi_GUIDANCE'), 6); cl.putInteger(sTID('gi_SIMILARITY'), 0); cl.putBoolean(sTID('gi_CROP'), false); cl.putBoolean(sTID('gi_DILATE'), false);
      cl.putInteger(sTID('gi_CONTENT_PRESERVE'), 0); cl.putBoolean(sTID('gi_ENABLE_PROMPT_FILTER'), true); cl.putBoolean(sTID('dualCrop'), true);
      cl.putString(sTID('gi_ADVANCED'), '{"enable_mts":true}');
      so.putObject(sTID('clio'), sTID('clio'), cl); g.putObject(sTID('serviceOptionsList'), sTID('serviceOptionsList'), so);
      // Generative Fill بيفشل أحياناً بشكل عابر (سيرفر Adobe بطيء، أو رفض النتيجة حسب الإرشادات) ← منجرّب مرتين.
      // وإذا ما زبط: Content-Aware Fill (محلي، بدون إنترنت ولا رصيد) حتى ما يضل المستخدم بدون نتيجة
      var gfErr = null, how = 'gf', selSave = null;
      // نسخة من التحديد بقناة جانبية (المحاولة الفاشلة ممكن تشيله). القنوات الفعّالة بترجع RGB حتى التعبئة ما تروح عالقناة الجديدة
      try { selSave = doc.channels.add(); doc.selection.store(selSave); } catch (eSS) { selSave = null; }
      try { doc.activeChannels = doc.componentChannels; } catch (eAC) {}
      for (var ga = 0; ga < (X.noRetry ? 1 : 2); ga++) {
        try { executeAction(sTID('syntheticFill'), g, DialogModes.NO); gfErr = null; break; }
        catch (eGF) { gfErr = eGF; log.push('gf try ' + (ga + 1) + ': ' + eGF.message); try { if (selSave) doc.selection.load(selSave); } catch (eSL) {} }
      }
      if (gfErr) {
        if (X.noFallback) throw new Error(gfReason(gfErr));
        try {
          if (selSave) doc.selection.load(selSave);
          try { xl.rasterize(RasterizeType.ENTIRELAYER); } catch (eRa) { doc.flatten(); }
          var cf = new ActionDescriptor();
          cf.putEnumerated(cTID('Usng'), cTID('FlCn'), sTID('contentAware'));
          cf.putUnitDouble(cTID('Opct'), cTID('#Prc'), 100);
          cf.putEnumerated(cTID('Md  '), cTID('BlnM'), cTID('Nrml'));
          executeAction(cTID('Fl  '), cf, DialogModes.NO);
          how = 'caf';
        } catch (eCAF) { throw new Error(gfReason(gfErr) + ' — وفشل البديل المحلي (Content-Aware) أيضًا: ' + eCAF.message); }
      }
      // النتائج التلاتة: الفوتوشوب بيحطهم بنفس طبقة Generative Fill، ومنبدّل بينهم بأمر «selectGeneratedVariation»
      // (من أكشن مسجّل عند علي: index من صفر + remainingVariationsCount). منصدّر الصورة الموسّعة مع كل نتيجة لحالها
      // حتى المستخدم يختار باللوحة بدون توليد جديد. أي فشل هون ما بيوقف التوسيع: بتضل النتيجة الأولى بس
      var VARS = [];
      if (how === 'gf' && X.variants !== false) {
        var genId = curLayerId(), NV = X.variantCount > 0 ? X.variantCount : 3;
        var selVar = function (k) {
          if (genId) layerById(doc, genId);
          var vd0 = new ActionDescriptor(), vr0 = new ActionReference();
          vr0.putEnumerated(cTID('Lyr '), cTID('Ordn'), cTID('Trgt'));
          vd0.putReference(cTID('null'), vr0);
          vd0.putInteger(sTID('index'), k);
          vd0.putInteger(sTID('remainingVariationsCount'), NV);
          executeAction(sTID('selectGeneratedVariation'), vd0, DialogModes.NO);
        };
        for (var vk = 0; vk < NV; vk++) {
          try {
            app.activeDocument = doc;
            selVar(vk);
            var vd = doc.duplicate('sb_var', false);
            app.activeDocument = vd;
            vd.flatten();
            var vout = String(X.out).replace(/\.jpe?g$/i, '') + '_v' + (vk + 1) + '.jpg', vo = new JPEGSaveOptions(); vo.quality = 11;
            vd.saveAs(new File(vout), vo, true);
            vd.close(SaveOptions.DONOTSAVECHANGES);
            VARS.push(vout);
          } catch (eVar) { log.push('variant ' + (vk + 1) + ' err ' + eVar); try { if (app.activeDocument !== doc) app.activeDocument.close(SaveOptions.DONOTSAVECHANGES); } catch (eVc) {} break; }
        }
        try { app.activeDocument = doc; selVar(0); } catch (eV0) { log.push('variant reset err ' + eV0); }
        if (VARS.length < 2) VARS = [];
        log.push('variants ' + VARS.length);
      }
      try { if (selSave) selSave.remove(); } catch (eSR) {}
      try { doc.selection.deselect(); } catch (eDs) {}
      doc.flatten();
      var xo = new JPEGSaveOptions(); xo.quality = 11;
      doc.saveAs(new File(X.out), xo, true);
      doc.close(SaveOptions.DONOTSAVECHANGES); doc = null;
      app.preferences.rulerUnits = prevUnits;
      done({ ok: true, jpg: X.out, how: how, gfError: gfErr ? gfReason(gfErr) : '', variants: VARS });
      return;
    }
    // حفظ JPG من ملف التعديل اليدوي المفتوح بالفوتوشوب (بدون ما نسكّره)
    if (P.exportOpen) {
      var ed = null, en;
      for (var ei = 0; ei < app.documents.length; ei++) { en = String(app.documents[ei].name); if (en === P.exportOpen || en.replace(/\.[^.]+$/, '') === P.exportOpen) { ed = app.documents[ei]; break; } }
      if (!ed) throw new Error('لم أجد ملف التعديل «' + P.exportOpen + '» مفتوحًا في الفوتوشوب — افتحه من جديد عبر «التعديل اليدوي».');
      app.activeDocument = ed;
      var eab = find(ed, BOARD);
      if (!eab) throw new Error('لم أجد لوحة (Artboard) باسم «' + BOARD + '» في ملف التعديل.');
      exportJpg(ed, artboardRect(ed, eab), P.outJpg);
      app.preferences.rulerUnits = prevUnits;
      done({ ok: true, jpg: P.outJpg, fromOpen: true });
      return;
    }
    // القالب ما بينحفظ أبداً. لو كان مفتوح أصلاً عند المستخدم (شغّال عليه) منشتغل على نسخة منه وما منسكّره
    // دايماً منشتغل على نسخة بلا اسم ملف (sb_thumb_work) ومنسكّر القالب الأصلي فوراً لو احنا فتحناه:
    // لو صار أي خطأ بالنص، ما بيضل القالب مفتوح معدّل — وحتى لو حدا داس Cmd+S ما بينكتب فوق القالب.
    // ملفات شغل قديمة لنفس اللوحة (من معاينات سابقة) — منسكّرها قبل ما نبني جديد
    if (P.keepWork) closeWorks('');
    var OT = openTpl(), orig = OT.doc, wasOpen = OT.wasOpen;
    app.activeDocument = orig;
    // خطوط الإرشاد (Guides) بالقالب = حدود الأمان — منرجّعها كنسبة من الأرتبورد عشان تنرسم فوق المعاينة باللوحة
    try {
      var abO = find(orig, BOARD);
      if (abO && P.board !== 'hd') { // خطوط الأمان بالقالب للستوري بس
        var RO = artboardRect(orig, abO), gw = RO.r - RO.l, gh = RO.b - RO.t;
        GUIDES = [];
        for (var gi = 0; gi < orig.guides.length; gi++) {
          var gg = orig.guides[gi], cc = px(gg.coordinate), hz = gg.direction == Direction.HORIZONTAL;
          var fq = hz ? (cc - RO.t) / gh : (cc - RO.l) / gw;
          if (fq > -0.001 && fq < 1.001) GUIDES.push({ d: hz ? 'h' : 'v', f: Math.round(fq * 10000) / 10000 });
        }
      }
    } catch (eG) { GUIDES = null; }
    doc = orig.duplicate('sb_thumb_work', false);
    // القالب (نسخة الكاش) بيضل مفتوح بالفوتوشوب للمرة الجاية — أسرع بكتير من فتحه من الديسك كل مرة
    if (!wasOpen && !(P.keepTpl && !TPL_TMP)) { try { orig.close(SaveOptions.DONOTSAVECHANGES); } catch (eC0) {} }
    else if (P.keepTpl && !TPL_TMP) TPL_HIST = histSig(orig);
    app.activeDocument = doc;
    var ab = find(doc, BOARD);
    if (!ab) throw new Error('لم أجد لوحة (Artboard) باسم «' + BOARD + '» في القالب.');
    var AB = artboardRect(doc, ab);
    // ===== الصورة =====
    var mine = null, place = null;
    // طبقة الصورة بالقالب: بالاسم (photo/صورة) وإلا آخر طبقة عادية تحت بالأرتبورد — مكانها المخصص
    var oldPhoto = mine || findPhotoSlot(ab);
    if (P.frame) {
      if (oldPhoto) select(doc, oldPhoto); else select(doc, ab.layers[ab.layers.length - 1]);
      var OLDID = oldPhoto ? curLayerId() : 0;
      var pd = new ActionDescriptor();
      pd.putPath(cTID('null'), new File(P.frame));
      pd.putEnumerated(cTID('FTcs'), cTID('QCSt'), cTID('Qcsa'));
      executeAction(cTID('Plc '), pd, DialogModes.NO);
      var ph = doc.activeLayer, PHID = curLayerId();
      ph.name = 'sb_new_photo';
      // مرجع طبقة الصورة الجديدة دايماً من الـ ID تبعها
      var PH = function () { var L = layerById(doc, PHID); if (L) ph = L; return ph; };

      var pb = bnd(ph), pw = pb.r - pb.l, phh = pb.b - pb.t;
      var aw = AB.r - AB.l, ah = AB.b - AB.t;
      // المساحة المخصصة للصورة = الأرتبورد كامل (حدود طبقة الصورة المخفية بالقالب مش موثوقة)
      var SL = AB;
      aw = SL.r - SL.l; ah = SL.b - SL.t;
      // ممنوع نغيّر حجم الصورة: بترجع لحجمها الأصلي بالبكسل (فوتوشوب ممكن يصغّرها لحاله وقت الـ Place)
      // إلا إذا أصغر من الأرتبورد (لقطة بريمير 720p مثلاً): منكبّرها لأقل حجم بيعبّي الأرتبورد بدون فراغ أبيض
      // حجم الصورة الأصلي: منفتحها بالفوتوشوب ومنسكّرها (متل قبل). فتح/تبديل الملف هون كمان بيخلّي الفوتوشوب يحدّث حدود
      // الطبقات — بدونه حدود الصورة بعد التكبير والنقل كانت ترجع قديمة، فالتوسيط يزيح الصورة لطرف الثمبنيل
      var nat = imgSize(P.frame);
      if (!nat && P.frameW > 0 && P.frameH > 0) nat = { W: +P.frameW, H: +P.frameH };
      var sc = nat ? nat.W / pw * 100 : 100;
      if (nat && (nat.W < aw || nat.H < ah)) sc = Math.max(aw / nat.W, ah / nat.H) * nat.W / pw * 100;
      if (Math.abs(sc - 100) > 0.01) PH().resize(sc, sc, AnchorPosition.MIDDLECENTER);
      // آخر شي: نضمن إنها بنفس مكان صورة القالب بالترتيب (مش فوق العناوين)
      try {
        if (oldPhoto) PH().move(oldPhoto, ElementPlacement.PLACEBEFORE);
        else PH().move(ab.layers[ab.layers.length - 1], ElementPlacement.PLACEAFTER);
      } catch (eMv) { log.push('move: ' + eMv); }
      // صورة القالب المخفية: كمان بالـ ID (مش بالمرجع القديم)
      if (oldPhoto) { var OL = layerById(doc, OLDID) || oldPhoto; try { OL.visible = false; } catch (eOV) { log.push('hide slot: ' + eOV); } }
      // التوسيط بعد النقل لجوّا الأرتبورد (النقل ممكن يزيح الطبقة)
      // (حدود الطبقة بعد النقل أحياناً بتكون قديمة — منقيس ومنصحّح لحد ما تركب بالظبط)
      for (var ci = 0; ci < 4; ci++) {
        refreshDoc(doc);
        pb = bnd(PH());
        var cdx = Math.round((SL.l + aw / 2) - (pb.l + pb.r) / 2), cdy = Math.round((SL.t + ah / 2) - (pb.t + pb.b) / 2);
        if (!cdx && !cdy) break;
        PH().translate(cdx, cdy);
      }
      refreshDoc(doc);
      var pbX = bnd(PH());
      log.push('photo placed, scale ' + Math.round(sc) + '% nat ' + (nat ? nat.W + 'x' + nat.H : '?') + ' AB ' + [AB.l, AB.t, AB.r, AB.b].join(',') + ' photo ' + [pbX.l, pbX.t, pbX.r, pbX.b].join(','));
      // شاشة المعاينة باللوحة: المستخدم حدّد مكان الصورة وحجمها بالظبط (بكسل الأرتبورد) — بدل السنتر التلقائي
      if (P.rect && P.rect.w > 0) fitRect(PH(), SL, P.rect);
      else if (P.center !== false) { try { refreshDoc(doc); log.push(centerSubject(doc, PH(), SL, P.frame, P.subject)); } catch (eS) { log.push('subject err ' + eS); } }
      // أول معاينة (بدون مكان من المستخدم): الصورة لازم تغطي الأرتبورد كامل — لو السنتر أو حدود قديمة تركوا طرف فاضي منرجّعها لجوّا
      if (!(P.rect && P.rect.w > 0)) {
        try {
          for (var cv = 0; cv < 3; cv++) {
            refreshDoc(doc);
            var cb = bnd(PH()), cdx2 = 0, cdy2 = 0;
            if (cb.r - cb.l >= aw - 1) { if (cb.l > SL.l) cdx2 = SL.l - cb.l; else if (cb.r < SL.r) cdx2 = SL.r - cb.r; }
            else cdx2 = Math.round((SL.l + aw / 2) - (cb.l + cb.r) / 2);
            if (cb.b - cb.t >= ah - 1) { if (cb.t > SL.t) cdy2 = SL.t - cb.t; else if (cb.b < SL.b) cdy2 = SL.b - cb.b; }
            else cdy2 = Math.round((SL.t + ah / 2) - (cb.t + cb.b) / 2);
            cdx2 = Math.round(cdx2); cdy2 = Math.round(cdy2);
            if (!cdx2 && !cdy2) break;
            PH().translate(cdx2, cdy2); log.push('cover fix ' + cdx2 + ',' + cdy2);
          }
        } catch (eCv) { log.push('cover fix err ' + eCv); }
      }
      refreshDoc(doc);
      try { PH().name = 'photo'; } catch (eNm) {}
      try { if (keepPhoto(doc, PHID, bnd(PH()))) { ab = find(doc, BOARD) || ab; refreshDoc(doc); } } catch (eKp2) { log.push('keep err ' + eKp2); }
      var fb = bnd(PH());
      var amb = '';
      try { var ar0 = new ActionReference(); ar0.putIdentifier(sTID('layer'), PHID); var bd0 = executeActionGet(ar0).getObjectValue(sTID('bounds')); amb = [bd0.getUnitDoubleValue(sTID('left')), bd0.getUnitDoubleValue(sTID('top')), bd0.getUnitDoubleValue(sTID('right')), bd0.getUnitDoubleValue(sTID('bottom'))].join(','); } catch (eAb) { amb = 'err ' + eAb; }
      log.push('photo final ' + [fb.l, fb.t, fb.r, fb.b].join(',') + ' (id ' + PHID + ', am ' + amb + ', docs ' + app.documents.length + ')');
      place = { l: fb.l - SL.l, t: fb.t - SL.t, w: fb.r - fb.l, h: fb.b - fb.t, aw: aw, ah: ah };
    }
    if (P.duo) placeDuo(doc, ab, AB);
    if (P.overlay) hideGuests(ab);
    // ===== المنصة: أزرق (الرئيسية) أو أحمر (الآن) =====
    var gBlue = findRe(ab, /ازرق|BLUE/i), gRed = findRe(ab, /احمر|RED/i);
    var grp = P.now ? gRed : gBlue;
    if (!grp) throw new Error('لم أجد مجموعة ' + (P.now ? '«الآن» (احمر)' : '«الرئيسية» (ازرق)') + ' في القالب.');
    if (gBlue) gBlue.visible = !P.now;
    if (gRed) gRed.visible = !!P.now;
    var lines = P.lines || [], n = lines.length;
    // علامات التنصيص دايماً "…" (« » “ ” „ ‟ ‘ ’ ← ")
    for (var qi = 0; qi < n; qi++) lines[qi] = String(lines[qi]).replace(/[\u00AB\u00BB\u201C\u201D\u201E\u201F\u2033\uFF02\u301D\u301E]/g, '"').replace(/\u2018([^\u2018\u2019\n]+)\u2019/g, '"$1"');
    if (!n) throw new Error('العنوان فارغ.');
    if (n > 3) throw new Error('العنوان طويل (' + n + ' أسطر)، والقالب يتسع لثلاثة أسطر فقط.');
    // القالب فيه مجموعتين بس (2 LINE و 3 LINE): سطر واحد بينقسم لسطرين متوازنين
    if (n === 1) {
      var w1 = String(lines[0]).replace(/^\s+|\s+$/g, '').split(/\s+/);
      if (w1.length < 2) throw new Error('العنوان كلمة واحدة، والقالب يحتاج سطرين على الأقل — أضف كلمة.');
      var bc = 1, bm = 1e9;
      for (var c1 = 1; c1 < w1.length; c1++) { var m1 = Math.max(w1.slice(0, c1).join(' ').length, w1.slice(c1).join(' ').length); if (m1 < bm) { bm = m1; bc = c1; } }
      lines = [w1.slice(0, bc).join(' '), w1.slice(bc).join(' ')]; n = 2;
      log.push('one line -> 2: ' + lines.join(' / '));
    }
    var g2 = findRe(grp, /^2\s*LINE/i), g3 = findRe(grp, /^3\s*LINE/i);
    // نحفظ حالة الـ Clipping لكل طبقات المجموعتين قبل أي قياس: نسخ طبقة النص وحذفها بيفك قصّ الـ Invert عنها
    // (وبيصير يقلب كل الألوان تحته — أزرق بيطلع أصفر). بالآخر منرجّعها متل ما كانت بالقالب.
    var clipState = [];
    var saveClip = function (g) { if (!g) return; for (var ci0 = 0; ci0 < g.layers.length; ci0++) { var C0 = g.layers[ci0]; if (C0.typename === 'ArtLayer') { try { clipState.push([C0, C0.grouped]); } catch (eC) {} } } };
    saveClip(g2); saveClip(g3);
    var textOf = function (g) { if (!g) return null; for (var q = 0; q < g.layers.length; q++) if (g.layers[q].kind === LayerKind.TEXT) return g.layers[q]; return null; };
    // أسطر ما بتنكسر جوّا بوكس النص: نسخة من طبقة النص فيها السطر لحاله ومنشوف إذا طلع سطرين
    var tooLongIn = function (tl0, arr) {
      var refD = tl0.duplicate(doc, ElementPlacement.PLACEATBEGINNING);
      refD.textItem.contents = 'آلإجيـقٍ'; var rb0 = bnd(refD); refD.remove();
      var oneH = rb0.b - rb0.t, bad = [];
      for (var ov = 0; ov < arr.length; ov++) {
        var od = tl0.duplicate(doc, ElementPlacement.PLACEATBEGINNING);
        od.textItem.contents = arr[ov];
        var obb = bnd(od); od.remove();
        if (obb.b - obb.t > oneH * 1.6) bad.push(ov + 1);
      }
      return bad;
    };
    // أكبر نسبة صحيحة (60–99) بتوسع فيها هالأسطر، أو 0 إذا ولا حتى 60 — بس قياس على نسخة، ما بيغيّر شي
    var maxPct = function (tl0, arr) {
      var s0 = Number(tl0.textItem.size.as('pt')), fits = function (v) {
        var pr = tl0.duplicate(doc, ElementPlacement.PLACEATBEGINNING), b0;
        try { pr.textItem.size = new UnitValue(Math.round(s0 * v) / 100, 'pt'); b0 = tooLongIn(pr, arr); } finally { pr.remove(); }
        return !b0.length;
      };
      if (!fits(60)) return 0;
      var lo = 60, hi = 99;
      while (lo < hi) { var m0 = Math.ceil((lo + hi) / 2); if (fits(m0)) lo = m0; else hi = m0 - 1; }
      return lo;
    };
    var pickBad = function (arr, bad) { var o0 = []; for (var q = 0; q < bad.length; q++) o0.push(arr[bad[q] - 1]); return o0; };
    // لو التقسيم اللي إجا من اللوحة فيه سطر أطول من البوكس: منعيد التقسيم هون على قياس الخط الحقيقي (٢ أو ٣ أسطر)
    // بدل ما نوقف — حجم البوكس والخط ما بيتغيّروا أبداً.
    var SB_STICKY = {}; (function (L) { for (var i = 0; i < L.length; i++) SB_STICKY[L[i]] = 1; })(['في','من','إلى','الى','على','عن','مع','ب','ل','و','أو','او','ثم','حتى','منذ','مذ','بعد','قبل','بين','عند','لدى','نحو','ضد','عبر','خلال','حول','دون','تحت','فوق','أمام','وراء','خلف','لأن','لان','أن','ان','إن','كي','لكي','لكن','بل','لا','لم','لن','قد','ما','هل','التي','الذي','الذين','اللتين','اللذين','اللواتي','وفي','ومن','وإلى','وعلى','وعن','ومع','وبعد','وقبل','وبين','فيما','بما','كما','مثل','سوى','غير','يا','تل','عبد','أبو','ابو','بن','ابن','بنت','آل','أم','ام','دار','رأس','راس','بيت','بني','بئر','عين','كفر','جبل','وادي','سيدي','شرم','الشيخ']);
    var tlFirst = textOf(n >= 3 ? g3 : g2), firstBad = tlFirst ? tooLongIn(tlFirst, lines) : [], LONG = null;
    if (firstBad.length && !P.shrink) LONG = { lines: n, max: maxPct(tlFirst, pickBad(lines, firstBad)) };
    // زي الكتابة العادية: كل سطر بيتعبّى لآخره، والكلمة اللي ما بتوسع بتنزل لأول السطر اللي بعده
    // (تقسيم المحرر بيضل زي ما هو، بس الزايد بينزل). لو ما زبط بـ ٣ أسطر منرجع للتقسيم المتوازن تحت.
    if (tlFirst && firstBad.length && !P.keepLines && !P.shrink) {
      var flow = function (tl0, src) {
        var A = [], q0;
        for (q0 = 0; q0 < src.length; q0++) A.push(String(src[q0]).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, ''));
        for (q0 = 0; q0 < A.length && q0 < 3; q0++) {
          var ws = A[q0].split(' '), moved = [];
          while (ws.length > 1 && tooLongIn(tl0, [ws.join(' ')]).length) moved.unshift(ws.pop());
          // ما منخلّي السطر يخلص بكلمة لازقة باللي بعدها (في، من، على، تل، عبد…) — بتنزل معها
          if (moved.length) while (ws.length > 1 && SB_STICKY[ws[ws.length - 1]]) moved.unshift(ws.pop());
          A[q0] = ws.join(' ');
          if (moved.length) { if (q0 + 1 < A.length) A[q0 + 1] = moved.join(' ') + ' ' + A[q0 + 1]; else A.push(moved.join(' ')); }
        }
        if (A.length > 3 || tooLongIn(tl0, A).length) return null;
        return A;
      };
      var fl = flow(textOf(g2) || tlFirst, lines);
      if (fl && fl.length >= 3 && g3 && textOf(g3)) fl = flow(textOf(g3), lines);
      if (fl && fl.length >= 2 && (fl.length < 3 || g3)) { log.push('flow ' + n + '->' + fl.length + ': ' + fl.join(' / ')); lines = fl; n = lines.length; firstBad = []; }
    }
    if (tlFirst && firstBad.length && !P.keepLines && !P.shrink) {
      var wds = lines.join(' ').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '').split(' '), got = null;
      for (var kk = Math.max(2, n); kk <= 3 && !got; kk++) {
        var gK = kk >= 3 ? g3 : g2, tK = textOf(gK);
        if (!tK || wds.length < kk) continue;
        var cands = [];
        var rec = function (start, left, acc) {
          if (left === 1) { cands.push(acc.concat([wds.slice(start).join(' ')])); return; }
          for (var cut = start + 1; cut <= wds.length - left + 1; cut++) rec(cut, left - 1, acc.concat([wds.slice(start, cut).join(' ')]));
        };
        rec(0, kk, []);
        var stk = function (c) { var k0 = 0; for (var q = 0; q < c.length - 1; q++) { var lw = c[q].split(' '); if (SB_STICKY[lw[lw.length - 1]]) k0++; } return k0; };
        cands.sort(function (a, b) {
          var ma = 0, mb = 0, q; for (q = 0; q < a.length; q++) ma = Math.max(ma, a[q].length); for (q = 0; q < b.length; q++) mb = Math.max(mb, b[q].length); return (stk(a) - stk(b)) * 1000 + ma - mb;
        });
        for (var ci = 0; ci < cands.length && ci < 12 && !got; ci++) if (!tooLongIn(tK, cands[ci]).length) got = cands[ci];
      }
      if (got) { log.push('resplit ' + n + '->' + got.length + ': ' + got.join(' / ')); lines = got; n = lines.length; }
    }
    var lg = n >= 3 ? g3 : g2;
    if (!lg) throw new Error('لم أجد مجموعة ' + (n >= 3 ? '3' : '2') + ' LINE في القالب.');
    if (g2) g2.visible = lg === g2;
    if (g3) g3.visible = lg === g3;
    // ===== النص =====
    // نحفظ حالة الـ Clipping لكل طبقة قبل أي تعديل ونرجّعها متل ما كانت (ما منغيّر ألوان القالب)
    var tl = null, strips = [], greens = [];
    for (var i = 0; i < lg.layers.length; i++) {
      var L = lg.layers[i];
      if (L.kind === LayerKind.TEXT) tl = L;
      else if (/مقياس|فسفوري|green/i.test(L.name)) greens.push(L);
      else if (/rectangle|strip|شريط/i.test(L.name)) strips.push(L);
    }
    if (!tl) throw new Error('لم أجد طبقة نص العنوان في القالب.');
    // بالقالب مجموعة السطرين مخفية وكل طبقاتها مخفية جوّاها (النص والـ Invert): لما نظهر المجموعة لازم نظهرهم كمان
    tl.visible = true;
    for (var vi = 0; vi < lg.layers.length; vi++) {
      var VL2 = lg.layers[vi], isG = false, isS = false;
      for (var gi = 0; gi < greens.length; gi++) if (greens[gi] === VL2) isG = true;
      for (var si2 = 0; si2 < strips.length; si2++) if (strips[si2] === VL2) isS = true;
      if (!isG && !isS) VL2.visible = true;
    }
    strips.sort(function (a, b) { return bnd(a).t - bnd(b).t; });
    // «تصغير النص» (زر، مش تلقائي): أكبر حجم خط بيوسع فيه أطول سطر جوّا بوكس القالب، نفس الحجم لكل الأسطر.
    // التصغير حوالين منتصف الشريط بالزبط، والشرائط والمقياس الفسفوري والمسافة بين الأسطر ما بتتغيّر.
    var FIT = null;
    if (P.shrink) {
      var FMIN = 0.6, ptOf = function (l) { return Number(l.textItem.size.as('pt')); };
      var midOf = function (l) { var rd = l.duplicate(doc, ElementPlacement.PLACEATBEGINNING); rd.textItem.contents = '\u0622\u0644\u0625\u062C\u064A\u0640\u0642\u064D'; var q = bnd(rd); rd.remove(); return (q.t + q.b) / 2; };
      var badAt = function (v) { var pr = tl.duplicate(doc, ElementPlacement.PLACEATBEGINNING), bd; try { if (v) pr.textItem.size = new UnitValue(v, 'pt'); bd = tooLongIn(pr, chk); } finally { pr.remove(); } return bd; };
      var size0 = ptOf(tl), step = 0.5, chk = lines, bad0 = [];
      // رقم من اللوحة (60–100) = حجم مكتوب بإيد المحرر بالنسبة لحجم القالب؛ true = أكبر حجم بيوسع. ولا مرة أكبر من القالب.
      var wantP = typeof P.shrink === 'number' ? Math.max(FMIN, Math.min(1, P.shrink / 100)) : 0;
      var target = wantP && wantP < 1 ? Math.round(size0 * wantP * 100) / 100 : 0, newPt = target;
      FIT = { scale: 1, size: size0, base: size0, want: wantP ? Math.round(wantP * 100) : 0, capped: false };
      bad0 = badAt(target);
      // رقم اختاره المستخدم وما بيوسع: ما منصغّر من عنا — منوقف ومنقله أكبر حجم بيوسع
      if (bad0.length && wantP) {
        var mx = maxPct(tl, pickBad(lines, bad0));
        doc.close(SaveOptions.DONOTSAVECHANGES); doc = null; WORK = null;
        app.preferences.rulerUnits = prevUnits;
        done({ ok: false, tooLong: bad0, max: mx, error: 'العنوان أطول من المطلوب، ولا يتسع بحجم ' + FIT.want + '%.' });
        return;
      }
      if (bad0.length) {
        FIT.capped = true;
        // السطر اللي وسع بالحجم الأصلي أكيد بيوسع بالأصغر: منقيس بس الأسطر الطويلة (أسرع). والفحص النهائي تحت بيعيد كل الأسطر
        chk = []; for (var c0 = 0; c0 < bad0.length; c0++) chk.push(lines[bad0[c0] - 1]);
        var loK = Math.ceil(size0 * FMIN / step), hiK = Math.ceil((target || size0) / step) - 1, bestK = 0, minBad = badAt(loK * step);
        for (var c1 = 0; c1 < minBad.length; c1++) minBad[c1] = bad0[minBad[c1] - 1];
        if (minBad.length) {
          doc.close(SaveOptions.DONOTSAVECHANGES); doc = null; WORK = null;
          app.preferences.rulerUnits = prevUnits;
          done({ ok: false, tooLong: minBad, max: 0, error: 'السطر ' + minBad.join(' و ') + ' أطول من المنطقة الآمنة حتى بأصغر حجم مسموح (' + Math.round(FMIN * 100) + '%). اختصره أو انقل كلمة إلى سطر آخر. (لم يتغير شيء)' });
          return;
        }
        for (bestK = loK; loK <= hiK;) { var mK = Math.floor((loK + hiK) / 2); if (badAt(mK * step).length) hiK = mK - 1; else { bestK = mK; loK = mK + 1; } }
        newPt = bestK * step;
      }
      if (newPt) {
        var sb1 = bnd(strips[0]), cY = (sb1.t + sb1.b) / 2, mid0 = midOf(tl), lead0 = Number(tl.textItem.leading.as('pt'));
        tl.textItem.size = new UnitValue(newPt, 'pt');
        FIT.size = ptOf(tl); FIT.scale = FIT.size / size0;
        if (Math.abs(FIT.size - newPt) > 0.05) throw new Error('لم يُطبَّق حجم الخط المحسوب (' + FIT.size + ' بدل ' + newPt + ').');
        if (Math.abs(Number(tl.textItem.leading.as('pt')) - lead0) > 0.05) tl.textItem.leading = new UnitValue(lead0, 'pt');
        var want = cY + (mid0 - cY) * FIT.scale;
        for (var fy = 0; fy < 3; fy++) { var off = want - midOf(tl); if (Math.abs(off) <= 0.5) break; tl.translate(0, off); }
        FIT.dy = Math.round((midOf(tl) - want) * 100) / 100;
        if (Math.abs(FIT.dy) > 1) throw new Error('لم يتوسّط النص داخل الشريط بعد التصغير (الفرق ' + FIT.dy + ' بكسل).');
      }
      log.push('shrink ' + FIT.base + '->' + FIT.size + ' (' + Math.round(FIT.scale * 1000) / 10 + '%) dy ' + (FIT.dy || 0));
    }
    // ممنوع نغيّر أي شي بالهوية: لا حجم بوكس النص ولا حجم الخط ولا مكانه.
    // لو سطر أطول من البوكس (فوتوشوب بيكسره لسطرين) منوقف وما منحفظ شي — المستخدم بيقصّره.
    var tooLong = tooLongIn(tl, lines);
    if (tooLong.length) {
      doc.close(SaveOptions.DONOTSAVECHANGES); doc = null; WORK = null;
      app.preferences.rulerUnits = prevUnits;
      done({ ok: false, tooLong: tooLong, max: LONG ? LONG.max : null, error: P.keepLines ? 'السطر ' + tooLong.join(' و ') + ' أطول من مربع النص في القالب — اختصره أو انقل كلمة إلى السطر التالي. (لم يتغير شيء في القالب)'
        : 'العنوان أطول مما يتسع له مربع النص حتى على ثلاثة أسطر (جرّبت كل التقسيمات) — اختصره كلمة أو كلمتين (مثلًا احذف علامات التنصيص أو النقاط). لم يتغير شيء في القالب.' });
      return;
    }
    tl.textItem.contents = lines.join('\r');
    // ===== قياس كل سطر: نسخة من طبقة النص فيها السطر لحاله (وقبله أسطر فاضية حتى يضل بنفس مكانه) =====
    var G = 0;
    for (i = 0; i < greens.length; i++) { var gb = bnd(greens[i]); G = Math.max(G, gb.r - gb.l); }
    if (!G) G = 57;
    // المقياس الفسفوري لازق بأول حرف بالبكسل (حد النص اليمين = أول حرف بالعربي)، والشريط بيخلص بآخره
    var pad = G, used = 0, how = '', gPos = [];
    for (i = 0; i < strips.length; i++) {
      var st = strips[i], sb = bnd(st);
      if (i >= n) { st.visible = false; continue; }
      var dup = tl.duplicate(doc, ElementPlacement.PLACEATBEGINNING);
      var pre = ''; for (var k = 0; k < i; k++) pre += '\r';
      dup.textItem.contents = pre + lines[i];
      var tb = bnd(dup); dup.remove();
      var L2 = Math.round(tb.l - pad), R2 = Math.round(tb.r) + G;
      gPos[i] = { x: Math.round(tb.r), t: sb.t };
      how = '';
      if (isLive(doc, st)) { try { fitLive(doc, st, L2, R2); how = 'live'; } catch (eF) { how = 'live failed (' + eF + ') '; } }
      if (how !== 'live') {
        try { st = shiftPill(doc, st, L2, R2) || st; strips[i] = st; how += 'pill'; }
        catch (eL) { stretch(st, L2, R2); how += 'stretch (' + eL + ')'; }
      }
      st.visible = true; used++;
      log.push('line ' + (i + 1) + ': text ' + Math.round(tb.l) + '-' + Math.round(tb.r) + ' strip ' + L2 + '-' + R2 + ' ' + how);
    }
    // مع «تصغير النص»: كل شريط لازم يكون جوّا حدود الأمان العمودية تبع القالب — غير هيك منوقف وما منطلّع صورة غلط
    if (FIT) {
      var gx = []; for (i = 0; GUIDES && i < GUIDES.length; i++) if (GUIDES[i].d === 'v') gx.push(AB.l + GUIDES[i].f * (AB.r - AB.l));
      gx.sort(function (a, b) { return a - b; });
      if (gx.length < 2) gx = [AB.l, AB.r];
      for (i = 0; i < n && i < strips.length; i++) {
        var sq = bnd(strips[i]);
        log.push('safe ' + (i + 1) + ': left ' + Math.round(sq.l - gx[0]) + ' right ' + Math.round(gx[gx.length - 1] - sq.r));
        if (sq.l < gx[0] - 1 || sq.r > gx[gx.length - 1] + 1) throw new Error('السطر ' + (i + 1) + ' خارج حدود الأمان بعد التصغير.');
      }
    }
    for (i = 0; i < clipState.length; i++) { try { if (clipState[i][0].grouped !== clipState[i][1]) clipState[i][0].grouped = clipState[i][1]; } catch (eR) {} }
    // ===== \u0644\u0648\u0646 \u0643\u0644 \u0634\u0631\u064A\u0637 (\u0623\u0628\u064A\u0636 / \u0644\u0648\u0646 \u0627\u0644\u0645\u0646\u0635\u0629) \u2014 \u0628\u062F\u0648\u0646 \u0645\u0627 \u0646\u0644\u0645\u0633 \u0634\u0643\u0644 \u0627\u0644\u0634\u0631\u064A\u0637 \u0648\u0644\u0627 \u0628\u0648\u0643\u0633 \u0627\u0644\u0646\u0635 =====
    // \u0627\u0644\u062A\u0639\u0628\u0626\u0629 \u0628\u062A\u0646\u0633\u062E \u0645\u0646 \u0634\u0631\u064A\u0637 \u0628\u0627\u0644\u0642\u0627\u0644\u0628 \u0644\u0648\u0646\u0647 \u0646\u0641\u0633 \u0627\u0644\u0644\u0648\u0646 \u0627\u0644\u0645\u0637\u0644\u0648\u0628 (\u0646\u0641\u0633 \u0627\u0644\u062A\u062F\u0631\u0651\u062C \u0648\u0627\u0644\u0634\u0641\u0627\u0641\u064A\u0629 \u0648\u0627\u0644\u0632\u0627\u0648\u064A\u0629 \u0628\u0627\u0644\u0632\u0628\u0637)\u060C
    // \u0648\u0644\u0648\u0646 \u0627\u0644\u0646\u0635 \u0628\u064A\u0645\u0634\u064A \u0645\u0639 \u0627\u0644\u0634\u0631\u064A\u0637 \u0639\u0646 \u0637\u0631\u064A\u0642 \u0645\u0627\u0633\u0643 \u0627\u0644\u0640 Invert \u062A\u0628\u0639 \u0627\u0644\u0642\u0627\u0644\u0628: \u0645\u0646\u0642\u0644\u0628\u0647 \u0628\u0633 \u0639\u0644\u0649 \u062D\u0632\u0645\u0629 \u0627\u0644\u0633\u0637\u0631 \u0627\u0644\u0644\u064A \u062A\u063A\u064A\u0651\u0631.
    var stripColors = function () {
      var fillOf = function (layer) {
        select(doc, layer);
        var r0 = new ActionReference(); r0.putEnumerated(sTID('layer'), sTID('ordinal'), sTID('targetEnum'));
        var al0 = executeActionGet(r0).getList(sTID('adjustment'));
        return { t: al0.getObjectType(0), d: al0.getObjectValue(0) };
      };
      var rgbOf = function (d) {
        var c = null;
        if (d.hasKey(cTID('Grad'))) { var cl = d.getObjectValue(cTID('Grad')).getList(cTID('Clrs')); c = cl.getObjectValue(0); c = c.getObjectValue(cTID('Clr ')); if (cl.getObjectValue(0).getObjectType(cTID('Clr ')) !== cTID('RGBC')) return null; }
        else if (d.hasKey(cTID('Clr '))) { if (d.getObjectType(cTID('Clr ')) !== cTID('RGBC')) return null; c = d.getObjectValue(cTID('Clr ')); }
        if (!c) return null;
        return [c.getDouble(cTID('Rd  ')), c.getDouble(cTID('Grn ')), c.getDouble(cTID('Bl  '))];
      };
      var isW = function (rgb) { return rgb[0] > 235 && rgb[1] > 235 && rgb[2] > 235; };
      // \u0645\u0635\u0627\u062F\u0631 \u0627\u0644\u062A\u0639\u0628\u0626\u0629: \u0645\u0646 \u0634\u0631\u0627\u0626\u0637 \u0646\u0641\u0633 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629\u060C \u0648\u0625\u0630\u0627 \u0645\u0627 \u0644\u0642\u064A\u0646\u0627 \u0645\u0646 \u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629 \u0627\u0644\u062A\u0627\u0646\u064A\u0629 (2 LINE / 3 LINE) \u0644\u0646\u0641\u0633 \u0627\u0644\u0645\u0646\u0635\u0629
      var src = { w: null, c: null }, cur = [], ci, si, x;
      for (si = 0; si < strips.length && si < n; si++) {
        x = fillOf(strips[si]); var rgb = rgbOf(x.d);
        cur.push(rgb ? (isW(rgb) ? 'w' : 'c') : null);
        if (rgb) src[isW(rgb) ? 'w' : 'c'] = src[isW(rgb) ? 'w' : 'c'] || x;
      }
      var other = lg === g3 ? g2 : g3;
      if ((!src.w || !src.c) && other) for (ci = 0; ci < other.layers.length; ci++) {
        var OL = other.layers[ci];
        if (OL.kind === LayerKind.TEXT || /\u0645\u0642\u064A\u0627\u0633|\u0641\u0633\u0641\u0648\u0631\u064A|green|invert/i.test(OL.name) || !/rectangle|strip|\u0634\u0631\u064A\u0637/i.test(OL.name)) continue;
        try { x = fillOf(OL); var r2 = rgbOf(x.d); if (r2) src[isW(r2) ? 'w' : 'c'] = src[isW(r2) ? 'w' : 'c'] || x; } catch (eO) {}
      }
      var changed = [], out = [];
      for (si = 0; si < strips.length && si < n; si++) {
        var want = P.colors[si] === 'w' || P.colors[si] === 'c' ? P.colors[si] : null;
        if (!want || !cur[si] || want === cur[si]) continue;
        if (!src[want]) { out.push('no ' + want + ' source'); continue; }
        select(doc, strips[si]);
        var rf = new ActionReference(); rf.putEnumerated(sTID('contentLayer'), cTID('Ordn'), cTID('Trgt'));
        var sd = new ActionDescriptor(); sd.putReference(cTID('null'), rf); sd.putObject(cTID('T   '), src[want].t, src[want].d);
        executeAction(cTID('setd'), sd, DialogModes.NO);
        changed.push(si); out.push('strip ' + (si + 1) + ' ' + cur[si] + '->' + want);
      }
      if (!changed.length) return 'colors: as template';
      // ===== \u0644\u0648\u0646 \u0627\u0644\u0646\u0635: \u0645\u0627\u0633\u0643 \u0627\u0644\u0640 Invert =====
      // ===== لون النص: ماسك الـ Invert تبع القالب بيضل زي ما هو =====
      // السطر اللي تحت الماسك بينقلب: فإذا بدنا نصه أسود منكتبه أبيض (والعكس). بس لون الحروف بيتغيّر — لا خط ولا حجم ولا بوكس.
      var inv = null;
      for (ci = 0; ci < lg.layers.length; ci++) { var IL = lg.layers[ci]; try { if (IL.kind === LayerKind.INVERSION || /invert/i.test(IL.name)) { inv = IL; break; } } catch (eI) {} }
      var fin = [];
      for (si = 0; si < strips.length && si < n; si++) { var w0 = P.colors[si] === 'w' || P.colors[si] === 'c' ? P.colors[si] : null; fin.push(w0 || cur[si] || (si ? 'c' : 'w')); }
      // مين من الأسطر تحت الماسك: منقرا الماسك كتحديد ومنشوف نص كل شريط جوّاه ولا لأ
      var cov = [], mT = null, mB = null;
      if (inv && inv.visible !== false) {
        select(doc, inv);
        var ri = new ActionReference(); ri.putEnumerated(sTID('layer'), sTID('ordinal'), sTID('targetEnum'));
        if (executeActionGet(ri).getBoolean(sTID('hasUserMask'))) {
          var dq = new ActionDescriptor(), rq = new ActionReference(), rq2 = new ActionReference();
          rq.putProperty(cTID('Chnl'), cTID('fsel')); dq.putReference(cTID('null'), rq);
          rq2.putEnumerated(cTID('Chnl'), cTID('Chnl'), cTID('Msk ')); dq.putReference(cTID('T   '), rq2);
          executeAction(cTID('setd'), dq, DialogModes.NO);
          try { var mb = doc.selection.bounds; mT = px(mb[1]); mB = px(mb[3]); } catch (eMB) { mT = mB = null; }
          try { doc.selection.deselect(); } catch (eD1) {}
        } else { mT = -1e9; mB = 1e9; }
      }
      for (si = 0; si < fin.length; si++) { var bq = bnd(strips[si]), cy = (bq.t + bq.b) / 2; cov.push(mT !== null && cy >= mT && cy <= mB); }
      out.push('mask y ' + (mT === null ? 'none' : Math.round(mT) + '-' + Math.round(mB)));
      // لون الحروف قبل الـ Invert لكل سطر
      var want0 = [];
      for (si = 0; si < fin.length; si++) { var dark = fin[si] === 'w'; want0.push(cov[si] ? (dark ? 255 : 0) : (dark ? 0 : 255)); }
      select(doc, tl);
      var tr = new ActionReference(); tr.putEnumerated(sTID('layer'), sTID('ordinal'), sTID('targetEnum'));
      var tk = executeActionGet(tr).getObjectValue(sTID('textKey'));
      var txt = tk.getString(sTID('textKey')), parts = txt.split(/\r/), spans = [], p0 = 0;
      for (si = 0; si < parts.length; si++) { spans.push([p0, p0 + parts[si].length + 1]); p0 += parts[si].length + 1; }
      var rs = tk.getList(sTID('textStyleRange')), nl = new ActionList(), need = false;
      for (ci = 0; ci < rs.count; ci++) {
        var rg = rs.getObjectValue(ci), fr = rg.getInteger(sTID('from')), to = rg.getInteger(sTID('to')), st0 = rg.getObjectValue(sTID('textStyle'));
        for (si = 0; si < spans.length; si++) {
          var a = Math.max(fr, spans[si][0]), b = Math.min(to, spans[si][1]);
          if (a >= b) continue;
          var ns = new ActionDescriptor(); ns.fromStream(st0.toStream());
          var v = si < want0.length ? want0[si] : null;
          if (v !== null) {
            var oldV = null;
            try { var oc = st0.getObjectValue(sTID('color')); oldV = Math.round((oc.getDouble(cTID('Rd  ')) + oc.getDouble(cTID('Grn ')) + oc.getDouble(cTID('Bl  '))) / 3); } catch (eOC) {}
            if (oldV === null || Math.abs(oldV - v) > 30) need = true;
            var cd = new ActionDescriptor(); cd.putDouble(cTID('Rd  '), v); cd.putDouble(cTID('Grn '), v); cd.putDouble(cTID('Bl  '), v);
            ns.putObject(sTID('color'), sTID('RGBColor'), cd);
          }
          var nr = new ActionDescriptor(); nr.putInteger(sTID('from'), a); nr.putInteger(sTID('to'), b); nr.putObject(sTID('textStyle'), sTID('textStyle'), ns);
          nl.putObject(sTID('textStyleRange'), nr);
        }
      }
      for (si = 0; si < fin.length; si++) out.push('text ' + (si + 1) + (cov[si] ? ' masked' : '') + ' base ' + (want0[si] ? 'white' : 'black'));
      if (!need) return out.join(', ') + ' | text as is';
      // بعد التلوين لازم حدود النص تضل نفسها بالزبط — غير هيك منرجع خطوة لورا وما منغيّر شي بالنص
      var hs = doc.activeHistoryState, tb0 = bnd(tl);
      tk.putList(sTID('textStyleRange'), nl);
      var sd2 = new ActionDescriptor(), rr2 = new ActionReference(); rr2.putEnumerated(sTID('textLayer'), sTID('ordinal'), sTID('targetEnum'));
      sd2.putReference(cTID('null'), rr2); sd2.putObject(sTID('to'), sTID('textLayer'), tk);
      executeAction(sTID('set'), sd2, DialogModes.NO);
      var tb1 = bnd(tl);
      if (Math.abs(tb1.l - tb0.l) > 1 || Math.abs(tb1.r - tb0.r) > 1 || Math.abs(tb1.t - tb0.t) > 1 || Math.abs(tb1.b - tb0.b) > 1) {
        try { doc.activeHistoryState = hs; } catch (eH) {}
        out.push('text FAIL bounds moved ' + [tb0.l, tb0.t, tb0.r, tb0.b].join(',') + ' -> ' + [tb1.l, tb1.t, tb1.r, tb1.b].join(',') + ' (undone)');
      }
      return out.join(', ');
    };
    if (P.colors && P.colors.length) { try { log.push('colors: ' + stripColors()); } catch (eSC) { log.push('colors err ' + eSC + (eSC.line ? ' @' + eSC.line : '')); } }
    // القطع الخضرا: أدوات قياس بس — بتنخفى قبل التصدير
    for (i = 0; i < greens.length; i++) greens[i].visible = false;
    // ===== تصدير JPG للستوري بس (بدون PSD) =====
    // تعديل يدوي: منسيب الشغل مفتوح بالفوتوشوب كملف جديد باسم الثمبنيل (مش القالب — حتى Cmd+S ما يكتب فوق القالب)
    // الدوائر آخر شي (ونسخة بلا دوائر لشاشة المعاينة، عشان تحريكها باللوحة يضل فوري)
    if (P.circles && P.circles.length && place) {
      if (P.cleanJpg) exportJpg(doc, AB, P.cleanJpg);
      app.activeDocument = doc;
      putCircles(doc, ab, { l: AB.l + place.l, t: AB.t + place.t, r: AB.l + place.l + place.w, b: AB.t + place.t + place.h }, P.circles);
    }
    if (P.manual) {
      var wd = doc.duplicate(P.docName || 'Thumbnail', false);
      doc.close(SaveOptions.DONOTSAVECHANGES);
      app.activeDocument = wd;
      try { select(wd, find(wd, BOARD)); } catch (eW) {}
      app.preferences.rulerUnits = prevUnits;
      try { app.bringToFront(); } catch (eB) {}
      done({ ok: true, manual: true, doc: String(wd.name), jpg: P.outJpg, lines: n });
      return;
    }
    if (P.overlay) {
      // القالب فوق أسود وفوق أبيض: من الفرق بينهم اللوحة بتطلّع الشفافية بالزبط (تصدير الفوتوشوب بيحط أبيض ورا القالب)
      // طبقة مليانة لون بأسفل مجموعة القالب نفسها (مكان صورة الضيف اليمين)
      var gz = ab.layers[ab.layers.length - 1]; select(doc, gz);
      for (var oi = 0; oi < 2; oi++) {
        var oc = new SolidColor(); oc.rgb.red = oc.rgb.green = oc.rgb.blue = oi ? 255 : 0;
        var fd = new ActionDescriptor(), fr = new ActionReference(), fu = new ActionDescriptor(), fs0 = new ActionDescriptor(), fc = new ActionDescriptor();
        fr.putClass(sTID('contentLayer')); fd.putReference(cTID('null'), fr);
        fc.putDouble(cTID('Rd  '), oi ? 255 : 0); fc.putDouble(cTID('Grn '), oi ? 255 : 0); fc.putDouble(cTID('Bl  '), oi ? 255 : 0);
        fs0.putObject(cTID('Clr '), cTID('RGBC'), fc); fu.putObject(cTID('Type'), sTID('solidColorLayer'), fs0); fd.putObject(cTID('Usng'), sTID('contentLayer'), fu);
        executeAction(cTID('Mk  '), fd, DialogModes.NO);   // بينعمل فوق الطبقة المختارة = تحت كل طبقات القالب الظاهرة، والسابق (الأسود) بيتغطّى
        exportJpg(doc, AB, P.overlay + (oi ? '_w' : '_b') + '.jpg');
      }
      app.activeDocument = doc;
    }
    if (P.outJpg) exportJpg(doc, AB, P.outJpg);
    // المعاينة: مكان المقاييس الفسفورية (لاصقة بأول حرف) — اللوحة بترسمها فوق المعاينة، بدل تصدير صورة تانية
    if (P.outJpg && P.draft) {
      try {
        var gs = greens.slice(0).sort(function (a, b) { return bnd(a).t - bnd(b).t; });
        MARKS = [];
        for (i = 0; i < gs.length && i < n; i++) {
          if (!gPos[i]) continue;
          var gb2 = bnd(gs[i]);
          MARKS.push({ l: gPos[i].x - AB.l, t: gb2.t - AB.t, w: gb2.r - gb2.l, h: gb2.b - gb2.t });
        }
        log.push('marks ' + MARKS.length);
      } catch (eMk) { MARKS = null; log.push('marks err ' + eMk); }
    }
    // نسخة PSD من الشغل (بطبقاتها) جنب الـ JPG — «as copy» حتى القالب نفسه ما يتغيّر
    if (P.outPsd) savePsd(doc, AB, P.outPsd);
    // ملف الشغل بيتعلّم بالآخر (بعد ما تخلص الصورة والنص والتصدير) — نفس خطوات البناء القديمة بالظبط لحد هون
    if (P.keepWork) { try { var wid = BOARD + ':' + new Date().getTime(); doc.info.instructions = 'sbthumb:' + wid; WORK = { id: wid }; } catch (eWk) { WORK = null; log.push('work tag: ' + eWk); } }
    if (P.keepWork && WORK) WORK.sig = histSig(doc);
    else if (!P.keepOpen) doc.close(SaveOptions.DONOTSAVECHANGES);
    app.preferences.rulerUnits = prevUnits;
    done({ ok: true, lines: n, strips: used, jpg: P.outJpg, split: lines, place: place, fit: FIT, longT: LONG });
  } catch (e) {
    // الشغل اللي ما خلص بيتسكّر بدون حفظ (ما بيضل شي معدّل مفتوح بالفوتوشوب)
    try { if (doc) doc.close(SaveOptions.DONOTSAVECHANGES); } catch (eX) {}
    WORK = null; MARKS = null;
    try { done({ ok: false, error: String(e && e.message || e) + (e && e.line ? ' (line ' + e.line + ')' : '') }); } catch (e2) {}
  }
})();
