# ربط ترجمة عربية بكلام ضيف بلغة تانية — محلي (بدون نت): نموذج متعدد اللغات بيعطي كل كلمة «معنى» كأرقام،
# ومنلاقي أحسن ربط بالترتيب بين كلمات الترجمة وكلمات الكلام (DP). الخرج بنفس شكل رد Gemini:
# [{"l":0,"from":0,"to":12,"anchors":[[ar,src],...],"keep":[]}]
# الاستعمال: python xalign.py <model_dir> <in.json> <out.json>   (in = {"src":[...], "lines":[...]})
import sys, json, re, math
import torch
from transformers import AutoTokenizer, AutoModel

LAYER = int(sys.argv[4]) if len(sys.argv) > 4 else 10
THR = float(sys.argv[5]) if len(sys.argv) > 5 else 0.3


def word_vecs(tok, model, words):
    if not words:
        return torch.zeros(0, model.config.hidden_size)
    enc = tok(words, is_split_into_words=True, return_tensors="pt", truncation=True, max_length=512)
    with torch.no_grad():
        out = model(**enc, output_hidden_states=True)
    h = out.hidden_states[LAYER][0]
    ids = enc.word_ids(0)
    V = torch.zeros(len(words), h.shape[1]); n = torch.zeros(len(words))
    for k, w in enumerate(ids):
        if w is not None:
            V[w] += h[k]; n[w] += 1
    n[n == 0] = 1
    V = V / n[:, None]
    return torch.nn.functional.normalize(V, dim=1)


def clean(w):
    return re.sub(r"^[\W_]+|[\W_]+$", "", w) or w


def span_vecs(tok, model, texts):
    """معنى كل عبارة كاملة (متوسط آخر طبقة) — أثبت من كلمة لحالها"""
    out = []
    for a in range(0, len(texts), 128):
        enc = tok(texts[a:a + 128], return_tensors="pt", padding=True, truncation=True, max_length=96)
        with torch.no_grad():
            h = model(**enc).last_hidden_state
        m = enc["attention_mask"].unsqueeze(-1).float()
        out.append(torch.nn.functional.normalize((h * m).sum(1) / m.sum(1), dim=1))
    return torch.cat(out)


def part_cuts(tok, model, src, gaps, parts, f, t):
    """أسطر المحرر جوّا الجملة (parts) ← أي كلمة من كلام الضيف بيبلّش عندها كل سطر. [f,t] = كلمات الجملة نفسها"""
    n, M = len(parts), t - f + 1
    if n < 2 or M < n or M > 45 or n > 8:
        return None
    sp = [(a, b) for a in range(M) for b in range(a, M)]
    if n == 2:
        sp = [(a, b) for a, b in sp if a == 0 or b == M - 1]
    P = span_vecs(tok, model, parts)
    V = span_vecs(tok, model, [" ".join(src[f + a:f + b + 1]) for a, b in sp])
    C = (P @ V.T).tolist()
    ix = {s: k for k, s in enumerate(sp)}
    ln = [len(re.sub(r"\s", "", p)) for p in parts]
    tot = float(sum(ln)) or 1.0
    cl = [0]
    for w in src[f:t + 1]:
        cl.append(cl[-1] + len(w) + 1)

    def score(i, a, b):
        s = C[i][ix[(a, b)]] - 0.25 * abs((cl[b + 1] - cl[a]) / float(cl[-1]) - ln[i] / tot)
        if a > 0:  # القص عند فاصلة/نقطة أو سكتة أحسن من نص الكلام
            if re.search(r"[.,;:?!،؛؟]$", src[f + a - 1]): s += 0.08
            if gaps and gaps[f + a] >= 0.25: s += 0.06
        return s
    best = [{} for _ in range(n)]
    for b in range(M):
        if (0, b) in ix: best[0][b] = (score(0, 0, b), 0)
    for i in range(1, n):
        for b in range(i, M):
            for a in range(i, b + 1):
                if a - 1 in best[i - 1] and (a, b) in ix:
                    v = best[i - 1][a - 1][0] + score(i, a, b)
                    if b not in best[i] or v > best[i][b][0]: best[i][b] = (v, a)
    if M - 1 not in best[n - 1]:
        return None
    cuts, b = [], M - 1
    for i in range(n - 1, 0, -1):
        a = best[i][b][1]; cuts.append(f + a); b = a - 1
    return cuts[::-1]


