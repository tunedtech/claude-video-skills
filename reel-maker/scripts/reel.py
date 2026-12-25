#!/usr/bin/env python3
"""reel-maker: script -> voice with word timings -> scenes -> self-check -> render.
Python 3.9+, standard library only. Needs Node.js 22+ and ffmpeg, plus an ElevenLabs key for your own videos (see references/setup.md).
The worked example comes with its voice already made, so it renders without a key.

  reel.py doctor                           check Node, ffmpeg, HyperFrames and your ElevenLabs key (never prints the key)
  reel.py new <video-dir> [--example NAME] start a video: the blank template, or a copy of an example (twenty-twenty-twenty)
  reel.py voice <video-dir>                ElevenLabs voice + the time of every word, then captions and timing into index.html
  reel.py captions <video-dir>             redo captions and timing from the saved voice (after editing line breaks or [brackets])
  reel.py snap <video-dir> [t1,t2,...]     check + stills + contact sheet + safe-zone sheet, for Claude to look at
  reel.py render <video-dir>               render the MP4, set loudness, then a cover, a 2 fps sheet, and the cut and still counts

Voice settings come from the SCRIPT.md frontmatter (voice, model, speed, stability, style, pauses). See references/voice.md.
"""
import base64, difflib, json, os, re, shutil, subprocess, sys, urllib.error, urllib.request, wave
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
TEMPLATE = SKILL / "assets" / "template"
EXAMPLES = SKILL / "examples"
KEY_FILE = Path.home() / ".config" / "elevenlabs" / "key"
NPX = shutil.which("npx") or "npx"     # npx.cmd on Windows

# Default voice: Brian, one of ElevenLabs' premade voices (works on the free plan). Change it per account in the
# playbook and copy it into each SCRIPT.md as `voice:`. Other premade picks: references/voice.md.
DEFAULTS = {"voice": "nPczCjzI2devNBz1zQrb", "model": "eleven_v4", "speed": 1.1, "stability": 0.45, "style": 0.0}
# Pause caps ("pauses: tight", the default): sentence gaps over 0.18 s shrink to 0.16 s, long beats over 0.45 s to 0.26 s,
# commas and breaths stay as spoken. `pauses: natural` keeps the take exactly as ElevenLabs made it.
MID, MID_CAP, LONG, LONG_CAP = 0.18, 0.16, 0.45, 0.26
MIN_PHRASE = 0.7       # a caption shorter than this merges into the next one, so nothing flashes
END_HOLD = 0.5         # the video ends this long after the last word (SCRIPT.md `end_hold:` changes it)
MASTER_LUFS = -14.0    # Instagram, TikTok and YouTube all play back near -14 LUFS
# Safe zones on 1080x1920 (Instagram Reels and TikTok draw their own buttons and text over these)
SAFE = {"top": 220, "bottom": 1500, "rail_x": 940, "rail_top": 1000, "rail_bottom": 1500}
# Sound effects are made on this machine with ffmpeg the first time they're used, so there's nothing to license.
SFX = {
    "pop":    ("aevalsrc='0.55*sin(2*PI*(560+420*exp(-28*t))*t)*exp(-24*t)':s=44100:d=0.2", 0.35),
    "tick":   ("aevalsrc='0.45*sin(2*PI*1900*t)*exp(-70*t)':s=44100:d=0.09", 0.3),
    "thud":   ("aevalsrc='0.9*sin(2*PI*(85+70*exp(-22*t))*t)*exp(-13*t)':s=44100:d=0.4", 0.35),
    "swoosh": ("anoisesrc=d=0.45:c=pink:a=0.6:r=44100,highpass=f=500,lowpass=f=3500,afade=t=in:d=0.22,afade=t=out:st=0.22:d=0.23", 0.25),
    "ding":   ("aevalsrc='0.4*(sin(2*PI*1320*t)+0.5*sin(2*PI*1980*t))*exp(-6*t)':s=44100:d=0.9", 0.25),
}


# ---------------------------------------------------------------- small helpers
def run(cmd, cwd=None, check=True, quiet=False):
    if not quiet:
        print("$", " ".join(str(c) for c in cmd), flush=True)
    return subprocess.run([str(c) for c in cmd], cwd=cwd, check=check)


def probe_duration(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]).decode())


def hf(proj):
    """The HyperFrames CLI, at the version `new` pinned in the project's package.json (so renders stay reproducible)."""
    ver = "latest"
    pj = Path(proj) / "package.json"
    if pj.exists():
        m = re.search(r"hyperframes@([0-9][\w.\-]*)", pj.read_text())
        if m:
            ver = m.group(1)
    return [NPX, "--yes", f"hyperframes@{ver}"]


def project(p):
    p = Path(p).expanduser().resolve()
    if not (p / "SCRIPT.md").exists():
        sys.exit(f"No SCRIPT.md in {p}. Start a project with `reel.py new {p}` first.")
    return p


