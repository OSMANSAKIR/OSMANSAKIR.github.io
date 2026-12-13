---
title: "CSRUN"
description: "A gamified, open-source study app that covers the whole computer engineering curriculum, from 101 to 402."
date: "2026-12-13"
tag: "Education / Game"
image: "/projects/csrun-wallpaper.png"
type: "case-study"
draft: false
---

# About

After finishing [ENGRUN](/projects/engrun), I wanted to apply the same approach to my own field. In a computer engineering degree, topics are spread across four years and dozens of courses: Big-O, compilers, operating systems, databases, distributed systems... Once you graduate, there's no tidy way to review all of it from start to finish. **CSRUN** is the app I built to fill that gap, a sibling to ENGRUN.

The app doesn't ask you to write code; it checks whether you understand the concepts. It has 600 original questions across 13 branches of computer engineering. After every question it explains why the right answer is right and why each wrong option is wrong.

The interface and explanations are in Turkish; technical terms stay in English, the way engineers in Turkey actually talk.

[Try the app](https://osmansakir.com/csrun/) · [GitHub](https://github.com/OSMANSAKIR/csrun)

![CSRUN home screen](/projects/csrun-harita.jpg) ![Curriculum map](/projects/csrun-mufredat.jpg)

# From 101 to 402

At Turkish universities, course codes show the year: 1xx is first year, 4xx is fourth year. In CSRUN I used these codes to show how **deep** a question goes:

- **101 Basics:** Recognize the concept. "In what order does a stack remove elements?"
- **201 Apply:** Apply the concept to a small case, like finding the complexity of a short piece of pseudocode.
- **301 Analyze:** Compare two approaches or find the cause of a bug.
- **401 Design:** Pick the best decision, or the biggest risk, in a realistic situation with stated constraints.
- **402 Capstone:** Linked questions about a single scenario that combine several branches. For a parcel-tracking system, for example: first the queue, then the database, then security.

The level says how deep a question is, not which year the topic is taught in. "What is Raft?" is fourth-year material but a 101 question. Answer at least 8 questions at a level with 70% of your recent answers correct, and you move up to the next level.

The home screen has a **curriculum map**. It colors your recent accuracy for each of the 13 branches and 4 levels, so you can see at a glance where you're weak.

# The game side

I carried the game mechanics over from ENGRUN. In **Run** mode the gates are now levels instead of exam sections: you start at 101 and work up to 402. Each gate mixes questions from different branches.

- Score is still **chips × multiplier**. The multiplier grows with each correct answer in a row, and harder levels are worth more chips.
- Wrong answers cost hearts.
- Jokers unlock as you master an area. **Big-O Eye** doubles chips on algorithm and data-structure questions, **Kernel** on operating-system and concurrency questions, and **Architect** on distributed-systems and database questions.

The learning side rests on the same principles as ENGRUN:
- **Confidence bet:** Before answering you pick "I'm sure", "Not sure" or "Guess". Questions you got wrong while sure go into the red deck and come back first.
- **Spaced repetition:** A question you get wrong comes back the same day, then after 1, 3 and 6 days.

![Question screen](/projects/csrun-soru.jpg) ![Explanation screen](/projects/csrun-aciklama.jpg)

# The questions

**Which branches?** To settle the branch list, I had two different AI models critique it from both a curriculum and an industry point of view. That critique changed the list quite a bit:
- Theory of computation stopped being its own branch. P/NP moved to Algorithms and automata to Compilers.
- Concurrency became a branch of its own.
- A new branch was added for AI and machine learning.

**The rules:** No trivia, so no port numbers, layer numbers or names. My test was: "Could someone who understands the topic, but never memorized this detail, reason their way to the answer?" Wrong options come from real misconceptions, and there are no "all of the above" or "none of the above" options. There's no code writing, but Big-O and concurrency questions can include up to 8 lines of pseudocode to read.

**How they were written and checked:**
- The 600 questions were split into 25 chunks, and a separate AI agent wrote each chunk.
- Every question was then solved from scratch by a separate model that never saw the answer key.
- It reached the same answer on all 600. The 3 questions it flagged were reviewed separately, and two of them were reworded for clarity.
- A validation script checks every question for format, tags and option balance. Correct answers are spread evenly from A to E.

![402 scenario](/projects/csrun-senaryo.jpg)

# Design

I wanted CSRUN to look nothing like ENGRUN:
- ENGRUN feels like a late-night arcade: neon colors, rounded corners, glows.
- CSRUN feels like an engineering datasheet: sharp corners, thin rules, no shadows and a single blue accent, inspired by IBM's Carbon design system.

It uses IBM Plex Sans for text and IBM Plex Mono for numbers and code. Both light and dark themes are supported.

The two apps link to each other. CSRUN's top bar has a button to ENGRUN, built in ENGRUN's own design language: gold, the Bungee typeface and a 3D bottom shadow. ENGRUN's button to CSRUN is built in CSRUN's language: dark background, a blue `>_` mark and sharp corners.

# Technical

CSRUN grew out of ENGRUN's codebase. Spaced repetition, the confidence bet, run mode and saving stayed as they were. I removed the YDS-specific parts: the exam calendar, the target-score planner, the dictionary and the vocabulary cards. In their place came branches, levels, the curriculum map, a placement test and a general test. A single JSON file is the source of truth for branches, tags and levels; both the app and the validation script read from it. I built the app with the help of Claude Code.

Anyone who wants to can enter their own Anthropic API key to turn on "Explain this differently" and "Generate a similar question". The key stays in the user's own browser.

## Frontend

- TypeScript (strict), HTML, CSS; no framework
- Vite (dev server and build)
- Web Audio API (music that changes with the level, and sound effects)

## Data

- JSON (600 questions, branch and tag lists)
- Python (question validation and blind-solve tools)

## Testing and deployment

- Vitest (unit tests)
- GitHub Actions (type checking, tests, question validation and automatic deployment)
- GitHub Pages
- Code is open under MIT, questions under CC BY-NC 4.0

## Design

- IBM Plex Sans and IBM Plex Mono
