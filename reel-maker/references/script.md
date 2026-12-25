# Script

The script is the video. Great motion can't save a weak line, so this is where to spend effort.

## Length and shape
- **About sixty words** (50 to 75), which is 18 to 25 seconds at the default voice speed.
- **Hook:** one line that names the finished thing or the result, said so the first frame can show it. "Staring at screens all day? This rule gives your eyes a break."
- **Beats:** two to four. Write them as things that happen on screen, not facts to read out: every beat needs a picture.
- **Payoff:** the best moment comes last.
- **Ending:** the payoff line, then a short follow line if the account wants one ("Follow for more small fixes."). The end card starts on the word "follow".

## Hooks
Follow the rules in SKILL.md: open on the result, not the tool's name, and keep the first three seconds clean. Also:
- No warm-up, no "hey guys", no "in this video".
- Promise only what the video shows.
- Write two or three other hooks and show them with the script.

## Writing rules
It's written to be heard, then read as captions.
- Short sentences, one idea per line, contractions, words a twelve-year-old knows.
- No exclamation marks. Energy comes from specifics.
- Cut filler and hype: simply, just, actually, literally, super, game-changer, unlock, supercharge, seamless, effortless, dive in, level up, here's the thing, let's be honest.
- No question-then-answer pairs ("Want to save time? Here's how."), no "it's not just X, it's Y", no lists of three adjectives.
- Specifics beat adjectives: "the yolk is still runny" beats "perfectly cooked".

## Flow
Every full stop becomes a pause in the voice. Write so it keeps moving:
- Chain clauses with and, so, then: "Lower it into boiling water, and at six minutes the yolk is still runny."
- No short fragments as their own sentence. Fold them into the line before.
- Mark two or three real pauses at most, with `> beat` after the line (the end of the hook, the payoff).
- `voice` prints a pacing line. Silence over about 10% means the script needs chaining, not a faster voice.

## Facts
- Check every fact, number and claim before the voice is made. Search when unsure.
- No made-up statistics. If a number can't be sourced, cut it.
- Keep the source and date in a `>` note at the top of SCRIPT.md.

## SCRIPT.md format
```markdown
---
title: The 20-20-20 rule
handle: your.handle            # end card; delete the line for none
tagline: Small fixes, one at a time
voice: nPczCjzI2devNBz1zQrb    # from the playbook
model: eleven_v4
speed: 1.1
---
> Facts: eye doctors' tip for screen strain: every 20 minutes, look 20 feet (about 6 m) away for 20 seconds.
# Hook
Staring at screens all day?
This rule gives your [eyes] a break.
# Minutes
Every [twenty minutes,]
> sfx tick @twenty
# Feet
look at something [twenty feet] away
> sfx swoosh @away
# Rule
That's the [{20-20-20|twenty twenty twenty}] rule.
[Follow] for more small fixes.
```
- `# Heading` starts a chapter: one beat. The name is for you; `CH("Feet")` in the scenes gives its start and end.
- **One line is one caption.** 2 to 6 words, broken where a speaker breathes. Very short lines merge into the next.
- `[brackets]` highlight the key word or two on screen, usually one per line: the number, the name, the payoff word.
- `{shown|spoken}` shows one thing and says another: `[{$1,200|twelve hundred dollars}]`, `{2026|twenty twenty-six}`, `{20-20-20|twenty twenty twenty}`, `{SALE|sale}`. Use it for numbers over twenty, symbols, and words in capitals (the voice spells capitals out letter by letter).
- Write every other number the way it's said ("twenty minutes", "twenty-three").
- `> beat` after a line adds a short pause there.
- `> sfx NAME @word` puts a sound on a word: `@twenty#2` for its second time, `+0.1` to shift it, `v=0.3` for volume. Sounds: pop, tick, thud, swoosh, ding. About one every three or four seconds at most.
- Any other line starting with `>` is a note and isn't spoken.

## Check before showing it
- [ ] About sixty words?
- [ ] Does the hook name the result, and can frame 0 show it?
- [ ] Does every beat have a picture?
- [ ] Best moment last?
- [ ] Every fact checked, no slop words, no exclamation marks?
- [ ] Repeated words counted, for `at("word", n)` later?
- [ ] Two or three other hooks written?