# ---------------------------------------------------------------- SCRIPT.md
def parse_script(path):
    """SCRIPT.md: --- frontmatter ---, then `# Heading` lines start chapters; every other line is ONE caption phrase.
    [brackets] highlight key words. {shown|spoken} shows one thing and says another. `>` lines are notes, except
    `> beat` (a short pause after the line above) and `> sfx NAME @word[#n] [+0.1] [v=0.3]` (a sound on a word)."""
    text = Path(path).read_text()
    meta = {}
    m = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    if m:
        for ln in m.group(1).splitlines():
            if ":" in ln and not ln.strip().startswith("#"):
                k, v = ln.split(":", 1)
                meta[k.strip()] = v.split(" #")[0].strip()
        text = text[m.end():]
    chapters, phrases, sfx = [], [], []
    cur = "Hook"
    for raw in text.splitlines():
        ln = raw.strip()
        ms = re.match(r"^>\s*sfx\s+([\w-]+)\s+@([\w.'-]+)(?:#(\d+))?\s*([+-][0-9.]+)?(?:\s*v=([0-9.]+))?", ln)
        if ms:
            sfx.append({"name": ms.group(1), "word": ms.group(2), "n": int(ms.group(3) or 1),
                        "off": float(ms.group(4) or 0), "vol": float(ms.group(5)) if ms.group(5) else None})
            continue
        if re.match(r"^>\s*beat\b", ln) and phrases:
            phrases[-1]["beat"] = True
            continue
        if not ln or ln.startswith(">") or ln.startswith("<!--"):
            continue
        if ln.startswith("#"):
            cur = ln.lstrip("#").strip()
            chapters.append({"name": cur, "first_phrase": len(phrases)})
            continue
        aliases = []

        def _alias(mm):
            aliases.append(mm.group(1).strip() + mm.group(3))
            sp = mm.group(2).split()
            sp[-1] += mm.group(3)
            return " ".join([f"\x01{len(aliases) - 1}\x01{sp[0]}"] + [f"\x02{x}" for x in sp[1:]])
        ln = re.sub(r"\{([^|{}]+)\|([^{}]+)\}([,.!?;:]*)", _alias, ln)
        toks, hl = [], False
        for t in ln.split():
            opens, closes = t.startswith("["), "]" in t
            w = t.replace("[", "").replace("]", "")
            if opens:
                hl = True
            tok = {"w": w, "hl": hl}
            ma = re.match(r"\x01(\d+)\x01(.*)", w)
            if ma:
                tok["w"], tok["d"] = ma.group(2), aliases[int(ma.group(1))]
            elif w.startswith("\x02"):
                tok["w"], tok["skip"] = w[1:], True
            toks.append(tok)
            if closes:
                hl = False
        phrases.append({"chapter": cur, "w": toks})
    if not phrases:
        sys.exit(f"{path} has no spoken lines.")
    return meta, chapters, phrases, sfx


def settings(meta):
    s = dict(DEFAULTS)
    for k in ("voice", "model"):
        if meta.get(k):
            s[k] = meta[k]
    for k in ("speed", "stability", "style"):
        if meta.get(k):
            s[k] = float(meta[k])
    s["pauses"] = (meta.get("pauses") or "tight").lower()
    return s


# ---------------------------------------------------------------- ElevenLabs
def eleven_keys():
    """$ELEVENLABS_API_KEY first, then ~/.config/elevenlabs/key (one key per line, # comments allowed)."""
    keys = [os.environ["ELEVENLABS_API_KEY"].strip()] if os.environ.get("ELEVENLABS_API_KEY", "").strip() else []
    if KEY_FILE.exists():
        keys += [ln.split("#")[0].strip() for ln in KEY_FILE.read_text().splitlines() if ln.split("#")[0].strip()]
    return list(dict.fromkeys(keys))


