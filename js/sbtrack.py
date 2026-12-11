# -*- coding: utf-8 -*-
# محرك التتبع لتبويب «شبكات» — يلحق مربع (المذيع) فريم فريم بـ OpenCV CSRT،
# ويرجع لما يضيع عن طريق مطابقة قالب (template) حوالين آخر مكان معروف.
# الاستخدام:
#   python sbtrack.py info  <video>
#   python sbtrack.py frame <video> <sec> <out.jpg> [maxSide]
#   python sbtrack.py track <config.json>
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
    thumb_every = max(1, int(round(float(cfg.get("thumbEvery", 0.5)) * fps)))
    thumbs_dir = cfg.get("thumbs")
    if thumbs_dir and not os.path.isdir(thumbs_dir): os.makedirs(thumbs_dir)
    total = max(1, f1 - f0 + 1)
    res = {}
    thumbs = []
    done = [0]

    def save_thumb(idx, small):
        if not thumbs_dir or (idx - f0) % thumb_every: return
        p = os.path.join(thumbs_dir, "t%06d.jpg" % idx)
        th, _ = resize_max(small, 480)
        cv2.imwrite(p, th, [cv2.IMWRITE_JPEG_QUALITY, 80])
        thumbs.append({"t": idx / fps, "file": p})

    def record(idx, small, box, st, sc):
        H, W = small.shape[:2]
        d = norm(box, W, H); d.update({"t": idx / fps, "st": st, "sc": round(sc, 3)})
        res[idx] = d
        save_thumb(idx, small)
        done[0] += 1
        if done[0] % 10 == 0: progress(min(0.999, done[0] / float(total)))

    bx = cfg["box"]  # نسبي من الفريم الكامل
    # ---- للأمام من فريم المربع
    seek(cap, fi)
    ok, fr = cap.read()
    if not ok: raise RuntimeError("تعذّر قراءة فريم البداية")
    small, s = resize_max(fr, max_side)
    H, W = small.shape[:2]
    box0 = clamp_box((bx[0] * W, bx[1] * H, bx[2] * W, bx[3] * H), W, H)
    fol = Follower(small, box0)
    record(fi, small, fol.box, "init", 1.0)
    gInit = gray_of(small); gPrev = gInit
    for idx in range(fi + 1, f1 + 1):
        ok, fr = cap.read()
        if not ok: break
        small, _ = resize_max(fr, max_side)
        g = gray_of(small)
        dx, dy, npt = gmotion(gPrev, g, fol.box)
        b, st, sc = fol.step(small)
        record(idx, small, b, st, sc)
        res[idx]["gx"], res[idx]["gy"], res[idx]["gn"] = dx / W, dy / H, npt
        gPrev = g
    # ---- للخلف (لو المربع انرسم بنص الكليب) — بدفعات عشان ما نعبّي الذاكرة
    if fi > f0:
        seek(cap, fi)
        ok, fr = cap.read()
        small, _ = resize_max(fr, max_side)
        fol = Follower(small, box0)
        gNext = gInit
        end = fi - 1
        CH = 120
        while end >= f0:
            start = max(f0, end - CH + 1)
            seek(cap, start)
            buf = []
            for idx in range(start, end + 1):
                ok, fr = cap.read()
                if not ok: break
                buf.append(resize_max(fr, max_side)[0])
            for k in range(len(buf) - 1, -1, -1):
                g = gray_of(buf[k])
                dx, dy, npt = gmotion(g, gNext, fol.box)
                nx = res.get(start + k + 1)
                if nx is not None: nx["gx"], nx["gy"], nx["gn"] = dx / W, dy / H, npt
                b, st, sc = fol.step(buf[k])
                record(start + k, buf[k], b, st, sc)
                gNext = g
            end = start - 1
    frames = [res[k] for k in sorted(res.keys())]
    thumbs.sort(key=lambda o: o["t"])
    progress(1.0)
    json.dump({"ok": True, "fps": fps, "w": info["w"], "h": info["h"], "frames": frames, "thumbs": thumbs},
              open(cfg["out"], "w", encoding="utf-8"))
    out({"ok": True, "out": cfg["out"], "count": len(frames),
         "lost": sum(1 for f in frames if f["st"] == "lost")})

if __name__ == "__main__":
    try:
        c = sys.argv[1]
        if c == "info": cmd_info(sys.argv[2])
        elif c == "frame": cmd_frame(sys.argv[2], sys.argv[3], sys.argv[4], *(sys.argv[5:6]))
        elif c == "track": cmd_track(sys.argv[2])
        elif c == "check": out({"ok": True, "cv": cv2.__version__, "csrt": bool(make_tracker())})
        else: out({"ok": False, "error": "أمر غير معروف: " + c})
    except Exception as e:
        out({"ok": False, "error": str(e)}); sys.exit(1)
