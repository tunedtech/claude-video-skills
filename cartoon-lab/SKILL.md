---
name: cartoon-lab
description: Create, customize and render a vertical cartoon using the local Three.js museum scene. Use for story beats, camera direction, a prop swap, contact fixes or MP4 export.
---

# Cartoon Lab

Work from the folder containing Start.html and this file. Follow the requested step only. Read README.txt and TIMING.md before editing. Keep the original project intact. Start each variation in a separate copy without node_modules or output. Preserve user recordings and never replace an existing export.

## Check the first shot
- Start.html opens locally. No login, server or install is needed for preview. Confirm the timeline moves, the camera changes in Orbit and the player can return to Movie.
- For export, check Node 20+, npm, desktop Google Chrome, FFmpeg and playwright-core 1.56.1. Explain any missing item. Ask before installing software or fetching dependencies. Follow README.txt in a fresh folder. Run `npm run check` and relay its actual result.
- Run `npm run preview` when requested. Verify output/preview.mp4 shows 120 frames at 540 × 960, 30 fps, with effects and no narration. Check that the face clears the post and the beam stays visible.

## Develop the idea
Ask for the character, goal and mistaken assumption if missing. Propose three visibly different reveals that work without sound. Wait for the chosen ending before changing the set. Make a shot table as in TIMING.md. Tie each move to a spoken word or sound. Use a recorded read if available. Reserve a short silent beat before the camera reveals the surprise.

## Make one change at a time
- Start with the settings in scene/lab.js. Use prop "diamond" or "duck", mode "movie", angle 0, reflection true, loose false, post false and solo false for normal export. The controls in Start.html only affect the current preview.
- Edit scene/gallery.js for the environment and lighting, scene/actors.js for the drawn character parts, scene/movie.js for action and camera timing and scene/prize.js for the duck and final draw. Keep each character readable at phone size. Preserve the camera-facing artwork, ground contact, horizon and the reflected pose.
- Review at 0.8, 2.0, 4.18, 6.3, 9.3, 12.1, 15.8, 18.0 and 20.0 seconds. Compare matching frames in both copies. For deliberate tests only, turn post on for the camera obstruction or loose on with the duck for the drifting prop. Return both to false after testing.
- Find the first bad frame and check its two neighbors. Drive carried objects and the supporting hand from one position over time. Anchor the bottom to the hand through the bow and return. Keep unrelated shots unchanged. Show the correction side by side. If the shot already works, report it without a cosmetic rewrite.

## Finish
Use only the supplied effects and authorized recordings. Check the duration and peaks of optional sound/voice.wav. Ask before retiming. This template runs 636 frames. Changing duration requires updating the preview limit, render length, scene beats and audio together. After approval for the full export, run `npm run movie`. Verify output/movie.mp4 is 1080 × 1920 at 30 fps for 21.20 seconds with audio. Inspect the first jump, pickup, surprise and last frame. Report any skipped checks.

Prompt eight is optional planning only. Draft captions and local times. Never upload, schedule, connect accounts or publish as part of this skill.