def eleven_tts(text, s):
    """One call to ElevenLabs' with-timestamps endpoint: the audio plus the start and end time of every character.
    Tries each key in turn and moves on when one is out of credits, rate-limited or invalid."""
    keys = eleven_keys()
    if not keys:
        sys.exit("No ElevenLabs key. Put yours in ~/.config/elevenlabs/key (see references/setup.md) and run this again.")
    body = json.dumps({"text": text, "model_id": s["model"],
                       "voice_settings": {"stability": s["stability"], "similarity_boost": 0.8, "style": s["style"]}}).encode()
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{s['voice']}/with-timestamps?output_format=mp3_44100_128"
    for i, key in enumerate(keys, 1):
        req = urllib.request.Request(url, data=body, headers={"xi-api-key": key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            detail = e.read().decode(errors="replace")[:240]
            if e.code in (401, 402, 403, 429) and i < len(keys):
                print(f"ElevenLabs key #{i} didn't work ({e.code}); trying key #{i + 1}")
                continue
            hint = ""
            if "paid_plan_required" in detail or "library" in detail.lower():
                hint = "\nThis voice needs a paid ElevenLabs plan. Pick a premade voice (references/voice.md) or upgrade."
            elif e.code == 401:
                hint = "\nThe key was refused. Copy it again from elevenlabs.io → Developers → API keys."
            elif e.code == 402 or "quota" in detail.lower():
                hint = "\nOut of ElevenLabs credits for this month."
            sys.exit(f"ElevenLabs said no ({e.code}): {detail}{hint}")
        except urllib.error.URLError as e:
            sys.exit(f"Couldn't reach ElevenLabs ({e.reason}). Check the internet connection and run this again.")


def words_from_alignment(al):
    """Characters with times -> [[start, end, word], ...] (a word is everything between two spaces)."""
    words, cur, s0, e0 = [], "", None, None
    for c, st, en in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if c.isspace():
            if cur:
                words.append([s0, e0, cur])
                cur = ""
            continue
        if not cur:
            s0 = st
        cur += c
        e0 = en
    if cur:
        words.append([s0, e0, cur])
    return words


# ---------------------------------------------------------------- audio
def silences(wav, min_len, noise="-38dB"):
    r = subprocess.run(["ffmpeg", "-nostats", "-i", str(wav), "-af", f"silencedetect=noise={noise}:d={min_len}", "-f", "null", "-"],
                       capture_output=True, text=True)
    starts = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", r.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", r.stderr)]
    return list(zip(starts, ends))


def tighten(wav):
    """Shorten long pauses from their middle, so the line flows instead of stopping after every sentence.
    Returns the cuts as (start, end) in the old timeline, so word times can follow."""
    cuts = []
    for a, b in silences(wav, MID):
        if a < 0.05:
            continue                              # leave the lead-in alone
        gap = b - a
        excess = gap - (LONG_CAP if gap >= LONG else MID_CAP)
        if excess > 0.01:
            mid = (a + b) / 2
            cuts.append((mid - excess / 2, mid + excess / 2))
    if not cuts:
        return []
    with wave.open(str(wav), "rb") as w:
        params, rate = w.getparams(), w.getframerate()
        width = w.getsampwidth() * w.getnchannels()
        data = w.readframes(w.getnframes())
    out, pos = bytearray(), 0
    for a, b in cuts:
        ia, ib = int(a * rate) * width, int(b * rate) * width
        out += data[pos:ia]
        pos = ib
    out += data[pos:]
    with wave.open(str(wav), "wb") as w:
        w.setparams(params)
        w.writeframes(bytes(out))
    return cuts


def remap(t, cuts):
    """A time in the untrimmed take -> the same moment after the cuts."""
    shift = 0.0
    for a, b in cuts:
        if t >= b:
            shift += b - a
        elif t > a:
            return a - shift                      # inside a cut: snap to where the cut now is
        else:
            break
    return t - shift


def pacing_report(wav):
    gaps = [b - a for a, b in silences(wav, 0.12)][1:]
    total = probe_duration(wav)
    sil = sum(gaps) / total * 100 if total else 0
    long_ = sum(1 for g in gaps if g > 0.3)
    ok = sil <= 10 and long_ <= 3
    print(f"Pacing: {sil:.0f}% silence, {long_} gaps over 0.3 s, longest {max(gaps, default=0):.2f} s -> "
          + ("flows well" if ok else "drags: chain sentences with 'and' / 'so' in the script (references/script.md, Flow)"))


def loudness(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "loudnorm=print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    return json.loads(r.stderr[r.stderr.rindex("{"):r.stderr.rindex("}") + 1])


def polish(wav):
    """Light compression and a fixed level, so the voice sits forward like other reels."""
    tmp = Path(wav).with_suffix(".pol.wav")
    run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af",
         "highpass=f=70,acompressor=threshold=0.1:ratio=3:attack=5:release=90:makeup=1.6,loudnorm=I=-16:TP=-1.5:LRA=7",
         "-ar", "44100", "-ac", "1", tmp], quiet=True)
    tmp.replace(wav)


def make_sfx(proj, name):
    if name not in SFX:
        sys.exit(f"Unknown sound '{name}'. Available: {', '.join(SFX)}")
    out = proj / "assets" / "sfx" / f"{name}.mp3"
    if not out.exists():
        out.parent.mkdir(parents=True, exist_ok=True)
        run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", SFX[name][0], "-af", "alimiter=limit=0.9", "-ac", "1",
             "-c:a", "libmp3lame", "-q:a", "2", out], quiet=True)
    return out


