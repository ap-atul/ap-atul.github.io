---
title: "llms are making us forget how to code"
description: "tab, accept, repeat. writing code is a practice, and when you stop practicing, coming back is hard. llm written code doesn't feel like home, and shipping it feels a bit like cheating."
date: "03 Dec 2026"
keywords: "llms making developers lazy, forgetting how to code, ai making programmers worse, vibe coding, coding without ai, developer skills ai, claude, copilot"
tags: ["hot-take", "llms", "tech", "learning"]
draft: false
---

Here's my hot take: LLMs are making developers lazy, me included. Not because the tools are bad, they're really good. That's the problem.

You open your editor, write a comment, press tab, accept. Ask the chat to fix the error. Accept again. A whole day goes by and you've shipped a lot, but you can't remember writing a single function yourself.

## writing code is a practice

Coding is a skill like playing guitar or going to the gym. You get good at it by doing reps, and you lose it when you stop.

The reps are the boring parts. Remembering the syntax for a `reduce`. Looking up how a library works. Reading a stack trace line by line. Adding `console.log` everywhere until the bug shows itself. None of it is fun, but it's how the knowledge sticks.

LLMs take away exactly those reps. You don't read the docs, you ask. You don't read the error, you paste it. You don't think about the structure, you describe it and let the model decide. It feels productive, and in the short term it is. But the muscle isn't being used, and it slowly goes away.

## coming back is hard

You only notice it when you try to code without help.

Open a blank file and write something from scratch, no autocomplete, no chat. It feels strange. You know what you want, but you don't know where to start. You forget the method name. You reach for the chat window for things you used to type without thinking, like a loop or a date format.

I noticed it on a weekend side project. I turned off autocomplete and closed the chat, just to see how it felt. I've been writing Android apps for more than five years, and I sat there trying to remember how to set up a `RecyclerView` adapter. Something I used to type half asleep took me twenty minutes and two trips to the docs. That was a bit scary.

The worst part is the friction. Thinking through a problem on your own is slow and uncomfortable, and once you're used to instant answers, that discomfort feels unbearable. So you open the chat again, and the gap gets a little wider.

## it doesn't feel like home

Code you write yourself is like your own house. You know where everything is. You can find the light switch in the dark. When something breaks, you have a feeling for where to look before you even open the file.

LLM code is more like a hotel room. Clean, tidy, everything works. But it isn't yours. You don't know why the furniture is where it is, and when something breaks at 2am, you're opening drawers hoping to find what you need.

I notice it in my own projects. The parts I wrote by hand, I can change without fear. The parts I generated, I tiptoe around, or I just ask the model to change them again, because I never really understood them in the first place.

## no feeling of achievement

There's a feeling you get when you're stuck on a bug for two days and you finally fix it. It's one of the best parts of this job, and probably the reason a lot of us got into it.

When the model fixes it in ten seconds, that feeling isn't there. The bug is gone, the ticket is closed, and you feel... nothing. Maybe a little guilty. Shipping a feature you didn't really write feels like cheating, like copying homework. It works, but you know it isn't really yours.

That's why I enjoyed [building myq](/blog/learning-job-queues-with-claude/) so much. Claude helped me understand how job queues work, but I wrote the code myself. It's a tiny project and BullMQ is obviously better, but I'm prouder of it than of most of the generated code I've shipped.

## juniors have it worse

If you learned to code before LLMs, you at least built the muscle once. It's weak now, but it's there, and it comes back if you train it.

Someone starting out today might never build it. They can ship features from day one, which looks great, but they never sat with a problem long enough to really understand it. That shows up later, when the model gets something subtly wrong and they can't tell. It also makes their PRs [much harder to review](/blog/code-review-got-harder-with-llms/).

## what i'm trying

I'm not going to stop using LLMs, that ship has sailed. But I'm trying to use them in a way that keeps me sharp:

- **write first, ask later.** Try it myself before opening the chat, even if my first attempt is bad.
- **use it as a tutor, not a ghostwriter.** Ask "how does this work?" instead of "write this for me". That's how [I learned job queues](/blog/learning-job-queues-with-claude/).
- **type it, don't paste it.** If I use an answer, I retype it. It's slower, and that's the point: I actually read every line.
- **turn off autocomplete on side projects.** Work can be fast. Side projects are where I practice.
- **read the errors.** Actually read them, before pasting them anywhere.

The tool is fine. Just don't let it take away the part of the job you actually enjoy.