def free_chain(tok, model, src, gaps, parts, pri, head):
    """وين بتبلّش (head) أو بتخلص أول/آخر أسطر الترجمة بكلام الضيف — بالمعنى، والكلام الزيادة قبلها/بعدها ببلاش.
    pri = خصم بُعد كل كلمة عن وقت المحرر. الخرج: (كلمة البداية، كلمة النهاية، متوسط تشابه المعنى)"""
    M, n = len(src), len(parts)
    ex = [max(1.0, len(p.split()) * 1.35) for p in parts]  # العربي أقصر من أغلب اللغات
    mx = int(min(22, max(ex) * 2.2 + 2))
    sp = [(a, b) for a in range(M) for b in range(a, min(M, a + mx))]
    P = span_vecs(tok, model, parts)
    V = span_vecs(tok, model, [" ".join(src[a:b + 1]) for a, b in sp])
    C = (P @ V.T).tolist()

    def bound(k):  # قبل الكلمة k حد جملة/سكتة
        v = 0.0
        if k <= 0 or k >= M: return 0.08
        if re.search(r"[.?!؟。…][\"'”»)]*$", src[k - 1]): v += 0.12
        elif re.search(r"[,;:،؛]$", src[k - 1]): v += 0.06
        if gaps and gaps[k] >= 0.25: v += 0.05
        return v
    INF = -1e9
    best = [[(INF, -1, 0.0)] * M for _ in range(n)]
    for i in range(n):
        for k, (a, b) in enumerate(sp):
            v = C[i][k] - 0.12 * abs(math.log((b - a + 1) / ex[i])) + bound(a) * (1.0 if i == 0 else 0.6)
            if i == 0:
                if head: v -= pri[a]
                pv, pc = 0.0, 0.0
            else:
                if a == 0 or best[i - 1][a - 1][0] <= INF: continue
                pv, _, pc = best[i - 1][a - 1]
            if i == n - 1:
                v += bound(b + 1) * 0.6
                if not head: v -= pri[b]
            if pv + v > best[i][b][0]: best[i][b] = (pv + v, a, pc + C[i][k])
    e = max(range(M), key=lambda b: best[n - 1][b][0])
    if best[n - 1][e][0] <= INF: return None
    b = e
    for i in range(n - 1, 0, -1): b = best[i][b][1] - 1
    return best[0][b][1], e, best[n - 1][e][2] / n


