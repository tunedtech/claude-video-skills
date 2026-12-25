# reel-maker

A free Claude Code skill that makes short vertical videos (Instagram Reels, TikToks, YouTube Shorts) from start to finish.

**Script, voice, scenes, render.** Claude studies a few videos that are already working in your niche, pitches ideas ranked by what has worked on your account, writes a sixty-word script, gets an ElevenLabs voice back with the exact time of every word, builds the visuals as a web page in code (HyperFrames) where every movement lands on its word, takes screenshots of its own video to fix what looks wrong, and renders a finished 1080 × 1920 MP4.

Each account gets a playbook file: who it's for, how it talks, what it never does, and a results log of every video you post. That file does most of the work. Post, look at what happened, write it down, and the next batch gets better.

## What you need
- Claude Code (claude.com/claude-code, or the Code tab in the Claude desktop app)
- Node.js 22 or newer, ffmpeg and Python 3.9+
- An ElevenLabs account and API key for your own videos (the example doesn't need one)

HyperFrames downloads itself the first time it runs. Full steps: `references/setup.md`.

## Install
Paste this into Claude Code:

> Install the reel-maker skill from https://github.com/tunedtech/claude-video-skills into ~/.claude/skills, then set it up and render the example.

Or by hand:
1. Put this `reel-maker` folder in `~/.claude/skills/`, so the file sits at `~/.claude/skills/reel-maker/SKILL.md`.
2. Start a new Claude Code session and say: **"Set up reel-maker and render the example."**

You'll get the worked example, a 17-second reel about the 20-20-20 rule for tired eyes, rendered on your computer. It comes with its voice, so it needs no key. Before your own videos, save your ElevenLabs key in `~/.config/elevenlabs/key` (setup step 4); never paste it into the chat. Then say **"Make a playbook for my account"**, and after that, **"Make today's video."**

## What's inside
```
SKILL.md                    what Claude follows
scripts/reel.py             the pipeline: doctor, new, voice, captions, snap, render
assets/template/            the blank video project
examples/twenty-twenty-twenty/  the worked example
templates/PLAYBOOK.md       the empty playbook
references/                 setup, ideas, script, voice, scenes, self-check, loop
```

Posting is up to you: the skill stops at the finished MP4, a cover and a caption. If you use Motion Reel ([connect it](https://motionreel.app/agents)), Claude can also schedule posts after showing you a preview, DM people who comment a keyword, and read the numbers back for the next batch.