# ---------------------------------------------------------------- commands
def cmd_doctor():
    ok = True
    try:
        v = subprocess.check_output([shutil.which("node") or "node", "--version"]).decode().strip()
        major = int(v.lstrip("v").split(".")[0])
        print(f"{'OK ' if major >= 22 else 'FIX'} Node.js {v}" + ("" if major >= 22 else " (HyperFrames needs 22 or newer: nodejs.org)"))
        ok &= major >= 22
    except Exception:
        print("FIX Node.js not found. Install Node.js 22 or newer from nodejs.org.")
        ok = False
    for tool in ("ffmpeg", "ffprobe"):
        found = shutil.which(tool)
        print(f"{'OK ' if found else 'FIX'} {tool}" + ("" if found else " not found (macOS: brew install ffmpeg; Windows: winget install --id Gyan.FFmpeg; Linux: sudo apt install ffmpeg)"))
        ok &= bool(found)
    if ok:
        r = subprocess.run([NPX, "--yes", "hyperframes@latest", "--version"], capture_output=True, text=True)
        ver = (r.stdout.strip().splitlines() or ["?"])[-1]
        print(f"{'OK ' if r.returncode == 0 else 'FIX'} HyperFrames {ver if r.returncode == 0 else 'did not run: ' + r.stderr.strip()[:160]}")
        ok &= r.returncode == 0
        if r.returncode == 0:
            d = subprocess.run([NPX, "--yes", "hyperframes@latest", "doctor", "--json"], capture_output=True, text=True)
            try:   # only Chrome matters here; HyperFrames also lists optional extras (Docker, local TTS, music) as not ok
                checks = json.loads(d.stdout[d.stdout.index("{"):]).get("checks", [])
                chrome = next((c for c in checks if str(c.get("name", "")).lower() == "chrome"), None)
            except Exception:
                chrome = None
            if chrome is not None and not chrome.get("ok"):
                print("FIX HyperFrames can't find Chrome. Run: npx hyperframes browser ensure")
                ok = False
            elif chrome is not None:
                print("OK  Chrome for rendering")
    keys = eleven_keys()
    if not keys:   # not a FIX: the example comes with its voice, so only the person's own videos need a key
        print("--  No ElevenLabs key yet. The example renders without one; your own videos need it (references/setup.md, step 4)")
    else:
        try:
            req = urllib.request.Request("https://api.elevenlabs.io/v1/user/subscription", headers={"xi-api-key": keys[0]})
            d = json.load(urllib.request.urlopen(req, timeout=20))
            left = d["character_limit"] - d["character_count"]
            low = left < 400
            print(f"{'LOW' if low else 'OK '} ElevenLabs key works ({d.get('tier')} plan, {left:,} credits left; a 60-word reel uses about 350)"
                  + (" - not enough for one reel until the credits reset" if low else ""))
        except urllib.error.HTTPError as e:
            print(f"FIX ElevenLabs refused the key ({e.code}). Copy it again from elevenlabs.io → Developers → API keys.")
            ok = False
        except Exception as e:
            print(f"?   Couldn't check the ElevenLabs key ({str(e)[:80]})")
    print("\nAll set." if ok else "\nFix the lines marked FIX, then run doctor again.")


def cmd_new(dest, example=None):
    dest = Path(dest).expanduser().resolve()
    if dest.exists() and any(dest.iterdir()):
        sys.exit(f"{dest} already has files in it. Pick a new folder.")
    src = TEMPLATE
    if example:
        src = EXAMPLES / example
        if not src.is_dir():
            sys.exit(f"No example called {example}. Examples: {', '.join(p.name for p in EXAMPLES.iterdir() if p.is_dir())}")
    dest.parent.mkdir(parents=True, exist_ok=True)
    # HyperFrames' own scaffold: package.json (pins the CLI version), hyperframes.json, meta.json, CLAUDE.md
    run([NPX, "--yes", "hyperframes@latest", "init", dest.name, "--non-interactive", "--resolution", "portrait"], cwd=dest.parent)
    for f in src.iterdir():
        if f.name.startswith(".") or f.name in ("renders", "snapshots"):
            continue
        if f.is_dir():
            shutil.copytree(f, dest / f.name, dirs_exist_ok=True)
        else:
            shutil.copy(f, dest / f.name)
    print(f"\nNew video at {dest}\nNext: write SCRIPT.md, then `reel.py voice {dest}`")


