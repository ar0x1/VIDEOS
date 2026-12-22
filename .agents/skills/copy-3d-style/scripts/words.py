#!/usr/bin/env python3
"""Word timestamps for a voice file with a local whisper.cpp (whisper-cli). Nothing is sent online.

usage: WHISPER_MODEL=/path/to/ggml-base.en.bin words.py voice.wav > words.json
       -> [{"w": "He", "s": 0.12, "e": 0.30}, ...]
No whisper-cli? Use `npx hyperframes transcribe voice.wav` instead.
"""
import json, os, subprocess, sys, tempfile

MODEL = os.path.expanduser(os.environ.get("WHISPER_MODEL", ""))


def main(wav):
    if not MODEL or not os.path.exists(MODEL):
        sys.exit("Set WHISPER_MODEL to a whisper.cpp ggml model file (e.g. ggml-base.en.bin), or use `npx hyperframes transcribe`.")
    with tempfile.TemporaryDirectory() as tmp:
        w16 = os.path.join(tmp, "a.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-ar", "16000", "-ac", "1", w16], check=True)
        base = os.path.join(tmp, "out")
        subprocess.run(["whisper-cli", "-m", MODEL, "-f", w16, "-ml", "1", "-sow", "-oj", "-of", base, "-np"],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        segs = json.load(open(base + ".json"))["transcription"]
    words = []
    for s in segs:
        t = s["text"].strip()
        if not t:
            continue
        a, b = s["offsets"]["from"] / 1000, s["offsets"]["to"] / 1000
        if words and not t[0].isalnum():  # punctuation-only piece: glue to previous word
            words[-1]["w"] += t
            words[-1]["e"] = b
            continue
        words.append({"w": t, "s": round(a, 3), "e": round(b, 3)})
    json.dump(words, sys.stdout, indent=0)


if __name__ == "__main__":
    main(sys.argv[1])
