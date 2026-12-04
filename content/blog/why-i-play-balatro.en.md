---
title: "Why Do I Play Balatro?"
description: "How does Balatro keep you playing?"
date: "2026-08-23"
tag: "Gaming"
image: "/blog/Balatro-wallpaper.png"
type: "blog"
draft: false
---

# What Is Balatro?

In short, Balatro is a roguelike deck-building game. The general goal is to make the best combinations you can with your deck and reach the score you need to clear each round. Your score comes from multiplying the chip value of the hand you play by its multiplier. At the start of every round you win, you earn some in-game money, which you can spend on new cards for your deck, Tarot cards, Spectral cards and Joker cards. The Jokers you buy let you push your deck's score even higher, increase the money you earn each round, or add cards to and destroy cards from your deck.

![Balatro Jokers](/blog/balatro-jokers.jpg)![Balatro Packages](/blog/balatro-packages.jpg)

# Why Do I Love It?

There are two main reasons I love this game. One of them comes from my love of math. What fascinates me most in the game is that your score starts at **300** and can climb all the way up to **1.8e308** (a 308-digit number). The game doesn't actually set a limit for the player here. The reason this is the highest reachable score is that the game stores it as a **64-bit floating-point** number, and since anything beyond that can't be represented, the score is replaced with **naneinf**. That is, **NAN-E-INF: Not A Number + E (the ×10^ of scientific notation) + INFinity**. Even if we can't fully grasp how big that number is, the fact that it's **more than the number of atoms in the universe** is really impressive.

The other reason is that the game is very fluid, and its roguelike structure lets you restart quickly. That constantly gives you the feeling of starting a fresh game. On top of that, it can be played offline and on mobile, which makes it my favorite way to spend the time I'd otherwise lose on the metro.

<video controls width="1920" height="1080">
  <source src="/blog/balatro-video.mp4" type="video/mp4">
</video>

# The Naneinf Video

The video you just watched is a screen recording of a run where I reached naneinf using a seed I found online (a text or numeric code that determines the whole game and how its randomness plays out). It may look a bit hard to follow at first, but the logic is actually very simple. The Joker combination I used is the most popular one in the game.

## Jokers
### - Baron: Each King held in hand multiplies the mult score by 1.5x.
### - Blueprint: Copies the ability of the Joker to its right.
### - Mime: Retriggers the held-in-hand abilities of cards in your hand.
### - Brainstorm: Copies the ability of the leftmost Joker.

## Card Setup
### - Steel Card: Steel cards held in hand multiply the mult score by 1.5x.
### - Red Seal: Retriggers the card one more time.


Every King in the deck gives us a multiplier of **(((\*1.5 (steel card) \*1.5 (Baron Joker) \*1.5 (Brainstorm copying Baron) \*1.5 (second Brainstorm copying Baron))<sup>2</sup> (Red Seal retriggering the whole reaction))<sup>2</sup> (retriggered again by Mime))<sup>2</sup> (Blueprint copying Mime)**, which is **1.5<sup>16</sup>**. **Since we hold 56 Kings in total, our mult score of 1 gets multiplied by 1.5 a total of 16×56 = 896 times (1×1.5<sup>896</sup>)**. Of course, landing a Joker lineup like this is pretty hard. It has maybe happened to me once in 400 games.

It's a bit confusing, but the fact that a pixel-art roguelike can give you this, and catching that moment, is genuinely exciting. In a game with so many other combinations, I'm still chasing new Jokers and new challenges.

![Balatro comparison](/blog/comparison.png)