def cmd_voice(proj):
    proj = project(proj)
    meta, chapters, phrases, _ = parse_script(proj / "SCRIPT.md")
    s = settings(meta)
    assets = proj / "assets"
    assets.mkdir(exist_ok=True)
    # Line breaks in SCRIPT.md are caption breaks, not pauses. A `> beat` adds a paragraph break, which the voice reads as a short pause.
    text = "".join(" ".join(t["w"] for t in p["w"]) + ("\n\n" if p.get("beat") else " ") for p in phrases).strip()
    mp3, alf, sigf = assets / "vo.mp3", assets / "vo.align.json", assets / "vo.tts.json"
    sig = json.dumps([text, s["voice"], s["model"], s["stability"], s["style"]])
    if mp3.exists() and alf.exists() and sigf.exists() and sigf.read_text() == sig:
        print("Reusing the saved ElevenLabs take (script and voice unchanged, so no credits used)")
        al = json.loads(alf.read_text())
    else:
        print(f"ElevenLabs: voice {s['voice']}, model {s['model']}, {len(text)} characters")
        d = eleven_tts(text, s)
        mp3.write_bytes(base64.b64decode(d["audio_base64"]))
        al = d.get("alignment") or d.get("normalized_alignment")
        alf.write_text(json.dumps(al))
        sigf.write_text(sig)
    words = words_from_alignment(al)
    # Speed is applied afterwards with a pitch-safe time stretch, the same way for every model (Eleven v4 ignores the speed setting).
    wav, sp = assets / "vo.wav", s["speed"]
    af = ["-af", f"atempo={sp}"] if abs(sp - 1.0) > 0.01 else []
    run(["ffmpeg", "-v", "error", "-y", "-i", mp3, *af, "-ac", "1", "-ar", "44100", wav], quiet=True)
    words = [[a / sp, b / sp, w] for a, b, w in words]
    before = probe_duration(wav)
    cuts = tighten(wav) if s["pauses"] != "natural" else []
    words = [[round(remap(a, cuts), 3), round(remap(b, cuts), 3), w] for a, b, w in words]
    print(f"Voice: {before:.1f} s" + (f" -> {probe_duration(wav):.1f} s after shortening {len(cuts)} pauses" if cuts else ""))
    pacing_report(wav)
    polish(wav)
    (assets / "words.json").write_text(json.dumps(words))
    print(f"{len(words)} words timed ({len(words) / probe_duration(wav):.1f} words a second)\n")
    cmd_captions(proj)


def align(phrases, words):
    """Give every script word a start time. Matches on letters, so 'Wi-Fi' vs 'WiFi' or split numbers still line up."""
    flat = [t for p in phrases for t in p["w"]]
    norm = lambda x: re.sub(r"[^a-z0-9]", "", x.lower())
    s_chars, s_idx = [], []
    for i, t in enumerate(flat):
        for ch in norm(t["w"]):
            s_chars.append(ch)
            s_idx.append(i)
    w_chars, w_time = [], []
    for st, en, txt in words:
        n = norm(txt)
        for k, ch in enumerate(n):
            w_chars.append(ch)
            w_time.append(st + (en - st) * k / max(1, len(n)))
    sm = difflib.SequenceMatcher(None, s_chars, w_chars, autojunk=False)
    t_of = [None] * len(s_chars)
    for a, b, size in sm.get_matching_blocks():
        for k in range(size):
            t_of[a + k] = w_time[b + k]
    starts = [None] * len(flat)
    for ci, ti in enumerate(s_idx):
        if starts[ti] is None and t_of[ci] is not None:
            starts[ti] = t_of[ci]
    known = [i for i, v in enumerate(starts) if v is not None]
    if not known:
        sys.exit("Couldn't match the script to the voice. Is SCRIPT.md the text that was spoken? Run `voice` again.")
    for i in range(len(starts)):
        if starts[i] is None:
            prev = max([k for k in known if k < i], default=None)
            nxt = min([k for k in known if k > i], default=None)
            if prev is None:
                starts[i] = starts[nxt]
            elif nxt is None:
                starts[i] = starts[prev] + 0.3 * (i - prev)
            else:
                starts[i] = starts[prev] + (starts[nxt] - starts[prev]) * (i - prev) / (nxt - prev)
    k = 0
    for p in phrases:
        for t in p["w"]:
            t["t"] = round(starts[k], 2)
            k += 1


def patch_clip(html, cid, start, dur):
    pat = rf'(<[^>]*\bid="{re.escape(cid)}"[^>]*>)'
    m = re.search(pat, html)
    if not m:
        return html
    tag = m.group(1)
    tag2 = re.sub(r'data-start="[0-9.]+"', f'data-start="{round(start, 2)}"', tag)
    tag2 = re.sub(r'data-duration="[0-9.]+"', f'data-duration="{round(dur, 2)}"', tag2)
    return html.replace(tag, tag2, 1)


