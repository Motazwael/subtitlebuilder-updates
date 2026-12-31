#!/usr/bin/env python3
# Word-level forced alignment using Meta's MMS multilingual model (via torchaudio), for languages
# (like Arabic) that have no usable Montreal Forced Aligner model. Works on raw romanized phones
# instead of a fixed pronunciation dictionary, so there is no "word not in dictionary" failure mode.
#
# Usage: python3 mms_align.py <audio_wav_path> <transcript_txt_path> <output_json_path>
# Writes {"words": [{"s": start_sec, "e": end_sec, "t": word}, ...]} to output_json_path on success,
# or {"error": "..."} on failure. Always exits 0 so the caller can read the JSON either way.

import sys
import json
import traceback


def main():
    if len(sys.argv) < 4:
        print(json.dumps({"error": "usage: mms_align.py audio.wav transcript.txt out.json"}))
        sys.exit(0)

    audio_path, text_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]

    try:
        import torch
        import torchaudio
        import soundfile as sf
        import numpy as np
        from torchaudio.pipelines import MMS_FA as bundle
        import uroman as ur
    except Exception as e:
        _fail(out_path, "تعذّر تحميل مكتبات Python (torch/torchaudio/uroman/soundfile): " + str(e))
        return

    try:
        with open(text_path, "r", encoding="utf-8") as fh:
            raw_text = fh.read()
        words = [w for w in raw_text.split() if w.strip()]
        if not words:
            _fail(out_path, "النص فاضي بعد التقسيم إلى كلمات.")
            return

        device = torch.device("cpu")
        model = bundle.get_model(with_star=False)
        model.to(device)
        tokenizer = bundle.get_tokenizer()
        aligner = bundle.get_aligner()

        uroman = ur.Uroman()
        romanized = [uroman.romanize_string(w).lower().strip() for w in words]
        # the MMS aligner only knows a small latin+apostrophe alphabet; strip anything it can't
        # tokenize (romanization artifacts) so one odd character doesn't blank out a whole word.
        romanized = ["".join(ch for ch in w if ch.isalpha() or ch == "'") or "x" for w in romanized]

        # read via soundfile rather than torchaudio.load(): newer torchaudio versions route .load()
        # through TorchCodec, which needs its own separate (and heavier) install; soundfile avoids
        # that dependency entirely and is enough for plain WAV files.
        data, sr = sf.read(audio_path, dtype="float32", always_2d=True)  # (frames, channels)
        waveform = torch.from_numpy(np.ascontiguousarray(data.T))  # (channels, frames)
        if waveform.shape[0] > 1:
            waveform = waveform.mean(dim=0, keepdim=True)
        if sr != bundle.sample_rate:
            waveform = torchaudio.functional.resample(waveform, sr, bundle.sample_rate)

        with torch.inference_mode():
            emission, _ = model(waveform.to(device))
            token_spans = aligner(emission[0], tokenizer(romanized))

        num_frames = emission.size(1)
        ratio = waveform.size(1) / num_frames / bundle.sample_rate

        out_words = []
        for word, spans in zip(words, token_spans):
            if not spans:
                continue
            start = spans[0].start * ratio
            end = spans[-1].end * ratio
            out_words.append({"s": round(float(start), 3), "e": round(float(end), 3), "t": word})

        with open(out_path, "w", encoding="utf-8") as fh:
            json.dump({"words": out_words}, fh, ensure_ascii=False)
        print("OK: " + str(len(out_words)) + "/" + str(len(words)) + " كلمة")
    except Exception as e:
        _fail(out_path, str(e) + " | " + traceback.format_exc(limit=2).replace("\n", " / "))


def _fail(out_path, msg):
    try:
        with open(out_path, "w", encoding="utf-8") as fh:
            json.dump({"error": msg}, fh, ensure_ascii=False)
    except Exception:
        pass
    print("ERROR: " + msg)


if __name__ == "__main__":
    main()