def fit_score(tok, model, src, parts):
    """قديش كلام الفيديو هو نفسه كلام الترجمة: لكل جملة ← أقرب عبارة بالمعنى بأي مكان بالكلام، ومتوسطهم.
    فيديو مطابق ~0.82 وفوق، فيديو تاني لنفس الضيف ~0.70، موضوع تاني تحت 0.60"""
    G = []
    for p in parts:  # أسطر قصيرة ← جمل من ~5 كلمات فأكتر (الكلمتين لحالهم بيشبهوا أي شي)
        if G and len(G[-1].split()) < 5: G[-1] += " " + p
        else: G.append(p)
    if len(G) > 1 and len(G[-1].split()) < 4: G[-2] += " " + G.pop()
    G = G[:24]
    M = len(src)
    if len(G) < 2 or M < 8: return None
    step = max(1, M // 400)
    ln = sorted({max(2, int(round(len(p.split()) * f))) for p in G for f in (0.8, 1.1, 1.45, 1.9)})
    if len(ln) > 10: ln = ln[::2]
    sp = [(a, a + n) for a in range(0, M, step) for n in ln if a + n <= M]
    if not sp: return None
    C = span_vecs(tok, model, G) @ span_vecs(tok, model, [" ".join(src[a:b]) for a, b in sp]).T
    m = [float(x) for x in C.max(1).values]
    return [round(sum(m) / len(m), 3), len(m)]


# ===== توزيع كل الترجمات على كلام الضيف سوا =====
# قبل: كل سطر لحاله، وأول ترجمة فيه مجبورة تبلّش مع أول كلمة بالسطر (حتى لو معناها بعد ثانية ونص).
# هلق: أحسن توزيع لكل الترجمات مع بعض، والكلام اللي ما إله ترجمة بيضل برّا.
# كلمات ملزوقة باللي بعدها (the, of, che, را…): البداية قبلها مش بعدها
FWORDS = set("""the a an of to in on at for with by from and or but as that which who whose where when if because so than then this these those my your his her its our their is are was were be been am will would can could should may might must do does did have has had not don't doesn't didn't won't can't i you he she it we they there i'm you're he's she's it's we're they're i've we've they've you've i'd i'll we'll what how why just no any some very about into
il lo la i gli le un uno una di a da in con su per tra fra e o ma che del dello della dei degli delle al alla ai alle dal dalla nel nella nei nelle sul sulla è sono ha hanno non d l si come se più
les des du de au aux et ou mais que qui dans en sur pour par avec ne pas est sont ont ce cette ces ses je tu elle nous vous ils elles
el los las unos unas del al y pero con por para sin sobre es son han sus como
der die das ein eine einen dem den und oder aber dass im auf für mit von zu zum zur ist sind hat haben nicht sich als wie wenn
و که از به در با برای را این آن تا یا هم است هر یک
של את על עם אל לא זה כי או גם אני הוא היא אנחנו הם
и в на с по к у о от до за из не что как а но это я мы он она они для
ve ile bir bu için de da ki""".split())
SPOT = dict(bs=0.149, bc=0.176, bg=0.029, be=0.66, fw=0.039, len=0.307, skip=0.005, out=0.12)
# نفس الأوزان لنموذج LaBSE (أرقامه بتتوحّد على نفس المقياس قبل)
SPOT_LB = dict(bs=0.19, bc=0.17, bg=0.04, be=0.35, fw=0.01, len=0.01, skip=0.03, out=0.12)


FA_VERB = re.compile("^(?:ن?م[یي]\u200c?\\w{2,}(?:م|د|ه)|است|هست|هستند|نیست|بود|بودند|شد|شدند|شده|کرد|کردند|کرده|کنند|کند|کنیم|بکنه|دارد|دارند|داریم|داد|دادند|گفت|گفتند|رفت|آمد|باشد|باشند)$")


def spot_vecs(tok, model, texts, lb):
    """معنى كل عبارة. المتشابهة بالطول سوا (أسرع بكتير)، وعلى معالج الرسوميات إذا في"""
    if not lb: return span_vecs(tok, model, texts)
    od = sorted(range(len(texts)), key=lambda i: len(texts[i]))
    out = [None] * len(texts)
    for a in range(0, len(od), 96):
        ix = od[a:a + 96]
        enc = tok([texts[i] for i in ix], return_tensors="pt", padding=True, truncation=True, max_length=96).to(model.device)
        with torch.no_grad(): v = model(**enc).pooler_output.float().cpu()
        for i, x in zip(ix, torch.nn.functional.normalize(v, dim=1)): out[i] = x
    return torch.stack(out)


def spot(tok, model, src, T, E, cues, rng, lb=False):
    """cues = نص كل ترجمة بالترتيب، T/E = بداية/نهاية كل كلمة، rng = [من،لـ] بالثواني لكل ترجمة (أو null).
    الخرج: رقم أول كلمة لكل ترجمة، أو null"""
    import numpy as np
    p, n, M = SPOT_LB if lb else SPOT, len(cues), len(src)
    MX = 18 if M < 700 else 13
    if n < 2 or M < n: return None
    eos = [bool(re.search(r"[.?!؟…][\"'”»)]*$", w)) for w in src]
    com = [bool(re.search(r"[,;:،؛][\"'”»)]*$", w)) for w in src]
    fw = [re.sub(r"[^\w']", "", w.lower().replace("’", "'")) in FWORDS for w in src]
    gap = [0.0] + [max(0.0, T[k] - E[k - 1]) for k in range(1, M)]
    B = np.zeros(M + 1)
    for k in range(1, M):
        v = p["bs"] if eos[k - 1] else p["bc"] if com[k - 1] else 0.0
        v += p["bg"] * min(1.0, max(0.0, (gap[k] - 0.1) / 0.4))
        if fw[k - 1] and not eos[k - 1] and not com[k - 1]: v -= p["fw"] * (1 - min(1.0, gap[k] / 0.4))
        B[k] = v
    # الفارسي: الفعل آخر الجملة، فالترجمة الجديدة بتبلّش بعده مش عليه. و«ها/های/را» لاحقة ما بتبلّش جملة
    if sum(1 for w in src if re.search("[یکگپچژ]", w) or w in ("را", "که", "این", "از")) >= max(2, 0.12 * M):
        vb = [bool(FA_VERB.match(re.sub(r"[^\w\u200c]", "", w))) for w in src]
        for k in range(1, M):
            if vb[k] or src[k] in ("ها", "های", "را"): B[k] -= p["bc"]
            elif vb[k - 1]: B[k] += p["bc"]
    B[0] = B[M] = p["bs"]
    sp = [(a, b) for a in range(M) for b in range(a, min(M, a + MX))]
    C = (spot_vecs(tok, model, cues, lb) @ spot_vecs(tok, model, [" ".join(src[a:b + 1]) for a, b in sp], lb).T).numpy()
    if not np.isfinite(C).all(): return None
    if lb: C = C / max(1e-6, float(C.std())) * 0.17
    sa, sb = np.array([a for a, _ in sp]), np.array([b for _, b in sp])
    cl = np.concatenate([[0], np.cumsum([len(w) + 1 for w in src])])
    al = np.array([len(c) for c in cues], float)
    LL = np.log((cl[sb + 1] - cl[sa])[None, :] / (al[:, None] * (cl[-1] / al.sum())))
    S = C - p["len"] * np.abs(LL) + B[sa][None, :] + p["be"] * B[sb + 1][None, :]
    # وقت المحرر بالسكربت: خارج مدى الجملة بغرامة بتزيد مع البُعد (مش منع: المحرر أحيانًا بيكسر الجملة بنصها)
    TT = np.array(T, float)
    for i, g in enumerate(rng or []):
        if g: S[i] -= p["out"] * np.minimum(6.0, np.maximum(0.0, np.maximum(g[0] - TT[sa], TT[sa] - g[1])))
    sk = [p["skip"] * (0.5 if fw[k] else 1.0) for k in range(M)]
    INF = -1e9
    best, bk = np.full((n + 1, M + 1), INF), np.full((n + 1, M + 1), -2, int)
    best[0, 0] = 0
    for k in range(1, M + 1): best[0, k] = best[0, k - 1] - sk[k - 1]
    by = [np.where(sb == j)[0] for j in range(M)]
    for i in range(1, n + 1):
        for j in range(1, M + 1):
            z = by[j - 1]; u = best[i - 1][sa[z]] + S[i - 1][z]; q = int(u.argmax()); v = best[i, j - 1] - sk[j - 1]
            if u[q] > v: best[i, j], bk[i, j] = u[q], sa[z[q]]
            else: best[i, j], bk[i, j] = v, -1
    if best[n, M] <= INF / 2: return None
    i, j, st, en = n, M, [0] * n, [0] * n
    while i > 0:
        w = int(bk[i, j])
        if w == -1: j -= 1; continue
        if w < 0: return None
        st[i - 1], en[i - 1] = w, j - 1
        i, j = i - 1, w
    for k in range(n):  # «to elect | a self-described»: الأدوات قبل الترجمة وما إلها صاحب ← معها
        lo = en[k - 1] + 1 if k else 0
        while st[k] > lo and fw[st[k] - 1] and not eos[st[k] - 1] and gap[st[k]] < 0.35: st[k] -= 1
    return st


def edges_main(tok, model, D, fout):
    """D: src, gaps, t (بداية كل كلمة), head/tail (أسطر)، from/to (وقت المحرر)"""
    src, T, gaps = [str(w) for w in D["src"]], D["t"], D["gaps"]
    M, R = 75, {}
    for key, head in (("head", True), ("tail", False)):
        P = D[key]
        if not P: continue
        c = min(range(len(T)), key=lambda i: abs(T[i] - D["from" if head else "to"]))
        lo = max(0, c - (32 if head else 43)); hi = min(len(src), lo + M)
        lo = max(0, hi - M)
        pri = [0.012 * max(0.0, abs(t - D["from" if head else "to"]) - 1.0) for t in T[lo:hi]]
        g = free_chain(tok, model, src[lo:hi], gaps[lo:hi], P, pri, head)
        if g: R[key] = [lo + g[0], lo + g[1], round(g[2], 3)]
    try:
        R["fit"] = fit_score(tok, model, src, [str(p) for p in D.get("all") or []])
    except Exception:
        R["fit"] = None
    json.dump(R, open(fout, "w"))


def main():
    mdir, fin, fout = sys.argv[1], sys.argv[2], sys.argv[3]
    D = json.load(open(fin, encoding="utf8"))
    src = [clean(w) for w in D["src"]]
    lines = [[clean(w) for w in str(t).split()] for t in D.get("lines") or []]
    tok = AutoTokenizer.from_pretrained(mdir)
    model = AutoModel.from_pretrained(mdir).eval()
    if D.get("edges"): return edges_main(tok, model, D, fout)
    if D.get("spot"):
        Z = D["spot"]
        A = ([str(w).strip() for w in Z["src"]], Z["s"], Z["e"], Z["cues"], Z.get("rng"), bool(Z.get("lb")))
        r = None
        if A[5] and torch.backends.mps.is_available():
            try: r = spot(tok, model.half().to("mps"), *A)
            except Exception: pass
            if r is None: model = model.to("cpu").float()
        r = r or spot(tok, model, *A)
        with open(fout, "w") as g: json.dump(r, g)
        return
    # الكلام كله بمرة (بقطع ~200 كلمة عشان حد الطول)
    S = []
    for a in range(0, len(src), 200):
        S.append(word_vecs(tok, model, src[max(0, a - 20):a + 200])[(a - max(0, a - 20)):])
    S = torch.cat(S) if S else torch.zeros(0, 1)
    A, owner = [], []
    for li, ws in enumerate(lines):
        v = word_vecs(tok, model, ws)
        for k in range(len(ws)):
            A.append(v[k]); owner.append((li, k))
    if not A or not len(src):
        json.dump([], open(fout, "w")); return
    A = torch.stack(A)
    raw = (A @ S.T).numpy()  # [N عربي × M كلام]
    N, M = raw.shape
    import numpy as np
    # CSLS: كلمات زي "is/a/that" بتشبه كل شي — منطرح متوسط أقرب جيرانها من الطرفين
    kk = min(5, M, N)
    rA = np.sort(raw, 1)[:, -kk:].mean(1)[:, None]
    rS = np.sort(raw, 0)[-kk:, :].mean(0)[None, :]
    sim = 2 * raw - rA - rS
    # أسامي: مقارنة نطق تقريبي (هيكل الحروف الساكنة) — «غادي» ↔ "Gatti"، «نتنياهو» ↔ "Netanyahu"
    def sk_ar(w):
        mp = {"ب":"b","ت":"t","ث":"t","ج":"g","ح":"h","خ":"k","د":"d","ذ":"d","ر":"r","ز":"z","س":"s","ش":"s","ص":"s","ض":"d","ط":"t","ظ":"z","غ":"g","ف":"f","ق":"k","ك":"k","ل":"l","م":"m","ن":"n","ه":"h","ة":"","ي":"","و":"","ا":"","أ":"","إ":"","آ":"","ى":"","ء":"","ئ":"","ؤ":"","ع":"","پ":"p","چ":"g","ڤ":"v","گ":"g"}
        w = re.sub(r"^(و|ف|ب|ل|ك)(?=\S{3,})", "", w)
        return "".join(mp.get(c, "") for c in w)
    def sk_la(w):
        w = w.lower()
        w = re.sub(r"ph", "f", w); w = re.sub(r"(ch|sh)", "s", w); w = re.sub(r"th", "t", w)
        w = re.sub(r"[aeiouy'’\W\d_]", "", w)
        w = w.replace("c", "k").replace("q", "k").replace("x", "ks").replace("j", "g").replace("w", "").replace("p", "b").replace("v", "f")
        return re.sub(r"(.)\1+", r"\1", w)
    from difflib import SequenceMatcher
    _cls = str.maketrans({"d": "t", "z": "s", "g": "k", "p": "b", "f": "b", "v": "b"})
    _sa, _sl = sk_ar, sk_la
    sk_ar = lambda w: re.sub(r"(.)\1+", r"\1", _sa(w).translate(_cls))
    sk_la = lambda w: re.sub(r"(.)\1+", r"\1", _sl(w).translate(_cls))
    a_sk = [sk_ar(lines[li][k]) for li, k in owner]
    s_cap = [bool(re.match(r"^[A-Z]", w)) for w in src]
    s_sk = [sk_la(w) for w in src]
    for i_ in range(N):
        if len(a_sk[i_]) < 2: continue
        for j_ in range(M):
            if not s_cap[j_] or len(s_sk[j_]) < 2: continue
            r_ = SequenceMatcher(None, re.sub(r"(.)\1+", r"\1", a_sk[i_].replace("p", "b")), s_sk[j_]).ratio()
            if r_ >= 0.6: sim[i_, j_] = max(sim[i_, j_], 0.5 + r_ * 0.5)
    # 🧠 كلمات تعلّمناها من تصليحات المونتير: «أراه» ↔ "see" … (lex = [[عربي منظّف, كلمة الكلام, عدد المرات]])
    lex = {}
    for it in D.get("lex") or []:
        try: lex[(str(it[0]), str(it[1]).lower())] = int(it[2])
        except Exception: pass
    if lex:
        def nar(w): return re.sub(r"[^\u0600-\u06FFA-Za-z0-9]", "", re.sub(r"[أإآ]", "ا", re.sub(r"[\u064B-\u0652\u0670\u0640]", "", w)))
        a_n = [nar(lines[li][k]) for li, k in owner]
        s_n = [re.sub(r"[\W_]", "", w.lower()) for w in src]
        for i_ in range(N):
            for j_ in range(M):
                c_ = lex.get((a_n[i_], s_n[j_]))
                if c_: sim[i_, j_] = max(sim[i_, j_], min(0.95, 0.7 + 0.1 * c_))
    # DP مونوتوني: match بياخد (sim - bias)، وتخطّي أي كلمة من الطرفين بكلفة صغيرة
    simIn, sim = sim, raw  # الحدود على التشابه الخام (أثبت للجمل)، وجوّا الجملة على المصحّح
    bias = float(np.median(sim)) + 0.05
    GAP_A, GAP_S = -0.02, -0.01
    sc = np.full((N + 1, M + 1), -1e9); bt = np.zeros((N + 1, M + 1), dtype=np.int8)
    sc[0, :] = np.arange(M + 1) * GAP_S; sc[:, 0] = np.arange(N + 1) * GAP_A
    for i in range(1, N + 1):
        for j in range(1, M + 1):
            m = sc[i - 1, j - 1] + (sim[i - 1, j - 1] - bias)
            a = sc[i - 1, j] + GAP_A
            s = sc[i, j - 1] + GAP_S
            if m >= a and m >= s: sc[i, j], bt[i, j] = m, 0
            elif a >= s: sc[i, j], bt[i, j] = a, 1
            else: sc[i, j], bt[i, j] = s, 2
    i, j, pairs = N, M, []
    while i > 0 and j > 0:
        b = bt[i, j]
        if b == 0: pairs.append((i - 1, j - 1)); i -= 1; j -= 1
        elif b == 1: i -= 1
        else: j -= 1
    pairs.reverse()
    per = {}
    for ai, sj in pairs:
        li, k = owner[ai]
        per.setdefault(li, []).append([k, sj, float(sim[ai, sj])])
    # كلمات من الكلام ما انربطت بين جملتين = غالباً آخر الجملة اللي قبل (الكلام متواصل)، فمنمدّ «to» لحد قبل الجملة الجاية
    spans = {li: [min(p[1] for p in P), max(p[1] for p in P)] for li, P in per.items() if P}
    order = sorted(spans)
    for a_, b_ in zip(order, order[1:]):
        if spans[b_][0] - spans[a_][1] > 1:
            spans[a_][1] = spans[b_][0] - 1
    # جوّا كل جملة: الترتيب بين اللغتين بيختلف («محارب عظيم» = "great warrior")، فكل كلمة عربية بتلاقي
    # أقرب كلمة بالمعنى جوّا حدود الجملة (اتجاهين: الأفضل لبعض)، وبعدين وقت بداية الكلمة = أبكر كلمة
    # من كلام الضيف بينها وبين الكلمتين اللي بعدها (عشان الكابشن يبلّش لما يبلّش المقطع المقلوب).
    lo_of = {}
    for li, ws in enumerate(lines):
        for k in range(len(ws)): lo_of[(li, k)] = None
    idx_of = {own: n for n, own in enumerate(owner)}
    res = []
    for li in range(len(lines)):
        if li not in spans: res.append({"l": li, "from": -1, "to": -1, "anchors": [], "keep": []}); continue
        f0, t0 = spans[li]
        rows = [idx_of[(li, k)] for k in range(len(lines[li]))]
        sub = simIn[rows][:, f0:t0 + 1]
        best_s = sub.argmax(1); best_a = sub.argmax(0)
        m = {}
        for k in range(len(rows)):
            j0 = int(best_s[k])
            if best_a[j0] == k or sub[k, j0] >= THR:
                m[k] = f0 + j0
        # مقاطع مقلوبة: البداية = أبكر كلمة بنافذة ٣ كلمات
        val = {}
        for k in m:
            cand = [m[x] for x in (k, k + 1, k + 2) if x in m]
            val[k] = min(cand)
        A_ = []
        last = f0 - 1
        for k in sorted(val):
            if val[k] >= last:
                A_.append([k, val[k]]); last = val[k]
        # أسامي ما بتنقسم: كلمة نطقها بيطابق اسم بالكلام (حرف كبير) + جارتها إذا كمان اسم أو ما إلها مقابل
        # واضح وما هي كلمة عربية عادية (و…/ال…/قصيرة) — «غادي آيزنكوت»، «دونالد ترمب»
        ws = lines[li]
        # الاسم ما بيبلّش بـ«ال» (المسلمين، الأمريكي)، والنسبة/الصفة بحرف كبير بالإنجليزي (Muslim, American) مش اسم
        NOTNAME = re.compile(r"^(muslims?|islamic|islam|americans?|arabs?|arabic|israelis?|palestinians?|jews?|jewish|christians?|republicans?|democrats?|democratic|europeans?|russians?|ukrainians?|iranians?|chinese|french|british|english|german|turkish|syrian|iraqi|lebanese|egyptian|sudanese|yemeni|gazan|hamas|congress|senate|house|god|constitution|white|black|supreme|court|president|minister|mayor|senator|representative|i)$", re.I)
        def _isname(k):
            if k not in m: return False
            sw, aw = src[m[k]], ws[k] if k < len(ws) else ""
            if not re.match(r"^[A-Z]", sw) or NOTNAME.match(re.sub(r"[^A-Za-z]", "", sw)): return False
            if re.match(r"^(ال|وال|بال|لل|فال|كال)", aw): return False
            return SequenceMatcher(None, a_sk[rows[k]], s_sk[m[k]]).ratio() >= 0.6
        isname = [_isname(k) for k in range(len(ws))]
        foreign = lambda k: 0 <= k < len(ws) and len(ws[k]) >= 3 and not re.match(r"^(و|ال|لل|بال|وال|فال)", ws[k]) and (k not in m or isname[k])
        keep, k = [], 0
        while k < len(ws):
            if isname[k] or (foreign(k) and (isname[k + 1] if k + 1 < len(ws) else False)):
                e = k
                while e + 1 < len(ws) and (isname[e + 1] or (foreign(e + 1) and (isname[e] or isname[min(e + 2, len(ws) - 1)]))) and e - k < 3:
                    e += 1
                if e > k: keep.append(" ".join(ws[k:e + 1]))
                k = e + 1
            else:
                k += 1
        res.append({"l": li, "from": f0, "to": t0, "anchors": A_, "keep": keep})
    # أسطر المحرر جوّا الجملة: كل سطر بيبلّش عند العبارة اللي بمعناه، والكلمات بتترتب حواليه
    rng, prt = D.get("rng") or [], D.get("parts") or []
    for R in res:
        li = R["l"]
        g = rng[li] if li < len(rng) else None
        if g: R["from"], R["to"] = int(g[0]), int(g[1])
        P = prt[li] if li < len(prt) else None
        if not P or len(P) < 2 or R["from"] < 0 or [w for p in P for w in p.split()] != str(D["lines"][li]).split(): continue
        try: cuts = part_cuts(tok, model, [str(w) for w in D["src"]], D.get("gaps"), P, R["from"], R["to"])
        except Exception as x: print("parts:", x, file=sys.stderr); cuts = None
        if not cuts: continue
        A_, k = R["anchors"], 0
        for p, c in zip(P, cuts):
            k += len(p.split())
            A_ = [q for q in A_ if (q[0] < k and q[1] < c) or (q[0] > k and q[1] >= c)] + [[k, c]]
        R["anchors"] = sorted(A_)
    json.dump(res, open(fout, "w", encoding="utf8"), ensure_ascii=False)


if __name__ == "__main__":
    main()
