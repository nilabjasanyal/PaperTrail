
from pathlib import Path
from time import perf_counter

from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parents[2]
AUDIO_PATH = ROOT / "datasets" / "asr" / "test_meeting.wav"

MODEL_SIZE = "small"
DEVICE = "cuda"
COMPUTE_TYPE = "float16"

print("=" * 60)
print("PaperTrail - GPU ASR Test")
print("=" * 60)

print(f"Model: {MODEL_SIZE}")
print(f"Device: {DEVICE}")
print(f"Compute type: {COMPUTE_TYPE}")
print(f"Audio: {AUDIO_PATH}")

if not AUDIO_PATH.is_file():
    raise FileNotFoundError(AUDIO_PATH)

print("\nLoading model...")

start = perf_counter()

model = WhisperModel(
    MODEL_SIZE,
    device=DEVICE,
    compute_type=COMPUTE_TYPE,
)

print(f"Model loaded in {perf_counter() - start:.2f}s")

print("\nTranscribing audio...\n")

start = perf_counter()

segments, info = model.transcribe(
    str(AUDIO_PATH),
    beam_size=5,
    language="en",
    vad_filter=True,
    word_timestamps=True,
)

segments = list(segments)

elapsed = perf_counter() - start

print(f"Language: {info.language}")
print(f"Audio duration: {info.duration:.2f}s")

print("\nTRANSCRIPT")
print("-" * 60)

for segment in segments:
    print(
        f"[{segment.start:.2f}s - {segment.end:.2f}s] "
        f"{segment.text.strip()}"
    )

print("-" * 60)
print(f"Inference time: {elapsed:.2f}s")
print(f"Real-time factor: {elapsed / info.duration:.4f}")
print(f"Processing speed: {info.duration / elapsed:.2f}x real time")
print(f"Total segments: {len(segments)}")

if not segments:
    raise RuntimeError("No speech segments were detected.")

print("\nGPU ASR TEST PASSED")