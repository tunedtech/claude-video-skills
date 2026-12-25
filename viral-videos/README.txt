VIRAL VIDEOS
12-second videos you can make with Claude Opus 5.6, sorted by what you sell.

WHICH ONE
You sell a product                 Take it apart
It doesn't come apart              Start too close
You sell a service                 Show the part they never see
You've got an app                  Start inside it, end on your app
Then use GET THEM TO ASK, so people comment for something of yours.

START
1. Unzip this folder.
2. Open the Claude app, go to the Code tab and pick this folder.
3. Switch the model to Opus 5.6. It needs a paid Claude plan.
4. Open prompts.txt, copy one prompt and paste it in.
Do each video in its own copy of this folder.

WATCH
Ask Claude to play your video, or run:   npm run play
To see mine:   npm run play -- examples/phone
               npm run play -- examples/phone-vertical
               npm run play -- examples/coffee
               npm run play -- examples/keyboard
               npm run play -- examples/watch
               npm run play -- examples/headphones
               npm run play -- examples/sneaker
               npm run play -- examples/espresso
               npm run play -- examples/lock
               npm run play -- examples/tooth
               npm run play -- examples/brakes
This needs Node 20 or newer (nodejs.org). The videos open in your browser.
Double-clicking index.html shows a black page. Use npm run play instead.

EXPORT
The EXPORT prompt does this for you. It needs Node, Google Chrome, FFmpeg
and one small package. Or run it yourself:
   npm ci --ignore-scripts --no-audit --no-fund
   npm run check
   npm run movie          makes output/movie.mp4
   npm run vertical       makes output/vertical.mp4

Every take comes out different. Most of mine took 8 to 14 minutes.

three.js is included under the MIT license. See THREE-LICENSE.txt.
