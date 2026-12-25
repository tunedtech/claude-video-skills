CARTOON LAB    /    Museum Heist

1. Extract the whole archive. Double-click Start.html in the extracted folder.
   Try a desktop browser with WebGL 2, preferably Chrome. If the preview
   is blank, check hardware acceleration and keep all the folders together.
   Play, scrub and try Orbit. Click Duck and go to 9 seconds. The preview
   is silent. Changing the controls or prompt text lasts until you reload.

2. For guided editing, open this entire folder in Claude Code or Codex.
   Copy prompt 1 from Start.html and paste it into chat. This is a local
   project skill. You do not need to install a global skill. You can also
   edit the project yourself. Separate services may require paid access.

3. Exporting requires Node.js 20 or newer with npm, desktop Google Chrome,
   FFmpeg on your PATH and the pinned playwright-core dependency. Read the
   files before running them. From this folder, with a fresh copy, run

      npm ci --ignore-scripts --no-audit --no-fund
      npm run check
      npm run preview

   The first command gets the dependency from the npm registry and
   replaces this project's node_modules folder. The check should report
   Ready to render. Review output/preview.mp4 before the longer export.

4. In a copy, change prop:"diamond" to prop:"duck" in scene/lab.js
   and reload Start.html. This changes the saved version. The movie
   starts with the same first four seconds either way. To see the new
   object, scrub to the pickup or export the full movie.

5. Optional narration goes in sound/voice.wav. Record the lines yourself
   using TIMING.md. Leave silence for the claps and trim to 21.2 seconds.
   The full export mixes it with sound/effects.wav. With no voice file
   you get the complete score and effects. To export run

      npm run movie

   Open output/movie.mp4. Move existing movies or unfinished .part.mp4
   files somewhere safe before trying another export. For a new take,
   keep a backup and use a fresh output folder.

The preview uses the bundled Three.js library. See vendor/THREE-LICENSE.txt.
No account connection is required to preview or render locally.
