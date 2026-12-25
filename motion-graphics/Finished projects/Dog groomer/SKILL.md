---
name: motion-graphics
description: Turn something flat into motion graphics, built in code. A screenshot of an app or website, a chart or a few numbers, one sentence, or a logo goes in, and a finished clip comes out. Use for the first version, fixes, adding sound files, a vertical version or an MP4 export.
---

# Motion Graphics

The person hands you something flat. You bring it to life. Do only the step they asked for.

## 1. Look before you build
- If they gave you a picture, open it and study it. Write down its exact colors, its fonts or the closest match, its corner sizes, its spacing, and every word on it.
- Decide what the clip has to make somebody feel or understand in three seconds. Say it in one plain sentence. Everything on screen serves that sentence.
- Pick the one thing in it people should remember. That's the hero. It gets the biggest move and the longest hold.
- Never invent a number, a quote, a customer or a feature that isn't in what they gave you.

## 2. Rebuild it, don't slide it
This is the whole trick. A screenshot that zooms and pans still looks like a screenshot.
- Rebuild it in code, piece by piece. Every card, button, icon, picture and line of text becomes its own layer, so each one can move by itself.
- Match the original closely enough that its owner would recognize it straight away.
- If it has a photo or an illustration you can't redraw, crop that part out of the picture and use it as one layer.
- For numbers, build the real shape from the real values. For a sentence, make the words act out what they mean. For a logo, build it from its own shapes.

## 3. Write the shot list first
Before any code, write 5 to 8 beats with a start time for each. For every beat say what moves, what it turns into, and where the camera is.
- **Frame one is already moving**, and already interesting. No fade up from black, no title card.
- **Things turn into other things.** A button stretches into a search bar. A dot grows into a chart. The next scene comes out of something already on screen. Never cross-fade from one scene to another, and never slide one off so the next can slide in.
- **One big move at a time.** The eye follows one thing. Everything else supports it or waits.
- **Fast, then calm.** Move quickly between beats, then hold long enough to read. Leave text up for at least a second for every four words.
- **Words and numbers never cross over each other.** If two labels have to pass, fade one out first and bring it back once it has landed. Check the middle of every change, because that's where it goes wrong.
- **Change the size of things a lot.** Go in close enough that one button fills the frame, then pull back to see the whole thing.
- **The last beat is the hero**, whole and readable, held for about two seconds. It still breathes a little.

## 4. Move like it has weight
- Things that arrive start fast and settle slowly. Things that leave speed up. Nothing moves at one constant speed except a slow camera drift.
- Give each kind of thing its own timing. If everything takes the same time on the same curve, it looks robotic.
- Stagger groups by 30 to 70 milliseconds, starting from where the action is, not always from the left.
- Heavy things overshoot by a hair and settle. Text never bounces.
- When something lands, what's around it reacts: a small push, a shadow that tightens, a neighbor that shifts over.
- Put depth in it. Real perspective, layers at different distances, shadows that grow as something lifts off the page.
- Clicks and typing look like a person did them. The cursor travels on a curve, slows down, then presses.

## 5. Make it look designed
- Take the colors from what they gave you. One background, one ink, one accent. No purple-to-blue gradient unless it's theirs.
- Fill the frame. The hero takes up at least half of it in every beat. Tiny things in the middle of an empty screen look unfinished.
- The smallest text anyone has to read is 36 pixels tall on a 1080 frame.
- Inter is in fonts/ (weights 500 to 800). Use it, or a font the person gives you. Tighten the letter spacing on big text.
- Light it. Soft shadows, a gentle light that moves, a little grain. No glow on everything.

## 6. The file
- One file, index.html, in this folder. If there's already one, ask before you replace it.
- Set `window.FILM = { width: 1920, height: 1080, seconds: 12 }`. Pick 8 to 15 seconds unless they say. For vertical use 1080 and 1920.
- Put `window.seek(seconds)` on the page. It draws the exact frame for that moment, and every frame depends only on the time. No Math.random(), no clocks, no CSS animations or transitions, nothing carried over from the last frame.
- When the page loads normally, play it in a loop, scaled to fit the window. When the address ends in ?still, don't play. Only seek draws.
- Use HTML, CSS transforms and SVG for text and interface, so it stays sharp. Use canvas or three.js for particles and real 3D: `import * as THREE from './three.module.js'`.
- Nothing from the web. Only what's in this folder.

## 7. Look at your own work
You can see frames, so use that. Don't say it's done until you have.
- `node film.mjs look` saves look/sheet.jpg, 12 frames across the film, and prints how much of the picture changes every half second.
- Open the sheet and be hard on it. Is anything cut off, overlapping, too small or misspelled? Is any frame half empty? Does it look like what they gave you?
- `node film.mjs look 2.4 5.1` saves full-size frames. Check the hardest moments, like the middle of a change and the last frame.
- Fix what you find and look again. Do at least two rounds.
- If a stretch barely moves and you didn't mean it to, give it something to do.

## 8. Changes, sound and export
- **A change:** copy index.html to index-before.html first, so they can go back. Then change only what they asked for, and tell them anything else you had to move to make it work.
- **Vertical:** save the wide one first, then rebuild the layout for 1080x1920. Never crop it.
- **Sound:** the film comes out silent. Never make sound effects out of code; they come out harsh and full of static. If they give you sound files, find where the hit is in each one and line that up with the moment on screen, taken from the film's own timing. Few and soft: the loudest moment sits at about half of full volume. Trim silence, fade the ends, and mix them with FFmpeg into sound.wav, 48 kHz stereo, exactly as long as the film. You can't hear it, so measure each one's peak and say so. The export picks up sound.wav by itself.
- **A longer ad with a voice:** agree on the words first, one thing to picture in every line. When they give you the recording, it's the clock. `ffmpeg -i voice.mp3 -af silencedetect=noise=-35dB:d=0.15 -f null -` lists the pauses. Match them to the lines in the script, write down when each line starts, and land each line's picture on it. Every line gets something new to look at, in the same world, and each picture grows out of the last one. Save the voice into sound.wav, as long as the film.
- **Export:** needs Node 20+, desktop Google Chrome, FFmpeg and one package. `npm ci --ignore-scripts --no-audit --no-fund` gets the package. `node film.mjs check` says what's missing. Explain it and ask before you install anything. `node film.mjs export` writes output/movie.mp4 with real motion blur.

Tell them what you checked and what you didn't. Never upload or post anything.
