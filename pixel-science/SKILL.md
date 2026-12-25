---
name: pixel-science
description: Build and render original vertical pixel-art science explainers with an everyday event, a cutaway replay and synchronized sound. Use for short animation projects that show how something works inside, with optional Motion Reel posting previews.
---

# Pixel Science

Operate inside an extracted working copy. Use an existing setup if present. Run `node studio.cjs check` from the project root. Node 18+ and FFmpeg with libx264, PNG and AAC are sufficient. If something is missing, identify it and ask before installation. No npm packages, API, accounts or network access are required by the renderer. Read the scripts before running them. Use only trusted local files.

## Work from the mechanism

Choose a recognizable action and a question that the second camera angle can answer. Check the explanation against a relevant reliable source and give the user its link. If offline, use the references below for the included examples or ask for a source for a new topic. Simplify timing while preserving the order of cause and effect. Use fresh art and audio. Keep a supplied reference as a reference.

- Paper Cut uses a close view of a page, a cross section, a nerve signal and a second sting when typing. [PBS North Carolina on paper cuts](https://www.pbsnc.org/blogs/science/the-science-behind-paper-cuts/)
- Popcorn uses a pan, moisture in the kernel, pressure, rupture and expanding starch. [Exploratorium on popcorn](https://www.exploratorium.edu/food/popping-popcorn)

## Make a new topic

Keep the examples intact. Write new scene code in `scripts/mine.cjs` in the same folder as `pixels.cjs`. Preserve existing work before revising it. For a new topic in an existing project, use a fresh copy or agree on a backup. Inspect `scripts/popcorn.cjs` for motion and `scripts/sizzle.cjs` for tone synthesis. Build fresh drawings for the subject. Reuse the pixel tools, timing and camera approach. Do not splice unrelated body or food scenes into a new topic.

- Export a CommonJS object with `{frame,frames,marks,audio}`. The first three are enough for stills and silent previews. Set `frames` to an integer count at 30 fps. Set `marks` to three times in seconds within the film. Return a new opaque 270 × 480 Pix from `frame(t)` where t is seconds. The renderer calls this function in arbitrary order for stills. Derive particle positions from a fixed seed and t.
- Import Pix, rgb, pal, rng, track, E, tag and status as needed from `./pixels.cjs`. For example, start with `const g = new Pix(270,480,rgb(0x102028))`. Use g.blob for rounded contours, g.oval for volume, g.path for details, and g.draw(sprite,x,y,pivotX,pivotY,scale,radians) for a camera move. Pixel coordinates start at top left. Use short uppercase labels anchored to the moving feature. The original grid is scaled 4× with nearest-neighbor sampling.
- Run `node studio.cjs stills mine`. Show the three images together. Check for a readable silhouette, a distinct inside view, and a clear result. If asked to pause here, stop.
- Animate the physical action, the replay and the return to the first camera. Make a silent test with `node studio.cjs preview mine`. Review at phone size and step across the instant of contact. Keep approved shots stable when fixing one beat.
- Export an audio() function returning a Buffer of signed 16-bit little-endian stereo PCM, 48000 Hz. Provide exactly frames × 6400 bytes. Derive motion and sound from the same cue times. Synthesize original sounds and keep headroom. Run `node studio.cjs render mine`. Inspect the MP4 for 1080 × 1920, 30 fps, stereo sound and the requested duration. Report the actual saved path. Keep the work local.

## Reproduce the examples

Use `paper` or `popcorn` in place of `mine` for any command above. Try `node studio.cjs preview draft` to see an intentionally abrupt edit of popcorn. Outputs appear under output with a numeric suffix on repeats. For the matching desktop guide, open Start.html. The prompt text is also available in prompts.txt.


## Optional prompt 8

Only prepare a posting plan when asked. Ask which finished videos, brand accounts and time zone to use. If the user has only one original, remove the second example. Use the Motion Reel connection to read the requested calendar if available. If a connection or account is missing, flag it and show a local plan. Avoid guessing destinations. Use future dates and list each exact date, local time, platform, caption and YouTube title for review. Keep all media local until explicit approval to upload. Never schedule or publish from the planning prompt. Any later posting requires explicit authorization for the selected files, destinations and times.