def cmd_captions(proj):
    proj = project(proj)
    meta, chapters, phrases, sfx = parse_script(proj / "SCRIPT.md")
    wf, wav = proj / "assets" / "words.json", proj / "assets" / "vo.wav"
    if not wf.exists() or not wav.exists():
        sys.exit("No voice yet. Run `reel.py voice` first.")
    words = json.loads(wf.read_text())
    vo = probe_duration(wav)
    align(phrases, words)
    # chapter starts
    chap = []
    for c in chapters:
        if c["first_phrase"] < len(phrases):
            chap.append({"name": c["name"], "t": max(0.0, round(phrases[c["first_phrase"]]["w"][0]["t"] - 0.06, 2))})
    if not chap or chap[0]["t"] > 0.3:
        chap.insert(0, {"name": "Hook", "t": 0.0})
    chap[0]["t"] = 0.0
    last_end = max(w[1] for w in words)
    duration = round(max(vo, last_end + float(meta.get("end_hold", END_HOLD))), 2)
    # end card: starts on the word "follow" in the last chapter, when SCRIPT.md has a handle and index.html has #end
    html_p = proj / "index.html"
    html = html_p.read_text()
    end_t = None
    if meta.get("handle") and 'id="end"' in html:
        last_ch = phrases[-1]["chapter"]
        fol = [t["t"] for p in phrases if p["chapter"] == last_ch for t in p["w"] if t["w"].lower().startswith("follow")]
        end_t = round((fol[0] if fol else last_end + 0.1) - 0.06, 2)
        duration = round(max(duration, end_t + 1.6), 2)
    # captions: one phrase per SCRIPT.md line, short ones merged
    caps = []
    for i, p in enumerate(phrases):
        st = max(0.0, p["w"][0]["t"] - 0.06)
        en = (phrases[i + 1]["w"][0]["t"] - 0.06) if i + 1 < len(phrases) else duration
        caps.append({"s": round(st, 2), "e": round(en, 2), "chapter": p["chapter"],
                     "w": [{"w": t.get("d", t["w"]), "t": t["t"], "hl": t["hl"]} for t in p["w"] if not t.get("skip")]})
    merged = []
    for c in caps:
        if merged and merged[-1]["e"] - merged[-1]["s"] < MIN_PHRASE and merged[-1]["chapter"] == c["chapter"]:
            merged[-1]["w"] += c["w"]
            merged[-1]["e"] = c["e"]
        else:
            merged.append(c)
    caps = [c for c in merged if c["e"] - c["s"] > 0.05]
    timing = {"duration": duration, "vo": round(vo, 2), "end": end_t, "chapters": chap,
              "meta": {k: v for k, v in meta.items() if k in ("handle", "tagline", "title", "accent")}}
    (proj / "assets" / "captions.json").write_text(json.dumps(caps))
    (proj / "assets" / "timing.json").write_text(json.dumps(timing, indent=1))
    # inject into index.html
    html = re.sub(r"/\*CAPS\*/.*?/\*END_CAPS\*/", lambda _: "/*CAPS*/" + json.dumps(caps) + "/*END_CAPS*/", html, flags=re.S)
    html = re.sub(r"/\*TIMING\*/.*?/\*END_TIMING\*/", lambda _: "/*TIMING*/" + json.dumps(timing) + "/*END_TIMING*/", html, flags=re.S)
    html = patch_clip(html, "root", 0, duration)
    html = patch_clip(html, "vo", 0, vo)
    for cid in ("ground", "hero", "caps", "fx"):
        html = patch_clip(html, cid, 0, duration)
    # optional per-chapter clips: id="s0" is the first chapter, "s1" the second, and so on
    bounds = [c["t"] for c in chap[1:]] + [end_t if end_t is not None else duration]
    for i, c in enumerate(chap):
        html = patch_clip(html, f"s{i}", c["t"], bounds[i] - c["t"] + 0.1)
    if end_t is not None:
        html = patch_clip(html, "end", end_t, duration - end_t)
    # sound effects from `> sfx name @word` lines
    flatw = [w for c in caps for w in c["w"]]

    def word_t(word, n):
        k = 0
        for w in flatw:
            if re.sub(r"[^a-z0-9]", "", w["w"].lower()) == re.sub(r"[^a-z0-9]", "", word.lower()):
                k += 1
                if k == n:
                    return w["t"]
        print(f"  ! sfx word not found: {word}#{n}")
        return None
    ev = []
    for e in sfx:
        t = float(e["word"]) if re.fullmatch(r"[0-9.]+", e["word"]) else word_t(e["word"], e["n"])
        if t is not None and t + e["off"] < duration - 0.1:
            make_sfx(proj, e["name"])
            ev.append((e["name"], max(0.0, round(t + e["off"], 2)), e["vol"] if e["vol"] is not None else SFX[e["name"]][1]))
    lane = {n: 10 + i for i, n in enumerate(SFX)}
    tags = "\n".join(f'      <audio id="sfx{i}" src="assets/sfx/{n}.mp3" data-start="{t}" data-duration="0.9" data-track-index="{lane[n]}" data-volume="{v}"></audio>'
                     for i, (n, t, v) in enumerate(sorted(ev, key=lambda x: x[1])))
    html = re.sub(r"<!--SFX-->.*?<!--END_SFX-->", lambda _: "<!--SFX-->\n" + tags + ("\n      " if tags else "") + "<!--END_SFX-->", html, flags=re.S)
    html_p.write_text(html)
    # the timing sheet Claude builds against
    print(f"Duration {duration} s (voice {vo:.2f} s){'' if end_t is None else f', end card at {end_t} s'}, {len(ev)} sounds")
    print("CHAPTERS:")
    for c in chap:
        print(f"  {c['t']:6.2f}  {c['name']}")
    print("PHRASES (start-end  text, *highlighted*):")
    for c in caps:
        print(f"  {c['s']:6.2f}-{c['e']:6.2f}  " + " ".join(("*" + w["w"] + "*") if w["hl"] else w["w"] for w in c["w"]))
    print("\nEvery word's time is in assets/captions.json. In the scenes, use at(\"word\") instead of typing times.")


