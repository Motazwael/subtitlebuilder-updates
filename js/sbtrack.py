# -*- coding: utf-8 -*-
# محرك التتبع لتبويب «شبكات» — يلحق مربع (المذيع) فريم فريم بـ OpenCV CSRT،
# ويرجع لما يضيع عن طريق مطابقة قالب (template) حوالين آخر مكان معروف.
# الاستخدام:
#   python sbtrack.py info  <video>
#   python sbtrack.py frame <video> <sec> <out.jpg> [maxSide]
#   python sbtrack.py track <config.json>
#   python sbtrack.py point <config.json>   (تراك عنصر بالفيديوغراف)
# كل الإحداثيات بالمخرجات نسبية (0..1) من عرض/ارتفاع الفيديو كما يظهر (بعد التدوير).
import sys, os, json, math

def out(o):
    sys.stdout.write(json.dumps(o, ensure_ascii=False) + "\n"); sys.stdout.flush()

def progress(p, msg=""):
    sys.stdout.write("PROGRESS %.4f %s\n" % (p, msg)); sys.stdout.flush()

try:
    import cv2
    import numpy as np
except Exception as e:
    out({"ok": False, "error": "OpenCV غير مثبت: %s" % e}); sys.exit(2)

def open_video(path):
    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        raise RuntimeError("تعذّر فتح الفيديو: " + path)
    try: cap.set(cv2.CAP_PROP_ORIENTATION_AUTO, 1)
    except Exception: pass
    return cap

def video_info(cap):
    fps = cap.get(cv2.CAP_PROP_FPS) or 0
    if not fps or fps != fps or fps > 240: fps = 25.0
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    ok, fr = cap.read()
    if not ok: raise RuntimeError("الفيديو ما فيه فريمات مقروءة")
    h, w = fr.shape[:2]
    cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
    return {"fps": fps, "frames": n, "w": w, "h": h, "dur": (n / fps if n else 0)}

def resize_max(img, max_side):
    h, w = img.shape[:2]
    s = float(max_side) / max(w, h)
    if s >= 1: return img, 1.0
    return cv2.resize(img, (int(round(w * s)), int(round(h * s))), interpolation=cv2.INTER_AREA), s

def seek(cap, idx):
    cap.set(cv2.CAP_PROP_POS_FRAMES, max(0, idx))

def make_tracker():
    for f in ("TrackerCSRT_create",):
        if hasattr(cv2, f): return getattr(cv2, f)()
    if hasattr(cv2, "TrackerCSRT"): return cv2.TrackerCSRT.create()
    if hasattr(cv2, "legacy") and hasattr(cv2.legacy, "TrackerCSRT_create"): return cv2.legacy.TrackerCSRT_create()
    raise RuntimeError("نسخة OpenCV ما فيها CSRT (لازم opencv-contrib-python)")

def clamp_box(b, W, H):
    x, y, w, h = b
    w = max(8, min(w, W)); h = max(8, min(h, H))
    x = max(0, min(x, W - w)); y = max(0, min(y, H - h))
    return (int(round(x)), int(round(y)), int(round(w)), int(round(h)))

class Follower(object):
    """CSRT + إعادة التقاط بمطابقة القالب لما التتبع يفشل أو يقفز قفزة غير منطقية."""
    def __init__(self, frame, box):
        self.H, self.W = frame.shape[:2]
        self.box = clamp_box(box, self.W, self.H)
        self.tpl0 = self._patch(frame, self.box)
        self.tplLast = self.tpl0
        self.lost = 0
        self.good = 0
        self._init(frame, self.box)

    def _patch(self, frame, b):
        x, y, w, h = b
        return cv2.cvtColor(frame[y:y + h, x:x + w], cv2.COLOR_BGR2GRAY)

    def _init(self, frame, b):
        self.tr = make_tracker()
        self.tr.init(frame, tuple(int(v) for v in b))

    def _reacquire(self, frame):
        x, y, w, h = self.box
        r = 2.5 + min(self.lost, 25) * 0.25  # نوسّع البحث كل ما طوّل الضياع
        sx0 = int(max(0, x + w / 2 - w * r)); sx1 = int(min(self.W, x + w / 2 + w * r))
        sy0 = int(max(0, y + h / 2 - h * r)); sy1 = int(min(self.H, y + h / 2 + h * r))
        region = cv2.cvtColor(frame[sy0:sy1, sx0:sx1], cv2.COLOR_BGR2GRAY)
        best = (-1, None)
        for tpl in (self.tplLast, self.tpl0):
            th, tw = tpl.shape[:2]
            if region.shape[0] < th or region.shape[1] < tw: continue
            res = cv2.matchTemplate(region, tpl, cv2.TM_CCOEFF_NORMED)
            _, mx, _, loc = cv2.minMaxLoc(res)
            if mx > best[0]: best = (mx, (sx0 + loc[0], sy0 + loc[1], tw, th))
        return best

    def step(self, frame):
        ok, b = self.tr.update(frame)
        st = "ok"
        if ok:
            b = clamp_box(b, self.W, self.H)
            px, py = self.box[0] + self.box[2] / 2.0, self.box[1] + self.box[3] / 2.0
            nx, ny = b[0] + b[2] / 2.0, b[1] + b[3] / 2.0
            jump = math.hypot(nx - px, ny - py) / max(self.box[2], self.box[3])
            if jump > 0.6: ok = False  # قفزة كبيرة بفريم واحد = غالباً لحق شي تاني
        if ok:
            self.box = b; self.lost = 0; self.good += 1
            if self.good % 15 == 0:
                # نحدّث القالب «الأخير» بس لما المربع ثابت الحجم تقريباً، عشان ما ينجرف
                self.tplLast = self._patch(frame, b)
            return self.box, st, 1.0
        self.lost += 1
        score, nb = self._reacquire(frame)
        if nb is not None and score >= 0.55:
            self.box = clamp_box(nb, self.W, self.H)
            self._init(frame, self.box)
            self.lost = 0
            return self.box, "reacq", float(score)
        return self.box, "lost", float(max(score, 0))

