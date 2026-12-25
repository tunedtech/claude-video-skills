MOTION GRAPHICS
Give Claude something flat. Get back a motion graphics video.

WHAT YOU CAN GIVE IT
One sentence             It acts the words out
A few numbers            It turns them into something you can see
A screenshot             It rebuilds your app or website and brings it to life
A video it already made  Change one thing in it

START
1. Unzip this folder.
2. Open the Claude app, go to the Code tab and pick the Motion-Graphics folder.
3. Switch the model to Opus 5.6. It needs a paid Claude plan.
4. Open prompts.txt, copy one prompt, swap in your own words and paste it in.
Do each video in its own copy of this folder.

FULL AD WITH A VOICE
A FULL 30-SECOND AD in prompts.txt has the four messages, in order. Swap in your own business.

FINISHED PROJECTS
The Finished projects folder next to this one has six videos from the YouTube video.
Open one in Claude, tell it what to change, and make it yours. The roof ad comes without its voice and sounds.

WATCH
Ask Claude to play your video, or run:   npm run play
This needs Node 20 or newer (nodejs.org). The video opens in your browser.

GET THE VIDEO FILE
GET THE VIDEO FILE in prompts.txt does this for you. It needs Node, Google Chrome,
FFmpeg and one small package. Or run it yourself:
   npm ci --ignore-scripts --no-audit --no-fund
   npm run check
   npm run movie          makes output/movie.mp4
It comes out silent. To add your own sounds, use the last prompt in prompts.txt.

three.js is included under the MIT license. See THREE-LICENSE.txt.
The Inter font is included under the SIL Open Font License. See fonts/INTER-LICENSE.txt.
