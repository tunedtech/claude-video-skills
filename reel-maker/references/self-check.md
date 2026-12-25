# Self-check and render

Claude can't watch the video, but it can look at stills of it. Do this every time, before the person sees anything.

## 1. Stills
```bash
python3 ~/.claude/skills/reel-maker/scripts/reel.py snap <video-dir>
```
It runs HyperFrames' `check` (layout and code problems; it must say 0 errors), then takes stills at 0, 0.5, 1 and 2 seconds and at the start and middle of every chapter, and makes two sheets in `snapshots/`:
- `contact.jpg`: every still in a grid.
- `safe.jpg`: the same stills with the app's covered zones in red and the main-action box in green.

**Open both images and look at them.** Then open single stills (`snapshots/*.png`) wherever something looks off. Things to catch:
- **Frame 0:** is the finished thing already there, big and clear? Is it a picture, not a headline?
- **Sync:** does each still show what the caption under it is saying? A label that changes before or after its word is out of sync.
- **Overlaps and overflow:** text running off a card, two things on top of each other, captions over the main picture.
- **Safe zones:** nothing important in red; the main picture inside the green box.
- **Empty or dead:** a stage with nothing changing, a blank corner, an element that never appeared.
- **Contrast:** the main picture standing out from its background (a dark icon on a dark background vanishes), captions readable.
- **Size:** anything meant to be read under 28 px.

Fix the scene, then snap just the times you changed:
```bash
python3 ~/.claude/skills/reel-maker/scripts/reel.py snap <video-dir> 3.2,3.6,4.0
```

## 2. Render
```bash
python3 ~/.claude/skills/reel-maker/scripts/reel.py render <video-dir>
```
It writes `renders/<name>.mp4` (1080 × 1920, 30 fps), sets the sound to -14 LUFS (where Instagram, TikTok and YouTube play back), and prints:
- the length, checked against the composition;
- **hard cuts:** how many, at what times, and how many per ten seconds outside the end card. The rule is under one per ten seconds and none in the first three;
- **still stretches:** any span over 1.5 s where nothing on screen changes.

It also writes `renders/sheet.jpg` (two frames a second, the whole video at a glance) and `renders/cover.jpg` (a cover from the hook, for platforms that ask for one).

**Look at `sheet.jpg`.** Check that nothing cuts before three seconds and that nothing sits still for long.

## 3. Hand it over
Give the person the MP4 (and the cover). Say in a few lines what it is, name any weak spot honestly, and ask for notes on the script, the voice and the visuals separately. Say what you checked by looking and what you couldn't: Claude can't hear the audio, so the loudness was measured, not listened to.

When they give notes, fix them, render again, and write any lasting preference into the playbook.
