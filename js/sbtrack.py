# -*- coding: utf-8 -*-
# محرك التتبع لتبويب «شبكات» — يلحق مربع (المذيع) فريم فريم بـ OpenCV CSRT،
# ويرجع لما يضيع عن طريق مطابقة قالب (template) حوالين آخر مكان معروف.
# الاستخدام:
#   python sbtrack.py info  <video>
#   python sbtrack.py frame <video> <sec> <out.jpg> [maxSide]
#   python sbtrack.py track <config.json>
#   python sbtrack.py point <config.json>   (تراك عنصر بالفيديوغراف)
# كل الإحداثيات بالمخرجات نسبية (0..1) من عرض/ارتفاع الفيديو كما يظهر (بعد التدوير).
import sys, os, json, math, collections, queue
from concurrent.futures import ThreadPoolExecutor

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

def imwrite_safe(path, img, params=None):
    """cv2.imwrite بيفشل بصمت بمسارات فيها حروف عربي على ويندوز — منكتب عبر imencode وبنرمي خطأ لو فشل."""
    ext = os.path.splitext(path)[1] or ".png"
    ok, buf = cv2.imencode(ext, img, params or [])
    if not ok: raise RuntimeError("تعذّر حفظ الصورة: " + os.path.basename(path))
    buf.tofile(path)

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

# ===================================================================== محرك الوجه (YuNet + SFace)
# كاشف وجوه خفيف (YuNet ~0.2 ميغا) + بصمة وجه (SFace ~10 ميغا) — الاتنين جوّا OpenCV نفسه، بلا مكتبات زيادة.
# الفكرة: منلاقي وجه المذيع بكل فريم ومنعرفه من بصمته (مش من لون لبسه)، فبيضل ماسكه لو تحرك أو قرّب
# أو بعّد أو اتغيّرت الإضاءة، ومنلاقيه بأي لقطة تانية حتى لو صار بمكان تاني بالكادر.
FACE_SIM = 0.36      # عتبة SFace الرسمية لتشابه الكوساين (نفس الشخص)
FACE_SIM_FAR = 0.42  # لو الوجه بعيد عن المكان المتوقع (قفزة) لازم يكون أكيد أكتر

def _l2(v):
    v = np.asarray(v, np.float32).reshape(-1)
    n = float(np.linalg.norm(v)) or 1.0
    return v / n