def gray_of(img):
    return cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

def gmotion(g0, g1, box):
    """حركة الكاميرا بين فريمين: إزاحة الخلفية (بكسل) من g0 لـ g1، مع استبعاد مربع المذيع
    (مكبّر شوي) عشان حركته هو ما تنحسب كحركة كاميرا. بيرجع (dx, dy, عدد النقاط)."""
    H, W = g0.shape[:2]
    mask = np.full((H, W), 255, np.uint8)
    if box is not None:
        x, y, w, h = box
        mx, my = int(w * 0.35), int(h * 0.25)
        mask[max(0, y - my):min(H, y + h + my), max(0, x - mx):min(W, x + w + mx)] = 0
    p0 = cv2.goodFeaturesToTrack(g0, maxCorners=250, qualityLevel=0.01, minDistance=8, mask=mask, blockSize=7)
    if p0 is None or len(p0) < 8: return 0.0, 0.0, 0
    p1, st, _ = cv2.calcOpticalFlowPyrLK(g0, g1, p0, None, winSize=(21, 21), maxLevel=3)
    if p1 is None: return 0.0, 0.0, 0
    good = st.reshape(-1) == 1
    a, b = p0.reshape(-1, 2)[good], p1.reshape(-1, 2)[good]
    if len(a) < 8: return 0.0, 0.0, 0
    m, inl = cv2.estimateAffinePartial2D(a, b, method=cv2.RANSAC, ransacReprojThreshold=2.0)
    if inl is not None and int(inl.sum()) >= 8:
        sel = inl.reshape(-1) == 1
        a, b = a[sel], b[sel]
    d = np.median(b - a, axis=0)
    return float(d[0]), float(d[1]), int(len(a))

def cmd_info(path):
    cap = open_video(path)
    out(dict(ok=True, **video_info(cap)))

def cmd_frame(path, sec, dst, max_side=960):
    cap = open_video(path)
    info = video_info(cap)
    seek(cap, int(round(float(sec) * info["fps"])))
    ok, fr = cap.read()
    if not ok: raise RuntimeError("تعذّر قراءة الفريم عند %.2f ث" % float(sec))
    fr, _ = resize_max(fr, int(max_side))
    cv2.imwrite(dst, fr, [cv2.IMWRITE_JPEG_QUALITY, 88])
    out(dict(ok=True, file=dst, w=info["w"], h=info["h"], fps=info["fps"]))

def norm(b, W, H):
    x, y, w, h = b
    return {"cx": (x + w / 2.0) / W, "cy": (y + h / 2.0) / H, "bw": float(w) / W, "bh": float(h) / H}

_HOG = None
def hog():
    global _HOG
    if _HOG is None:
        _HOG = cv2.HOGDescriptor()
        _HOG.setSVMDetector(cv2.HOGDescriptor_getDefaultPeopleDetector())
    return _HOG

def people(small):
    """كاشف أشخاص (واقفين، جسم كامل تقريباً) مدمج بـ OpenCV. بيرجع [(box, score)]."""
    try:
        rects, w = hog().detectMultiScale(small, winStride=(4, 4), padding=(8, 8), scale=1.05)
    except Exception:
        return []
    w = np.array(w).reshape(-1)
    return [(tuple(int(v) for v in r), float(sc)) for r, sc in zip(rects, w)]

def color_hist(img, b):
    """بصمة ألوان (لبس المذيع) من نص المربع — بتفرّقه عن أي شخص تاني حتى لو تغيّر حجمه."""
    x, y, w, h = b
    x0, y0 = int(x + w * 0.25), int(y + h * 0.25)
    x1, y1 = int(x + w * 0.75), int(y + h * 0.75)
    H, W = img.shape[:2]
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, max(x0 + 2, x1)), min(H, max(y0 + 2, y1))
    hsv = cv2.cvtColor(img[y0:y1, x0:x1], cv2.COLOR_BGR2HSV)
    hh = cv2.calcHist([hsv], [0, 1], None, [30, 32], [0, 180, 0, 256])
    cv2.normalize(hh, hh, 1, 0, cv2.NORM_L1)
    return hh

def cdist(a, b):
    return float(cv2.compareHist(a, b, cv2.HISTCMP_BHATTACHARYYA))

def person_ratio(small, box):
    """مكان مربع المستخدم نسبةً لجسم الشخص كامل (من كاشف الأشخاص) — منستخدمه لنرسم نفس
    المربع على المذيع لما نلاقيه بلقطة تانية بحجم مختلف."""
    bx, by, bw, bh = box
    cx, cy = bx + bw / 2.0, by + bh / 2.0
    best = None
    for (x, y, w, h), sc in people(small):
        if x <= cx <= x + w and y <= cy <= y + h and (best is None or sc > best[1]): best = ((x, y, w, h), sc)
    if not best: return None
    x, y, w, h = best[0]
    return ((bx - x) / float(w), (by - y) / float(h), bw / float(w), bh / float(h))

