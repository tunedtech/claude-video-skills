---
name: stickman-race
description: Create a split-screen motivational Short using locally drawn characters. Compare two race edits, learn from optional reference frames, develop a new story through two stills, then render a vertical MP4 with sound.
---

# Stickman Studio

Work inside an extracted copy. Keep all output local. Never publish. Start.html has six prompts, the two race edits and the finished basketball example. Open it directly in a browser. The previews are silent. The exported films have sound.

## Setup

Open this folder in a local Claude Code or Codex session. Read these instructions directly from the folder. Only use the local project files. Prompt 1 asks the assistant to handle setup. Check Node.js 22+, npm, Google Chrome, FFmpeg with libx264, and ffprobe. Check for the project dependency in node_modules. Identify anything missing and explain which changes are needed. Ask before installing software or dependencies. On approval, install only the missing tools from their official sources and run `npm install --ignore-scripts --no-audit --no-fund` here for the local dependency if needed. Leave other projects untouched. If you cannot run an installation, give the user the exact step to complete and wait for them. Run `node check.cjs` in the extracted folder, resolve any FIX lines, then run the check again. Never claim readiness before the command prints “Ready to render” and exits successfully. Show the actual result to the user. Continue with the next prompt when requested. A reference video is optional.

## Study an idea

If provided, run `node sheet.cjs reference.mp4 frames.jpg` with an allowed local clip, using a new output name if needed. Read the 20-frame contact sheet, checking the original for action between samples. Identify the opening advantage, the repeated choice and the final reversal. Give three different film ideas with a clear physical choice. Never include the reference or another creator's work in the export. Users can skip straight to their own idea.

## Two stills, one decision

Read PLAYER.txt and race.js for style. For a new story keep the original example files and use story.js for new artwork, props and action. Start by drawing only the setup at 0.5 seconds and the ending at 14.5 seconds inside drawStory(c,t). Write valid JavaScript directly to story.js. No external images or dependencies. Run `node export.cjs --stills` to create opening.jpg and ending.jpg (replaces these two preview files). Inspect them. Show both and wait for the user to choose a change. Open Story.html or use My story in Start.html to compare the two pictures. Refresh after changes.

## Full animation

Animate the entire 16 seconds. Keep objects readable at phone size. Show the choice and let the result land. Test the animation by dragging the slider and stepping with the arrow keys. Fix unintended cuts, extra objects and unclear outcomes. Adjust the cue lines in effects.cjs to match story.js. Keep audio deterministic and local. The renderer expects 16 seconds of mono signed little-endian 16-bit samples, 48 kHz. Use the supplied functions or author new ones. Keep the browser player, video length and audio length consistent.

Run `node export.cjs mine.mp4` from the folder, choosing a fresh name if needed. This renders the current story.js at 1080 × 1920, 30 fps with audio. Inspect the file with ffprobe, confirm there is a video stream and an audio stream, and give the viewer its path. If a prior output exists, choose a new name. If the file is missing, run prompt 4 to create story.js first. Use examples/finished.js as a working starting point only if requested.

## Render the examples

- `node export.cjs basketball.mp4 example` renders examples/finished.js using effects.cjs. Keep an untouched copy for this.
- `node render.cjs first.mp4 first` and `node render.cjs final.mp4 final` render the 236- and 600-frame race examples.
- Play preview.html to inspect the race. cuts.json sequences existing shots only. Open cuts.json in that preview to try an alternate order. Run `node render.cjs alternative.mp4 final my-cuts.json` to render your alternate edit.
- In examples/ the files original.js, attempt.js and finished.js show the two stills, the first moving version and the finished basketball example. See Prompts.txt for interactive prompts. The scripts are free to use and adapt for your own projects. Claude access is separate.