def tile(frames, out, cols, width, overlay=False):
    """Contact sheet from PNG frames; with overlay=True each frame gets the safe zones drawn on it."""
    tmp = out.parent / ("_safe" if overlay else "_tile")
    shutil.rmtree(tmp, ignore_errors=True)
    tmp.mkdir()
    S = SAFE
    boxes = (f"drawbox=x=0:y=0:w=iw:h={S['top']}:color=red@0.35:t=fill,"
             f"drawbox=x=0:y={S['bottom']}:w=iw:h=ih-{S['bottom']}:color=red@0.35:t=fill,"
             f"drawbox=x={S['rail_x']}:y={S['rail_top']}:w=iw-{S['rail_x']}:h={S['rail_bottom'] - S['rail_top']}:color=red@0.35:t=fill,"
             f"drawbox=x=60:y=400:w=880:h=860:color=lime@0.9:t=5,") if overlay else ""
    for i, f in enumerate(frames):
        run(["ffmpeg", "-v", "error", "-y", "-i", f, "-vf", f"scale=1080:1920,{boxes}scale={width}:-2", tmp / f"f{i:03d}.png"], quiet=True)
    rows = -(-len(frames) // cols)
    run(["ffmpeg", "-v", "error", "-y", "-i", tmp / "f%03d.png", "-vf", f"tile={cols}x{rows}:padding=6:color=white", "-frames:v", "1", out], quiet=True)
    shutil.rmtree(tmp, ignore_errors=True)


def cmd_snap(proj, times=None):
    proj = project(proj)
    tj = proj / "assets" / "timing.json"
    if not tj.exists():
        sys.exit("No timing yet. Run `reel.py voice` first.")
    t = json.loads(tj.read_text())
    if not times:
        pts = [c["t"] for c in t["chapters"]] + ([t["end"]] if t.get("end") else []) + [t["duration"]]
        ts = [0.0, 0.5, 1.0, 2.0]
        for a, b in zip(pts, pts[1:]):
            ts += [a + 0.6, (a + b) / 2]
        ts.append(t["duration"] - 0.3)
        times = ",".join(str(round(x, 2)) for x in sorted(set(round(x, 2) for x in ts)) if 0 <= x < t["duration"])
    snaps = proj / "snapshots"
    shutil.rmtree(snaps, ignore_errors=True)
    r = subprocess.run(hf(proj) + ["check", "--json"], cwd=proj, capture_output=True, text=True)
    try:
        rep = json.loads(r.stdout[r.stdout.index("{"):])
        errs = [f for f in rep.get("findings", []) if f.get("severity") == "error"]
        print(f"check: {'OK' if rep.get('ok') else 'problems'} ({len(errs)} errors)")
        for f in errs[:12]:
            print(f"  ! {f.get('code')}: {f.get('message', '')[:160]}" + (f"\n    Fix: {f['fix'][:160]}" if f.get("fix") else ""))
    except Exception:
        print((r.stdout + r.stderr)[-1500:])
    run(hf(proj) + ["snapshot", "--at", times, "--no-end", "-o", "snapshots"], cwd=proj)
    frames = sorted(snaps.glob("*.png"), key=lambda p: p.stat().st_mtime)
    frames = sorted(frames, key=lambda p: [float(x) for x in re.findall(r"[0-9]+(?:\.[0-9]+)?", p.stem)][-1:] or [0])
    if not frames:
        sys.exit("No stills came out. Run the snapshot command above by hand to see the error.")
    tile(frames, snaps / "contact.jpg", 5, 270)
    tile(frames, snaps / "safe.jpg", 5, 270, overlay=True)
    print(f"\nTimes: {times}")
    print(f"Look at {snaps / 'contact.jpg'} (every still) and {snaps / 'safe.jpg'} (red = covered by the app, green = main action).")
    print("Open single stills from the same folder for a closer look.")


def cmd_render(proj):
    proj = project(proj)
    out = proj / "renders" / f"{proj.name}.mp4"
    out.parent.mkdir(exist_ok=True)
    run(hf(proj) + ["render", "--quality", "looks", "--output", out], cwd=proj)
    # loudness: two passes to -14 LUFS, true peak under -1 dB
    m = loudness(out)
    tmp = out.with_suffix(".norm.mp4")
    af = (f"loudnorm=I={MASTER_LUFS}:TP=-1.0:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    run(["ffmpeg", "-v", "error", "-y", "-i", out, "-c:v", "copy", "-af", af, "-ar", "48000", "-c:a", "aac", "-b:a", "192k", tmp], quiet=True)
    tmp.replace(out)
    dur = probe_duration(out)
    t = json.loads((proj / "assets" / "timing.json").read_text())
    print(f"\nRendered {out} ({dur:.1f} s, {out.stat().st_size / 1e6:.1f} MB), loudness {float(m['input_i']):.1f} -> {MASTER_LUFS:.0f} LUFS")
    if abs(dur - t["duration"]) > 0.2:
        print(f"  ! length is {dur:.2f} s but the composition says {t['duration']} s")
    # cover: the hook picture once it has landed
    first_cut = next((c["t"] for c in t["chapters"] if c["t"] > 0.5), 2.0)
    ct = max(0.8, min(first_cut - 0.3, 2.5))
    run(["ffmpeg", "-v", "error", "-y", "-ss", f"{ct:.2f}", "-i", out, "-frames:v", "1", "-q:v", "2", out.parent / "cover.jpg"], quiet=True)
    # 2 fps sheet: the whole video at a glance
    rows = max(1, -(-int(dur * 2) // 10))
    # (select, not fps=2: the fps filter keeps the last frame of each half second, so the sheet would run ~0.2 s late)
    run(["ffmpeg", "-v", "error", "-y", "-i", out, "-vf", f"select='isnan(prev_selected_t)+gte(t-prev_selected_t\\,0.5)',scale=216:-2,tile=10x{rows}:padding=4:color=white",
         "-fps_mode", "vfr", "-frames:v", "1", out.parent / "sheet.jpg"], quiet=True)
    # the cut rule: fewer than one hard cut every 10 seconds, and none in the first 3
    r = subprocess.run(["ffmpeg", "-nostats", "-i", str(out), "-vf", "select='gt(scene,0.4)',showinfo", "-an", "-f", "null", "-"], capture_output=True, text=True)
    cuts = [round(float(x), 2) for x in re.findall(r"pts_time:([0-9.]+)", r.stderr)]
    end_t = t.get("end")
    body = [c for c in cuts if end_t is None or abs(c - end_t) > 0.4]
    per10 = len(body) / max(dur, 1) * 10
    early = [c for c in body if c < 3]
    print(f"Hard cuts: {len(cuts)} at {cuts or '-'} -> {per10:.1f} per 10 s outside the end card "
          + ("OK" if per10 < 1 and not early else "TOO MANY: keep one main picture and change it instead of cutting (SKILL.md, the rules)"))
    if early:
        print(f"  ! cut in the first 3 s at {early}: the hook should be one picture, already moving")
    # still stretches: nothing on screen changes for over 1.5 s
    r = subprocess.run(["ffmpeg", "-nostats", "-i", str(out), "-vf", "freezedetect=n=0.002:d=1.5", "-map", "0:v:0", "-f", "null", "-"], capture_output=True, text=True)
    fs = [float(x) for x in re.findall(r"freeze_start: ([0-9.]+)", r.stderr)]
    fd = [float(x) for x in re.findall(r"freeze_duration: ([0-9.]+)", r.stderr)]
    print("Still stretches over 1.5 s: " + (", ".join(f"{a:.1f}s for {d:.1f}s" for a, d in zip(fs, fd)) if fs else "none"))
    print(f"\nLook at {out.parent / 'sheet.jpg'} (2 frames a second) and {out.parent / 'cover.jpg'} before calling it done.")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] in ("-h", "--help", "help"):
        print(__doc__)
        sys.exit(0)
    cmd, rest = a[0], a[1:]
    opts, pos, i = {}, [], 0
    while i < len(rest):
        if rest[i].startswith("--"):
            opts[rest[i][2:]] = rest[i + 1] if i + 1 < len(rest) else ""
            i += 2
        else:
            pos.append(rest[i])
            i += 1
    if cmd == "doctor":
        cmd_doctor()
    elif cmd in ("new", "voice", "captions", "snap", "render") and not pos:
        sys.exit(f"Which folder? e.g. reel.py {cmd} ~/reels/my-account/videos/first-reel")
    elif cmd == "new":
        cmd_new(pos[0], opts.get("example"))
    elif cmd == "voice":
        cmd_voice(pos[0])
    elif cmd == "captions":
        cmd_captions(pos[0])
    elif cmd == "snap":
        cmd_snap(pos[0], pos[1] if len(pos) > 1 else None)
    elif cmd == "render":
        cmd_render(pos[0])
    else:
        sys.exit(__doc__)
