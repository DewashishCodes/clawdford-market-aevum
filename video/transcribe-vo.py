import json, sys
from faster_whisper import WhisperModel
m = WhisperModel("base.en", device="cpu", compute_type="int8")
segs, _ = m.transcribe(sys.argv[1], word_timestamps=True)
words = [(w.start, w.end, w.word.strip()) for s in segs for w in s.words]
json.dump(words, open(sys.argv[2], "w"))
print(len(words))