# ---- شغل بالتوازي: قراءة الفريمات وكشف الوجه والبصمة وحركة الكاميرا بيشتغلوا مع بعض (نفس الحساب، أسرع)
def par_workers():
    return max(1, min(4, (os.cpu_count() or 2) // 2))

def ahead(items, n):
    """بتمشي على futures وبتضل n منها شغّالة لقدّام. لما نوقف (أو يصير خطأ) بتستنّى اللي بلّش يخلص."""
    q = collections.deque(); it = iter(items)
    try:
        while True:
            while len(q) < n:
                f = next(it, None)
                if f is None: break
                q.append(f)
            if not q: return
            yield q.popleft().result()
    finally:
        for f in q:
            try: f.result()
            except Exception: pass

class FaceID(object):
    def __init__(self, det_path, rec_path=None):
        self.paths = (det_path, rec_path)
        self.pre = {}          # كشف محسوب سلفاً: id الفريم ← (الفريم، up، الصورة، الصفوف، البصمات)
        self.cur = None; self.near = None
        self.clones = queue.Queue(); self.pool = None
        # عتبة منخفضة (٠.٤٥) عشان الوجه المايل/الجانبي قريب من مكان المذيع ينلقط؛ الوجوه البعيدة لازم ≥ ٠.٦
        self.det = cv2.FaceDetectorYN.create(det_path, "", (320, 320), 0.45, 0.3, 50)
        self.rec = None
        if rec_path and os.path.isfile(rec_path):
            try: self.rec = cv2.FaceRecognizerSF.create(rec_path, "")
            except Exception: self.rec = None
        self.up = 1.0          # تكبير قبل الكشف لما الوجه صغير بالكادر
        self._cache = None     # (id الصورة، الصورة المكبّرة، صفوف الكشف بإحداثياتها)

    def start_pool(self, n):
        """نسخ من الكاشف (كل خيط بدّه نسخته). البصمات إلها خيوطها، حتى ما تستنّى ورا كشف الفريمات الجاية."""
        self.pool = ThreadPoolExecutor(n)
        for _ in range(2 * n): self.clones.put(FaceID(*self.paths))

    def detect_near(self, img, px, py, fw):
        """كشف بمنطقة حوالين المكان المتوقع بس (بدل الكادر كله). None = المنطقة مش أصغر بكتير، اكشف عالكل."""
        s = self.up * min(1.0, 640.0 / max(img.shape[:2]))
        H, W = img.shape[:2]
        n = int(math.ceil(max(160.0, 7.0 * fw * s) / 32.0)) * 32   # طول ضلع المنطقة عند الكاشف
        side = int(round(n / s))
        if side > W or side > H or side * side > 0.4 * W * H: return None
        x0 = int(min(max(0, px - side / 2.0), W - side)); y0 = int(min(max(0, py - side / 2.0), H - side))
        im = cv2.resize(img[y0:y0 + side, x0:x0 + side], (n, n), interpolation=cv2.INTER_LINEAR)
        k = n / float(side)
        if self.near is None: self.near = cv2.FaceDetectorYN.create(self.paths[0], "", (n, n), 0.45, 0.3, 50)
        self.near.setInputSize((n, n))
        try: _, f = self.near.detect(im)
        except Exception: return None
        out = []
        for r in ([] if f is None else f):
            q = r.astype(np.float32); q[:14] /= k; q[0:14:2] += x0; q[1:14:2] += y0
            q[2] -= x0; q[3] -= y0   # العرض والارتفاع ما بينزاحوا
            out.append(q)
        return out

    def prepare(self, img, at):
        """بخيط تاني: كشف الوجوه بالفريم قبل ما نوصله، وبصمة أقرب وجه لمكان المذيع (at)."""
        up = self.up; c = self.clones.get()
        try:
            c.up = up; rows = c.detect(img); im = c._cache[1]; raw = c._cache[2]; embs = {}
            if c.rec is not None and rows:
                r = min(rows, key=lambda q: math.hypot(_fc(q)[0] - at[0], _fc(q)[1] - at[1]))
                embs[r.tobytes()] = c.embed(img, r)
        finally: self.clones.put(c)
        self.pre[id(img)] = (img, up, im, raw, rows, embs)

    def embed_many(self, img, rows):
        """بصمات كذا وجه بنفس الفريم، بالتوازي."""
        c = self.cur
        have = c[1] if c is not None and c[0] is img else {}
        miss = [r for r in rows if r.tobytes() not in have]
        if self.pool is None or len(miss) < 2: got = [self.embed(img, r) for r in miss]
        else:
            cache = self._cache
            def one(r):
                k = self.clones.get()
                try: k._cache = cache; return k.embed(img, r)
                finally: self.clones.put(k)
            got = list(self.pool.map(one, miss))
        new = {r.tobytes(): e for r, e in zip(miss, got)}
        if c is not None and c[0] is img: c[1].update(new)
        else: self.cur = (img, dict(new))
        return [have[r.tobytes()] if r.tobytes() in have else new[r.tobytes()] for r in rows]

    def detect(self, img):
        """بترجع صفوف YuNet (x,y,w,h, 10 نقاط، score) بإحداثيات img."""
        # الكشف على 640 بكسل كحد أقصى (أسرع بكتير على «دقيق»)، ومنكبّر لما وجه المذيع صغير
        p = self.pre.pop(id(img), None) if self.pre else None
        if p is not None and p[0] is img and p[1] == self.up:
            self._cache = (id(img), p[2], p[3]); self.cur = (img, p[5])
            return p[4]
        self.cur = None
        s = self.up * min(1.0, 640.0 / max(img.shape[:2]))
        im = img if abs(s - 1.0) < 1e-6 else cv2.resize(img, (int(img.shape[1] * s), int(img.shape[0] * s)), interpolation=cv2.INTER_LINEAR)
        h, w = im.shape[:2]
        self.det.setInputSize((w, h))
        try: _, f = self.det.detect(im)
        except Exception: f = None
        rows = [] if f is None else [r.astype(np.float32) for r in f]
        self._cache = (id(img), im, rows)
        out = []
        for r in rows:
            q = r.copy(); q[:14] /= s; out.append(q)
        out.sort(key=lambda r: -r[2])
        return out

    def embed(self, img, row, full=None):
        """بصمة الوجه. full = نفس الفريم بدقته الأصلية (أدق بكتير لما الوجه صغير بالكادر)."""
        if self.rec is None: return None
        im, r = img, row
        c = self._cache
        if full is not None and full.shape[1] > img.shape[1]:
            im = full; r = row.copy(); r[:14] *= full.shape[1] / float(img.shape[1])
        elif c is not None and c[0] == id(img) and c[1] is not img and c[1].shape[1] > img.shape[1]:
            im = c[1]; r = row.copy(); r[:14] *= c[1].shape[1] / float(img.shape[1])
        try: return _l2(self.rec.feature(self.rec.alignCrop(im, r)))
        except Exception: return None

def _fc(r): return (float(r[0] + r[2] / 2.0), float(r[1] + r[3] / 2.0))

class Gallery(object):
    """بصمات وجه المذيع (من المربع اللي رسمه المستخدم + اللي بتنضاف وهو بيتحرك)."""
    def __init__(self): self.e = []
    def add(self, e):
        if e is not None and len(self.e) < 12: self.e.append(e)
    def sim(self, e):
        if e is None or not self.e: return -1.0
        return float(max(np.dot(x, e) for x in self.e))

def face_in_box(fid, img, box):
    """الوجه اللي جوّا مربع المستخدم (أكبر واحد مركزه جوّا المربع)."""
    x, y, w, h = box
    best = None
    for r in fid.detect(img):
        cx, cy = _fc(r)
        if x - 0.1 * w <= cx <= x + 1.1 * w and y - 0.1 * h <= cy <= y + 1.1 * h:
            if best is None or r[2] > best[2]: best = r
    return best

class FaceFollower(object):
    """نفس واجهة Follower: step(frame) → (box, st, sc). المربع الناتج = مربع المستخدم منسوب لوجه المذيع."""
    def __init__(self, frame, box, fid, gal, face=None):
        self.fid, self.gal = fid, gal
        self.H, self.W = frame.shape[:2]
        self.box = clamp_box(box, self.W, self.H)
        if face is None: face = face_in_box(fid, frame, self.box)
        if face is None: raise ValueError("no face")
        fx, fy = _fc(face); fw, fh = float(face[2]), float(face[3])
        bx, by, bw, bh = self.box
        self.rel = ((bx + bw / 2.0 - fx) / fw, (by + bh / 2.0 - fy) / fh, bw / fw, bh / fh)
        self.f = [fx, fy, fw, fh]
        self.v = [0.0, 0.0]
        self.prev = frame
        self.csrt = None
        self.n = 0; self.miss = 0
        self.jumped = False
        self.on_face = True
        if not gal.e: gal.add(fid.embed(frame, face))

    def _patch(self, frame):
        x, y, w, h = self.box
        p = frame[y:y + h, x:x + w]
        if p.size == 0: return None
        return (self.box, cv2.cvtColor(cv2.resize(p, (32, 48), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32))

    def _still_there(self, frame):
        """مكان المذيع الأخير لسا فيه نفس الشخص (لبسه وشكله) ولو وجهه مش باين؟"""
        b = getattr(self, "body", None)
        if b is None: return False
        q = self._patch(frame)
        if q is None: return False
        a, c = b[1] - b[1].mean(), q[1] - q[1].mean()
        den = float(np.sqrt((a * a).sum() * (c * c).sum())) or 1.0
        return float((a * c).sum()) / den >= 0.5

    def _profile(self, frame, px, py, fw):
        """وجه جانبي/مايل بكاشف Haar (من الأمام والجنب بالاتجاهين) بمنطقة صغيرة حوالين المكان المتوقع."""
        try:
            H, W = frame.shape[:2]; R = 1.6 * fw
            x0, y0 = int(max(0, px - R)), int(max(0, py - R)); x1, y1 = int(min(W, px + R)), int(min(H, py + R))
            if x1 - x0 < 16 or y1 - y0 < 16: return None
            g = cv2.cvtColor(frame[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY)
            k = 1.0
            if fw < 40: k = 40.0 / max(8.0, fw); g = cv2.resize(g, None, fx=k, fy=k, interpolation=cv2.INTER_LINEAR)
            g = cv2.equalizeHist(g)
            fr, pr = _face_dets(); mn = int(0.6 * fw * k); mx = int(1.6 * fw * k) + 2
            boxes = []
            for b in fr.detectMultiScale(g, 1.1, 4, minSize=(mn, mn), maxSize=(mx, mx)): boxes.append(list(b))
            for b in pr.detectMultiScale(g, 1.1, 4, minSize=(mn, mn), maxSize=(mx, mx)): boxes.append(list(b))
            gw = g.shape[1]
            for b in pr.detectMultiScale(cv2.flip(g, 1), 1.1, 4, minSize=(mn, mn), maxSize=(mx, mx)): boxes.append([gw - b[0] - b[2], b[1], b[2], b[3]])
            best = None
            for (bx, by, bw, bh) in boxes:
                cx, cy = x0 + (bx + bw / 2.0) / k, y0 + (by + bh / 2.0) / k
                d = math.hypot(cx - px, cy - py) / fw
                if d < 0.9 and (best is None or d < best[0]): best = (d, cx, cy, bw / k, bh / k)
            if best is None: return None
            _, cx, cy, bw, bh = best
            r = np.zeros(15, np.float32); r[0], r[1], r[2], r[3] = cx - bw / 2.0, cy - bh / 2.0, bw, bh; r[14] = 0.5
            return r
        except Exception:
            return None

    def _box(self):
        fx, fy, fw, fh = self.f; rx, ry, rw, rh = self.rel
        bw, bh = rw * fw, rh * fh
        return clamp_box((fx + rx * fw - bw / 2.0, fy + ry * fh - bh / 2.0, bw, bh), self.W, self.H)

    def step(self, frame):
        self.jumped = False; self.n += 1
        fid = self.fid
        # لقطة واسعة والمذيع صغير: منكبّر الفريم قبل الكشف بقدر ما الوجه صغير (وجه ~٣٦ بكسل عند الكاشف)
        dsc = min(1.0, 640.0 / max(frame.shape[:2]))
        # (بدرجات ربع: هيك التكبير بيضل ثابت بين الفريمات وبنقدر نكشف سلفاً)
        fid.up = min(3.0 / dsc, max(1.0, round(4 * 36.0 / max(6.0, self.f[2] * dsc)) / 4.0))
        tiny = cv2.cvtColor(cv2.resize(frame, (64, 36), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32)
        tp = getattr(self, "tiny_prev", None); self.tiny_prev = tiny
        cutlike = tp is not None and float(np.abs(tiny - tp).mean()) >= 15.0   # الكادر كله اتغيّر = قطع
        fx, fy, fw, fh = self.f
        px, py = fx + self.v[0], fy + self.v[1]
        def close(rows):
            z = []
            for r in rows:
                cx, cy = _fc(r)
                d = math.hypot(cx - px, cy - py) / fw
                if d < 0.9 and 0.7 < r[2] / fw < 1.45: z.append((d, r))
            return z
        # بين فحص البصمة والتاني بيلزمنا بس الوجه اللي حوالين المكان المتوقع. لو مش وجه واحد بالزبط: الكادر كله
        allf = None
        if (self.n % 8 or fid.rec is None) and not cutlike:
            allf = fid.detect_near(frame, px, py, fw); near = close(allf) if allf else []
            if len(near) != 1: allf = None
        if allf is None: allf = fid.detect(frame)[:10]; near = close(allf)
        near.sort(key=lambda z: z[0])
        faces = [r for r in allf if r[14] >= 0.6 or any(r is q[1] for q in near)][:8]
        if not near:
            pr = self._profile(frame, px, py, fw)   # وجه جانبي (لفّت راسها) قريب من المكان المتوقع
            if pr is not None: near = [(0.0, pr)]
        pick, sc = None, 0.0
        if len(near) == 1 and (fid.rec is None or self.n % 8):
            pick, sc = near[0][1], 1.0   # وجه وحيد مكان المتوقع: ما في داعي للبصمة كل فريم
        elif faces and fid.rec is not None:
            best = (-2.0, None, False, None)
            # الوجه الوحيد بالمكان المتوقع: منفحصه أول. إذا بصمته بتطابق بقوة، ما في داعي لبصمات باقي الناس بالكادر
            cand = faces[:6]
            if len(near) == 1 and any(near[0][1] is r for r in cand):
                e0 = fid.embed_many(frame, [near[0][1]])[0]
                if self.gal.sim(e0) >= FACE_SIM_FAR: cand = [near[0][1]]
            for r, e in zip(cand, fid.embed_many(frame, cand)):
                s = self.gal.sim(e)
                cx, cy = _fc(r); isnear = math.hypot(cx - px, cy - py) / fw < 0.9
                key = s + (0.08 if isnear else 0.0)
                if key > best[0]: best = (key, r, isnear, (s, e))
            r, isnear, (s, e) = best[1], best[2], best[3] if best[3] else (-1.0, None)
            far = r is not None and not isnear and math.hypot(_fc(r)[0] - px, _fc(r)[1] - py) / fw > 1.5
            if far:
                # قفزة لوجه بعيد: بس إذا في قطع (الكادر كله اتغيّر)، أو إذا الوجه البعيد ضل يطابق بقوة ١٢ فريم ورا بعض.
                # غير هيك ممكن يكون صورة على الشاشة/تغريدة (متل 3:06 عند علي: المذيعة لفّت وجهها والأداة راحت على صورة بالتغريدة)
                lc = getattr(self, "farc", None)
                same = lc is not None and math.hypot(_fc(r)[0] - lc[0], _fc(r)[1] - lc[1]) < 0.5 * r[2]
                self.farn = (getattr(self, "farn", 0) + 1) if (same and s >= 0.5) else (1 if s >= 0.5 else 0)
                self.farc = _fc(r)
                # والمذيع لسا واقف مكانه (بس لافف وجهه)؟ منقارن مكانه القديم بصورته آخر مرة شفنا وجهه
                still = self._still_there(frame)
                if not ((cutlike and s >= FACE_SIM_FAR) or (not still and self.farn >= 6)): r = None
            else: self.farn = 0
            if r is not None and (s >= FACE_SIM_FAR or (s >= FACE_SIM and isnear) or (isnear and s >= 0.25)):
                pick, sc = r, s
                if far: self.jumped = True; self.farn = 0
                if 0.4 <= s <= 0.85 and self.n % 48 == 0: self.gal.add(e)   # مضاعفات ٨ = فريمات فحص البصمة
        elif near:
            pick, sc = near[0][1], 0.8
        if pick is not None:
            cx, cy = _fc(pick)
            if self.jumped:
                self.f = [cx, cy, float(pick[2]), float(pick[3])]; self.v = [0.0, 0.0]
            else:
                self.v = [0.5 * self.v[0] + 0.5 * (cx - fx), 0.5 * self.v[1] + 0.5 * (cy - fy)]
                # الحجم بيتغيّر بهدوء (الكشف بيرجف شوي بالحجم)، المكان مباشرة
                self.f = [cx, cy, 0.75 * fw + 0.25 * float(pick[2]), 0.75 * fh + 0.25 * float(pick[3])]
            self.box = self._box(); self.prev = frame; self.csrt = None; self.miss = 0; self.on_face = True
            if self.n % 5 == 1 or getattr(self, "body", None) is None: self.body = self._patch(frame)
            return self.box, "ok", float(max(0.0, min(1.0, sc)))
        # ما في وجه (لفّ راسه، إيده قدام وجهه، ضبابية): CSRT من آخر مكان لحد ما يرجع الوجه.
        # الشخص ما بيقطع الكادر بثانيتين وهو لافف راسه: CSRT مسموحله يتحرك شوي حوالين آخر مكان للوجه بس،
        # غير هيك بيعلق على الغرافيك/الشاشة جنبه — ساعتها منضل ثابتين مكان آخر وجه (الكادر ما بيروح عن المذيع).
        if self.miss == 0: self.anchor = (fx, fy, fw)
        self.on_face = False; self.miss += 1
        try:
            if self.csrt is None: self.csrt = Follower(self.prev, self.box)
            b, st, sc2 = self.csrt.step(frame)
        except Exception:
            b, st, sc2 = self.box, "lost", 0.0
        self.prev = frame
        if st != "lost" and self.miss <= 150:
            ox = (b[0] + b[2] / 2.0) - (self.box[0] + self.box[2] / 2.0)
            oy = (b[1] + b[3] / 2.0) - (self.box[1] + self.box[3] / 2.0)
            ax, ay, aw = getattr(self, "anchor", (fx, fy, fw))
            step_ok = math.hypot(ox, oy) <= 0.25 * aw
            nx, ny = self.f[0] + ox, self.f[1] + oy
            in_reach = abs(nx - ax) <= 1.5 * aw and abs(ny - ay) <= 0.8 * aw
            if step_ok and in_reach:
                self.f[0], self.f[1] = nx, ny; self.v = [0.0, 0.0]
                self.box = self._box()
                return self.box, "ok", 0.6
            self.csrt = None   # CSRT شرد: منرجع نبلّش من المكان الثابت بالفريم الجاي
            return self.box, "hold", 0.4
        return self.box, "hold" if self.miss <= 150 else "lost", 0.3

def load_faceid(cfg):
    fm = cfg.get("faceModels") or {}
    det = fm.get("det")
    if not det or not os.path.isfile(det) or not hasattr(cv2, "FaceDetectorYN"): return None
    try: return FaceID(det, fm.get("rec"))
    except Exception: return None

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
    imwrite_safe(dst, fr, [cv2.IMWRITE_JPEG_QUALITY, 88])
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
    # المربع ممكن يطلع برّا الصورة (من نسبة كاشف الأشخاص) — منحصره جوّاها حتى ما يطلع قطع فاضي ويوقع cvtColor
    x0, y0 = min(max(0, x0), W - 2), min(max(0, y0), H - 2)
    x1, y1 = min(W, max(x0 + 2, x1)), min(H, max(y0 + 2, y1))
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

def verify_cuts(cap, cuts, f1, fps):
    """قطع حقيقي = الكادر كله بيتغيّر. إذا جزء كبير منه (المذيع والأرضية والديكور) ضل زي ما هو
    بعد شوي، فاللي تغيّر بس شاشة الاستوديو ← مش قطع. بترجّع (القطع الحقيقية، القطع الناعمة):
    الناعمة منضل نقسم عندها التتبع (منرجع نلاقي المذيع بعد ما الشاشة تغيّرت) بس الكليب ما بينقص."""
    def tiny_gray(f):
        seek(cap, f); ok, fr = cap.read()
        if not ok: return None
        return cv2.cvtColor(cv2.resize(fr, (192, 108), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32)
    keep, soft = [cuts[0]], []
    for j in range(1, len(cuts)):
        c = cuts[j]
        nxt = cuts[j + 1] - 1 if j + 1 < len(cuts) else f1
        a = tiny_gray(max(keep[-1], c - 2))
        b = tiny_gray(min(nxt, c + max(2, int(fps * 0.8))))
        if a is None or b is None: keep.append(c); continue
        d = cv2.resize(np.abs(a - b), (12, 7), interpolation=cv2.INTER_AREA)
        if float((d < 8).mean()) >= 0.25: soft.append(c); continue   # ربع الكادر أو أكتر ثابت ← تغيّر بالشاشة بس
        keep.append(c)
    return keep, soft

TINY = {}   # فريم ← صورته الصغيرة (٢٫٣ كيلوبايت) من scan_shots

def _tiny_run(cap, a0, b0, size=(64, 36)):
    """فريمات صغيرة رمادية من a0 لـ b0 (قراءة متتالية، أسرع من seek لكل فريم)."""
    if size == (64, 36) and all(f in TINY for f in range(a0, b0 + 1)):
        return np.array([TINY[f] for f in range(a0, b0 + 1)], np.float32)   # محفوظة من تمريرة اللقطات
    seek(cap, a0); out = []
    for f in range(a0, b0 + 1):
        ok, fr = cap.read()
        if not ok: break
        out.append(cv2.cvtColor(cv2.resize(fr, size, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32))
    return np.array(out) if out else None

DIS_MAX = 50   # أطول ديزولف منقبله (فريمات) — ٢ ث على ٢٥

def blend_at(cap, c, lo, hi, known_cut=False):
    """هل حوالين الفريم c في ديزولف؟ الديزولف = خلط خطي بالوقت بين آخر فريم من اللقطة الأولى وأول فريم نظيف
    من التانية. منجرّب كل بداية/نهاية ممكنة حوالين c ومنختار اللي الفريمات اللي بينهن أقرب ما يكون لهالخلط
    (لو الكاميرا أو المذيع بيتحركوا، المقارنة مع الفريم اللي جنب الديزولف مباشرة مش مع فريم بعيد).
    بترجع (أول فريم مخلوط، عدد الفريمات لحد أول فريم نظيف) أو None."""
    a0, b0 = max(lo, c - DIS_MAX - 2), min(hi, c + DIS_MAX + 2)
    if b0 - a0 < 6: return None
    R = _tiny_run(cap, a0, b0)
    if R is None or len(R) < 6: return None
    n = len(R)
    ci = min(max(c - a0, 1), n - 2)
    best = (9.0, None, 9.0)
    for s0 in range(max(1, ci - DIS_MAX), ci + 1):          # أول فريم مخلوط
        A = R[s0 - 1]
        for e0 in range(max(s0 + 2, ci), min(n - 1, s0 + DIS_MAX)):   # أول فريم نظيف من اللقطة التانية
            B = R[e0]; d = B - A; md = float(np.abs(d).mean())
            if md < 8: continue
            L = e0 - s0 + 1
            al = (np.arange(1, L) / float(L))[:, None, None]
            M = R[s0:e0]
            rb = float(np.abs(M - (A + al * d)).mean()) / md
            # نفس الفريمات لو كان قطع عادي (كل فريم يا من الأولى يا من التانية) — الديزولف لازم يفسّرها أحسن بكتير
            rs = float(np.minimum(np.abs(M - A).mean(axis=(1, 2)), np.abs(M - B).mean(axis=(1, 2))).mean()) / md
            q = rb / max(rs, 1e-3)
            # أي جزء من الديزولف هو كمان خلط — فمنختار أعرض شباك بيفسّر التغيير كله (من الأولى صافية للتانية صافية)
            sc = md * (1.0 - rb)
            if rb < 0.35 and q < 0.9 and -sc < best[0]: best = (-sc, (s0, e0), rb)
    if best[1] is None: return None
    s0, e0 = best[1]
    # لازم يكون التغيير فعلاً قطع بين لقطتين (مش حركة بنفس اللقطة): الفريم قبل والفريم بعد مختلفين كتير
    A, B = R[s0 - 1], R[e0]
    if float(np.abs(B - A).mean()) < 14: return None
    hc = cv2.compareHist(cv2.calcHist([A], [0], None, [32], [0, 256]), cv2.calcHist([B], [0], None, [32], [0, 256]), cv2.HISTCMP_CORREL)
    sa = cv2.resize(A, (16, 9), interpolation=cv2.INTER_AREA).ravel(); sb = cv2.resize(B, (16, 9), interpolation=cv2.INTER_AREA).ravel()
    st_c = float(np.corrcoef(sa, sb)[0, 1]) if sa.std() > 1e-3 and sb.std() > 1e-3 else 0.0
    # نفس اللقطة (ألوان وشكل متشابهين) = حركة مش ديزولف. بس لو القطع مأكّد (الكاشف لقاه)، الغرافيك والاستوديو
    # ممكن يكونوا بنفس الألوان (أبيض وأزرق) — هون ما منرفض
    if not known_cut and hc >= 0.85 and st_c >= 0.3: return None
    return a0 + s0, e0 - s0

def motion_extent(cap, c, lo, hi):
    """طول الانتقال من «الحركة»: أثناء أي انتقال (ديزولف عادي، أو مسحة غرافيك بخطوط فوق ديزولف) الصورة بتتغيّر
    من فريم لفريم أكتر بكتير من الحركة العادية جوّا كل لقطة. منقيس هالتغيّر حوالين القطع، ومنعتبر الانتقال من أول
    فريم بلّش يتغيّر فيه أكتر من العادي، لأول فريم رجع هادي متل باقي اللقطة الجديدة. بترجع (أول فريم، الطول) أو None."""
    a0, b0 = max(lo, c - 70), min(hi, c + 100)
    if b0 - a0 < 12: return None
    R = _tiny_run(cap, a0, b0)
    if R is None or len(R) < 12: return None
    n = len(R); ci = min(max(c - a0, 1), n - 2)
    g = np.zeros(n, np.float32)
    g[1:] = np.abs(np.diff(R, axis=0)).mean(axis=(1, 2))
    pre = g[1:max(2, ci - 20)]; post = g[min(n - 1, ci + 45):]
    if len(pre) < 6: pre = g[1:max(2, ci - 6)]
    if len(post) < 6: post = g[min(n - 1, ci + 25):]
    if len(pre) < 3 or len(post) < 3: return None
    bpre, bpost = float(np.median(pre)), float(np.median(post))
    hp, hq = max(2.2 * bpre, bpre + 2.5), max(2.2 * bpost, bpost + 2.5)
    if g[ci] <= min(hp, hq) and g[min(n - 1, ci + 1)] <= min(hp, hq): return None   # ولا قفزة هون أصلاً
    s0 = ci
    i = ci
    while i - 1 >= 1 and (g[i - 1] > hp or (i - 2 >= 1 and g[i - 2] > hp and g[i - 1] > 0.6 * hp)):
        i -= 1
    s0 = i
    e0 = None
    for i in range(ci + 1, n - 2):
        if g[i] <= hq and g[i + 1] <= hq and g[i + 2] <= hq: e0 = i - 1; break
    if e0 is None: return None
    L = e0 - s0
    if L < 2 or L > 60: return None
    A, B, M = R[max(0, s0 - 1)], R[e0], R[(s0 + e0) // 2]
    dAB = float(np.abs(B - A).mean())
    if dAB < 8: return None
    if float(np.abs(M - A).mean()) < 0.2 * dAB or float(np.abs(M - B).mean()) < 0.2 * dAB: return None
    return a0 + s0, L

def find_dissolves(cap, cuts, f1):
    """الانتقال بين لقطتين كتير مرات ديزولف (فريمات مخلوطين). منلاقي أوله وآخره، ومنشيل أي قطع انكشف بالغلط
    جوّا الديزولف نفسه (كان يعمل قطعة صغيرة كلها خلط). بيرجّع (القطع بعد ما ننقلها لأول الديزولف، {القطع: عدد فريماته})."""
    out, dis = [cuts[0]], {}
    mv = {cuts[0]: cuts[0]}
    for j in range(1, len(cuts)):
        c = cuts[j]; prev = out[-1]
        if prev in dis and c <= prev + dis[prev] + 1: mv[c] = None; continue   # قطع جوّا ديزولف لقيناه
        nxt = f1
        for q in cuts[j + 1:]:
            if q > c + DIS_MAX + 2: nxt = q - 1; break
        r = blend_at(cap, c, prev + 1, nxt, True)
        r2 = motion_extent(cap, c, prev + 1, nxt)
        # الانتقال بالغرافيك (خطوط مايلة + ديزولف) ما بيمشي على نموذج الخلط الخطي — منآخد أعرض واحد من الاتنين لو متداخلين
        if r2 is not None:
            if r is None: r = r2
            elif r2[0] <= r[0] + r[1] and r[0] <= r2[0] + r2[1]:
                st0 = min(r[0], r2[0]); en0 = max(r[0] + r[1], r2[0] + r2[1]); r = (st0, en0 - st0)
        if r is not None and r[0] > prev:
            out.append(r[0]); dis[r[0]] = r[1]
        else: out.append(c)
        mv[c] = out[-1]
    return mv, dis

def scan_shots(cap, f0, f1, fps, thumb_cb, prog):
    """تمريرة سريعة على الكليب كله: بتلاقي أماكن تغيّر اللقطة (قطع المونتاج) وبتحفظ صور المعاينة."""
    seek(cap, f0)
    cuts = [f0]
    prevH = prevG = None
    hist_hist, diff_hist = [], []
    ring, recent, grad, lastg = [], [], [], -999   # لكشف الديزولف الطويل (ما في قفزة وحدة كبيرة)
    total = max(1, f1 - f0 + 1)
    TINY.clear()
    nw = par_workers()
    pool = ThreadPoolExecutor(nw); reader = ThreadPoolExecutor(1)
    def look(idx, rf):
        ok, fr = rf.result()
        if not ok: return None
        thumb_cb(idx, fr)
        TINY[idx] = cv2.cvtColor(cv2.resize(fr, (64, 36), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
        tiny, _ = resize_max(fr, 192)
        hsv = cv2.cvtColor(tiny, cv2.COLOR_BGR2HSV)
        hist = cv2.calcHist([hsv], [0, 1], None, [32, 32], [0, 180, 0, 256])
        cv2.normalize(hist, hist)
        return idx, hist, gray_of(tiny).astype(np.float32)
    for r in ahead((pool.submit(look, i, reader.submit(cap.read)) for i in range(f0, f1 + 1)), 2 * nw + 2):
        if r is None: break
        idx, hist, g = r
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
            recent.append(hs)
            if len(recent) > 10: recent.pop(0)
            # الصورة اتغيّرت كتير على ١٠ فريمات بدون ولا قفزة كبيرة = انتقال تدريجي (ديزولف) محتمل
            if len(ring) == 11 and idx - cuts[-1] > 12 and idx - lastg > 15 and max(recent) < 0.5:
                if 1.0 - cv2.compareHist(ring[0], hist, cv2.HISTCMP_CORREL) > 0.55: grad.append(idx - 5); lastg = idx
        ring.append(hist)
        if len(ring) > 11: ring.pop(0)
        prevH, prevG = hist, g
        if (idx - f0) % 15 == 0: prog((idx - f0) / float(total))
    last = idx if 'idx' in locals() else f1
    fl = min(f1, last)
    for gc in grad:
        if any(abs(gc - c) <= DIS_MAX for c in cuts): continue
        r = blend_at(cap, gc, f0 + 1, fl)
        if r is not None and all(abs(r[0] - c) >= 3 for c in cuts): cuts.append(r[0]); cuts.sort()
    hard, soft = verify_cuts(cap, cuts, fl, fps)
    mv, dis = find_dissolves(cap, hard, fl)
    cuts = sorted(set(mv.get(c, c) for c in cuts if mv.get(c, c) is not None))
    soft = [c for c in soft if c in cuts]
    scan_shots.soft = set(soft)
    scan_shots.dis = dis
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
        imwrite_safe(p, th, [cv2.IMWRITE_JPEG_QUALITY, 80])
        thumbs.append({"t": idx / fps, "file": p})

    nw = par_workers()
    pool = ThreadPoolExecutor(nw); reader = ThreadPoolExecutor(1)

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

    def rec(idx, small, box, st, sc, shot, fc=False):
        H, W = small.shape[:2]
        d = norm(box, W, H); d.update({"t": idx / fps, "st": st, "sc": round(sc, 3), "shot": shot})
        if fc: d["fc"] = 1   # مأكّد من وجه المذيع نفسه
        if idx % 5 == 0 or st == "init":
            # هل اللي عم نلحقه لسا هو المذيع؟ (لو الكاميرا دخلت جوّا الشاشة والمذيع طلع من الكادر،
            # المتتبع بيعلق على شي تاني — بصمة الألوان بتكشف هالشي)
            d["cd"] = round(cdist(ref_hist, color_hist(small, box)), 3)
        res[idx] = d
        tick()

    full_of = {}   # آخر فريمات بالدقة الأصلية (للبصمة) — مفتاحها id الفريم الصغير
    def read_small(idx):
        seek(cap, idx)
        ok, fr = cap.read()
        if not ok: return None
        sm = resize_max(fr, max_side)[0]
        if len(full_of) > 6: full_of.clear()
        full_of[id(sm)] = (sm, fr)
        return sm

    def emb(sm, r):
        q = full_of.get(id(sm))
        return fid.embed(sm, r, q[1] if q is not None and q[0] is sm else None)

    def mk_fol(frame, box, face):
        if fid is not None and face is not None:
            try: return FaceFollower(frame, box, fid, gal, face)
            except Exception: pass
        return Follower(frame, box)

    def onface(fol): return isinstance(fol, FaceFollower) and fol.on_face

    # ---- تصحيح لقطة: منحافظ على التتبع القديم وين ما كان صح، ومنبدّل بس المكان اللي ضاع حوالين فريم التصحيح
    oldf = {}
    if only:
        for o in cfg.get("old") or []:
            if o.get("cx") is not None and o.get("st") != "skip": oldf[int(round(o["t"] * fps))] = o

    def rank(o): return {"lost": 0, "hold": 1}.get(o["st"], 3 if o.get("fc") else 2)

    def apart(p, q, W, H):
        return math.hypot((p["cx"] - q["cx"]) * W, (p["cy"] - q["cy"]) * H) / max(1.0, q["bw"] * W)

    def keep_old(idx, k):
        o = oldf.get(idx)
        if o is not None: res[idx] = dict(o, shot=k, kept=1)

    def merger(k, init_idx, W, H):
        """بترجع دالة لكل فريم جديد: بتختار الأصح (القديم أو الجديد)، و True = رجعنا للتتبع القديم الصح، وقّف هون."""
        o0 = oldf.get(init_idx)
        z = {"agree": 0, "better": 0, "prev": o0,
             # القديم كان «ماشي» بس على مكان غير اللي رسمه المستخدم: غلط، ما منرجعله لحد ما ينقطع
             "wrong": o0 is not None and rank(o0) >= 2 and apart(o0, res[init_idx], W, H) > 0.35}
        def f(idx):
            o = oldf.get(idx)
            if o is None: return False
            n = res[idx]; ro, rn = rank(o), rank(n)
            same = ro >= 2 and rn >= 2 and apart(o, n, W, H) < 0.35
            if z["wrong"] and (ro < 2 or same or (z["prev"] is not None and apart(o, z["prev"], W, H) > 0.5)): z["wrong"] = False
            z["prev"] = o
            z["agree"] = z["agree"] + 1 if same else 0
            if not z["wrong"] and ro > rn: keep_old(idx, k); z["better"] += 1
            else:
                z["better"] = 0
                n["gx"], n["gy"] = o.get("gx", 0.0), o.get("gy", 0.0)
            return z["agree"] >= 8 or z["better"] >= 25
        return f

    pend = []
    def motion(d, fut, W, H):
        """حركة الكاميرا بتنحسب بخيط تاني وبتنكتب لما تخلص."""
        pend.append((d, fut, W, H))
        if len(pend) > 32: flush(16)

    def flush(keep=0):
        while len(pend) > keep:
            d, fut, W, H = pend.pop(0)
            dx, dy, _n = fut.result(); d["gx"], d["gy"] = dx / W, dy / H

    def prepped(items, fol):
        """(idx, فريم أو None) ← (idx, الفريم الصغير, رمادي)، والقراءة والكشف سابقين المتتبع بكم فريم."""
        use = isinstance(fol, FaceFollower)
        if use: fol.fid.pre.clear()
        def rd():
            ok, fr = cap.read()
            return resize_max(fr, max_side)[0] if ok else None
        def work(idx, sm, rf, n):
            if rf is not None: sm = rf.result()
            if sm is None: return None
            g = gray_of(sm)
            if use and n % 8 == 0: fol.fid.prepare(sm, fol.f[:2])   # فريم فحص البصمة: الكادر كله
            return idx, sm, g
        base = fol.n if use else 0
        def subs():
            for n, (idx, sm) in enumerate(items):
                rf = reader.submit(rd) if sm is None else None
                yield pool.submit(work, idx, sm, rf, base + 1 + n)
        for r in ahead(subs(), 2 * nw + 2):
            if r is None: break
            yield r

    def track_shot(k, init_idx, small0, box0, face0=None):
        """يلحق المذيع جوّا لقطة وحدة بس، لقدّام ولورا من فريم البداية."""
        a, b = shots[k]
        H, W = small0.shape[:2]
        fol = mk_fol(small0, box0, face0)
        if isinstance(fol, FaceFollower): used[0] = "face"
        rec(init_idx, small0, fol.box, "init", 1.0, k, onface(fol))
        res[init_idx]["gx"] = res[init_idx]["gy"] = 0.0
        g0 = gray_of(small0); gPrev = g0
        seek(cap, init_idx + 1)
        mrg = merger(k, init_idx, W, H) if oldf else None
        for idx, small, g in prepped(((i, None) for i in range(init_idx + 1, b + 1)), fol):
            if mrg is not None:
                bx, st, sc = fol.step(small)
                rec(idx, small, bx, st, sc, k, onface(fol))
                if getattr(fol, "jumped", False): jumps.add(idx)
                if mrg(idx):
                    for q in range(idx + 1, b + 1): keep_old(q, k)
                    break
                continue
            mo = pool.submit(gmotion, gPrev, g, fol.box)
            bx, st, sc = fol.step(small)
            rec(idx, small, bx, st, sc, k, onface(fol))
            if getattr(fol, "jumped", False): jumps.add(idx)   # قطع ما انكشف: المذيع صار فجأة بمكان تاني
            motion(res[idx], mo, W, H)
            gPrev = g
        flush()
        last_tpl = getattr(fol, "tplLast", None)
        if init_idx > a:
            fol = mk_fol(small0, box0, face0)
            gNext = g0
            end = init_idx - 1
            mrg = merger(k, init_idx, W, H) if oldf else None
            while end >= a:
                start = max(a, end - 119)
                seek(cap, start)
                buf = []
                for idx in range(start, end + 1):
                    ok, fr = cap.read()
                    if not ok: break
                    buf.append(resize_max(fr, max_side)[0])
                for j, _sm, g in prepped(((q, buf[q]) for q in range(len(buf) - 1, -1, -1)), fol):
                    if mrg is not None:
                        bx, st, sc = fol.step(buf[j])
                        rec(start + j, buf[j], bx, st, sc, k, onface(fol))
                        if getattr(fol, "jumped", False): jumps.add(start + j + 1)
                        if mrg(start + j):
                            for q in range(a, start + j): keep_old(q, k)
                            start = a
                            break
                        continue
                    nx = res.get(start + j + 1)
                    if nx is not None and nx.get("shot") == k: motion(nx, pool.submit(gmotion, g, gNext, fol.box), W, H)
                    bx, st, sc = fol.step(buf[j])
                    rec(start + j, buf[j], bx, st, sc, k, onface(fol))
                    if getattr(fol, "jumped", False): jumps.add(start + j + 1)
                    res[start + j]["gx"] = res[start + j]["gy"] = 0.0
                    gNext = g
                end = start - 1
        flush()
        return last_tpl

    bx = cfg["box"]  # نسبي من الفريم الكامل، على الفريم fi
    small = read_small(fi)
    if small is None: raise RuntimeError("تعذّر قراءة فريم البداية")
    H, W = small.shape[:2]
    box0 = clamp_box((bx[0] * W, bx[1] * H, bx[2] * W, bx[3] * H), W, H)
    tpls = [gray_of(small)[box0[1]:box0[1] + box0[3], box0[0]:box0[0] + box0[2]]]
    ref_hist = color_hist(small, box0)
    ratio = person_ratio(small, box0)
    # محرك الوجه: إذا في وجه جوّا المربع، منمشي عليه (أثبت بكتير). غير هيك المحرك القديم.
    fid = load_faceid(cfg); gal = Gallery(); face0 = None; used = ["csrt"]; jumps = set()
    face_state = "nomodel" if not (cfg.get("faceModels") or {}).get("det") else ("cv" if fid is None else "ok")
    rel0 = cfg.get("rel") if only else None    # مكان المربع نسبةً للوجه بأول تتبع: التصحيح بيضل بنفس الكادر
    if fid is not None and only:
        for e in (cfg.get("gal") or [])[:12]: gal.e.append(np.array(e, np.float32))   # بصمات المذيع من أول تتبع
    old0 = oldf.get(fi)
    if fid is not None:
        face0 = face_in_box(fid, small, box0)
        dsc = min(1.0, 640.0 / max(small.shape[:2]))
        if face0 is None and box0[3] * dsc < 110:
            # المذيع صغير بالكادر (لقطة واسعة): منكبّر قبل الكشف ومنجرّب كمان مرة
            fid.up = min(3.0 / dsc, max(1.0, 110.0 / max(8.0, box0[3] * dsc)))
            face0 = face_in_box(fid, small, box0)
            if face0 is None: fid.up = 1.0
        if face0 is not None and face0[2] * dsc * fid.up < 28:
            fid.up = min(3.0 / dsc, 40.0 / max(8.0, float(face0[2]) * dsc))   # وجه صغير: منكبّر الفريم قبل الكشف
            face0 = face_in_box(fid, small, box0)
        guess = False
        if face0 is None and rel0 and gal.e:
            # الوجه مش مبيّن بفريم التصحيح (لافف راسه): منقدّر مكانه من المربع، وأول ما يبيّن الوجه منرجع نمشي عليه
            ow = float(np.median([o["bw"] for o in oldf.values()])) * W if oldf else float(box0[2])
            fw = ow / rel0[2]; fh = fw * 1.3
            if oldf: fh = float(np.median([o["bh"] for o in oldf.values()])) * H / rel0[3]
            face0 = np.zeros(15, np.float32); guess = True
            face0[0] = box0[0] + box0[2] / 2.0 - rel0[0] * fw - fw / 2.0; face0[1] = box0[1] + box0[3] / 2.0 - rel0[1] * fh - fh / 2.0
            face0[2], face0[3] = fw, fh
        if face0 is None: fid = None; face_state = "nobox"
        else:
            if not guess:
                e0 = emb(small, face0)
                if e0 is not None: gal.e.append(e0)
            if rel0:
                fx, fy = _fc(face0); fw, fh = float(face0[2]), float(face0[3])
                box0 = clamp_box((fx + rel0[0] * fw - rel0[2] * fw / 2.0, fy + rel0[1] * fh - rel0[3] * fh / 2.0, rel0[2] * fw, rel0[3] * fh), W, H)
                ref_hist = color_hist(small, box0)
    if fid is None and old0 is not None:
        # بلا وجه: مركز المربع من المستخدم، والحجم متل باقي اللقطة
        bw, bh = old0["bw"] * W, old0["bh"] * H
        box0 = clamp_box((box0[0] + box0[2] / 2.0 - bw / 2.0, box0[1] + box0[3] / 2.0 - bh / 2.0, bw, bh), W, H); ref_hist = color_hist(small, box0)
    if fid is not None: fid.start_pool(nw)
    use_face_find = fid is not None and fid.rec is not None and bool(gal.e)
    shot_info = []
    for k in order:
        a, b = shots[k]
        if k == user_shot:
            lt = track_shot(k, fi, small, box0, face0)
            if lt is not None: tpls.append(lt)
            shot_info.append({"i": k, "a": a, "b": b, "mode": "track", "found": 1.0})
            continue
        # لقطة تانية: هل المذيع فيها؟ منجرّب بأولها وبنصّها
        # (فريمات الديزولف بأول اللقطة فيها لسا المذيع من اللقطة اللي قبل — منتجاوزها)
        a_sv = a
        a = min(b, a + int(getattr(scan_shots, "dis", {}).get(a_sv, 0) if not cfg.get("shots") else 0))
        best = (-1.0, None, None, None)
        probes = sorted(set([min(b, a + int(fps * 0.2)), (a + 3 * b) // 4 if b - a > fps else a, (a + b) // 2]))
        fprobe = None
        if use_face_find:
            # المذيع بلقطة تانية: منعرفه من بصمة وجهه (منجرّب ٥ فريمات موزّعة على اللقطة)
            fbest = (-1.0, None, None, None)
            pl = sorted(set([min(b, a + int(fps * 0.2)), a + (b - a) // 4, (a + b) // 2, a + 3 * (b - a) // 4, max(a, b - int(fps * 0.2))]))
            nhit = 0
            for idx in pl:
                sm = read_small(idx)
                if sm is None: continue
                hb = -1.0
                for r in fid.detect(sm)[:6]:
                    sv = gal.sim(emb(sm, r)); hb = max(hb, sv)
                    if sv > fbest[0]: fbest = (sv, r, idx, sm)
                if hb >= FACE_SIM: nhit += 1
            # لازم يبيّن بأكتر من فريم (مش لمحة بفريم مخلوط أو شبه صدفة)
            if fbest[1] is not None and fbest[0] >= FACE_SIM_FAR and nhit >= min(2, len(pl)):
                fprobe = fbest
            probes = []   # بصمة الوجه بتقرر: يا موجود يا لأ
            if fprobe is not None:
                r, idx, sm = fprobe[1], fprobe[2], fprobe[3]
                fx, fy = _fc(r); fw, fh = float(r[2]), float(r[3])
                rx, ry, rw, rh = ((box0[0] + box0[2] / 2.0 - _fc(face0)[0]) / face0[2], (box0[1] + box0[3] / 2.0 - _fc(face0)[1]) / face0[3], box0[2] / float(face0[2]), box0[3] / float(face0[3]))
                bw2, bh2 = rw * fw, rh * fh
                best = (fprobe[0], (fx + rx * fw - bw2 / 2.0, fy + ry * fh - bh2 / 2.0, bw2, bh2), idx, sm)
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
        a = a_sv
        if fprobe is not None:
            track_shot(k, best[2], best[3], clamp_box(best[1], W, H), fprobe[1])
            shot_info.append({"i": k, "a": a, "b": b, "mode": "track", "found": round(best[0], 3)})
        elif best[1] is not None and not use_face_find and best[0] >= (0.45 if ratio is not None else 0.6):
            lt = track_shot(k, best[2], best[3], clamp_box(best[1], W, H))
            if lt is not None and len(tpls) < 6: tpls.append(lt)
            shot_info.append({"i": k, "a": a, "b": b, "mode": "track", "found": round(best[0], 3)})
        else:
            # المذيع مش موجود (فيديو منبثق/لقطة تانية) — ما منتتبع هون
            for idx in range(a, b + 1):
                res[idx] = {"t": idx / fps, "st": "skip", "shot": k, "cx": None, "cy": None, "bw": 0, "bh": 0, "sc": 0, "gx": 0.0, "gy": 0.0}
                tick()
            shot_info.append({"i": k, "a": a, "b": b, "mode": "skip", "found": round(max(best[0], 0), 3)})
    # لقطة «بدون مذيع» جنب لقطة فيها المذيع: إذا أول/آخر فريم نظيف فيها في وجه بنفس مكان وحجم وجه المذيع
    # بآخر/أول اللقطة الجارة، فهي نفس المشهد (مثلاً تغيّرت الشاشة ورا المذيع والكاميرا ماشية فانحسبت قطع) — منتتبعها
    # ومنلزقها بالجارة، فما بيصير قص ولا كادر ثابت بالغلط.
    if fid is not None and face0 is not None:
        rel = ((box0[0] + box0[2] / 2.0 - _fc(face0)[0]) / face0[2], (box0[1] + box0[3] / 2.0 - _fc(face0)[1]) / face0[3],
               box0[2] / float(face0[2]), box0[3] / float(face0[3]))
        dmap = getattr(scan_shots, "dis", {}) if not cfg.get("shots") else {}
        for _pass in range(4):
            changed = False
            si = sorted(shot_info, key=lambda o: o["a"])
            for j, sh in enumerate(si):
                if sh["mode"] != "skip": continue
                for nb, edge in ((j - 1, "end"), (j + 1, "start")):
                    if nb < 0 or nb >= len(si) or si[nb]["mode"] != "track": continue
                    r0 = res.get(si[nb]["b"] if edge == "end" else si[nb]["a"])
                    if not r0 or r0.get("cx") is None or r0.get("st") == "lost": continue
                    fw = r0["bw"] * W / rel[2]; fh = r0["bh"] * H / rel[3]
                    ex, ey = r0["cx"] * W - rel[0] * fw, r0["cy"] * H - rel[1] * fh
                    # فريم جوّا اللقطة بشوي (مش على الحد، ولا جوّا الديزولف) — حتى ما نشوف المذيع من اللقطة الجارة مخلوط
                    gap = max(3, int(fps * 0.4))
                    pf = min(sh["b"], sh["a"] + int(dmap.get(sh["a"], 0)) + gap) if edge == "end" else max(sh["a"], sh["b"] - gap)
                    dsc2 = min(1.0, 640.0 / max(H, W))
                    fid.up = min(3.0 / dsc2, max(1.0, 36.0 / max(6.0, fw * dsc2)))
                    # منفحص فريمين جوّا اللقطة: لازم بالاتنين يكون في وجه بنفس مكان وحجم وجه المذيع تقريباً
                    pf2 = (sh["a"] + sh["b"]) // 2
                    hit = None; ok2 = 0; best_sv = -1.0; sm = None
                    for q, tol in ((pf, 1.0), (pf2, 1.6)):
                        smq = read_small(q)
                        if smq is None: continue
                        cand = []
                        for r in fid.detect(smq)[:8]:
                            cx, cy = _fc(r)
                            if math.hypot(cx - ex, cy - ey) / fw < tol and 0.6 < r[2] / fw < 1.6: cand.append(r)
                        if not cand: continue
                        ok2 += 1
                        for r in cand:
                            sv = gal.sim(emb(smq, r)) if fid.rec is not None else 1.0
                            if sv > best_sv: best_sv = sv
                            if q == pf and (hit is None or sv > hit[0]): hit = (sv, r)
                        if q == pf: sm = smq
                    # وجه بنفس المكان بالفريمين، وبصمته مش بعيدة (الوجه الصغير بصمته مش دقيقة، فالمكان هو الأساس)
                    if hit is None or ok2 < 2 or best_sv < 0.1: hit = None
                    if hit is None: continue
                    r = hit[1]; fx, fy = _fc(r); bw2, bh2 = rel[2] * r[2], rel[3] * r[3]
                    track_shot(sh["i"], pf, sm, clamp_box((fx + rel[0] * r[2] - bw2 / 2.0, fy + rel[1] * r[3] - bh2 / 2.0, bw2, bh2), W, H), r)
                    sh["mode"] = "track"; sh["found"] = round(hit[0], 3); sh["cont"] = edge
                    changed = True
                    break
            if not changed: break
    # الفريمات اللي المتتبع فيها علق على شي مش المذيع (بصمة الألوان بعيدة) بتنحسب ضايعة،
    # فالكادر بيضل ثابت على آخر مكان صح بدل ما يلحق الشي الغلط
    keys_sorted = sorted(res.keys())
    lastcd = None
    for k in keys_sorted:
        f = res[k]
        if f.pop("kept", None): lastcd = None; continue   # من التتبع القديم: محكوم عليه من قبل
        if f.get("st") == "skip": lastcd = None; continue
        if f.get("fc"): lastcd = None; continue   # وجه المذيع نفسه مأكّد — اللبس/الإضاءة ما بيهمّوا
        if "cd" in f: lastcd = f["cd"]
        if lastcd is not None and lastcd > 0.62 and f["st"] != "init": f["st"] = "lost"
    frames = [res[k] for k in keys_sorted]
    thumbs.sort(key=lambda o: o["t"])
    shot_info.sort(key=lambda o: o["a"])
    # تغيّر بشاشة الاستوديو بس (مش قطع): منلزّق اللقطتين عشان الكليب ما ينقص والمذيع بيحكي
    soft = getattr(scan_shots, "soft", set()) if not cfg.get("shots") else set()
    merged = []
    for sh in shot_info:
        cont = sh.get("cont") == "end" or (merged and merged[-1].get("cont") == "start")
        if merged and (sh["a"] in soft or cont) and sh["mode"] == "track" and merged[-1]["mode"] == "track" and merged[-1]["b"] + 1 == sh["a"]:
            merged[-1]["b"] = sh["b"]; merged[-1]["found"] = min(merged[-1]["found"], sh["found"])
            merged[-1].pop("cont", None)
        else: merged.append(sh)
    shot_info = merged
    # قطع ما انكشف (المذيع قفز لمكان تاني فجأة): منقسم اللقطة هون عشان النعومة ما تعمل «سحبة» عبر القطع
    if jumps:
        sp = []
        for sh in shot_info:
            cut_at = sorted(j for j in jumps if sh["a"] + 2 <= j <= sh["b"] - 2) if sh["mode"] == "track" else []
            a0 = sh["a"]
            for j in cut_at:
                if j - a0 < 3: continue
                sp.append(dict(sh, a=a0, b=j - 1)); a0 = j
            sp.append(dict(sh, a=a0))
        shot_info = sp
    dis = getattr(scan_shots, "dis", {}) if not cfg.get("shots") else {}
    for k, sh in enumerate(shot_info):
        sh["i"] = k
        if sh["a"] in dis: sh["dis"] = round(dis[sh["a"]] / fps, 4)   # ثواني الديزولف بأول هاللقطة
    for sh in shot_info: sh["t0"], sh["t1"] = sh["a"] / fps, sh["b"] / fps
    progress(1.0)
    extra = {}
    if fid is not None and face0 is not None:
        extra["rel"] = rel0 or [float(v) for v in ((box0[0] + box0[2] / 2.0 - _fc(face0)[0]) / face0[2], (box0[1] + box0[3] / 2.0 - _fc(face0)[1]) / face0[3],
                                box0[2] / float(face0[2]), box0[3] / float(face0[3]))]
        extra["gal"] = [[round(float(v), 5) for v in np.ravel(e)] for e in gal.e[-12:]]
    json.dump({**extra, "ok": True, "fps": fps, "w": info["w"], "h": info["h"], "frames": frames, "thumbs": thumbs, "shots": shot_info, "engine": used[0]},
              open(cfg["out"], "w", encoding="utf-8"))
    out({"ok": True, "out": cfg["out"], "count": len(frames), "shots": len(shot_info), "engine": used[0], "face": face_state,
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
    def __init__(self, gI, box_px, mask=None):
        self.gR = gI
        self.mask0 = mask
        self.H = np.eye(3)
        self.h, self.w = gI.shape[:2]
        x, y, bw, bh = box_px
        self.quad0 = np.float32([[x, y], [x + bw, y], [x + bw, y + bh], [x, y + bh]]).reshape(-1, 1, 2)
        self.ref_pts = self._feats(gI, self.quad0, 500, mask)
        self.cur_pts = None
        self.lk = dict(winSize=(21, 21), maxLevel=4, criteria=(cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 30, 0.01))

    def _feats(self, g, quad, n, mask=None):
        if mask is None:
            mask = np.zeros_like(g)
            cv2.fillConvexPoly(mask, quad.reshape(-1, 2).astype(np.int32), 255)
        p = cv2.goodFeaturesToTrack(g, maxCorners=n, qualityLevel=0.003, minDistance=5, mask=mask, blockSize=7)
        return None if p is None else p.astype(np.float32)

    def quad(self):
        return cv2.perspectiveTransform(self.quad0, self.H)

    sim = False
    def fit(self, A, B, thr):
        # sim: حركة «جامدة» (إزاحة + دوران + تكبير موحّد) — أثبت بكتير من المنظور على شي صغير أو بيتحرك
        if not self.sim:
            return cv2.findHomography(A, B, cv2.RANSAC, thr)
        M, inl = cv2.estimateAffinePartial2D(A, B, method=cv2.RANSAC, ransacReprojThreshold=thr, maxIters=2000, confidence=0.999)
        if M is None: return None, None
        # تحسين أخير على النقاط الصحيحة بس (Least squares بدون RANSAC)
        try:
            k = inl.reshape(-1) == 1
            if k.sum() >= 6:
                # أقل مربعات للتشابه على النقاط الصحيحة (Umeyama)
                P, Q = A[k].astype(np.float64), B[k].astype(np.float64)
                mp, mq = P.mean(0), Q.mean(0); Pc, Qc = P - mp, Q - mq
                a_ = (Pc * Qc).sum(); b_ = (Pc[:, 0] * Qc[:, 1] - Pc[:, 1] * Qc[:, 0]).sum(); n_ = (Pc ** 2).sum()
                if n_ > 1e-9:
                    ca, sa = a_ / n_, b_ / n_
                    M = np.array([[ca, -sa, 0], [sa, ca, 0]], np.float64)
                    M[:, 2] = mq - M[:, :2] @ mp
        except Exception: pass
        return np.vstack([M, [0, 0, 1]]).astype(np.float64), inl

    def step(self, g0, g1, m0=None, m1=None):
        # m0/m1: قناع الشي بالفريمين (من SAM 2) — النقاط بتنأخد من جوّا الشي بس
        if m0 is not None:
            self.cur_pts = self._feats(g0, self.quad(), 500, cv2.erode(m0, np.ones((5, 5), np.uint8)))
        # ١) حركة من الفريم السابق (نقاط على السطح الحالي)
        if self.cur_pts is None or len(self.cur_pts) < 40:
            mk = None
            if self.mask0 is not None:
                mk = cv2.warpPerspective(self.mask0, self.H, (self.w, self.h), flags=cv2.INTER_NEAREST)
            self.cur_pts = self._feats(g0, self.quad(), 500, mk)
        st = "lost"
        if self.cur_pts is not None and len(self.cur_pts) >= 8:
            V = getattr(self, "V", np.eye(3)); guess = cv2.perspectiveTransform(self.cur_pts, V).astype(np.float32)
            lkp = dict(self.lk); lkp["flags"] = cv2.OPTFLOW_USE_INITIAL_FLOW
            p1, s1, _ = cv2.calcOpticalFlowPyrLK(g0, g1, self.cur_pts, guess.copy(), **lkp)
            pb, s2, _ = cv2.calcOpticalFlowPyrLK(g1, g0, p1, None, **self.lk)
            fb = np.linalg.norm((pb - self.cur_pts).reshape(-1, 2), axis=1)
            ok = (s1.reshape(-1) == 1) & (s2.reshape(-1) == 1) & (fb < 1.0)
            if m1 is not None:
                q = np.round(p1.reshape(-1, 2)).astype(int)
                q[:, 0] = np.clip(q[:, 0], 0, self.w - 1); q[:, 1] = np.clip(q[:, 1], 0, self.h - 1)
                ok &= m1[q[:, 1], q[:, 0]] > 0
            A = self.cur_pts.reshape(-1, 2)[ok]; B = p1.reshape(-1, 2)[ok]
            if len(A) >= 8:
                Hs, inl = self.fit(A, B, 2.0)
                if Hs is not None and inl is not None and int(inl.sum()) >= 8:
                    self.V = Hs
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
                if m1 is not None:
                    qq = cv2.perspectiveTransform(q1.reshape(-1, 1, 2), self.H).reshape(-1, 2)
                    qi = np.round(qq).astype(int); inb = (qi[:, 0] >= 0) & (qi[:, 0] < self.w) & (qi[:, 1] >= 0) & (qi[:, 1] < self.h)
                    qi[:, 0] = np.clip(qi[:, 0], 0, self.w - 1); qi[:, 1] = np.clip(qi[:, 1], 0, self.h - 1)
                    ok &= inb & (m1[qi[:, 1], qi[:, 0]] > 0)
                A = self.ref_pts.reshape(-1, 2)[ok]; B = q1.reshape(-1, 2)[ok]
                if len(A) >= 12:
                    Hr, inl = self.fit(A, B, 1.5)
                    if Hr is not None and inl is not None and int(inl.sum()) >= 12:
                        # التصحيح لازم يكون صغير (غير هيك المطابقة غلط)
                        c = cv2.perspectiveTransform(self.quad0, Hr) - self.quad0
                        if float(np.abs(c).max()) < 0.12 * max(self.w, self.h):
                            self.H = self.H @ Hr
                            if st == "lost": st = "reacq"
            except Exception:
                pass
        self.H = self.H / self.H[2, 2]
        return st

# ================================================================ تتبع «جامد» (متل Motion Tracker): مكان + حجم + دوران لكل فريم، بدون تنعيم
# انشال بالغلط بـ 1.8.91 وcmd_follow لسا بيستعمله — رجّعناه متل ما كان
class FollowTracker(PlaneTracker):
    """متل PlaneTracker بس الحركة «تشابه» (إزاحة + تكبير، بدون دوران ولا منظور) — مناسبة لشي بيتحرك وبيتغيّر شكله
    (شخص، سيارة، حيوان). وتغيّر الحجم بين فريمين محدود (الزوم الحقيقي تدريجي)، فالنقاط الغلط ما بتفجّر الحجم."""
    MAXDS = 0.04
    def _sim(self, A, B, thr):
        M, inl = cv2.estimateAffinePartial2D(A, B, method=cv2.RANSAC, ransacReprojThreshold=thr, maxIters=2000, confidence=0.99)
        if M is None or inl is None: return None, None
        sc = math.hypot(M[0, 0], M[1, 0])
        sc2 = min(1 + self.MAXDS, max(1 - self.MAXDS, sc))
        # بدون دوران: بس تكبير منتظم وإزاحة (حوالين مركز النقاط)
        cA = A[inl.reshape(-1) == 1].mean(0) if inl.sum() else A.mean(0)
        cB = (M[:, :2] @ cA) + M[:, 2]
        T = np.array([[sc2, 0, cB[0] - sc2 * cA[0]], [0, sc2, cB[1] - sc2 * cA[1]], [0, 0, 1]], dtype=np.float64)
        return T, inl
    def step(self, g0, g1, m0=None, m1=None):
        if m0 is not None:
            self.cur_pts = self._feats(g0, self.quad(), 400, cv2.erode(m0, np.ones((5, 5), np.uint8)))
        if self.cur_pts is None or len(self.cur_pts) < 25:
            mk = None
            if self.mask0 is not None:
                mk = cv2.warpPerspective(self.mask0, self.H, (self.w, self.h), flags=cv2.INTER_NEAREST)
            self.cur_pts = self._feats(g0, self.quad(), 400, mk)
        st = "lost"
        if self.cur_pts is not None and len(self.cur_pts) >= 6:
            p1, s1, _ = cv2.calcOpticalFlowPyrLK(g0, g1, self.cur_pts, None, **self.lk)
            pb, s2, _ = cv2.calcOpticalFlowPyrLK(g1, g0, p1, None, **self.lk)
            fb = np.linalg.norm((pb - self.cur_pts).reshape(-1, 2), axis=1)
            ok = (s1.reshape(-1) == 1) & (s2.reshape(-1) == 1) & (fb < 1.0)
            if m1 is not None:
                q = np.round(p1.reshape(-1, 2)).astype(int)
                q[:, 0] = np.clip(q[:, 0], 0, self.w - 1); q[:, 1] = np.clip(q[:, 1], 0, self.h - 1)
                ok &= m1[q[:, 1], q[:, 0]] > 0
            A = self.cur_pts.reshape(-1, 2)[ok]; B = p1.reshape(-1, 2)[ok]
            if len(A) >= 6:
                Ts, inl = self._sim(A, B, 2.0)
                if Ts is not None and int(inl.sum()) >= 6:
                    self.H = Ts @ self.H
                    self.cur_pts = B[inl.reshape(-1) == 1].reshape(-1, 1, 2).astype(np.float32)
                    st = "ok"
        if st == "lost":
            self.cur_pts = None
        # تصحيح الانجراف مقابل فريم البداية (نفس الفكرة، بحركة تشابه)
        if self.ref_pts is not None and len(self.ref_pts) >= 8:
            try:
                warped = cv2.warpPerspective(g1, np.linalg.inv(self.H), (self.w, self.h), flags=cv2.INTER_LINEAR, borderValue=0)
                q1, r1, _ = cv2.calcOpticalFlowPyrLK(self.gR, warped, self.ref_pts, None, **self.lk)
                qb, r2, _ = cv2.calcOpticalFlowPyrLK(warped, self.gR, q1, None, **self.lk)
                fb = np.linalg.norm((qb - self.ref_pts).reshape(-1, 2), axis=1)
                ok = (r1.reshape(-1) == 1) & (r2.reshape(-1) == 1) & (fb < 1.0)
                if m1 is not None:
                    qq = cv2.perspectiveTransform(q1.reshape(-1, 1, 2), self.H).reshape(-1, 2)
                    qi = np.round(qq).astype(int); inb = (qi[:, 0] >= 0) & (qi[:, 0] < self.w) & (qi[:, 1] >= 0) & (qi[:, 1] < self.h)
                    qi[:, 0] = np.clip(qi[:, 0], 0, self.w - 1); qi[:, 1] = np.clip(qi[:, 1], 0, self.h - 1)
                    ok &= inb & (m1[qi[:, 1], qi[:, 0]] > 0)
                A = self.ref_pts.reshape(-1, 2)[ok]; B = q1.reshape(-1, 2)[ok]
                if len(A) >= 10:
                    Tr, inl = self._sim(A, B, 1.5)
                    if Tr is not None and int(inl.sum()) >= 10:
                        c = cv2.perspectiveTransform(self.quad0, Tr) - self.quad0
                        if float(np.abs(c).max()) < 0.05 * max(self.w, self.h):
                            self.H = self.H @ Tr
                            if st == "lost": st = "reacq"
            except Exception:
                pass
        self.H = self.H / self.H[2, 2]
        return st

def cmd_rigid(cfg_path):
    cfg = json.load(open(cfg_path, "r", encoding="utf-8"))
    cap = open_video(cfg["video"]); info = video_info(cap); fps = info["fps"]
    last = info["frames"] - 1 if info["frames"] else 10 ** 9
    f0 = max(0, int(math.floor(float(cfg["t0"]) * fps))); f1 = min(last, int(math.ceil(float(cfg["t1"]) * fps)))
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
    def mk():
        t = PlaneTracker(gI, box_px, load_mask(cfg, W, H, k)); t.sim = True; return t
    tr = mk()
    if tr.ref_pts is None or len(tr.ref_pts) < 10: raise RuntimeError("المربع ما فيه تفاصيل كفاية للتتبع — كبّره شوي أو ارسمه على جزء فيه حواف وتفاصيل")
    res = {fi: (np.eye(3), "init")}
    total = max(1, f1 - f0); done = [0]
    def tick():
        done[0] += 1
        if done[0] % 5 == 0: progress(min(0.99, done[0] / float(total)))
    # حارس الشكل: منرجّع الفريم لمكان الشي بالبداية ومنقارنه بالصورة الأصلية — إذا الشي اختفى/انفجر/تغطّى
    # والمحرك صار يلحق شي تاني (دخان، خلفية) بيطلع التشابه واطي ← «lost» (بنثبّت آخر حركة صح بدل ما نلحق الغلط)
    x0, y0, w0, h0 = [float(v) for v in box_px]
    pad = 0.15
    rx0, ry0 = max(0, int(x0 - pad * w0)), max(0, int(y0 - pad * h0))
    rx1, ry1 = min(gI.shape[1], int(x0 + w0 * (1 + pad))), min(gI.shape[0], int(y0 + h0 * (1 + pad)))
    def patch(g, M):
        T = np.array([[1, 0, -rx0], [0, 1, -ry0], [0, 0, 1]], np.float64) @ np.linalg.inv(M)
        return cv2.GaussianBlur(cv2.warpAffine(g, T[:2], (rx1 - rx0, ry1 - ry0), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), (5, 5), 0).astype(np.float32)
    ref = cv2.GaussianBlur(gI[ry0:ry1, rx0:rx1], (5, 5), 0).astype(np.float32)
    def ncc(g, M):
        try:
            a = patch(g, M) - 0; b = ref
            a = a - a.mean(); b2 = b - b.mean(); d = math.sqrt(float((a * a).sum()) * float((b2 * b2).sum()))
            return float((a * b2).sum()) / d if d > 1e-6 else 0.0
        except Exception: return 1.0
    sims = {}
    def judge(i, g, M, st):
        c = ncc(g, M); sims[i] = c
        return "lost" if (st != "lost" and c < float(cfg.get("minSim", 0.45))) else st
    gp = gI
    for idx in range(fi + 1, f1 + 1):
        ok, fr = cap.read()
        if not ok: break
        g = gray(fr); st = tr.step(gp, g); res[idx] = (tr.H.copy(), judge(idx, g, tr.H, st)); gp = g; tick()
    tr = mk(); gp = gI; b = fi - 1
    while b >= f0:
        a = max(f0, b - 59); seek(cap, a); chunk = []
        for idx in range(a, b + 1):
            ok, fr = cap.read()
            if not ok: break
            chunk.append(gray(fr))
        for j in range(len(chunk) - 1, -1, -1):
            st = tr.step(gp, chunk[j]); res[a + j] = (tr.H.copy(), judge(a + j, chunk[j], tr.H, st)); gp = chunk[j]; tick()
        b = a - 1
    cx, cy = box_px[0] + box_px[2] / 2.0, box_px[1] + box_px[3] / 2.0
    frames = []
    for i in sorted(res):
        M, st = res[i]
        p = M @ [cx, cy, 1.0]
        sc = math.hypot(M[0, 0], M[1, 0]); rot = math.degrees(math.atan2(M[1, 0], M[0, 0]))
        if not (0.2 < sc < 5): st = "lost"
        F = np.diag([1.0 / k, 1.0 / k, 1.0]) @ M @ np.diag([k, k, 1.0])
        frames.append({"t": i / fps, "x": round(float(p[0] / p[2]) / k, 3), "y": round(float(p[1] / p[2]) / k, 3), "s": round(sc, 6), "r": round(rot, 5), "st": st, "sim": round(sims.get(i, 1.0), 3),
                       "M": [round(float(v), 8) for v in F[:2].reshape(-1)]})
    progress(1.0)
    json.dump({"ok": True, "fps": fps, "w": W, "h": H, "rigid": True, "frames": frames}, open(cfg["out"], "w", encoding="utf-8"))
    out({"ok": True, "out": cfg["out"], "count": len(frames), "lost": sum(1 for f in frames if f["st"] == "lost")})

# ================================================================ SAM 2 (Meta, Apache-2.0): قناع الشي بكل فريم
SAM2_URL = "https://dl.fbaipublicfiles.com/segment_anything_2/092824/sam2.1_hiera_tiny.pt"
SAM2_CKPT = os.path.join(os.path.expanduser("~"), ".subtitlebuilder", "models", "sam2", "sam2.1_hiera_tiny.pt")
SAM2_SIZE = 156008466

def sam2_ready():
    try:
        import torch, sam2  # noqa
    except Exception:
        return False
    return os.path.isfile(SAM2_CKPT) and os.path.getsize(SAM2_CKPT) == SAM2_SIZE

def sam2_masks(frames, init_j, px, py, prog):
    """frames: صور ملونة (قائمة) — بيرجع قائمة أقنعة uint8 (255 = الشي)"""
    import torch, tempfile, shutil
    from sam2.build_sam import build_sam2_video_predictor
    os.environ.setdefault("PYTORCH_ENABLE_MPS_FALLBACK", "1")
    dev = "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")
    pred = build_sam2_video_predictor("configs/sam2.1/sam2.1_hiera_t.yaml", SAM2_CKPT, device=torch.device(dev),
                                      hydra_overrides_extra=["++model.image_size=512"])
    td = tempfile.mkdtemp(prefix="sbsam2_")
    try:
        for j, fr in enumerate(frames):
            cv2.imwrite(os.path.join(td, "%05d.jpg" % j), fr, [cv2.IMWRITE_JPEG_QUALITY, 92])
        h, w = frames[0].shape[:2]; out_m = [None] * len(frames); done = [0]
        with torch.inference_mode():
            st = pred.init_state(video_path=td, offload_video_to_cpu=True)
            pred.add_new_points_or_box(st, frame_idx=init_j, obj_id=1, points=np.float32([[px * w, py * h]]), labels=np.int32([1]))
            for rev in (False, True):
                if rev and init_j == 0: break
                for idx, ids, lg in pred.propagate_in_video(st, start_frame_idx=init_j, reverse=rev):
                    out_m[idx] = ((lg[0, 0] > 0).cpu().numpy().astype(np.uint8) * 255)
                    done[0] += 1; prog(min(0.7, 0.7 * done[0] / float(len(frames))))
        return out_m
    finally:
        shutil.rmtree(td, ignore_errors=True)

def plane_finish(cfg, res, fps, W, H, k, box_px):
    idx = sorted(res)
    Hs = [np.array(res[i][0], dtype=np.float64).reshape(3, 3) for i in idx]
    # المنظور بس لما اللقطة فعلاً فيها ميلان/لفّة كاميرا. لو الحركة إزاحة/دوران/تكبير بس (شي بيمشي، كاميرا بتلحق)،
    # المنظور بيكون رجفة بالأرقام وبيشوّه العنصر — فمنستبدله بحركة «مسطّحة» (إزاحة + دوران + تكبير).
    q0 = np.float32([[box_px[0], box_px[1]], [box_px[0] + box_px[2], box_px[1]], [box_px[0] + box_px[2], box_px[1] + box_px[3]], [box_px[0], box_px[1] + box_px[3]]]) / k
    size = max(10.0, math.hypot(box_px[2], box_px[3]) / k)
    sims, R = [], []
    for Hm in Hs:
        q = cv2.perspectiveTransform(q0.reshape(-1, 1, 2), Hm).reshape(-1, 2)
        A, _ = cv2.estimateAffinePartial2D(q0, q)
        if A is None: A = np.float64([[1, 0, 0], [0, 1, 0]])
        qs = (A[:, :2] @ q0.T).T + A[:, 2]
        sims.append(qs); R.append((q - qs).reshape(-1))
    R = np.array(R, dtype=np.float64)
    sg = 6.0; rr = int(3 * sg); kern = np.exp(-np.arange(-rr, rr + 1) ** 2 / (2 * sg * sg)); Rs = np.zeros_like(R)
    for i in range(len(R)):
        lo, hi = max(0, i - rr), min(len(R), i + rr + 1); wk = kern[lo - i + rr:hi - i + rr]
        Rs[i] = (R[lo:hi] * wk[:, None]).sum(0) / wk.sum()
    dv = float(np.percentile(np.abs(Rs).max(1), 90)) / size if len(R) else 0.0
    jt = float(np.percentile(np.abs(R - Rs).max(1), 90)) / size if len(R) else 0.0
    # منظور حقيقي = ميلان كبير وثابت (مش رجفة)
    # والشي لازم يكون كبير كفاية (شي صغير = نقاط قليلة = منظور مش موثوق)
    big = math.hypot(box_px[2], box_px[3]) >= float(cfg.get("perspMinSize", 140))
    persp = big and dv > float(cfg.get("perspMin", 0.045)) and dv > 5 * jt
    Hs = []
    for qs, rs in zip(sims, Rs):
        qf = qs + (rs.reshape(-1, 2) if persp else 0)
        Hs.append(cv2.getPerspectiveTransform(q0.astype(np.float32), qf.astype(np.float32)).astype(np.float64))
    # تنعيم الرجفة الصغيرة بالمنظور (الحركة الكبيرة بتنعّم بالنافذة)
    frames = [{"t": i / fps, "H": [round(float(v), 8) for v in (Hm / Hm[2, 2]).reshape(-1)], "st": res[i][1]} for i, Hm in zip(idx, Hs)]
    progress(1.0)
    json.dump({"ok": True, "fps": fps, "w": W, "h": H, "persp": persp, "dev": round(dv, 4), "jit": round(jt, 4), "sam2": cfg.get("_sam2used"), "frames": frames}, open(cfg["out"], "w", encoding="utf-8"))
    out({"ok": True, "out": cfg["out"], "count": len(frames), "persp": persp, "dev": round(dv, 4), "lost": sum(1 for f in frames if f["st"] == "lost")})

def plane_sam2(cfg, cap, fps, f0, f1, fi, W, H, k, box_px, click):
    def small(fr):
        return cv2.resize(fr, (int(round(W * k)), int(round(H * k))), interpolation=cv2.INTER_AREA) if k < 1 else fr
    seek(cap, f0); cols = []
    for idx in range(f0, f1 + 1):
        ok, fr = cap.read()
        if not ok: break
        cols.append(small(fr))
    if not cols: raise RuntimeError("تعذّر قراءة الفيديو")
    fi = min(fi, f0 + len(cols) - 1); j0 = fi - f0
    progress(0.02, "SAM 2")
    ms = sam2_masks(cols, j0, float(click[0]), float(click[1]), progress)
    gs = [cv2.cvtColor(c, cv2.COLOR_BGR2GRAY) for c in cols]
    m0 = ms[j0]
    if m0 is None or not m0.any(): raise RuntimeError("SAM 2 ما لقى الشي بفريم البداية")
    K = np.diag([k, k, 1.0]); Ki = np.diag([1.0 / k, 1.0 / k, 1.0])
    def full(Hm):
        F = Ki @ Hm @ K
        return [round(float(v), 8) for v in (F / F[2, 2]).reshape(-1)]
    res = {fi: (full(np.eye(3)), "init")}
    n = len(gs); done = [0]
    def tick():
        done[0] += 1
        if done[0] % 5 == 0: progress(0.7 + 0.29 * done[0] / float(n))
    area0 = float((m0 > 0).sum())
    used = [0]
    def mk(j, Hm):
        # قناع SAM 2 بس لما يكون منطقي (موجود، وحجمه قريب من المتوقع حسب التتبع) — غير هيك منكمّل بالطريقة العادية
        m = ms[j]
        if m is None or not m.any(): return None
        exp = area0 * abs(np.linalg.det(Hm[:2, :2] / Hm[2, 2]))
        r = float((m > 0).sum()) / max(1.0, exp)
        return m if 0.6 < r < 1.6 else None
    for direction in (1, -1):
        tr = PlaneTracker(gs[j0], box_px, m0); j = j0
        while 0 <= j + direction < n:
            a, b = j, j + direction
            ma, mb = mk(a, tr.H), mk(b, tr.H)
            if mb is not None: used[0] += 1
            st = tr.step(gs[a], gs[b], ma, mb)
            res[f0 + b] = (full(tr.H), st); j = b; tick()
    cfg["_sam2used"] = round(used[0] / float(max(1, n - 1)), 3)
    plane_finish(cfg, res, fps, W, H, k, box_px)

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
    mask = load_mask(cfg, W, H, k)
    click = cfg.get("click")
    # SAM 2 تجريبي (مش مفعّل بالنافذة): ممتاز للأشياء اللي بتتحرك لحالها، بس على الأسطح البعيدة بيمسك جزء صغير وبيخرب المنظور
    if cfg.get("sam2") and click and sam2_ready():
        return plane_sam2(cfg, cap, fps, f0, f1, fi, W, H, k, box_px, click)
    tr = PlaneTracker(gI, box_px, mask)
    if tr.ref_pts is None or len(tr.ref_pts) < 12: raise RuntimeError("المربع ما فيه تفاصيل كفاية للتتبع — ارسمه على جزء فيه شبابيك/حواف/تفاصيل")
    gp = gI
    for idx in range(fi + 1, f1 + 1):
        ok, fr = cap.read()
        if not ok: break
        g = gray(fr); st = tr.step(gp, g); res[idx] = (full(tr.H), st); gp = g; tick()
    tr = PlaneTracker(gI, box_px, mask); gp = gI; b = fi - 1
    while b >= f0:
        a = max(f0, b - 59); seek(cap, a); chunk = []
        for idx in range(a, b + 1):
            ok, fr = cap.read()
            if not ok: break
            chunk.append(gray(fr))
        for j in range(len(chunk) - 1, -1, -1):
            st = tr.step(gp, chunk[j]); res[a + j] = (full(tr.H), st); gp = chunk[j]; tick()
        b = a - 1
    plane_finish(cfg, res, fps, W, H, k, box_px)

# ================================================================ تحديد الشي بكبسة (MobileSAM)
# نموذج MobileSAM (Apache-2.0) من Qualcomm AI Hub، بينزل مرة وحدة (~40 ميغا) وبيشتغل على OpenCV DNN بدون إنترنت.
SAM_URL = "https://qaihub-public-assets.s3.us-west-2.amazonaws.com/qai-hub-models/models/mobilesam/releases/v0.68.0/mobilesam-onnx-float.zip"
SAM_DIR = os.path.join(os.path.expanduser("~"), ".subtitlebuilder", "models", "mobilesam")
SAM_FILES = {"encoder_onnx/encoder.onnx": 1157661, "encoder_onnx/encoder.data": 27768304,
             "decoder_onnx/decoder.onnx": 2289752, "decoder_onnx/decoder.data": 24612864}

def sam_ready():
    return all(os.path.isfile(os.path.join(SAM_DIR, f)) and os.path.getsize(os.path.join(SAM_DIR, f)) == n for f, n in SAM_FILES.items())

def cmd_samget():
    if sam_ready():
        out({"ok": True, "dir": SAM_DIR}); return
    import urllib.request, zipfile, tempfile, shutil
    tmp = tempfile.mkdtemp(prefix="sbsam_")
    try:
        zp = os.path.join(tmp, "m.zip")
        r = urllib.request.urlopen(SAM_URL, timeout=60)
        total = int(r.headers.get("Content-Length") or 0); got = 0
        with open(zp, "wb") as f:
            while True:
                b = r.read(1 << 20)
                if not b: break
                f.write(b); got += len(b)
                if total: progress(0.95 * got / total)
        z = zipfile.ZipFile(zp)
        for name in z.namelist():
            rel = name.split("/", 1)[1] if "/" in name else name
            if rel not in SAM_FILES: continue
            dst = os.path.join(SAM_DIR, rel)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            with z.open(name) as a, open(dst + ".part", "wb") as b2: shutil.copyfileobj(a, b2)
            os.replace(dst + ".part", dst)
        if not sam_ready(): raise RuntimeError("ملفات النموذج ناقصة بعد التنزيل")
        progress(1.0)
        out({"ok": True, "dir": SAM_DIR})
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

def sam_mask(img, px, py):
    """قناع الشي اللي تحت النقطة (px,py بكسلات الصورة)"""
    enc = cv2.dnn.readNetFromONNX(os.path.join(SAM_DIR, "encoder_onnx", "encoder.onnx"))
    dec = cv2.dnn.readNetFromONNX(os.path.join(SAM_DIR, "decoder_onnx", "decoder.onnx"))
    H, W = img.shape[:2]; s = 1024.0 / max(W, H); nw, nh = int(round(W * s)), int(round(H * s))
    pad = np.zeros((1024, 1024, 3), np.float32)
    pad[:nh, :nw] = cv2.cvtColor(cv2.resize(img, (nw, nh), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB) / 255.0
    enc.setInput(pad.transpose(2, 0, 1)[None].copy()); emb = enc.forward()
    dec.setInput(emb, "image_embeddings")
    dec.setInput(np.float32([[[px * s, py * s]]]), "point_coords")
    dec.setInput(np.float32([[1]]), "point_labels")
    m, sc = dec.forward(["masks", "scores"])
    m = cv2.resize(m[0, 0], (1024, 1024), interpolation=cv2.INTER_LINEAR)[:nh, :nw]
    m = (cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR) > 0).astype(np.uint8)
    # القطعة اللي فيها النقطة بس (أو الأقرب لها)
    n, lab, st, cen = cv2.connectedComponentsWithStats(m, 8)
    if n > 2:
        li = lab[min(H - 1, int(py)), min(W - 1, int(px))]
        if li == 0:
            d = [((cen[i][0] - px) ** 2 + (cen[i][1] - py) ** 2) if st[i][4] > 30 else 1e18 for i in range(1, n)]
            li = 1 + int(np.argmin(d))
        m = (lab == li).astype(np.uint8)
    return m, float(np.array(sc).reshape(-1)[0])

def cmd_sam2get():
    if sam2_ready():
        out({"ok": True}); return
    import subprocess, urllib.request
    try:
        import torch, sam2  # noqa
    except Exception:
        progress(0.02, "PyTorch")
        env = dict(os.environ, SAM2_BUILD_CUDA="0")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "--upgrade", "torch", "torchvision"], env=env)
        progress(0.5, "SAM 2")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "git+https://github.com/facebookresearch/sam2.git"], env=env)
    if not (os.path.isfile(SAM2_CKPT) and os.path.getsize(SAM2_CKPT) == SAM2_SIZE):
        os.makedirs(os.path.dirname(SAM2_CKPT), exist_ok=True)
        r = urllib.request.urlopen(SAM2_URL, timeout=60); got = 0
        with open(SAM2_CKPT + ".part", "wb") as f:
            while True:
                b = r.read(1 << 20)
                if not b: break
                f.write(b); got += len(b); progress(0.7 + 0.29 * got / float(SAM2_SIZE))
        os.replace(SAM2_CKPT + ".part", SAM2_CKPT)
    if not sam2_ready(): raise RuntimeError("تثبيت SAM 2 ما كمل")
    progress(1.0); out({"ok": True})

def cmd_segment(path, sec, nx, ny, dst):
    if not sam_ready():
        out({"ok": False, "need": "model", "error": "نموذج تحديد العناصر مش منزّل"}); return
    cap = open_video(path); info = video_info(cap)
    seek(cap, int(round(float(sec) * info["fps"])))
    ok, fr = cap.read()
    if not ok: raise RuntimeError("تعذّر قراءة الفريم")
    H, W = fr.shape[:2]
    m, sc = sam_mask(fr, float(nx) * W, float(ny) * H)
    ys, xs = np.nonzero(m)
    if len(xs) < 20: raise RuntimeError("ما قدرت أحدد شي هون — جرّب تكبس بنص الشي")
    imwrite_safe(dst, m * 255)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    c = max(cs, key=cv2.contourArea)
    c = cv2.approxPolyDP(c, max(1.0, 0.003 * cv2.arcLength(c, True)), True).reshape(-1, 2)
    out({"ok": True, "mask": dst, "score": round(sc, 3), "w": W, "h": H,
         "box": [x0 / float(W), y0 / float(H), (x1 - x0) / float(W), (y1 - y0) / float(H)],
         "poly": [[round(float(p[0]) / W, 5), round(float(p[1]) / H, 5)] for p in c[:400]]})

def load_mask(cfg, W, H, k):
    """قناع الشي (لو المستخدم حدده بكبسة) بحجم التحليل"""
    p = cfg.get("mask")
    if not p or not os.path.isfile(p): return None
    m = cv2.imread(p, cv2.IMREAD_GRAYSCALE)
    if m is None: return None
    m = cv2.resize(m, (int(round(W * k)), int(round(H * k))), interpolation=cv2.INTER_NEAREST)
    return (m > 127).astype(np.uint8) * 255

def cmd_follow(cfg_path):
    import tempfile, shutil
    cfg = json.load(open(cfg_path, "r", encoding="utf-8"))
    cap = open_video(cfg["video"])
    info = video_info(cap)
    fps = info["fps"]
    last = info["frames"] - 1 if info["frames"] else 10 ** 9
    f0 = max(0, int(math.floor(float(cfg["t0"]) * fps)))
    f1 = min(last, int(math.ceil(float(cfg["t1"]) * fps)))
    fi = min(max(int(round(float(cfg["tInit"]) * fps)), f0), f1)
    W, H = info["w"], info["h"]
    k = min(1.0, float(cfg.get("analysis", 960)) / max(W, H))
    sw, sh = int(round(W * k)), int(round(H * k))
    bx, by, bw, bh = cfg["box"]
    box_px = (bx * sw, by * sh, bw * sw, bh * sh)
    use_sam = bool(cfg.get("sam2", True)) and sam2_ready()
    # مجلدات قديمة ضلّت من مرات انلغت فيها العملية (ويندوز بيقتلها بدون ما يوصل لـ finally)
    try:
        import time as _t, glob as _g
        for old in _g.glob(os.path.join(tempfile.gettempdir(), "sbfollow_*")):
            if _t.time() - os.path.getmtime(old) > 3600: shutil.rmtree(old, ignore_errors=True)
    except Exception: pass
    td = tempfile.mkdtemp(prefix="sbfollow_")
    try:
        # فك الفيديو مرة وحدة لصور (SAM 2 بيحتاجهم، والتتبع بيقرأ منهم بالاتجاهين بدون ما نرجع نفك)
        seek(cap, f0); n = 0
        for idx in range(f0, f1 + 1):
            ok, fr = cap.read()
            if not ok: break
            if k < 1: fr = cv2.resize(fr, (sw, sh), interpolation=cv2.INTER_AREA)
            cv2.imwrite(os.path.join(td, "%05d.jpg" % n), fr, [cv2.IMWRITE_JPEG_QUALITY, 92]); n += 1
            if n % 10 == 0: progress(0.15 * n / float(max(1, f1 - f0 + 1)), "decode")
        if not n: raise RuntimeError("تعذّر قراءة الفيديو")
        j0 = min(fi - f0, n - 1)
        def g(j): return cv2.imread(os.path.join(td, "%05d.jpg" % j), cv2.IMREAD_GRAYSCALE)
        res = {}
        Ki = np.diag([1.0 / k, 1.0 / k, 1.0]); K = np.diag([k, k, 1.0])
        def full(Hm):
            F = Ki @ Hm @ K
            return F / F[2, 2]
        res[j0] = (np.eye(3), "init")
        total = 2.0 * n; done = [0]; base = 0.15
        def tick(span):
            done[0] += 1
            if done[0] % 5 == 0: progress(min(0.99, base + span * done[0] / total))
        gI = g(j0)
        sam_used = [0]
        if use_sam:
            import torch
            from sam2.build_sam import build_sam2_video_predictor
            os.environ.setdefault("PYTORCH_ENABLE_MPS_FALLBACK", "1")
            dev = "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")
            pred = build_sam2_video_predictor("configs/sam2.1/sam2.1_hiera_t.yaml", SAM2_CKPT, device=torch.device(dev),
                                              hydra_overrides_extra=["++model.image_size=512"])
            m0 = None
            with torch.inference_mode():
                stt = pred.init_state(video_path=td, offload_video_to_cpu=True)
                bxx = np.float32([box_px[0], box_px[1], box_px[0] + box_px[2], box_px[1] + box_px[3]])
                cxy = np.float32([[box_px[0] + box_px[2] / 2.0, box_px[1] + box_px[3] / 2.0]])
                _, _, lg0 = pred.add_new_points_or_box(stt, frame_idx=j0, obj_id=1, box=bxx)
                m0 = ((lg0[0, 0] > 0).cpu().numpy().astype(np.uint8) * 255)
                if not m0.any(): raise RuntimeError("SAM 2 ما لقى الشي جوّا المربع — ارسم المربع على الشي نفسه")
                area0 = float((m0 > 0).sum())
                def mstat(m):
                    ys, xs = np.nonzero(m)
                    return (float(xs.mean()), float(ys.mean()), float(len(xs))) if len(xs) else None
                ms0 = mstat(m0)
                cA = np.float64([box_px[0] + box_px[2] / 2.0, box_px[1] + box_px[3] / 2.0])
                for rev in (False, True):
                    if rev and j0 == 0: break
                    tr = FollowTracker(gI, box_px, m0); prev_m, prev_g = m0, gI
                    # إزاحة مركز التتبع عن مركز القناع (بنسبة الحجم) — منحدّثها لما الاتنين واضحين، ومنرجع نثبّت عليها بعد ما يختفي الشي
                    off = cA - np.float64(ms0[:2]); hidden = 0
                    for idx, ids, lg in pred.propagate_in_video(stt, start_frame_idx=j0, reverse=rev):
                        if idx == j0: continue
                        m = ((lg[0, 0] > 0).cpu().numpy().astype(np.uint8) * 255)
                        gb = g(idx); mst = mstat(m) if m.any() else None
                        sc_now = math.sqrt(abs(np.linalg.det(tr.H[:2, :2] / tr.H[2, 2])))
                        exp = area0 * sc_now * sc_now
                        r = mst[2] / max(1.0, exp) if mst else 0.0
                        if mst is None or r < 0.12:
                            # الشي مخفي كلياً (شي قدّامه أو طلع من الكادر): ما منلحق اللي قدّامه — بتنقدّر هالفريمات من اللي حواليها
                            res[idx] = (tr.H.copy(), "lost"); hidden += 1; tick(0.84)
                            if os.environ.get("SB_DBG"): sys.stderr.write("DBG %d rev=%d r=%.2f sc=%.2f st=HIDDEN\n" % (idx, rev, r, sc_now))
                            continue
                        good_m = 0.5 < r < 1.8
                        mb = m if good_m else None
                        if good_m: sam_used[0] += 1
                        if hidden:
                            # رجع بعد ما اختفى: منكمّل من آخر فريم كان فيه، ومنثبّت المركز على القناع (بالإزاحة المحفوظة)
                            tr.cur_pts = None
                            st = tr.step(prev_g, gb, None, mb)
                            cc = cv2.perspectiveTransform(cA.reshape(1, 1, 2), tr.H).reshape(2)
                            d = (np.float64(mst[:2]) + off * sc_now) - cc
                            tr.H = np.array([[1, 0, d[0]], [0, 1, d[1]], [0, 0, 1]], dtype=np.float64) @ tr.H
                            tr.cur_pts = None
                            st = "mask"; hidden = 0
                        else:
                            st = tr.step(prev_g, gb, prev_m, mb)
                            if mb is None and st == "ok": st = "occl"  # جزء منه مغطّى — منكمّل بالحركة
                        if good_m and st in ("ok", "reacq"):
                            cc = cv2.perspectiveTransform(cA.reshape(1, 1, 2), tr.H).reshape(2)
                            off = 0.85 * off + 0.15 * ((cc - np.float64(mst[:2])) / max(1e-6, sc_now))
                        res[idx] = (tr.H.copy(), st)
                        if os.environ.get("SB_DBG"): sys.stderr.write("DBG %d rev=%d r=%.2f sc=%.2f st=%s\n" % (idx, rev, r, sc_now, st))
                        prev_m, prev_g = mb, gb
                        tick(0.84)
        else:
            if FollowTracker(gI, box_px).ref_pts is None: raise RuntimeError("المربع ما فيه تفاصيل كفاية للتتبع — كبّره شوي على الشي")
            for d in (1, -1):
                tr = FollowTracker(gI, box_px); j = j0; gp = gI
                while 0 <= j + d < n:
                    j += d; gb = g(j); st = tr.step(gp, gb); res[j] = (tr.H.copy(), st); gp = gb; tick(0.84)
        # من كل حركة: مركز الشي وحجمه (تشابه: إزاحة + تكبير؛ بدون منظور ولا ميلان)
        q0 = np.float32([[box_px[0], box_px[1]], [box_px[0] + box_px[2], box_px[1]], [box_px[0] + box_px[2], box_px[1] + box_px[3]], [box_px[0], box_px[1] + box_px[3]]])
        c0 = q0.mean(0)
        frames = []
        for j in sorted(res):
            Hm, st = res[j]
            q = cv2.perspectiveTransform(q0.reshape(-1, 1, 2), Hm).reshape(-1, 2)
            A, _ = cv2.estimateAffinePartial2D(q0, q)
            if A is None: A = np.float64([[1, 0, 0], [0, 1, 0]]); st = "lost"
            sc = math.sqrt(abs(np.linalg.det(A[:, :2])))
            c = A[:, :2] @ c0 + A[:, 2]
            if not (0.2 < sc < 5): st = "lost"
            frames.append({"t": (f0 + j) / fps, "x": round(float(c[0]) / k, 3), "y": round(float(c[1]) / k, 3), "s": round(float(sc), 5), "st": st})
        progress(1.0)
        json.dump({"ok": True, "fps": fps, "w": W, "h": H, "follow": True, "sam2": use_sam, "samUsed": round(sam_used[0] / float(max(1, n - 1)), 3), "frames": frames}, open(cfg["out"], "w", encoding="utf-8"))
        out({"ok": True, "out": cfg["out"], "count": len(frames), "sam2": use_sam, "lost": sum(1 for f in frames if f["st"] == "lost"), "occl": sum(1 for f in frames if f["st"] == "occl")})
    finally:
        shutil.rmtree(td, ignore_errors=True)

# ================================================================ وين الفيديو على الشاشة: مطابقة فريم الفيديو مع فريم السيكونس
# (بتشتغل مهما كان عليه Scale/Position/Adjustment Layer/Crop) → نفس صيغة ptView: إحداثيات حواف الشاشة بنسبة من الفيديو
def cmd_register(media_img, seq_img):
    a = cv2.imread(media_img, cv2.IMREAD_GRAYSCALE); b = cv2.imread(seq_img, cv2.IMREAD_GRAYSCALE)
    if a is None or b is None: raise RuntimeError("تعذّر قراءة الصور")
    ha, wa = a.shape; hb, wb = b.shape
    ka = 960.0 / max(ha, wa); kb = 960.0 / max(hb, wb)
    a2 = cv2.resize(a, None, fx=ka, fy=ka, interpolation=cv2.INTER_AREA) if ka < 1 else a; ka = min(ka, 1.0)
    b2 = cv2.resize(b, None, fx=kb, fy=kb, interpolation=cv2.INTER_AREA) if kb < 1 else b; kb = min(kb, 1.0)
    det = cv2.SIFT_create(4000)
    pa, da = det.detectAndCompute(a2, None); pb, db = det.detectAndCompute(b2, None)
    if da is None or db is None or len(pa) < 10 or len(pb) < 10: raise RuntimeError("تفاصيل قليلة")
    mt = cv2.BFMatcher(cv2.NORM_L2).knnMatch(da, db, k=2)
    good = [m for m, n in (x for x in mt if len(x) == 2) if m.distance < 0.72 * n.distance]
    if len(good) < 15: raise RuntimeError("ما تطابقت الصورتين")
    A = np.float32([pa[m.queryIdx].pt for m in good]) / ka; B = np.float32([pb[m.trainIdx].pt for m in good]) / kb
    M, inl = cv2.estimateAffinePartial2D(A, B, method=cv2.RANSAC, ransacReprojThreshold=4.0, maxIters=5000, confidence=0.999)
    if M is None or int(inl.sum()) < 15: raise RuntimeError("ما تطابقت الصورتين")
    sc = math.hypot(M[0, 0], M[1, 0]); rot = math.degrees(math.atan2(M[1, 0], M[0, 0]))
    if abs(rot) > 3 or sc <= 0: raise RuntimeError("الفيديو مدوّر")
    tx, ty = float(M[0, 2]), float(M[1, 2])
    # حافة الشاشة (0 و wb) بإحداثيات الفيديو، بنسبة من عرضه/طوله
    v = [(-tx / sc) / wa, (-ty / sc) / ha, ((wb - tx) / sc) / wa, ((hb - ty) / sc) / ha]
    out({"ok": True, "view": [round(x, 5) for x in v], "inliers": int(inl.sum()), "scale": round(sc, 4)})


# ===================== «نقاش الساعة»: قص على اللقطات + الضيف اللي بيحكي بنص الشاشة =====================
_FD = None
def _face_dets():
    global _FD
    if _FD is None:
        d = cv2.data.haarcascades
        _FD = (cv2.CascadeClassifier(os.path.join(d, "haarcascade_frontalface_alt2.xml")),
               cv2.CascadeClassifier(os.path.join(d, "haarcascade_profileface.xml")))
    return _FD

def _iou(a, b):
    x0, y0 = max(a[0], b[0]), max(a[1], b[1]); x1, y1 = min(a[0] + a[2], b[0] + b[2]), min(a[1] + a[3], b[1] + b[3])
    i = max(0, x1 - x0) * max(0, y1 - y0)
    return i / float(a[2] * a[3] + b[2] * b[3] - i + 1e-6)

def detect_faces(gray):
    """وجوه من الأمام والجنب (الضيف غالباً مايل) — بترجع مربعات [x,y,w,h] بالبكسل."""
    H = gray.shape[0]; fr, pr = _face_dets(); mn = (int(H * .09), int(H * .09))
    eq = cv2.equalizeHist(gray); boxes = []
    for b in fr.detectMultiScale(eq, 1.1, 5, minSize=mn): boxes.append(list(map(int, b)))
    for b in pr.detectMultiScale(eq, 1.1, 6, minSize=mn): boxes.append(list(map(int, b)))
    W = gray.shape[1]
    for b in pr.detectMultiScale(cv2.flip(eq, 1), 1.1, 6, minSize=mn): boxes.append([W - int(b[0]) - int(b[2]), int(b[1]), int(b[2]), int(b[3])])
    out = []
    for b in sorted(boxes, key=lambda z: -z[2]):
        if all(_iou(b, o) < .3 for o in out): out.append(b)
    return out

def _roi(g, b, fx0, fx1, fy0, fy1):
    x, y, w, h = b; H, W = g.shape
    a0, a1 = max(0, int(x + fx0 * w)), min(W, int(x + fx1 * w)); c0, c1 = max(0, int(y + fy0 * h)), min(H, int(y + fy1 * h))
    if a1 - a0 < 4 or c1 - c0 < 4: return None
    return cv2.resize(g[c0:c1, a0:a1], (24, 16), interpolation=cv2.INTER_AREA).astype(np.float32)

def shot_speaker(cap, f0, f1, fps, AW=640):
    """بيمرق على اللقطة (٥ فريم بالثانية): بيلاقي الوجوه وبيتبعها، وبيقيس حركة التم لكل وجه.
    اللي تمه بيتحرك أكتر = اللي بيحكي. بيرجع [(t, x, y, w)] لمركز وجه اللي بيحكي (نسبة من الفيديو) أو None."""
    step = max(1, int(round(fps / 5.0)))
    tracks = []  # كل وحدة: {"pts": {i: box}, "act": {i: v}}
    prev = None; samples = []
    i = 0
    for f in range(f0, f1 + 1, step):
        seek(cap, f); ok, fr = cap.read()
        if not ok: break
        small, k = resize_max(fr, AW); g = gray_of(small)
        Hs, Ws = g.shape
        dets = detect_faces(g); samples.append((f, Ws, Hs))
        for b in dets:
            cx, cy = b[0] + b[2] / 2.0, b[1] + b[3] / 2.0; best = None; bd = 1e9
            for tr in tracks:
                lb = tr["last"]
                d = math.hypot(lb[0] + lb[2] / 2.0 - cx, lb[1] + lb[3] / 2.0 - cy)
                if d < .7 * max(lb[2], b[2]) and d < bd and tr["li"] < i: bd, best = d, tr
            if best is None:
                best = {"pts": {}, "act": {}, "last": b, "li": -1, "hist": None}; tracks.append(best)
            if best["hist"] is None:
                x, y, w, h = b; roi = small[max(0, y):min(Hs, y + int(h * 2.2)), max(0, x - w // 3):min(Ws, x + w + w // 3)]
                if roi.size:
                    hh = cv2.calcHist([cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)], [0, 1], None, [16, 16], [0, 180, 0, 256]); cv2.normalize(hh, hh); best["hist"] = hh
            # حركة التم ناقص حركة الراس كله (عشان لما يهز راسه ما تنحسب حكي)
            if prev is not None and best["li"] == i - 1:
                pb = best["last"]
                m0, m1 = _roi(prev, pb, .2, .8, .6, 1.0), _roi(g, b, .2, .8, .6, 1.0)
                u0, u1 = _roi(prev, pb, .15, .85, .1, .45), _roi(g, b, .15, .85, .1, .45)
                if m0 is not None and m1 is not None and u0 is not None and u1 is not None:
                    dm = float(np.mean(np.abs(m1 - m0))); du = float(np.mean(np.abs(u1 - u0)))
                    best["act"][i] = max(0.0, dm - .8 * du)
            best["pts"][i] = b; best["last"] = b; best["li"] = i
            if len(best.setdefault("crops", [])) < 12 and i % 2 == 0:
                x, y, w, h = b; fc = g[max(0, y):y + h, max(0, x):x + w]
                if fc.size: best["crops"].append(cv2.equalizeHist(cv2.resize(fc, (72, 72), interpolation=cv2.INTER_AREA)))
        prev = g; i += 1
    n = len(samples)
    if not n: return [], []
    # وجوه ثابتة (مش لمحة غلط): لازم تبيّن بـ ٣٠٪ من اللقطة على الأقل
    tracks = [t for t in tracks if len(t["pts"]) >= max(2, .3 * n)]
    if not tracks: return [], []
    # وجه أصغر بكتير من الوجه الأساسي = خلفية/شاشة بالاستوديو، مش حدا بيحكي
    for t in tracks: t["size"] = float(np.median([b[2] for b in t["pts"].values()]))
    big = max(t["size"] for t in tracks)
    tracks = [t for t in tracks if t["size"] >= .6 * big]
    # تعبئة الفجوات + نشاط ناعم (ثانية)
    for t in tracks:
        ks = sorted(t["pts"]); full = {}
        for j in range(n):
            nb = min(ks, key=lambda q: abs(q - j)); full[j] = t["pts"][nb]
        t["full"] = full
        a = [t["act"].get(j, 0.0) for j in range(n)]
        t["sm"] = [float(np.mean(a[max(0, j - 3):j + 4])) for j in range(n)]
    cur = max(tracks, key=lambda t: sum(t["sm"]) + 2 * len(t["pts"]))
    pick = []; hold = 0
    for j in range(n):
        cand = max(tracks, key=lambda t: t["sm"][j] if j in t["pts"] or len(tracks) == 1 else -1)
        if cand is not cur and cand["sm"][j] > 1.6 * cur["sm"][j] + .4:
            hold += 1
            if hold >= 4: cur = cand; hold = 0   # لازم يضل بيحكي ~٠.٨ ث قبل ما ننقل عليه
        else: hold = 0
        pick.append(cur)
    keys = []
    for j, (f, Ws, Hs) in enumerate(samples):
        b = pick[j]["full"][j]
        keys.append([(f - f0) / fps, (b[0] + b[2] / 2.0) / Ws, (b[1] + b[3] * .42) / Hs, b[2] / float(Ws), tracks.index(pick[j])])
    return keys, tracks

def smooth_x(keys, view):
    """حركة كاميرا هادية: فلتر وسيط + تنعيم، ومنطقة ميتة — إذا الوجه بالكاد بيتحرك، الكادر ثابت."""
    if not keys: return [], True
    xs = np.array([k[1] for k in keys], dtype=np.float64)
    if len(xs) >= 5: xs = np.array([float(np.median(xs[max(0, j - 2):j + 3])) for j in range(len(xs))])
    out = xs.copy(); a = .35
    for j in range(1, len(xs)): out[j] = out[j - 1] + a * (xs[j] - out[j - 1])
    for j in range(len(xs) - 2, -1, -1): out[j] = out[j + 1] + a * (out[j] - out[j + 1])
    lo, hi = view / 2.0, 1 - view / 2.0
    out = np.clip(out, lo, hi)
    static = float(out.max() - out.min()) < .12 * view
    return [[keys[j][0], float(out[j])] for j in range(len(keys))], static

# ---------- «نقاش الساعة» بمحرك الوجه (نفس محرك «شبكات»: YuNet + SFace) ----------
FACE_MODELS = (("det", "face_detection_yunet_2023mar.onnx", "face_detection_yunet", "8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4"),
               ("rec", "face_recognition_sface_2021dec_int8.onnx", "face_recognition_sface", "2b0e941e6f16cc048c20aee0c8e31f569118f65d702914540f7bfdc14048d78a"))

def _sha256(p):
    import hashlib
    h = hashlib.sha256()
    try:
        with open(p, "rb") as f:
            for c in iter(lambda: f.read(1 << 20), b""): h.update(c)
    except Exception: return ""
    return h.hexdigest()

def _fetch(url, dst):
    """تنزيل ملف: urllib أول، وإذا فشل (شهادات بايثون على الماك) curl."""
    try:
        import urllib.request
        rq = urllib.request.Request(url, headers={"User-Agent": "SubtitleBuilder"})
        with urllib.request.urlopen(rq, timeout=60) as r, open(dst, "wb") as f:
            while True:
                c = r.read(1 << 16)
                if not c: break
                f.write(c)
        return True
    except Exception: pass
    try:
        import subprocess
        return subprocess.call(["curl", "-fsSL", "--max-time", "120", "-o", dst, url]) == 0
    except Exception: return False

def face_models(cfg):
    """مسارات نماذج الوجه: من الإعدادات، وإلا من نفس مجلد «شبكات» (~/.subtitlebuilder/models/face)، وإذا ناقصة منزّلها مرة وحدة (مع فحص البصمة)."""
    fm = dict(cfg.get("faceModels") or {})
    if fm.get("det") and os.path.isfile(fm["det"]): return fm
    d = os.path.join(os.path.expanduser("~"), ".subtitlebuilder", "models", "face")
    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "bin")
    fm = {}
    for key, name, zoo, sha in FACE_MODELS:
        dst = os.path.join(d, name)
        if os.path.isfile(dst) and _sha256(dst) == sha: fm[key] = dst; continue
        loc = os.path.join(here, name)   # لو النموذج جاي مع الأداة نفسها
        if os.path.isfile(loc) and _sha256(loc) == sha: fm[key] = loc; continue
        try: os.makedirs(d, exist_ok=True)
        except Exception: pass
        progress(0.0, "جارٍ تنزيل نموذج الوجه (مرة واحدة)")
        tmp = dst + ".part"
        for u in ("https://raw.githubusercontent.com/Motazwael/subtitlebuilder-updates/main/bin/" + name,
                  "https://media.githubusercontent.com/media/opencv/opencv_zoo/main/models/%s/%s" % (zoo, name)):
            if _fetch(u, tmp) and _sha256(tmp) == sha:
                try: os.replace(tmp, dst); fm[key] = dst
                except Exception: pass
                break
        try: os.path.exists(tmp) and os.remove(tmp)
        except Exception: pass
        if key == "det" and key not in fm: return {}
    return fm

def _talk(gp, g, b):
    """قدّيش التم اتحرّك بين فريمين، بعد ما نلغي حركة الراس كلها: منلاقي إزاحة الوجه (العيون والأنف) بدقة
    أقل من بكسل (phaseCorrelate)، منزيح الفريم القديم، ومنقيس الفرق بمنطقة التم ناقص الفرق بمنطقة العيون."""
    x, y, w, h = b
    if w < 8: return None
    k = 64.0 / w
    H, W = g.shape[:2]
    a0, c0 = int(max(0, x - .25 * w)), int(max(0, y - .15 * h)); a1, c1 = int(min(W, x + 1.25 * w)), int(min(H, y + 1.25 * h))
    if a1 - a0 < 8 or c1 - c0 < 8: return None
    sz = (max(8, int((a1 - a0) * k)), max(8, int((c1 - c0) * k)))
    A = cv2.resize(gp[c0:c1, a0:a1], sz, interpolation=cv2.INTER_AREA).astype(np.float32)
    B = cv2.resize(g[c0:c1, a0:a1], sz, interpolation=cv2.INTER_AREA).astype(np.float32)
    def zone(fx0, fy0, fx1, fy1):
        return (max(0, int((x + fx0 * w - a0) * k)), max(0, int((y + fy0 * h - c0) * k)),
                min(sz[0], int((x + fx1 * w - a0) * k)), min(sz[1], int((y + fy1 * h - c0) * k)))
    u0, v0, u1, v1 = zone(.08, .12, .92, .6)   # جوّا الوجه بس (الخلفية الثابتة بتلخبط الإزاحة)
    if u1 - u0 < 8 or v1 - v0 < 6: return None
    try:
        (dx, dy), _ = cv2.phaseCorrelate(A[v0:v1, u0:u1], B[v0:v1, u0:u1], cv2.createHanningWindow((u1 - u0, v1 - v0), cv2.CV_32F))
    except Exception: dx = dy = 0.0
    if abs(dx) > 12 or abs(dy) > 12: return None   # الراس قفز كتير (مش حكي)
    As = cv2.warpAffine(A, np.float32([[1, 0, dx], [0, 1, dy]]), sz, borderMode=cv2.BORDER_REPLICATE)
    D = np.abs(B - As)
    m0, n0, m1, n1 = zone(.18, .64, .82, 1.02); e0, f0, e1, f1 = zone(.05, .2, .95, .5)
    if m1 - m0 < 4 or n1 - n0 < 4 or e1 - e0 < 4 or f1 - f0 < 4: return None
    # أعلى ١٥٪ من الفرق بكل منطقة: فتح التم بيعطي فرق كبير مركّز، ورجفة الصورة/الضغط بتعطي فرق خفيف منتشر
    def top(z):
        z = np.sort(z.ravel()); return float(z[int(len(z) * .85):].mean()) / 16.0
    dm, de = top(D[n0:n1, m0:m1]), top(D[f0:f1, e0:e1])
    return max(0.0, dm - de)

def _haar_near(frame, px, py, fw):
    """وجه جانبي/لافف (Haar من الأمام والجنب) قريب من آخر مكان — متل «شبكات»."""
    try:
        H, W = frame.shape[:2]; R = 1.6 * fw
        x0, y0 = int(max(0, px - R)), int(max(0, py - R)); x1, y1 = int(min(W, px + R)), int(min(H, py + R))
        if x1 - x0 < 16 or y1 - y0 < 16: return None
        g = cv2.cvtColor(frame[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY); k = 1.0
        if fw < 40: k = 40.0 / max(8.0, fw); g = cv2.resize(g, None, fx=k, fy=k, interpolation=cv2.INTER_LINEAR)
        g = cv2.equalizeHist(g); fr, pr = _face_dets(); mn = int(.6 * fw * k); mx = int(1.6 * fw * k) + 2; bx = []
        for b in fr.detectMultiScale(g, 1.1, 4, minSize=(mn, mn), maxSize=(mx, mx)): bx.append(list(b))
        for b in pr.detectMultiScale(g, 1.1, 4, minSize=(mn, mn), maxSize=(mx, mx)): bx.append(list(b))
        gw = g.shape[1]
        for b in pr.detectMultiScale(cv2.flip(g, 1), 1.1, 4, minSize=(mn, mn), maxSize=(mx, mx)): bx.append([gw - b[0] - b[2], b[1], b[2], b[3]])
        best = None
        for (a, b, w, h) in bx:
            cx, cy = x0 + (a + w / 2.0) / k, y0 + (b + h / 2.0) / k; d = math.hypot(cx - px, cy - py) / fw
            if d < .9 and (best is None or d < best[0]): best = (d, cx, cy, w / k, h / k)
        if best is None: return None
        return [best[1] - best[3] / 2.0, best[2] - best[4] / 2.0, best[3], best[4]]
    except Exception: return None

def _sharp(fr, b):
    """حدّة الوجه (0..1 تقريباً) بمقاس موحّد: وجه بالفوكس ≈ ٠.٥، ووجه على شاشة مغبّشة بالخلفية ≈ ٠.٠٧."""
    x, y, w, h = [int(v) for v in b]
    c = fr[max(0, y):max(0, y + h), max(0, x):max(0, x + w)]
    if w < 8 or h < 8 or not c.size: return None
    g = cv2.cvtColor(cv2.resize(c, (96, max(8, int(96.0 * h / w))), interpolation=cv2.INTER_AREA if w > 96 else cv2.INTER_LINEAR), cv2.COLOR_BGR2GRAY).astype(np.float32)
    return float(cv2.Laplacian(g, cv2.CV_32F).std() / (g.std() + 4.0))

def shot_speaker_face(cap, f0, f1, fps, fid, AW=640):
    """متل shot_speaker بس بمحرك الوجه: YuNet بيلاقي الوجوه (حتى الصغيرة والمايلة)، بصمة SFace بتربط نفس الشخص
    لو غاب ورجع، والتم بينقاس بنقاط الوجه نفسها. لما حدا يلف وجهه منضل ماسكينه مكانه (Haar جانبي، وإلا آخر مكان).
    بيرجع نفس الشكل: keys [(t, x, y, w, track)] نسبية + tracks (size بمقياس 640)."""
    step = max(1, int(round(fps / 5.0)))
    tracks = []; samples = []; i = 0; prev_g = None
    fid.up = 1.0
    for f in range(f0, f1 + 1, step):
        seek(cap, f); ok, fr = cap.read()
        if not ok: break
        Hf, Wf = fr.shape[:2]; sc = float(AW) / max(Hf, Wf); samples.append((f, Wf, Hf))
        dets = [r for r in fid.detect(fr) if r[14] >= .45]
        if not dets and fid.up < 2.0:   # ولا وجه: يمكن الوجوه صغيرة (لقطة واسعة) — منكبّر ومنعيد
            fid.up = 2.0; dets = [r for r in fid.detect(fr) if r[14] >= .45]
        if dets:
            mw = min(float(r[2]) for r in dets) * sc
            fid.up = 2.0 if mw < 28 else (1.0 if mw > 60 else fid.up)
        g = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)
        used = set(); embs = {}
        def emb(j):
            if j not in embs: embs[j] = fid.embed(fr, dets[j])
            return embs[j]
        # ربط الوجوه بالأشخاص: أول بالمكان والحجم، وبعدين بالبصمة (لو حدا غاب ورجع بمكان تاني)
        order = sorted(tracks, key=lambda t: i - t["li"])
        for tr in order:
            if i - tr["li"] > 15: continue
            lb = tr["last"]; best = None
            for j, r in enumerate(dets):
                if j in used: continue
                d = math.hypot(_fc(r)[0] - (lb[0] + lb[2] / 2.0), _fc(r)[1] - (lb[1] + lb[3] / 2.0)) / max(lb[2], 1.0)
                q = float(r[2]) / max(lb[2], 1.0)
                if d < .9 + .1 * (i - tr["li"] - 1) and .6 < q < 1.6 and (best is None or d < best[0]): best = (d, j)
            if best is not None: tr["hit"] = best[1]; used.add(best[1])
        for j, r in enumerate(dets):
            if j in used or r[14] < .6: continue
            e = emb(j); tb = None
            if e is not None:
                for tr in tracks:
                    if tr.get("hit") is not None or tr["li"] == i: continue
                    s = max([float(np.dot(e, x)) for x in tr["emb"]] or [-1.0])
                    if s >= FACE_SIM_FAR and (tb is None or s > tb[0]): tb = (s, tr)
            if tb is not None: tb[1]["hit"] = j; used.add(j); continue
            tr = {"pts": {}, "act": {}, "last": None, "li": -1, "hist": None, "emb": [], "hit": j, "land": {}, "shp": []}
            tracks.append(tr); used.add(j)
        for tr in tracks:
            j = tr.pop("hit", None)
            if j is not None:
                r = dets[j]; b = [float(r[0]), float(r[1]), float(r[2]), float(r[3])]
                if prev_g is not None and tr["li"] == i - 1:
                    ta = _talk(prev_g, g, b)
                    if ta is not None: tr["act"][i] = ta
                tr["land"][i] = True; tr.setdefault("dsc", []).append(float(r[14]))
                if i % 3 == 0 or not tr["shp"]:
                    sv = _sharp(fr, b)
                    if sv is not None: tr["shp"].append(sv)
                if len(tr["emb"]) < 10 and (i % 3 == 0 or not tr["emb"]):
                    e = emb(j)
                    if e is not None: tr["emb"].append(e)
                if tr["hist"] is None:
                    x, y, w, h = [int(v) for v in b]
                    roi = fr[max(0, y):min(Hf, y + int(h * 2.2)), max(0, x - w // 3):min(Wf, x + w + w // 3)]
                    if roi.size:
                        hh = cv2.calcHist([cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)], [0, 1], None, [16, 16], [0, 180, 0, 256]); cv2.normalize(hh, hh); tr["hist"] = hh
            elif tr["li"] >= 0 and i - tr["li"] <= 15:
                # ما بيّن وجهه (لفّ راسه/إيده قدّامه): وجه جانبي قريب، وإلا منضل على آخر مكان
                lb = tr["last"]; hb = _haar_near(fr, lb[0] + lb[2] / 2.0, lb[1] + lb[3] / 2.0, lb[2])
                if hb is None: continue
                b = [float(hb[0]), float(hb[1]), float(lb[2]), float(lb[3])]
            else: continue
            tr["pts"][i] = b; tr["last"] = b; tr["li"] = i
        prev_g = g; i += 1
    n = len(samples)
    if not n: return [], []
    W0 = samples[0][1]; k640 = float(AW) / max(W0, samples[0][2])
    tracks = [t for t in tracks if len(t["land"]) >= max(2, .25 * n)]
    if not tracks: return [], []
    for t in tracks:
        t["size"] = float(np.median([b[2] for b in t["pts"].values()])) * k640
        # صورة/فيديو على شاشة الاستوديو: وجه ما بيتحرك أبداً، تمه ما بيتحرك
        t["still"] = float(np.std([b[0] for b in t["pts"].values()])) < .01 * W0 and float(np.mean(list(t["act"].values()) or [0])) < .05
    big = max(t["size"] for t in tracks)
    # شكل بالخلفية انحسب وجه (شاشة مغبّشة ورا المذيع) ممكن يطلع أكبر من الوجه الحقيقي، فمنشيله قبل ما نقارن الأحجام:
    # مغبّش كتير بالنسبة لوجه تاني واضح، والمحرك مش متأكد منه
    if big >= 40 and len(tracks) > 1:
        q = lambda t: (float(np.median(t["shp"])) if t["shp"] else 0.0, float(np.median(t.get("dsc") or [0.0])))
        good = [q(t) for t in tracks if t["size"] >= .35 * big]; ts, td = max(good, key=lambda z: z[0] * z[1])
        tracks = [t for t in tracks if not (q(t)[0] < .45 * ts and q(t)[1] < td - .12)]
        big = max(t["size"] for t in tracks)
    tracks = [t for t in tracks if t["size"] >= .6 * big]
    # وجه مغبّش بالخلفية (شاشة الاستوديو) جنب وجه كبير واضح: مش ضيف، وما منلحقه حتى لو تمه بيتحرك
    if big >= 40 and len(tracks) > 1:
        for t in tracks: t["sharp"] = float(np.median(t["shp"])) if t["shp"] else 0.0
        top = max(t["sharp"] for t in tracks)
        tracks = [t for t in tracks if t["sharp"] >= .3 * top]
    for t in tracks:
        ks = sorted(t["pts"]); full = {}
        for j in range(n):
            prv = [q for q in ks if q <= j]; nb = prv[-1] if prv else ks[0]   # منضل على آخر مكان معروف
            full[j] = t["pts"][nb]
        t["full"] = full
        a = [t["act"].get(j, 0.0) for j in range(n)]
        t["sm"] = [float(np.mean(a[max(0, j - 3):j + 4])) for j in range(n)]
        t["crops"] = t["emb"]
    live = [t for t in tracks if not t["still"]] or tracks
    head = min(n, 10)
    cur = max(live, key=lambda t: (sum(t["sm"][:head]), t["size"]))
    pick = []; hold = 0
    for j in range(n):
        cand = max(live, key=lambda t: t["sm"][j] if (j in t["pts"] or len(live) == 1) else -1)
        if cand is not cur and cand["sm"][j] > 1.5 * cur["sm"][j] + .02:
            hold += 1
            if hold >= 4: cur = cand; hold = 0
        else: hold = 0
        pick.append(cur)
    keys = []
    for j, (f, Ws, Hs) in enumerate(samples):
        b = pick[j]["full"][j]
        keys.append([(f - f0) / fps, (b[0] + b[2] / 2.0) / Ws, (b[1] + b[3] * .42) / Hs, b[2] / float(Ws), tracks.index(pick[j])])
    for t in tracks:
        ks = sorted(t["pts"])
        t["pts"] = {q: [int(round(v * k640)) for v in t["pts"][q]] for q in ks}   # بمقياس 640 متل المحرك القديم
    return keys, tracks

def refine_cut(cap, c, fps, lo, hi):
    """قطعة بريمير ممكن تيجي قبل أو بعد القص الحقيقي بفريم، فالقطعة الجديدة بتبلّش بفريم من اللقطة القديمة
    (أو العكس). منقرأ الفريمات حوالين القطعة ورا بعض، ومنحط القطعة عند أكبر تغيّر بين فريمين."""
    s0 = max(lo + 1, c - 3); s1 = min(hi, c + 3)
    if s1 - s0 < 1: return c
    seek(cap, s0 - 1); prev = None; best = []
    for f in range(s0 - 1, s1 + 1):
        ok, fr = cap.read()
        if not ok: break
        g = cv2.cvtColor(cv2.resize(fr, (96, 54), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32)
        if prev is not None: best.append((float(np.abs(g - prev).mean()), f))
        prev = g
    if len(best) < 2: return c
    best.sort(reverse=True)
    (d1, f1), (d2, _) = best[0], best[1]
    # التغيّر الأكبر لازم يكون واضح (مش حركة عادية)، وإلا منخلي قطعة بريمير
    return f1 if d1 > 12 and d1 > 2.0 * d2 else c

def person_thumb(cap, fid, sg, dst):
    """صورة الشخص بنافذة «من هذا؟»: من الفريمات اللي وجهه مكشوف فيها فعلاً (مش نص اللقطة: ممكن إيده قدّام وجهه أو لافف)،
    ومنتأكد بالبصمة إنه نفس الشخص، ومنختار الأوضح والأقرب للكاميرا."""
    cand = []
    for q in sg:
        L = q.get("seen") or []; n = min(len(L), max(4, 16 // len(sg)))
        cand += [(L[int((j + .5) * len(L) / n)], q) for j in range(n)]
    if len(cand) > 24: cand = [cand[int(j * len(cand) / 24.0)] for j in range(24)]
    best = None; fid.up = 1.0
    for (f, b), q in sorted(cand, key=lambda c: c[0][0]):
        seek(cap, f); ok, fr = cap.read()
        if not ok: continue
        k = max(fr.shape[:2]) / 640.0; cx, cy = (b[0] + b[2] / 2.0) * k, (b[1] + b[3] / 2.0) * k
        rows = [r for r in fid.detect(fr) if r[14] >= .6 and math.hypot(_fc(r)[0] - cx, _fc(r)[1] - cy) < 1.2 * max(b[2] * k, float(r[2]))]
        if not rows: continue
        r = min(rows, key=lambda z: math.hypot(_fc(z)[0] - cx, _fc(z)[1] - cy))
        e = fid.embed(fr, r); sim = max([float(np.dot(e, x)) for x in q["crops"]] or [0.0]) if e is not None else 0.0
        if sim < .36: continue
        # العينين والأنف: كل ما الوجه مقابل الكاميرا أكتر أحسن
        yaw = abs(float(r[8]) - float(r[4] + r[6]) / 2.0) / max(1.0, float(r[2]))
        sc = float(r[14]) + .8 * min(1.0, float(r[2]) / (.12 * fr.shape[1])) + .5 * min(1.0, (_sharp(fr, r[:4]) or 0) / .5) - 1.2 * yaw + .3 * sim
        if best is None or sc > best[0]: best = (sc, fr, [float(v) for v in r[:4]])
    if best is None: return False
    _, fr, (x, y, w, h) = best; H, W = fr.shape[:2]
    # قص ٥:٦ (متل الكرت) والوجه بنصه
    ch = min(H, 2.5 * h); cw = ch * 5 / 6.0
    x0 = int(max(0, min(W - cw, x + w / 2.0 - cw / 2.0))); y0 = int(max(0, min(H - ch, y + h * .5 - ch * .42)))
    crop = fr[y0:y0 + int(ch), x0:x0 + int(cw)]
    if not crop.size: return False
    imwrite_safe(dst, resize_max(crop, 480)[0]); return True

def cmd_debate(cfg_path):
    cfg = json.load(open(cfg_path, encoding="utf-8"))
    cap = open_video(cfg["video"]); info = video_info(cap); fps = info["fps"]
    # فريمات الفيديو حسب بريمير أصح: OpenCV أحيانًا بيقرأ 24 لفيديو 23.976 (أو 30 لـ 29.97)، فرقم الفريم ÷ fps
    # بيطلع وقت أبكر شوي، وبعد كم ثانية بتصير القطعة قبل القص الحقيقي بفريم
    pf = float(cfg.get("fps") or 0)
    if pf > 1 and abs(pf - fps) > 1e-3: fps = pf
    view = float(cfg.get("seqW", 1080)) / (info["w"] * float(cfg.get("seqH", 1920)) / info["h"])  # الجزء الظاهر من عرض الفيديو
    res = []; R = cfg["ranges"]; tot = sum(max(.1, b - a) for a, b in R); done = 0.0; cutfix = 0
    sigs = []  # بصمات الناس (لون الوجه واللبس) عشان نعرف مين مين بين اللقطات
    thumbs = cfg.get("thumbs")
    if thumbs: os.makedirs(thumbs, exist_ok=True)
    # محرك الوجه (متل «شبكات») إذا النماذج موجودة/نزلت، وإلا المحرك القديم
    fid = None
    if cfg.get("engine") != "classic":
        try:
            fm = face_models(cfg)
            if fm.get("det") and hasattr(cv2, "FaceDetectorYN"): fid = FaceID(fm["det"], fm.get("rec"))
            if fid is not None and fid.rec is None: fid = None   # بدون البصمة ما منقدر نعرف مين مين
        except Exception: fid = None
    for ri, (t0, t1) in enumerate(R):
        f0, f1 = int(round(t0 * fps)), max(int(round(t0 * fps)), int(round(t1 * fps)) - 1)
        base = done
        if cfg.get("cuts"):  # قطعات بريمير (Scene Edit Detection) — أدق من كشفنا
            C = sorted(set([f0] + [int(round(c * fps)) for c in cfg["cuts"] if f0 < int(round(c * fps)) <= f1] + [f1 + 1]))
            if len(C) > 2:
                C2 = [C[0]] + [refine_cut(cap, C[j], fps, C[j - 1], C[j + 1] - 1) for j in range(1, len(C) - 1)] + [C[-1]]
                cutfix += sum(1 for p, q in zip(C, C2) if p != q); C = sorted(set(C2))
            shots = [(C[j], C[j + 1] - 1) for j in range(len(C) - 1) if C[j + 1] - 1 >= C[j]]
        else:
            shots = scan_shots(cap, f0, f1, fps, lambda i, fr: None, lambda p: progress(.95 * (base + .4 * p * (t1 - t0)) / tot, "بقرأ اللقطات"))
        out_sh = []
        for si, (a, b) in enumerate(shots):
            keys, tracks = shot_speaker_face(cap, a, b, fps, fid) if fid is not None else shot_speaker(cap, a, b, fps)
            sk, static = smooth_x(keys, view)
            spk = None; talk = 0.0
            if keys:
                main = max(set(k[4] for k in keys), key=lambda q: sum(1 for k in keys if k[4] == q))
                tr = tracks[main]; talk = float(np.mean(list((tr.get("act") or {}).values()) or [0.0]))
                # لقطة واسعة (الوجوه صغيرة): كادر ثابت على اللي بيحكي، وإذا ما بيّن = على الشخص الظاهر كمستمع.
                # ما منحسبها بالتعرّف على الناس (الوجه صغير وبيلخبط التجميع)
                if tr.get("size", 0) < .14 * 640 * info["h"] / info["w"]:
                    big = [t for t in tracks if t.get("size", 0) >= .6 * max(q.get("size", 0) for q in tracks)]
                    pick = tr if tr in big else max(big, key=lambda t: len(t["pts"]))
                    xs = sorted(k[1] for k in keys if tracks[k[4]] is pick) or sorted(k[1] for k in keys)
                    xm = float(np.clip(xs[len(xs) // 2], view / 2, 1 - view / 2))
                    sk, static, tr = [[keys[0][0], xm]], True, {}
                    # بمحرك الوجه: لو حكى بهاللقطة أكتر من شخص (كل واحد ≥ ٢ث)، منقسمها لقطع ثابتة، كل قطعة على اللي بيحكي
                    # (متل قطع المونتير، بدل ما يضل الكادر على شخص واحد واللي بيحكي برا)
                    if fid is not None:
                        segs = []
                        for kk in keys:
                            if not segs or segs[-1][1] != kk[4]: segs.append([kk[0], kk[4]])
                        dur = (b + 1 - a) / fps; m = True
                        while m and len(segs) > 1:
                            m = False
                            for q in range(len(segs)):
                                e = segs[q + 1][0] if q + 1 < len(segs) else dur
                                if e - segs[q][0] < 2.0:
                                    if q == 0: segs[1][0] = 0.0
                                    del segs[q]; m = True; break
                            for q in range(len(segs) - 1, 0, -1):
                                if segs[q][1] == segs[q - 1][1]: del segs[q]
                        if len(segs) > 1:
                            # الكشف متأخر شوي (تنعيم + تأكيد ~٠.٨ث) — منقدّم القص نص ثانية
                            for q in range(1, len(segs)): segs[q][0] = max(segs[q - 1][0] + 1.0, segs[q][0] - .5)
                            for q, (s0, ti) in enumerate(segs):
                                s1 = segs[q + 1][0] if q + 1 < len(segs) else dur
                                xq = sorted(kk[1] for kk in keys if kk[4] == ti and s0 - .3 <= kk[0] <= s1 + .3) or [xm]
                                fa, fb = a + int(round(s0 * fps)), (a + int(round(s1 * fps)) - 1) if q + 1 < len(segs) else b
                                out_sh.append({"t0": fa / fps, "t1": (fb + 1) / fps, "static": True, "faces": len(tracks),
                                               "x": float(np.clip(xq[len(xq) // 2], view / 2, 1 - view / 2)), "keys": [], "spk": None,
                                               "dis": int(getattr(scan_shots, "dis", {}).get(a, 0)) if q == 0 else 0})
                            progress(.95 * (base + .4 * (t1 - t0) + .6 * (b - f0) / fps) / tot, "بلاقي مين بيحكي")
                            continue
                if tr.get("crops"):
                    spk = len(sigs); mid = sorted(tr["pts"])[len(tr["pts"]) // 2]
                    sigs.append({"crops": tr["crops"], "hist": tr.get("hist"), "f": a + mid * max(1, int(round(fps / 5.0))), "box": tr["pts"][mid],
                                 "seen": [(a + q * max(1, int(round(fps / 5.0))), tr["pts"][q]) for q in sorted(tr.get("land") or {}) if q in tr["pts"]]})
            out_sh.append({"t0": a / fps, "t1": (b + 1) / fps, "static": static, "faces": len(tracks),
                           "x": (float(np.mean([k[1] for k in sk])) if sk else .5), "keys": ([] if static else [[round(k[0], 3), round(k[1], 4)] for k in sk]),
                           "spk": spk, "talk": round(talk, 3), "dis": int(getattr(scan_shots, "dis", {}).get(a, 0))})
            done_s = (b - f0) / fps
            progress(.95 * (base + .4 * (t1 - t0) + .6 * done_s) / tot, "بلاقي مين بيحكي")
        res.append({"t0": t0, "t1": t1, "shots": out_sh}); done += max(.1, t1 - t0)
    # تجميع اللقطات لأشخاص: العدد معروف من السكربت (الضيوف + المذيع)، فمنجمّع لحد ما يوصل له
    N = len(sigs); want = max(1, int(cfg.get("people", 3)))
    if N:
        D = np.zeros((N, N))
        if fid is not None:
            # بصمات SFace: نفس الشخص ≥ ٠.٣٦ تقريباً — المسافة = ١ − متوسط أحسن تطابق، واللبس بيساعد شوي
            for i in range(N):
                for j in range(i + 1, N):
                    A, B = np.array(sigs[i]["crops"]), np.array(sigs[j]["crops"]); S = A.dot(B.T)
                    sm = (float(np.median(S.max(1))) + float(np.median(S.max(0)))) / 2.0
                    dh = cv2.compareHist(sigs[i]["hist"], sigs[j]["hist"], cv2.HISTCMP_BHATTACHARYYA) if sigs[i]["hist"] is not None and sigs[j]["hist"] is not None else .5
                    D[i, j] = D[j, i] = (1.0 - sm) + .25 * dh
        else:
            recs = []
            for sg in sigs:
                rc = cv2.face.LBPHFaceRecognizer_create(1, 8, 8, 8); rc.train(sg["crops"], np.zeros(len(sg["crops"]), dtype=np.int32)); recs.append(rc)
            for i in range(N):
                for j in range(i + 1, N):
                    d1 = float(np.median([recs[j].predict(c)[1] for c in sigs[i]["crops"]])); d2 = float(np.median([recs[i].predict(c)[1] for c in sigs[j]["crops"]]))
                    dh = cv2.compareHist(sigs[i]["hist"], sigs[j]["hist"], cv2.HISTCMP_BHATTACHARYYA) if sigs[i]["hist"] is not None and sigs[j]["hist"] is not None else .5
                    D[i, j] = D[j, i] = (d1 + d2) / 2.0 + 60 * dh
        G = [[i] for i in range(N)]
        # «auto»: فيديو لكل ضيف، وما منعرف كم شخص بيبيّن (المذيع بيسمع، ضيف تاني): منجمّع كل اللي فعلاً نفس الوجه
        # وكمان لفيديو الاستوديو الواحد: ممكن يبيّن ضيوف أكتر من المكتوبين بالسكربت (طاولة ٦)، فما منجمع شخصين مختلفين بكرت واحد.
        # بالبصمة: نفس الشخص ≤ ٠.٣٥ تقريباً، وشخصين مختلفين ≥ ٠.٨
        same = .6 if fid is not None else None
        while len(G) > 1 and (len(G) > want or same is not None):
            best = None
            for x in range(len(G)):
                for y in range(x + 1, len(G)):
                    d = float(np.mean([D[i, j] for i in G[x] for j in G[y]]))
                    if best is None or d < best[0]: best = (d, x, y)
            if same is not None and best[0] > same: break
            G[best[1]] += G[best[2]]; del G[best[2]]
        G.sort(key=lambda g: min(g)); lab = {}
        for gi, g in enumerate(G):
            for i in g: lab[i] = gi
            if thumbs:
                sg = sigs[min(g)]
                try:
                    if fid is not None and person_thumb(cap, fid, [sigs[i] for i in g], os.path.join(thumbs, "p%d.jpg" % gi)): continue
                except Exception: pass   # الصورة للعرض بس، ما بتوقف التحليل
                seek(cap, sg["f"]); ok, fr = cap.read()
                if ok:
                    sm, kk = resize_max(fr, 640); x, y, w, hh = sg["box"]
                    crop = sm[max(0, y - hh // 2):y + int(hh * 1.8), max(0, x - w // 2):x + int(w * 1.5)]
                    if crop.size: imwrite_safe(os.path.join(thumbs, "p%d.jpg" % gi), crop)
        for r in res:
            for sh in r["shots"]:
                if sh["spk"] is not None: sh["spk"] = lab[sh["spk"]]
    json.dump({"ok": True, "fps": fps, "w": info["w"], "h": info["h"], "view": view, "ranges": res, "people": len(G) if N else 0, "engine": "face" if fid is not None else "classic", "cutfix": cutfix}, open(cfg["out"], "w", encoding="utf-8"), ensure_ascii=False)
    out({"ok": True, "out": cfg["out"], "people": len(G) if N else 0, "engine": "face" if fid is not None else "classic"})

# ===================================================================== ثمبنيل النقاش: أحسن لقطات لكل ضيف
def dth_face(fid, fr, x=None):
    """الوجه المطلوب بالفريم (أقرب واحد لـ x، وإلا الأكبر) بإحداثيات الفريم الأصلي، ولوين بيتطلع."""
    sm, k = resize_max(fr, 1280)
    rows = [r for r in fid.detect(sm) if r[14] >= .6]
    if not rows: return None
    big = max(r[2] for r in rows); rows = [r for r in rows if r[2] >= .5 * big]
    r = min(rows, key=lambda q: abs(_fc(q)[0] / sm.shape[1] - x)) if x is not None else max(rows, key=lambda q: q[2])
    if x is not None and abs(_fc(r)[0] / sm.shape[1] - x) > .2: return None
    q = r[:14] / k
    ex, ey = float(q[4] + q[6]) / 2, float(q[5] + q[7]) / 2
    # الأنف مزاح عن نص العينين = الوجه لافف (موجب = بيتطلع ليمين الصورة)
    d = {"box": [float(v) for v in q[:4]], "ex": ex, "ey": ey, "yaw": float((q[8] - ex) / max(1.0, q[2])), "sc": float(r[14])}
    # العيون مفتوحة: حوالين العين في تباين (بياض وبؤبؤ)، والمسكّرة ملسا. ومنقيس وضوح الوجه
    g = gray_of(fr).astype(np.float32); fw = float(q[2]); op = []
    for i in (4, 6):
        cx, cy, a, b = float(q[i]), float(q[i + 1]), fw * .11, fw * .06
        p = g[int(max(0, cy - b)):int(cy + b), int(max(0, cx - a)):int(cx + a)]
        if p.size > 20: op.append(float(np.percentile(p, 95) - np.percentile(p, 5)))
    x0, y0, w, h = [int(v) for v in d["box"]]; p = g[max(0, y0):y0 + h, max(0, x0):x0 + w]
    d["eye"] = min(op) if op else 0.0
    d["sharp"] = float(cv2.Laplacian(cv2.resize(p, (160, 200), interpolation=cv2.INTER_AREA), cv2.CV_32F).var()) if p.size > 400 else 0.0
    return d

def cmd_dthumb(cfg_path):
    """{items:[{video, shots:[[t0,t1,x]]} | {image}], dir, n, out} ← لكل ضيف: أحسن n لقطات (JPG بالدقة الأصلية) ومكان وجهه واتجاهه."""
    cfg = json.load(open(cfg_path, encoding="utf-8"))
    fm = face_models(cfg)
    if not fm.get("det"): raise RuntimeError("تعذّر تنزيل نموذج الوجه")
    fid = FaceID(fm["det"]); os.makedirs(cfg["dir"], exist_ok=True)
    res = []; N = int(cfg.get("n", 6)); items = cfg["items"]
    for gi, it in enumerate(items):
        if it.get("image"):
            fr = cv2.imdecode(np.fromfile(it["image"], np.uint8), cv2.IMREAD_COLOR)
            if fr is None: raise RuntimeError("تعذّر فتح الصورة: " + os.path.basename(it["image"]))
            p = os.path.join(cfg["dir"], "g%d_img%s.jpg" % (gi, it.get("tag", ""))); imwrite_safe(p, fr, [cv2.IMWRITE_JPEG_QUALITY, 97])
            res.append({"frames": [dict(dth_face(fid, fr) or {}, file=p, t=None, w=fr.shape[1], h=fr.shape[0])]}); continue
        cap = open_video(it["video"]); info = video_info(cap); fps = info["fps"]
        sh = [s for s in it["shots"] if s[1] - s[0] >= .8] or it["shots"]
        # ~٤٨ لقطة موزّعة على كل لقطات الضيف (اللقطة الأطول إلها أكتر)
        tot = sum(s[1] - s[0] for s in sh) or 1.0; ts = []
        for s in sh:
            L = s[1] - s[0]; e = min(.35, L / 4); k = max(1, int(round(48 * L / tot)))
            for j in range(k): ts.append((s[0] + e + (L - 2 * e) * (j + .5) / k, s[2] if len(s) > 2 else None))
        if len(ts) > 72: ts = [ts[int(j * len(ts) / 72.0)] for j in range(72)]
        C = []
        for j, (t, x) in enumerate(ts):
            seek(cap, int(round(t * fps))); ok, fr = cap.read()
            progress((gi + j / float(len(ts))) / len(items), "")
            if not ok: continue
            d = dth_face(fid, fr, x)
            if d is None or d["box"][0] < 0 or d["box"][0] + d["box"][2] > info["w"]: continue
            d["t"] = t; C.append(d)
        if not C: res.append({"frames": []}); continue
        med = lambda k: float(np.median([c[k] for c in C])) or 1.0
        mw = max(c["box"][2] for c in C); me, ms = med("eye"), med("sharp")
        dirn = 1 if np.median([c["yaw"] for c in C]) > 0 else -1
        for c in C:
            y = abs(c["yaw"])
            c["score"] = (1.2 * min(1.3, c["eye"] / me) + .8 * min(1.4, c["sharp"] / ms) + .8 * c["box"][2] / mw + .6 * c["sc"]
                          + (.4 if .06 <= y <= .3 else 0) + (.3 if c["yaw"] * dirn > .03 else 0) - (.6 if y > .36 else 0))
        C.sort(key=lambda c: -c["score"]); pick = []
        for gap in (4.0, 1.5, .5):
            for c in C:
                if len(pick) < N and c not in pick and all(abs(c["t"] - q["t"]) >= gap for q in pick): pick.append(c)
        out_f = []
        for k, c in enumerate(pick):
            seek(cap, int(round(c["t"] * fps))); ok, fr = cap.read()
            if not ok: continue
            p = os.path.join(cfg["dir"], "g%d_%d.jpg" % (gi, k)); imwrite_safe(p, fr, [cv2.IMWRITE_JPEG_QUALITY, 97])
            out_f.append(dict(c, file=p, w=fr.shape[1], h=fr.shape[0]))
        res.append({"frames": out_f}); cap.release()
    json.dump({"ok": True, "items": res}, open(cfg["out"], "w", encoding="utf-8"))
    out({"ok": True, "out": cfg["out"]})

def cmd_dprep(cfg_path):
    """تجهيز صورة الضيف: قلب (لو لازم)، وتكملة تحت الصورة، و«بلا توليد» = تعبئة فوق الراس بانعكاس مموّه بدل الذكاء الاصطناعي.
    {items:[{file, flip, rect:{l,t,w,h}, W, H, src, full}]} ← src: الصورة (مقلوبة ومكمّلة لتحت)، full: كادر W×H كامل."""
    cfg = json.load(open(cfg_path, encoding="utf-8")); res = []
    for it in cfg["items"]:
        im = cv2.imdecode(np.fromfile(it["file"], np.uint8), cv2.IMREAD_COLOR)
        if im is None: raise RuntimeError("تعذّر فتح الصورة: " + os.path.basename(it["file"]))
        if it.get("flip"): im = cv2.flip(im, 1)
        R, W, H = it["rect"], int(it["W"]), int(it["H"]); k = R["w"] / float(im.shape[1])
        add = int(math.ceil((H - (R["t"] + im.shape[0] * k)) / k))
        if add > 0:
            # تحت الستراب والتدرّج: آخر سطر من الصورة ممدود وبيغمق لتحت
            row = cv2.GaussianBlur(im[-6:], (0, 0), 25)[-1:].astype(np.float32)
            im = np.vstack([im, np.clip(np.repeat(row, add, 0) * np.linspace(1, .15, add)[:, None, None], 0, 255).astype(np.uint8)])
        imwrite_safe(it["src"], im, [cv2.IMWRITE_JPEG_QUALITY, 97])
        r = {"src": it["src"], "h": im.shape[0] * k}
        if it.get("full"):
            sm = cv2.resize(im, (int(round(R["w"])), int(round(im.shape[0] * k))), interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
            l, t = int(round(R["l"])), int(round(R["t"]))
            x0, x1, y0, y1 = max(0, l), min(W, l + sm.shape[1]), max(0, t), min(H, t + sm.shape[0])
            if x1 - x0 < 50 or y1 - y0 < 50: raise RuntimeError("الصورة خارج الكادر")
            p = sm[y0 - t:y1 - t, x0 - l:x1 - l]; T, B, L2, R2 = y0, H - y1, x0, W - x1
            # منعكس شريط من الخلفية اللي فوق الراس بس (حتى ما ينعكس الراس نفسه)
            band = max(6, int(min(p.shape[0] * .12, 60))); up = p[:band]
            if T:
                tile = cv2.GaussianBlur(cv2.resize(up[::-1], (p.shape[1], T), interpolation=cv2.INTER_CUBIC), (0, 0), 14)
                a = np.clip((np.arange(T) - (T - 24)) / 24.0, 0, 1)[:, None, None]
                edge = np.repeat(p[:1], T, 0).astype(np.float32)
                p = np.vstack([np.clip(tile * (1 - a) + edge * a, 0, 255).astype(np.uint8), p])
            if B > 0 or L2 or R2: p = cv2.copyMakeBorder(p, 0, max(0, B), L2, R2, cv2.BORDER_REFLECT_101 if max(L2, R2) < p.shape[1] and B < p.shape[0] else cv2.BORDER_REPLICATE)
            imwrite_safe(it["full"], p, [cv2.IMWRITE_JPEG_QUALITY, 96]); r["full"] = it["full"]
        res.append(r)
    out({"ok": True, "items": res})

def cmd_dover(cfg_path):
    """القالب فوق أسود (b) وفوق أبيض (w) ← PNG شفاف مطابق: alpha = 1 − (أبيض − أسود). {base, out}"""
    cfg = json.load(open(cfg_path, encoding="utf-8"))
    b, w = [cv2.imdecode(np.fromfile(cfg["base"] + q, np.uint8), cv2.IMREAD_COLOR).astype(np.float32) for q in ("_b.jpg", "_w.jpg")]
    a = np.clip(1.0 - (w - b).mean(2, keepdims=True) / 255.0, 0, 1)
    c = np.clip(b / np.maximum(a, 1e-3), 0, 255)
    ok, buf = cv2.imencode(".png", np.dstack([c, a * 255]).round().astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
    buf.tofile(cfg["out"]); out({"ok": True, "out": cfg["out"]})

if __name__ == "__main__":
    # «إلغاء» بيبعت SIGTERM (ماك): منحوّله لخروج عادي حتى تشتغل finally وتنمسح الملفات المؤقتة
    try:
        import signal
        signal.signal(signal.SIGTERM, lambda *_a: sys.exit(143))
    except Exception: pass
    try:
        c = sys.argv[1]
        if c == "info": cmd_info(sys.argv[2])
        elif c == "frame": cmd_frame(sys.argv[2], sys.argv[3], sys.argv[4], *(sys.argv[5:6]))
        elif c == "track": cmd_track(sys.argv[2])
        elif c == "point": cmd_point(sys.argv[2])
        elif c == "plane": cmd_plane(sys.argv[2])
        elif c == "rigid": cmd_rigid(sys.argv[2])
        elif c == "follow": cmd_follow(sys.argv[2])
        elif c == "register": cmd_register(sys.argv[2], sys.argv[3])
        elif c == "debate": cmd_debate(sys.argv[2])
        elif c == "dthumb": cmd_dthumb(sys.argv[2])
        elif c == "dprep": cmd_dprep(sys.argv[2])
        elif c == "dover": cmd_dover(sys.argv[2])
        elif c == "samget": cmd_samget()
        elif c == "sam2get": cmd_sam2get()
        elif c == "sam2check": out({"ok": True, "ready": sam2_ready()})
        elif c == "segment": cmd_segment(*sys.argv[2:7])
        elif c == "check": out({"ok": True, "cv": cv2.__version__, "csrt": bool(make_tracker()), "face": hasattr(cv2, "FaceDetectorYN") and hasattr(cv2, "FaceRecognizerSF")})
        else: out({"ok": False, "error": "أمر غير معروف: " + c})
    except Exception as e:
        out({"ok": False, "error": str(e)}); sys.exit(1)
