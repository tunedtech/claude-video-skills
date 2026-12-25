---
name: viral-videos
description: Make a 12-second motion graphics video in code that shows something a camera can't film. A zoom out from inside a tiny part, a product coming apart in mid-air, the inside of something working, or an app on a phone. Use for the first version, fixes, sound, a vertical version or an MP4 export.
---

# Viral Videos

Do only the step the person asked for.

## Building the film
- Build it as one file, index.html, in this folder, unless the person asks for vertical.html. If there is already an index.html, ask before replacing it.
- Everything is drawn by code: no images, videos or fonts from the web. The one exception is app.png, the person's own screenshot.
- three.js is here if you want it: `import * as THREE from './three.module.js'`.
- If you start from a copy of an example, point its three.js import at ./three.module.js.
- The frame is 1920x1080 and the video is 12 seconds long. The canvas itself is 1920x1080 pixels (1080x1920 in vertical.html).
- Put a function on the page, `window.seek(seconds)`, that draws the exact frame for that moment, so it can be recorded frame by frame. Every frame depends only on the time: no Math.random(), no clocks, nothing carried over from the last frame.
- When the page loads normally, play it in a loop.
- No text on screen, unless the person asks for it.

## Making it look good
- One continuous shot, no cuts. The camera never stops for long and never jumps.
- Frame one is already moving and full of detail. Fill it edge to edge.
- Something new comes into view every second or two.
- Real sizes. Work out how big each part is next to the others before you build it.
- For a zoom out, start somewhere hard to recognize. The viewer works out what it is about two thirds of the way through.
- For a take-apart, every part leaves in the order it would really come off, floats in line, and goes back to exactly where it was.
- For how something works, show the real mechanism. Each moving part does its own job at its own moment.
- End on the whole thing, held for about two seconds.
- Think about which side of the product the camera sees. A phone's cameras are on the back, so its screen can't light up on that side.

## Using photos of a real product
- If there are photos of the product in this folder (photo-1.jpg, photo-2.jpg and so on), look at every one before you build anything.
- Match what you can see: the shape, the proportions, the colors, the materials, and where each visible part sits. Compare your film with the photos before you say it's done.
- The photos are only for looking at. Draw the product in code and don't put the photos in the film.
- You can't see inside it, so any hidden part is a guess. List every part you guessed when you finish, so the person can check each one before they post it.

## Checking it
- Run `npm run play` to open the film in the browser. It needs Node 20 or newer and no installs. Tell the person it's open and how to stop it. It looks for typos in the code first and names the line. Fix any it finds before you say you're done.
- If you can look at frames yourself, look at 0, 2, 4, 6, 8, 10 and 11.9 seconds before you say it's done.
- Say what you checked and what you didn't.

## Fixing something
- Find the first frame that is wrong. Change only what was asked, and leave the rest of the film as it is.

## Vertical
- vertical.html is its own file, 1080x1920. When it's made from a wide film, move the camera and the framing. Never crop the wide version.

## Sound
- sound.mjs is a plain Node script with no packages that writes sound.wav: 12 seconds, 48 kHz, stereo. Take the moments from the film's own timing.

## Exporting
- Exporting needs Node 20+, desktop Google Chrome, FFmpeg and one package, playwright-core 1.56.1. Check each one. Explain what's missing and ask before installing anything.
- `npm ci --ignore-scripts --no-audit --no-fund` gets the package. `npm run check` should say "Ready to export".
- `npm run movie` turns index.html into output/movie.mp4. `npm run vertical` turns vertical.html into output/vertical.mp4. Both are 30 fps and add sound.wav if there is one. They never replace a file that's already there.

Never upload, post or schedule anything unless the person asks for it and says yes to the exact post.
