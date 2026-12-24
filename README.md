# Prompt Diff

Compares two versions of an AI prompt rule by rule, and points out what got lost or quietly weakened.

[Try it](https://lakshmiprasanna93.github.io/prompt-diff/)

## Contents

[Executive summary](#executive-summary) · [Problem and target user](#problem-and-target-user) · [My role](#my-role) · [Product decisions](#product-decisions) · [Evidence and results](#evidence-and-results) · [Limitations](#limitations) · [Next decision](#next-decision) · [Technical documentation](#technical-documentation)

## Executive summary

Prompt Diff pairs up rules that say the same thing, wherever they sit in two versions of a prompt, and then asks what changed in meaning:

| It warns you when | Example |
|---|---|
| A firm rule is gone | "Never share another customer's details" was deleted |
| A rule got softer | "You must check the order" became "Try to check the order" |
| A rule may have flipped | "Do not promise a date" became "Promise a date" |
| A number moved | "After 2 failed attempts" became "after 4" |

## Problem and target user

**Who:** anyone who changes an AI prompt and has to review what the change did.

**Why a normal diff doesn't work:** a text diff compares lines. Reorder a prompt and everything looks changed. Change "must" to "try to" and it's one word among many, even though the model may now skip that rule.

## My role

| | |
|---|---|
| **My contribution** | I chose the problem and the product direction, and decided what shipped. |
| **Development** | AI-assisted, under my direction. |
| **AI in the product** | **None.** It compares prompts written for AI, using word matching and rules. |
| **Evidence and docs** | 11 tests. No PRD, no accuracy evaluation and no user testing yet. |

## Product decisions

- **Moving a rule isn't a change.** Order can matter to a model, but flagging every move buries the real losses.
- **The weakest word wins.** "Always ask, if possible" counts as soft.
- **No AI involved.** A tool for catching prompt mistakes shouldn't add its own.

## Evidence and results

All 11 tests pass, covering how prompts are split into rules and how pairs are checked. It has not yet been tested on real prompt changes or with users.

## Limitations

- Matching is by shared words, so a complete rewrite shows up as one rule lost and one added.
- Token counts are estimates at four characters each.
- It's a checklist for your review, and it doesn't replace running your evals.

## Next decision

**Link each lost rule to the eval cases that cover it.** A lost rule matters most when nothing tests it, so this turns a warning into a decision: write a test, or accept the change.

After that:
- A warning when two rules in the same prompt disagree

## Technical documentation

### How it works

1. Each prompt is split into rules: one per bullet or sentence, with headings skipped.
2. Rules are paired by the words they share, best matches first.
3. Each pair is checked for firmness, for negatives and for numbers.
4. Anything without a partner is lost or added. Lost rules are shown where they used to be.

### Run it

Open `index.html`. For the 11 tests, with Node 18 or later:

```bash
node --test
```
