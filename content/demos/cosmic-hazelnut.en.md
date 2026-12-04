---
title: "How The Cosmic Hazelnut was made"
date: "2026-12-05"
---

# The idea

A squirrel, a sapling and a hazelnut. That was the starting point: a tree that grows from a Black Sea hazelnut all the way into space. Every nut the squirrel gathers makes the tree taller, the sky darkens as it climbs, stars come out, and eventually you reach the top layer of the atmosphere, the exosphere. The cosmic hazelnut is waiting there.

I didn't build the game in one go; I built it in rounds, playing it and changing it each time. The first version had only the squirrel, the tree and the timing box. After every round I played it and wrote down what was missing or annoying. Growth was too fast, so we slowed it down to roughly 100 nuts. I wanted missed nuts to fall and score nothing, and we added a green target zone inside the box. Then came the granny chasing the squirrel with her broom at the start, the thieving crows, combos, rare golden and diamond nuts, and accessories like hats, ties and scarves. Last came a boss fight at the top and a glide back down as a flying squirrel.

# How it plays

- W A S D moves the squirrel along the branches. Next to a nut a box appears above it; press SPACE to stop the sweeping bar on the green zone. The light green strip in the middle is a bullseye and grows the tree 30% more.
- The higher the tree, the narrower the green zone and the faster the bar. A golden nut (5% chance) is worth four nuts but is harder. A diamond nut (1% chance) is worth eighteen, and its green zone is barely a line.
- Every nut you catch in a row adds 5% to growth, up to 50%. Crows multiply as the tree grows (up to four) and snatch your nuts.
- In the exosphere the cosmic hazelnut wakes up. It hovers over the crown throwing burning shells at you, then lands on a branch and waits there for a few seconds. You have to catch it four times.
- Then the squirrel hugs the nut and glides down like a flying squirrel: A/D steers, S dives, W floats. Crows cross its path and send it tumbling. Your time stops the moment you touch the grass.
- Every game rolls a new coat: red, white, black, grey, brown, light brown and dark brown, plus a golden squirrel at a 2% chance. The portrait in the bottom-left follows your coat and the accessories you pick up.

![The portrait in the bottom-left: eight coats and different accessories](/demos/cosmic-hazelnut-portraits.png)

# Technical

There isn't a single ready-made image or sound file in the game; everything is drawn and synthesised in code.

## Graphics

- The game draws into a tiny 384×216 canvas, and the browser scales it up with `image-rendering: pixelated`, so one game unit is exactly one pixel on screen.
- Sprites are written as lines of text: each character stands for a palette colour. The browser paints them into small canvases the first time they're used and caches them. Coats recolour six of those characters, and accessories are tinted into five colourways each through three colour characters.
- The backdrop (the sky gradient, sun, stars, auroras and the garden) is drawn with nothing but filled rectangles. The randomness comes from a fixed seed, so everything lands in the same place every time.
- The height in the HUD is scaled to the real atmosphere layers: troposphere 12 km, stratosphere 50 km, mesosphere 85 km, thermosphere 600 km.

## The tree

- The tree is a graph of nodes and the branches between them. Every nut you catch leaves a "growth budget" that is handed out to the growing tips.
- How far a branch can reach depends on how far it is below the top, which is why the tree is wide at the bottom and pointed at the top. Trunk thickness comes from how many branches a limb carries above it.
- The squirrel doesn't fly around freely; it walks on that graph. At a fork it takes the branch that best matches the direction you're pressing.

## Sound

- The music is generated live with Web Audio: two square waves, a triangle-wave bass and drums made from noise, playing an original 16-bar loop.
- As the tree climbs, layers join in, the tempo rises from 112 to 140, and in the final stretch the song modulates up a whole tone. A tension layer kicks in when the granny closes in and during the boss fight.

## The comparison

- When you finish, your time is placed on a distribution of other players' times. For now the curve is made of 400 players simulated with the game's own growth rules; it will shift to real results as they come in.

# The process

I built the game together with Claude Code. I decided the idea, the rules and what changed in each round, and we wrote the code together. In the first round the sprites, the sound engine and the backdrop went to separate agents working in parallel, and the game engine brought them together. I made the cover image and the squirrel's portrait with Gemini. We snapped the cover onto the game's pixel grid (384×216) and cut it down to 96 colours, and turned the portrait into a 48×48 grid and mirrored it.

The bugs along the way were fun in their own right. In the first version the tree never grew at all, because the trunk's tip was never added to the list of growing tips. On the next try the trunk ran 600 pixels off to the left because of a sign error in the sway maths. For a while the crow couldn't reach a nut either: once its target was shifted so the beak, not the body, met the nut, it flipped direction every frame and just jittered in mid-air.

The last rounds were all about balance. The boss was far too hard at first, so we made it easier, then a notch harder again. Crows hitting the squirrel felt unfair, so now they only steal nuts. And catching nuts ended up about 18% harder.
