# Voice

```bash
python3 ~/.claude/skills/reel-maker/scripts/reel.py voice <video-dir>
```

## What it does
1. Joins the SCRIPT.md lines into one text and sends it to ElevenLabs' text-to-speech `with-timestamps` endpoint. What comes back isn't just the audio: it's the start and end time of every character.
2. Turns the characters into words and saves `assets/words.json` (`[start, end, word]` per word).
3. Speeds the take up with a pitch-safe time stretch (`speed:` in SCRIPT.md) and shortens long pauses from their middle (sentence gaps to 0.16 s, long beats to 0.26 s; commas and breaths stay as spoken). Word times follow every change, so they still match the audio exactly.
4. Evens out the level so the voice sits forward, and prints a pacing line.
5. Runs `captions`: matches every script word to its time, writes the captions and chapter times into `index.html`, sets the video's length, places the `> sfx` sounds, and prints the timing sheet.

The take is saved. Running `voice` again with the same script, voice, model and settings reuses it and costs no credits. Changing line breaks or `[brackets]` only needs `reel.py captions <video-dir>`; changing the words needs `voice`.

## Settings (SCRIPT.md frontmatter)
| Key | Default | What it does |
|---|---|---|
| `voice` | `nPczCjzI2devNBz1zQrb` (Brian) | ElevenLabs voice ID |
| `model` | `eleven_v4` | ElevenLabs model. `eleven_multilingual_v2` and `eleven_flash_v2_5` (cheaper) also work |
| `speed` | `1.1` | time stretch after the take; 1.0 to 1.2 sounds natural |
| `stability` | `0.45` | lower is more expressive, higher is steadier |
| `style` | `0` | ElevenLabs style exaggeration, 0 to 1 |
| `pauses` | `tight` | `natural` keeps the take's pauses as made |
| `end_hold` | `0.5` | seconds the video runs after the last word |

The account's voice and settings live in its playbook; copy them into each SCRIPT.md.

## Picking a voice
The default is **Brian**, one of ElevenLabs' premade voices. Premade voices work on the free plan. Others to try: Roger (`CwhRBWXzGAHq8TQ4Fs17`, laid-back), Matilda (`XrExE9yKIg1WjnnlVkGX`, clear and professional), Jessica (`cgSgspJ2msm6clMCkdW9`, bright and warm), Sarah (`EXAVITQu4vr4xnSDxMaL`, confident), Charlie (`IKne3meq5aSn9XLyUdCD`, Australian, energetic), Lily (`pFZP5JQG7iQjIQuC4Bku`, British).

To let the person choose by ear: make the same short hook line in three or four voices (a scratch SCRIPT.md each, about 60 credits apiece), send them the files, and save their pick in the playbook.

Voices from ElevenLabs' Voice Library need a paid plan. A person can also clone their own voice in ElevenLabs and use its voice ID here.

## Pacing
The pacing line reads like `Pacing: 9% silence, 0 gaps over 0.3 s, longest 0.26 s -> flows well`. The target is about 10% silence or less and no more than three gaps over 0.3 s. If it drags, chain sentences in the script (`script.md`, Flow) rather than pushing the speed past about 1.2. If a voice sounds rushed, lower `speed` to 1.0 or set `pauses: natural`.

## When it fails
- `No ElevenLabs key`: setup step 4.
- `401`: the key was refused. Copy it again from elevenlabs.io → Developers → API keys.
- `402` or `paid_plan_required`: the voice is a library voice on a free plan. Use a premade voice.
- Quota or credits: the month's credits are used up.

Never print the key, and never ask the person to paste it into the chat.
