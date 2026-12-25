# Setup

Five things, once per computer. `reel.py doctor` checks all of them and says which one is missing. The worked example only needs 1, 2, 3 and 5: it comes with its voice already made, so the ElevenLabs key can wait until the first video of your own.

## 1. Claude Code
Install it from claude.com/claude-code (the terminal app), or use the Code tab in the Claude desktop app. The skill works in either.

## 2. Node.js 22 or newer
HyperFrames runs on Node. Get the LTS installer from nodejs.org. Check with:
```bash
node --version
```

## 3. ffmpeg
It turns the frames and the voice into an MP4 and measures the sound.
- macOS (with Homebrew): `brew install ffmpeg`
- Windows: `winget install --id Gyan.FFmpeg`
- Linux: `sudo apt install ffmpeg`

Python 3.9 or newer is needed too. macOS and most Linux systems already have `python3`; on Windows get it from python.org.

## 4. Your ElevenLabs key
ElevenLabs makes the voice and sends back the time of every word.
1. Make an account at elevenlabs.io. The free plan works for trying it: its monthly credits cover a couple of dozen 60-word reels. The free plan doesn't include a commercial licence, so check ElevenLabs' plans before you post videos you earn money from.
2. Open Developers → API keys, and create a key. If it asks for permissions, allow Text to Speech, plus User read so `doctor` can show your credits.
3. Save it in a file on your computer, not in the chat. Copy the key, then:
   - macOS:
     ```bash
     mkdir -p ~/.config/elevenlabs && pbpaste > ~/.config/elevenlabs/key && chmod 600 ~/.config/elevenlabs/key
     ```
   - Linux: create `~/.config/elevenlabs/key` in any text editor, paste the key on the first line, save, then `chmod 600 ~/.config/elevenlabs/key`.
   - Windows: create the file `C:\Users\<you>\.config\elevenlabs\key` in Notepad (no file extension) with the key on the first line.

   Or set it as an environment variable instead: `ELEVENLABS_API_KEY`. The script reads the variable first, then the file. With several keys in the file (one per line) it moves to the next when one runs out.

Never paste the key into a Claude chat, a SCRIPT.md, or anything you share.

## 5. HyperFrames
Nothing to install by hand: `reel.py` runs it with `npx hyperframes`, which downloads it the first time (it needs the internet). It renders in Chrome; if `doctor` reports a browser problem, run:
```bash
npx hyperframes browser ensure
```
Recommended: HyperFrames' own skills teach Claude everything the framework can do beyond this skill (3D, charts, Lottie, footage). Install them with:
```bash
npx hyperframes skills
```
Each new project made with `reel.py new` also gets a `CLAUDE.md` from HyperFrames that points Claude at those skills.

## Install this skill
The quick way: paste this into Claude Code.

> Install the reel-maker skill from https://github.com/tunedtech/claude-video-skills into ~/.claude/skills, then set it up and render the example.

By hand: put the `reel-maker` folder in Claude Code's skills folder, so the file sits at `~/.claude/skills/reel-maker/SKILL.md` (on Windows `C:\Users\<you>\.claude\skills\reel-maker\SKILL.md`). Start a new Claude Code session, then say:

> Set up reel-maker and render the example.

Claude runs `doctor`, makes the example video, checks it and hands you the MP4. Then:

> Make a playbook for my account.

## Costs
- ElevenLabs: nothing for the example. About 350 credits for each 60-word reel of your own. Re-running `voice` with the same script and voice reuses the saved take and costs nothing.
- HyperFrames renders on your computer, free. An 18-second reel takes under a minute on a recent laptop.
- Claude: one reel is a normal working session.
