---
title: "Pofu"
description: "An open-source pocket pet that lives on your iPhone Home Screen. No app to open; you take care of it right from the widget."
date: "2026-12-17"
tag: "Game / iOS Widget"
image: "/projects/pofu-wallpaper.png"
type: "case-study"
draft: false
---

# About

Remember those keychain pets you had to keep alive under your desk at school? **Pofu** is my take on that feeling for the iPhone Home Screen. There's no app to open; the whole game lives in the widget. You feed it, play with it and clean up after it. Forget it for a day and it leaves.

[Source code and setup on GitHub](https://github.com/OSMANSAKIR/pofu)

<video controls width="1440" height="1080" poster="/projects/pofu-promo-poster.jpg">
  <source src="/projects/pofu-promo-4x3.mp4" type="video/mp4">
</video>

# How it plays

- **Day one, it's an egg.** The egg comes in its own color, so the color gives away who's inside. All you can do is keep it warm, and a warm egg hatches a happier baby.
- **It hatches at midnight.** Then it grows from baby (days 2–3) to teen (days 4–7) to adult. Whatever is on its head grows with it: one antenna becomes two, then three longer ones.
- **It gets hungry, bored and messy over time.** A full belly lasts about 12 hours and joy about 16, and it makes a little mess every 4 hours. Even while your phone is in your pocket.
- **One tap to take care of it.** Feed, play, clean. Leave it hungry for a whole day and it leaves, and all you get is an empty nest and a "New egg" button.
- **It sleeps at night,** from 23:00 to 07:00.

![Moods: hungry, bored, dirty, asleep, and happy in dark mode](/projects/pofu-duygular.png)

# Nine characters

Every new egg hatches a Pofu you haven't met yet: Pofu, Mofu, Lofu, Tofu, Bofu, Zofu, Kofu, Nofu and Rofu. Each has its own color and its own detail that grows on its head: bunny ears, a sprout, horns, antennae, cat ears, a tuft of hair...

![The nine Pofus](/projects/pofu-karakterler.png) ![Zofu, from egg to adult](/projects/pofu-zofu.png)

![Every character, from egg to adult](/projects/pofu-evrim.png)

# A different view in every size

- **Small:** Pofu and a Feed button. The second button is whatever it needs right now: Clean if there's a mess, Play otherwise.
- **Medium:** its mood, three meters and all three actions.
- **Large:** a diary of everything you did.
- **Extra large:** a 14-day care streak, when it gets hungry next, and how many Pofus you've met.
- **Lock Screen and Control Center:** you can see if Pofu is hungry before you even unlock your phone, and feed it with one tap.

![Large widget in light and dark mode](/projects/pofu-boyutlar.png)

# Get it

1. You need iOS 26.4 or later on your iPhone or iPad and the latest Claude app. Widgets are currently in beta on the Pro, Max and Ultra plans.
2. Give Claude the **widget.js** and **widget.json** files from [GitHub](https://github.com/OSMANSAKIR/pofu) and ask: "Make this my Home Screen widget."
3. Add Claude's "Widgets" widget to your Home Screen and choose Pofu.

# Technical

Pofu runs as a Claude Home Screen widget (iOS 26.4 and later). The widget is a few hundred lines of JavaScript, and the app draws it with SwiftUI. I built the project with the help of Claude Code.

- **No server, nothing running in the background.** Every meter is worked out from the time of your last tap. The widget works out ahead of time when its mood will change and prepares a picture for each of those moments, so Pofu gets hungry on its own even while the app is closed.
- **Every Pofu is drawn in code.** A few rounded rectangles, circles and a single line for the face. There are no image files.
- **The promo video is code too.** A single GSAP timeline is captured frame by frame in headless Chrome and turned into a video with ffmpeg. The music is synthesized in code as well: electric-piano chords, brushed drums, kalimba and vinyl crackle. The tempo is set so the egg hatches right on a downbeat.

## Widget

- JavaScript (the Claude widget runtime)
- Phosphor Icons

## Video

- GSAP and SVG
- Playwright and ffmpeg

## Release

- [GitHub](https://github.com/OSMANSAKIR/pofu)
- Open source under the MIT license
