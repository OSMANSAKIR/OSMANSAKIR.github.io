---
title: "ENGRUN"
description: "A gamified, open-source study app for people preparing for YDS, e-YDS and YÖKDİL."
date: "2026-11-24"
tag: "Education / Game"
image: "/projects/engrun-wallpaper.png"
type: "case-study"
draft: false
---

# About

With 10 days left until the YDS (Turkey's national English proficiency exam), I realized that just solving practice tests wasn't getting me very far. I'd solve a test, look at my mistakes, and then get stuck in the same places on the next one. So I decided to build myself a study tool that I'd actually want to open every day until the exam, and that would genuinely teach me something. The result was this app, first called **YDS Koşusu** ("YDS Run"). Later, once it turned into a product anyone could use, I renamed it **ENGRUN**.

I didn't want to drop the project after the exam either. I made it usable for everyone and released it as open source. The app supports YDS, e-YDS and YÖKDİL, and includes 420 original questions, 4 full practice test sets among them.

[Try the app](https://osmansakir.github.io/engrun/) · [GitHub](https://github.com/OSMANSAKIR/engrun)

![engrun wide](/projects/engrun-genis.jpg)

# How does it work?

When you open the app, you first choose which exam you're preparing for and pick your exam date from the ÖSYM (the national exam authority) calendar. Once you enter your target score and how much you can study per day, it builds you a daily roadmap up to the exam. The plan isn't fixed; every day it looks at the questions you've solved and moves the sections where you lose the most points to the front. As the exam gets closer, practice tests become more frequent, and in the final days you only review your old mistakes instead of starting new topics.

For the game side, I took inspiration from Balatro. Every section of the exam is a "gate," and to pass a gate you need to reach the target score. Your score is calculated as **chips × multiplier**: the multiplier grows as you get answers right in a row, and you lose hearts when you get them wrong. As you master a topic, Jokers unlock too. For example, once you answer 20 conjunction questions correctly, you start earning double points on conjunction questions. This way, the rewards in the game are tied to studying the topics you're weakest in.

![Exam selection](/projects/engrun-hedef.jpg) ![Run mode](/projects/engrun-kosu.jpg)

# The learning side

The gamification part is fun, but my real goal was learning. That's why I tried to base every mechanic in the app on research about how people learn:

- **An explanation after every mistake:** You immediately see why the correct answer is right, why each wrong option is eliminated, and which keywords in the question are clues.
- **"How sure are you?":** Before answering, you choose "Sure", "Unsure" or "Guess". Questions you were sure about but got wrong fall into the "red deck" and come back more often, because people learn best from exactly these kinds of surprising mistakes.
- **Spaced repetition:** A question you got wrong comes back the same day, and then again 1, 3 and 6 days later.
- **Word marking:** Tap a word you don't know and its meaning pops up, and the word is added to your flashcards.
- **No music while reading:** Music automatically fades out on reading questions, and practice tests are completely silent.

![Explanation screen](/projects/engrun-aciklama.jpg)![Question screen](/projects/engrun-analiz.jpg) 

# Questions

The questions were the most demanding part of the project. ÖSYM questions are copyrighted, so I couldn't use them in a public project. That's why I had every question written from scratch so that it measures the same skill as a real YDS question at the same difficulty, but with a completely different topic, sentences and answer options. For example, if the source question tests tense agreement, the new question tests tense agreement too, but on an entirely different subject.

Then I put them through two checks. The first was a copy check: I compared every question with its source word by word and had any overlapping phrasing rewritten. The second was a "blind solve": each of the 320 questions in the practice test sets was solved from scratch by a separate solver that couldn't see the answer key, and every single one came out with the same answer. That way, I weeded out broken questions and ones with two correct answers.

<video controls width="3338" height="2160">
  <source src="/projects/engrun-run-video-4k-v2.mov" type="video/mp4">
</video>

# Technical

The app is written in TypeScript. There's no framework, no server and no accounts; progress is stored in the browser. The music and sound effects aren't files either; they're generated in code inside the browser, so there are no copyright worries. I developed the app with the help of Claude Code.

The first version was a single 2,800-line HTML file, written to be ready in time for the exam. As the project grew, I split the code into separate modules in `strict` TypeScript: settings, game logic, screens and audio. Since the logic parts like scoring, spaced repetition and the daily plan are separate from the screens, they're covered by unit tests. On every update, GitHub Actions runs the type check, the tests and the question-file validation; if everything passes, it publishes the site automatically.

Anyone who wants to can also enter their own Anthropic API key to unlock the "Explain this differently" and "Generate a similar question" features. The key stays only in the user's own browser and is only ever sent to Anthropic; it's never written into the progress data.

And of course, once the project grew, I wanted to sign it with a logo too. For that, I used **Adobe Illustrator 2027**. The word "ENG" stands for English, and "RUN" stands for the runs you do inside the app. The character in the middle also represents those runs. And as a small detail, the letters 'G' and 'U' represent the gates. After making the logo, I also designed a square version for the browser tab icon.

![engrun logo](/projects/engrun-logo-y.jpg)

## Frontend

- TypeScript (strict), HTML, CSS; no framework
- Vite (dev server and build)
- Web Audio API (music and effects)

## Data

- JSON (question sets and dictionary)
- Python (question validation and dictionary tools)

## Testing and deployment

- Vitest (unit tests)
- GitHub Actions (type check, tests, data validation and automatic deployment)
- GitHub Pages
- Code is open under MIT, questions under CC BY-NC 4.0

## Design

- Adobe Illustrator 2027