def find_by_people(small, ref_hist, ratio):
    best = (9.0, None)
    for (x, y, w, h), sc in people(small):
        if sc < 0.8: continue
        b = (x + ratio[0] * w, y + ratio[1] * h, ratio[2] * w, ratio[3] * h)
        d = cdist(ref_hist, color_hist(small, b))
        if d < best[0]: best = (d, b)
    return best

def find_presenter(small, tpls):
    """يدوّر على المذيع بكل الفريم بمطابقة القوالب بأحجام مختلفة. بيرجع (score, box)."""
    g = gray_of(small)
    H, W = g.shape[:2]
    best = (-1.0, None)
    for tpl in tpls:
        th0, tw0 = tpl.shape[:2]
        for sc in (0.6, 0.75, 0.9, 1.0, 1.15, 1.35, 1.6):
            tw, th = int(tw0 * sc), int(th0 * sc)
            if tw < 12 or th < 12 or tw >= W or th >= H: continue
            t2 = cv2.resize(tpl, (tw, th), interpolation=cv2.INTER_AREA)
            res = cv2.matchTemplate(g, t2, cv2.TM_CCOEFF_NORMED)
            _, mx, _, loc = cv2.minMaxLoc(res)
            if mx > best[0]: best = (float(mx), (loc[0], loc[1], tw, th))
    return best

def scan_shots(cap, f0, f1, fps, thumb_cb, prog):
    """تمريرة سريعة على الكليب كله: بتلاقي أماكن تغيّر اللقطة (قطع المونتاج) وبتحفظ صور المعاينة."""
    seek(cap, f0)
    cuts = [f0]
    prevH = prevG = None
    hist_hist, diff_hist = [], []
    total = max(1, f1 - f0 + 1)
    for idx in range(f0, f1 + 1):
        ok, fr = cap.read()
        if not ok: break
        thumb_cb(idx, fr)
        tiny, _ = resize_max(fr, 192)
        hsv = cv2.cvtColor(tiny, cv2.COLOR_BGR2HSV)
        hist = cv2.calcHist([hsv], [0, 1], None, [32, 32], [0, 180, 0, 256])
        cv2.normalize(hist, hist)
        g = gray_of(tiny).astype(np.float32)
        if prevH is not None:
            corr = cv2.compareHist(prevH, hist, cv2.HISTCMP_CORREL)
            diff = float(np.mean(np.abs(g - prevG))) / 255.0
            hs, ds = 1.0 - corr, diff
            # قطع = تغيّر مفاجئ كبير مقارنة بالفريمات اللي قبله مباشرة (مش رقم ثابت)، عشان
            # حركة الكاميرا العادية أو شاشة الاستوديو المتحركة ما تنحسب قطع
            mh = float(np.median(hist_hist)) if hist_hist else 0.0
            md = float(np.median(diff_hist)) if diff_hist else 0.0
            is_cut = (hs > 0.5) or (hs > 0.12 and hs > 8 * mh + 0.02) or (ds > 0.1 and ds > 6 * md + 0.02 and hs > 0.05)
            if is_cut and idx - cuts[-1] >= max(3, int(fps * 0.25)):
                cuts.append(idx)
            else:
                hist_hist.append(hs); diff_hist.append(ds)
                if len(hist_hist) > 25: hist_hist.pop(0); diff_hist.pop(0)
        prevH, prevG = hist, g
        if (idx - f0) % 15 == 0: prog((idx - f0) / float(total))
    last = idx if 'idx' in locals() else f1
    bounds = cuts + [min(f1, last) + 1]
    return [(bounds[i], bounds[i + 1] - 1) for i in range(len(bounds) - 1) if bounds[i + 1] - 1 >= bounds[i]]

