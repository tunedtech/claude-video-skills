# Scenes

The video is a web page: `index.html` in the video's folder. HyperFrames plays its animation timeline frame by frame and records it, so the same page always renders the same video. Read `examples/twenty-twenty-twenty/index.html` before building: it's a finished reel that uses everything below.

## What's already in the page
`reel.py new` copies a template with these layers. `voice` and `captions` keep their times in step with the voice, so don't type times into them.

| id | What it is |
|---|---|
| `vo` | the voice (`assets/vo.wav`) |
| `ground` | the background |
| `hero` | the stage for the main picture, the whole video long |
| `end` | the end card (handle + Follow → Following), from the word "follow". Shown only when SCRIPT.md has `handle:`; delete the block for no end card |
| `caps` | the captions, word by word, `[bracketed]` words highlighted |
| `fx` | an empty layer for effects on top |
| `s0`, `s1`, … | optional: add a clip with one of these ids and it gets chapter 1, 2, … as its time window |

What you write:
- the **THEME** variables at the top of the CSS (from the playbook's look: background, ink, one accent);
- the main picture's markup inside `#hero` and its CSS under **PER-VIDEO CSS**;
- the animation in the **SCENES** block of the script.

Never edit between the `/*CAPS*/`, `/*TIMING*/` and `<!--SFX-->` markers: `captions` rewrites them.

## Build on one picture
- Frame 0 is the finished thing, already there and moving: a slow camera drift, steam, a counter ticking. Never fade the first picture in from nothing.
- To stay under one hard cut every ten seconds, keep one main picture on screen and change it as the voice talks. Each `# chapter` in SCRIPT.md is a beat on that picture, not a new scene.

## Every move on its word
The voice is the clock. Never type a time; ask the captions for it:
```js
const T = { every: at("every"), tw1: at("twenty"), tw2: at("twenty", 2), relax: at("relax") };
state("Relaxed", T.relax);                                  // the label changes as the word is said
count("#num", [0, 4, 8, 12, 16, 20], T.every, T.tw1);       // a count that lands exactly on "twenty"
```
- `at("word", n)` is the time the voice says the nth "word". Count repeats across the **whole** script: "twenty" in "every twenty minutes" is `at("twenty")`, the next one is `at("twenty", 2)`.
- `CH("Feet")` gives `{ start, end }` for a chapter, for things that last a whole beat.
- `END_T` is when the end card starts (or the end of the video), `DUR` the full length.
- A re-voice changes every time and the scenes follow by themselves.

When the script names a thing, a number or a change, show it as the word is said.

## Helpers in the template
| Helper | Does |
|---|---|
| `enter(sel, t)` / `leave(sel, t)` | fade and slide in or out; `enter` keeps the element hidden until `t` |
| `pop(sel, t)` | scale in with a little overshoot; hidden until `t` |
| `stamp(sel, t)` | a label punches in (scale 1.35 → 1); safe to repeat on one element |
| `squish(sel, t)` | a soft squash-and-settle; safe to repeat |
| `setText(sel, text, t)` | swap the text at `t` |
| `count(sel, values, t0, t1, fmt)` | step through numbers between `t0` and `t1` |
| `typeText(sel, text, t, cps)` | type text out |
| `drift(sel, t0, t1, scale)` | slow push-in with a gentle sway: start it at 0 on `#cam` |
| `rnd()` | seeded random number, the only kind allowed |

Plain GSAP works too: `tl.to(...)`, `tl.fromTo(...)`, `tl.set(...)` at a time.

## Layout (1080 × 1920)
- **0 to 220 px from the top:** the app's own bar covers it. Nothing here.
- **Main action:** x 60 to 940, y 400 to 1260. The main picture lives here, big.
- **Captions:** y 1270 to 1480 (the template's spot).
- **1500 px to the bottom:** the app's caption, handle and music line. Nothing here.
- **Right rail,** x 940 and right, y 1000 to 1500: the like and share buttons. No text.
- Text you mean to be read is 28 px or bigger. Labels and numbers bigger still.

## Rules the renderer needs
- One paused timeline, registered at the end: `window.__timelines["main"] = tl;` (the template does it).
- No `Math.random()` (use `rnd()`), no `Date.now()`, no timers, no `repeat: -1`. Everything on screen is a function of the timeline's time. For a loop, compute a repeat count from the duration.
- Don't put a CSS `transform` on an element GSAP moves; position with `left` and `top`, animate with `x`, `y`, `scale`, `rotation`.
- Never animate `display` or `visibility` on an element with `class="clip"`. Animate a child.
- A `setText` element must never start empty (put a real word or `&nbsp;` in the HTML), or jumping back in the timeline can't restore it.
- `tl.fromTo` normally applies its start state the moment the page loads. Use that for the first move on an element that should be hidden until later (`enter`, `pop`). For a repeat move on an element that's already visible, add `immediateRender: false` (`stamp` and `squish` already do), or the element shows its start state on frame 0.
- Fonts: Inter, Outfit, Montserrat, Poppins, Roboto, Open Sans, Lato, Nunito, Oswald, League Gothic, Archivo Black, Playfair Display, EB Garamond, JetBrains Mono, Space Mono, IBM Plex Mono and Source Code Pro work by name. Any other font needs a file in `assets/fonts/` and an `@font-face`.
- Images and other files go in `assets/`, referenced as `assets/name.png`.
- `reel.py snap` runs `npx hyperframes check`; it must show 0 errors.

## Sound
The voice carries the video. Sound effects are a quiet extra: add `> sfx NAME @word` lines to SCRIPT.md (`script.md`), about one every three or four seconds at most. Names: pop, tick, thud, swoosh, ding. They're made on your computer with ffmpeg the first time they're used.

## Going further
HyperFrames can do much more: 3D with three.js, Lottie, charts, real footage, transitions. With its skills installed (`npx hyperframes skills`), read `/hyperframes` for anything this template doesn't cover. This skill keeps the whole reel in one `index.html` on purpose, so the timeline stays easy to sync with the voice; `check` may suggest splitting it into sub-compositions, and that's optional.
