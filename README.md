# Prompt Diff

Compares two versions of an AI prompt rule by rule, and points out what got lost or quietly weakened.

[Try it](https://lakshmiprasanna93.github.io/prompt-diff/)

## Why not a normal diff?

A text diff compares lines. Reorder a prompt and everything looks changed. Change "must" to "try to" and it's one word among many, even though the model may now skip that rule.

Prompt Diff pairs up rules that say the same thing, wherever they sit, and then asks what changed in meaning:

| It warns you when | Example |
|---|---|
| A firm rule is gone | "Never share another customer's details" was deleted |
| A rule got softer | "You must check the order" became "Try to check the order" |
| A rule may have flipped | "Do not promise a date" became "Promise a date" |
| A number moved | "After 2 failed attempts" became "after 4" |

## How it works

1. Each prompt is split into rules: one per bullet or sentence, with headings skipped.
2. Rules are paired by the words they share, best matches first.
3. Each pair is checked for firmness, for negatives and for numbers.
4. Anything without a partner is lost or added. Lost rules are shown where they used to be.

## Choices I made

- **Moving a rule isn't a change.** Order can matter to a model, but flagging every move buries the real losses.
- **The weakest word wins.** "Always ask, if possible" counts as soft.
- **No AI involved.** A tool for catching prompt mistakes shouldn't add its own.

## What it can't do

Matching is by shared words, so a complete rewrite shows up as one rule lost and one added. Token counts are estimates at four characters each. It's a checklist for your review, and it doesn't replace running your evals.

## Run it

Open `index.html`. For the 11 tests, with Node 18 or later:

```bash
node --test
```

## What I'd add next

- A link from each lost rule to the eval cases that cover it
- A warning when two rules in the same prompt disagree