def cmd_track(cfg_path):
    cfg = json.load(open(cfg_path, "r", encoding="utf-8"))
    cap = open_video(cfg["video"])
    info = video_info(cap)
    fps = info["fps"]
    f0 = max(0, int(round(float(cfg["t0"]) * fps)))
    f1 = int(round(float(cfg["t1"]) * fps))
    if info["frames"]: f1 = min(f1, info["frames"] - 1)
    fi = min(max(int(round(float(cfg["tInit"]) * fps)), f0), f1)
    max_side = int(cfg.get("analysis", 640))
    thumb_every = max(1, int(round(float(cfg.get("thumbEvery", 0.2)) * fps)))
    thumbs_dir = cfg.get("thumbs")
    if thumbs_dir and not os.path.isdir(thumbs_dir): os.makedirs(thumbs_dir)
    res = {}
    thumbs = []

    def thumb_cb(idx, fr):
        if not thumbs_dir or (idx - f0) % thumb_every: return
        p = os.path.join(thumbs_dir, "t%06d.jpg" % idx)
        th, _ = resize_max(fr, 480)
        cv2.imwrite(p, th, [cv2.IMWRITE_JPEG_QUALITY, 80])
        thumbs.append({"t": idx / fps, "file": p})

    # ---- اللقطات: إما جاية جاهزة (تصحيح لقطة وحدة) أو منلاقيها هلق
    only = bool(cfg.get("only"))
    if cfg.get("shots"):
        shots = [tuple(x) for x in cfg["shots"]]
        SCAN = 0.0
    else:
        SCAN = 0.3
        shots = scan_shots(cap, f0, f1, fps, thumb_cb, lambda p: progress(p * SCAN))
    user_shot = 0
    for k, (a, b) in enumerate(shots):
        if a <= fi <= b: user_shot = k
    order = [user_shot] if only else [user_shot] + [k for k in range(len(shots)) if k != user_shot]
    work_total = float(sum(shots[k][1] - shots[k][0] + 1 for k in order)) or 1.0
    done = [0]

    def tick():
        done[0] += 1
        if done[0] % 10 == 0: progress(SCAN + (1 - SCAN) * min(0.999, done[0] / work_total))

    def rec(idx, small, box, st, sc, shot):
        H, W = small.shape[:2]
        d = norm(box, W, H); d.update({"t": idx / fps, "st": st, "sc": round(sc, 3), "shot": shot})
        if idx % 5 == 0 or st == "init":
            # هل اللي عم نلحقه لسا هو المذيع؟ (لو الكاميرا دخلت جوّا الشاشة والمذيع طلع من الكادر،
            # المتتبع بيعلق على شي تاني — بصمة الألوان بتكشف هالشي)
            d["cd"] = round(cdist(ref_hist, color_hist(small, box)), 3)
        res[idx] = d
        tick()

    def read_small(idx):
        seek(cap, idx)
        ok, fr = cap.read()
        if not ok: return None
        return resize_max(fr, max_side)[0]

    def track_shot(k, init_idx, small0, box0):
        """يلحق المذيع جوّا لقطة وحدة بس، لقدّام ولورا من فريم البداية."""
        a, b = shots[k]
        H, W = small0.shape[:2]
        fol = Follower(small0, box0)
        rec(init_idx, small0, fol.box, "init", 1.0, k)
        res[init_idx]["gx"] = res[init_idx]["gy"] = 0.0
        g0 = gray_of(small0); gPrev = g0
        seek(cap, init_idx + 1)
        for idx in range(init_idx + 1, b + 1):
            ok, fr = cap.read()
            if not ok: break
            small, _ = resize_max(fr, max_side)
            g = gray_of(small)
            dx, dy, npt = gmotion(gPrev, g, fol.box)
            bx, st, sc = fol.step(small)
            rec(idx, small, bx, st, sc, k)
            res[idx]["gx"], res[idx]["gy"] = dx / W, dy / H
            gPrev = g
        last_tpl = fol.tplLast
        if init_idx > a:
            fol = Follower(small0, box0)
            gNext = g0
            end = init_idx - 1
            while end >= a:
                start = max(a, end - 119)
                seek(cap, start)
                buf = []
                for idx in range(start, end + 1):
                    ok, fr = cap.read()
                    if not ok: break
                    buf.append(resize_max(fr, max_side)[0])
                for j in range(len(buf) - 1, -1, -1):
                    g = gray_of(buf[j])
                    dx, dy, npt = gmotion(g, gNext, fol.box)
                    nx = res.get(start + j + 1)
                    if nx is not None and nx.get("shot") == k: nx["gx"], nx["gy"] = dx / W, dy / H
                    bx, st, sc = fol.step(buf[j])
                    rec(start + j, buf[j], bx, st, sc, k)
                    res[start + j]["gx"] = res[start + j]["gy"] = 0.0
                    gNext = g
                end = start - 1
        return last_tpl

    bx = cfg["box"]  # نسبي من الفريم الكامل، على الفريم fi
    small = read_small(fi)
    if small is None: raise RuntimeError("تعذّر قراءة فريم البداية")
    H, W = small.shape[:2]
    box0 = clamp_box((bx[0] * W, bx[1] * H, bx[2] * W, bx[3] * H), W, H)
    tpls = [gray_of(small)[box0[1]:box0[1] + box0[3], box0[0]:box0[0] + box0[2]]]
    ref_hist = color_hist(small, box0)
    ratio = person_ratio(small, box0)
    shot_info = []
    for k in order:
        a, b = shots[k]
        if k == user_shot:
            lt = track_shot(k, fi, small, box0)
            tpls.append(lt)
            shot_info.append({"i": k, "a": a, "b": b, "mode": "track", "found": 1.0})
            continue
        # لقطة تانية: هل المذيع فيها؟ منجرّب بأولها وبنصّها
        best = (-1.0, None, None, None)
        probes = sorted(set([min(b, a + int(fps * 0.2)), (a + 3 * b) // 4 if b - a > fps else a, (a + b) // 2]))
        for idx in probes:
            sm = read_small(idx)
            if sm is None: continue
            if ratio is not None:
                d, bb = find_by_people(sm, ref_hist, ratio)
                sc = 1.0 - d if bb is not None and d < 0.55 else -1.0
            else:
                sc, bb = find_presenter(sm, tpls[-4:])
                # احتياطي بالقالب: لازم كمان الألوان تطابق
                if bb is not None and cdist(ref_hist, color_hist(sm, clamp_box(bb, W, H))) > 0.55: sc = -1.0
            if sc > best[0]: best = (sc, bb, idx, sm)
        if best[1] is not None and best[0] >= (0.45 if ratio is not None else 0.6):
            lt = track_shot(k, best[2], best[3], clamp_box(best[1], W, H))
            if len(tpls) < 6: tpls.append(lt)
            shot_info.append({"i": k, "a": a, "b": b, "mode": "track", "found": round(best[0], 3)})
        else:
            # المذيع مش موجود (فيديو منبثق/لقطة تانية) — ما منتتبع هون
            for idx in range(a, b + 1):
                res[idx] = {"t": idx / fps, "st": "skip", "shot": k, "cx": None, "cy": None, "bw": 0, "bh": 0, "sc": 0, "gx": 0.0, "gy": 0.0}
                tick()
            shot_info.append({"i": k, "a": a, "b": b, "mode": "skip", "found": round(max(best[0], 0), 3)})
    # الفريمات اللي المتتبع فيها علق على شي مش المذيع (بصمة الألوان بعيدة) بتنحسب ضايعة،
    # فالكادر بيضل ثابت على آخر مكان صح بدل ما يلحق الشي الغلط
    keys_sorted = sorted(res.keys())
    lastcd = None
    for k in keys_sorted:
        f = res[k]
        if f.get("st") == "skip": lastcd = None; continue
        if "cd" in f: lastcd = f["cd"]
        if lastcd is not None and lastcd > 0.62 and f["st"] != "init": f["st"] = "lost"
    frames = [res[k] for k in keys_sorted]
    thumbs.sort(key=lambda o: o["t"])
    shot_info.sort(key=lambda o: o["a"])
    for sh in shot_info: sh["t0"], sh["t1"] = sh["a"] / fps, sh["b"] / fps
    progress(1.0)
    json.dump({"ok": True, "fps": fps, "w": info["w"], "h": info["h"], "frames": frames, "thumbs": thumbs, "shots": shot_info},
              open(cfg["out"], "w", encoding="utf-8"))
    out({"ok": True, "out": cfg["out"], "count": len(frames), "shots": len(shot_info),
         "skipped": sum(1 for x in shot_info if x["mode"] == "skip"),
         "lost": sum(1 for f in frames if f["st"] == "lost")})

# ===================================================================== تراك نقطة (تبويب الفيديوغراف)
# عنصر (كلمة/أيقونة) بيمشي مع شي بالفيديو متل Track بالأفتر: Optical Flow لنقاط جوّا المربع (دقة أجزاء البكسل)
# + تصحيح خفيف من صورة الشي الأصلية حتى ما ينجرف + إعادة التقاط لما يضيع. النعومة بتنعمل باللوحة.
def _subpix_peak(res, loc):
    x, y = loc
    dx = dy = 0.0
    if 0 < x < res.shape[1] - 1:
        a, b, c = res[y, x - 1], res[y, x], res[y, x + 1]; den = a - 2 * b + c
        if abs(den) > 1e-9: dx = 0.5 * (a - c) / den
    if 0 < y < res.shape[0] - 1:
        a, b, c = res[y - 1, x], res[y, x], res[y + 1, x]; den = a - 2 * b + c
        if abs(den) > 1e-9: dy = 0.5 * (a - c) / den
    return x + max(-1, min(1, dx)), y + max(-1, min(1, dy))

class PointTracker(object):
    def __init__(self, g, cx, cy, w, h):
        self.H, self.W = g.shape[:2]
        self.w, self.h = max(12.0, w), max(12.0, h)
        self.cx, self.cy = cx, cy
        self.tpl0 = self._patch(g)
        self.tplB = self.tpl0
        self.good = 0

    def _patch(self, g):
        x0 = int(round(self.cx - self.w / 2)); y0 = int(round(self.cy - self.h / 2))
        x0 = max(0, min(self.W - int(self.w), x0)); y0 = max(0, min(self.H - int(self.h), y0))
        return g[y0:y0 + int(self.h), x0:x0 + int(self.w)].copy()

    def _match(self, g, r):
        best = (-1.0, None)
        for tpl in (self.tplB, self.tpl0):
            # القالب بحجم الشي الحالي (لو قرّب أو بعّد)
            if abs(self.w / tpl.shape[1] - 1) > 0.03 or abs(self.h / tpl.shape[0] - 1) > 0.03:
                tpl = cv2.resize(tpl, (max(8, int(round(self.w))), max(8, int(round(self.h)))), interpolation=cv2.INTER_LINEAR)
            th, tw = tpl.shape[:2]
            sx0 = int(max(0, self.cx - tw / 2.0 - r)); sx1 = int(min(self.W, self.cx + tw / 2.0 + r))
            sy0 = int(max(0, self.cy - th / 2.0 - r)); sy1 = int(min(self.H, self.cy + th / 2.0 + r))
            reg = g[sy0:sy1, sx0:sx1]
            if reg.shape[0] <= th or reg.shape[1] <= tw: continue
            res = cv2.matchTemplate(reg, tpl, cv2.TM_CCOEFF_NORMED)
            _, mx, _, loc = cv2.minMaxLoc(res)
            if mx > best[0]:
                px, py = _subpix_peak(res, loc)
                best = (float(mx), (sx0 + px + tw / 2.0, sy0 + py + th / 2.0))
        return best

    def step(self, g0, g1):
        x0 = int(max(0, self.cx - self.w / 2)); x1 = int(min(self.W, self.cx + self.w / 2))
        y0 = int(max(0, self.cy - self.h / 2)); y1 = int(min(self.H, self.cy + self.h / 2))
        n = 0
        if x1 - x0 >= 8 and y1 - y0 >= 8:
            mask = np.zeros_like(g0); mask[y0:y1, x0:x1] = 255
            p0 = cv2.goodFeaturesToTrack(g0, maxCorners=120, qualityLevel=0.005, minDistance=3, mask=mask, blockSize=5)
            if p0 is None or len(p0) < 8:
                xs = np.linspace(x0 + 2, x1 - 3, 6); ys = np.linspace(y0 + 2, y1 - 3, 6)
                grid = np.array([[[x, y]] for y in ys for x in xs], np.float32)
                p0 = grid if p0 is None else np.vstack([p0.astype(np.float32), grid])
            p0 = p0.astype(np.float32)
            lk = dict(winSize=(21, 21), maxLevel=3, criteria=(cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 30, 0.01))
            p1, s1, _ = cv2.calcOpticalFlowPyrLK(g0, g1, p0, None, **lk)
            if p1 is not None:
                pb, s2, _ = cv2.calcOpticalFlowPyrLK(g1, g0, p1, None, **lk)
                fb = np.linalg.norm((pb - p0).reshape(-1, 2), axis=1)
                ok = (s1.reshape(-1) == 1) & (s2.reshape(-1) == 1) & (fb < 0.8)
                A = p0.reshape(-1, 2)[ok]; B = p1.reshape(-1, 2)[ok]
                n = len(A)
                done = False
                if n >= 8:
                    # حركة الشي كاملة (إزاحة + تكبير + دوران) ومنطبقها على مركزه — أدق من متوسط إزاحة النقاط لما الشي يقرّب أو يلف
                    M, inl = cv2.estimateAffinePartial2D(A, B, method=cv2.RANSAC, ransacReprojThreshold=1.0, maxIters=500, confidence=0.995)
                    if M is not None and inl is not None and int(inl.sum()) >= 6:
                        s = math.hypot(M[0, 0], M[1, 0])
                        if 0.9 < s < 1.1:
                            nx = M[0, 0] * self.cx + M[0, 1] * self.cy + M[0, 2]
                            ny = M[1, 0] * self.cx + M[1, 1] * self.cy + M[1, 2]
                            self.cx, self.cy = float(nx), float(ny)
                            self.w = min(self.W * 0.9, max(12.0, self.w * s)); self.h = min(self.H * 0.9, max(12.0, self.h * s))
                            done = True
                if n >= 5 and not done:
                    d = B - A
                    med = np.median(d, axis=0)
                    dev = np.linalg.norm(d - med, axis=1)
                    d = d[dev < max(1.0, 2.5 * np.median(dev) + 0.3)]
                    if len(d) >= 4: med = d.mean(axis=0)
                    self.cx += float(med[0]); self.cy += float(med[1])
        r = max(self.w, self.h) * (0.35 if n >= 5 else 1.2)
        sc, pk = self._match(g1, r)
        if n >= 5:
            st = "ok"
            if pk is not None and sc > 0.75:
                ex, ey = pk[0] - self.cx, pk[1] - self.cy
                if math.hypot(ex, ey) < 0.25 * max(self.w, self.h):
                    self.cx += 0.12 * ex; self.cy += 0.12 * ey
            self.good += 1
            if self.good % 12 == 0 and pk is not None and sc > 0.85: self.tplB = self._patch(g1)
        elif pk is not None and sc > 0.6:
            self.cx, self.cy = pk; st = "reacq"
        else:
            st = "lost"
        self.cx = min(max(self.cx, 0.0), self.W - 1.0); self.cy = min(max(self.cy, 0.0), self.H - 1.0)
        return st, sc

class CsrtPoint(object):
    """CSRT (لون + شكل الشي نفسه، بيميّزه عن الخلفية) — أثبت بكتير من تتبع النقاط لما المربع فيه خلفية
    والكاميرا بتتحرك (كان يمشي مع الشجر بدل الراس). لو ضاع بفريم، تتبع النقاط بيكمّل من آخر مكان."""
    def __init__(self, img, cx, cy, w, h, gray):
        self.gray = gray
        self.H, self.W = img.shape[:2]
        self.w, self.h = max(12.0, w), max(12.0, h)
        self.cx, self.cy = cx, cy
        self.t = make_tracker()
        self.t.init(img, (int(round(cx - self.w / 2)), int(round(cy - self.h / 2)), int(round(self.w)), int(round(self.h))))
        self.lk = PointTracker(gray(img), cx, cy, self.w, self.h)
        self.miss = 0

    def step(self, img0, img1):
        ok, b = self.t.update(img1)
        if ok and b[2] > 2 and b[3] > 2:
            nx, ny = b[0] + b[2] / 2.0, b[1] + b[3] / 2.0
            jump = math.hypot(nx - self.cx, ny - self.cy) > 0.8 * max(self.w, self.h)
            if not jump:
                self.cx, self.cy = float(nx), float(ny); self.miss = 0
                self.lk.cx, self.lk.cy = self.cx, self.cy
                return "ok", 1.0
        # CSRT ضاع: تتبع النقاط لفريم وحد، ومنرجع نبلّش CSRT من المكان الجديد
        self.lk.cx, self.lk.cy = self.cx, self.cy
        st, sc = self.lk.step(self.gray(img0), self.gray(img1))
        self.cx, self.cy = self.lk.cx, self.lk.cy
        self.miss += 1
        if st != "lost":
            try:
                self.t = make_tracker()
                self.t.init(img1, (int(round(self.cx - self.w / 2)), int(round(self.cy - self.h / 2)), int(round(self.w)), int(round(self.h))))
            except Exception:
                pass
        return st, sc

class LkPoint(object):
    """بدون CSRT (OpenCV بلا contrib): تتبع النقاط القديم"""
    def __init__(self, img, cx, cy, w, h, gray):
        self.gray = gray; self.p = PointTracker(gray(img), cx, cy, w, h)
    @property
    def cx(self): return self.p.cx
    @property
    def cy(self): return self.p.cy
    def step(self, img0, img1): return self.p.step(self.gray(img0), self.gray(img1))

def new_point_tracker(img, cx, cy, w, h, gray):
    try:
        return CsrtPoint(img, cx, cy, w, h, gray)
    except Exception:
        return LkPoint(img, cx, cy, w, h, gray)

def cmd_point(cfg_path):
    cfg = json.load(open(cfg_path, "r", encoding="utf-8"))
    cap = open_video(cfg["video"])
    info = video_info(cap)
    fps = info["fps"]
    last = info["frames"] - 1 if info["frames"] else 10 ** 9
    f0 = max(0, int(math.floor(float(cfg["t0"]) * fps)))
    f1 = min(last, int(math.ceil(float(cfg["t1"]) * fps)))
    fi = min(max(int(round(float(cfg["tInit"]) * fps)), f0), f1)
    W, H = info["w"], info["h"]
    k = min(1.0, float(cfg.get("analysis", 1920)) / max(W, H))
    def small(fr):
        return cv2.resize(fr, (int(round(W * k)), int(round(H * k))), interpolation=cv2.INTER_AREA) if k < 1 else fr
    def gray(img):
        return cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    bx, by, bw, bh = cfg["box"]
    seek(cap, fi); ok, fr = cap.read()
    if not ok: raise RuntimeError("تعذّر قراءة فريم البداية")
    gI = small(fr)
    cx0, cy0 = (bx + bw / 2.0) * W * k, (by + bh / 2.0) * H * k
    res = {fi: (cx0, cy0, "init", 1.0)}
    total = max(1, f1 - f0)
    done = [0]
    def tick():
        done[0] += 1
        if done[0] % 5 == 0: progress(min(0.99, done[0] / float(total)))
    # للأمام
    tr = new_point_tracker(gI, cx0, cy0, bw * W * k, bh * H * k, gray)
    gp = gI
    for idx in range(fi + 1, f1 + 1):
        ok, fr = cap.read()
        if not ok: break
        g = small(fr)
        st, sc = tr.step(gp, g)
        res[idx] = (tr.cx, tr.cy, st, sc); gp = g; tick()
    # للورا: قطع من 60 فريم (منقراها لقدّام ومنتتبعها بالعكس)
    tr = new_point_tracker(gI, cx0, cy0, bw * W * k, bh * H * k, gray)
    gp = gI; b = fi - 1
    while b >= f0:
        a = max(f0, b - 59)
        seek(cap, a); chunk = []
        for idx in range(a, b + 1):
            ok, fr = cap.read()
            if not ok: break
            chunk.append(small(fr))
        for j in range(len(chunk) - 1, -1, -1):
            st, sc = tr.step(gp, chunk[j])
            res[a + j] = (tr.cx, tr.cy, st, sc); gp = chunk[j]; tick()
        b = a - 1
    frames = [{"t": i / fps, "x": round(float(res[i][0]) / k, 3), "y": round(float(res[i][1]) / k, 3), "st": res[i][2], "sc": round(float(res[i][3]), 3)} for i in sorted(res)]
    progress(1.0)
    json.dump({"ok": True, "fps": fps, "w": W, "h": H, "frames": frames}, open(cfg["out"], "w", encoding="utf-8"))
    out({"ok": True, "out": cfg["out"], "count": len(frames), "lost": sum(1 for f in frames if f["st"] == "lost")})

# ================================================================ تتبع سطح (منظور) — متل Mocha / Corner Pin بالأفتر
# المستخدم بيرسم مربع على سطح مسطّح (واجهة مبنى، أرض، لافتة). منتتبع نقاط كتير عليه ومنحسب Homography (إزاحة + دوران +
# تكبير + ميلان منظور) من فريم رأس التشغيل لكل فريم. كل فريم منصحّح الانجراف بمطابقته مع فريم البداية مباشرة.
class PlaneTracker(object):
    def __init__(self, gI, box_px):
        self.gR = gI
        self.H = np.eye(3)
        self.h, self.w = gI.shape[:2]
        x, y, bw, bh = box_px
        self.quad0 = np.float32([[x, y], [x + bw, y], [x + bw, y + bh], [x, y + bh]]).reshape(-1, 1, 2)
        self.ref_pts = self._feats(gI, self.quad0, 500)
        self.cur_pts = None
        self.lk = dict(winSize=(21, 21), maxLevel=4, criteria=(cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 30, 0.01))

    def _feats(self, g, quad, n):
        mask = np.zeros_like(g)
        cv2.fillConvexPoly(mask, quad.reshape(-1, 2).astype(np.int32), 255)
        p = cv2.goodFeaturesToTrack(g, maxCorners=n, qualityLevel=0.003, minDistance=5, mask=mask, blockSize=7)
        return None if p is None else p.astype(np.float32)

    def quad(self):
        return cv2.perspectiveTransform(self.quad0, self.H)

    def step(self, g0, g1):
        # ١) حركة من الفريم السابق (نقاط على السطح الحالي)
        if self.cur_pts is None or len(self.cur_pts) < 40:
            self.cur_pts = self._feats(g0, self.quad(), 500)
        st = "lost"
        if self.cur_pts is not None and len(self.cur_pts) >= 8:
            p1, s1, _ = cv2.calcOpticalFlowPyrLK(g0, g1, self.cur_pts, None, **self.lk)
            pb, s2, _ = cv2.calcOpticalFlowPyrLK(g1, g0, p1, None, **self.lk)
            fb = np.linalg.norm((pb - self.cur_pts).reshape(-1, 2), axis=1)
            ok = (s1.reshape(-1) == 1) & (s2.reshape(-1) == 1) & (fb < 1.0)
            A = self.cur_pts.reshape(-1, 2)[ok]; B = p1.reshape(-1, 2)[ok]
            if len(A) >= 8:
                Hs, inl = cv2.findHomography(A, B, cv2.RANSAC, 2.0)
                if Hs is not None and inl is not None and int(inl.sum()) >= 8:
                    self.H = Hs @ self.H
                    self.cur_pts = B[inl.reshape(-1) == 1].reshape(-1, 1, 2).astype(np.float32)
                    st = "ok"
        if st == "lost":
            self.cur_pts = None
        # ٢) تصحيح الانجراف: منرجّع الفريم الحالي لشكل فريم البداية ومنطابق نقاط البداية عليه
        if self.ref_pts is not None and len(self.ref_pts) >= 8:
            try:
                warped = cv2.warpPerspective(g1, np.linalg.inv(self.H), (self.w, self.h), flags=cv2.INTER_LINEAR, borderValue=0)
                q1, r1, _ = cv2.calcOpticalFlowPyrLK(self.gR, warped, self.ref_pts, None, **self.lk)
                qb, r2, _ = cv2.calcOpticalFlowPyrLK(warped, self.gR, q1, None, **self.lk)
                fb = np.linalg.norm((qb - self.ref_pts).reshape(-1, 2), axis=1)
                ok = (r1.reshape(-1) == 1) & (r2.reshape(-1) == 1) & (fb < 1.0)
                A = self.ref_pts.reshape(-1, 2)[ok]; B = q1.reshape(-1, 2)[ok]
                if len(A) >= 12:
                    Hr, inl = cv2.findHomography(A, B, cv2.RANSAC, 1.5)
                    if Hr is not None and inl is not None and int(inl.sum()) >= 12:
                        # التصحيح لازم يكون صغير (غير هيك المطابقة غلط)
                        c = cv2.perspectiveTransform(self.quad0, Hr) - self.quad0
                        if float(np.abs(c).max()) < 0.05 * max(self.w, self.h):
                            self.H = self.H @ Hr
                            if st == "lost": st = "reacq"
            except Exception:
                pass
        self.H = self.H / self.H[2, 2]
        return st

def cmd_plane(cfg_path):
    cfg = json.load(open(cfg_path, "r", encoding="utf-8"))
    cap = open_video(cfg["video"])
    info = video_info(cap)
    fps = info["fps"]
    last = info["frames"] - 1 if info["frames"] else 10 ** 9
    f0 = max(0, int(math.floor(float(cfg["t0"]) * fps)))
    f1 = min(last, int(math.ceil(float(cfg["t1"]) * fps)))
    fi = min(max(int(round(float(cfg["tInit"]) * fps)), f0), f1)
    W, H = info["w"], info["h"]
    k = min(1.0, float(cfg.get("analysis", 1280)) / max(W, H))
    def gray(fr):
        g = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)
        return cv2.resize(g, (int(round(W * k)), int(round(H * k))), interpolation=cv2.INTER_AREA) if k < 1 else g
    bx, by, bw, bh = cfg["box"]
    box_px = (bx * W * k, by * H * k, bw * W * k, bh * H * k)
    seek(cap, fi); ok, fr = cap.read()
    if not ok: raise RuntimeError("تعذّر قراءة فريم البداية")
    gI = gray(fr)
    K = np.diag([k, k, 1.0]); Ki = np.diag([1.0 / k, 1.0 / k, 1.0])
    def full(Hm):
        F = Ki @ Hm @ K
        return [round(float(v), 8) for v in (F / F[2, 2]).reshape(-1)]
    res = {fi: (full(np.eye(3)), "init")}
    total = max(1, f1 - f0); done = [0]
    def tick():
        done[0] += 1
        if done[0] % 5 == 0: progress(min(0.99, done[0] / float(total)))
    tr = PlaneTracker(gI, box_px)
    if tr.ref_pts is None or len(tr.ref_pts) < 12: raise RuntimeError("المربع ما فيه تفاصيل كفاية للتتبع — ارسمه على جزء فيه شبابيك/حواف/تفاصيل")
    gp = gI
    for idx in range(fi + 1, f1 + 1):
        ok, fr = cap.read()
        if not ok: break
        g = gray(fr); st = tr.step(gp, g); res[idx] = (full(tr.H), st); gp = g; tick()
    tr = PlaneTracker(gI, box_px); gp = gI; b = fi - 1
    while b >= f0:
        a = max(f0, b - 59); seek(cap, a); chunk = []
        for idx in range(a, b + 1):
            ok, fr = cap.read()
            if not ok: break
            chunk.append(gray(fr))
        for j in range(len(chunk) - 1, -1, -1):
            st = tr.step(gp, chunk[j]); res[a + j] = (full(tr.H), st); gp = chunk[j]; tick()
        b = a - 1
    frames = [{"t": i / fps, "H": res[i][0], "st": res[i][1]} for i in sorted(res)]
    progress(1.0)
    json.dump({"ok": True, "fps": fps, "w": W, "h": H, "frames": frames}, open(cfg["out"], "w", encoding="utf-8"))
    out({"ok": True, "out": cfg["out"], "count": len(frames), "lost": sum(1 for f in frames if f["st"] == "lost")})

if __name__ == "__main__":
    try:
        c = sys.argv[1]
        if c == "info": cmd_info(sys.argv[2])
        elif c == "frame": cmd_frame(sys.argv[2], sys.argv[3], sys.argv[4], *(sys.argv[5:6]))
        elif c == "track": cmd_track(sys.argv[2])
        elif c == "point": cmd_point(sys.argv[2])
        elif c == "plane": cmd_plane(sys.argv[2])
        elif c == "check": out({"ok": True, "cv": cv2.__version__, "csrt": bool(make_tracker())})
        else: out({"ok": False, "error": "أمر غير معروف: " + c})
    except Exception as e:
        out({"ok": False, "error": str(e)}); sys.exit(1)
