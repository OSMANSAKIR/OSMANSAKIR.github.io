---
title: "How The Cosmic Hazelnut was made"
date: "2026-12-05"
---

# The idea

A squirrel, a sapling and a hazelnut. That was the starting point: a tree that grows from a Black Sea hazelnut all the way into space. Every nut the squirrel gathers makes the tree taller, the sky darkens as it climbs, stars come out, and eventually you reach the top layer of the atmosphere, the exosphere. The cosmic hazelnut is waiting there.

I didn't build the game in one go; I built it in rounds, playing it and changing it each time. The first version had only the squirrel, the tree and the timing box. After every round I played it and wrote down what was missing or annoying. Growth was too fast, so I slowed it down to roughly 100 nuts. I wanted missed nuts to fall and score nothing, so I added a green target zone inside the box. Then came the granny chasing the squirrel with her broom, the thieving crows, combos, rare golden and diamond nuts, and accessories like hats, ties and scarves. After that I added a boss fight at the top and a glide back down as a flying squirrel. Last, I gave each layer of the atmosphere its own hazard and the branches different rewards and risks, packaged the game as standalone builds for itch.io and GamePix, and made it playable on phones.

# How it plays

- W A S D moves the squirrel along the branches. Next to a nut a box appears above it; press SPACE to stop the sweeping bar on the green zone. The light green strip in the middle is a bullseye and grows the tree 30% more.
- On a phone or tablet, drag on the left half to move (a stick appears under your thumb) and tap the right half to stop the bar; held upright, a pad appears under the game. On the glide, drag to steer, pull down to dive and push up to float.
- The higher the tree, the narrower the green zone and the faster the bar. A golden nut is worth four nuts but is harder. A diamond nut is worth eighteen, and its green zone is barely a line.
- Every nut you catch in a row adds 5% to growth, up to 50%. That multiplier is always on screen, under your nut count.
- At the start the granny walks up to the tree and grabs anything within reach of her broom. Even once you're out of reach, she throws her slipper at you while you're still in range.
- Crows multiply as the tree grows (up to four) and snatch your nuts.
- Branches come in three kinds. Leafy ones are ordinary. Blossoming ones grow nuts more often, but the crows go there first. Dry ones have a 35% chance of a golden nut and a 5% chance of a diamond, but stay on one longer than 1.8 seconds and it creaks and shakes you off.
- Every layer has a single hazard of its own, so they never pile up:
  - Troposphere: dry branches.
  - Stratosphere: wind. You see which side a gust is coming from, then it pushes you along the branch.
  - Mesosphere: a rain storm. Where lightning will strike is marked 1.1 seconds ahead; stay there and it hits you and burns off the nuts nearby.
  - Thermosphere: meteors. Their path is shown before they fly, aimed at where you are right then.
- In the exosphere the cosmic hazelnut wakes up. It hovers over the crown throwing burning shells at you, then lands on a branch and waits there for a few seconds. You have to catch it four times; once it's down to half, it throws two shells at a time.
- Then the squirrel grabs the nut, leaps off the treetop and glides down like a flying squirrel: A/D steers, S dives, W floats. Pull out of a dive with W and the speed turns into a swoop forward. Crows, lightning and wind can catch you on the way.
- Close to the ground it lets go of the nut, which thumps down ahead and bounces. The squirrel flares like a parachutist through three poses, lands on both feet and sits down next to the nut. Your time stops the moment you touch the grass.
- Every game rolls a new coat: red, white, black, grey, brown, light brown and dark brown, plus a golden squirrel at a 2% chance. The portrait in the bottom-left follows your coat and the accessories you pick up.

![The portrait in the bottom-left: eight coats and different accessories](/demos/cosmic-hazelnut-portraits.png)

# Technical

There isn't a single ready-made image or sound file in the game; everything is drawn and synthesised in code.

## Graphics

- The world is drawn into a tiny 384×216 canvas, so one game unit is exactly one pixel.
- The camera, though, doesn't step a pixel at a time. The world is drawn at the camera's whole-pixel position, then shifted by the camera's fraction as it's scaled up four times. Scrolling moves in quarter-pixel steps while the art stays on its own pixel grid.
- Sprites are written as lines of text: each character stands for a palette colour. The browser paints them into small canvases the first time they're used and caches them. Coats recolour six of those characters, and accessories are tinted into five colourways each through three colour characters.
- The glide, dive and landing poses each have their own box and body centre, so hats and scarves sit right in every pose.
- The backdrop and the weather (the sky gradient, storm clouds, jet-stream streaks, rain, lightning, the meteor shower, auroras and the garden) are drawn with nothing but filled rectangles, or small images drawn once and cached. The layers blend into each other by height, with no hard seams. The randomness comes from a fixed seed, so everything lands in the same place every time.
- The height in the HUD is scaled to the real atmosphere layers: troposphere 12 km, stratosphere 50 km, mesosphere 85 km, thermosphere 600 km.

## The tree

- The tree is a graph of nodes and the branches between them. Every nut you catch leaves a "growth budget" that is handed out to the growing tips.
- How far a branch can reach depends on how far it is below the top, which is why the tree is wide at the bottom and pointed at the top. Trunk thickness comes from how many branches a limb carries above it.
- Each side branch gets its kind (leafy, blossoming or dry) when it sprouts, and every segment of that branch shares it. The trunk has bark grooves and knots, and the branches are lit on top and shaded underneath; all of it is fixed to the wood, so it stays put as the camera moves.
- The squirrel doesn't fly around freely; it walks on that graph. At a fork it takes the branch that best matches the direction you're pressing.

## Sound

- The music is generated live with Web Audio. An original, unhurried 16-bar loop at 80–88 BPM plays underneath: a pad of seventh chords that swells in and out, a triangle-wave music-box arpeggio and a sparse melody, all through a gentle low-pass filter.
- As the tree climbs, the melody, a second voice and soft drums join one by one; the tempo barely moves. A low heartbeat comes in underneath when the granny closes in and during the boss fight.
- The whoosh of the wind, the crackle and then the thunder of lightning, the whistle of a meteor, the creak of a dry branch and the flying slipper are all synthesised live by the same engine.

## The comparison

- When you finish, your time is placed on a distribution of other players' times. For now the curve is made of 400 players simulated with the game's own growth rules, including the time the weather knocks them back. It will shift to real results as they come in.

# The process

The bugs along the way were fun in their own right. In the first version the tree never grew at all, because the trunk's tip was never added to the list of growing tips. On the next try the trunk ran 600 pixels off to the left because of a sign error in the sway maths. For a while the crow couldn't reach a nut either: once its target was shifted so the beak, not the body, met the nut, it flipped direction every frame and just jittered in mid-air.

The later rounds were mostly about balance. The boss was far too hard at first, so I made it easier, then a few notches harder again. Crows hitting the squirrel while it climbed felt unfair, so there they only steal nuts; on the glide down they still get in the way. And catching nuts ended up about 18% harder.

In the last round my first try put all the weather in at once; meteors, rain and wind together made the game a mess. Giving each layer a single hazard made it readable, and gave every layer its own character. The landing had a glitch too: the nut jumped from under the squirrel to beside it in a single frame, and the camera twitched for a moment. Letting go of the nut on the way down and giving the squirrel a three-pose landing made that moment smooth.
