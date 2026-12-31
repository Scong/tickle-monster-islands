"""Records everything in lines.txt as small clips, and lists them in js/clips.js. Only new lines are recorded.

  python3.12 -m venv v && v/bin/pip install "kokoro>=0.9.4" "torch<2.9" soundfile   (and ffmpeg)
  node tools/lines.js > lines.txt
  v/bin/python tools/voice.py lines.txt          (0/4, 1/4 and so on after it: more at once, each doing a share)

The voice is Kokoro-82M (Apache 2.0), which runs on this computer. Letter sounds are not made here: they come from tools/sounds. Made-up words use the exact sounds in fakes.json.
"""
import json, pathlib, re, subprocess, sys, tempfile, warnings

warnings.filterwarnings("ignore")
ROOT = pathlib.Path(__file__).parent.parent
AUDIO = ROOT / "audio"
VOICE, SPEED = "af_heart", 0.85
FAKES = json.loads((ROOT / "tools/fakes.json").read_text())
SAY = {"live": "lˈɪv", "live.": "lˈɪv"}  # as in "I live here", the way the game teaches it
SOUNDS = ROOT / "tools/sounds"  # letter sounds, said by a person: /m/ is m.mp3
SYMBOLS = {"Ag", "Au", "Fe", "Gd", "Ir", "Na"}


def code_of(piece):  # the same as codeOf() in js/say.js
    h = 0x811C9DC5
    for c in piece:
        h = ((h ^ ord(c)) * 0x01000193) & 0xFFFFFFFF
    digits = ""
    while h:
        h, d = divmod(h, 36)
        digits = "0123456789abcdefghijklmnopqrstuvwxyz"[d] + digits
    return digits or "0"


def sounds_of(piece, g2p):
    if piece in FAKES:
        return FAKES[piece]
    if piece in SAY:
        return SAY[piece]
    if piece in SYMBOLS:
        piece = " ".join(piece.upper())
    return g2p(re.sub(r"starts with ([a-z])$", lambda m: "starts with " + m[1].upper() + ".", piece))[0]


def main():
    lines = pathlib.Path(sys.argv[1]).read_text().splitlines()
    codes = {code_of(x): x for x in lines}
    assert len(codes) == len(lines), "two lines share a name"
    part, parts = map(int, sys.argv[2].split("/")) if len(sys.argv) > 2 else (0, 1)
    todo = [(c, x) for i, (c, x) in enumerate(codes.items()) if i % parts == part and not (AUDIO / f"{c}.mp3").exists()]
    AUDIO.mkdir(exist_ok=True)
    if todo:
        import numpy as np, soundfile, torch
        from kokoro import KPipeline

        torch.set_num_threads(1)
        pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    for code, line in todo:
        if re.fullmatch(r"/[a-z]+/", line):
            out = AUDIO / f"{code}.mp3"
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", SOUNDS / f"{line[1:-1]}.mp3", "-ac", "1", "-b:a", "64k", out], check=True)
            continue
        sounds = sounds_of(line, pipe.g2p)
        if sounds[-1] not in ".?!…:”":
            sounds += "."
        wave = np.concatenate([r.audio.numpy() for r in pipe.generate_from_tokens(tokens=sounds, voice=VOICE, speed=SPEED)])
        loud = np.where(np.abs(wave) > 0.01 * np.abs(wave).max())[0]  # no long silence at either end
        wave = wave[max(0, loud[0] - 720) : loud[-1] + 2400]
        with tempfile.NamedTemporaryFile(suffix=".wav") as wav:
            soundfile.write(wav.name, wave / np.abs(wave).max() * 0.85, 24000)
            out = AUDIO / f"{code}.part"
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", wav.name, "-ac", "1", "-b:a", "32k", "-f", "mp3", out], check=True)
            out.rename(AUDIO / f"{code}.mp3")
    if parts == 1:
        for old in AUDIO.glob("*.mp3"):
            if old.stem not in codes:
                old.unlink()
        listed = " ".join(sorted(codes))
        (ROOT / "js/clips.js").write_text(f"// Made by tools/voice.py: the pieces that have a clip in audio/.\nconst CLIPS = new Set(\n  '{listed}'.split(' '),\n);\n")
    print("recorded", len(todo))


if __name__ == "__main__":
    main()
