# «الأذن التانية» للاقتباس: Qwen3-ASR بيسمع نفس صوت الضيف لحاله (رأي تاني جنب Whisper)،
# وإذا اللغة من لغات مودل التوقيت (11 لغة) Qwen3-ForcedAligner بيعطي وقت كل كلمة.
# الاستعمال: python qwen_ear.py <asr_dir> <aligner_dir|-> <in.wav> <out.json>
# الخرج: {"language": "English", "text": "...", "words": [{"t": "...", "s": 0.0, "e": 0.4}, ...], "device": "mps"}
import sys, json, gc, time
import torch
from qwen_asr import Qwen3ASRModel

ALIGN_LANGS = {"Chinese", "English", "Cantonese", "French", "German", "Italian", "Japanese", "Korean", "Portuguese", "Russian", "Spanish"}


def pick_device():
    if torch.cuda.is_available():  # ويندوز مع كرت NVIDIA
        return "cuda:0", torch.float16
    if torch.backends.mps.is_available():  # ماك Apple Silicon
        return "mps", torch.float16
    return "cpu", torch.float32


def main():
    asr_dir, al_dir, wav, out = sys.argv[1:5]
    dev, dt = pick_device()
    t0 = time.time()
    try:
        asr = Qwen3ASRModel.from_pretrained(asr_dir, dtype=dt, device_map=dev, max_inference_batch_size=1, max_new_tokens=1024)
        r = asr.transcribe(audio=wav, language=None)[0]
    except Exception as x:  # بعض العمليات مش مدعومة على MPS — منرجع للمعالج
        if dev == "cpu":
            raise
        print("mps failed, cpu:", x, file=sys.stderr)
        dev, dt = "cpu", torch.float32
        asr = Qwen3ASRModel.from_pretrained(asr_dir, dtype=dt, device_map=dev, max_inference_batch_size=1, max_new_tokens=1024)
        r = asr.transcribe(audio=wav, language=None)[0]
    lang, text = str(r.language or ""), str(r.text or "").strip()
    res = {"language": lang, "text": text, "words": [], "device": dev, "asr_sec": round(time.time() - t0, 1)}
    del asr
    gc.collect()
    if al_dir != "-" and text and lang in ALIGN_LANGS:
        # التوقيت إضافة: إذا فشل (MPS/CUDA مثلاً) منجرّب عالمعالج، وإذا فشل كمان منكتب التفريغ بدون أوقات بدل ما يضيع
        from qwen_asr import Qwen3ForcedAligner
        t1 = time.time()
        for adev, adt in ([(dev, dt), ("cpu", torch.float32)] if dev != "cpu" else [(dev, dt)]):
            try:
                al = Qwen3ForcedAligner.from_pretrained(al_dir, dtype=adt, device_map=adev)
                items = al.align(audio=wav, text=text, language=lang)[0]
                res["words"] = [{"t": str(w.text), "s": float(w.start_time), "e": float(w.end_time)} for w in items]
                res["align_sec"] = round(time.time() - t1, 1)
                break
            except Exception as x:
                print("align failed on %s: %s" % (adev, x), file=sys.stderr)
                res["words"] = []
    json.dump(res, open(out, "w", encoding="utf8"), ensure_ascii=False)


if __name__ == "__main__":
    main()
